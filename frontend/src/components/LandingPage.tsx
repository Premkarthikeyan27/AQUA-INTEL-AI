import React from 'react';
import { Hero } from './Hero';
import { Capabilities } from './Capabilities';
import { IntelligencePreview } from './IntelligencePreview';
import { HowItWorks } from './HowItWorks';
import { TrustForensicIntegrity } from './TrustForensicIntegrity';
import { FinalCta } from './FinalCta';

interface LandingPageProps {
  onNavigate: (path: string) => void;
  onOpenReportModal: () => void;
  onRequestBriefing: () => void;
  scrollToSection: (id: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onOpenReportModal,
  onRequestBriefing,
  scrollToSection,
}) => {
  return (
    <main className="flex-1 w-full max-w-full box-border">
      {/* Landing Page / Hero */}
      <Hero
        onExploreClick={() => onNavigate('/workspace')}
        onHowItWorksClick={() => scrollToSection('how-it-works')}
        onRequestBriefingClick={onRequestBriefing}
      />

      {/* Geospatial Intelligence & Platform Capabilities */}
      <Capabilities />

      {/* Intelligence Preview Workspace / Simulated Demo */}
      <IntelligencePreview
        onOpenReportModal={onOpenReportModal}
      />

      {/* Real SAR Analysis Workspace removed from Landing Page per Phase 2 requirements */}

      {/* Investigation Workflow & Methodology */}
      <HowItWorks />

      {/* Evidence Management & Forensic Integrity */}
      <TrustForensicIntegrity />

      {/* Final CTA */}
      <FinalCta
        onExploreClick={() => onNavigate('/workspace')}
        onRequestBriefingClick={onRequestBriefing}
      />
    </main>
  );
};
