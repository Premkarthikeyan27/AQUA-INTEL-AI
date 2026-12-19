"""
SAR preprocessing for the AQUA INTEL AI oil-spill U-Net.

Required model input convention:
    Channel 0 = VH
    Channel 1 = VV
This order must be maintained for every inference request.

Pipeline:
  1. Read two-band SAR GeoTIFF using rasterio.
  2. Inspect GeoTIFF band descriptions, dataset tags, and band-level metadata
     to deterministically detect VV and VH polarizations.
  3. Deterministic mapping:
     - If Band 1 = VV and Band 2 = VH -> reorder to [VH, VV] (Band 2 -> Ch 0, Band 1 -> Ch 1).
     - If Band 1 = VH and Band 2 = VV -> retain original order (Band 1 -> Ch 0, Band 2 -> Ch 1).
     - If polarization metadata is missing or ambiguous, require explicit user_band_mapping
       ("VH_VV" or "VV_VH"). Do not silently guess or use relative mean intensity.
  4. Ensure channel reordering happens BEFORE per-channel normalization.
  5. Normalise each band independently using 2nd and 98th percentiles:
         norm = clip((x - p2) / (p98 - p2 + 1e-8), 0.0, 1.0)
  6. Resize to 512x512 with bilinear interpolation (align_corners=False).
  7. Return float32 tensor of shape (1, 2, 512, 512) and metadata dictionary.
"""

from __future__ import annotations

import re
from dataclasses import asdict, dataclass
import numpy as np
import rasterio
import torch
import torch.nn.functional as F

TARGET_H = 512
TARGET_W = 512


class AmbiguousPolarizationError(ValueError):
    """Raised when GeoTIFF raster metadata does not unambiguously identify VV and VH bands."""

    def __init__(
        self,
        message: str,
        band_1_desc: str | None = None,
        band_2_desc: str | None = None,
    ):
        super().__init__(message)
        self.message = message
        self.band_1_desc = band_1_desc
        self.band_2_desc = band_2_desc


@dataclass
class PolarizationInfo:
    band_1_detected: str | None
    band_2_detected: str | None
    channel_0_source: str
    channel_1_source: str
    reordered: bool
    status: str
    reason: str

    def to_dict(self) -> dict:
        return asdict(self)


def parse_polarization_string(s: str | None) -> str | None:
    """Parse a single metadata string for VV or VH polarization indicators."""
    if not s or not isinstance(s, str):
        return None

    su = s.upper().strip()

    # Match word boundaries or standard SAR band identifiers
    has_vh = bool(
        re.search(
            r"\bVH\b|VH-LIKE|_VH\b|VH_|POLARIZATION.*VH|POLARISATION.*VH|SAR.*VH|SENTINEL.*VH",
            su,
        )
    )
    has_vv = bool(
        re.search(
            r"\bVV\b|VV-LIKE|_VV\b|VV_|POLARIZATION.*VV|POLARISATION.*VV|SAR.*VV|SENTINEL.*VV",
            su,
        )
    )

    if has_vh and not has_vv:
        return "VH"
    if has_vv and not has_vh:
        return "VV"

    # Fallback substring checks if no regex boundary match
    if "VH" in su and "VV" not in su:
        return "VH"
    if "VV" in su and "VH" not in su:
        return "VV"

    return None


def inspect_polarization(
    src: rasterio.io.DatasetReaderBase,
    user_band_mapping: str | None = None,
) -> PolarizationInfo:
    """Inspects descriptions, band tags, and dataset tags to deterministically detect polarization.

    If metadata cannot establish mapping and user_band_mapping is provided, uses user_band_mapping.
    Otherwise raises AmbiguousPolarizationError.
    """
    # 1. Handle explicit user-selected band mapping
    if user_band_mapping:
        mapping_clean = user_band_mapping.strip().upper()
        if mapping_clean in ["VH_VV", "VH-VV", "1_VH_2_VV", "VH/VV"]:
            return PolarizationInfo(
                band_1_detected="VH",
                band_2_detected="VV",
                channel_0_source="Band 1 (VH)",
                channel_1_source="Band 2 (VV)",
                reordered=False,
                status="MANUAL_SELECTION",
                reason="User-confirmed band arrangement: Band 1 = VH, Band 2 = VV",
            )
        elif mapping_clean in ["VV_VH", "VV-VH", "1_VV_2_VH", "VV/VH"]:
            return PolarizationInfo(
                band_1_detected="VV",
                band_2_detected="VH",
                channel_0_source="Band 2 (VH)",
                channel_1_source="Band 1 (VV)",
                reordered=True,
                status="MANUAL_SELECTION",
                reason="User-confirmed band arrangement: Band 1 = VV, Band 2 = VH",
            )
        elif mapping_clean != "AUTO":
            raise ValueError(
                f"Invalid user_band_mapping '{user_band_mapping}'. Expected 'VH_VV' or 'VV_VH'."
            )

    # 2. Inspect band descriptions
    desc1 = src.descriptions[0] if src.descriptions and len(src.descriptions) > 0 else None
    desc2 = src.descriptions[1] if src.descriptions and len(src.descriptions) > 1 else None

    b1_pol = parse_polarization_string(desc1)
    b2_pol = parse_polarization_string(desc2)

    if b1_pol and b2_pol and b1_pol != b2_pol:
        reordered = (b1_pol == "VV" and b2_pol == "VH")
        return PolarizationInfo(
            band_1_detected=b1_pol,
            band_2_detected=b2_pol,
            channel_0_source="Band 2 (VH)" if reordered else "Band 1 (VH)",
            channel_1_source="Band 1 (VV)" if reordered else "Band 2 (VV)",
            reordered=reordered,
            status="AUTO_DETECTED",
            reason=f"Detected from band descriptions: Band 1='{desc1}', Band 2='{desc2}'",
        )

    # 3. Inspect band-level tags
    tags1 = src.tags(1)
    tags2 = src.tags(2)
    t1_str = " ".join(f"{k}={v}" for k, v in tags1.items())
    t2_str = " ".join(f"{k}={v}" for k, v in tags2.items())
    b1_tag_pol = parse_polarization_string(t1_str)
    b2_tag_pol = parse_polarization_string(t2_str)

    if b1_tag_pol and b2_tag_pol and b1_tag_pol != b2_tag_pol:
        reordered = (b1_tag_pol == "VV" and b2_tag_pol == "VH")
        return PolarizationInfo(
            band_1_detected=b1_tag_pol,
            band_2_detected=b2_tag_pol,
            channel_0_source="Band 2 (VH)" if reordered else "Band 1 (VH)",
            channel_1_source="Band 1 (VV)" if reordered else "Band 2 (VV)",
            reordered=reordered,
            status="AUTO_DETECTED",
            reason=f"Detected from band tags: Band 1='{t1_str}', Band 2='{t2_str}'",
        )

    # 4. Inspect dataset-level tags
    dtags = src.tags()
    dtags_str = " ".join(f"{k}={v}" for k, v in dtags.items())
    m_vv_vh = re.search(
        r"(?:POLARIS?ATION|BANDS)[^=\w]*[=:]\s*[\'\"]?VV[,\s/_-]+VH",
        dtags_str,
        re.IGNORECASE,
    )
    m_vh_vv = re.search(
        r"(?:POLARIS?ATION|BANDS)[^=\w]*[=:]\s*[\'\"]?VH[,\s/_-]+VV",
        dtags_str,
        re.IGNORECASE,
    )

    if m_vv_vh and not m_vh_vv:
        return PolarizationInfo(
            band_1_detected="VV",
            band_2_detected="VH",
            channel_0_source="Band 2 (VH)",
            channel_1_source="Band 1 (VV)",
            reordered=True,
            status="AUTO_DETECTED",
            reason=f"Detected from dataset tags: '{m_vv_vh.group(0)}'",
        )

    if m_vh_vv and not m_vv_vh:
        return PolarizationInfo(
            band_1_detected="VH",
            band_2_detected="VV",
            channel_0_source="Band 1 (VH)",
            channel_1_source="Band 2 (VV)",
            reordered=False,
            status="AUTO_DETECTED",
            reason=f"Detected from dataset tags: '{m_vh_vv.group(0)}'",
        )

    # 5. Metadata is missing or ambiguous
    msg = (
        f"Polarization metadata is missing or ambiguous. "
        f"Band 1: '{desc1 or 'None'}', Band 2: '{desc2 or 'None'}'. "
        f"Deterministic auto-detection requires explicit polarization tags. "
        f"Please provide user_band_mapping ('VH_VV' or 'VV_VH') to proceed."
    )
    raise AmbiguousPolarizationError(msg, band_1_desc=desc1, band_2_desc=desc2)


def _normalise_band(channel: np.ndarray) -> np.ndarray:
    """Percentile normalisation: [p2, p98] -> [0, 1]."""
    p2, p98 = np.percentile(channel, [2, 98])
    normalised = np.clip((channel - p2) / (p98 - p2 + 1e-8), 0.0, 1.0)
    return normalised.astype(np.float32)


def preprocess_geotiff(
    path: str,
    user_band_mapping: str | None = None,
) -> tuple[torch.Tensor, dict]:
    """Load and preprocess a 2-band SAR GeoTIFF with deterministic polarization ordering.

    The model expects Channel 0 = VH and Channel 1 = VV.
    Channel reordering occurs BEFORE per-channel percentile normalization.

    Args:
        path: Absolute path to the GeoTIFF file.
        user_band_mapping: Optional explicit band mapping ("VH_VV" or "VV_VH").

    Returns:
        (tensor, meta) where:
            tensor — float32 tensor of shape (1, 2, 512, 512) with [VH, VV] channels
            meta   — dict with 'crs', 'transform', 'original_shape', 'polarization',
                     and 'vv_band_index' for display.

    Raises:
        ValueError: if the file does not contain exactly 2 bands.
        AmbiguousPolarizationError: if polarization cannot be detected and no mapping provided.
        rasterio.errors.RasterioIOError: if the file cannot be opened.
    """
    with rasterio.open(path) as src:
        if src.count != 2:
            raise ValueError(
                f"Expected exactly 2 bands, got {src.count} in '{path}'"
            )

        # Inspect and resolve polarization mapping
        pol_info = inspect_polarization(src, user_band_mapping=user_band_mapping)

        # Read raw raster data
        data = src.read().astype(np.float32)   # (2, H, W)

        meta = {
            "crs": src.crs,
            "transform": src.transform,
            "original_shape": (src.height, src.width),
            "driver": src.driver,
            "polarization": pol_info.to_dict(),
            # vv_band_index is 1-based index of the VV band in the raw raster
            "vv_band_index": 1 if not pol_info.reordered else 2,
            "vh_band_index": 2 if not pol_info.reordered else 1,
        }

    # REORDER CHANNELS BEFORE PER-CHANNEL NORMALIZATION
    # Target convention: Channel 0 = VH, Channel 1 = VV
    if pol_info.reordered:
        # Band 1 was VV (index 0), Band 2 was VH (index 1)
        vh_raw = data[1]
        vv_raw = data[0]
    else:
        # Band 1 was VH (index 0), Band 2 was VV (index 1)
        vh_raw = data[0]
        vv_raw = data[1]

    # Per-band percentile normalisation on reordered channels
    ch0_norm = _normalise_band(vh_raw)   # Channel 0: VH
    ch1_norm = _normalise_band(vv_raw)   # Channel 1: VV

    # Stack -> (2, H, W) -> (1, 2, H, W) with [VH, VV]
    stacked = np.stack([ch0_norm, ch1_norm], axis=0)
    tensor = torch.from_numpy(stacked).unsqueeze(0)   # (1, 2, H, W)

    # Resize to 512x512 using bilinear interpolation (align_corners=False)
    if tensor.shape[2] != TARGET_H or tensor.shape[3] != TARGET_W:
        tensor = F.interpolate(
            tensor,
            size=(TARGET_H, TARGET_W),
            mode="bilinear",
            align_corners=False,
        )

    return tensor.float(), meta


def preprocess(raw_data: dict) -> list:
    """Legacy stub kept for backwards compatibility with routes.py."""
    return list(raw_data.values())
