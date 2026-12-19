import React, { useState } from 'react';
import { ForensicReportIcon } from './Icons';

interface IntelligencePreviewProps {
  onOpenReportModal: () => void;
}

type LayerMode = 'optical' | 'sar' | 'swir' | 'bathymetry';

interface AnomalyRegion {
  id: string;
  name: string;
  tag: string;
  coords: string;
  latLon: { x: number; y: number; w: number; h: number };
  timestamp: string;
  confidence: string;
  evidenceId: string;
  type: string;
  areaKm2: string;
  spectralRatio: string;
  status: string;
}

const SAMPLE_REGIONS: AnomalyRegion[] = [
  {
    id: 'region-1',
    name: 'Anomaly Signature #AQ-884',
    tag: 'SURFACE FILM PATTERN',
    coords: '24° 18\' 42" N, 77° 44\' 18" W',
    latLon: { x: 42, y: 34, w: 26, h: 22 },
    timestamp: '2026-10-28 09:42:15 UTC',
    confidence: '0.89 · Verified via Spectral Ratio',
    evidenceId: 'EVD-2026-0984-X',
    type: 'Surface Film Anomaly (Hydrocarbon dispersion pattern)',
    areaKm2: '3.42 km²',
    spectralRatio: 'Contrast Ratio -3.8 dB',
    status: 'Under Review',
  },
  {
    id: 'region-2',
    name: 'Wake Corridor #WT-109',
    tag: 'UNMATCHED VESSEL TRACK',
    coords: '24° 14\' 08" N, 77° 39\' 52" W',
    latLon: { x: 18, y: 58, w: 32, h: 16 },
    timestamp: '2026-10-28 09:42:15 UTC',
    confidence: '0.82 · Geometric Corroboration',
    evidenceId: 'EVD-2026-0985-A',
    type: 'Persistent Linear Wake without Active AIS Transponder',
    areaKm2: '8.7 km length',
    spectralRatio: 'Kelvin Arm Divergence 19.4°',
    status: 'Under Review',
  },
  {
    id: 'region-3',
    name: 'Radar Return #DV-042',
    tag: 'RADAR REFLECTANCE TARGET',
    coords: '24° 21\' 19" N, 77° 49\' 01" W',
    latLon: { x: 74, y: 22, w: 18, h: 20 },
    timestamp: '2026-10-28 09:42:15 UTC',
    confidence: '0.78 · High Metallic Contrast',
    evidenceId: 'EVD-2026-0986-B',
    type: 'Uncorrelated Non-broadcasting Marine Target',
    areaKm2: 'Approx. 85m Length',
    spectralRatio: 'SAR RCS Peak +14.2 dBm²',
    status: 'Under Review',
  },
];

export const IntelligencePreview: React.FC<IntelligencePreviewProps> = ({ onOpenReportModal }) => {
  const [activeLayer, setActiveLayer] = useState<LayerMode>('sar');
  const [activeRegion, setActiveRegion] = useState<AnomalyRegion>(SAMPLE_REGIONS[0]);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showSpectralGraph, setShowSpectralGraph] = useState<boolean>(false);

  return (
    <section id="intelligence" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#071722] overflow-hidden">
      
      {/* Background Satellite Coastline & Oil-Spill Plume Imagery — Clearly Visible */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
          style={{ backgroundImage: `url('/images/satellite-recon.png')` }}
        />
        {/* Restrained Navy Readability Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071722]/85 via-[#071722]/68 to-[#071722]/90" />
        <div className="absolute inset-0 bg-geo-grid opacity-20" />

        {/* Seamless vertical transition blends */}
        <div className="section-blend-top" />
        <div className="section-blend-bottom" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 sm:mb-16 gap-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse" />
              <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#00BFA6]">
                INTELLIGENCE DASHBOARD &amp; INVESTIGATION WORKSPACE
              </p>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
              Simulated Satellite Analysis Workspace
            </h2>
            <p className="text-base sm:text-lg text-[#A8BAC5] leading-relaxed">
              Explore how investigators screen satellite imagery, isolate flagged marine regions, inspect
              spectral signatures, and prepare forensic records.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenReportModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#071722]/85 border border-white/20 hover:border-[#00BFA6]/50 hover:bg-[#0E3544] rounded-md transition-all shadow-md cursor-pointer backdrop-blur-md"
            >
              <ForensicReportIcon className="w-4 h-4 text-[#00BFA6]" />
              <span>Sample Forensic Docket</span>
            </button>
          </div>
        </div>

        {/* Workspace Container */}
        <div className="bg-[#071722]/85 backdrop-blur-xl rounded-xl border border-white/12 shadow-2xl overflow-hidden">
          
          {/* Workspace Top Toolbar */}
          <div className="bg-[#0A1F2C] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00BFA6] animate-pulse"></span>
              <span className="text-xs font-mono tracking-wider font-semibold text-white">
                CASE SESSION: AQ-2026-0984
              </span>
              <span className="text-white/20">/</span>
              <span className="text-xs text-[#A8BAC5] font-mono hidden sm:inline">
                SENSOR: SENTINEL-2B MSI &amp; C-SAR
              </span>
            </div>

            {/* Layer Mode Switcher Tabs */}
            <div className="flex items-center gap-1 bg-[#071722]/80 p-1 rounded-md border border-white/10 text-xs">
              <button
                onClick={() => setActiveLayer('optical')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                  activeLayer === 'optical'
                    ? 'bg-[#0E3544] text-[#00BFA6] font-semibold shadow-sm'
                    : 'text-[#A8BAC5] hover:text-white'
                }`}
              >
                Optical RGB
              </button>
              <button
                onClick={() => setActiveLayer('sar')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                  activeLayer === 'sar'
                    ? 'bg-[#0E3544] text-[#00BFA6] font-semibold shadow-sm'
                    : 'text-[#A8BAC5] hover:text-white'
                }`}
              >
                SAR Radar
              </button>
              <button
                onClick={() => setActiveLayer('swir')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                  activeLayer === 'swir'
                    ? 'bg-[#0E3544] text-[#00BFA6] font-semibold shadow-sm'
                    : 'text-[#A8BAC5] hover:text-white'
                }`}
              >
                SWIR False-Color
              </button>
              <button
                onClick={() => setActiveLayer('bathymetry')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                  activeLayer === 'bathymetry'
                    ? 'bg-[#0E3544] text-[#00BFA6] font-semibold shadow-sm'
                    : 'text-[#A8BAC5] hover:text-white'
                }`}
              >
                Bathymetry
              </button>
            </div>
          </div>

          {/* Main Workspace Split: Map Viewport (Left) + Analysis Overview (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
            
            {/* Left 8 Columns: Simulated Satellite Viewer */}
            <div className="lg:col-span-8 bg-[#05111A] relative overflow-hidden select-none flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
              
              {/* Interactive Viewport Canvas */}
              <div className="relative w-full h-[380px] sm:h-[460px] lg:h-full min-h-[420px]">
                
                {/* Simulated Ocean Imagery based on selected Layer */}
                <div className="absolute inset-0 transition-opacity duration-300">
                  {activeLayer === 'optical' && (
                    <div 
                      className="w-full h-full bg-cover bg-center relative"
                      style={{ backgroundImage: `url('/images/ocean-satellite-coastline.jpg')` }}
                    >
                      <div className="absolute inset-0 bg-[#071722]/30" />
                    </div>
                  )}

                  {activeLayer === 'sar' && (
                    <div 
                      className="w-full h-full bg-cover bg-center relative"
                      style={{ backgroundImage: `url('/images/sar-radar-ocean.jpg')` }}
                    >
                      <div className="absolute inset-0 bg-[#071722]/20" />
                    </div>
                  )}

                  {activeLayer === 'swir' && (
                    <div 
                      className="w-full h-full bg-cover bg-center relative filter hue-rotate-90 saturate-150"
                      style={{ backgroundImage: `url('/images/satellite-recon.png')` }}
                    >
                      <div className="absolute inset-0 bg-indigo-950/30" />
                    </div>
                  )}

                  {activeLayer === 'bathymetry' && (
                    <div 
                      className="w-full h-full bg-cover bg-center relative"
                      style={{ backgroundImage: `url('/images/vessel-telemetry.png')` }}
                    >
                      <div className="absolute inset-0 bg-[#071722]/40" />
                    </div>
                  )}
                </div>

                {/* Coordinate Graticule Grid Overlay */}
                {showGrid && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="w-full h-full grid grid-cols-4 grid-rows-4 border border-white/10">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div key={i} className="border-r border-b border-white/5 relative">
                          <span className="absolute top-1 left-1.5 text-[9px] font-mono text-white/30">
                            {24 + Math.floor(i / 4) * 0.05}°N
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Flagged Anomaly Bounding Regions */}
                {SAMPLE_REGIONS.map((region) => {
                  const isSelected = activeRegion.id === region.id;
                  const { x, y, w, h } = region.latLon;
                  return (
                    <div
                      key={region.id}
                      onClick={() => setActiveRegion(region)}
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${w}%`,
                        height: `${h}%`,
                      }}
                      className={`absolute cursor-pointer transition-all duration-200 group ${
                        isSelected
                          ? 'border-2 border-[#00BFA6] bg-[#00BFA6]/15 z-30 shadow-lg shadow-[#00BFA6]/20'
                          : 'border border-cyan-400/50 bg-cyan-400/5 hover:border-[#00BFA6] z-20'
                      }`}
                    >
                      {/* Corner Target Markers */}
                      <span className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-[#00BFA6]"></span>
                      <span className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-[#00BFA6]"></span>
                      <span className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-[#00BFA6]"></span>
                      <span className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-[#00BFA6]"></span>

                      {/* Floating Badge */}
                      <div className="absolute -top-6 left-0 bg-[#071722]/90 border border-white/15 px-2 py-0.5 rounded text-[10px] font-mono text-[#00BFA6] whitespace-nowrap shadow-md">
                        {region.name} · {region.tag.split(' ')[0]}
                      </div>
                    </div>
                  );
                })}

                {/* Viewport Floating Map Controls */}
                <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2">
                  <button
                    onClick={() => setShowGrid(!showGrid)}
                    className={`px-2.5 py-1.5 rounded text-[11px] font-mono border transition-colors cursor-pointer backdrop-blur-md ${
                      showGrid
                        ? 'bg-[#0E3544] text-[#00BFA6] border-[#00BFA6]/50'
                        : 'bg-[#071722]/80 text-[#A8BAC5] border-white/10'
                    }`}
                  >
                    GRID: {showGrid ? 'ON' : 'OFF'}
                  </button>
                  <button
                    onClick={() => setShowSpectralGraph(!showSpectralGraph)}
                    className={`px-2.5 py-1.5 rounded text-[11px] font-mono border transition-colors cursor-pointer backdrop-blur-md ${
                      showSpectralGraph
                        ? 'bg-[#0E3544] text-[#00BFA6] border-[#00BFA6]/50'
                        : 'bg-[#071722]/80 text-[#A8BAC5] border-white/10'
                    }`}
                  >
                    SPECTRAL PROFILE: {showSpectralGraph ? 'ACTIVE' : 'INACTIVE'}
                  </button>
                </div>

                {/* Spectral Profile Floating Chart Panel */}
                {showSpectralGraph && (
                  <div className="absolute top-4 left-4 z-30 bg-[#071722]/90 border border-white/15 backdrop-blur-md p-3.5 rounded-lg w-72 text-xs font-mono shadow-2xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[#00BFA6] font-bold">RADAR RCS PROFILE (VV/VH)</span>
                      <button
                        onClick={() => setShowSpectralGraph(false)}
                        className="text-[#A8BAC5] hover:text-white"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="h-20 w-full flex items-end gap-1 border-b border-l border-white/15 pt-2 px-1">
                      {[15, 22, 18, 9, 6, 8, 12, 28, 42, 60, 48, 30].map((val, idx) => (
                        <div
                          key={idx}
                          style={{ height: `${val * 1.5}%` }}
                          className={`flex-1 rounded-t-sm transition-all ${
                            idx >= 3 && idx <= 6 ? 'bg-[#00BFA6]' : 'bg-[#0E3544]'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[10px] text-[#A8BAC5] mt-1.5 flex justify-between">
                      <span>Ocean Background</span>
                      <span className="text-[#00BFA6]">Damping Anomaly</span>
                    </div>
                  </div>
                )}

              </div>

              {/* Viewport Sub-bar: Active Region Selection Strip */}
              <div className="bg-[#071722]/95 border-t border-white/10 px-4 py-2.5 flex items-center justify-between text-xs text-[#A8BAC5]">
                <span className="font-mono text-[11px] text-[#A8BAC5]">
                  SELECT REGION TO INSPECT:
                </span>
                <div className="flex items-center gap-2">
                  {SAMPLE_REGIONS.map((r, i) => (
                    <button
                      key={r.id}
                      onClick={() => setActiveRegion(r)}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                        activeRegion.id === r.id
                          ? 'bg-[#0E3544] text-[#00BFA6] font-semibold border border-[#00BFA6]/50'
                          : 'text-[#A8BAC5] hover:text-white bg-black/30'
                      }`}
                    >
                      0{i + 1}. {r.tag.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Right 4 Columns: Side Information Panel (Crisp White High-Contrast Surface) */}
            <div className="lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between bg-white text-[#071722]">
              
              <div>
                {/* Header: ANALYSIS OVERVIEW */}
                <div className="pb-4 mb-5 border-b border-[#D8DDE2]">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-xs font-mono font-bold tracking-widest text-[#071722] uppercase">
                      ANALYSIS OVERVIEW
                    </h3>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                      SCREENED
                    </span>
                  </div>
                  <p className="text-xs text-[#718391]">
                    Automated multi-band sensor screening docket
                  </p>
                </div>

                {/* Core Status Block */}
                <div className="space-y-3.5 mb-6 text-sm">
                  
                  <div className="flex items-center justify-between py-1.5 border-b border-[#D8DDE2]/60">
                    <span className="text-[#718391] text-xs font-medium">Image Status</span>
                    <span className="font-mono text-xs font-semibold text-[#071722]">
                      Processed
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-[#D8DDE2]/60">
                    <span className="text-[#718391] text-xs font-medium">Detection Status</span>
                    <span className="font-mono text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      Potential Anomaly
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-[#D8DDE2]/60">
                    <span className="text-[#718391] text-xs font-medium">Analysis Type</span>
                    <span className="font-mono text-xs font-semibold text-[#071722]">
                      Satellite Image Screening
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-[#D8DDE2]/60">
                    <span className="text-[#718391] text-xs font-medium">Evidence Status</span>
                    <span className="font-mono text-xs font-semibold text-[#071722] bg-[#F5F8FA] px-2 py-0.5 rounded border border-[#D8DDE2]">
                      Under Review
                    </span>
                  </div>

                </div>

                {/* Deep-Dive Inspection Telemetry Box */}
                <div className="bg-[#F5F8FA] rounded-lg p-4 border border-[#D8DDE2] space-y-2.5 text-xs font-mono">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[#718391]">
                    INSPECTED TARGET ATTRIBUTES
                  </div>
                  
                  <div>
                    <span className="text-[#718391]">Target: </span>
                    <span className="text-[#071722] font-semibold">{activeRegion.name}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Coordinates: </span>
                    <span className="text-[#071722] font-medium">{activeRegion.coords}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Timestamp: </span>
                    <span className="text-[#071722]">{activeRegion.timestamp}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Confidence Score: </span>
                    <span className="text-emerald-700 font-bold">{activeRegion.confidence}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Evidence Ref ID: </span>
                    <span className="text-[#071722] underline">{activeRegion.evidenceId}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Anomaly Type: </span>
                    <span className="text-[#071722]">{activeRegion.type}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Extent / Coverage: </span>
                    <span className="text-[#071722] font-semibold">{activeRegion.areaKm2}</span>
                  </div>

                  <div>
                    <span className="text-[#718391]">Backscatter Contrast: </span>
                    <span className="text-[#071722] font-mono">{activeRegion.spectralRatio}</span>
                  </div>
                </div>

              </div>

              {/* Action Button */}
              <div className="pt-6 border-t border-[#D8DDE2] mt-6">
                <button
                  onClick={onOpenReportModal}
                  className="w-full py-3 bg-[#071722] hover:bg-[#0E3544] text-white rounded-md text-xs font-semibold tracking-wider uppercase font-mono transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ForensicReportIcon className="w-4 h-4 text-[#00BFA6]" />
                  <span>Generate Structured Report</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
