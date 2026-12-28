export type LifecyclePhase =
  | 'discover'
  | 'plan'
  | 'verify'
  | 'execute'
  | 'escalate'
  | 'archive';

export const LIFECYCLE_PHASES: Array<{
  id: LifecyclePhase;
  step: string;
  label: string;
  actor: 'Local AI Manager' | 'Deterministic Runtime' | 'Human Watch Operator';
  summary: string;
  nextPhase: LifecyclePhase | null;
}> = [
  {
    id: 'discover',
    step: '01',
    label: 'Discover & Sieve',
    actor: 'Local AI Manager',
    summary: 'Read-only intake via HATEOAS GET and Apps Script batched webhooks; strips SEMM-01–05 noise.',
    nextPhase: 'plan',
  },
  {
    id: 'plan',
    step: '02',
    label: 'Plan & Scope',
    actor: 'Local AI Manager',
    summary: 'Drafts operational orders and attenuates Biscuit capabilities; still zero external side effects.',
    nextPhase: 'verify',
  },
  {
    id: 'verify',
    step: '03',
    label: 'Latent Proof & Gate',
    actor: 'Deterministic Runtime',
    summary: 'Runs 4.6–6.3 ms KV-PRM proofreading and Vaara decision digests before execution is unlocked.',
    nextPhase: 'execute',
  },
  {
    id: 'execute',
    step: '04',
    label: 'Execute & Notarize',
    actor: 'Deterministic Runtime',
    summary: 'Dispatches ConsequencePermit (0x51) across wired apps and collects 467 B Sello HPKE witness receipts.',
    nextPhase: 'escalate',
  },
  {
    id: 'escalate',
    step: '05',
    label: 'Watch Escalation (6%)',
    actor: 'Human Watch Operator',
    summary: 'Only boundary exceptions unlock human approve/halt and epoch-fenced HTTP 423 override tools.',
    nextPhase: 'archive',
  },
  {
    id: 'archive',
    step: '06',
    label: 'SCITT Archive & Reset',
    actor: 'Local AI Manager',
    summary: 'Seals RFC 9942 SCITT transparency proof, exports shift handover digest, and resets 120m lease.',
    nextPhase: 'discover',
  },
];

export interface WebMcpToolDefinition {
  name: string;
  title: string;
  description: string;
  allowedPhases: LifecyclePhase[];
  biscuitScope: string;
  annotations: {
    readOnlyHint: boolean;
    destructiveHint: boolean;
    idempotentHint: boolean;
  };
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required?: string[];
  };
}

export const ALL_WEBMCP_TOOLS: WebMcpToolDefinition[] = [
  {
    name: 'veklom_list_resources',
    title: 'List Factory Resources (GET)',
    description: 'Read-only HATEOAS query of connected factory jobs, Apps Script batches, and active status.',
    allowedPhases: ['discover', 'plan', 'verify', 'execute', 'escalate', 'archive'],
    biscuitScope: 'resource:read',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'Optional status filter (queued, verified, executed, escalated, erased).' },
      },
    },
  },
  {
    name: 'veklom_run_semm_sieve',
    title: 'Run Semmelweis Physical Sieve',
    description: 'Inspects queued operational orders against SEMM-01–05 physical invariants before planning.',
    allowedPhases: ['discover'],
    biscuitScope: 'sieve:analyze',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        resourceId: { type: 'string', description: 'Target resource ID to evaluate.' },
      },
    },
  },
  {
    name: 'veklom_draft_order',
    title: 'Draft Scoped Operational Order',
    description: 'Creates a bounded operational order with Biscuit capability scope and spend ceiling.',
    allowedPhases: ['plan'],
    biscuitScope: 'order:draft',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Short operational order summary.' },
        app: { type: 'string', description: 'Target factory application.' },
        amountUsd: { type: 'number', description: 'Estimated spend in USD.' },
      },
      required: ['title', 'app'],
    },
  },
  {
    name: 'veklom_verify_kv_prm',
    title: 'Verify Plan via KV-PRM (RCPT-1419)',
    description: 'Executes 4.6 ms O(d·L) latent proofreading and stamps a Vaara decision receipt ("allow").',
    allowedPhases: ['verify'],
    biscuitScope: 'proof:verify',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        resourceId: { type: 'string', description: 'Order ID to verify before execution.' },
      },
      required: ['resourceId'],
    },
  },
  {
    name: 'veklom_execute_permit',
    title: 'Execute ConsequencePermit (0x51)',
    description: 'Executes a verified order across wired apps and records an inverted Sello HPKE witness receipt.',
    allowedPhases: ['execute'],
    biscuitScope: 'consequence:execute:0x51',
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        resourceId: { type: 'string', description: 'Verified order ID to execute.' },
        cmdEpoch: { type: 'number', description: 'Strictly greater epoch E_cmd > E_sys.' },
      },
      required: ['resourceId'],
    },
  },
  {
    name: 'veklom_watch_override_423',
    title: 'Human Watch Override / HTTP 423 E-Stop',
    description: 'Zone 1 Admin-Pinned tool allowing a Watch operator to approve or halt escalated edge exceptions.',
    allowedPhases: ['escalate'],
    biscuitScope: 'zone1:watch:estop423',
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        resourceId: { type: 'string', description: 'Escalated order ID.' },
        decision: { type: 'string', description: 'approve or halt' },
        cmdEpoch: { type: 'number', description: 'Monotonic epoch E_cmd > E_sys.' },
      },
      required: ['resourceId', 'decision'],
    },
  },
  {
    name: 'veklom_seal_scitt_handover',
    title: 'Seal SCITT RFC 9942 Digest & Reset Lease',
    description: 'Publishes Merkle inclusion receipt, writes Follow-the-Sun handover summary, and resets 120m lease.',
    allowedPhases: ['archive'],
    biscuitScope: 'scitt:archive:seal',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        shiftRegion: { type: 'string', description: 'Outgoing relay region (APAC, EMEA, AMER).' },
      },
    },
  },
];

export type ResourceStatus = 'queued' | 'verified' | 'executed' | 'escalated' | 'halted' | 'erased';

export interface M2mResource {
  id: string;
  title: string;
  source: 'WebMCP' | 'Google Apps Script' | 'Local AI Manager';
  app: string;
  amountUsd: number;
  status: ResourceStatus;
  confidencePct: number;
  epoch: number;
  updatedAt: string;
  vaaraDecisionDigest: string | null;
  selloWitnessDigest: string | null;
  _links: {
    self: string;
    receipts: string;
    lifecycle: string;
  };
}

export interface M2mReceipt {
  seq: number;
  runningCount: number;
  kind: 'SCITT_RFC9942' | 'VAARA_DECISION' | 'SELLO_HPKE_WITNESS' | 'VCP_ERASURE' | 'HTTP_423_ESTOP';
  resourceId: string;
  epoch: number;
  actor: string;
  wireBytes: number;
  prevDigest?: string;
  digest: string;
  createdAt: string;
}

export interface AppsScriptBatchRequest {
  spreadsheetId: string;
  sheetName: string;
  rows: Array<[string, string, number | string]>;
}

export interface AppsScriptBatchResponse {
  accepted: boolean;
  epoch: number;
  processedCount: number;
  escalatedCount: number;
  sheetIoCallsUsed: 2;
  cacheTtlSeconds: 21600;
  writeBackMatrix: Array<[string, string, string, string]>;
  receiptDigest: string;
  payloadBytes: number;
}

export function getJitToolsForPhase(phase: LifecyclePhase): WebMcpToolDefinition[] {
  return ALL_WEBMCP_TOOLS.filter((tool) => tool.allowedPhases.includes(phase));
}

export function isToolAllowedInPhase(toolName: string, phase: LifecyclePhase): boolean {
  const tool = ALL_WEBMCP_TOOLS.find((t) => t.name === toolName);
  return tool ? tool.allowedPhases.includes(phase) : false;
}

export function generateAppsScriptBundle(baseUrl: string): {
  codeGs: string;
  manifestJson: string;
} {
  const cleanOrigin = baseUrl.replace(/\/+$/, '');

  const codeGs = `/**
 * @OnlyCurrentDoc
 * Veklom Sovereign — 100% Quota-Safe Google Apps Script Edge Connector
 * Enforces: 2 Sheet I/O calls (bulk getValues/setValues), 6-hr CacheService TTL,
 * ETag conditional GET, and Idempotency-Key webhook replay safety.
 */

const VEKLOM_API_BASE = '${cleanOrigin}';
const CACHE_TTL_SECONDS = 21600; // 6 hours max CacheService TTL

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Veklom Sovereign')
    .addItem('Sync Pending Rows (2 I/O Calls)', 'syncPendingOrdersBatch')
    .addItem('Pull Live Ledger (ETag GET)', 'pullSovereignLedgerGet')
    .addToUi();
}

function getWebhookToken_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('VEKLOM_TOKEN');
  if (cached) return cached;
  const stored = PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_WEBHOOK_SECRET') || '';
  if (stored) cache.put('VEKLOM_TOKEN', stored, CACHE_TTL_SECONDS);
  return stored;
}

/**
 * Bulk Array Batching: 1 getValues() read -> 1 UrlFetchApp POST -> 1 setValues() write-back
 */
function syncPendingOrdersBatch() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  // I/O Call #1: Single bulk read (never loop getValue())
  const rows = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
  const token = getWebhookToken_();
  const idempotencyKey = 'gas-' + ss.getId() + '-' + Math.floor(Date.now() / 60000);

  const headers = { 'Idempotency-Key': idempotencyKey };
  if (token) headers['X-Apps-Script-Token'] = token;

  const res = UrlFetchApp.fetch(VEKLOM_API_BASE + '/api/apps-script/webhook', {
    method: 'post',
    contentType: 'application/json',
    headers: headers,
    payload: JSON.stringify({
      spreadsheetId: ss.getId(),
      sheetName: sheet.getName(),
      rows: rows
    }),
    muteHttpExceptions: true
  });

  if (res.getResponseCode() !== 200) {
    throw new Error('Veklom webhook rejected (' + res.getResponseCode() + '): ' + res.getContentText());
  }

  const body = JSON.parse(res.getContentText());
  if (body.writeBackMatrix && body.writeBackMatrix.length > 0) {
    // I/O Call #2: Single bulk write-back into columns D:G
    sheet.getRange(2, 4, body.writeBackMatrix.length, 4).setValues(body.writeBackMatrix);
  }
}

/**
 * Full-Maturity Conditional GET (If-None-Match ETag) with 6-hour CacheService
 */
function pullSovereignLedgerGet() {
  const cache = CacheService.getScriptCache();
  const lastEtag = cache.get('VEKLOM_LEDGER_ETAG');
  const headers = {};
  if (lastEtag) headers['If-None-Match'] = lastEtag;

  const res = UrlFetchApp.fetch(VEKLOM_API_BASE + '/api/v1/resources?limit=50', {
    method: 'get',
    headers: headers,
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  if (code === 304) return JSON.parse(cache.get('VEKLOM_LEDGER_CACHE') || '{}');
  if (code !== 200) throw new Error('GET /api/v1/resources failed: ' + code);

  const raw = res.getContentText();
  const etag = res.getHeaders()['ETag'] || res.getHeaders()['etag'];
  if (etag && raw.length < 95000) {
    cache.put('VEKLOM_LEDGER_ETAG', etag, CACHE_TTL_SECONDS);
    cache.put('VEKLOM_LEDGER_CACHE', raw, CACHE_TTL_SECONDS);
  }
  return JSON.parse(raw);
}
`;

  const manifestJson = JSON.stringify(
    {
      timeZone: 'America/Toronto',
      exceptionLogging: 'STACKDRIVER',
      runtimeVersion: 'V8',
      oauthScopes: [
        'https://www.googleapis.com/auth/spreadsheets.currentonly',
        'https://www.googleapis.com/auth/script.external_request',
      ],
      urlFetchWhitelist: [`${cleanOrigin}/`],
    },
    null,
    2
  );

  return { codeGs, manifestJson };
}
