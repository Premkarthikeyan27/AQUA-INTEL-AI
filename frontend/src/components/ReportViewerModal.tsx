import React, { useState } from 'react';
import { AquaLogoIcon, ForensicReportIcon } from './Icons';

interface ReportViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReportViewerModal: React.FC<ReportViewerModalProps> = ({ isOpen, onClose }) => {
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const handleDownloadReport = () => {
    setDownloaded(true);
    const reportData = {
      docketNumber: 'AQ-REP-2026-0984-X',
      incidentClassification: 'Preliminary Marine Surface Anomaly (Suspected Hydrocarbon Dispersion)',
      jurisdiction: 'Exuma Sound Basin, Atlantic Maritime Corridor',
      coordinates: '24° 18\' 42" N, 77° 44\' 18" W',
      acquisitionTimestamp: '2026-10-28 09:42:15 UTC',
      sensorArray: ['Sentinel-2B MSI (Bands 2,3,4,8,11,12)', 'Sentinel-1 C-SAR (VV/VH Polarization)'],
      screeningResults: {
        modelIdentifier: 'MarineNet-v4.2-ResNet101',
        confidenceScore: 0.89,
        estimatedArea: '3.42 sq km',
        slickContrastRatio: '-3.8 dB damping',
        status: 'Flagged for Investigative Review',
      },
      forensicIntegrity: {
        rawTileHash: 'sha256:7f83b16524fa9bb41c88029decf8204689aa6b7c2514300a89d9e4a29c0177df',
        auditStandard: 'ISO/IEC 27037:2012 Digital Evidence Handling',
        disclaimer: 'Preliminary automated screening indicator. Conclusive forensic determination requires physical sampling and official investigative inquiry.',
      },
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AQ-REP-2026-0984-FORENSIC-DOCKET.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#FFFFFF] border border-[#D8DDE2] rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1B303B] text-white px-6 py-4 flex items-center justify-between border-b border-[#243B48] shrink-0">
          <div className="flex items-center gap-2.5">
            <ForensicReportIcon className="w-5 h-5 text-[#00A98F]" />
            <span className="font-bold text-sm tracking-wide font-mono">
              INVESTIGATION REPORT: AQ-REP-2026-0984
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors text-lg font-mono p-1 cursor-pointer"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Report Sheet */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-[#1B303B] font-sans">
          
          {/* Report Docket Header */}
          <div className="border-b-2 border-[#1B303B] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <AquaLogoIcon className="w-5 h-5 text-[#1B303B]" />
                <span className="font-mono text-xs font-bold text-[#1B303B] tracking-wider uppercase">
                  AQUA INTEL AI · FORENSIC SCREENING DOSSIER
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1B303B]">
                Maritime Incident Screening Docket
              </h3>
            </div>
            <div className="text-right font-mono text-xs text-[#718391]">
              <div>REF: <span className="text-[#1B303B] font-bold">AQ-REP-2026-0984-X</span></div>
              <div>DATE: 2026-10-28 10:15 UTC</div>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-[#F4F6F7] border border-[#D8DDE2] font-mono text-xs">
            <div>
              <div className="text-[#718391] text-[10px] uppercase">COORDINATES</div>
              <div className="font-bold text-[#1B303B] mt-0.5">24°18'42"N 77°44'18"W</div>
            </div>
            <div>
              <div className="text-[#718391] text-[10px] uppercase">TARGET SENSOR</div>
              <div className="font-bold text-[#1B303B] mt-0.5">Sentinel-2B MSI / SAR</div>
            </div>
            <div>
              <div className="text-[#718391] text-[10px] uppercase">CONFIDENCE</div>
              <div className="font-bold text-amber-700 mt-0.5">0.89 (Calibrated)</div>
            </div>
            <div>
              <div className="text-[#718391] text-[10px] uppercase">CHAIN INTEGRITY</div>
              <div className="font-bold text-emerald-700 mt-0.5">SHA-256 Verified</div>
            </div>
          </div>

          {/* Section 1: Preliminary Analysis Findings */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B303B] border-b border-[#D8DDE2] pb-1">
              01. Automated Screening Findings
            </h4>
            <p className="text-xs sm:text-sm text-[#718391] leading-relaxed">
              Multi-spectral and SAR C-band analysis of scene tile <code className="font-mono text-black font-semibold">T18RUU_20261028T094215</code> flagged
              an elongated surface dampening anomaly measuring approximately 3.42 km² in area. The signature displays
              characteristic capillary wave attenuation with a -3.8 dB contrast reduction relative to ambient sea state,
              consistent with a thin surface hydrocarbon film dispersion.
            </p>
          </div>

          {/* Section 2: Sensor Telemetry & Correlation */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B303B] border-b border-[#D8DDE2] pb-1">
              02. AIS &amp; Trajectory Corroboration
            </h4>
            <div className="text-xs text-[#718391] space-y-1.5 font-mono">
              <p>• Historical AIS Corridor: 2 commercial cargo vessels traversed within 5 nm during preceding 6 hours.</p>
              <p>• Wind / Drift Vector: 085° at 7.2 knots (indicates slick dispersion heading west-southwest).</p>
              <p>• Solar Elevation Angle: 48.6° (Zero optical sun glint saturation detected).</p>
            </div>
          </div>

          {/* Section 3: Forensic Chain of Custody */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B303B] border-b border-[#D8DDE2] pb-1">
              03. Cryptographic Provenance &amp; Evidence Custody
            </h4>
            <div className="p-3 bg-[#F4F6F7] rounded border border-[#D8DDE2] text-[11px] font-mono text-[#718391] space-y-1">
              <div>INGEST CHECKSUM: <span className="text-[#1B303B]">sha256:7f83b16524fa9bb41c88029decf8204689aa6b7c</span></div>
              <div>EVIDENCE CUSTODY STANDARD: <span className="text-[#1B303B]">ISO/IEC 27037:2012 Compliant</span></div>
              <div>STATUS: <span className="text-amber-800 font-bold">Preliminary Triage · Requires Physical Ground Truth Verification</span></div>
            </div>
          </div>

          {/* Mandatory Forensic Notice Box */}
          <div className="p-3 rounded-md bg-amber-50/70 border border-amber-200 text-xs text-amber-900 leading-relaxed font-sans">
            <span className="font-bold font-mono uppercase mr-1">Forensic Integrity Notice:</span>
            This document represents automated preliminary screening data. Detections do not constitute legal proof of illegal
            discharge or maritime violation without physical sampling and official enforcement corroboration.
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="bg-[#F4F6F7] px-6 py-4 border-t border-[#D8DDE2] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-[#718391] font-mono">
            {downloaded ? '✓ Docket Exported to Machine' : 'Format: GeoPDF / JSON Standard'}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadReport}
              className="px-4 py-2 bg-[#1B303B] hover:bg-[#0D2531] text-white text-xs font-semibold rounded-md transition-colors shadow-sm cursor-pointer"
            >
              Export Structured Docket (JSON)
            </button>
            <button
              onClick={onClose}
              className="px-3 py-2 text-xs font-semibold text-[#718391] hover:text-[#1B303B] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
