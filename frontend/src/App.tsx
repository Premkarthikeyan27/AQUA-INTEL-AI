/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { WorkspacePage } from './components/WorkspacePage';
import { NewAnalysisPage } from './components/NewAnalysisPage';
import { AnalysisResultsPage } from './components/AnalysisResultsPage';
import { Footer } from './components/Footer';
import { LaunchPlatformModal } from './components/LaunchPlatformModal';
import { SignInModal } from './components/SignInModal';
import { ReportViewerModal } from './components/ReportViewerModal';
import { McpModal } from './components/McpModal';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [isLaunchModalOpen, setIsLaunchModalOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isMcpModalOpen, setIsMcpModalOpen] = useState(false);
  const [activeAnalyst, setActiveAnalyst] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Sync with browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleSignInSuccess = (email: string) => {
    setActiveAnalyst(email);
    showNotification(`Authenticated as ${email} · Security clearance: Level 3`);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavigate = useCallback((target: string) => {
    if (target.includes('#')) {
      const [pathPart, hashPart] = target.split('#');
      const resolvedPath = pathPart || '/';
      if (window.location.pathname !== resolvedPath) {
        window.history.pushState({}, '', target);
        setCurrentPath(resolvedPath);
      }
      setTimeout(() => {
        scrollToSection(hashPart);
      }, 50);
      return;
    }

    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
      setCurrentPath(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Determine which page component to display based on currentPath
  const renderCurrentPage = () => {
    if (currentPath === '/workspace') {
      return <WorkspacePage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/new-analysis') {
      return <NewAnalysisPage onNavigate={handleNavigate} />;
    }

    if (currentPath.startsWith('/results/')) {
      const analysisId = currentPath.replace('/results/', '').split('/')[0];
      return <AnalysisResultsPage analysisId={analysisId} onNavigate={handleNavigate} />;
    }

    // Default to preserved Landing Page
    return (
      <LandingPage
        onNavigate={handleNavigate}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onRequestBriefing={() => setIsLaunchModalOpen(true)}
        scrollToSection={scrollToSection}
      />
    );
  };

  return (
    <div className="min-h-screen w-full max-w-full box-border bg-[#071722] text-white font-sans flex flex-col selection:bg-[#0E3544] selection:text-white">
      
      {/* Toast Notification for session status */}
      {notification && (
        <div className="fixed top-20 right-4 z-50 bg-[#071722]/95 backdrop-blur-md text-white px-4 py-2.5 rounded-lg shadow-2xl border border-[#00BFA6]/50 text-xs font-mono flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse"></span>
          <span>{notification}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-[#A8BAC5] hover:text-white ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Analyst Session Indicator bar if logged in */}
      {activeAnalyst && (
        <div className="bg-[#071722]/95 backdrop-blur-sm text-[#A8BAC5] text-[11px] font-mono px-4 py-1.5 flex items-center justify-between border-b border-white/10 z-50">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
            <span className="flex items-center gap-1.5 text-[#00BFA6]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6]"></span>
              ACTIVE FORENSIC SESSION: {activeAnalyst}
            </span>
            <button
              onClick={() => {
                setActiveAnalyst(null);
                showNotification('Session terminated.');
              }}
              className="text-[#A8BAC5] hover:text-white underline text-[10px] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Fixed Navbar with Route Awareness */}
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        onSignInClick={() => setIsSignInModalOpen(true)}
        onLaunchClick={() => setIsLaunchModalOpen(true)}
        onMcpClick={() => setIsMcpModalOpen(true)}
      />

      {/* Main View Area */}
      {renderCurrentPage()}

      {/* Footer */}
      <Footer
        onContactClick={() => setIsLaunchModalOpen(true)}
        onMcpClick={() => setIsMcpModalOpen(true)}
      />

      {/* Interactive Modals */}
      <LaunchPlatformModal
        isOpen={isLaunchModalOpen}
        onClose={() => setIsLaunchModalOpen(false)}
        onLaunchDemoSandbox={() => {
          if (currentPath !== '/') {
            handleNavigate('/#intelligence');
          } else {
            scrollToSection('intelligence');
          }
          showNotification('Simulated scene tile loaded in Intelligence Workspace.');
        }}
      />

      <SignInModal
        isOpen={isSignInModalOpen}
        onClose={() => setIsSignInModalOpen(false)}
        onSuccess={handleSignInSuccess}
      />

      <ReportViewerModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />

      <McpModal
        isOpen={isMcpModalOpen}
        onClose={() => setIsMcpModalOpen(false)}
      />

    </div>
  );
}
