import {
  ALL_WEBMCP_TOOLS,
  getJitToolsForPhase,
  type AppsScriptBatchResponse,
  type LifecyclePhase,
  type M2mReceipt,
  type M2mResource,
  type ResourceStatus,
} from './m2mShared';

const GENESIS_DIGEST = 'sha256:' + '0'.repeat(64);

export function isLocalDevServer(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

async function sha256HexBrowser(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `sha256:${hex}`;
  }
  return GENESIS_DIGEST;
}

class BrowserM2mEngine {
  sysEpoch = 1410;
  activePhase: LifecyclePhase = 'discover';
  seqCounter = 2;
  resources: M2mResource[] = [
    {
      id: 'ord-1001',
      title: 'Kernel Quantization & Video Cut Parity Audit',
      source: 'Local AI Manager',
      app: 'Local Sovereign Compute',
      amountUsd: 18400,
      status: 'executed',
      confidencePct: 97.6,
      epoch: 1410,
      updatedAt: '2026-12-29T12:00:00.000Z',
      vaaraDecisionDigest: 'sha256:9c8a7b6f5e4d3c2b1a098f7e6d5c4b3a291807f6e5d4c3b2a1908f7e6d5c4b3a',
      selloWitnessDigest: 'sha256:4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b',
      _links: {
        self: '/api/v1/resources/ord-1001',
        receipts: '/api/v1/receipts?resourceId=ord-1001',
        lifecycle: '/api/v1/lifecycle',
      },
    },
    {
      id: 'ord-1002',
      title: 'Frontier Cut Batch Eval (42 Timeline Segments)',
      source: 'Google Apps Script',
      app: 'Google Workspace Edge',
      amountUsd: 24500,
      status: 'queued',
      confidencePct: 95.2,
      epoch: 1410,
      updatedAt: '2026-12-29T12:10:00.000Z',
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
      title: 'Cross-Border Settlement Above Zone 1 Spend Cap',
      source: 'WebMCP',
      app: 'ERP & Payment Rails',
      amountUsd: 142800,
      status: 'escalated',
      confidencePct: 81.4,
      epoch: 1410,
      updatedAt: '2026-12-29T12:15:00.000Z',
      vaaraDecisionDigest: 'sha256:1f2e3d4c5b6a79808192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8',
      selloWitnessDigest: null,
      _links: {
        self: '/api/v1/resources/ord-1003',
        receipts: '/api/v1/receipts?resourceId=ord-1003',
        lifecycle: '/api/v1/lifecycle',
      },
    },
  ];
  receipts: M2mReceipt[] = [
    {
      seq: 2,
      runningCount: 2,
      kind: 'SELLO_HPKE_WITNESS',
      resourceId: 'ord-1001',
      epoch: 1410,
      actor: 'ERP & Payment Rails (Witness)',
      wireBytes: 467,
      prevDigest: 'sha256:9c8a7b6f5e4d3c2b1a098f7e6d5c4b3a291807f6e5d4c3b2a1908f7e6d5c4b3a',
      digest: 'sha256:4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b',
      createdAt: '2026-12-29T12:00:01.000Z',
    },
    {
      seq: 1,
      runningCount: 1,
      kind: 'VAARA_DECISION',
      resourceId: 'ord-1001',
      epoch: 1410,
      actor: 'Local AI Manager (KV-PRM)',
      wireBytes: 412,
      prevDigest: GENESIS_DIGEST,
      digest: 'sha256:9c8a7b6f5e4d3c2b1a098f7e6d5c4b3a291807f6e5d4c3b2a1908f7e6d5c4b3a',
      createdAt: '2026-12-29T12:00:00.000Z',
    },
  ];

  computeEtag(): string {
    return `"veklom-e${this.sysEpoch}-r${this.resources.length}-s${this.seqCounter}-${this.activePhase}"`;
  }

  private async appendReceipt(
    kind: M2mReceipt['kind'],
    resourceId: string,
    actor: string
  ): Promise<M2mReceipt> {
    this.seqCounter += 1;
    const prevDigest = this.receipts[0]?.digest ?? GENESIS_DIGEST;
    const createdAt = new Date().toISOString();
    const digest = await sha256HexBrowser(
      JSON.stringify({ seq: this.seqCounter, kind, resourceId, epoch: this.sysEpoch, actor, prevDigest, createdAt })
    );
    const item: M2mReceipt = {
      seq: this.seqCounter,
      runningCount: this.seqCounter,
      kind,
      resourceId,
      epoch: this.sysEpoch,
      actor,
      wireBytes: 467,
      prevDigest,
      digest,
      createdAt,
    };
    this.receipts.unshift(item);
    return item;
  }

  getSnapshot() {
    return {
      activePhase: this.activePhase,
      systemEpoch: this.sysEpoch,
      resources: [...this.resources],
      receipts: [...this.receipts],
      grantedTools: getJitToolsForPhase(this.activePhase),
      etag: this.computeEtag(),
    };
  }

  setPhase(phase: LifecyclePhase) {
    this.activePhase = phase;
    this.sysEpoch += 1;
    return { grantedTools: getJitToolsForPhase(phase), epoch: this.sysEpoch };
  }

  async invokeTool(toolName: string, args: Record<string, unknown> = {}) {
    const tool = ALL_WEBMCP_TOOLS.find((t) => t.name === toolName);
    if (!tool) return { ok: false, status: 404, error: `Unknown tool ${toolName}` };
    if (!tool.allowedPhases.includes(this.activePhase)) {
      return {
        ok: false,
        status: 403,
        error: `TOOL_NOT_IN_ACTIVE_PHASE: "${toolName}" requires [${tool.allowedPhases.join(', ')}] (current: "${this.activePhase}").`,
      };
    }
    if (toolName === 'veklom_draft_order') {
      const created = await this.createOrder(
        String(args.title ?? 'WebMCP Autonomous Work Order'),
        String(args.app ?? 'Local Sovereign Compute'),
        Number(args.amountUsd ?? 14500),
        'WebMCP'
      );
      return { ok: true, status: 201, summary: `Drafted ${created.id}` };
    }
    if (toolName === 'veklom_verify_kv_prm') {
      const target =
        (typeof args.resourceId === 'string' && args.resourceId) ||
        this.resources.find((r) => r.status === 'queued')?.id ||
        this.resources[0]?.id;
      if (target) await this.patchResource(target, 'verify', false);
      return { ok: true, status: 200, summary: `KV-PRM verified ${target ?? 'none'}` };
    }
    if (toolName === 'veklom_execute_permit') {
      const target =
        (typeof args.resourceId === 'string' && args.resourceId) ||
        this.resources.find((r) => r.status === 'verified')?.id ||
        this.resources[0]?.id;
      if (target) await this.patchResource(target, 'approve', false);
      return { ok: true, status: 200, summary: `Executed ConsequencePermit 0x51 for ${target ?? 'none'}` };
    }
    if (toolName === 'veklom_watch_override_423') {
      const target =
        (typeof args.resourceId === 'string' && args.resourceId) ||
        this.resources.find((r) => r.status === 'escalated')?.id ||
        this.resources[0]?.id;
      const action = args.decision === 'approve' ? 'approve' : 'halt';
      if (target) await this.patchResource(target, action, false);
      return { ok: true, status: 200, summary: `Watch ${action} on ${target ?? 'none'}` };
    }
    if (toolName === 'veklom_seal_scitt_handover') {
      this.sysEpoch += 1;
      const r = await this.appendReceipt('SCITT_RFC9942', `shift-e${this.sysEpoch}`, 'SCITT Notary');
      return { ok: true, status: 200, summary: `SCITT RFC 9942 sealed ${r.digest.slice(0, 18)}` };
    }
    return { ok: true, status: 200, summary: `Read-only ${toolName} OK` };
  }

  async createOrder(
    title: string,
    app: string,
    amountUsd: number,
    source: M2mResource['source'] = 'Local AI Manager'
  ): Promise<M2mResource> {
    this.sysEpoch += 1;
    const id = `ord-${1001 + this.resources.length}`;
    const needsEscalation = amountUsd > 100_000;
    const item: M2mResource = {
      id,
      title,
      source,
      app,
      amountUsd: Math.round(amountUsd),
      status: needsEscalation ? 'escalated' : 'queued',
      confidencePct: needsEscalation ? 82.1 : 96.4,
      epoch: this.sysEpoch,
      updatedAt: new Date().toISOString(),
      vaaraDecisionDigest: null,
      selloWitnessDigest: null,
      _links: {
        self: `/api/v1/resources/${id}`,
        receipts: `/api/v1/receipts?resourceId=${id}`,
        lifecycle: '/api/v1/lifecycle',
      },
    };
    this.resources.unshift(item);
    await this.appendReceipt('VAARA_DECISION', id, `${source} Intake`);
    return item;
  }

  async patchResource(id: string, action: 'verify' | 'approve' | 'halt', staleEpoch: boolean) {
    const cmdEpoch = staleEpoch ? this.sysEpoch - 1 : this.sysEpoch + 1;
    if (cmdEpoch <= this.sysEpoch) {
      return {
        ok: false as const,
        status: 423,
        error: `HTTP 423 Locked — Stale/replayed epoch E_cmd=${cmdEpoch} <= E_sys=${this.sysEpoch}.`,
      };
    }
    const found = this.resources.find((r) => r.id === id);
    if (!found) return { ok: false as const, status: 404, error: `Resource ${id} not found` };
    this.sysEpoch = cmdEpoch;
    const nextStatus: ResourceStatus =
      action === 'verify' ? 'verified' : action === 'approve' ? 'executed' : 'halted';
    found.status = nextStatus;
    found.epoch = this.sysEpoch;
    found.updatedAt = new Date().toISOString();
    const kind: M2mReceipt['kind'] =
      nextStatus === 'halted'
        ? 'HTTP_423_ESTOP'
        : nextStatus === 'executed'
          ? 'SELLO_HPKE_WITNESS'
          : 'VAARA_DECISION';
    const receipt = await this.appendReceipt(kind, found.id, 'Edge Browser Runtime');
    if (kind === 'VAARA_DECISION') found.vaaraDecisionDigest = receipt.digest;
    if (kind === 'SELLO_HPKE_WITNESS') found.selloWitnessDigest = receipt.digest;
    return { ok: true as const, status: 200, receipt, cmdEpoch };
  }

  async eraseResource(id: string) {
    const found = this.resources.find((r) => r.id === id);
    if (!found) return { ok: false as const, status: 404 };
    this.sysEpoch += 1;
    found.status = 'erased';
    found.title = `[VCP ERASURE · Digest Only · ${found.id}]`;
    found.epoch = this.sysEpoch;
    found.updatedAt = new Date().toISOString();
    const receipt = await this.appendReceipt('VCP_ERASURE', found.id, 'GDPR Crypto-Shredding Gate');
    return { ok: true as const, status: 200, receipt };
  }

  async pushAppsScriptBatch(rows: Array<[string, string, number]>): Promise<AppsScriptBatchResponse> {
    const writeBackMatrix: Array<[string, string, string, string]> = [];
    let escalatedCount = 0;
    for (const [title, app, amount] of rows) {
      const created = await this.createOrder(title, app, amount, 'Google Apps Script');
      if (created.status === 'escalated') escalatedCount += 1;
      writeBackMatrix.push([
        created.id,
        created.status.toUpperCase(),
        `E${created.epoch}`,
        this.receipts[0]?.digest ?? 'sealed',
      ]);
    }
    const batchReceipt = await this.appendReceipt('SCITT_RFC9942', 'gas-factory-orders', 'Apps Script Connector');
    return {
      accepted: true,
      epoch: this.sysEpoch,
      processedCount: writeBackMatrix.length,
      escalatedCount,
      sheetIoCallsUsed: 2,
      cacheTtlSeconds: 21600,
      writeBackMatrix,
      receiptDigest: batchReceipt.digest,
      payloadBytes: JSON.stringify(writeBackMatrix).length,
    };
  }
}

export const browserM2m = new BrowserM2mEngine();
