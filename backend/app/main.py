"""
AQUA INTEL AI — FastAPI application entry point.

The U-Net model is loaded once at startup via the lifespan context manager.
This avoids a cold-start delay on the first /api/analyze request.
"""

from __future__ import annotations

from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import router, health_check, model_info


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Warm up: load the U-Net checkpoint before accepting requests."""
    print("[startup] Loading oil-spill U-Net checkpoint...")
    try:
        from app.ml.model import load_model
        model, device = load_model()
        print(f"[startup] Model ready on {device}")
    except Exception as e:
        print(f"[startup] WARNING — model failed to load: {e}")
        print("[startup] Server will start, but /api/analyze will fail until resolved.")
    yield
    print("[shutdown] AQUA INTEL AI backend stopped.")


app = FastAPI(
    title="AQUA INTEL AI",
    version="1.0.0",
    description="Oil-spill detection from SAR imagery using U-Net segmentation.",
    lifespan=lifespan,
)

# CORS — allow the Vite dev server (port 3000) and any other origin during dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

# Mount direct root health and model-info endpoints as requested
@app.get("/health")
def root_health():
    return health_check()


@app.get("/model-info")
def root_model_info():
    return model_info()

# Serve results/ as static files so the frontend can fetch PNGs and download masks
_RESULTS_DIR = os.path.normpath(
    os.path.join(os.path.dirname(__file__), "..", "..", "results")
)
os.makedirs(_RESULTS_DIR, exist_ok=True)
app.mount("/api/results", StaticFiles(directory=_RESULTS_DIR), name="results")


@app.get("/")
def root():
    return {
        "service": "AQUA INTEL AI",
        "version": "1.0.0",
        "status": "running",
        "endpoints": ["/api/status", "/api/analyze", "/api/report"],
    }
