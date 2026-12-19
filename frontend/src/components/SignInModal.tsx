import React, { useState } from 'react';
import { AquaLogoIcon } from './Icons';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (userEmail: string) => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess(email || 'investigator.lewis@maritime-intel.gov');
      onClose();
    }, 600);
  };

  const handleDemoFill = () => {
    setEmail('investigator.lewis@maritime-intel.gov');
    setPassword('••••••••••••');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#FFFFFF] border border-[#D8DDE2] rounded-xl max-w-md w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#1B303B] text-white px-6 py-4 flex items-center justify-between border-b border-[#243B48]">
          <div className="flex items-center gap-2.5">
            <AquaLogoIcon className="w-5 h-5 text-[#00A98F]" />
            <span className="font-bold text-sm tracking-wide font-mono">
              ANALYST PORTAL LOGIN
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

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-xs text-[#718391] leading-relaxed mb-1">
            Access to verified satellite imagery feeds and active forensic case dockets requires
            authorized agency credentials.
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
              Officer / Analyst ID or Email
            </label>
            <input
              type="email"
              required
              placeholder="analyst@maritime-intel.gov"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D8DDE2] rounded-md focus:outline-none focus:border-[#1B303B] bg-[#FFFFFF] text-[#1B303B]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
              Security Token / Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D8DDE2] rounded-md focus:outline-none focus:border-[#1B303B] bg-[#FFFFFF] text-[#1B303B]"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-[#718391]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#D8DDE2] text-[#1B303B] focus:ring-0"
              />
              <span>Remember workstation</span>
            </label>
            <button
              type="button"
              onClick={handleDemoFill}
              className="text-[#1B303B] font-semibold hover:underline cursor-pointer"
            >
              Fill Demo Analyst
            </button>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#1B303B] hover:bg-[#0D2531] text-white font-semibold text-xs rounded-md transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span>Authenticating Credentials...</span>
              ) : (
                <span>Sign In to Forensic Console</span>
              )}
            </button>
          </div>

          <div className="text-[11px] font-mono text-center text-[#718391] pt-2 border-t border-[#D8DDE2]">
            SECURITY PROTOCOL: FIPS 140-2 / 2FA ENFORCED
          </div>
        </form>
      </div>
    </div>
  );
};
