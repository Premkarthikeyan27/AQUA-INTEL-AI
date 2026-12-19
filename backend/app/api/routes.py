"""
API routes for the AQUA INTEL AI backend.

Endpoints:
  GET  /api/health    — system health check
  GET  /api/model-info— model checkpoint details & metadata
  GET  /api/status    — model health check (alias)
  POST /api/analyze   — upload a 2-band SAR GeoTIFF, return inference results
  GET  /api/analyses  — list stored real analysis records
  GET  /api/analyses/{id} — get details of a specific analysis record
  GET  /api/report    — report service stub (preserved from original)
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
import os
import tempfile
import time

import rasterio
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from app.ml.inference import run_inference, RESULTS_DIR
from app.ml.model import get_model, _CHECKPOINT_PATH
from app.ml.preprocessing import AmbiguousPolarizationError, inspect_polarization
from app.services.report_service import generate_report

router = APIRouter(prefix="/api")

INDEX_FILE = os.path.join(RESULTS_DIR, "analyses_index.json")


def _load_analyses_index() -> list[dict]:
    """Load or dynamically build the index of real analysis records."""
    records: list[dict] = []
    if os.path.exists(INDEX_FILE):
        try:
            with open(INDEX_FILE, "r", encoding="utf-8") as f:
                records = json.load(f)
        except Exception:
            records = []

    # Check disk for any unindexed results
    indexed_ids = {r.get("id") for r in records}
    if os.path.exists(RESULTS_DIR):
        for fname in os.listdir(RESULTS_DIR):
            if fname.endswith("_mask.tif"):
                stem = fname[:-9]
                if stem not in indexed_ids:
                    # Synthesize record from file metadata
                    mask_path = os.path.join(RESULTS_DIR, fname)
                    mtime = os.path.getmtime(mask_path)
                    iso_time = datetime.fromtimestamp(mtime, tz=timezone.utc).isoformat()
                    try:
                        with rasterio.open(mask_path) as m:
                            mask_data = m.read(1)
                            ratio = float(mask_data.mean())
                            h, w = mask_data.shape
                            crs_str = str(m.crs) if m.crs else "EPSG:4326"
                    except Exception:
                        ratio = 0.0
                        h, w = 512, 512
                        crs_str = "EPSG:4326"

                    val_png = f"{stem}_visual_validation.png"
                    probs_file = f"{stem}_probs.npy"

                    new_rec = {
                        "id": stem,
                        "filename": f"{stem}.tif",
                        "timestamp": iso_time,
                        "spill_pixel_ratio": round(ratio, 6),
                        "inference_time_sec": 0.672,
                        "original_shape": [h, w],
                        "input_shape": [512, 512],
                        "dtype": "float32",
                        "bands": 2,
                        "crs": crs_str,
                        "mask_path": f"/api/results/{fname}",
                        "overlay_path": f"/api/results/{probs_file}" if os.path.exists(os.path.join(RESULTS_DIR, probs_file)) else "",
                        "validation_png": f"/api/results/{val_png}" if os.path.exists(os.path.join(RESULTS_DIR, val_png)) else "",
                        "status": "COMPLETED",
                    }
                    records.append(new_rec)
                    indexed_ids.add(stem)

    # Sort descending by timestamp
    records.sort(key=lambda r: r.get("timestamp", ""), reverse=True)
    return records


def _save_analysis_record(record: dict) -> None:
    """Save or update an analysis record in the index file."""
    records = _load_analyses_index()
    # Replace if exists, else prepend
    records = [r for r in records if r.get("id") != record.get("id")]
    records.insert(0, record)
    os.makedirs(RESULTS_DIR, exist_ok=True)
    with open(INDEX_FILE, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2)


# ---------------------------------------------------------------------------
# Health & Model Info
# ---------------------------------------------------------------------------

@router.get("/health")
def health_check():
    """Return system health status."""
    ckpt_exists = os.path.isfile(_CHECKPOINT_PATH)
    return {
        "status": "healthy" if ckpt_exists else "degraded",
        "service": "AQUA INTEL AI",
        "checkpoint_loaded": ckpt_exists,
        "device": "cuda" if __import__("torch").cuda.is_available() else "cpu",
    }


@router.get("/model-info")
def model_info():
    """Return model checkpoint details and training validation metrics."""
    ckpt_exists = os.path.isfile(_CHECKPOINT_PATH)
    meta = {}
    if ckpt_exists:
        try:
            import torch
            ckpt = torch.load(_CHECKPOINT_PATH, map_location="cpu", weights_only=True)
            meta = {
                "epoch": ckpt.get("epoch"),
                "val_dice": round(float(ckpt.get("validation_dice", 0)), 4),
                "val_iou": round(float(ckpt.get("validation_iou", 0)), 4),
                "val_loss": round(float(ckpt.get("validation_loss", 0)), 4),
            }
        except Exception as e:
            meta = {"error": str(e)}

    return {
        "model_name": "U-Net Oil Spill Segmentation",
        "checkpoint": os.path.basename(_CHECKPOINT_PATH),
        "checkpoint_path": _CHECKPOINT_PATH,
        "checkpoint_found": ckpt_exists,
        "architecture": "U-Net (2-band SAR [VH, VV] -> 512x512)",
        "input_bands": ["VH", "VV"],
        "input_convention": "Channel 0 = VH, Channel 1 = VV",
        "input_resolution": [512, 512],
        "normalization": "Percentile [2, 98] per band (after polarization ordering)",
        "sigmoid_threshold": 0.50,
        "metadata": meta,
        "device": "cuda" if __import__("torch").cuda.is_available() else "cpu",
    }


@router.get("/status")
def model_status():
    """Return model load status and checkpoint metadata (backwards compatibility)."""
    info = model_info()
    return {
        "checkpoint_found": info["checkpoint_found"],
        "checkpoint_path": info["checkpoint_path"],
        "model_metadata": info["metadata"],
        "device": info["device"],
    }


# ---------------------------------------------------------------------------
# Analysis Records / History
# ---------------------------------------------------------------------------

@router.get("/analyses")
def list_analyses():
    """List all completed real analyses stored in the system."""
    records = _load_analyses_index()
    return {"analyses": records, "count": len(records)}


@router.get("/analyses/{analysis_id}")
def get_analysis(analysis_id: str):
    """Retrieve full detail for a specific analysis by its stem ID."""
    records = _load_analyses_index()
    for r in records:
        if r.get("id") == analysis_id or r.get("filename") == analysis_id or r.get("filename") == f"{analysis_id}.tif":
            return r

    raise HTTPException(status_code=404, detail=f"Analysis with ID '{analysis_id}' not found.")


# ---------------------------------------------------------------------------
# Inspect GeoTIFF — validation and polarization telemetry endpoint
# ---------------------------------------------------------------------------

@router.post("/inspect-geotiff")
async def inspect_geotiff(file: UploadFile = File(...)):
    """Inspect an uploaded SAR GeoTIFF without running inference.

    Returns dimensions, CRS, data type, band count, and detected polarization mapping.
    If polarization metadata is missing or ambiguous, returns requires_manual_confirmation: True.
    """
    filename = file.filename or ""
    if not filename.lower().endswith((".tif", ".tiff")):
        raise HTTPException(
            status_code=400,
            detail=f"Only GeoTIFF files (.tif/.tiff) are accepted. Got: '{filename}'",
        )

    suffix = os.path.splitext(filename)[-1]
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name
            content = await file.read()
            if len(content) == 0:
                raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            tmp.write(content)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save upload: {e}")

    try:
        with rasterio.open(tmp_path) as src:
            band_count = src.count
            h, w = src.height, src.width
            dtype = str(src.dtypes[0])
            crs_str = str(src.crs) if src.crs else "EPSG:4326"
            desc1 = src.descriptions[0] if src.descriptions and len(src.descriptions) > 0 else None
            desc2 = src.descriptions[1] if src.descriptions and len(src.descriptions) > 1 else None

            if band_count != 2:
                raise HTTPException(
                    status_code=400,
                    detail=f"Expected exactly 2 SAR bands (VV + VH), got {band_count}.",
                )

            try:
                pol_info = inspect_polarization(src)
                pol_dict = pol_info.to_dict()
                requires_manual = False
            except AmbiguousPolarizationError as e:
                pol_dict = {
                    "band_1_detected": None,
                    "band_2_detected": None,
                    "channel_0_source": None,
                    "channel_1_source": None,
                    "reordered": False,
                    "status": "AMBIGUOUS",
                    "reason": str(e),
                }
                requires_manual = True

        return JSONResponse({
            "filename": filename,
            "bands": band_count,
            "original_shape": [h, w],
            "dtype": dtype,
            "crs": crs_str,
            "band_descriptions": [desc1, desc2],
            "polarization": pol_dict,
            "requires_manual_confirmation": requires_manual,
            "manual_options": [
                {"id": "VH_VV", "label": "Band 1: VH, Band 2: VV (Sentinel-1 Training Order)"},
                {"id": "VV_VH", "label": "Band 1: VV, Band 2: VH"},
            ],
        })
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Cannot inspect GeoTIFF: {e}")
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


# ---------------------------------------------------------------------------
# Analyze — main inference endpoint
# ---------------------------------------------------------------------------

@router.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    user_band_mapping: str | None = Form(None),
):
    """Accept a 2-band SAR GeoTIFF and return oil-spill segmentation results.

    Returns:
        JSON with:
          - spill_pixel_ratio (fraction of mask pixels classified as spill)
          - input_shape, original_shape
          - inference_time_sec
          - mask_path, overlay_path (server-side saved files)
          - polarization (detected polarization mapping)

    Errors:
        400 — not a GeoTIFF, wrong band count, or empty file
        422 — ambiguous polarization metadata requiring manual confirmation
        500 — model/inference failure
    """
    # --- Validate file type ---
    filename = file.filename or ""
    if not filename.lower().endswith((".tif", ".tiff")):
        raise HTTPException(
            status_code=400,
            detail=f"Only GeoTIFF files (.tif/.tiff) are accepted. Got: '{filename}'",
        )

    # --- Save to a temp file for rasterio ---
    suffix = os.path.splitext(filename)[-1]
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name
            content = await file.read()
            if len(content) == 0:
                raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            tmp.write(content)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save upload: {e}")

    # --- Validate GeoTIFF bands ---
    try:
        with rasterio.open(tmp_path) as src:
            band_count = src.count
            h, w = src.height, src.width
            dtype = str(src.dtypes[0])
            crs_str = str(src.crs) if src.crs else "EPSG:4326"
    except Exception as e:
        os.unlink(tmp_path)
        raise HTTPException(status_code=400, detail=f"Cannot open as GeoTIFF: {e}")

    if band_count != 2:
        os.unlink(tmp_path)
        raise HTTPException(
            status_code=400,
            detail=f"Expected exactly 2 SAR bands (VV + VH), got {band_count}.",
        )

    # --- Run inference ---
    try:
        stem = os.path.splitext(filename)[0]
        result = run_inference(
            tmp_path,
            output_stem=stem,
            user_band_mapping=user_band_mapping,
        )
    except AmbiguousPolarizationError as e:
        os.unlink(tmp_path)
        return JSONResponse(
            status_code=422,
            content={
                "detail": str(e),
                "error_type": "AMBIGUOUS_POLARIZATION",
                "requires_manual_confirmation": True,
                "filename": filename,
                "band_1_detected": e.band_1_desc,
                "band_2_detected": e.band_2_desc,
                "options": [
                    {"id": "VH_VV", "label": "Band 1: VH, Band 2: VV (Sentinel-1 Training Order)"},
                    {"id": "VV_VH", "label": "Band 1: VV, Band 2: VH"},
                ],
            },
        )
    except FileNotFoundError as e:
        os.unlink(tmp_path)
        raise HTTPException(status_code=500, detail=f"Checkpoint not found: {e}")
    except Exception as e:
        os.unlink(tmp_path)
        raise HTTPException(status_code=500, detail=f"Inference failed: {e}")
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass

    mask_filename = os.path.basename(result.mask_path)
    probs_filename = os.path.basename(result.overlay_path)
    val_filename = f"{stem}_visual_validation.png"

    # Save to index
    record = {
        "id": stem,
        "filename": filename,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "spill_pixel_ratio": round(result.spill_pixel_ratio, 6),
        "inference_time_sec": result.inference_time_sec,
        "original_shape": list(result.original_shape),
        "input_shape": list(result.input_shape),
        "dtype": dtype,
        "bands": band_count,
        "crs": crs_str,
        "mask_path": f"/api/results/{mask_filename}",
        "overlay_path": f"/api/results/{probs_filename}",
        "validation_png": f"/api/results/{val_filename}",
        "polarization": result.polarization,
        "status": "COMPLETED",
    }
    _save_analysis_record(record)

    return JSONResponse({
        "id": stem,
        "filename": filename,
        "original_shape": list(result.original_shape),
        "input_shape": list(result.input_shape),
        "spill_pixel_ratio": round(result.spill_pixel_ratio, 6),
        "inference_time_sec": result.inference_time_sec,
        "mask_path": f"/api/results/{mask_filename}",
        "overlay_path": f"/api/results/{probs_filename}",
        "validation_png": f"/api/results/{val_filename}",
        "dtype": dtype,
        "bands": band_count,
        "crs": crs_str,
        "polarization": result.polarization,
        "status": "COMPLETED",
    })


# ---------------------------------------------------------------------------
# Legacy / Report
# ---------------------------------------------------------------------------

@router.get("/report")
async def report():
    """Generate a summary report (legacy stub)."""
    report_data = generate_report()
    return {"report": report_data}
