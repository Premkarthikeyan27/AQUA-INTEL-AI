import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ModelInfo } from '../types/navigation';

interface NewAnalysisPageProps {
  onNavigate: (path: string) => void;
}

interface PolarizationMetadata {
  band_1_detected: string | null;
  band_2_detected: string | null;
  channel_0_source: string | null;
  channel_1_source: string | null;
  reordered: boolean;
  status: string;
  reason: string;
}

interface InspectResponse {
  filename: string;
  bands: number;
  original_shape: [number, number];
  dtype: string;
  crs: string;
  band_descriptions: [string | null, string | null];
  polarization: PolarizationMetadata;
  requires_manual_confirmation: boolean;
  manual_options: Array<{ id: string; label: string }>;
}

interface AnalyzeResponse {
  id: string;
  filename: string;
  original_shape: [number, number];
  input_shape: [number, number];
  spill_pixel_ratio: number;
  inference_time_sec: number;
  mask_path: string;
  overlay_path: string;
  validation_png?: string;
  dtype: string;
  bands: number;
  crs?: string;
  polarization?: PolarizationMetadata;
  status: string;
}

type ProcessingState = 'idle' | 'validating' | 'uploading' | 'done' | 'error';

const BACKEND_BASE = (import.meta as any).env?.VITE_BACKEND_URL || '/pyapi';

function fmtBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fmtRatio(r: number): string {
  return `${(r * 100).toFixed(4)}%`;
}

const FieldRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-center justify-between py-2 border-b border-white/10 last:border-0 font-mono text-xs">
    <span className="text-[#A8BAC5]">{label}</span>
    <span className="font-semibold text-white text-right max-w-[65%] truncate">{value}</span>
  </div>
);

export const NewAnalysisPage: React.FC<NewAnalysisPageProps> = ({ onNavigate }) => {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [processingMsg, setProcessingMsg] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [validationImgSrc, setValidationImgSrc] = useState<string | null>(null);

  // Polarization detection state
  const [inspectData, setInspectData] = useState<InspectResponse | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [requiresManualMapping, setRequiresManualMapping] = useState(false);
  const [userBandMapping, setUserBandMapping] = useState<'VH_VV' | 'VV_VH' | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDragging = useRef(false);

  useEffect(() => {
    fetch(`${BACKEND_BASE}/api/model-info`)
      .then((res) => res.json())
      .then((data: ModelInfo) => setModelInfo(data))
      .catch(() => {});
  }, []);

  const inspectUploadedFile = async (file: File) => {
    setIsInspecting(true);
    setInspectData(null);
    setRequiresManualMapping(false);
    setUserBandMapping(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${BACKEND_BASE}/api/inspect-geotiff`, {
        method: 'POST',
        body: fd,
      });

      if (!res.ok) {
        let err = `File inspection failed (HTTP ${res.status})`;
        try {
          const j = await res.json();
          err = j.detail || err;
        } catch (_) {}
        setFileError(err);
        return;
      }

      const data: InspectResponse = await res.json();
      setInspectData(data);
      if (data.requires_manual_confirmation) {
        setRequiresManualMapping(true);
        // Default to Sentinel-1 training convention: VH_VV
        setUserBandMapping('VH_VV');
      }
    } catch (e: any) {
      setFileError(e?.message || 'Failed to inspect file');
    } finally {
      setIsInspecting(false);
    }
  };

  const validateAndSetFile = (file: File) => {
    setFileError(null);
    setResult(null);
    setApiError(null);
    setValidationImgSrc(null);
    setInspectData(null);
    setRequiresManualMapping(false);
    setUserBandMapping(null);

    const name = file.name.toLowerCase();
    if (!name.endsWith('.tif') && !name.endsWith('.tiff')) {
      setFileError(`Invalid file format: "${file.name}". Only .tif / .tiff GeoTIFF files are accepted.`);
      setSelectedFile(null);
      return;
    }
    if (file.size === 0) {
      setFileError('The selected file is empty (0 bytes).');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    inspectUploadedFile(file);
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

  const runAnalysis = async () => {
    if (!selectedFile) return;

    setProcessingState('uploading');
    setProcessingMsg('Uploading 2-band SAR GeoTIFF with verified [VH, VV] alignment...');
    setApiError(null);
    setResult(null);
    setValidationImgSrc(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      if (userBandMapping) {
        formData.append('user_band_mapping', userBandMapping);
      }

      setProcessingMsg('Executing trained U-Net neural segmentation...');
      const res = await fetch(`${BACKEND_BASE}/api/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        let errorDetail = `HTTP ${res.status}`;
        try {
          const errJson = await res.json();
          if (errJson.requires_manual_confirmation) {
            setRequiresManualMapping(true);
            setUserBandMapping('VH_VV');
            throw new Error('Polarization metadata is missing. Please confirm band arrangement below and re-run.');
          }
          errorDetail = errJson.detail || errorDetail;
        } catch (ex: any) {
          if (ex.message.includes('confirm band arrangement')) throw ex;
        }
        throw new Error(errorDetail);
      }

      setProcessingMsg('Decoding segmentation tensor & building validation layers...');
      const data: AnalyzeResponse = await res.json();
      setResult(data);
      setProcessingState('done');

      // Fetch the generated 4-panel visual validation PNG
      const fileStem = data.id || selectedFile.name.replace(/\.[^/.]+$/, '');
      const imgUrl = `${BACKEND_BASE}/api/results/${fileStem}_visual_validation.png`;
      try {
        const imgCheck = await fetch(imgUrl, { method: 'HEAD' });
        if (imgCheck.ok) {
          setValidationImgSrc(imgUrl);
        }
      } catch (_) {}
    } catch (e: any) {
      setProcessingState('error');
      setApiError(e?.message ?? 'Unknown inference failure');
    }
  };

  const handleDownloadMask = () => {
    if (!result) return;
    const filename = result.mask_path.split(/[\\/]/).pop();
    if (!filename) return;
    window.open(`${BACKEND_BASE}/api/results/${filename}`, '_blank');
  };

  const handleDownloadProbs = () => {
    if (!result) return;
    const filename = result.overlay_path.split(/[\\/]/).pop();
    if (!filename) return;
    window.open(`${BACKEND_BASE}/api/results/${filename}`, '_blank');
  };

  const handleDownloadValidation = () => {
    if (!validationImgSrc) return;
    window.open(validationImgSrc, '_blank');
  };

  const isProcessing = processingState === 'uploading' || processingState === 'validating';

  return (
    <div className="flex-1 w-full max-w-full box-border pt-24 pb-20 px-4 sm:px-6 lg:px-8 bg-[#071722] relative overflow-hidden text-white min-h-[calc(100vh-64px)]">
      {/* Background Aerial Ocean Image */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 opacity-35 mix-blend-luminosity filter contrast-125"
          style={{
            backgroundImage: `url('/images/sar-radar-ocean.jpg')`,
            backgroundPosition: 'center 40%',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071722]/90 via-[#071722]/80 to-[#071722]" />
        <div className="absolute inset-0 bg-geo-grid opacity-20" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-6">
        
        {/* Navigation Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#00BFA6] mb-1.5">
              <button
                onClick={() => onNavigate('/workspace')}
                className="hover:underline text-[#A8BAC5] hover:text-white cursor-pointer"
              >
                SAR WORKSPACE
              </button>
              <span className="text-white/20">/</span>
              <span>NEW ANALYSIS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Execute U-Net SAR Oil Spill Segmentation
            </h1>
          </div>

          <button
            onClick={() => onNavigate('/workspace')}
            className="px-4 py-2 text-xs font-mono font-medium text-[#A8BAC5] hover:text-white bg-[#071722]/80 hover:bg-[#0E3544] border border-white/15 rounded-md transition-colors cursor-pointer self-start sm:self-auto backdrop-blur-sm"
          >
            ← Return to Workspace
          </button>
        </div>

        {/* Two-Panel Interface */}
        <div className="bg-[#071722]/85 backdrop-blur-xl rounded-xl border border-white/12 shadow-2xl overflow-hidden">
          
          {/* Top Panel Bar */}
          <div className="bg-[#0A1F2C] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 text-xs font-mono">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00BFA6] animate-pulse"></span>
              <span className="font-bold text-white uppercase tracking-wider">
                REAL INFERENCE // U-NET SEGMENTATION
              </span>
            </div>
            <div className="text-[#A8BAC5] flex items-center gap-2 text-[11px]">
              <span>CHECKPOINT: {modelInfo?.checkpoint || 'best_oil_spill_unet.pth'}</span>
              <span className="text-white/20">·</span>
              <span>INPUT: 2-Band SAR (VV+VH) → 512×512</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
            
            {/* Left Panel: Upload Zone, Controls, and Output Visualisation */}
            <div className="lg:col-span-8 p-6 sm:p-7 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#05111A]/80 flex flex-col gap-6">
              
              {/* Step 1: Upload */}
              <div>
                <label className="block text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase mb-2.5">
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
                    <div className="space-y-1.5">
                      <div className="text-[#00BFA6] font-mono font-semibold text-sm">
                        ✓ {selectedFile.name}
                      </div>
                      <div className="text-xs text-[#A8BAC5] font-mono">
                        File Size: {fmtBytes(selectedFile.size)} · Format: GeoTIFF
                      </div>
                      <div className="text-[11px] text-white/80 font-mono pt-1">
                        Click or drop another file to replace
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-3xl">📡</div>
                      <p className="text-sm font-semibold text-white">
                        Drop a 2-band SAR GeoTIFF here or click to browse
                      </p>
                      <p className="text-xs text-[#A8BAC5] font-mono">
                        Required: .tif / .tiff · 2-band SAR (VV + VH) · Sentinel-1 C-SAR or compatible
                      </p>
                    </div>
                  )}
                </div>

                {/* Detected Polarization Mapping Block */}
                {isInspecting && (
                  <div className="mt-3 p-3.5 rounded-lg bg-[#0E3544]/60 border border-white/10 text-xs font-mono text-[#A8BAC5] flex items-center gap-2">
                    <svg className="animate-spin h-3.5 w-3.5 text-[#00BFA6]" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Inspecting GeoTIFF headers and SAR polarization metadata...</span>
                  </div>
                )}

                {inspectData && !requiresManualMapping && (
                  <div className="mt-3.5 rounded-lg border border-[#00BFA6]/40 bg-[#00BFA6]/10 p-4 text-xs font-mono space-y-3">
                    <div className="flex items-center justify-between border-b border-[#00BFA6]/20 pb-2">
                      <div className="flex items-center gap-2 font-bold text-white uppercase tracking-wider text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-[#00BFA6]"></span>
                        <span>Polarization Validated // Auto-Mapped</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#00BFA6]/20 text-[#00BFA6] font-semibold border border-[#00BFA6]/40">
                        INPUT: [VH, VV]
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-white">
                      <div className="bg-[#071722]/80 p-3 rounded border border-white/10 space-y-1">
                        <div className="text-[10px] text-[#A8BAC5] uppercase font-bold tracking-wider">
                          Detected GeoTIFF:
                        </div>
                        <div className="text-white text-xs">
                          • Band 1: <span className="font-bold text-[#00BFA6]">{inspectData.polarization.band_1_detected || 'Unknown'}</span>
                        </div>
                        <div className="text-white text-xs">
                          • Band 2: <span className="font-bold text-[#00BFA6]">{inspectData.polarization.band_2_detected || 'Unknown'}</span>
                        </div>
                      </div>

                      <div className="bg-[#071722]/80 p-3 rounded border border-white/10 space-y-1">
                        <div className="text-[10px] text-[#A8BAC5] uppercase font-bold tracking-wider">
                          Model Input Mapping:
                        </div>
                        <div className="text-white text-xs">
                          • Channel 0: <span className="font-bold text-white">{inspectData.polarization.channel_0_source}</span>
                        </div>
                        <div className="text-white text-xs">
                          • Channel 1: <span className="font-bold text-white">{inspectData.polarization.channel_1_source}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-[#A8BAC5] leading-relaxed pt-0.5 flex items-center gap-1.5">
                      <span className="text-[#00BFA6]">✓</span>
                      {inspectData.polarization.reordered ? (
                        <span>Channels will be reordered to [VH, VV] before per-channel percentile normalization.</span>
                      ) : (
                        <span>Input GeoTIFF bands already match model [VH, VV] convention. Original order preserved.</span>
                      )}
                    </div>
                  </div>
                )}

                {requiresManualMapping && (
                  <div className="mt-3.5 rounded-lg border border-amber-500/40 bg-amber-950/30 p-4 text-xs font-mono space-y-3">
                    <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                      <div className="flex items-center gap-2 font-bold text-amber-200 uppercase tracking-wider text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                        <span>Polarization Metadata Missing // Manual Confirmation Required</span>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/40">
                        ACTION REQUIRED
                      </span>
                    </div>

                    <p className="text-[#A8BAC5] text-[11px] leading-relaxed">
                      Raster does not contain embedded polarization tags. Please select the physical band arrangement before U-Net inference:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setUserBandMapping('VH_VV')}
                        className={`p-3 rounded border text-left cursor-pointer transition-all ${
                          userBandMapping === 'VH_VV'
                            ? 'border-[#00BFA6] bg-[#00BFA6]/15 text-white ring-1 ring-[#00BFA6]'
                            : 'border-white/10 bg-[#071722]/60 hover:bg-[#071722] text-[#A8BAC5]'
                        }`}
                      >
                        <div className="font-bold text-xs text-white">Band 1: VH · Band 2: VV</div>
                        <div className="text-[10px] text-[#A8BAC5] mt-0.5">Sentinel-1 Training Convention (Default)</div>
                        <div className="text-[10px] text-[#00BFA6] font-semibold mt-1">→ Model: Ch0 = Band 1 (VH), Ch1 = Band 2 (VV)</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUserBandMapping('VV_VH')}
                        className={`p-3 rounded border text-left cursor-pointer transition-all ${
                          userBandMapping === 'VV_VH'
                            ? 'border-[#00BFA6] bg-[#00BFA6]/15 text-white ring-1 ring-[#00BFA6]'
                            : 'border-white/10 bg-[#071722]/60 hover:bg-[#071722] text-[#A8BAC5]'
                        }`}
                      >
                        <div className="font-bold text-xs text-white">Band 1: VV · Band 2: VH</div>
                        <div className="text-[10px] text-[#A8BAC5] mt-0.5">Synthetic / Reordered Format</div>
                        <div className="text-[10px] text-[#00BFA6] font-semibold mt-1">→ Model: Ch0 = Band 2 (VH), Ch1 = Band 1 (VV)</div>
                      </button>
                    </div>

                    <div className="bg-[#071722]/80 p-2.5 rounded border border-white/10 text-[11px] text-[#A8BAC5]">
                      Model input mapping:{' '}
                      <span className="font-bold text-white">
                        {userBandMapping === 'VH_VV'
                          ? 'Channel 0: Band 1 (VH) · Channel 1: Band 2 (VV)'
                          : 'Channel 0: Band 2 (VH) · Channel 1: Band 1 (VV)'}
                      </span>
                    </div>
                  </div>
                )}

                {fileError && (
                  <div className="mt-2.5 text-xs text-red-300 font-mono bg-red-950/40 border border-red-500/40 rounded px-3 py-2">
                    ⚠ {fileError}
                  </div>
                )}
              </div>

              {/* Step 2: Run Inference Button */}
              <div>
                <label className="block text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase mb-2.5">
                  Step 2 — Execute Neural Inference
                </label>
                
                <button
                  onClick={runAnalysis}
                  disabled={!selectedFile || isProcessing || !!fileError}
                  className={`w-full py-3.5 px-6 rounded-lg text-sm font-bold font-mono transition-all shadow-md cursor-pointer ${
                    !selectedFile || isProcessing || fileError
                      ? 'bg-[#0E3544]/40 text-[#A8BAC5]/40 border border-white/10 cursor-not-allowed'
                      : 'bg-[#00BFA6] hover:bg-[#00A98F] text-[#071722] active:scale-[0.99] shadow-lg shadow-[#00BFA6]/25'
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
                  <div className="mt-2.5 text-xs text-red-300 font-mono bg-red-950/40 border border-red-500/40 rounded px-3.5 py-2.5">
                    <span className="font-bold">Inference Error:</span> {apiError}
                  </div>
                )}
              </div>

              {/* Step 3: Real Model Results */}
              {result && (
                <div className="space-y-4 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase">
                      Step 3 — Analysis Results
                    </label>
                    <button
                      onClick={() => onNavigate(`/results/${result.id}`)}
                      className="px-3 py-1.5 text-xs font-mono font-bold text-[#071722] bg-[#00BFA6] hover:bg-[#00A98F] rounded transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <span>Open Full Dossier</span>
                      <span>→</span>
                    </button>
                  </div>

                  {/* Evidentiary Disclaimer Alert */}
                  <div className="p-3.5 rounded-lg bg-amber-950/40 border border-amber-500/40 flex items-start gap-2.5 text-xs font-mono text-amber-200">
                    <span className="text-amber-400 font-bold text-sm">⚠</span>
                    <p className="leading-snug">
                      <span className="font-bold text-white">PRELIMINARY AI-ASSISTED SCREENING:</span> The output below
                      is a trained neural U-Net segmentation. It represents an automated anomaly screening layer and
                      requires qualified analyst verification prior to enforcement action.
                    </p>
                  </div>

                  {/* 4-Panel Visual Validation PNG */}
                  {validationImgSrc && (
                    <div className="bg-[#071722] rounded-lg border border-white/15 overflow-hidden shadow-2xl">
                      <div className="bg-[#0E3544] px-4 py-2 flex items-center justify-between border-b border-white/10 text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6]" />
                          <span className="font-semibold text-white uppercase tracking-wider">
                            4-Panel Visual Validation
                          </span>
                        </div>
                        <span className="text-[#A8BAC5] text-[10px]">
                          VV SAR · Heatmap · Binary Mask · Overlay
                        </span>
                      </div>
                      <div className="p-2.5 bg-[#05111A]">
                        <img
                          src={validationImgSrc}
                          alt="4-Panel Visual Validation"
                          className="w-full rounded border border-white/10"
                        />
                      </div>
                    </div>
                  )}

                  {/* Download Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-xs">
                    <button
                      onClick={handleDownloadMask}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md border border-white/15 bg-[#0E3544]/70 hover:bg-[#0E3544] text-white transition-colors cursor-pointer"
                    >
                      ↓ Binary Mask (.tif)
                    </button>
                    <button
                      onClick={handleDownloadProbs}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md border border-white/15 bg-[#0E3544]/70 hover:bg-[#0E3544] text-white transition-colors cursor-pointer"
                    >
                      ↓ Probability Matrix (.npy)
                    </button>
                    <button
                      onClick={handleDownloadValidation}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-md border border-white/15 bg-[#0E3544]/70 hover:bg-[#0E3544] text-white transition-colors cursor-pointer"
                    >
                      ↓ Validation Composite (.png)
                    </button>
                  </div>

                </div>
              )}

            </div>

            {/* Right Panel: Stats & Raster Metadata */}
            <div className="lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between bg-[#071722]/90 border-l border-white/10 text-white">
              
              <div className="space-y-6">
                {/* Header */}
                <div className="pb-4 border-b border-white/10">
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase">
                      Inference Telemetry
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#00BFA6]/15 text-[#00BFA6] border border-[#00BFA6]/30">
                      AUTHENTIC MODEL
                    </span>
                  </div>
                  <p className="text-xs text-[#A8BAC5]">
                    Direct output from trained U-Net checkpoint
                  </p>
                </div>

                {!result ? (
                  <div className="py-16 text-center space-y-3 font-mono text-xs text-[#A8BAC5]">
                    <div className="text-4xl opacity-40">🛰️</div>
                    <p className="leading-relaxed max-w-[220px] mx-auto">
                      Upload a 2-band SAR GeoTIFF to see genuine raster telemetry and segmentation metrics here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Raster Metadata */}
                    <div className="space-y-0.5">
                      <FieldRow label="Scene Filename" value={result.filename} />
                      <FieldRow
                        label="Detected Polarization"
                        value={
                          result.polarization
                            ? `B1: ${result.polarization.band_1_detected || 'Unknown'} · B2: ${result.polarization.band_2_detected || 'Unknown'}`
                            : `${result.bands} Bands (VV + VH)`
                        }
                      />
                      <FieldRow
                        label="Neural Model Mapping"
                        value={
                          result.polarization
                            ? `Ch0: ${result.polarization.channel_0_source} · Ch1: ${result.polarization.channel_1_source}`
                            : 'Ch0: VH · Ch1: VV'
                        }
                      />
                      <FieldRow label="Original Dimensions" value={`${result.original_shape[0]} × ${result.original_shape[1]} px`} />
                      <FieldRow label="Model Input Dimensions" value={`${result.input_shape[0]} × ${result.input_shape[1]} px`} />
                      <FieldRow label="Data Type" value={result.dtype} />
                      <FieldRow label="Inference Latency" value={`${result.inference_time_sec.toFixed(3)} s`} />
                      <FieldRow label="CRS / Datum" value={result.crs || 'EPSG:4326'} />
                    </div>

                    {/* Spill Coverage Box */}
                    <div className="bg-[#0E3544]/60 rounded-lg p-4 border border-white/10 space-y-2">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-[#00BFA6] font-mono">
                        Spill Coverage Ratio
                      </div>
                      <div className="text-3xl font-bold text-white font-mono">
                        {fmtRatio(result.spill_pixel_ratio)}
                      </div>
                      <div className="text-xs text-[#A8BAC5] font-mono">
                        fraction of 512×512 scene classified as potential oil spill
                      </div>
                      
                      <div className="w-full bg-[#05111A] rounded-full h-2 mt-2 overflow-hidden">
                        <div
                          className="bg-[#00BFA6] h-2 rounded-full transition-all duration-700"
                          style={{ width: `${Math.min(result.spill_pixel_ratio * 100, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Saved Server Artifacts */}
                    <div className="bg-[#0A1F2C] rounded-lg p-3.5 border border-white/10 text-[11px] font-mono space-y-1.5 text-[#A8BAC5]">
                      <div className="font-bold text-white text-xs mb-1">Generated Server Artifacts:</div>
                      <div className="truncate text-[#00BFA6]">📄 {result.mask_path.split(/[\\/]/).pop()}</div>
                      <div className="truncate text-[#00BFA6]">📄 {result.overlay_path.split(/[\\/]/).pop()}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Back to Workspace button */}
              <div className="pt-6 border-t border-white/10">
                <button
                  onClick={() => onNavigate('/workspace')}
                  className="w-full py-2.5 px-4 rounded-md border border-white/15 bg-[#071722]/80 hover:bg-[#0E3544] text-xs font-mono text-[#A8BAC5] hover:text-white transition-colors cursor-pointer text-center"
                >
                  Return to SAR Workspace
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
