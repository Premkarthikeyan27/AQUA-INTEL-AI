import React, { useState } from 'react';
import { AquaLogoIcon } from './Icons';

interface LaunchPlatformModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchDemoSandbox: () => void;
}

export const LaunchPlatformModal: React.FC<LaunchPlatformModalProps> = ({
  isOpen,
  onClose,
  onLaunchDemoSandbox,
}) => {
  const [tab, setTab] = useState<'sandbox' | 'request'>('sandbox');
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    agency: '',
    jurisdiction: 'Coast Guard / Maritime Authority',
    email: '',
    purpose: 'Maritime Pollution & MARPOL Compliance',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email) return;
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#FFFFFF] border border-[#D8DDE2] rounded-xl max-w-lg w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#1B303B] text-white px-6 py-4 flex items-center justify-between border-b border-[#243B48]">
          <div className="flex items-center gap-2.5">
            <AquaLogoIcon className="w-5 h-5 text-[#00A98F]" />
            <span className="font-bold text-sm tracking-wide font-mono">
              AQUA INTEL AI · PLATFORM ACCESS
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

        {/* Tab switch */}
        <div className="flex border-b border-[#D8DDE2] bg-[#F4F6F7] text-xs font-medium">
          <button
            onClick={() => {
              setTab('sandbox');
              setSubmitted(false);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${
              tab === 'sandbox'
                ? 'border-[#1B303B] text-[#1B303B] font-bold bg-[#FFFFFF]'
                : 'border-transparent text-[#718391] hover:text-[#1B303B]'
            }`}
          >
            Instant Evaluation Sandbox
          </button>
          <button
            onClick={() => {
              setTab('request');
              setSubmitted(false);
            }}
            className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${
              tab === 'request'
                ? 'border-[#1B303B] text-[#1B303B] font-bold bg-[#FFFFFF]'
                : 'border-transparent text-[#718391] hover:text-[#1B303B]'
            }`}
          >
            Agency Pilot Enrollment
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {tab === 'sandbox' ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#F4F6F7] rounded-lg border border-[#D8DDE2] text-xs space-y-2">
                <div className="font-mono text-[#1B303B] font-bold uppercase">
                  DEMO SATELLITE SCENE LOADED
                </div>
                <div className="text-[#718391] leading-relaxed">
                  Scene: <span className="text-[#1B303B] font-mono font-medium">Sentinel-2B Tile UTM 18N (Exuma Sound Basin)</span>
                  <br />
                  Screening Layers: Multispectral RGB, SAR C-band, Thermal Infrared SWIR.
                </div>
              </div>

              <p className="text-xs text-[#718391] leading-relaxed">
                Launch the interactive simulated workspace immediately on the page. Inspect flagged
                surface film regions, review telemetry ratios, and test preliminary reporting tools.
              </p>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onLaunchDemoSandbox();
                  }}
                  className="w-full py-2.5 px-4 bg-[#1B303B] hover:bg-[#0D2531] text-white font-semibold text-xs rounded-md transition-colors text-center shadow-sm cursor-pointer"
                >
                  Enter Simulated Analysis Workspace
                </button>
                <button
                  onClick={onClose}
                  className="w-full py-2 text-xs font-semibold text-[#718391] hover:text-[#1B303B] transition-colors cursor-pointer"
                >
                  Return to Overview
                </button>
              </div>
            </div>
          ) : submitted ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                ✓
              </div>
              <h4 className="text-base font-bold text-[#1B303B]">
                Inquiry Logged for Review
              </h4>
              <p className="text-xs text-[#718391] max-w-sm mx-auto leading-relaxed">
                Thank you. Your agency credential inquiry has been assigned docket token{' '}
                <span className="font-mono font-bold text-[#1B303B]">AQ-REQ-{Math.floor(1000 + Math.random() * 9000)}</span>.
                Our team will confirm official verification within 1 business day.
              </p>
              <div className="pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-[#1B303B] text-white text-xs font-semibold rounded-md cursor-pointer hover:bg-[#0D2531]"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
                  Maritime Agency / Authority Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Maritime Safety Authority"
                  value={formData.agency}
                  onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#D8DDE2] rounded-md focus:outline-none focus:border-[#1B303B] bg-[#FFFFFF] text-[#1B303B]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
                  Jurisdiction Type
                </label>
                <select
                  value={formData.jurisdiction}
                  onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#D8DDE2] rounded-md focus:outline-none focus:border-[#1B303B] bg-[#FFFFFF] text-[#1B303B]"
                >
                  <option>Coast Guard / Maritime Authority</option>
                  <option>Environmental Protection Agency</option>
                  <option>Fisheries &amp; EEZ Surveillance</option>
                  <option>Legal &amp; Marine Forensics Division</option>
                  <option>Commercial Port &amp; Harbor Patrol</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
                  Official Agency Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="officer@maritime.gov"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#D8DDE2] rounded-md focus:outline-none focus:border-[#1B303B] bg-[#FFFFFF] text-[#1B303B]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#1B303B] hover:bg-[#0D2531] text-white font-semibold text-xs rounded-md transition-colors shadow-sm cursor-pointer"
                >
                  Request Evaluation Credentials
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
