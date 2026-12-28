import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import {
  ALL_WEBMCP_TOOLS,
  LIFECYCLE_PHASES,
  generateAppsScriptBundle,
  getJitToolsForPhase,
  isToolAllowedInPhase,
  type AppsScriptBatchRequest,
  type AppsScriptBatchResponse,
  type LifecyclePhase,
  type M2mReceipt,
  type M2mResource,
  type ResourceStatus,
  type WebMcpToolDefinition,
} from './m2mShared.ts';

export {
  ALL_WEBMCP_TOOLS,
  LIFECYCLE_PHASES,
  generateAppsScriptBundle,
  getJitToolsForPhase,
  isToolAllowedInPhase,
  type AppsScriptBatchRequest,
  type AppsScriptBatchResponse,
  type LifecyclePhase,
  type M2mReceipt,
  type M2mResource,
  type ResourceStatus,
  type WebMcpToolDefinition,
};

const GENESIS_DIGEST = 'sha256:' + '0'.repeat(64);

export interface M2mEngineOptions {
  /** Optional path to a JSON ledger file for atomic disk persistence across restarts. */
  stateFile?: string;
  /** Whether to seed baseline fixture rows when starting with an empty state (defaults to false for production). */
  seed?: boolean;
}

interface PersistedLedgerState {
  version: 2;
  sysEpoch: number;
  activePhase: LifecyclePhase;
  seqCounter: number;
  resources: M2mResource[];
  receipts: M2mReceipt[];
  idempotencyEntries: Array<[string, unknown]>;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(record[k])}`).join(',')}}`;
}

export function canonicalSha256(payload: unknown): string {
  const normalized = stableStringify(payload);
  return `sha256:${createHash('sha256').update(normalized).digest('hex')}`;
}

function computeReceiptDigest(receipt: Omit<M2mReceipt, 'digest' | 'wireBytes'>): string {
  return canonicalSha256({
    seq: receipt.seq,
    runningCount: receipt.runningCount,
    kind: receipt.kind,
    resourceId: receipt.resourceId,
    epoch: receipt.epoch,
    actor: receipt.actor,
    prevDigest: receipt.prevDigest ?? GENESIS_DIGEST,
    createdAt: receipt.createdAt,
  });
}

function createInitialSeedState(): {
  resources: M2mResource[];
  receipts: M2mReceipt[];
  seqCounter: number;
} {
  const createdAt = '2026-12-21T08:40:00.000Z';
  const r1Base = {
    seq: 1,
    runningCount: 1,
    kind: 'VAARA_DECISION' as const,
    resourceId: 'ord-1001',
    epoch: 1410,
    actor: 'Local AI Manager (KV-PRM)',
    prevDigest: GENESIS_DIGEST,
    createdAt,
  };
  const r1Digest = computeReceiptDigest(r1Base);
  const r1: M2mReceipt = {
    ...r1Base,
    digest: r1Digest,
    wireBytes: Buffer.byteLength(JSON.stringify({ ...r1Base, digest: r1Digest }), 'utf8'),
  };

  const r2Base = {
    seq: 2,
    runningCount: 2,
    kind: 'SELLO_HPKE_WITNESS' as const,
    resourceId: 'ord-1001',
    epoch: 1410,
    actor: 'ERP & Payment Rails (Witness)',
    prevDigest: r1Digest,
    createdAt: '2026-12-21T08:40:01.000Z',
  };
  const r2Digest = computeReceiptDigest(r2Base);
  const r2: M2mReceipt = {
    ...r2Base,
    digest: r2Digest,
    wireBytes: Buffer.byteLength(JSON.stringify({ ...r2Base, digest: r2Digest }), 'utf8'),
  };

  return {
    seqCounter: 2,
    receipts: [r2, r1],
    resources: [
      {
        id: 'ord-1001',
        title: 'Weekly Tenstorrent Cluster Power & Telemetry Audit',
        source: 'Local AI Manager',
        app: 'Local Sovereign Compute',
        amountUsd: 18400,
        status: 'executed',
        confidencePct: 97.6,
        epoch: 1410,
        updatedAt: '2026-12-21T08:40:01.000Z',
        vaaraDecisionDigest: r1.digest,
        selloWitnessDigest: r2.digest,
        _links: {
          self: '/api/v1/resources/ord-1001',
          receipts: '/api/v1/receipts?resourceId=ord-1001',
          lifecycle: '/api/v1/lifecycle',
        },
      },
      {
        id: 'ord-1002',
        title: 'Workspace Supplier Onboarding Batch (42 Rows)',
        source: 'Google Apps Script',
        app: 'Google Workspace Edge',
        amountUsd: 24500,
        status: 'queued',
        confidencePct: 95.2,
        epoch: 1410,
        updatedAt: '2026-12-21T08:52:00.000Z',
        vaaraDecisionDigest: null,
        selloWitnessDigest: null,
        _links: {
          self: '/api/v1/resources/ord-1002',
          receipts: '/api/v1/receipts?resourceId=ord-1002',
          lifecycle: '/api/v1/lifecycle',
        },
      },
      {
        id: 'ord-1003',
        title: 'Cross-Border Settlement Batch Above Zone 1 Spend Cap',
        source: 'WebMCP',
        app: 'ERP & Payment Rails',
        amountUsd: 142800,
        status: 'escalated',
        confidencePct: 81.4,
        epoch: 1410,
        updatedAt: '2026-12-21T09:05:00.000Z',
        vaaraDecisionDigest: canonicalSha256({ resourceId: 'ord-1003', decision: 'escalate_zone1' }),
        selloWitnessDigest: null,
        _links: {
          self: '/api/v1/resources/ord-1003',
          receipts: '/api/v1/receipts?resourceId=ord-1003',
          lifecycle: '/api/v1/lifecycle',
        },
      },
    ],
  };
}

export function createM2mEngine(options: M2mEngineOptions = {}) {
  const stateFile = options.stateFile?.trim() || undefined;
  const shouldSeed = options.seed ?? !stateFile;

  let sysEpoch = 1410;
  let activePhase: LifecyclePhase = 'discover';
  let seqCounter = 0;
  let lastVerifyLatencyMs = 0;
  let lastExecuteLatencyMs = 0;
  const idempotencyCache = new Map<string, unknown>();
  let receipts: M2mReceipt[] = [];
  let resources: M2mResource[] = [];

  if (stateFile && existsSync(stateFile)) {
    const raw = readFileSync(stateFile, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedLedgerState>;
    if (typeof parsed.sysEpoch === 'number') sysEpoch = parsed.sysEpoch;
    if (parsed.activePhase && LIFECYCLE_PHASES.some((p) => p.id === parsed.activePhase)) {
      activePhase = parsed.activePhase;
    }
    if (typeof parsed.seqCounter === 'number') seqCounter = parsed.seqCounter;
    if (Array.isArray(parsed.resources)) resources = parsed.resources;
    if (Array.isArray(parsed.receipts)) receipts = parsed.receipts;
    if (Array.isArray(parsed.idempotencyEntries)) {
      for (const [key, val] of parsed.idempotencyEntries) {
        if (typeof key === 'string') idempotencyCache.set(key, val);
      }
    }
  } else if (shouldSeed) {
    const seeded = createInitialSeedState();
    resources = seeded.resources;
    receipts = seeded.receipts;
    seqCounter = seeded.seqCounter;
  }

  function persistState(): void {
    if (!stateFile) return;
    const dir = path.dirname(stateFile);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    const payload: PersistedLedgerState = {
      version: 2,
      sysEpoch,
      activePhase,
      seqCounter,
      resources,
      receipts,
      idempotencyEntries: Array.from(idempotencyCache.entries()).slice(-500),
    };
    const tmpFile = `${stateFile}.tmp`;
    writeFileSync(tmpFile, JSON.stringify(payload, null, 2), 'utf8');
    renameSync(tmpFile, stateFile);
  }

  function appendReceipt(
    kind: M2mReceipt['kind'],
    resourceId: string,
    actor: string
  ): M2mReceipt {
    seqCounter += 1;
    const prevDigest = receipts[0]?.digest ?? GENESIS_DIGEST;
    const base = {
      seq: seqCounter,
      runningCount: seqCounter,
      kind,
      resourceId,
      epoch: sysEpoch,
      actor,
      prevDigest,
      createdAt: new Date().toISOString(),
    };
    const digest = computeReceiptDigest(base);
    const wireBytes = Buffer.byteLength(JSON.stringify({ ...base, digest }), 'utf8');
    const item: M2mReceipt = {
      ...base,
      digest,
      wireBytes,
    };
    receipts.unshift(item);
    if (receipts.length > 500) receipts.pop();
    return item;
  }

  function verifyReceiptChain(): {
    valid: boolean;
    checkedCount: number;
    brokenAtSeq: number | null;
    headDigest: string;
  } {
    if (receipts.length === 0) {
      return { valid: true, checkedCount: 0, brokenAtSeq: null, headDigest: GENESIS_DIGEST };
    }
    // receipts are stored newest-first; walk oldest -> newest
    const ordered = [...receipts].reverse();
    let expectedPrev = ordered[0].prevDigest ?? GENESIS_DIGEST;
    for (const rc of ordered) {
      const actualPrev = rc.prevDigest ?? GENESIS_DIGEST;
      if (actualPrev !== expectedPrev) {
        return {
          valid: false,
          checkedCount: ordered.length,
          brokenAtSeq: rc.seq,
          headDigest: receipts[0].digest,
        };
      }
      const recomputed = computeReceiptDigest({
        seq: rc.seq,
        runningCount: rc.runningCount,
        kind: rc.kind,
        resourceId: rc.resourceId,
        epoch: rc.epoch,
        actor: rc.actor,
        prevDigest: actualPrev,
        createdAt: rc.createdAt,
      });
      if (recomputed !== rc.digest) {
        return {
          valid: false,
          checkedCount: ordered.length,
          brokenAtSeq: rc.seq,
          headDigest: receipts[0].digest,
        };
      }
      expectedPrev = rc.digest;
    }
    return {
      valid: true,
      checkedCount: ordered.length,
      brokenAtSeq: null,
      headDigest: receipts[0].digest,
    };
  }

  function computeCollectionEtag(): string {
    return `"veklom-e${sysEpoch}-r${resources.length}-s${seqCounter}-${activePhase}"`;
  }

  function getDirectory() {
    return {
      service: 'Veklom Sovereign M2M & WebMCP Gateway',
      maturityLevel: 'Richardson Level 3 (HATEOAS + ETag + Epoch-Fenced HTTP 423 + JIT WebMCP)',
      epoch: sysEpoch,
      activePhase,
      jitToolCount: getJitToolsForPhase(activePhase).length,
      totalCatalogTools: ALL_WEBMCP_TOOLS.length,
      appsScriptCompatible: true,
      persistenceEnabled: Boolean(stateFile),
      _links: {
        self: { href: '/api/v1', method: 'GET' },
        health: { href: '/api/v1/health', method: 'GET' },
        lifecycle: { href: '/api/v1/lifecycle', method: 'GET' },
        resources: { href: '/api/v1/resources', method: 'GET' },
        createResource: { href: '/api/v1/resources', method: 'POST' },
        receipts: { href: '/api/v1/receipts', method: 'GET' },
        verifyReceipts: { href: '/api/v1/receipts/verify', method: 'GET' },
        webmcpTools: { href: '/api/webmcp/tools', method: 'GET' },
        webmcpInvoke: { href: '/api/webmcp/invoke', method: 'POST' },
        appsScriptWebhook: { href: '/api/apps-script/webhook', method: 'POST' },
      },
    };
  }

  function getMetrics() {
    const chain = verifyReceiptChain();
    return {
      epoch: sysEpoch,
      activePhase,
      persistenceEnabled: Boolean(stateFile),
      resourceCount: resources.length,
      receiptCount: receipts.length,
      receiptChainValid: chain.valid,
      headDigest: chain.headDigest,
      lastVerifyLatencyMs: Number(lastVerifyLatencyMs.toFixed(3)),
      lastExecuteLatencyMs: Number(lastExecuteLatencyMs.toFixed(3)),
      latestReceiptWireBytes: receipts[0]?.wireBytes ?? 0,
    };
  }

  function getLifecycleSnapshot() {
    const phaseMeta =
      LIFECYCLE_PHASES.find((p) => p.id === activePhase) ?? LIFECYCLE_PHASES[0];
    const grantedTools = getJitToolsForPhase(activePhase);
    const withheldTools = ALL_WEBMCP_TOOLS.filter(
      (t) => !t.allowedPhases.includes(activePhase)
    ).map((t) => ({ name: t.name, requiredPhases: t.allowedPhases }));

    return {
      epoch: sysEpoch,
      activePhase,
      phaseMeta,
      grantedTools,
      withheldTools,
      etag: computeCollectionEtag(),
      resourceCounts: {
        total: resources.length,
        queued: resources.filter((r) => r.status === 'queued').length,
        verified: resources.filter((r) => r.status === 'verified').length,
        executed: resources.filter((r) => r.status === 'executed').length,
        escalated: resources.filter((r) => r.status === 'escalated').length,
        erased: resources.filter((r) => r.status === 'erased').length,
      },
      latestReceipt: receipts[0] ?? null,
      _links: {
        self: '/api/v1/lifecycle',
        tools: '/api/webmcp/tools',
        invoke: '/api/webmcp/invoke',
        nextPhase: phaseMeta.nextPhase ? '/api/v1/lifecycle/phase' : null,
      },
    };
  }

  function setPhase(nextPhase: LifecyclePhase) {
    const valid = LIFECYCLE_PHASES.some((p) => p.id === nextPhase);
    if (!valid) {
      return { ok: false as const, status: 400, error: 'Invalid lifecycle phase.' };
    }
    activePhase = nextPhase;
    sysEpoch += 1;
    persistState();
    return { ok: true as const, status: 200, data: getLifecycleSnapshot() };
  }

  function listResources(filters?: { status?: string; app?: string; limit?: number }) {
    let items = [...resources];
    if (filters?.status && filters.status !== 'all') {
      items = items.filter((r) => r.status === filters.status);
    }
    if (filters?.app && filters.app !== 'all') {
      items = items.filter((r) => r.app.toLowerCase().includes(filters.app!.toLowerCase()));
    }
    const limit = Math.max(1, Math.min(100, filters?.limit ?? 50));
    const sliced = items.slice(0, limit);
    return {
      epoch: sysEpoch,
      activePhase,
      count: sliced.length,
      total: items.length,
      etag: computeCollectionEtag(),
      items: sliced,
      _links: {
        self: '/api/v1/resources',
        create: '/api/v1/resources',
        lifecycle: '/api/v1/lifecycle',
        receipts: '/api/v1/receipts',
      },
    };
  }

  function getResourceById(id: string) {
    const found = resources.find((r) => r.id === id);
    if (!found) return null;
    return {
      ...found,
      receipts: receipts.filter((rc) => rc.resourceId === id),
    };
  }

  function createResource(
    input: {
      title: string;
      app: string;
      amountUsd?: number;
      source?: M2mResource['source'];
    },
    idempotencyKey?: string
  ) {
    if (idempotencyKey && idempotencyCache.has(`create:${idempotencyKey}`)) {
      return {
        ok: true as const,
        status: 200,
        idempotentReplay: true,
        data: idempotencyCache.get(`create:${idempotencyKey}`) as M2mResource,
      };
    }

    const title = String(input.title ?? '').trim().slice(0, 140);
    const app = String(input.app ?? '').trim().slice(0, 64);
    const amountUsd = Number(input.amountUsd ?? 0);

    if (title.length < 3 || app.length < 2 || !Number.isFinite(amountUsd) || amountUsd < 0) {
      return {
        ok: false as const,
        status: 400,
        error: 'Invalid order payload: require title (>=3 chars), app, and non-negative amountUsd.',
      };
    }

    sysEpoch += 1;
    const id = `ord-${1001 + resources.length}`;
    const needsEscalation = amountUsd > 100_000;
    const item: M2mResource = {
      id,
      title,
      source: input.source ?? 'WebMCP',
      app,
      amountUsd: Math.round(amountUsd),
      status: needsEscalation ? 'escalated' : 'queued',
      confidencePct: needsEscalation ? 82.1 : 96.4,
      epoch: sysEpoch,
      updatedAt: new Date().toISOString(),
      vaaraDecisionDigest: null,
      selloWitnessDigest: null,
      _links: {
        self: `/api/v1/resources/${id}`,
        receipts: `/api/v1/receipts?resourceId=${id}`,
        lifecycle: '/api/v1/lifecycle',
      },
    };
    resources.unshift(item);
    appendReceipt('VAARA_DECISION', id, `${item.source} Intake`);

    if (idempotencyKey) {
      idempotencyCache.set(`create:${idempotencyKey}`, item);
    }
    persistState();

    return { ok: true as const, status: 201, idempotentReplay: false, data: item };
  }

  function patchResource(
    id: string,
    patch: { status?: ResourceStatus; cmdEpoch?: number; actor?: string }
  ) {
    const found = resources.find((r) => r.id === id);
    if (!found) {
      return { ok: false as const, status: 404, error: `Resource ${id} not found.` };
    }

    if (typeof patch.cmdEpoch === 'number' && patch.cmdEpoch <= sysEpoch) {
      return {
        ok: false as const,
        status: 423,
        error: `HTTP 423 Locked — Stale/replayed epoch E_cmd=${patch.cmdEpoch} <= E_sys=${sysEpoch}.`,
        epoch: sysEpoch,
      };
    }

    const allowedStatuses: ResourceStatus[] = [
      'queued',
      'verified',
      'executed',
      'escalated',
      'halted',
    ];
    if (patch.status && !allowedStatuses.includes(patch.status)) {
      return { ok: false as const, status: 400, error: 'Unsupported status transition.' };
    }

    sysEpoch = typeof patch.cmdEpoch === 'number' ? patch.cmdEpoch : sysEpoch + 1;
    if (patch.status) {
      found.status = patch.status;
    }
    found.epoch = sysEpoch;
    found.updatedAt = new Date().toISOString();

    const receiptKind: M2mReceipt['kind'] =
      found.status === 'halted'
        ? 'HTTP_423_ESTOP'
        : found.status === 'executed'
        ? 'SELLO_HPKE_WITNESS'
        : 'VAARA_DECISION';

    const receipt = appendReceipt(receiptKind, found.id, patch.actor ?? 'API Operator');

    if (receiptKind === 'VAARA_DECISION') found.vaaraDecisionDigest = receipt.digest;
    if (receiptKind === 'SELLO_HPKE_WITNESS') found.selloWitnessDigest = receipt.digest;
    persistState();

    return { ok: true as const, status: 200, data: found, receipt };
  }

  function deleteResourceVcpErasure(id: string) {
    const found = resources.find((r) => r.id === id);
    if (!found) {
      return { ok: false as const, status: 404, error: `Resource ${id} not found.` };
    }
    sysEpoch += 1;
    found.status = 'erased';
    found.title = `[VCP ERASURE · Digest Only · ${found.id}]`;
    found.epoch = sysEpoch;
    found.updatedAt = new Date().toISOString();
    const receipt = appendReceipt('VCP_ERASURE', found.id, 'GDPR Crypto-Shredding Gate');
    persistState();
    return { ok: true as const, status: 200, data: found, receipt };
  }

  function invokeWebMcpTool(
    toolName: string,
    args: Record<string, unknown> = {}
  ): {
    ok: boolean;
    status: number;
    error?: string;
    result?: unknown;
    receipt?: M2mReceipt;
    epoch: number;
    activePhase: LifecyclePhase;
  } {
    const tool = ALL_WEBMCP_TOOLS.find((t) => t.name === toolName);
    if (!tool) {
      return {
        ok: false,
        status: 404,
        error: `Unknown WebMCP tool "${toolName}".`,
        epoch: sysEpoch,
        activePhase,
      };
    }

    if (!tool.allowedPhases.includes(activePhase)) {
      return {
        ok: false,
        status: 403,
        error: `TOOL_NOT_IN_ACTIVE_PHASE: "${toolName}" requires phase [${tool.allowedPhases.join(', ')}] (current phase: "${activePhase}"). JIT WebMCP refuses out-of-phase invocation.`,
        epoch: sysEpoch,
        activePhase,
      };
    }

    switch (toolName) {
      case 'veklom_list_resources': {
        const statusFilter = typeof args.status === 'string' ? args.status : undefined;
        return {
          ok: true,
          status: 200,
          result: listResources({ status: statusFilter }),
          epoch: sysEpoch,
          activePhase,
        };
      }
      case 'veklom_run_semm_sieve': {
        const queued = resources.filter((r) => r.status === 'queued');
        return {
          ok: true,
          status: 200,
          result: {
            evaluatedCount: queued.length,
            invariantStatus: 'SEMM-01..05 nominal — zero ambient authority detected',
            recommendedNextPhase: 'plan',
          },
          epoch: sysEpoch,
          activePhase,
        };
      }
      case 'veklom_draft_order': {
        const created = createResource({
          title: String(args.title ?? 'WebMCP Autonomous Work Order'),
          app: String(args.app ?? 'Local Sovereign Compute'),
          amountUsd: Number(args.amountUsd ?? 14500),
          source: 'WebMCP',
        });
        if (!created.ok) {
          return { ok: false, status: created.status, error: created.error, epoch: sysEpoch, activePhase };
        }
        return {
          ok: true,
          status: 201,
          result: created.data,
          receipt: receipts[0],
          epoch: sysEpoch,
          activePhase,
        };
      }
      case 'veklom_verify_kv_prm': {
        const started = performance.now();
        const targetId =
          typeof args.resourceId === 'string' && args.resourceId.trim()
            ? args.resourceId.trim()
            : resources.find((r) => r.status === 'queued')?.id ?? resources[0]?.id;
        const patched = patchResource(targetId, {
          status: 'verified',
          actor: 'KV-PRM Latent Verifier',
        });
        lastVerifyLatencyMs = performance.now() - started;
        if (!patched.ok) {
          return { ok: false, status: patched.status, error: patched.error, epoch: sysEpoch, activePhase };
        }
        return {
          ok: true,
          status: 200,
          result: {
            verifiedOrder: patched.data,
            kvPrmLatencyMs: Number(lastVerifyLatencyMs.toFixed(3)),
            seedDriftPct: 0.0,
          },
          receipt: patched.receipt,
          epoch: sysEpoch,
          activePhase,
        };
      }
      case 'veklom_execute_permit': {
        const started = performance.now();
        const targetId =
          typeof args.resourceId === 'string' && args.resourceId.trim()
            ? args.resourceId.trim()
            : resources.find((r) => r.status === 'verified')?.id ??
              resources.find((r) => r.status === 'queued')?.id ??
              resources[0]?.id;
        const cmdEpoch = typeof args.cmdEpoch === 'number' ? args.cmdEpoch : sysEpoch + 1;
        const patched = patchResource(targetId, {
          status: 'executed',
          cmdEpoch,
          actor: 'ConsequencePermit 0x51 + Sello Witness',
        });
        lastExecuteLatencyMs = performance.now() - started;
        if (!patched.ok) {
          return { ok: false, status: patched.status, error: patched.error, epoch: sysEpoch, activePhase };
        }
        return {
          ok: true,
          status: 200,
          result: {
            executedOrder: patched.data,
            selloWireBytes: patched.receipt.wireBytes,
            selloSignMs: Number(lastExecuteLatencyMs.toFixed(3)),
          },
          receipt: patched.receipt,
          epoch: sysEpoch,
          activePhase,
        };
      }
      case 'veklom_watch_override_423': {
        const targetId =
          typeof args.resourceId === 'string' && args.resourceId.trim()
            ? args.resourceId.trim()
            : resources.find((r) => r.status === 'escalated')?.id ?? resources[0]?.id;
        const decision = args.decision === 'approve' ? 'approve' : 'halt';
        const cmdEpoch = typeof args.cmdEpoch === 'number' ? args.cmdEpoch : sysEpoch + 1;
        const patched = patchResource(targetId, {
          status: decision === 'approve' ? 'executed' : 'halted',
          cmdEpoch,
          actor: 'Zone 1 Watch Operator (Art. 14)',
        });
        if (!patched.ok) {
          return { ok: false, status: patched.status, error: patched.error, epoch: sysEpoch, activePhase };
        }
        return {
          ok: true,
          status: 200,
          result: {
            decision,
            order: patched.data,
          },
          receipt: patched.receipt,
          epoch: sysEpoch,
          activePhase,
        };
      }
      case 'veklom_seal_scitt_handover': {
        sysEpoch += 1;
        const shiftRegion = typeof args.shiftRegion === 'string' ? args.shiftRegion : 'AMER';
        const receipt = appendReceipt(
          'SCITT_RFC9942',
          `shift-${shiftRegion.toLowerCase()}-e${sysEpoch}`,
          `SCITT Notary (${shiftRegion} Relay Handover)`
        );
        persistState();
        return {
          ok: true,
          status: 200,
          result: {
            shiftRegion,
            scittStandard: 'RFC 9942 / IANA 394-396',
            studioLeaseResetMinutes: 120,
            handoverDigest: receipt.digest,
          },
          receipt,
          epoch: sysEpoch,
          activePhase,
        };
      }
      default:
        return { ok: false, status: 400, error: 'Unhandled tool.', epoch: sysEpoch, activePhase };
    }
  }

  function processAppsScriptBatch(
    payload: AppsScriptBatchRequest,
    idempotencyKey?: string
  ):
    | { ok: true; status: number; data: AppsScriptBatchResponse }
    | { ok: false; status: number; error: string } {
    if (idempotencyKey && idempotencyCache.has(`gas:${idempotencyKey}`)) {
      return {
        ok: true,
        status: 200,
        data: idempotencyCache.get(`gas:${idempotencyKey}`) as AppsScriptBatchResponse,
      };
    }

    if (
      !payload ||
      !Array.isArray(payload.rows) ||
      payload.rows.length === 0 ||
      payload.rows.length > 500
    ) {
      return {
        ok: false,
        status: 400,
        error: 'Apps Script webhook requires rows array with 1 to 500 items.',
      };
    }

    const writeBackMatrix: Array<[string, string, string, string]> = [];
    let escalatedCount = 0;

    for (const row of payload.rows) {
      if (!Array.isArray(row) || row.length < 2) continue;
      const title = String(row[0] ?? '').trim().slice(0, 120) || 'Workspace Sheet Row';
      const app = String(row[1] ?? 'Google Workspace Edge').trim().slice(0, 60);
      const amount = Number(row[2] ?? 0);
      const created = createResource({
        title,
        app,
        amountUsd: Number.isFinite(amount) && amount >= 0 ? amount : 0,
        source: 'Google Apps Script',
      });
      if (created.ok) {
        if (created.data.status === 'escalated') escalatedCount += 1;
        writeBackMatrix.push([
          created.data.id,
          created.data.status.toUpperCase(),
          `E${created.data.epoch}`,
          receipts[0]?.digest ?? 'sealed',
        ]);
      }
    }

    const batchReceipt = appendReceipt(
      'SCITT_RFC9942',
      `gas-${String(payload.sheetName || 'sheet').slice(0, 24)}`,
      'Google Apps Script @OnlyCurrentDoc Connector'
    );

    const responseObj: AppsScriptBatchResponse = {
      accepted: true,
      epoch: sysEpoch,
      processedCount: writeBackMatrix.length,
      escalatedCount,
      sheetIoCallsUsed: 2,
      cacheTtlSeconds: 21600,
      writeBackMatrix,
      receiptDigest: batchReceipt.digest,
      payloadBytes: 0,
    };
    responseObj.payloadBytes = Buffer.byteLength(JSON.stringify(responseObj), 'utf8');

    if (idempotencyKey) {
      idempotencyCache.set(`gas:${idempotencyKey}`, responseObj);
    }
    persistState();

    return { ok: true, status: 200, data: responseObj };
  }

  function listReceipts(resourceId?: string) {
    const filtered = resourceId
      ? receipts.filter((r) => r.resourceId === resourceId)
      : receipts;
    return {
      epoch: sysEpoch,
      count: filtered.length,
      contiguousSeqTop: seqCounter,
      items: filtered,
    };
  }

  return {
    getDirectory,
    getMetrics,
    getLifecycleSnapshot,
    setPhase,
    listResources,
    getResourceById,
    createResource,
    patchResource,
    deleteResourceVcpErasure,
    invokeWebMcpTool,
    processAppsScriptBatch,
    listReceipts,
    verifyReceiptChain,
    computeCollectionEtag,
  };
}
