import React, { useState } from 'react';
import { CompassRoseIcon } from './Icons';

interface HeroProps {
  onExploreClick: () => void;
  onHowItWorksClick: () => void;
  onRequestBriefingClick?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick, onHowItWorksClick, onRequestBriefingClick }) => {
  const [coords, setCoords] = useState({ lat: '7.4823° N', lon: '72.1361° E' });

  // Subtle coordinate telemetry on mouse move
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const latOffset = (7.45 + yPct * 0.06).toFixed(4);
    const lonOffset = (72.10 + xPct * 0.08).toFixed(4);
    setCoords({
      lat: `${latOffset}° N`,
      lon: `${lonOffset}° E`,
    });
  };

  return (
    <section
      id="overview"
      onMouseMove={handleMouseMove}
      className="relative min-h-[92vh] lg:min-h-screen w-full max-w-full box-border flex flex-col justify-between pt-24 sm:pt-28 pb-12 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#071722]"
    >
      {/* Background High-Resolution Aerial Ocean Coastline — Clearly Visible */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden w-full max-w-full">
        {/* Real Aerial/Satellite Coastline & Deep Ocean Image */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out"
          style={{
            backgroundImage: `url('/images/ocean-satellite-coastline.jpg')`,
            backgroundPosition: 'center 35%',
          }}
        />

        {/* Restrained Gradient Overlay protecting text readability without hiding ocean textures */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(7, 23, 34, 0.84) 0%, rgba(7, 23, 34, 0.65) 45%, rgba(7, 23, 34, 0.25) 75%, rgba(7, 23, 34, 0.50) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7, 23, 34, 0.70) 0%, transparent 20%, transparent 75%, #071722 100%)',
          }}
        />

        {/* Bathymetric contour ring lines & dark graticule grid */}
        <div className="absolute inset-0 bg-dark-grid opacity-15" />

        {/* Seamless bottom transition fade into next section */}
        <div className="section-blend-bottom" />
      </div>

      {/* Live Maritime Telemetry Vessel Box — Contained and responsive */}
      <div className="hidden lg:flex flex-col xl:flex-row items-end xl:items-start gap-3.5 absolute right-4 sm:right-6 lg:right-8 xl:right-12 2xl:right-16 top-24 sm:top-28 xl:top-36 z-20 pointer-events-none max-w-[calc(100%-2rem)]">
        {/* Target Reticle Frame over vessel */}
        <div className="w-36 sm:w-40 xl:w-48 h-24 sm:h-28 xl:h-32 border border-[#00BFA6]/40 rounded-sm relative shrink-0">
          <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-[#00BFA6]" />
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-[#00BFA6]" />
          <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-[#00BFA6]" />
          <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-[#00BFA6]" />
          
          {/* Pulsing center radar lock indicator */}
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#00BFA6] animate-ping opacity-60"></span>
        </div>

        {/* Telemetry Data Docket */}
        <div className="w-36 sm:w-40 xl:w-44 bg-[#071722]/90 backdrop-blur-md border border-white/12 p-2.5 xl:p-3 rounded-md text-[10px] xl:text-[11px] font-mono shadow-xl space-y-1 shrink-0">
          <div className="text-[#00BFA6] font-bold tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6] animate-pulse"></span>
            VESSEL DETECTED
          </div>
          <div className="text-[#A8BAC5]">TYPE: <span className="text-white font-semibold">CARGO</span></div>
          <div className="text-[#A8BAC5]">LENGTH: <span className="text-white font-semibold">172 m</span></div>
          <div className="text-[#A8BAC5]">LAT: <span className="text-white font-semibold tabular-nums">{coords.lat}</span></div>
          <div className="text-[#A8BAC5]">LON: <span className="text-white font-semibold tabular-nums">{coords.lon}</span></div>
        </div>
      </div>

      {/* Top telemetry ticker strip — Responsive wrap with no mobile overflow */}
      <div className="relative z-10 max-w-7xl mx-auto w-full pt-2">
        <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3 px-3 py-1.5 rounded-full bg-[#071722]/80 border border-white/10 text-[10px] sm:text-xs text-[#A8BAC5] font-mono backdrop-blur-md shadow-sm max-w-full">
          <span className="flex items-center gap-1.5 text-[#00BFA6] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6] animate-pulse"></span>
            ORBIT: ACTIVE
          </span>
          <span className="text-white/20">|</span>
          <span className="tabular-nums whitespace-nowrap">GRID: {coords.lat}, {coords.lon}</span>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:inline whitespace-nowrap">SENSOR: SENTINEL-2B &amp; C-SAR</span>
          <span className="hidden md:inline text-white/20">|</span>
          <span className="hidden md:inline whitespace-nowrap text-[#00BFA6]">ISO 27037 PROVENANCE</span>
        </div>
      </div>

      {/* Central Hero Headline & Value Proposition (Exact Match to Reference Image) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full my-auto py-8 sm:py-12 lg:py-16">
        <div className="max-w-xl lg:max-w-lg xl:max-w-2xl 2xl:max-w-3xl">
          
          {/* Introductory label: dot + MARITIME SATELLITE FORENSICS */}
          <div className="flex items-center gap-2 mb-3 sm:mb-5">
            <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse shrink-0" />
            <p className="text-[11px] sm:text-xs font-mono tracking-widest text-[#00BFA6] uppercase font-semibold">
              MARITIME SATELLITE FORENSICS
            </p>
          </div>

          {/* Main heading: The Ocean Holds Evidence. Make It Visible. */}
          <h1 className="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl 2xl:text-7xl font-bold tracking-tight text-white leading-[1.08] mb-3 sm:mb-5 break-words">
            The Ocean Holds Evidence. <br className="hidden sm:inline" />
            Make It Visible.
          </h1>

          {/* Description */}
          <p className="text-sm sm:text-base lg:text-lg text-[#A8BAC5] leading-relaxed max-w-2xl font-normal mb-6 sm:mb-8 lg:mb-10">
            AI-powered maritime crime scene reconstruction and ocean intelligence platform for
            enforcement agencies, environmental teams, and legal investigators.
          </p>

          {/* Action Buttons matching reference */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-5 sm:mb-6 w-full sm:w-auto">
            <button
              onClick={onExploreClick}
              className="w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-[#071722] bg-white hover:bg-[#F2F7F8] rounded-md transition-all duration-200 shadow-xl text-center flex items-center justify-center gap-2 group cursor-pointer hover:shadow-2xl"
            >
              <span>Explore AQUA INTEL AI</span>
              <span className="transition-transform group-hover:translate-x-1 font-bold">→</span>
            </button>

            <button
              onClick={onRequestBriefingClick || onHowItWorksClick}
              className="w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-white border border-white/20 bg-[#071722]/60 hover:bg-[#071722]/85 rounded-md transition-all duration-200 text-center cursor-pointer backdrop-blur-md shadow-md"
            >
              Request Agency Briefing
            </button>
          </div>

          {/* Micro assurance label below buttons */}
          <div className="text-[11px] sm:text-xs font-mono text-[#A8BAC5]/80">
            Preliminary Investigative Screening · ISO/IEC 27037 Compatible Architecture
          </div>

          {/* Key technical anchors */}
          <div className="mt-8 sm:mt-10 lg:mt-12 pt-6 sm:pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-[#A8BAC5] max-w-full">
            <div>
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#00BFA6] font-mono">Satellite Constellations</div>
              <div className="text-xs sm:text-sm font-medium text-white mt-1">Sentinel-2 MSI &amp; Sentinel-1 C-SAR</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#00BFA6] font-mono">Screening Latency</div>
              <div className="text-xs sm:text-sm font-medium text-white mt-1">&lt; 4.2 min / Scene Tile</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#00BFA6] font-mono">Chain of Custody</div>
              <div className="text-xs sm:text-sm font-medium text-white mt-1">SHA-256 Verified Records</div>
            </div>
          </div>

        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A8BAC5] font-mono">
        <div className="flex items-center gap-2">
          <CompassRoseIcon className="w-4 h-4 text-[#00BFA6]" />
          <span>DATUM: WGS-84 · EPSG:4326</span>
        </div>

        <a
          href="#capabilities"
          className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer group"
          aria-label="Scroll to platform capabilities"
        >
          <span>SCROLL TO EXPLORE</span>
          <svg className="w-3.5 h-3.5 animate-bounce group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </a>
      </div>
    </section>
  );
};
