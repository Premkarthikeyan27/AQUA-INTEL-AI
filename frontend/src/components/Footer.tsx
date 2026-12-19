import React from 'react';
import { AquaLogoIcon } from './Icons';

interface FooterProps {
  onContactClick: () => void;
  onMcpClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onContactClick, onMcpClick }) => {
  return (
    <footer className="bg-[#071722] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Seamless top transition blend from preceding CTA */}
      <div className="section-blend-top" />

      {/* Subtle bathymetric grid effect */}
      <div className="absolute inset-0 bg-dark-grid opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-14">
          
          {/* Col 1 & 2: Brand & Platform Overview */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#0E3544] text-[#00BFA6] flex items-center justify-center border border-white/10 shadow-sm">
                <AquaLogoIcon className="w-5 h-5 text-[#00BFA6]" />
              </div>
              <span className="font-bold tracking-tight text-xl text-white">
                AQUA INTEL <span className="font-light text-[#A8BAC5]">AI</span>
              </span>
            </div>
            
            <p className="text-sm text-[#A8BAC5] max-w-sm leading-relaxed">
              AI-powered maritime crime scene reconstruction and ocean intelligence platform.
              Supporting preliminary forensic investigations through satellite imagery analysis,
              suspicious marine-pattern detection, and structured evidentiary workflows.
            </p>

            <div className="text-xs font-mono text-[#00BFA6] pt-2">
              GEO-DATUM: WGS-84 (EPSG:4326) · SATELLITE TELEMETRY
            </div>
          </div>

          {/* Col 3: Platform Capabilities */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-white font-bold mb-4">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8BAC5]">
              <li>
                <a href="#capabilities" className="hover:text-white transition-colors">
                  Satellite Image Analysis
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-white transition-colors">
                  AI Pattern Detection
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-white transition-colors">
                  Evidence Management
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-white transition-colors">
                  Investigation Reports
                </a>
              </li>
              <li>
                <a href="#real-analysis" className="hover:text-white transition-colors">
                  Real SAR U-Net Workspace
                </a>
              </li>
              <li>
                <button
                  onClick={onMcpClick}
                  className="hover:text-white text-[#00BFA6] font-medium transition-colors text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6]"></span>
                  Model Context Protocol (MCP)
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform & About */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-white font-bold mb-4">
              About &amp; Integrity
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8BAC5]">
              <li>
                <a href="#overview" className="hover:text-white transition-colors">
                  Platform Overview
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#integrity" className="hover:text-white transition-colors">
                  Chain of Custody
                </a>
              </li>
              <li>
                <a href="#integrity" className="hover:text-white transition-colors">
                  ISO/IEC 27037 Principles
                </a>
              </li>
              <li>
                <a href="#integrity" className="hover:text-white transition-colors">
                  Evidentiary Standards
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: Contact & Inquiries */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-widest text-white font-bold mb-4">
              Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8BAC5]">
              <li>
                <button
                  onClick={onContactClick}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Agency Inquiries
                </button>
              </li>
              <li>
                <button
                  onClick={onContactClick}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Pilot Evaluation
                </button>
              </li>
              <li>
                <button
                  onClick={onContactClick}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  Security Operations Center
                </button>
              </li>
              <li className="pt-2">
                <span className="text-xs font-mono text-[#00BFA6] block">Direct Inquiry:</span>
                <span className="text-xs font-mono text-white">intel@aquaintel.ai</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Legal, Forensic Disclaimer & Copyright */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#A8BAC5]">
          <div className="leading-relaxed text-center md:text-left">
            © {new Date().getFullYear()} AQUA INTEL AI. All rights reserved. Preliminary maritime geospatial intelligence platform.
          </div>

          <div className="flex items-center gap-6 font-mono text-[11px]">
            <a href="#integrity" className="hover:text-white transition-colors">
              Forensic Methodology
            </a>
            <span className="text-white/20">·</span>
            <a href="#integrity" className="hover:text-white transition-colors">
              Terms of Screening
            </a>
            <span className="text-white/20">·</span>
            <a href="#integrity" className="hover:text-white transition-colors">
              Evidentiary Disclaimer
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};
