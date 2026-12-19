/**
 * RealAnalysisWorkspace — Real U-Net inference panel.
 *
 * This component sits BELOW the existing simulated demo workspace.
 * It calls POST /pyapi/api/analyze with a real GeoTIFF and renders
 * the actual model outputs.
 *
 * Rules:
 *  - Never mixes demo data (confidence scores, vessel data, coords) with
 *    real inference results.
 *  - Never invents metadata not returned by the API.
 *  - All results are labelled as preliminary AI-assisted findings.
 */

import React, { useState, useRef, useCallback } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────

interface BackendStatus {
  checkpoint_found: boolean;
  model_metadata: {
    epoch?: number;
    val_dice?: number;
    val_iou?: number;
    val_loss?: number;
    error?: string;
  };
  device: string;
  checkpoint_path: string;
}

interface AnalyzeResponse {
  filename: string;
  original_shape: [number, number];
  input_shape: [number, number];
  spill_pixel_ratio: number;
  inference_time_sec: number;
  mask_path: string;
  overlay_path: string;
  dtype: string;
  bands: number;
}

type ProcessingState = 'idle' | 'validating' | 'uploading' | 'done' | 'error';

const BACKEND_BASE = (import.meta as any).env?.VITE_BACKEND_URL || '/pyapi';

// ── Helpers ──────────────────────────────────────────────────────────────────

function fmtBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fmtRatio(r: number): string {
  return `${(r * 100).toFixed(4)}%`;
}

// ── Sub-components ───────────────────────────────────────────────────────────

const StatusDot: React.FC<{ ok: boolean; pulse?: boolean }> = ({ ok, pulse }) => (
  <span
    className={`inline-block w-2 h-2 rounded-full ${ok ? 'bg-[#00BFA6]' : 'bg-red-400'} ${pulse ? 'animate-pulse' : ''}`}
  />
);

const FieldRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-center justify-between py-1.5 border-b border-white/10 last:border-0">
    <span className="text-[#A8BAC5] text-xs font-medium">{label}</span>
    <span className="font-mono text-xs font-semibold text-white text-right max-w-[60%]">{value}</span>
  </div>
);

// Visualisation panel — renders the 4-panel PNG produced by the backend without decorative background distraction
const ValidationImage: React.FC<{ label: string; description: string; imgSrc: string }> = ({
  label,
  description,
  imgSrc,
}) => (
  <div className="bg-[#071722] rounded-lg border border-white/15 overflow-hidden shadow-2xl">
    <div className="bg-[#0E3544] px-3.5 py-2 flex items-center gap-2 border-b border-white/10">
      <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6]" />
      <span className="text-[10px] font-mono text-white uppercase tracking-wider font-semibold">{label}</span>
    </div>
    <div className="p-2.5 bg-[#05111A]">
      <img src={imgSrc} alt={label} className="w-full rounded border border-white/10" />
      <p className="text-[10px] text-[#A8BAC5] mt-2 px-1 font-mono">{description}</p>
    </div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────

export const RealAnalysisWorkspace: React.FC = () => {
  const [backendStatus, setBackendStatus] = useState<BackendStatus | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [processingMsg, setProcessingMsg] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const [validationImgSrc, setValidationImgSrc] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDragging = useRef(false);

  // ── Backend status check ──────────────────────────────────────────────────

  const checkBackendStatus = useCallback(async () => {
    setIsCheckingStatus(true);
    setBackendError(null);
    try {
      const res = await fetch(`${BACKEND_BASE}/api/status`, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: BackendStatus = await res.json();
      setBackendStatus(data);
    } catch (e: any) {
      setBackendError(
        e?.name === 'TimeoutError'
          ? 'Backend did not respond within 5 s. Is the FastAPI server running on port 8000?'
          : `Cannot reach backend: ${e?.message ?? 'Unknown error'}`,
      );
      setBackendStatus(null);
    } finally {
      setIsCheckingStatus(false);
    }
  }, []);

  // ── File selection ────────────────────────────────────────────────────────

  const validateAndSetFile = (file: File) => {
    setFileError(null);
    setResult(null);
    setApiError(null);
    setValidationImgSrc(null);

    if (!file.name.toLowerCase().endsWith('.tif') && !file.name.toLowerCase().endsWith('.tiff')) {
      setFileError(`Invalid file type: "${file.name}". Only .tif / .tiff files are accepted.`);
      setSelectedFile(null);
      return;
    }
    if (file.size === 0) {
      setFileError('File is empty.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    isDragging.current = false;
    const file = e.dataTransfer.files[0];
    if (file) validateAndSetFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  // ── Run Analysis ──────────────────────────────────────────────────────────

  const runAnalysis = async () => {
    if (!selectedFile) return;

    setProcessingState('uploading');
    setProcessingMsg('Uploading GeoTIFF to backend...');
    setApiError(null);
    setResult(null);
    setValidationImgSrc(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      setProcessingMsg('Running U-Net neural inference on GPU/CPU...');
      const res = await fetch(`${BACKEND_BASE}/api/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        let errorDetail = `HTTP ${res.status}`;
        try {
          const errJson = await res.json();
          errorDetail = errJson.detail || errorDetail;
        } catch (_) {}
        throw new Error(errorDetail);
      }

      setProcessingMsg('Decoding inference response...');
      const data: AnalyzeResponse = await res.json();
      setResult(data);
      setProcessingState('done');

      // Fetch the generated 4-panel validation PNG
      const fileStem = selectedFile.name.replace(/\.[^/.]+$/, '');
      const imgUrl = `${BACKEND_BASE}/api/results/${fileStem}_visual_validation.png`;
      try {
        const imgCheck = await fetch(imgUrl, { method: 'HEAD' });
        if (imgCheck.ok) {
          setValidationImgSrc(imgUrl);
        }
      } catch (_) {
        // Validation image optional
      }
    } catch (e: any) {
      setProcessingState('error');
      setApiError(e?.message ?? 'Unknown inference error');
    }
  };

  // ── Downloads ─────────────────────────────────────────────────────────────

  const handleDownloadMask = () => {
    if (!result) return;
    const filename = result.mask_path.split(/[\\/]/).pop();
    if (!filename) return;
    window.open(`${BACKEND_BASE}/api/results/${filename}`, '_blank');
  };

  const handleDownloadProbs = () => {
    if (!result) return;
    const fileStem = result.filename.replace(/\.[^/.]+$/, '');
    window.open(`${BACKEND_BASE}/api/results/${fileStem}_probabilities.npy`, '_blank');
  };

  const handleDownloadValidation = () => {
    if (!validationImgSrc) return;
    window.open(validationImgSrc, '_blank');
  };

  const isProcessing = processingState === 'uploading' || processingState === 'validating';

  return (
    <section id="real-analysis" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#071722] overflow-hidden">
      
      {/* Background Authentic SAR Radar Imagery — Preferred for SAR Workspace */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
          style={{ backgroundImage: `url('/images/sar-radar-ocean.jpg')` }}
        />
        {/* Restrained Navy Readability Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071722]/85 via-[#071722]/70 to-[#071722]/90" />
        <div className="absolute inset-0 bg-geo-grid opacity-20" />

        {/* Seamless vertical transition blends */}
        <div className="section-blend-top" />
        <div className="section-blend-bottom" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 sm:mb-16 gap-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse" />
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#00BFA6]">
                SAR WORKSPACE &amp; NEURAL INFERENCE
              </p>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
              U-Net SAR Oil Spill Segmentation
            </h2>
            <p className="text-base sm:text-lg text-[#A8BAC5] leading-relaxed">
              Upload an actual 2-band Synthetic Aperture Radar (SAR) GeoTIFF and run live inference
              through the trained deep learning model. Outputs include binary masks, raw probabilities,
              and geospatial validation layers.
            </p>
          </div>

          {/* Backend Status Card in Translucent Navy Glass */}
          <div className="bg-[#071722]/85 backdrop-blur-md border border-white/12 rounded-xl p-4 min-w-[280px] shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#A8BAC5] font-bold">
                Backend Status
              </span>
              <button
                onClick={checkBackendStatus}
                disabled={isCheckingStatus}
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0E3544] text-[#00BFA6] hover:text-white border border-white/10 transition-colors cursor-pointer"
              >
                {isCheckingStatus ? 'Checking...' : 'Check'}
              </button>
            </div>

            {!backendStatus && !backendError && (
              <p className="text-[11px] text-[#A8BAC5] font-mono">
                Click "Check" to verify FastAPI backend (port 8000).
              </p>
            )}

            {backendError && (
              <div className="flex items-start gap-2">
                <StatusDot ok={false} />
                <p className="text-[11px] text-red-400 font-mono leading-snug">{backendError}</p>
              </div>
            )}

            {backendStatus && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <StatusDot ok={backendStatus.checkpoint_found} pulse={backendStatus.checkpoint_found} />
                  <span className="text-[11px] font-mono text-white font-medium">
                    {backendStatus.checkpoint_found ? 'Checkpoint loaded' : 'Checkpoint NOT found'}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#A8BAC5] space-y-0.5 pl-4">
                  {backendStatus.model_metadata.epoch !== undefined && (
                    <div>Epoch: {backendStatus.model_metadata.epoch} · Dice: {backendStatus.model_metadata.val_dice?.toFixed(4)} · IoU: {backendStatus.model_metadata.val_iou?.toFixed(4)}</div>
                  )}
                  <div>Device: {backendStatus.device}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Workspace Container — Translucent Dark Navy Panel */}
        <div className="bg-[#071722]/85 backdrop-blur-xl rounded-xl border border-white/12 shadow-2xl overflow-hidden">

          {/* Toolbar */}
          <div className="bg-[#0A1F2C] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00BFA6] animate-pulse" />
              <span className="text-xs font-mono tracking-wider font-semibold text-white">
                REAL INFERENCE · U-Net Oil Spill Segmentation
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono text-[#A8BAC5]">
              <span>MODEL: best_oil_spill_unet.pth</span>
              <span className="text-white/20">·</span>
              <span>INPUT: 2-band SAR GeoTIFF → 512×512</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">

            {/* Left — Upload + Results */}
            <div className="lg:col-span-8 p-6 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#05111A]/80 flex flex-col gap-6">

              {/* Upload Zone */}
              <div>
                <label className="block text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase mb-3">
                  Step 1 — Upload 2-Band SAR GeoTIFF
                </label>
                <div
                  onDragOver={(e) => { e.preventDefault(); isDragging.current = true; }}
                  onDragLeave={() => { isDragging.current = false; }}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                    selectedFile
                      ? 'border-[#00BFA6] bg-[#00BFA6]/10'
                      : 'border-white/15 bg-[#071722]/50 hover:border-[#00BFA6] hover:bg-[#071722]/80'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".tif,.tiff"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {selectedFile ? (
                    <div className="space-y-1">
                      <div className="text-[#00BFA6] font-mono font-semibold text-sm">
                        ✓ {selectedFile.name}
                      </div>
                      <div className="text-[11px] text-[#A8BAC5] font-mono">
                        {fmtBytes(selectedFile.size)}
                      </div>
                      <div className="text-[10px] text-white mt-1 font-semibold">
                        Click or drop to replace
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-3xl">📡</div>
                      <p className="text-sm font-semibold text-white">
                        Drop a GeoTIFF here or click to browse
                      </p>
                      <p className="text-[11px] text-[#A8BAC5] font-mono">
                        Required: .tif / .tiff · 2-band SAR (VV + VH) · Any resolution
                      </p>
                    </div>
                  )}
                </div>

                {fileError && (
                  <div className="mt-2 text-xs text-red-300 font-mono bg-red-950/50 border border-red-500/40 rounded px-3 py-2">
                    ⚠ {fileError}
                  </div>
                )}
              </div>

              {/* Run Button */}
              <div>
                <label className="block text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase mb-3">
                  Step 2 — Run Inference
                </label>
                <button
                  onClick={runAnalysis}
                  disabled={!selectedFile || isProcessing || !!fileError}
                  className={`w-full py-3 px-6 rounded-lg text-sm font-bold transition-all shadow-md cursor-pointer ${
                    !selectedFile || isProcessing || fileError
                      ? 'bg-[#0E3544]/40 text-[#A8BAC5]/40 border border-white/10 cursor-not-allowed'
                      : 'bg-[#00BFA6] hover:bg-[#00A98F] text-[#071722] active:scale-[0.99] shadow-lg shadow-[#00BFA6]/20'
                  }`}
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      {processingMsg || 'Processing...'}
                    </span>
                  ) : (
                    'Run U-Net Oil Spill Analysis'
                  )}
                </button>

                {apiError && (
                  <div className="mt-2 text-xs text-red-300 font-mono bg-red-950/50 border border-red-500/40 rounded px-3 py-2 leading-relaxed">
                    <span className="font-bold">API Error:</span> {apiError}
                  </div>
                )}
              </div>

              {/* Results Visualisation — Clear Solid Output Display */}
              {result && (
                <div>
                  <label className="block text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase mb-4">
                    Step 3 — Results
                  </label>

                  {/* Disclaimer */}
                  <div className="mb-4 p-3 rounded-lg bg-amber-950/40 border border-amber-500/40 flex items-start gap-2">
                    <span className="text-amber-400 text-base shrink-0">⚠</span>
                    <p className="text-[11px] text-amber-200 font-mono leading-snug">
                      <span className="font-bold">PRELIMINARY AI-ASSISTED FINDING.</span> The output below is a U-Net model
                      prediction on the uploaded SAR scene. It has not been verified by a qualified analyst and does not
                      constitute a confirmed oil spill detection.
                    </p>
                  </div>

                  {/* 4-Panel Validation Image — Unobstructed solid display */}
                  {validationImgSrc && (
                    <div className="mb-4">
                      <ValidationImage
                        label="4-Panel Visual Validation"
                        description="Left→Right: Original SAR (VV band) · Binary mask · Probability heatmap · Segmentation overlay"
                        imgSrc={validationImgSrc}
                      />
                    </div>
                  )}

                  {/* Downloads */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      onClick={handleDownloadMask}
                      className="flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-white/10 bg-[#0E3544]/60 hover:bg-[#0E3544] text-xs font-mono text-white transition-colors cursor-pointer"
                    >
                      ↓ Binary Mask (.tif)
                    </button>
                    <button
                      onClick={handleDownloadProbs}
                      className="flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-white/10 bg-[#0E3544]/60 hover:bg-[#0E3544] text-xs font-mono text-white transition-colors cursor-pointer"
                    >
                      ↓ Probability Map (.npy)
                    </button>
                    <button
                      onClick={handleDownloadValidation}
                      className="flex items-center justify-center gap-2 py-2 px-3 rounded-md border border-white/10 bg-[#0E3544]/60 hover:bg-[#0E3544] text-xs font-mono text-white transition-colors cursor-pointer"
                    >
                      ↓ Validation PNG
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right — Stats Panel (Readable Semi-Transparent Dark Navy Panel) */}
            <div className="lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between bg-[#071722]/90 border-l border-white/10 text-white">

              <div>
                {/* Model Info */}
                <div className="pb-4 mb-5 border-b border-white/10">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase">
                      Inference Stats
                    </h3>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#00BFA6]/15 text-[#00BFA6] border border-[#00BFA6]/30">
                      REAL MODEL
                    </span>
                  </div>
                  <p className="text-xs text-[#A8BAC5]">
                    Actual U-Net output — not simulated
                  </p>
                </div>

                {/* Pre-result placeholder */}
                {!result && (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
                    <div className="text-4xl opacity-40">🛰️</div>
                    <p className="text-xs text-[#A8BAC5] font-mono leading-snug max-w-[200px]">
                      Upload a GeoTIFF and run analysis to see real inference results here.
                    </p>
                  </div>
                )}

                {/* Result stats */}
                {result && (
                  <div className="space-y-4">
                    <div className="space-y-0">
                      <FieldRow label="File" value={result.filename} />
                      <FieldRow label="Bands" value={`${result.bands} (SAR VV+VH)`} />
                      <FieldRow label="Original size" value={`${result.original_shape[0]}×${result.original_shape[1]}`} />
                      <FieldRow label="Model input size" value={`${result.input_shape[0]}×${result.input_shape[1]}`} />
                      <FieldRow label="Data type" value={result.dtype} />
                      <FieldRow label="Inference time" value={`${result.inference_time_sec.toFixed(3)} s`} />
                    </div>

                    {/* Spill ratio highlight */}
                    <div className="bg-[#0E3544]/60 rounded-lg p-4 border border-white/10 space-y-2">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-[#00BFA6] font-mono">
                        Prediction Summary
                      </div>
                      <div className="text-2xl font-bold text-white font-mono">
                        {fmtRatio(result.spill_pixel_ratio)}
                      </div>
                      <div className="text-[11px] text-[#A8BAC5]">
                        of 512×512 pixels classified as potential spill
                      </div>
                      {/* Proportion bar */}
                      <div className="w-full bg-[#05111A] rounded-full h-2 mt-1 overflow-hidden">
                        <div
                          className="bg-[#00BFA6] h-2 rounded-full transition-all duration-700"
                          style={{ width: `${Math.min(result.spill_pixel_ratio * 100, 100)}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-[#A8BAC5] font-mono leading-snug pt-1">
                        Threshold: 0.50 sigmoid. Requires analyst review before any operational conclusion.
                      </p>
                    </div>

                    {/* Outputs on disk */}
                    <div className="bg-[#0A1F2C] rounded-lg p-3 border border-white/10 text-[10px] font-mono text-[#A8BAC5] space-y-1">
                      <div className="font-bold text-white text-[11px] mb-1">Saved to server:</div>
                      <div className="truncate text-[#00BFA6]">📄 {result.mask_path.split('\\').pop()}</div>
                      <div className="truncate text-[#00BFA6]">📄 {result.overlay_path.split('\\').pop()}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Separator from demo */}
              <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-[10px] font-mono text-[#A8BAC5] leading-snug">
                  ↑ Real U-Net inference workspace<br />
                  ↕ Scroll up for simulated demo workspace
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Real inference disclaimer */}
        <div className="mt-5 p-4 rounded-lg bg-[#071722]/85 backdrop-blur-md border border-white/10 flex items-start gap-3.5 shadow-sm">
          <div className="w-5 h-5 rounded-full bg-[#0E3544] text-[#00BFA6] flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
            !
          </div>
          <div className="text-xs text-[#A8BAC5] leading-relaxed">
            <span className="font-semibold text-white uppercase font-mono mr-1">
              Real Inference Disclaimer:
            </span>
            This workspace runs the actual trained U-Net model (epoch 8, val_dice=0.6687, val_iou=0.5022)
            on the uploaded SAR GeoTIFF. Predictions are preliminary automated screening results.
            No confidence scores, vessel correlations, coordinates or area estimates are inferred or displayed
            beyond the direct model output. All findings require qualified geospatial analyst review.
          </div>
        </div>

      </div>
    </section>
  );
};
