import React from 'react';

/**
 * Custom maritime intelligence & forensic geospatial icons
 */

export const AquaLogoIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Outer reticle circle */}
    <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
    {/* Inner solid circle */}
    <circle cx="16" cy="16" r="9" stroke="currentColor" strokeWidth="1.5" />
    {/* Center point */}
    <circle cx="16" cy="16" r="2.5" fill="currentColor" />
    {/* Crosshairs */}
    <path d="M16 2V6M16 26V30M2 16H6M26 16H30" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    {/* Ocean wave dynamic arc */}
    <path d="M9 18.5C11 16.5 13 20 16 18C19 16 21 19.5 23 17.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
  </svg>
);

export const SatelliteScanIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" opacity="0" />
    <circle cx="12" cy="12" r="3" />
    <path d="M4.93 4.93a10 10 0 0 1 14.14 0" />
    <path d="M7.76 7.76a6 6 0 0 1 8.48 0" />
    <path d="M19.07 19.07a10 10 0 0 1-14.14 0" />
    <path d="M16.24 16.24a6 6 0 0 1-8.48 0" />
    <line x1="12" y1="2" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="2" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="22" y2="12" />
  </svg>
);

export const AnomalyDetectionIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="2 2" />
    <path d="M7 14c2-3 4-3 6-1s4 2 6-2" />
    <circle cx="13" cy="13" r="2.5" fill="currentColor" fillOpacity="0.2" />
    <path d="M3 9h4M3 15h4M17 9h4M17 15h4" />
  </svg>
);

export const EvidenceVaultIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const ForensicReportIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </svg>
);

export const CompassRoseIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <circle cx="12" cy="12" r="10" strokeDasharray="1 2" />
    <polygon points="12,2 14.5,10 12,12 9.5,10" fill="currentColor" />
    <polygon points="12,22 14.5,14 12,12 9.5,14" fill="none" stroke="currentColor" />
    <polygon points="22,12 14,14.5 12,12 14,9.5" fill="none" stroke="currentColor" />
    <polygon points="2,12 10,14.5 12,12 10,9.5" fill="none" stroke="currentColor" />
  </svg>
);
