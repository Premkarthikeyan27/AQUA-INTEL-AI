import React from 'react';
import { AquaLogoIcon } from './Icons';

interface FinalCtaProps {
  onExploreClick: () => void;
  onRequestBriefingClick: () => void;
}

export const FinalCta: React.FC<FinalCtaProps> = ({ onExploreClick, onRequestBriefingClick }) => {
  return (
    <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#071722] text-white overflow-hidden">
      {/* Background Deep Ocean Aerial Image - Clearly Visible */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-45 sm:opacity-55 mix-blend-luminosity filter contrast-125"
        style={{ 
          backgroundImage: `url('/images/ocean-satellite-coastline.jpg')`,
          backgroundPosition: 'center 85%',
        }}
      />

      {/* Navy gradient overlay ensuring contrast while keeping deep ocean waves visible */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(7,23,34,0.85) 0%, rgba(7,23,34,0.65) 50%, rgba(7,23,34,0.92) 100%)'
        }}
      />
      <div className="absolute inset-0 z-0 bg-geo-grid opacity-15 pointer-events-none" />

      {/* Seamless vertical transition blends */}
      <div className="section-blend-top" />
      <div className="section-blend-bottom" />

      <div className="max-w-5xl mx-auto text-center relative z-10">
        
        {/* Maritime Intelligence Tag (Matching Reference Image) */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#071722]/80 backdrop-blur-md border border-white/15 text-xs font-mono text-[#00BFA6] mb-6 shadow-sm">
          <AquaLogoIcon className="w-3.5 h-3.5 text-[#00BFA6]" />
          <span>MARITIME SATELLITE FORENSICS</span>
        </div>

        {/* Final Headline (Matching Reference Image) */}
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 leading-tight">
          The Ocean Holds Evidence. <br className="hidden sm:inline" />
          Make It Visible.
        </h2>

        {/* Description */}
        <p className="text-base sm:text-xl text-[#A8BAC5] max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          Bring satellite intelligence, AI-assisted screening, and forensic workflows together in one platform.
        </p>

        {/* CTA Buttons (Matching Reference Image) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onExploreClick}
            className="w-full sm:w-auto px-8 py-3.5 text-sm font-bold text-[#071722] bg-white hover:bg-[#F2F7F8] rounded-md transition-all duration-200 shadow-xl text-center flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Explore AQUA INTEL AI</span>
            <span className="font-bold transition-transform group-hover:translate-x-1">→</span>
          </button>
          
          <button
            onClick={onRequestBriefingClick}
            className="w-full sm:w-auto px-8 py-3.5 text-sm font-semibold text-white bg-[#071722]/60 hover:bg-[#071722]/85 border border-white/20 rounded-md transition-all duration-200 text-center cursor-pointer backdrop-blur-md shadow-md"
          >
            Request Agency Briefing
          </button>
        </div>

        {/* Bottom micro assurance */}
        <p className="text-xs font-mono text-[#A8BAC5]/80 mt-8">
          Preliminary Investigative Screening · ISO/IEC 27037 Compatible Architecture
        </p>

      </div>
    </section>
  );
};
