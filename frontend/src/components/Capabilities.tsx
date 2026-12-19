import React from 'react';
import { SatelliteScanIcon, AnomalyDetectionIcon, EvidenceVaultIcon, ForensicReportIcon } from './Icons';

export const Capabilities: React.FC = () => {
  const capabilities = [
    {
      number: '01',
      title: 'Satellite Image Analysis',
      subtitle: 'MULTISPECTRAL & SAR INGESTION',
      description:
        'Analyze satellite imagery to identify suspicious ocean patterns and potential areas of interest across optical, infrared, and Synthetic Aperture Radar (SAR) telemetry.',
      icon: SatelliteScanIcon,
      metrics: ['10m Spatial Res', 'Sub-daily Revisit'],
      spec: 'Copernicus & Landsat Engine',
    },
    {
      number: '02',
      title: 'AI-Based Pattern Detection',
      subtitle: 'NEURAL ANOMALY SCREENING',
      description:
        'Use machine learning models to identify patterns such as oil-slick-like signatures, vessel wake trajectories, and other target marine anomalies with calibrated confidence scores.',
      icon: AnomalyDetectionIcon,
      metrics: ['Surface Film Ratio', 'Wake Kinematics'],
      spec: 'Multi-head Conv Backbone',
    },
    {
      number: '03',
      title: 'Digital Evidence Management',
      subtitle: 'FORENSIC INTEGRITY & TRACEABILITY',
      description:
        'Organize satellite imagery, metadata, analysis results, and investigation evidence with provenance information strictly aligned with digital forensics guidelines.',
      icon: EvidenceVaultIcon,
      metrics: ['SHA-256 Hashes', 'ISO/IEC 27037'],
      spec: 'Cryptographic Chain of Custody',
    },
    {
      number: '04',
      title: 'Investigation Reports',
      subtitle: 'STRUCTURED EVIDENTIARY OUTPUT',
      description:
        'Generate structured reports containing findings, supporting evidence, geospatial coordinates, and analysis summaries suitable for maritime authorities and legal reviews.',
      icon: ForensicReportIcon,
      metrics: ['GeoPDF / GeoTIFF', 'Standard Dockets'],
      spec: 'Standardized Incident Dockets',
    },
  ];

  return (
    <section id="capabilities" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#071722] overflow-hidden">
      
      {/* Background Deep Ocean Aerial Photography — Clearly Visible */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
          style={{ 
            backgroundImage: `url('/images/ocean-satellite-coastline.jpg')`,
            backgroundPosition: 'center 45%',
          }}
        />
        {/* Restrained Navy Readability Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071722]/85 via-[#071722]/70 to-[#071722]/90" />
        <div className="absolute inset-0 bg-geo-grid opacity-20" />

        {/* Seamless vertical transition blends */}
        <div className="section-blend-top" />
        <div className="section-blend-bottom" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header (Matching Reference Image) */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse" />
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-[#00BFA6]">
              CORE CAPABILITIES
            </p>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
            Forensic Precision for Maritime Investigation
          </h2>
          <p className="text-base sm:text-lg text-[#A8BAC5] leading-relaxed">
            Engineered specifically for maritime enforcement agencies, environmental forensic teams,
            and legal investigators seeking verifiable satellite intelligence from open ocean imagery.
          </p>
        </div>

        {/* 4 Translucent Navy Glass Cards (Matching Reference Image) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.number}
                className="group relative bg-[#071722]/65 backdrop-blur-md rounded-xl border border-white/12 p-6 hover:border-[#00BFA6]/50 shadow-xl shadow-black/25 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Top card bar: Number + Icon */}
                  <div className="flex items-start justify-between mb-5">
                    <span className="font-mono text-xl sm:text-2xl font-bold text-[#A8BAC5] group-hover:text-white transition-colors">
                      {item.number}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-[#0E3544] text-[#00BFA6] border border-white/10 flex items-center justify-center group-hover:bg-[#071722] group-hover:border-[#00BFA6]/50 transition-all duration-200 shadow-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Heading & Subtitle */}
                  <h3 className="text-lg font-bold text-white tracking-tight mb-1 group-hover:text-white transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#00BFA6] mb-3">
                    {item.subtitle}
                  </p>

                  {/* Description */}
                  <p className="text-xs text-[#A8BAC5] leading-relaxed mb-6 font-normal">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Technical Specifications & Tags */}
                <div className="pt-4 border-t border-white/10">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-[#A8BAC5]/80 mb-2">
                    {item.spec}
                  </div>
                  <div className="flex flex-wrap items-center gap-y-1 text-[11px] text-[#A8BAC5]">
                    {item.metrics.map((metric, idx) => (
                      <React.Fragment key={metric}>
                        <span className="font-medium text-white/90">{metric}</span>
                        {idx < item.metrics.length - 1 && (
                          <span className="mx-1.5 text-white/20 select-none" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
