import React, { useState } from 'react';

export const HowItWorks: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      stepNumber: '01',
      phaseLabel: 'PHASE 1',
      title: 'Upload Satellite Imagery',
      summary: 'Import the satellite image for analysis.',
      details:
        'Securely ingest multi-spectral or SAR satellite captures (GeoTIFF, NetCDF, Sentinel SAFE). The platform automatically validates geospatial coordinates, sensor calibration, cloud cover percentages, and orbital ephemeris metadata.',
      artifact: 'GeoTIFF & Ephemeris Validation',
      spec: 'Inputs: Sentinel-2 MSI, Sentinel-1 SAR, Landsat-9 OLI',
      icon: (
        <svg className="w-5 h-5 text-[#00BFA6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      ),
    },
    {
      stepNumber: '02',
      phaseLabel: 'PHASE 2',
      title: 'AI Image Screening',
      summary: 'Process the image using the configured machine learning model.',
      details:
        'Run specialized convolutional vision pipelines trained on maritime baseline signatures. The model isolates anomalies such as dampening film patterns, non-AIS vessel wakes, and anomalous surface reflectivity across oceanic tiles.',
      artifact: 'Dual-Polarization Multi-Head Inference',
      spec: 'Latency: < 4.2 min per 100km² scene tile',
      icon: (
        <svg className="w-5 h-5 text-[#00BFA6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
        </svg>
      ),
    },
    {
      stepNumber: '03',
      phaseLabel: 'PHASE 3',
      title: 'Review Potential Anomalies',
      summary: 'Examine flagged regions and supporting metadata.',
      details:
        'Qualified maritime investigators inspect flagged bounding regions. Compare false-color spectral ratios against clean ocean baselines, cross-correlate historical vessel AIS transponder tracks, and weed out natural algae or biogenic slicks.',
      artifact: 'Human-in-the-Loop Analyst Verification',
      spec: 'Confidence calibration & false-positive filters',
      icon: (
        <svg className="w-5 h-5 text-[#00BFA6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
        </svg>
      ),
    },
    {
      stepNumber: '04',
      phaseLabel: 'PHASE 4',
      title: 'Manage Investigation Evidence',
      summary: 'Organize findings and generate structured reports.',
      details:
        'Compile verified evidence into standardized, court-ready forensic incident dossiers. Lock cryptographic SHA-256 hashes, generate interactive GeoPDFs with coordinate stamps, and archive the complete chain of custody.',
      artifact: 'Cryptographic Chain of Custody Dossier',
      spec: 'Conforming to ISO/IEC 27037 forensic standards',
      icon: (
        <svg className="w-5 h-5 text-[#00BFA6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
  ];

  return (
    <section id="how-it-works" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#071722]">
      {/* Background Aerial Oceanic Imagery & Sonar Radar Circles - Clearly Visible */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center pointer-events-none opacity-40 mix-blend-luminosity filter contrast-125"
        style={{ 
          backgroundImage: `url('/images/vessel-telemetry.png')`,
          backgroundPosition: 'right 60%',
        }}
      />
      
      {/* Subtle Navy Gradient Overlay to ensure contrast while keeping ocean & vessel radar visible */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(7,23,34,0.85) 0%, rgba(7,23,34,0.65) 50%, rgba(7,23,34,0.88) 100%)'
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
              METHODOLOGY &amp; WORKFLOW
            </p>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4">
            How It Works
          </h2>
          <p className="text-base sm:text-lg text-[#A8BAC5] leading-relaxed">
            A rigorous four-step pipeline transitioning raw oceanic satellite telemetry into
            structured forensic evidence suitable for official inquiry.
          </p>
        </div>

        {/* Desktop Horizontal Timeline (Matching Reference Image) */}
        <div className="hidden lg:block relative mb-12">
          {/* Continuous connector line behind nodes */}
          <div className="absolute top-5 left-10 right-10 h-[1.5px] bg-white/15 z-0" />

          <div className="grid grid-cols-4 gap-6 relative z-10">
            {steps.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <div
                  key={step.stepNumber}
                  onClick={() => setActiveStep(idx)}
                  className="cursor-pointer group flex flex-col"
                >
                  {/* Step Node Header: [01] PHASE 1 */}
                  <div className="flex items-center gap-2.5 mb-5">
                    <div
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all duration-200 border ${
                        isSelected
                          ? 'bg-[#0E3544] text-[#00BFA6] border-[#00BFA6] shadow-sm'
                          : 'bg-[#071722] text-[#A8BAC5] border-white/15 group-hover:border-white/30 group-hover:text-white'
                      }`}
                    >
                      {step.stepNumber}
                    </div>
                    <span className={`text-[11px] font-mono font-semibold uppercase tracking-wider transition-colors ${
                      isSelected ? 'text-[#00BFA6]' : 'text-[#A8BAC5]'
                    }`}>
                      {step.phaseLabel}
                    </span>
                  </div>

                  {/* Step Content Card in Translucent Navy Glass */}
                  <div
                    className={`p-6 rounded-xl border transition-all duration-200 flex-1 flex flex-col justify-between shadow-xl shadow-black/25 ${
                      isSelected
                        ? 'bg-[#071722]/80 backdrop-blur-md border-[#00BFA6] shadow-[#00BFA6]/10'
                        : 'bg-[#071722]/60 backdrop-blur-md border-white/12 hover:border-white/25'
                    }`}
                  >
                    <div>
                      {/* Step Icon & Title */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-2 rounded-lg bg-[#0E3544]/60 border border-white/10">
                          {step.icon}
                        </div>
                        <span className="text-[10px] font-mono text-[#00BFA6]">STEP 0{idx + 1}</span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-white mb-1.5 leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-xs font-medium text-[#00BFA6] mb-3">
                        {step.summary}
                      </p>
                      <p className="text-xs text-[#A8BAC5] leading-relaxed mb-5">
                        {step.details}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-[#A8BAC5] truncate">
                      {step.artifact}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="lg:hidden relative space-y-6 pl-4 border-l-2 border-white/15 ml-4">
          {steps.map((step, idx) => {
            const isSelected = activeStep === idx;
            return (
              <div
                key={step.stepNumber}
                onClick={() => setActiveStep(idx)}
                className="relative pl-6 cursor-pointer"
              >
                {/* Node pin on vertical line */}
                <div
                  className={`absolute -left-[27px] top-1.5 w-8 h-8 rounded-md flex items-center justify-center font-mono text-xs font-bold border transition-colors ${
                    isSelected
                      ? 'bg-[#0E3544] text-[#00BFA6] border-[#00BFA6]'
                      : 'bg-[#071722] text-[#A8BAC5] border-white/15'
                  }`}
                >
                  {step.stepNumber}
                </div>

                <div
                  className={`p-5 rounded-lg border backdrop-blur-md transition-all shadow-xl ${
                    isSelected
                      ? 'bg-[#071722]/85 border-[#00BFA6]'
                      : 'bg-[#071722]/65 border-white/12'
                  }`}
                >
                  <div className="text-[11px] font-mono text-[#00BFA6] uppercase font-semibold mb-1">
                    {step.phaseLabel}
                  </div>
                  <h3 className="text-base font-bold text-white mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs font-medium text-[#00BFA6] mb-2">
                    {step.summary}
                  </p>
                  <p className="text-xs text-[#A8BAC5] leading-relaxed mb-3">
                    {step.details}
                  </p>
                  <div className="text-[11px] font-mono text-[#A8BAC5] pt-2 border-t border-white/10">
                    {step.artifact}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Active Phase Highlight Card */}
        <div className="mt-8 p-6 rounded-xl bg-[#071722]/75 backdrop-blur-md border border-white/12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#0E3544] border border-white/15 text-[#00BFA6] flex items-center justify-center font-mono font-bold text-sm shrink-0">
              {steps[activeStep].stepNumber}
            </div>
            <div>
              <div className="text-xs font-mono uppercase text-[#00BFA6] font-semibold">
                ACTIVE PHASE INSPECTOR: {steps[activeStep].title}
              </div>
              <div className="text-sm font-medium text-white mt-0.5">
                {steps[activeStep].spec}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-[#00BFA6]">
            <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse"></span>
            <span>STANDARD OPERATING PROCEDURE: VERIFIED</span>
          </div>
        </div>

      </div>
    </section>
  );
};
