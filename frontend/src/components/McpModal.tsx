import React, { useState } from 'react';
import { AquaLogoIcon } from './Icons';

interface McpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const McpModal: React.FC<McpModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'config' | 'test' | 'spec'>('config');
  const [copied, setCopied] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<string>('analyze_satellite_region');
  const [toolParams, setToolParams] = useState<string>(
    JSON.stringify({ latitude: 24.3116, longitude: -77.7383, sensor: 'sentinel-2-msi' }, null, 2)
  );
  const [testResponse, setTestResponse] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const sseEndpoint = `${origin}/api/mcp/sse`;
  const directEndpoint = `${origin}/api/mcp`;
  const infoEndpoint = `${origin}/api/mcp/info`;

  const claudeConfig = JSON.stringify(
    {
      mcpServers: {
        'aqua-intel-ai': {
          url: sseEndpoint,
        },
      },
    },
    null,
    2
  );

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2500);
  };

  const executeToolTest = async () => {
    setLoading(true);
    try {
      let parsedArgs = {};
      try {
        parsedArgs = JSON.parse(toolParams);
      } catch (err) {
        setTestResponse({ error: 'Invalid JSON in tool parameters' });
        setLoading(false);
        return;
      }

      const res = await fetch('/api/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: {
            name: selectedTool,
            arguments: parsedArgs,
          },
        }),
      });

      const data = await res.json();
      setTestResponse(data);
    } catch (err: any) {
      setTestResponse({ error: err.message || 'Failed to call MCP endpoint' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#FFFFFF] border border-[#D8DDE2] rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1B303B] text-white px-6 py-4 flex items-center justify-between border-b border-[#243B48] shrink-0">
          <div className="flex items-center gap-2.5">
            <AquaLogoIcon className="w-5 h-5 text-[#00A98F]" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-wide font-mono">
                MODEL CONTEXT PROTOCOL (MCP) SERVER
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ACTIVE
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors text-lg font-mono p-1 cursor-pointer"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#D8DDE2] bg-[#F4F5F6] text-xs font-mono font-medium shrink-0">
          <button
            onClick={() => setActiveTab('config')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${
              activeTab === 'config'
                ? 'border-[#1B303B] text-[#1B303B] font-bold bg-[#FFFFFF]'
                : 'border-transparent text-[#718391] hover:text-[#1B303B]'
            }`}
          >
            Client Configuration
          </button>
          <button
            onClick={() => setActiveTab('test')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${
              activeTab === 'test'
                ? 'border-[#1B303B] text-[#1B303B] font-bold bg-[#FFFFFF]'
                : 'border-transparent text-[#718391] hover:text-[#1B303B]'
            }`}
          >
            Live JSON-RPC Tester
          </button>
          <button
            onClick={() => setActiveTab('spec')}
            className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${
              activeTab === 'spec'
                ? 'border-[#1B303B] text-[#1B303B] font-bold bg-[#FFFFFF]'
                : 'border-transparent text-[#718391] hover:text-[#1B303B]'
            }`}
          >
            Exposed Tools &amp; Resources
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-[#1B303B]">
          
          {activeTab === 'config' && (
            <div className="space-y-5">
              <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-lg text-xs text-emerald-950 leading-relaxed font-sans">
                <span className="font-bold font-mono uppercase mr-1">MCP Support Enabled:</span>
                This server hosts a standard Model Context Protocol (MCP) endpoint supporting both{' '}
                <strong className="font-mono">Server-Sent Events (SSE)</strong> and direct{' '}
                <strong className="font-mono">JSON-RPC 2.0</strong> HTTP transports. Any MCP client (Claude Desktop,
                Cursor, Windsurf, Zed, or custom LLM agent) can interact with AQUA INTEL AI's maritime tools.
              </div>

              {/* Endpoint URLs */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B303B]">
                  Active MCP Endpoints
                </h4>

                <div className="space-y-2 text-xs font-mono">
                  <div className="p-3 bg-[#F4F5F6] border border-[#D8DDE2] rounded-md flex items-center justify-between">
                    <div>
                      <span className="text-[#718391] block text-[10px]">SSE TRANSPORT (CLAUDE / CURSOR)</span>
                      <span className="text-[#1B303B] font-semibold break-all">{sseEndpoint}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(sseEndpoint, 'sse')}
                      className="ml-2 px-2.5 py-1 bg-white hover:bg-gray-100 border border-[#D8DDE2] rounded text-[11px] shrink-0 cursor-pointer"
                    >
                      {copied === 'sse' ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="p-3 bg-[#F4F5F6] border border-[#D8DDE2] rounded-md flex items-center justify-between">
                    <div>
                      <span className="text-[#718391] block text-[10px]">DIRECT HTTP JSON-RPC 2.0 (CURL / SCRIPTS)</span>
                      <span className="text-[#1B303B] font-semibold break-all">{directEndpoint}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(directEndpoint, 'direct')}
                      className="ml-2 px-2.5 py-1 bg-white hover:bg-gray-100 border border-[#D8DDE2] rounded text-[11px] shrink-0 cursor-pointer"
                    >
                      {copied === 'direct' ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Client JSON snippets */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B303B]">
                    Claude Desktop Configuration (`claude_desktop_config.json`)
                  </h4>
                  <button
                    onClick={() => handleCopy(claudeConfig, 'claude')}
                    className="text-xs font-mono text-[#1B303B] hover:underline cursor-pointer"
                  >
                    {copied === 'claude' ? '✓ Copied Config' : 'Copy Config'}
                  </button>
                </div>
                <pre className="p-3 bg-[#1B303B] text-[#A9B8C1] rounded-md text-[11px] font-mono overflow-x-auto">
                  {claudeConfig}
                </pre>
              </div>

              {/* Curl Example */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#1B303B]">
                  cURL Test Query
                </h4>
                <pre className="p-3 bg-[#1B303B] text-[#A9B8C1] rounded-md text-[11px] font-mono overflow-x-auto">
{`curl -X POST ${directEndpoint} \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'test' && (
            <div className="space-y-4">
              <div className="text-xs text-[#718391]">
                Execute real tool calls against the server's MCP JSON-RPC handler directly from this interface.
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
                    Select MCP Tool
                  </label>
                  <select
                    value={selectedTool}
                    onChange={(e) => {
                      setSelectedTool(e.target.value);
                      if (e.target.value === 'analyze_satellite_region') {
                        setToolParams(JSON.stringify({ latitude: 24.3116, longitude: -77.7383, sensor: 'sentinel-2-msi' }, null, 2));
                      } else if (e.target.value === 'get_forensic_docket') {
                        setToolParams(JSON.stringify({ docketId: 'AQ-REP-2026-0984-X' }, null, 2));
                      } else if (e.target.value === 'search_maritime_incidents') {
                        setToolParams(JSON.stringify({ status: 'Under Review' }, null, 2));
                      } else if (e.target.value === 'correlate_ais_vessels') {
                        setToolParams(JSON.stringify({ latitude: 24.3116, longitude: -77.7383, maxDistanceNm: 15 }, null, 2));
                      }
                    }}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#D8DDE2] rounded-md bg-[#FFFFFF] text-[#1B303B]"
                  >
                    <option value="analyze_satellite_region">analyze_satellite_region (Screen satellite region for anomalies)</option>
                    <option value="get_forensic_docket">get_forensic_docket (Fetch chain-of-custody docket)</option>
                    <option value="search_maritime_incidents">search_maritime_incidents (Query marine incidents)</option>
                    <option value="correlate_ais_vessels">correlate_ais_vessels (Correlate vessel AIS traffic)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#718391] font-semibold mb-1">
                    Tool Arguments (JSON)
                  </label>
                  <textarea
                    rows={4}
                    value={toolParams}
                    onChange={(e) => setToolParams(e.target.value)}
                    className="w-full p-2.5 text-xs font-mono border border-[#D8DDE2] rounded-md bg-[#F4F5F6] text-[#1B303B] focus:outline-none"
                  />
                </div>

                <button
                  onClick={executeToolTest}
                  disabled={loading}
                  className="px-4 py-2 bg-[#1B303B] hover:bg-[#0D2531] text-white text-xs font-mono font-semibold rounded-md shadow-sm transition-colors cursor-pointer"
                >
                  {loading ? 'Invoking MCP Tool...' : 'Invoke Tool (POST /api/mcp)'}
                </button>
              </div>

              {testResponse && (
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#718391] mb-1">
                    <span>LIVE MCP JSON-RPC 2.0 RESPONSE</span>
                    <span className="text-emerald-700 font-bold">HTTP 200 OK</span>
                  </div>
                  <pre className="p-3 bg-[#1B303B] text-[#A9B8C1] rounded-md text-[11px] font-mono max-h-56 overflow-y-auto">
                    {JSON.stringify(testResponse, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {activeTab === 'spec' && (
            <div className="space-y-4 text-xs">
              <div>
                <h4 className="font-mono font-bold uppercase text-[#1B303B] mb-2">
                  1. Tools (`tools/list`)
                </h4>
                <div className="space-y-2">
                  <div className="p-3 bg-[#F4F5F6] rounded border border-[#D8DDE2]">
                    <span className="font-mono font-bold text-[#1B303B]">analyze_satellite_region</span>
                    <p className="text-[#718391] mt-1">Screen satellite multispectral &amp; SAR imagery for surface film patterns and anomalous wakes.</p>
                  </div>
                  <div className="p-3 bg-[#F4F5F6] rounded border border-[#D8DDE2]">
                    <span className="font-mono font-bold text-[#1B303B]">get_forensic_docket</span>
                    <p className="text-[#718391] mt-1">Retrieve full forensic incident report, SHA-256 raw image hashes, and chain-of-custody log.</p>
                  </div>
                  <div className="p-3 bg-[#F4F5F6] rounded border border-[#D8DDE2]">
                    <span className="font-mono font-bold text-[#1B303B]">correlate_ais_vessels</span>
                    <p className="text-[#718391] mt-1">Correlate anomaly coordinate/time with commercial ship AIS trajectories.</p>
                  </div>
                  <div className="p-3 bg-[#F4F5F6] rounded border border-[#D8DDE2]">
                    <span className="font-mono font-bold text-[#1B303B]">search_maritime_incidents</span>
                    <p className="text-[#718391] mt-1">Query existing investigative cases by status or classification.</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-mono font-bold uppercase text-[#1B303B] mb-2">
                  2. Resources (`resources/list`)
                </h4>
                <div className="space-y-1 font-mono text-[11px] text-[#718391]">
                  <div>• <strong className="text-[#1B303B]">aqua://incidents/recent</strong> — Recent screened anomalies feed</div>
                  <div>• <strong className="text-[#1B303B]">aqua://standards/iso27037</strong> — ISO/IEC 27037 digital forensic standards</div>
                  <div>• <strong className="text-[#1B303B]">aqua://sensors/capabilities</strong> — Sentinel-2, Sentinel-1 SAR &amp; Landsat-9 specs</div>
                </div>
              </div>

              <div>
                <h4 className="font-mono font-bold uppercase text-[#1B303B] mb-2">
                  3. Prompts (`prompts/list`)
                </h4>
                <div className="font-mono text-[11px] text-[#718391]">
                  • <strong className="text-[#1B303B]">triage_maritime_anomaly</strong> — Template for maritime enforcement patrol dispatch recommendation.
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-[#F4F5F6] px-6 py-4 border-t border-[#D8DDE2] flex items-center justify-between shrink-0">
          <a
            href={infoEndpoint}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-[#1B303B] hover:underline"
          >
            Open /api/mcp/info JSON
          </a>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1B303B] text-white text-xs font-semibold rounded-md hover:bg-[#0D2531] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
