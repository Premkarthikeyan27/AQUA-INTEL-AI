"""
Inference pipeline for the AQUA INTEL AI oil-spill U-Net.

Flow:
  preprocess_geotiff(path) -> (1, 2, 512, 512) tensor
  -> model(tensor)          -> (1, 1, 512, 512) logits
  -> sigmoid()              -> probability map  [0, 1]
  -> > 0.5 threshold        -> binary mask      {0, 1}
  -> save mask + overlay to results/
  -> return InferenceResult
"""

from __future__ import annotations

import os
import time
from dataclasses import dataclass

import numpy as np
import torch
import rasterio
import rasterio.transform
from rasterio.enums import Resampling
from affine import Affine
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image

from app.ml.model import get_model
from app.ml.preprocessing import preprocess_geotiff

RESULTS_DIR = os.path.normpath(
    os.path.join(os.path.dirname(__file__), "..", "..", "..", "results")
)
THRESHOLD = 0.5


@dataclass
class InferenceResult:
    probability_map: np.ndarray    # float32 (H, W) values in [0, 1]
    binary_mask: np.ndarray        # uint8   (H, W) values in {0, 1}
    input_shape: tuple             # (H, W) of the tensor fed to the model
    original_shape: tuple          # (H, W) of the source image
    spill_pixel_ratio: float       # fraction of pixels classified as spill
    inference_time_sec: float
    mask_path: str                 # saved GeoTIFF path
    overlay_path: str              # saved NPY overlay path
    polarization: dict | None = None


def run_inference(
    path: str,
    output_stem: str | None = None,
    user_band_mapping: str | None = None,
) -> InferenceResult:
    """Run the full inference pipeline on a GeoTIFF.

    Args:
        path: Absolute path to a 2-band SAR GeoTIFF.
        output_stem: Optional custom stem for output filenames (defaults to path stem).
        user_band_mapping: Optional explicit band mapping ("VH_VV" or "VV_VH").

    Returns:
        InferenceResult with probability map, binary mask, and saved file paths.

    Raises:
        FileNotFoundError: if the GeoTIFF does not exist.
        ValueError: if the GeoTIFF does not have exactly 2 bands.
        AmbiguousPolarizationError: if polarization cannot be determined.
        RuntimeError: propagated from model.load_state_dict if checkpoint fails.
    """
    if not os.path.isfile(path):
        raise FileNotFoundError(f"Input GeoTIFF not found: '{path}'")

    # 1. Preprocess (reorders to [VH, VV] before normalization)
    tensor, geo_meta = preprocess_geotiff(path, user_band_mapping=user_band_mapping)   # (1, 2, 512, 512)

    # 2. Load model (cached after first call)
    model, device = get_model()
    tensor = tensor.to(device)

    # 3. Inference
    t0 = time.perf_counter()
    with torch.no_grad():
        logits = model(tensor)               # (1, 1, 512, 512)
        probs = torch.sigmoid(logits)        # (1, 1, 512, 512) in [0, 1]
    elapsed = time.perf_counter() - t0

    # 4. Convert to numpy
    prob_map = probs.squeeze().cpu().numpy().astype(np.float32)    # (512, 512)
    binary_mask = (prob_map >= THRESHOLD).astype(np.uint8)         # {0, 1}

    # Sanity checks
    assert np.all(np.isfinite(prob_map)), "Probability map contains non-finite values"
    assert prob_map.min() >= 0.0 and prob_map.max() <= 1.0, \
        f"Probability map out of [0,1]: min={prob_map.min()}, max={prob_map.max()}"
    assert set(np.unique(binary_mask)).issubset({0, 1}), \
        f"Binary mask has unexpected values: {np.unique(binary_mask)}"

    spill_ratio = float(binary_mask.mean())

    # 5. Save outputs
    os.makedirs(RESULTS_DIR, exist_ok=True)
    stem = output_stem or os.path.splitext(os.path.basename(path))[0]
    mask_path = os.path.join(RESULTS_DIR, f"{stem}_mask.tif")
    overlay_path = os.path.join(RESULTS_DIR, f"{stem}_probs.npy")

    _save_mask_geotiff(binary_mask, geo_meta, mask_path)
    np.save(overlay_path, prob_map)

    # 6. Auto-generate the 4-panel visual validation PNG for the frontend
    validation_png_path = os.path.join(RESULTS_DIR, f"{stem}_visual_validation.png")
    try:
        _generate_validation_png(
            sar_path=path,
            prob_map=prob_map,
            binary_mask=binary_mask,
            geo_meta=geo_meta,
            out_path=validation_png_path,
            display_name=f"{stem}.tif",
        )
    except Exception as e:
        print(f"[inference] WARNING: validation PNG generation failed: {e}")


    print(
        f"[inference] {stem}.tif | "
        f"time={elapsed:.2f}s | spill_ratio={spill_ratio:.4f} | "
        f"mask -> {mask_path}"
    )

    return InferenceResult(
        probability_map=prob_map,
        binary_mask=binary_mask,
        input_shape=(512, 512),
        original_shape=geo_meta["original_shape"],
        spill_pixel_ratio=spill_ratio,
        inference_time_sec=round(elapsed, 3),
        mask_path=mask_path,
        overlay_path=overlay_path,
        polarization=geo_meta.get("polarization"),
    )


def _save_mask_geotiff(
    mask: np.ndarray,
    geo_meta: dict,
    out_path: str,
) -> None:
    """Write the binary mask as a single-band GeoTIFF preserving CRS + transform.

    The transform is rescaled from the original image resolution to the
    mask resolution (512x512) so georeferencing remains accurate.
    """
    orig_h, orig_w = geo_meta["original_shape"]
    mask_h, mask_w = mask.shape

    src_transform: Affine = geo_meta["transform"]

    # Scale the affine transform to match 512x512 output
    scale_x = orig_w / mask_w
    scale_y = orig_h / mask_h
    out_transform = src_transform * Affine.scale(scale_x, scale_y)

    with rasterio.open(
        out_path,
        "w",
        driver="GTiff",
        height=mask_h,
        width=mask_w,
        count=1,
        dtype=rasterio.uint8,
        crs=geo_meta["crs"],
        transform=out_transform,
    ) as dst:
        dst.write(mask[np.newaxis, :, :])   # (1, H, W)


def _generate_validation_png(
    sar_path: str,
    prob_map: np.ndarray,
    binary_mask: np.ndarray,
    geo_meta: dict,
    out_path: str,
    display_name: str | None = None,
) -> None:
    """Generate a 4-panel visual validation PNG:
    1. Input SAR (VV Band)
    2. Model Spill Probability Map (0.0 to 1.0 heatmap)
    3. Binary Spill Segmentation Mask (threshold 0.50)
    4. Segmentation Overlay (SAR VV + detected spill in red)
    """
    vv_band_idx = geo_meta.get("vv_band_index", 1)
    with rasterio.open(sar_path) as src:
        vv_raw = src.read(vv_band_idx).astype(np.float32)

    p2, p98 = np.percentile(vv_raw, [2, 98])
    vv_norm = np.clip((vv_raw - p2) / (p98 - p2 + 1e-8), 0.0, 1.0)

    # Align resolution to mask dimensions if needed
    if vv_norm.shape != binary_mask.shape:
        im_vv = Image.fromarray((vv_norm * 255).astype(np.uint8))
        im_vv_resized = im_vv.resize(
            (binary_mask.shape[1], binary_mask.shape[0]),
            Image.Resampling.BILINEAR,
        )
        vv_display = np.array(im_vv_resized).astype(np.float32) / 255.0
    else:
        vv_display = vv_norm

    # Build RGB overlay (SAR grayscale base + red blend on predicted spill pixels)
    overlay = np.stack([vv_display, vv_display, vv_display], axis=-1)
    spill_indices = binary_mask == 1
    alpha = 0.55
    overlay[spill_indices, 0] = overlay[spill_indices, 0] * (1.0 - alpha) + 1.0 * alpha
    overlay[spill_indices, 1] = overlay[spill_indices, 1] * (1.0 - alpha) + 0.1 * alpha
    overlay[spill_indices, 2] = overlay[spill_indices, 2] * (1.0 - alpha) + 0.1 * alpha

    fig, axes = plt.subplots(2, 2, figsize=(10, 10), dpi=150)

    # Panel 1: Original SAR Image (VV Band)
    axes[0, 0].imshow(vv_display, cmap="gray")
    axes[0, 0].set_title("Input SAR (VV Band)", fontsize=11, fontweight="bold", pad=8)
    axes[0, 0].axis("off")

    # Panel 2: Model Spill Probability Heatmap
    im_prob = axes[0, 1].imshow(prob_map, cmap="magma", vmin=0.0, vmax=1.0)
    axes[0, 1].set_title("U-Net Spill Probability Map", fontsize=11, fontweight="bold", pad=8)
    axes[0, 1].axis("off")
    fig.colorbar(im_prob, ax=axes[0, 1], fraction=0.046, pad=0.04)

    # Panel 3: Binary Segmentation Mask
    axes[1, 0].imshow(binary_mask, cmap="gray", vmin=0, vmax=1)
    spill_pct = float(binary_mask.mean()) * 100
    axes[1, 0].set_title(
        f"Binary Mask (Threshold=0.50, Spill={spill_pct:.2f}%)",
        fontsize=11,
        fontweight="bold",
        pad=8,
    )
    axes[1, 0].axis("off")

    # Panel 4: SAR VV + Spill Overlay
    axes[1, 1].imshow(overlay)
    axes[1, 1].set_title("Overlay (SAR VV + Flagged Spill)", fontsize=11, fontweight="bold", pad=8)
    axes[1, 1].axis("off")

    filename = display_name or os.path.basename(sar_path)
    plt.suptitle(
        f"AQUA INTEL AI · U-Net Inference Validation [{filename}]",
        fontsize=12,
        fontweight="bold",
        y=0.98,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.96])
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    plt.savefig(out_path, dpi=150)
    plt.close(fig)
