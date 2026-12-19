import React, { useState, useEffect } from 'react';
import { AquaLogoIcon } from './Icons';

interface NavbarProps {
  onSignInClick: () => void;
  onLaunchClick: () => void;
  onMcpClick: () => void;
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSignInClick,
  onLaunchClick,
  onMcpClick,
  currentPath = '/',
  onNavigate,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href.startsWith('#')) {
      if (currentPath === '/') {
        const id = href.substring(1);
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        if (onNavigate) {
          onNavigate('/' + href);
        } else {
          window.location.href = '/' + href;
        }
      }
    } else {
      if (onNavigate) {
        onNavigate(href);
      } else {
        window.location.href = href;
      }
    }
  };

  const navLinks = [
    { label: 'Capabilities', href: '#capabilities' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Integrity', href: '#integrity' },
    { label: 'SAR Workspace', href: '/workspace' },
    { label: 'About', href: '#integrity' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b ${
        isScrolled
          ? 'bg-[#071722]/85 backdrop-blur-md border-white/12 shadow-[0_4px_20px_rgba(0,0,0,0.3)]'
          : 'bg-[#071722]/60 backdrop-blur-sm border-white/8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          
          {/* Left: Brand Logo & Maritime Symbol */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              if (onNavigate) onNavigate('/');
              else window.location.href = '/';
            }}
            className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-md bg-[#0E3544] border border-white/10 text-[#00BFA6] flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105">
              <AquaLogoIcon className="w-5 h-5 text-[#00BFA6]" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-[17px] sm:text-[19px] leading-tight text-white">
                AQUA INTEL <span className="font-light text-[#A8BAC5]">AI</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[#00BFA6] font-mono leading-none">
                Maritime Forensic Recon
              </span>
            </div>
          </a>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#A8BAC5]">
            {navLinks.map((item) => {
              const isWorkspaceActive = item.href === '/workspace' && currentPath.startsWith('/workspace');
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`transition-colors whitespace-nowrap cursor-pointer ${
                    isWorkspaceActive
                      ? 'text-[#00BFA6] font-semibold underline underline-offset-8 decoration-2 decoration-[#00BFA6]'
                      : 'hover:text-white hover:underline underline-offset-8'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Actions (Matching Reference Image Pill & CTAs) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              onClick={onMcpClick}
              className="px-2.5 py-1.5 text-xs font-mono font-medium text-[#00BFA6] bg-[#071722]/80 hover:bg-[#0E3544] border border-white/10 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer backdrop-blur-sm"
              title="Model Context Protocol Server Tools"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6]"></span>
              <span>MCP</span>
            </button>
            <button
              onClick={onSignInClick}
              className="px-3 py-1.5 text-xs font-medium text-[#A8BAC5] hover:text-white transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onLaunchClick}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B2230]/70 hover:bg-[#0E3544] border border-white/20 rounded-md transition-all shadow-sm tracking-wide cursor-pointer flex items-center gap-1.5 backdrop-blur-sm"
            >
              <span>Request Agency Briefing</span>
              <span className="text-[#00BFA6]">→</span>
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex lg:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-white hover:bg-white/10 transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <div className="w-6 flex flex-col items-end gap-1.5">
                <span
                  className={`h-0.5 bg-white transition-all duration-300 ${
                    mobileMenuOpen ? 'w-6 rotate-45 translate-y-2' : 'w-6'
                  }`}
                />
                <span
                  className={`h-0.5 bg-white transition-all duration-300 ${
                    mobileMenuOpen ? 'opacity-0' : 'w-4'
                  }`}
                />
                <span
                  className={`h-0.5 bg-white transition-all duration-300 ${
                    mobileMenuOpen ? 'w-6 -rotate-45 -translate-y-2' : 'w-5'
                  }`}
                />
              </div>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu in Glass Navy */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#071722]/95 backdrop-blur-xl px-5 py-6 space-y-4 shadow-2xl">
          <div className="flex flex-col space-y-3">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleLinkClick(e, item.href);
                }}
                className={`text-base font-medium py-1.5 transition-colors border-b border-white/5 cursor-pointer ${
                  item.href === '/workspace' && currentPath.startsWith('/workspace')
                    ? 'text-[#00BFA6] font-semibold'
                    : 'text-[#A8BAC5] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="pt-4 flex flex-col gap-2.5">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onMcpClick();
              }}
              className="w-full py-2 text-center text-xs font-mono font-medium text-[#00BFA6] bg-[#0E3544] border border-white/10 rounded-md cursor-pointer"
            >
              MCP Endpoint &amp; Tools
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onSignInClick();
              }}
              className="w-full py-2.5 text-center text-xs font-semibold text-white border border-white/15 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onLaunchClick();
              }}
              className="w-full py-2.5 text-center text-xs font-semibold text-white bg-[#00BFA6] hover:bg-[#00A98F] text-[#071722] font-bold rounded-md transition-colors cursor-pointer shadow-md"
            >
              Request Agency Briefing →
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
