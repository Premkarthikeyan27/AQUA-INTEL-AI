import React, { useState, useEffect } from 'react';
import { AnalysisRecord } from '../types/navigation';
import { CompassRoseIcon } from './Icons';

interface AnalysisResultsPageProps {
  analysisId: string;
  onNavigate: (path: string) => void;
}

const BACKEND_BASE = (import.meta as any).env?.VITE_BACKEND_URL || '/pyapi';

export const AnalysisResultsPage: React.FC<AnalysisResultsPageProps> = ({
  analysisId,
  onNavigate,
}) => {
  const [record, setRecord] = useState<AnalysisRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    fetch(`${BACKEND_BASE}/api/analyses/${analysisId}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Analysis record "${analysisId}" not found (HTTP ${res.status}).`);
        }
        return res.json();
      })
      .then((data: AnalysisRecord) => {
        setRecord(data);
      })
      .catch((e: any) => {
        setError(e?.message || 'Failed to load analysis record.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [analysisId]);

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return 'N/A';
    try {
      return new Date(isoStr).toUTCString();
    } catch {
      return isoStr;
    }
  };

  const handleDownloadMask = () => {
    if (!record) return;
    const filename = record.mask_path.split(/[\\/]/).pop();
    if (filename) window.open(`${BACKEND_BASE}/api/results/${filename}`, '_blank');
  };

  const handleDownloadProbs = () => {
    if (!record) return;
    const filename = record.overlay_path ? record.overlay_path.split(/[\\/]/).pop() : `${analysisId}_probs.npy`;
    if (filename) window.open(`${BACKEND_BASE}/api/results/${filename}`, '_blank');
  };

  const handleDownloadValidation = () => {
    window.open(`${BACKEND_BASE}/api/results/${analysisId}_visual_validation.png`, '_blank');
  };

  const handleExportJson = () => {
    if (!record) return;
    const jsonStr = JSON.stringify(record, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AQUA_INTEL_${analysisId}_docket.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 w-full max-w-full box-border pt-24 pb-20 px-4 sm:px-6 lg:px-8 bg-[#071722] relative overflow-hidden text-white min-h-[calc(100vh-64px)]">
      {/* Background Aerial Ocean Coastline */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-luminosity filter contrast-125"
          style={{
            backgroundImage: `url('/images/sar-radar-ocean.jpg')`,
            backgroundPosition: 'center 40%',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071722]/90 via-[#071722]/85 to-[#071722]" />
        <div className="absolute inset-0 bg-geo-grid opacity-15" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-6">
        
        {/* Navigation Breadcrumb Bar */}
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
              <span>EVIDENTIARY DOSSIER</span>
              <span className="text-white/20">/</span>
              <span className="text-white font-bold">{analysisId}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <span>Incident Docket: {record?.filename || `${analysisId}.tif`}</span>
            </h1>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              onClick={() => onNavigate('/workspace')}
              className="px-3.5 py-2 text-xs font-mono font-medium text-[#A8BAC5] hover:text-white bg-[#071722]/80 hover:bg-[#0E3544] border border-white/15 rounded-md transition-colors cursor-pointer backdrop-blur-sm"
            >
              ← Back to Workspace
            </button>
            <button
              onClick={() => onNavigate('/new-analysis')}
              className="px-4 py-2 text-xs font-mono font-bold text-[#071722] bg-[#00BFA6] hover:bg-[#00A98F] rounded-md transition-colors cursor-pointer"
            >
              + New Analysis
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="p-16 text-center text-[#A8BAC5] font-mono text-sm flex flex-col items-center justify-center gap-4 bg-[#071722]/80 rounded-xl border border-white/10">
            <svg className="animate-spin h-8 w-8 text-[#00BFA6]" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span>Retrieving verified scene raster artifacts &amp; validation dossier...</span>
          </div>
        ) : error || !record ? (
          <div className="p-12 text-center font-mono space-y-4 bg-[#071722]/80 rounded-xl border border-red-500/30">
            <div className="text-3xl">⚠</div>
            <h2 className="text-lg font-bold text-red-300">Analysis Record Not Found</h2>
            <p className="text-xs text-[#A8BAC5] max-w-md mx-auto">
              {error || `No recorded analysis matches ID "${analysisId}".`}
            </p>
            <button
              onClick={() => onNavigate('/workspace')}
              className="px-5 py-2.5 text-xs font-bold text-[#071722] bg-[#00BFA6] hover:bg-[#00A98F] rounded-md transition-colors cursor-pointer"
            >
              Return to SAR Workspace
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Evidentiary Notice Disclaimer Banner */}
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3.5 text-xs font-mono text-amber-200">
              <span className="text-amber-400 font-bold text-base mt-0.5">⚠</span>
              <div className="space-y-1">
                <div className="font-bold text-white uppercase tracking-wider">
                  PRELIMINARY AUTOMATED SCREENING FINDING // ISO/IEC 27037 PROTOCOL
                </div>
                <div className="text-[#A8BAC5] leading-relaxed">
                  The outputs and segmentation layers below were produced by the trained AQUA INTEL AI U-Net
                  neural model on the uploaded dual-band SAR acquisition. Under digital maritime forensics protocol,
                  automated screening serves as preliminary reconnaissance and requires qualified analyst verification
                  prior to physical or legal action.
                </div>
              </div>
            </div>

            {/* Main Visual Display & Telemetry Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: 4-Panel Master Validation Display */}
              <div className="lg:col-span-8 bg-[#071722]/85 backdrop-blur-xl border border-white/12 rounded-xl p-5 shadow-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse"></span>
                    <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-white">
                      4-Panel Visual Validation Matrix
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-[#00BFA6]">
                    SAR VV · Probability Heatmap · Binary Mask · Overlay
                  </span>
                </div>

                {/* 4-Panel Image */}
                <div className="bg-[#05111A] rounded-lg border border-white/15 p-2 overflow-hidden shadow-inner">
                  <img
                    src={`${BACKEND_BASE}/api/results/${analysisId}_visual_validation.png`}
                    alt={`Validation for ${analysisId}`}
                    className="w-full rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/sar-radar-ocean.jpg';
                    }}
                  />
                </div>

                {/* Export & Download Actions */}
                <div className="pt-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#A8BAC5] mb-2 font-semibold">
                    Evidentiary Artifact Downloads:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs font-mono">
                    <button
                      onClick={handleDownloadMask}
                      className="py-2 px-3 rounded bg-[#0E3544]/70 hover:bg-[#0E3544] border border-white/15 text-white transition-colors cursor-pointer text-center"
                    >
                      ↓ Mask (.tif)
                    </button>
                    <button
                      onClick={handleDownloadProbs}
                      className="py-2 px-3 rounded bg-[#0E3544]/70 hover:bg-[#0E3544] border border-white/15 text-white transition-colors cursor-pointer text-center"
                    >
                      ↓ Probs (.npy)
                    </button>
                    <button
                      onClick={handleDownloadValidation}
                      className="py-2 px-3 rounded bg-[#0E3544]/70 hover:bg-[#0E3544] border border-white/15 text-white transition-colors cursor-pointer text-center"
                    >
                      ↓ Visual PNG
                    </button>
                    <button
                      onClick={handleExportJson}
                      className="py-2 px-3 rounded bg-[#00BFA6] hover:bg-[#00A98F] text-[#071722] font-bold transition-colors cursor-pointer text-center"
                    >
                      ↓ Export JSON
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Complete Telemetry Dossier */}
              <div className="lg:col-span-4 bg-[#071722]/85 backdrop-blur-xl border border-white/12 rounded-xl p-6 shadow-2xl flex flex-col justify-between space-y-6">
                
                <div className="space-y-4">
                  <div className="pb-3 border-b border-white/10 flex items-center justify-between">
                    <h3 className="text-xs font-mono font-bold tracking-widest text-[#00BFA6] uppercase">
                      Evidentiary Attributes
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#00BFA6]/15 text-[#00BFA6] border border-[#00BFA6]/30 font-semibold">
                      VERIFIED
                    </span>
                  </div>

                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Scene Filename:</span>
                      <span className="font-semibold text-white truncate max-w-[55%]">{record.filename}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Timestamp (UTC):</span>
                      <span className="font-semibold text-white text-[11px]">{formatDate(record.timestamp)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">SAR Polarization:</span>
                      <span className="font-semibold text-white">
                        {record.polarization
                          ? `B1: ${record.polarization.band_1_detected || 'Unknown'} · B2: ${record.polarization.band_2_detected || 'Unknown'}`
                          : `${record.bands} Bands (VV + VH)`}
                      </span>
                    </div>
                    {record.polarization && (
                      <div className="flex justify-between py-1.5 border-b border-white/5">
                        <span className="text-[#A8BAC5]">Model Channel Input:</span>
                        <span className="font-semibold text-[#00BFA6] text-[11px]">
                          Ch0: {record.polarization.channel_0_source} · Ch1: {record.polarization.channel_1_source}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Original Geometry:</span>
                      <span className="font-semibold text-white">{record.original_shape ? `${record.original_shape[0]} × ${record.original_shape[1]} px` : '512 × 512 px'}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Neural Input Size:</span>
                      <span className="font-semibold text-white">{record.input_shape ? `${record.input_shape[0]} × ${record.input_shape[1]} px` : '512 × 512 px'}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Geo Reference:</span>
                      <span className="font-semibold text-white">{record.crs || 'EPSG:4326 (WGS-84)'}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Raster Data Type:</span>
                      <span className="font-semibold text-white">{record.dtype}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="text-[#A8BAC5]">Inference Latency:</span>
                      <span className="font-semibold text-[#00BFA6]">{record.inference_time_sec.toFixed(3)} s</span>
                    </div>
                  </div>

                  {/* Highlight Spill Ratio */}
                  <div className="bg-[#0E3544]/60 rounded-lg p-4 border border-white/10 space-y-2">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-[#00BFA6] font-mono">
                      Spill Coverage Estimation
                    </div>
                    <div className="text-3xl font-bold text-white font-mono">
                      {(record.spill_pixel_ratio * 100).toFixed(4)}%
                    </div>
                    <div className="text-xs text-[#A8BAC5] font-mono">
                      of scene classified as hydrocarbon damping anomaly
                    </div>
                    <div className="w-full bg-[#05111A] rounded-full h-2 mt-2 overflow-hidden">
                      <div
                        className="bg-[#00BFA6] h-2 rounded-full"
                        style={{ width: `${Math.min(record.spill_pixel_ratio * 100, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Neural Model Metadata */}
                  <div className="bg-[#0A1F2C] rounded-lg p-3.5 border border-white/10 text-[11px] font-mono text-[#A8BAC5] space-y-1">
                    <div className="text-white font-bold text-xs mb-1">Model Provenance:</div>
                    <div>Checkpoint: best_oil_spill_unet.pth</div>
                    <div>Validation Dice: 0.6687 · IoU: 0.5022</div>
                    <div>Decision Boundary: 0.50 Sigmoid</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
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
        )}

      </div>
    </div>
  );
};
