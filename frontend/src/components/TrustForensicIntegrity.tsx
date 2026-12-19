import React from 'react';
import { EvidenceVaultIcon } from './Icons';

export const TrustForensicIntegrity: React.FC = () => {
  const pillars = [
    {
      title: 'Image Provenance & Metadata',
      description:
        'Every satellite tile is cryptographically sealed at ingest with SHA-256 checksums and full preservation of native sensor ephemeris, sun-elevation angles, and calibration headers.',
      technicalTag: 'ISO/IEC 27037 Digital Preservation',
    },
    {
      title: 'Evidence Traceability',
      description:
        'Immutable audit trails track each query, filtering modification, and analyst annotation. Case timelines demonstrate an unbroken chain of custody suitable for evidentiary presentation.',
      technicalTag: 'Append-Only Custody Ledger',
    },
    {
      title: 'Structured Investigation Records',
      description:
        'Case files compile multi-band rasters, vector anomaly contours, weather conditions, AIS transponder records, and analyst notes into standardized forensic dockets.',
      technicalTag: 'Standardized Case Dockets',
    },
    {
      title: 'Transparent AI-Assisted Screening',
      description:
        'Our vision models produce calibrated confidence metrics and spectral variance ratios. The system flags uncertainty factors such as cloud occlusion, ocean surface chop, or low sun elevation.',
      technicalTag: 'Explainable Neural Diagnostics',
    },
    {
      title: 'Mandatory Human Review',
      description:
        'Automated screening serves strictly as a preliminary triage engine. A certified maritime forensic analyst must validate every flagged region before investigative escalation.',
      technicalTag: 'Human-in-the-Loop Protocol',
    },
  ];

  return (
    <section id="integrity" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#071722]">
      {/* Background Satellite Reconnaissance Aerial Image — Clearly Visible */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-40 mix-blend-luminosity filter contrast-125"
        style={{ 
          backgroundImage: `url('/images/ocean-satellite-coastline.jpg')`,
          backgroundPosition: 'center 75%',
        }}
      />

      {/* Navy gradient overlay ensuring contrast while keeping imagery visible */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(7,23,34,0.88) 0%, rgba(7,23,34,0.70) 50%, rgba(7,23,34,0.92) 100%)'
        }}
      />
      <div className="absolute inset-0 z-0 bg-geo-grid opacity-15 pointer-events-none" />

      {/* Seamless vertical transition blends */}
      <div className="section-blend-top" />
      <div className="section-blend-bottom" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header (Matching Reference Image) */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse" />
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#00BFA6]">
              FORENSIC INTEGRITY
            </p>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
            Reliability Engineered for Law &amp; Enforcement
          </h2>
          <p className="text-base sm:text-lg text-[#A8BAC5] leading-relaxed">
            Forensic ocean investigations require strict evidentiary standards. AQUA INTEL AI pairs
            computer vision screening with rigorous digital chain-of-custody protocols.
          </p>
        </div>

        {/* 5 Pillars Grid in Translucent Navy Glass */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {pillars.map((pillar, idx) => (
            <div
              key={pillar.title}
              className={`bg-[#071722]/65 backdrop-blur-md rounded-xl border border-white/12 p-6 transition-all duration-300 hover:border-[#00BFA6]/50 flex flex-col justify-between group shadow-xl shadow-black/25 ${
                idx === 4 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-[#00BFA6]">
                    PILLAR 0{idx + 1}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#0E3544] border border-white/10 flex items-center justify-center text-[#00BFA6] group-hover:bg-[#071722] group-hover:border-[#00BFA6]/50 transition-colors">
                    <EvidenceVaultIcon className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#A8BAC5] leading-relaxed mb-6">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 text-[11px] font-mono text-[#00BFA6] font-semibold">
                {pillar.technicalTag}
              </div>
            </div>
          ))}

          {/* Standards & Certifications Card */}
          <div className="bg-[#071722]/80 backdrop-blur-md border border-white/12 rounded-xl p-6 flex flex-col justify-between shadow-xl shadow-black/25">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-[#00BFA6] mb-3 font-semibold">
                STANDARDS ALIGNMENT
              </div>
              <h3 className="text-lg font-bold text-white mb-2">
                Forensic Standards Architecture
              </h3>
              <p className="text-xs text-[#A8BAC5] leading-relaxed mb-4">
                Designed to harmonize with international maritime law, MARPOL enforcement protocols,
                and digital evidence admissibility standards across national jurisdictions.
              </p>
            </div>

            <div className="space-y-2 pt-4 border-t border-white/10 text-[11px] font-mono text-[#A8BAC5]">
              <div className="flex items-center justify-between py-1 border-b border-white/10">
                <span>ISO/IEC 27037:2012</span>
                <span className="text-[#00BFA6] font-semibold">COMPLIANT</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-white/10">
                <span>WGS-84 / EPSG:4326</span>
                <span className="text-[#00BFA6] font-semibold">VALIDATED</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>MARPOL Annex I / II</span>
                <span className="text-[#00BFA6] font-semibold">REFERENCE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mandatory Evidentiary Statement Card */}
        <div className="rounded-xl border border-white/12 bg-[#071722]/75 backdrop-blur-md p-6 sm:p-7 relative overflow-hidden shadow-xl">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#0E3544] border border-white/15 text-[#00BFA6] flex items-center justify-center shrink-0">
              <span className="font-mono text-sm font-bold">!</span>
            </div>
            <div>
              <h4 className="text-base font-bold text-white mb-1.5 font-mono">
                EVIDENTIARY STATUS &amp; LEGAL DISCLAIMER
              </h4>
              <p className="text-xs sm:text-sm text-[#A8BAC5] leading-relaxed">
                AI-generated detections, anomaly bounding contours, and confidence metrics produced by AQUA INTEL AI
                are preliminary indicators and screening aids. They do not independently establish that a maritime crime,
                pollution violation, or illegal operation occurred. Conclusive forensic determination requires comprehensive
                investigation, ground-truthed physical sampling, vessel log analysis, and authorized human adjudicative review.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
