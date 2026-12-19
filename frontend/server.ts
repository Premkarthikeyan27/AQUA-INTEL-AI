import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import http from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Active SSE client sessions for MCP
interface McpSession {
  id: string;
  res: Response;
  createdAt: number;
}
const mcpSessions = new Map<string, McpSession>();

// Sample maritime incident database for the MCP tools
const INCIDENTS_DB = [
  {
    docketId: 'AQ-REP-2026-0984-X',
    title: 'Exuma Sound Basin Hydrocarbon Dispersion',
    coordinates: '24°18\'42"N, 77°44\'18"W',
    lat: 24.3116,
    lon: -77.7383,
    timestamp: '2026-10-28T09:42:15Z',
    sensor: 'Sentinel-2B MSI & Sentinel-1 C-SAR',
    classification: 'Surface Film Anomaly (Likely Bilge Discharge)',
    confidenceScore: 0.89,
    areaKm2: 3.42,
    status: 'Under Review',
    sha256Hash: '7f83b16524fa9bb41c88029decf8204689aa6b7c2514300a89d9e4a29c0177df',
    aisCorrelatedVessels: [
      { name: 'PACIFIC CARRIER VII', imo: '9482711', flag: 'Panama', distanceNm: 3.8, speedKnots: 14.2 },
      { name: 'NORDIC TIDE', imo: '9320144', flag: 'Liberia', distanceNm: 8.1, speedKnots: 12.8 },
    ],
  },
  {
    docketId: 'AQ-REP-2026-0985-A',
    title: 'Tongue of the Ocean Unmatched Wake Corridor',
    coordinates: '24°14\'08"N, 77°39\'52"W',
    lat: 24.2355,
    lon: -77.6644,
    timestamp: '2026-10-28T09:42:15Z',
    sensor: 'Sentinel-1 C-SAR',
    classification: 'Persistent High-Speed Wake (No Active AIS Broadcast)',
    confidenceScore: 0.82,
    areaKm2: 8.7,
    status: 'Investigating',
    sha256Hash: '8a129d4b31c002e8810294819dcf910283019840192840192840192840192840',
    aisCorrelatedVessels: [],
  },
  {
    docketId: 'AQ-REP-2026-0986-B',
    title: 'North Channel High-Reflectivity Radar Target',
    coordinates: '24°21\'19"N, 77°49\'01"W',
    lat: 24.3552,
    lon: -77.8169,
    timestamp: '2026-10-28T09:42:15Z',
    sensor: 'Sentinel-1 C-SAR & Landsat-9 OLI',
    classification: 'Uncorrelated Non-Broadcasting Marine Contact',
    confidenceScore: 0.78,
    areaKm2: 0.15,
    status: 'Under Review',
    sha256Hash: '3c49e01928401928401928401928401928401928401928401928401928401928',
    aisCorrelatedVessels: [],
  },
];

// MCP Tool Specifications
const MCP_TOOLS = [
  {
    name: 'analyze_satellite_region',
    description:
      'Performs simulated AI screening of satellite multispectral & SAR imagery for a target oceanic coordinate region. Detects surface film anomalies, oil slicks, and anomalous wakes.',
    inputSchema: {
      type: 'object',
      properties: {
        latitude: { type: 'number', description: 'Latitude coordinate in decimal degrees (e.g. 24.3116)' },
        longitude: { type: 'number', description: 'Longitude coordinate in decimal degrees (e.g. -77.7383)' },
        sensor: {
          type: 'string',
          enum: ['sentinel-2-msi', 'sentinel-1-csar', 'landsat-9'],
          description: 'Satellite sensor array to query',
        },
        searchRadiusKm: { type: 'number', description: 'Search radius in km (default 25km)' },
      },
      required: ['latitude', 'longitude'],
    },
  },
  {
    name: 'search_maritime_incidents',
    description:
      'Queries active and archived maritime preliminary crime scene & environmental anomaly investigation dockets.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['Under Review', 'Investigating', 'Archived', 'All'] },
        classification: { type: 'string', description: 'Filter by anomaly classification type' },
      },
    },
  },
  {
    name: 'get_forensic_docket',
    description:
      'Fetches the complete structured forensic investigation docket for a given case ID, including SHA-256 raw image hashes, sensor metadata, and ISO/IEC 27037 chain-of-custody logs.',
    inputSchema: {
      type: 'object',
      properties: {
        docketId: { type: 'string', description: 'The unique docket ID (e.g. AQ-REP-2026-0984-X)' },
      },
      required: ['docketId'],
    },
  },
  {
    name: 'correlate_ais_vessels',
    description:
      'Correlates a satellite detection timestamp and bounding area with historical AIS vessel traffic to identify candidate vessels in the vicinity of the incident.',
    inputSchema: {
      type: 'object',
      properties: {
        latitude: { type: 'number', description: 'Center latitude of the anomaly' },
        longitude: { type: 'number', description: 'Center longitude of the anomaly' },
        timestamp: { type: 'string', description: 'ISO-8601 acquisition timestamp' },
        maxDistanceNm: { type: 'number', description: 'Max search radius in nautical miles (default 15)' },
      },
      required: ['latitude', 'longitude'],
    },
  },
];

// MCP Resources
const MCP_RESOURCES = [
  {
    uri: 'aqua://incidents/recent',
    name: 'Recent Maritime Anomaly Screenings',
    description: 'Summary feed of recent satellite-screened oceanic anomalies',
    mimeType: 'application/json',
  },
  {
    uri: 'aqua://standards/iso27037',
    name: 'ISO/IEC 27037 Forensic Digital Evidence Standards',
    description: 'Forensic integrity principles and chain-of-custody specification for satellite imagery',
    mimeType: 'text/markdown',
  },
  {
    uri: 'aqua://sensors/capabilities',
    name: 'Ingestion Sensor Telemetry Matrix',
    description: 'Specifications for Sentinel-2, Sentinel-1 SAR, and Landsat-9 sensor channels',
    mimeType: 'application/json',
  },
];

// MCP Prompts
const MCP_PROMPTS = [
  {
    name: 'triage_maritime_anomaly',
    description: 'Generates an analytical triage recommendation for maritime enforcement authorities',
    arguments: [
      { name: 'docketId', description: 'The docket ID to triage', required: true },
      { name: 'priorityLevel', description: 'Urgency tier (Routine, Urgent, Critical)', required: false },
    ],
  },
];

// Handle JSON-RPC 2.0 MCP Request
function handleMcpRequest(request: any): any {
  const { id, method, params } = request;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
        },
        serverInfo: {
          name: 'aqua-intel-ai-mcp-server',
          version: '1.0.0',
          description: 'AQUA INTEL AI Model Context Protocol Server for Maritime Intelligence & Forensics',
        },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null; // Notification, no response needed
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: MCP_TOOLS },
    };
  }

  if (method === 'tools/call') {
    const { name, arguments: args } = params || {};

    if (name === 'analyze_satellite_region') {
      const lat = Number(args?.latitude || 24.3116);
      const lon = Number(args?.longitude || -77.7383);
      const sensor = args?.sensor || 'sentinel-2-msi';
      
      const result = {
        status: 'ANALYSIS_COMPLETED',
        region: { latitude: lat, longitude: lon, datum: 'WGS-84' },
        sensorUsed: sensor,
        anomaliesDetected: 1,
        flaggedFeatures: [
          {
            featureId: 'DET-' + Math.floor(1000 + Math.random() * 9000),
            classification: 'Surface Dampening Slick (Hydrocarbon Dispersion Pattern)',
            estimatedAreaKm2: 3.42,
            confidenceScore: 0.89,
            spectralVarianceRatio: '-3.8 dB capillary attenuation',
            status: 'Preliminary Anomaly Flagged for Human Review',
          },
        ],
        evidentiaryDisclaimer:
          'Automated satellite screening indicator only. Does not independently prove criminal violation or legal culpability without physical verification.',
        timestamp: new Date().toISOString(),
      };

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        },
      };
    }

    if (name === 'search_maritime_incidents') {
      const statusFilter = args?.status || 'All';
      const results = statusFilter === 'All'
        ? INCIDENTS_DB
        : INCIDENTS_DB.filter((inc) => inc.status === statusFilter);

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
        },
      };
    }

    if (name === 'get_forensic_docket') {
      const docketId = args?.docketId;
      const incident = INCIDENTS_DB.find((inc) => inc.docketId === docketId) || INCIDENTS_DB[0];

      const fullDocket = {
        ...incident,
        chainOfCustody: {
          ingestTimestamp: incident.timestamp,
          rawChecksumSHA256: incident.sha256Hash,
          custodyStandard: 'ISO/IEC 27037:2012 Certified Protocol',
          analystReviewStatus: 'Screening Stage Completed - Pending Lead Inspector Sign-Off',
          immutableLedgerBlock: 'BLK-' + incident.sha256Hash.substring(0, 16),
        },
        evidentiaryNotice:
          'Preliminary investigative record for maritime law enforcement and forensic reconstruction. Ground truth sampling required for formal prosecutorial action.',
      };

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(fullDocket, null, 2) }],
        },
      };
    }

    if (name === 'correlate_ais_vessels') {
      const result = {
        anomalyReference: {
          latitude: args?.latitude,
          longitude: args?.longitude,
          searchRadiusNm: args?.maxDistanceNm || 15,
        },
        correlatedVessels: INCIDENTS_DB[0].aisCorrelatedVessels,
        correlationConfidence: 'Moderate - 2 vessel tracks within temporal window',
        recommendation: 'Request historical Voyage Data Recorder (VDR) and Oil Record Book (ORB) logs from flag state.',
      };

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        },
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Tool not found: ${name}` },
    };
  }

  if (method === 'resources/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { resources: MCP_RESOURCES },
    };
  }

  if (method === 'resources/read') {
    const { uri } = params || {};
    if (uri === 'aqua://incidents/recent') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(INCIDENTS_DB, null, 2),
            },
          ],
        },
      };
    }

    if (uri === 'aqua://standards/iso27037') {
      const text = `# ISO/IEC 27037:2012 Digital Evidence Guidelines in AQUA INTEL AI
1. Identification: Raw GeoTIFF satellite scenes are verified upon ingestion with ephemeris metadata.
2. Collection: Bit-level copies are archived with SHA-256 checksums before inference processing.
3. Acquisition: Spectral bands, orbit passes, and radiometric calibrations are frozen in an append-only ledger.
4. Preservation: Detections are labeled as preliminary screening indicators to ensure legal integrity.`;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          contents: [{ uri, mimeType: 'text/markdown', text }],
        },
      };
    }

    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32602, message: `Resource not found: ${uri}` },
    };
  }

  if (method === 'prompts/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { prompts: MCP_PROMPTS },
    };
  }

  if (method === 'prompts/get') {
    const { name, arguments: args } = params || {};
    if (name === 'triage_maritime_anomaly') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          description: 'Maritime Incident Triage Assessment',
          messages: [
            {
              role: 'user',
              content: {
                type: 'text',
                text: `Please review AQUA INTEL AI forensic docket ${args?.docketId || 'AQ-REP-2026-0984-X'}. Evaluate whether the detected surface film and AIS traffic correlation warrant aerial surveillance dispatch or port state control inspection under MARPOL protocols. Note that this detection is an automated preliminary indicator.`,
              },
            },
          ],
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const BACKEND_PORT = Number(process.env.BACKEND_PORT) || 8000;
  const BACKEND_HOST = process.env.BACKEND_HOST || '127.0.0.1';

  // Forward /pyapi/* -> FastAPI backend at http://127.0.0.1:8000/*
  // Must be mounted before express.json() so multipart file streams are preserved.
  app.use('/pyapi', (req: Request, res: Response) => {
    const targetPath = req.url; // Express strips '/pyapi', leaving '/api/status', etc.
    const options: http.RequestOptions = {
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: targetPath,
      method: req.method,
      headers: {
        ...req.headers,
        host: `${BACKEND_HOST}:${BACKEND_PORT}`,
      },
    };

    const proxyReq = http.request(options, (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      console.error(`[AQUA INTEL AI Proxy] Error connecting to backend:`, err.message);
      if (!res.headersSent) {
        res.status(502).json({
          detail: `Cannot connect to FastAPI backend at http://${BACKEND_HOST}:${BACKEND_PORT}. Please ensure the backend is running.`,
          error: err.message,
        });
      }
    });

    req.pipe(proxyReq);
  });

  app.use(express.json());

  // CORS headers for MCP client support (Claude Desktop, Cursor, external tools)
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // 1. MCP Info Endpoint: Gives clients exact connection parameters
  app.get('/api/mcp/info', (req: Request, res: Response) => {
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const baseUrl = `${protocol}://${host}`;

    res.json({
      name: 'AQUA INTEL AI Model Context Protocol (MCP) Server',
      protocolVersion: '2024-11-05',
      endpoints: {
        sse: `${baseUrl}/api/mcp/sse`,
        messages: `${baseUrl}/api/mcp/messages`,
        directJsonRpc: `${baseUrl}/api/mcp`,
      },
      availableTools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      availableResources: MCP_RESOURCES.map((r) => ({ uri: r.uri, name: r.name })),
      availablePrompts: MCP_PROMPTS.map((p) => ({ name: p.name, description: p.description })),
      claudeDesktopConfig: {
        mcpServers: {
          'aqua-intel-ai': {
            url: `${baseUrl}/api/mcp/sse`,
          },
        },
      },
    });
  });

  // 2. Direct HTTP JSON-RPC 2.0 endpoint (curl / simple POST client)
  app.post('/api/mcp', (req: Request, res: Response) => {
    const response = handleMcpRequest(req.body);
    if (response) {
      res.json(response);
    } else {
      res.status(204).end();
    }
  });

  // 3. SSE Transport for MCP: GET /api/mcp/sse
  app.get('/api/mcp/sse', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sessionId = crypto.randomUUID();
    mcpSessions.set(sessionId, { id: sessionId, res, createdAt: Date.now() });

    // Emit the endpoint URL event to tell the client where to POST messages
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const messageEndpoint = `${protocol}://${host}/api/mcp/messages?sessionId=${sessionId}`;

    res.write(`event: endpoint\ndata: ${messageEndpoint}\n\n`);

    req.on('close', () => {
      mcpSessions.delete(sessionId);
    });
  });

  // 4. Message Endpoint for SSE clients: POST /api/mcp/messages?sessionId=...
  app.post('/api/mcp/messages', (req: Request, res: Response) => {
    const sessionId = req.query.sessionId as string;
    const session = mcpSessions.get(sessionId);

    const mcpResponse = handleMcpRequest(req.body);

    if (mcpResponse) {
      if (session && !session.res.writableEnded) {
        session.res.write(`event: message\ndata: ${JSON.stringify(mcpResponse)}\n\n`);
      }
      res.json({ status: 'delivered', id: mcpResponse.id });
    } else {
      res.status(202).json({ status: 'received' });
    }
  });

  // 5. REST convenience endpoint for incident dockets
  app.get('/api/incidents', (req: Request, res: Response) => {
    res.json({ incidents: INCIDENTS_DB });
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AQUA INTEL AI] Server running on http://0.0.0.0:${PORT}`);
    console.log(`[AQUA INTEL AI] MCP SSE Endpoint: http://0.0.0.0:${PORT}/api/mcp/sse`);
    console.log(`[AQUA INTEL AI] MCP JSON-RPC Endpoint: http://0.0.0.0:${PORT}/api/mcp`);
  });
}

startServer();
