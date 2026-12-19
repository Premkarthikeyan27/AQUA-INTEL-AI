import React, { useState, useEffect } from 'react';
import { AnalysisRecord, ModelInfo } from '../types/navigation';
import { CompassRoseIcon } from './Icons';

interface WorkspacePageProps {
  onNavigate: (path: string) => void;
}

const BACKEND_BASE = (import.meta as any).env?.VITE_BACKEND_URL || '/pyapi';

export const WorkspacePage: React.FC<WorkspacePageProps> = ({ onNavigate }) => {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Fetch live model info
      const modelRes = await fetch(`${BACKEND_BASE}/api/model-info`);
      if (modelRes.ok) {
        const mData: ModelInfo = await modelRes.json();
        setModelInfo(mData);
      }

      // 2. Fetch real completed analyses from backend
      const analysesRes = await fetch(`${BACKEND_BASE}/api/analyses`);
      if (analysesRes.ok) {
        const aData = await analysesRes.json();
        setAnalyses(aData.analyses || []);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to connect to backend service.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="flex-1 w-full max-w-full box-border pt-24 pb-20 px-4 sm:px-6 lg:px-8 bg-[#071722] relative overflow-hidden text-white min-h-[calc(100vh-64px)]">
      {/* Background Aerial Ocean Coastline Image with Navy Overlay */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 opacity-40 mix-blend-luminosity filter contrast-125"
          style={{
            backgroundImage: `url('/images/sar-radar-ocean.jpg')`,
            backgroundPosition: 'center 40%',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071722]/90 via-[#071722]/80 to-[#071722]" />
        <div className="absolute inset-0 bg-dark-grid opacity-15" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-8">
        
        {/* Top Breadcrumb & Live Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[#00BFA6]">
              <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse"></span>
              <span>MARITIME RECON // SAR WORKSPACE</span>
              <span className="text-white/20">|</span>
              <span className="text-[#A8BAC5]">MISSION OPERATIONS</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              SAR Investigation Workspace
            </h1>
            <p className="text-sm sm:text-base text-[#A8BAC5] mt-1.5 max-w-2xl">
              Operational mission workspace for Synthetic Aperture Radar scene ingestion,
              neural U-Net segmentation, and evidentiary incident dockets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              title="Refresh workspace telemetry"
              className="px-3 py-2 text-xs font-mono text-[#A8BAC5] hover:text-white bg-[#071722]/80 hover:bg-[#0E3544] border border-white/15 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer backdrop-blur-sm"
            >
              <span>↻ Refresh</span>
            </button>
            <button
              onClick={() => onNavigate('/new-analysis')}
              className="px-5 py-2.5 text-xs sm:text-sm font-bold text-[#071722] bg-[#00BFA6] hover:bg-[#00A98F] rounded-md transition-all shadow-lg shadow-[#00BFA6]/20 flex items-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <span className="text-base font-bold">+</span>
              <span>New Analysis</span>
            </button>
          </div>
        </div>

        {/* Model Status & Telemetry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Model Checkpoint */}
          <div className="bg-[#071722]/85 backdrop-blur-md border border-white/12 rounded-xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#00BFA6] font-semibold">
                Active Checkpoint
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-[#00BFA6]/15 text-[#00BFA6] border border-[#00BFA6]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6] animate-pulse"></span>
                {modelInfo?.checkpoint_found ? 'ONLINE' : 'PENDING'}
              </span>
            </div>
            <div className="text-base font-bold text-white font-mono truncate">
              {modelInfo?.checkpoint || 'best_oil_spill_unet.pth'}
            </div>
            <div className="mt-3 text-xs text-[#A8BAC5] space-y-1 font-mono">
              <div className="flex justify-between">
                <span>Architecture:</span>
                <span className="text-white">U-Net (2-Band SAR)</span>
              </div>
              <div className="flex justify-between">
                <span>Validation Dice:</span>
                <span className="text-[#00BFA6] font-bold">{modelInfo?.metadata.val_dice?.toFixed(4) ?? '0.6687'}</span>
              </div>
              <div className="flex justify-between">
                <span>Validation IoU:</span>
                <span className="text-[#00BFA6] font-bold">{modelInfo?.metadata.val_iou?.toFixed(4) ?? '0.5022'}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Neural Preprocessing Pipeline */}
          <div className="bg-[#071722]/85 backdrop-blur-md border border-white/12 rounded-xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#00BFA6] font-semibold">
                Neural Ingestion Pipeline
              </span>
              <span className="text-[10px] font-mono text-[#A8BAC5]">
                DEVICE: {modelInfo?.device?.toUpperCase() || 'CPU'}
              </span>
            </div>
            <div className="text-base font-bold text-white font-mono">
              2-Band SAR (VV + VH)
            </div>
            <div className="mt-3 text-xs text-[#A8BAC5] space-y-1 font-mono">
              <div className="flex justify-between">
                <span>Input Dimensions:</span>
                <span className="text-white">512 × 512 px</span>
              </div>
              <div className="flex justify-between">
                <span>Normalization:</span>
                <span className="text-white">Percentile [2, 98]</span>
              </div>
              <div className="flex justify-between">
                <span>Decision Threshold:</span>
                <span className="text-white">0.50 Sigmoid</span>
              </div>
            </div>
          </div>

          {/* Card 3: Evidentiary Integrity Standard */}
          <div className="bg-[#071722]/85 backdrop-blur-md border border-white/12 rounded-xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#00BFA6] font-semibold">
                Integrity &amp; Standards
              </span>
              <span className="text-[10px] font-mono text-[#00BFA6]">
                ISO/IEC 27037
              </span>
            </div>
            <div className="text-base font-bold text-white font-mono">
              Cryptographic Provenance
            </div>
            <div className="mt-3 text-xs text-[#A8BAC5] space-y-1 font-mono">
              <div className="flex justify-between">
                <span>Evidentiary Class:</span>
                <span className="text-amber-300">Preliminary Screening</span>
              </div>
              <div className="flex justify-between">
                <span>Artifact Formats:</span>
                <span className="text-white">GeoTIFF (.tif) &amp; NPY</span>
              </div>
              <div className="flex justify-between">
                <span>Stored Records:</span>
                <span className="text-[#00BFA6] font-bold">{analyses.length} Scenes</span>
              </div>
            </div>
          </div>

        </div>

        {/* Real Analysis Records Table */}
        <div className="bg-[#071722]/85 backdrop-blur-xl border border-white/12 rounded-xl shadow-2xl overflow-hidden">
          
          <div className="bg-[#0A1F2C] px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <CompassRoseIcon className="w-4 h-4 text-[#00BFA6]" />
              <h2 className="text-sm font-mono uppercase tracking-wider font-bold text-white">
                Stored Incident Dockets &amp; Real SAR Analyses
              </h2>
            </div>
            <div className="text-xs font-mono text-[#A8BAC5]">
              Total Records: <span className="text-white font-semibold">{analyses.length}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-[#A8BAC5] font-mono text-xs flex flex-col items-center justify-center gap-3">
              <svg className="animate-spin h-6 w-6 text-[#00BFA6]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Querying verified SAR analysis dockets...</span>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-300 font-mono text-xs bg-red-950/20 border-b border-red-500/30">
              ⚠ {error}
            </div>
          ) : analyses.length === 0 ? (
            <div className="p-12 text-center text-[#A8BAC5] font-mono text-xs space-y-4">
              <div className="text-3xl opacity-50">🛰️</div>
              <p className="text-sm text-white font-semibold">No real SAR analyses recorded yet.</p>
              <p className="max-w-md mx-auto text-[#A8BAC5]">
                Upload a 2-band SAR GeoTIFF from the test collection to generate the first verified analysis docket.
              </p>
              <button
                onClick={() => onNavigate('/new-analysis')}
                className="mt-2 px-5 py-2.5 text-xs font-bold text-[#071722] bg-[#00BFA6] hover:bg-[#00A98F] rounded-md transition-colors cursor-pointer"
              >
                + Launch New Analysis
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0E3544]/50 border-b border-white/10 text-[#A8BAC5] uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Docket / Scene ID</th>
                    <th className="py-3 px-4">Acquisition / Timestamp</th>
                    <th className="py-3 px-4">SAR Polarization</th>
                    <th className="py-3 px-4">Dimensions</th>
                    <th className="py-3 px-4">Spill Ratio</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[#A8BAC5]">
                  {analyses.map((rec) => {
                    const spillPercent = (rec.spill_pixel_ratio * 100).toFixed(4);
                    return (
                      <tr key={rec.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-white flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6]"></span>
                          <span>{rec.filename || `${rec.id}.tif`}</span>
                        </td>
                        <td className="py-3.5 px-4 text-[#A8BAC5] whitespace-nowrap">
                          {formatDate(rec.timestamp)}
                        </td>
                        <td className="py-3.5 px-4 text-[#A8BAC5]">
                          {rec.bands} Bands (VV+VH)
                        </td>
                        <td className="py-3.5 px-4 text-[#A8BAC5]">
                          {rec.original_shape ? `${rec.original_shape[0]}×${rec.original_shape[1]}` : '512×512'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-white tabular-nums">
                            {spillPercent}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] bg-[#00BFA6]/10 text-[#00BFA6] border border-[#00BFA6]/30">
                            <span className="w-1 h-1 rounded-full bg-[#00BFA6]"></span>
                            AUTOMATED SCREENING
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => onNavigate(`/results/${rec.id}`)}
                            className="px-3 py-1 text-[11px] font-bold text-[#071722] bg-[#00BFA6] hover:bg-[#00A98F] rounded transition-colors cursor-pointer"
                          >
                            View Results →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* Bottom Evidentiary Notice Banner */}
        <div className="p-4 rounded-lg bg-[#071722]/85 backdrop-blur-md border border-white/10 flex items-start gap-3.5 text-xs text-[#A8BAC5] font-mono leading-relaxed">
          <span className="w-5 h-5 rounded-full bg-[#0E3544] text-[#00BFA6] flex items-center justify-center shrink-0 mt-0.5 font-bold">
            i
          </span>
          <div>
            <span className="font-bold text-white uppercase mr-1.5">
              Preliminary Forensic Protocol:
            </span>
            All analytical records displayed in this workspace represent trained U-Net automated
            screening results. Pursuant to ISO/IEC 27037 standards, machine-learning detections
            do not constitute judicial proof of intentional maritime discharge without ground-truth
            physical verification and qualified analyst corroboration.
          </div>
        </div>

      </div>
    </div>
  );
};
