import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  ALL_WEBMCP_TOOLS,
  LIFECYCLE_PHASES,
  type AppsScriptBatchResponse,
  type LifecyclePhase,
  type M2mReceipt,
  type M2mResource,
  type WebMcpToolDefinition,
} from '../lib/m2mShared';
import { PQC_PROFILES, type VerticalPackId } from '../data/unifiedData';
import {
  canTierAuthorizeOrder,
  OPERATOR_TIERS,
  type CapsuleInstance,
  type DraftingGridTheme,
  type OperatorTierId,
} from '../lib/spatialFactory';
import {
  SeqlockOscilloscopeCanvas,
  SovereignPerimeterCanvas,
  type TelemetryVisualMode,
} from './CapsuleCanvases';

export interface LiveFactoryState {
  activePhase: LifecyclePhase;
  systemEpoch: number;
  resources: M2mResource[];
  receipts: M2mReceipt[];
  grantedTools: WebMcpToolDefinition[];
  etag: string | null;
  lastGetStatus: string;
  lastWebMcpFeedback: string;
  lastEstopFeedback: string;
  lastAppsScriptResult: AppsScriptBatchResponse | null;
  loading: boolean;
}

export interface LiveFactoryActions {
  onPhaseChange: (phase: LifecyclePhase) => Promise<void>;
  onInvokeWebMcpTool: (toolName: string, args?: Record<string, unknown>) => Promise<void>;
  onCreateOrder: (title: string, app: string, amountUsd: number) => Promise<void>;
  onConditionalGet: () => Promise<void>;
  onPatchResource: (id: string, action: 'verify' | 'approve' | 'halt', staleEpoch?: boolean) => Promise<void>;
  onEraseResource: (id: string) => Promise<void>;
  onPushAppsScriptBatch: (rows: Array<[string, string, number]>) => Promise<void>;
  onOpenGovernanceDrawer: () => void;
}

interface CapsuleModuleBodyProps {
  capsule: CapsuleInstance;
  themeSpec: DraftingGridTheme;
  tier: OperatorTierId;
  pack: VerticalPackId;
  mode: 'studio' | 'watch';
  factory: LiveFactoryState;
  actions: LiveFactoryActions;
}

export const CapsuleModuleBody: React.FC<CapsuleModuleBodyProps> = ({
  capsule,
  themeSpec,
  tier,
  pack,
  mode,
  factory,
  actions,
}) => {
  // Local interactive states for specific modules
  const [newOrderTitle, setNewOrderTitle] = useState('');
  const [newOrderAmount, setNewOrderAmount] = useState('12500');
  const [ledgerView, setLedgerView] = useState<'resources' | 'receipts'>('resources');
  const [partnerTab, setPartnerTab] = useState<'workspace' | 'openai' | 'anthropic'>('workspace');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [tierNotice, setTierNotice] = useState<string | null>(null);
  const [visualMode, setVisualMode] = useState<TelemetryVisualMode>('lttb');
  const [selectedPqcId, setSelectedPqcId] = useState<'ml-dsa-65' | 'slh-dsa-128s' | 'slh-dsa-256s'>('ml-dsa-65');
  const [leaseRunning, setLeaseRunning] = useState(false);
  const [leaseSeconds, setLeaseSeconds] = useState(mode === 'studio' ? 7200 : 14400);

  useEffect(() => {
    setLeaseSeconds(mode === 'studio' ? 7200 : 14400);
    setLeaseRunning(false);
  }, [mode]);

  useEffect(() => {
    setTierNotice(null);
  }, [tier]);

  useEffect(() => {
    if (!leaseRunning || capsule.minimized) return undefined;
    const id = window.setInterval(() => {
      setLeaseSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [leaseRunning, capsule.minimized]);

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // 1. ZONE 1: HTTP 423 EPOCH-FENCED E-STOP & WATCH ESCALATION
  if (capsule.kind === 'zone1-estop') {
    const actionable = factory.resources.filter(
      (r) => r.status === 'escalated' || r.status === 'queued' || r.status === 'verified'
    );
    const target = actionable[0] ?? factory.resources[0];
    const activeTierSpec = OPERATOR_TIERS[tier];

    const handleTierGatedAction = (
      id: string,
      amountUsd: number,
      action: 'approve' | 'halt'
    ) => {
      const check = canTierAuthorizeOrder(tier, amountUsd, action);
      if (!check.allowed) {
        setTierNotice(`BLOCKED (${activeTierSpec.shortLabel}): ${check.reason}`);
        return;
      }
      setTierNotice(null);
      void actions.onPatchResource(id, action, false);
    };

    if (capsule.slot === 'B') {
      const escalatedCount = factory.resources.filter((r) => r.status === 'escalated').length;
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{escalatedCount > 0 ? `${escalatedCount} Escalation(s) Awaiting Watch` : 'Perimeter Nominal · Zero Pending Halts'}</span>
            </div>
            <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
              EU AI Act Art. 14(4)(d) override locked to monotonic epoch E_sys {factory.systemEpoch}. Active seat: {activeTierSpec.title}.
            </p>
          </div>
          <div className={`grid grid-cols-2 gap-2 border-t ${themeSpec.borderClass} pt-3 font-mono tabular-nums`}>
            <div>
              <div className={themeSpec.textMutedClass}>System Epoch</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>{factory.systemEpoch}</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>Seat Authority</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>{activeTierSpec.shortLabel}</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className={`font-mono tabular-nums ${themeSpec.textMutedClass}`}>
            E_sys <span className={`font-semibold ${themeSpec.textPrimaryClass}`}>{factory.systemEpoch}</span> · {activeTierSpec.shortLabel}
          </div>
          {target && (
            <button
              type="button"
              onClick={() => actions.onPatchResource(target.id, 'halt', true)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-rose-400/40 bg-rose-500/15 px-2.5 text-[11px] font-medium text-rose-200 hover:bg-rose-500/25 whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              Test Stale 423
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          {actionable.slice(0, 2).map((item) => {
            const approveCheck = canTierAuthorizeOrder(tier, item.amountUsd, 'approve');
            const haltCheck = canTierAuthorizeOrder(tier, item.amountUsd, 'halt');
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 py-2`}
              >
                <div className="min-w-0">
                  <div className={`truncate font-medium ${themeSpec.textPrimaryClass}`}>{item.title}</div>
                  <div className={`truncate font-mono text-[10px] tabular-nums ${themeSpec.textMutedClass}`}>
                    {item.id} · ${item.amountUsd.toLocaleString()} · conf {item.confidencePct}% · {item.source}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Approve ${item.id}`}
                    title={approveCheck.allowed ? `Approve ${item.id}` : approveCheck.reason}
                    onClick={() => handleTierGatedAction(item.id, item.amountUsd, 'approve')}
                    className={`h-7 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap ${
                      approveCheck.allowed
                        ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                        : 'border border-amber-400/35 bg-amber-500/10 text-amber-200/80 hover:bg-amber-500/20'
                    }`}
                  >
                    {approveCheck.allowed ? 'Approve' : 'Tier 3'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Halt ${item.id}`}
                    title={haltCheck.allowed ? `Halt ${item.id}` : haltCheck.reason}
                    onClick={() => handleTierGatedAction(item.id, item.amountUsd, 'halt')}
                    className={`h-7 rounded-md border px-2 text-[11px] font-medium whitespace-nowrap ${
                      haltCheck.allowed
                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                        : 'border-white/15 bg-black/30 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    Halt
                  </button>
                </div>
              </div>
            );
          })}
          {actionable.length === 0 && (
            <div className={`rounded-lg border ${themeSpec.borderClass} bg-black/20 p-3 text-center ${themeSpec.textMutedClass}`}>
              All queued and escalated orders resolved.
            </div>
          )}
        </div>

        <div
          data-testid="estop-feedback"
          className={`rounded-lg border ${themeSpec.borderClass} bg-black/35 px-2.5 py-2 font-mono text-[11px] leading-snug ${
            tierNotice ? 'text-amber-200' : 'text-emerald-200'
          }`}
        >
          {tierNotice ?? factory.lastEstopFeedback}
        </div>
      </div>
    );
  }

  // 2. ZONE 1: JIT LEAST-PRIVILEGE WEBMCP PHASE GATE
  if (capsule.kind === 'zone1-webmcp') {
    const grantedNames = new Set(factory.grantedTools.map((t) => t.name));
    const withheldTools = ALL_WEBMCP_TOOLS.filter((t) => !grantedNames.has(t.name));
    const sampleWithheld = withheldTools[0];
    const primaryResourceId = factory.resources[0]?.id ?? 'ORD-9001';

    if (capsule.slot === 'B') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className={`font-medium ${themeSpec.textPrimaryClass}`}>
              navigator.modelContext Synchronized
            </div>
            <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
              Active phase exposes {factory.grantedTools.length} of {ALL_WEBMCP_TOOLS.length} WebMCP tools. {withheldTools.length} out-of-phase tools are hidden from agents and rejected server-side with HTTP 403.
            </p>
          </div>
          <div className={`border-t ${themeSpec.borderClass} pt-2.5 font-mono text-[11px] ${themeSpec.textMutedClass}`}>
            Scopes: {factory.grantedTools.map((t) => t.biscuitScope).join(' · ')}
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between gap-2">
        {/* 6-Stage Lifecycle Selector */}
        <div className="grid grid-cols-3 gap-1" role="group" aria-label="WebMCP lifecycle phase">
          {LIFECYCLE_PHASES.map((phase) => {
            const active = phase.id === factory.activePhase;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => actions.onPhaseChange(phase.id)}
                className={`h-7 rounded-md px-1.5 text-[11px] font-medium transition-colors truncate ${
                  active
                    ? 'bg-emerald-400 text-slate-950 font-semibold'
                    : `border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:text-white`
                }`}
              >
                {phase.step} {phase.id}
              </button>
            );
          })}
        </div>

        {/* Granted JIT Tools */}
        <div className="space-y-1">
          <div className={`flex items-center justify-between text-[11px] ${themeSpec.textMutedClass}`}>
            <span>Granted now ({factory.grantedTools.length}/{ALL_WEBMCP_TOOLS.length})</span>
            {sampleWithheld && (
              <button
                type="button"
                onClick={() =>
                  actions.onInvokeWebMcpTool(sampleWithheld.name, { resourceId: primaryResourceId })
                }
                className="font-mono text-rose-300 hover:underline whitespace-nowrap"
              >
                Test 403 ({sampleWithheld.name.replace('veklom_', '')})
              </button>
            )}
          </div>
          {factory.grantedTools.map((tool) => (
            <div
              key={tool.name}
              className={`flex items-center justify-between gap-2 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 py-1.5`}
            >
              <div className="min-w-0">
                <div className={`truncate font-mono text-[11px] ${themeSpec.textPrimaryClass}`}>
                  {tool.name}
                </div>
                <div className={`truncate text-[10px] ${themeSpec.textMutedClass}`}>
                  {tool.biscuitScope}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  actions.onInvokeWebMcpTool(tool.name, {
                    resourceId: primaryResourceId,
                    title: 'JIT Auto-Scoped Order',
                    app: 'ERP Settlement',
                    amountUsd: 16400,
                    decision: 'approve',
                    shiftRegion: 'EMEA',
                  })
                }
                className="h-6 rounded bg-white/15 px-2 font-mono text-[11px] text-white hover:bg-white/25 whitespace-nowrap shrink-0"
              >
                Invoke
              </button>
            </div>
          ))}
        </div>

        <div
          data-testid="webmcp-feedback"
          className={`truncate rounded-lg border ${themeSpec.borderClass} bg-black/35 px-2.5 py-1.5 font-mono text-[11px] text-sky-200`}
          title={factory.lastWebMcpFeedback}
        >
          {factory.lastWebMcpFeedback}
        </div>
      </div>
    );
  }

  // 3. PARTNER COMPANION BRIDGE (Sits ON TOP OF / BESIDE Google Workspace, OpenAI & Anthropic)
  if (capsule.kind === 'cap-apps-script') {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://veklom.app';
    const primaryResourceId = factory.resources[0]?.id ?? 'ORD-9001';
    const activeTool = factory.grantedTools[0]?.name ?? 'veklom_list_resources';

    const partnerSpecs = {
      workspace: {
        label: 'Google Workspace',
        partnerOwns: 'Google runs Sheets & Apps Script',
        veklomVoid: '100k/s Seqlock, HTTP 423 E-Stop & 2-I/O bulk matrix',
        endpoint: `${origin}/api/apps-script/webhook`,
        actionLabel: 'Simulate Existing Apps Script Trigger (2 I/O)',
      },
      openai: {
        label: 'OpenAI',
        partnerOwns: 'OpenAI owns frontier reasoning & synthesis',
        veklomVoid: 'JIT 403 phase gating, HTTP 423 finality & Art. 14 oversight',
        endpoint: `${origin}/api/webmcp/tools`,
        actionLabel: `Simulate OpenAI Agent Call (${activeTool.replace('veklom_', '')})`,
      },
      anthropic: {
        label: 'Anthropic',
        partnerOwns: 'Anthropic owns Claude & MCP clients',
        veklomVoid: 'Sello 467 B / SCITT notary, 0x51 permits & 4–6 hr relays',
        endpoint: `${origin}/api/webmcp/invoke`,
        actionLabel: `Simulate Claude MCP Call (${activeTool.replace('veklom_', '')})`,
      },
    } as const;

    const currentPartner = partnerSpecs[partnerTab];

    const handleCopyEndpoint = async () => {
      try {
        await navigator.clipboard.writeText(currentPartner.endpoint);
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 1600);
      } catch {
        setCopiedUrl(false);
      }
    };

    const handlePartnerSimulate = () => {
      if (partnerTab === 'workspace') {
        void actions.onPushAppsScriptBatch([
          ['Vendor Wire Batch #409', 'Google Sheets', 14500],
          ['Unbounded GPU Burst PO', 'Google Sheets', 68000],
        ]);
        return;
      }
      void actions.onInvokeWebMcpTool(activeTool, {
        resourceId: primaryResourceId,
        title: partnerTab === 'openai' ? 'OpenAI Agent Escalation' : 'Claude MCP Permit Request',
        app: partnerTab === 'openai' ? 'OpenAI Companion' : 'Anthropic MCP',
        amountUsd: partnerTab === 'openai' ? 18200 : 21400,
        decision: 'approve',
        shiftRegion: 'EMEA',
      });
    };

    if (capsule.slot === 'B') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className={`font-medium ${themeSpec.textPrimaryClass}`}>
              Non-Competitive Partner Overlay
            </div>
            <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
              Veklom never rebuilds Apps Script, OpenAI reasoning, or Claude MCP. It sits beside them to fill only the deterministic, zero-copy, and Art. 14 void they cannot reach.
            </p>
          </div>
          <div className={`grid grid-cols-3 gap-2 border-t ${themeSpec.borderClass} pt-3 font-mono tabular-nums text-[11px]`}>
            <div>
              <div className={themeSpec.textMutedClass}>Google</div>
              <div className="font-semibold text-emerald-300">2 Sheet I/O</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>OpenAI</div>
              <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>JIT 403</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>Anthropic</div>
              <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>SCITT 467 B</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between gap-2">
        {/* Partner Selector Tabs */}
        <div
          role="tablist"
          aria-label="Partner companion ecosystems"
          className="grid grid-cols-3 gap-1"
        >
          {(
            [
              { id: 'workspace', label: 'Google' },
              { id: 'openai', label: 'OpenAI' },
              { id: 'anthropic', label: 'Anthropic' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={partnerTab === item.id}
              onClick={() => {
                setPartnerTab(item.id);
                setCopiedUrl(false);
              }}
              className={`h-7 rounded-md px-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                partnerTab === item.id
                  ? 'bg-white text-slate-950 font-semibold'
                  : `border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:text-white`
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Clear Boundary: What Partner Owns -> What Veklom Fills */}
        <div className={`rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 py-2 space-y-1`}>
          <div className={`text-[11px] ${themeSpec.textPrimaryClass}`}>
            {currentPartner.partnerOwns}
          </div>
          <div className={`text-[11px] leading-snug ${themeSpec.textMutedClass}`}>
            Veklom void fill: {currentPartner.veklomVoid}
          </div>
        </div>

        {/* Copyable Companion Endpoint URL */}
        <div className={`flex items-center justify-between gap-1.5 rounded-lg border ${themeSpec.borderClass} bg-black/35 px-2.5 py-1.5`}>
          <span
            data-testid="partner-endpoint-url"
            className="truncate font-mono text-[10px] text-emerald-200"
            title={currentPartner.endpoint}
          >
            {currentPartner.endpoint}
          </span>
          <button
            type="button"
            onClick={handleCopyEndpoint}
            aria-label={`Copy ${currentPartner.label} companion URL`}
            className="inline-flex h-6 items-center gap-1 rounded bg-white/12 px-2 font-mono text-[10px] text-white hover:bg-white/20 whitespace-nowrap shrink-0"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Live Companion Trigger */}
        <button
          type="button"
          onClick={handlePartnerSimulate}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 text-[11px] font-semibold text-slate-950 hover:bg-emerald-300 transition-colors truncate"
        >
          {currentPartner.actionLabel}
        </button>

        {/* Live Response Feedback */}
        {partnerTab === 'workspace' ? (
          factory.lastAppsScriptResult ? (
            <div
              data-testid="apps-script-writeback"
              className={`rounded-lg border ${themeSpec.borderClass} bg-black/35 px-2.5 py-1.5 font-mono text-[10px] leading-snug text-emerald-200`}
            >
              <div className="flex items-center justify-between text-slate-300">
                <span>setValues(D2:G{1 + factory.lastAppsScriptResult.writeBackMatrix.length})</span>
                <span>{factory.lastAppsScriptResult.sheetIoCallsUsed} I/O · {factory.lastAppsScriptResult.escalatedCount} esc</span>
              </div>
              <div className="truncate">
                {factory.lastAppsScriptResult.writeBackMatrix[0]?.join(' · ')}
              </div>
            </div>
          ) : (
            <div className={`rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 py-1.5 font-mono text-[10px] ${themeSpec.textMutedClass}`}>
              Point your existing Google Apps Script here — zero IDE needed inside Veklom.
            </div>
          )
        ) : (
          <div
            data-testid="partner-mcp-feedback"
            className={`truncate rounded-lg border ${themeSpec.borderClass} bg-black/35 px-2.5 py-1.5 font-mono text-[10px] text-sky-200`}
            title={factory.lastWebMcpFeedback}
          >
            {factory.lastWebMcpFeedback}
          </div>
        )}
      </div>
    );
  }

  // 4. FULL-MATURITY REST / GET & SCITT/VAARA/SELLO LEDGER
  if (capsule.kind === 'cap-ledger') {
    if (capsule.slot === 'B') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className={`font-medium ${themeSpec.textPrimaryClass}`}>
              SCITT RFC 9942 & Vaara Contiguity Sealed
            </div>
            <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
              {factory.resources.length} active ledger resources and {factory.receipts.length} contiguous SHA-256 receipts verified via RFC 8785 canonical digests.
            </p>
          </div>
          <div className={`grid grid-cols-3 gap-2 border-t ${themeSpec.borderClass} pt-3 font-mono tabular-nums`}>
            <div>
              <div className={themeSpec.textMutedClass}>Resources</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>{factory.resources.length}</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>Receipts</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>{factory.receipts.length}</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>Sello Wire</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>467 B</div>
            </div>
          </div>
        </div>
      );
    }

    const handleSubmitOrder = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newOrderTitle.trim()) return;
      await actions.onCreateOrder(
        newOrderTitle.trim(),
        pack === 'payments' ? 'ISO 20022 Rail' : pack === 'ai-fleet' ? 'Cohere 2-GPU' : 'SRE Pipeline',
        Number(newOrderAmount) || 5000
      );
      setNewOrderTitle('');
    };

    return (
      <div className="flex h-full flex-col gap-2.5">
        {/* Controls row: Conditional GET 304 + Resources/Receipts toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-md bg-black/30 p-0.5">
            <button
              type="button"
              onClick={() => setLedgerView('resources')}
              className={`rounded px-2 py-1 text-[11px] font-medium ${
                ledgerView === 'resources' ? 'bg-white text-slate-950' : themeSpec.textMutedClass
              }`}
            >
              Resources ({factory.resources.length})
            </button>
            <button
              type="button"
              onClick={() => setLedgerView('receipts')}
              className={`rounded px-2 py-1 text-[11px] font-medium ${
                ledgerView === 'receipts' ? 'bg-white text-slate-950' : themeSpec.textMutedClass
              }`}
            >
              Receipts ({factory.receipts.length})
            </button>
          </div>

          <button
            type="button"
            onClick={actions.onConditionalGet}
            className={`inline-flex h-7 items-center gap-1 rounded-md border ${themeSpec.borderClass} bg-black/25 px-2.5 font-mono text-[11px] ${themeSpec.textPrimaryClass} hover:bg-white/10 whitespace-nowrap`}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            GET 304
          </button>
        </div>

        {/* Inline POST Order Creator */}
        <form onSubmit={handleSubmitOrder} className="flex items-center gap-1.5">
          <input
            type="text"
            value={newOrderTitle}
            onChange={(e) => setNewOrderTitle(e.target.value)}
            placeholder="New operational order title..."
            aria-label="New operational order title"
            className={`h-7 flex-1 min-w-0 rounded border ${themeSpec.borderClass} bg-black/30 px-2.5 text-[11px] ${themeSpec.textPrimaryClass} placeholder:text-slate-400`}
          />
          <input
            type="number"
            value={newOrderAmount}
            onChange={(e) => setNewOrderAmount(e.target.value)}
            aria-label="Order amount USD"
            className={`h-7 w-20 rounded border ${themeSpec.borderClass} bg-black/30 px-2 font-mono text-[11px] tabular-nums ${themeSpec.textPrimaryClass}`}
          />
          <button
            type="submit"
            className="h-7 rounded bg-emerald-400 px-2.5 text-[11px] font-semibold text-slate-950 hover:bg-emerald-300 whitespace-nowrap shrink-0"
          >
            POST
          </button>
        </form>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
          {ledgerView === 'resources' ? (
            factory.resources.slice(0, 5).map((res) => (
              <div
                key={res.id}
                className={`flex items-center justify-between gap-2 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 py-1.5`}
              >
                <div className="min-w-0">
                  <div className={`truncate font-medium ${themeSpec.textPrimaryClass}`}>{res.title}</div>
                  <div className={`font-mono text-[10px] tabular-nums ${themeSpec.textMutedClass}`}>
                    {res.id} · {res.source} · ${res.amountUsd.toLocaleString()} · {res.status}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {res.status === 'queued' && (
                    <button
                      type="button"
                      onClick={() => actions.onPatchResource(res.id, 'verify', false)}
                      className="h-6 rounded bg-sky-400/20 px-2 font-mono text-[10px] text-sky-200 hover:bg-sky-400/30"
                    >
                      Verify
                    </button>
                  )}
                  {res.status !== 'erased' && (
                    <button
                      type="button"
                      aria-label={`Erase ${res.id}`}
                      onClick={() => actions.onEraseResource(res.id)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-white/10 text-slate-400 hover:bg-rose-500/20 hover:text-rose-200"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            factory.receipts.slice(0, 6).map((rcpt) => (
              <div
                key={rcpt.seq}
                className={`flex items-center justify-between gap-2 rounded-lg border ${themeSpec.borderClass} bg-black/25 px-2.5 py-1.5 font-mono text-[10px] tabular-nums`}
              >
                <div className="min-w-0">
                  <div className={`truncate ${themeSpec.textPrimaryClass}`}>
                    #{rcpt.seq} {rcpt.kind} · {rcpt.resourceId}
                  </div>
                  <div className={`truncate ${themeSpec.textMutedClass}`}>
                    {rcpt.digest.slice(0, 24)}…
                  </div>
                </div>
                <span className="text-emerald-300 shrink-0">{rcpt.wireBytes} B</span>
              </div>
            ))
          )}
        </div>

        <div
          data-testid="rest-get-status"
          className={`truncate font-mono text-[10px] ${themeSpec.textMutedClass}`}
        >
          {factory.lastGetStatus}
        </div>
      </div>
    );
  }

  // 5. SOVEREIGN PERIMETER FORCE FIELD (<canvas> with noLoop)
  if (capsule.kind === 'cap-perimeter') {
    if (capsule.slot === 'B') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Containment Sealed · 2cVM Attested</span>
            </div>
            <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
              Landlock LSM, AMD SEV-SNP confidential enclave, and IEEE 2874 perimeter polygon active with 0.00% drift. Canvas loop suspended in Slot B.
            </p>
          </div>
          <div className={`grid grid-cols-2 gap-2 border-t ${themeSpec.borderClass} pt-3 font-mono tabular-nums`}>
            <div>
              <div className={themeSpec.textMutedClass}>2cVM Overhead</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>6.18%</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>Kill Time</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>&lt;0.8 ms</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between gap-2.5">
        <SovereignPerimeterCanvas
          paused={capsule.minimized || capsule.slot !== 'A'}
          accentHex={themeSpec.accentHex}
          pack={pack}
        />
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 font-mono tabular-nums text-[11px]">
          <div>
            <div className={themeSpec.textMutedClass}>8T SRAM CIM</div>
            <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>2.4 ns / 94.4%</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>PQC Hybrid</div>
            <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>ML-KEM + Ed25519</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>2cVM / AES-256</div>
            <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>6.18% total</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>Law 0 Notary</div>
            <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>VeklomAuthorityGate</div>
          </div>
        </div>
      </div>
    );
  }

  // 6. SEQLOCK SAB OSCILLOSCOPE / 3D MANIFOLD / 5-AXIS STABILITY (<canvas> with noLoop)
  if (capsule.kind === 'cap-seqlock') {
    if (capsule.slot === 'B') {
      return (
        <div className="flex h-full flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Zero-Copy Bus Nominal</span>
            </div>
            <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
              64B cache-aligned SharedArrayBuffer running at 100,000 updates/s with zero V8 heap churn. Waveform loop suspended in Slot B.
            </p>
          </div>
          <div className={`grid grid-cols-2 gap-2 border-t ${themeSpec.borderClass} pt-3 font-mono tabular-nums`}>
            <div>
              <div className={themeSpec.textMutedClass}>P99 Latency</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>1.12 ms</div>
            </div>
            <div>
              <div className={themeSpec.textMutedClass}>Receipt</div>
              <div className={`text-sm font-semibold ${themeSpec.textPrimaryClass}`}>RCPT-1410</div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1" role="group" aria-label="Telemetry visual engine">
            {(
              [
                { id: 'lttb', label: 'LTTB' },
                { id: 'manifold', label: '3D Manifold' },
                { id: 'stability', label: '5-Axis' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setVisualMode(m.id)}
                className={`h-6 rounded px-2 font-mono text-[10px] whitespace-nowrap ${
                  visualMode === m.id
                    ? 'bg-white text-slate-950 font-semibold'
                    : `border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:text-white`
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={actions.onOpenGovernanceDrawer}
            className="font-mono text-[10px] text-emerald-300 hover:underline whitespace-nowrap shrink-0"
          >
            RCPT-1410
          </button>
        </div>

        <SeqlockOscilloscopeCanvas
          paused={capsule.minimized || capsule.slot !== 'A'}
          accentHex={themeSpec.accentHex}
          pack={pack}
          visualMode={visualMode}
        />

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono tabular-nums text-[11px]">
          <div>
            <div className={themeSpec.textMutedClass}>Ingest Rate</div>
            <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>100,000 /s</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>P99 / V8 GC</div>
            <div className={`font-semibold ${themeSpec.textPrimaryClass}`}>1.12 ms · 0 MB</div>
          </div>
        </div>
      </div>
    );
  }

  // 7. DUAL-LEASE SHIFT TIMER & PQC RCU AGILITY
  const activePqc = PQC_PROFILES.find((p) => p.id === selectedPqcId) ?? PQC_PROFILES[0];

  if (capsule.slot === 'B') {
    return (
      <div className="flex h-full flex-col justify-between gap-3">
        <div className="flex items-center gap-2 font-medium text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Follow-the-Sun Relay Handover Ready (EMEA → AMER)</span>
        </div>
        <p className={`leading-relaxed ${themeSpec.textMutedClass}`}>
          120-minute Studio Discovery Leases prevent drift while 4–6 hour Watch Mode relays eliminate 8–10 hr shift burnout. Active PQC table: {activePqc.name}.
        </p>
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Col 1: Dual-Lease Countdown */}
      <div className={`flex flex-col justify-between lg:border-r ${themeSpec.borderClass} lg:pr-4`}>
        <div>
          <div className={themeSpec.textMutedClass}>
            {mode === 'studio' ? 'Studio Discovery Lease (120m Peak)' : 'Watch Mode Shift Relay (4 hr)'}
          </div>
          <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${themeSpec.textPrimaryClass}`}>
            {formatTimer(leaseSeconds)}
          </div>
          <div className={`mt-1 text-[11px] ${themeSpec.textMutedClass}`}>
            {mode === 'studio'
              ? 'Peak yield 2.60/hr · Auto-checkpoint at 120m'
              : 'Follow-the-Sun APAC / EMEA / AMER · 6% review'}
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLeaseRunning((v) => !v)}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-emerald-400 px-2.5 text-[11px] font-semibold text-slate-950 hover:bg-emerald-300"
          >
            {leaseRunning ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
            {leaseRunning ? 'Pause' : 'Start Lease'}
          </button>
          <button
            type="button"
            onClick={() => {
              setLeaseRunning(false);
              setLeaseSeconds(mode === 'studio' ? 7200 : 14400);
            }}
            aria-label="Reset lease timer"
            className={`inline-flex h-7 items-center gap-1 rounded-md border ${themeSpec.borderClass} bg-black/25 px-2 text-[11px] ${themeSpec.textPrimaryClass} hover:bg-white/10`}
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Col 2: Lock-Free RCU PQC VTable Switcher */}
      <div className={`flex flex-col justify-between lg:border-r ${themeSpec.borderClass} lg:pr-4`}>
        <div>
          <div className={`mb-1.5 text-[11px] ${themeSpec.textMutedClass}`}>
            Lock-Free RCU PQC VTable (49,856 B ABI)
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="PQC signature algorithm">
            {PQC_PROFILES.map((prof) => (
              <button
                key={prof.id}
                type="button"
                onClick={() => setSelectedPqcId(prof.id)}
                className={`h-7 rounded-md px-2 font-mono text-[11px] transition-colors whitespace-nowrap ${
                  selectedPqcId === prof.id
                    ? 'bg-white text-slate-950 font-semibold'
                    : `border ${themeSpec.borderClass} bg-black/25 ${themeSpec.textMutedClass} hover:text-white`
                }`}
              >
                {prof.id.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono tabular-nums text-[11px]">
          <div>
            <div className={themeSpec.textMutedClass}>PubKey</div>
            <div className={themeSpec.textPrimaryClass}>{activePqc.publicKeyBytes} B</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>Sig Size</div>
            <div className={themeSpec.textPrimaryClass}>{activePqc.signatureBytes.toLocaleString()} B</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>Latency</div>
            <div className={themeSpec.textPrimaryClass}>{activePqc.latencyRange}</div>
          </div>
        </div>
      </div>

      {/* Col 3: Sovereign Compute & EU AI Act Art. 14 Compliance */}
      <div className="flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className={`text-[11px] ${themeSpec.textMutedClass}`}>
            Connected Sovereign Factory &amp; Art. 14
          </div>
          <button
            type="button"
            onClick={actions.onOpenGovernanceDrawer}
            className="inline-flex h-6 items-center gap-1 rounded bg-white/12 px-2 font-mono text-[10px] text-emerald-200 hover:bg-white/20 whitespace-nowrap shrink-0"
          >
            <Activity className="h-3 w-3" aria-hidden="true" />
            Relay &amp; Proof
          </button>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 font-mono tabular-nums text-[11px]">
          <div>
            <div className={themeSpec.textMutedClass}>Compute</div>
            <div className={themeSpec.textPrimaryClass}>Cohere 2-GPU / RISC-V</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>Audit Standard</div>
            <div className={themeSpec.textPrimaryClass}>SCITT RFC 9942</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>Partner Overlay</div>
            <div className={themeSpec.textPrimaryClass}>Workspace · OpenAI · Claude</div>
          </div>
          <div>
            <div className={themeSpec.textMutedClass}>Art. 14(4)(d)</div>
            <div className={themeSpec.textPrimaryClass}>Zone 1 HTTP 423</div>
          </div>
        </div>
      </div>
    </div>
  );
};
