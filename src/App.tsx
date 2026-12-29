import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VERTICAL_PACKS, type VerticalPackId } from './data/unifiedData';
import {
  LIFECYCLE_PHASES,
  type AppsScriptBatchResponse,
  type LifecyclePhase,
  type WebMcpToolDefinition,
} from './lib/m2mShared';
import { syncBrowserWebMcpContext } from './lib/webmcpBridge';
import { browserM2m, isLocalDevServer } from './lib/staticM2mAdapter';
import {
  VeklomEcosystemHeader,
  VeklomEcosystemSections,
  useVeklomLocale,
} from './kit/VeklomEcosystemKit';
import {
  buildPencilCursorCss,
  canDeleteOrHideCapsule,
  cloneCapsuleInstance,
  computeMagneticBuses,
  computeManualBusEdge,
  createDefaultCapsules,
  DRAFTING_THEMES,
  exportWorkspaceBlueprint,
  INK_COLORS,
  OPERATOR_TIERS,
  parseWorkspaceBlueprint,
  type AnnotationStroke,
  type CapsuleInstance,
  type CapsuleKind,
  type DraftingGridThemeId,
  type InkColorId,
  type OperatorTierId,
} from './lib/spatialFactory';
import { CommandTopBar } from './components/CommandTopBar';
import { SpatialCapsuleCard } from './components/SpatialCapsuleCard';
import {
  CapsuleModuleBody,
  type LiveFactoryActions,
  type LiveFactoryState,
} from './components/CapsuleModules';
import { FloatingCommandDock } from './components/FloatingCommandDock';
import {
  GovernanceRelayDrawer,
  type StudioCompetencyEntry,
} from './components/GovernanceRelayDrawer';

const WORKSPACE_STORAGE_KEY = 'veklom_factory_workspace_v6';

interface ContextMenuState {
  x: number;
  y: number;
  capsuleId: string | null;
}

interface DragState {
  capsuleId: string;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
}

export function App() {
  // Hydrate persisted workspace blueprint (safely enforcing Zone 1 invariants)
  const initialWorkspace = useMemo(() => {
    try {
      const saved = localStorage.getItem(WORKSPACE_STORAGE_KEY);
      if (saved) {
        const parsed = parseWorkspaceBlueprint(saved);
        if (parsed.ok) return parsed.blueprint;
      }
    } catch {
      // Ignore storage errors
    }
    return {
      pack: 'sre' as VerticalPackId,
      theme: 'drafting-green' as DraftingGridThemeId,
      mode: 'watch' as 'studio' | 'watch',
      capsules: createDefaultCapsules(),
      annotations: [] as AnnotationStroke[],
    };
  }, []);

  const [tier, setTier] = useState<OperatorTierId>('tier-3');
  const [locale] = useVeklomLocale();
  const [edgeBenchStatus, setEdgeBenchStatus] = useState<string>('Ready');
  const [pack, setPack] = useState<VerticalPackId>(initialWorkspace.pack);
  const [theme, setTheme] = useState<DraftingGridThemeId>(initialWorkspace.theme);
  const [mode, setMode] = useState<'studio' | 'watch'>(initialWorkspace.mode);
  const [capsules, setCapsules] = useState<CapsuleInstance[]>(initialWorkspace.capsules);
  const [annotations, setAnnotations] = useState<AnnotationStroke[]>(initialWorkspace.annotations);

  const [tool, setTool] = useState<'move' | 'annotate'>('move');
  const [inkColor, setInkColor] = useState<InkColorId>('warm-gold');
  const [governanceOpen, setGovernanceOpen] = useState(false);
  const [wireSourceId, setWireSourceId] = useState<string | null>(null);
  const [manualBusPairs, setManualBusPairs] = useState<Array<[string, string]>>([]);
  const [competencyLog, setCompetencyLog] = useState<StudioCompetencyEntry[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [dragging, setDragging] = useState<DragState | null>(null);
  const [activeStroke, setActiveStroke] = useState<AnnotationStroke | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Live backend M2M / WebMCP / REST / Apps Script state
  const [factory, setFactory] = useState<LiveFactoryState>({
    activePhase: 'discover',
    systemEpoch: 1410,
    resources: [],
    receipts: [],
    grantedTools: [],
    etag: null,
    lastGetStatus: 'Syncing GET /api/v1/resources...',
    lastWebMcpFeedback: 'Phase 01 active — only read/sieve tools exposed to WebMCP.',
    lastEstopFeedback: 'Monotonic epoch fence active. Approve/Halt requires E_cmd > E_sys.',
    lastAppsScriptResult: null,
    loading: true,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const etagRef = useRef<string | null>(null);

  const themeSpec = DRAFTING_THEMES[theme];
  const activeInk = INK_COLORS.find((i) => i.id === inkColor) ?? INK_COLORS[0];

  // Track desktop vs. mobile layout cleanly
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Persist workspace blueprint to localStorage
  useEffect(() => {
    try {
      const serialized = exportWorkspaceBlueprint({
        pack,
        theme,
        mode,
        capsules,
        annotations,
      });
      localStorage.setItem(WORKSPACE_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors
    }
  }, [pack, theme, mode, capsules, annotations]);

  // Close context menu on outside click or Escape
  useEffect(() => {
    if (!contextMenu) return undefined;
    const close = () => setContextMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    window.addEventListener('click', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [contextMenu]);

  // Refresh live backend state from Express REST & WebMCP endpoints (or static browser adapter on Pages)
  const refreshFactory = useCallback(async () => {
    if (!isLocalDevServer()) {
      const snap = browserM2m.getSnapshot();
      etagRef.current = snap.etag;
      setFactory((prev) => ({
        ...prev,
        activePhase: snap.activePhase,
        systemEpoch: snap.systemEpoch,
        resources: snap.resources,
        receipts: snap.receipts,
        grantedTools: snap.grantedTools,
        etag: snap.etag,
        lastGetStatus: `CLOUD EDGE MODE · ETag ${snap.etag}`,
        loading: false,
      }));
      return;
    }
    try {
      const [lcRes, resRes, rcptRes, toolsRes] = await Promise.all([
        fetch('/api/v1/lifecycle'),
        fetch('/api/v1/resources?limit=25'),
        fetch('/api/v1/receipts?limit=25'),
        fetch('/api/webmcp/tools'),
      ]);

      const [lcData, resData, rcptData, toolsData] = await Promise.all([
        lcRes.json(),
        resRes.json(),
        rcptRes.json(),
        toolsRes.json(),
      ]);

      const etag = resRes.headers.get('ETag') ?? resRes.headers.get('etag');
      if (etag) etagRef.current = etag;

      const nextPhase = (lcData.activePhase ?? 'discover') as LifecyclePhase;
      const nextTools = (toolsData.tools ?? []) as WebMcpToolDefinition[];
      const liveEpoch = Number(lcData.epoch ?? lcData.systemEpoch);

      setFactory((prev) => ({
        ...prev,
        activePhase: nextPhase,
        systemEpoch: Number.isFinite(liveEpoch) ? liveEpoch : prev.systemEpoch,
        resources: Array.isArray(resData.items) ? resData.items : prev.resources,
        receipts: Array.isArray(rcptData.items) ? rcptData.items : prev.receipts,
        grantedTools: nextTools,
        etag: etag ?? prev.etag,
        lastGetStatus: `HTTP ${resRes.status} GET /api/v1/resources · ETag ${etag ?? 'n/a'}`,
        loading: false,
      }));
    } catch {
      const snap = browserM2m.getSnapshot();
      setFactory((prev) => ({
        ...prev,
        activePhase: snap.activePhase,
        systemEpoch: snap.systemEpoch,
        resources: snap.resources,
        receipts: snap.receipts,
        grantedTools: snap.grantedTools,
        etag: snap.etag,
        lastGetStatus: 'Browser Deterministic Mode (local Express offline)',
        loading: false,
      }));
    }
  }, []);

  useEffect(() => {
    void refreshFactory();
  }, [refreshFactory]);

  // Synchronize W3C navigator.modelContext / window.__VEKLOM_WEBMCP__ on every phase/tool change
  useEffect(() => {
    syncBrowserWebMcpContext(factory.activePhase, factory.grantedTools, () => {
      void refreshFactory();
    });
  }, [factory.activePhase, factory.grantedTools, refreshFactory]);

  // Pointer drag loop for spatial capsules
  useEffect(() => {
    if (!dragging) return undefined;

    const onPointerMove = (e: PointerEvent) => {
      const dx = e.clientX - dragging.startClientX;
      const dy = e.clientY - dragging.startClientY;
      setCapsules((prev) =>
        prev.map((c) => {
          if (c.id !== dragging.capsuleId) return c;
          const maxX = Math.max(20, 1420 - c.width);
          const nextX = Math.max(12, Math.min(maxX, Math.round(dragging.originX + dx)));
          const nextY = Math.max(12, Math.min(1480, Math.round(dragging.originY + dy)));
          return { ...c, x: nextX, y: nextY };
        })
      );
    };

    const onPointerUp = () => setDragging(null);

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [dragging]);

  // Live API Action Handlers
  const liveActions: LiveFactoryActions = useMemo(
    () => ({
      onPhaseChange: async (phase: LifecyclePhase) => {
        if (!isLocalDevServer()) {
          const data = browserM2m.setPhase(phase);
          setFactory((prev) => ({
            ...prev,
            lastWebMcpFeedback: `Phase → ${phase}: ${data.grantedTools.length} JIT tool(s) granted.`,
          }));
          await refreshFactory();
          return;
        }
        const res = await fetch('/api/v1/lifecycle/phase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phase }),
        });
        const data = await res.json();
        setFactory((prev) => ({
          ...prev,
          lastWebMcpFeedback: `Phase → ${phase}: ${(data.grantedTools ?? []).length} JIT tool(s) granted.`,
        }));
        await refreshFactory();
      },

      onInvokeWebMcpTool: async (toolName: string, args: Record<string, unknown> = {}) => {
        if (!isLocalDevServer()) {
          const data = await browserM2m.invokeTool(toolName, args);
          setFactory((prev) => ({
            ...prev,
            lastWebMcpFeedback: data.ok
              ? `HTTP ${data.status} ${toolName} OK · ${data.summary ?? 'Executed'}`
              : `HTTP ${data.status} BLOCKED: ${data.error ?? 'Out-of-phase tool rejected'}`,
          }));
          await refreshFactory();
          return;
        }
        const res = await fetch('/api/webmcp/invoke', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: toolName, arguments: args }),
        });
        const data = await res.json();
        if (!res.ok) {
          setFactory((prev) => ({
            ...prev,
            lastWebMcpFeedback: `HTTP ${res.status} BLOCKED: ${data.error ?? 'Out-of-phase tool rejected'}`,
          }));
          return;
        }
        setFactory((prev) => ({
          ...prev,
          lastWebMcpFeedback: `HTTP ${res.status} ${toolName} OK · ${data.summary ?? 'Executed'}`,
        }));
        await refreshFactory();
      },

      onCreateOrder: async (title: string, app: string, amountUsd: number) => {
        if (!isLocalDevServer()) {
          const created = await browserM2m.createOrder(title, app, amountUsd);
          setFactory((prev) => ({
            ...prev,
            lastGetStatus: `HTTP 201 POST /api/v1/resources → ${created.id}`,
          }));
          await refreshFactory();
          return;
        }
        const res = await fetch('/api/v1/resources', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': `cmd-${Date.now()}`,
          },
          body: JSON.stringify({ title, app, amountUsd, source: 'Local AI Manager' }),
        });
        const data = await res.json();
        setFactory((prev) => ({
          ...prev,
          lastGetStatus: `HTTP ${res.status} POST /api/v1/resources → ${data.resource?.id ?? 'created'}`,
        }));
        await refreshFactory();
      },

      onConditionalGet: async () => {
        if (!isLocalDevServer()) {
          const snap = browserM2m.getSnapshot();
          if (etagRef.current === snap.etag) {
            setFactory((prev) => ({
              ...prev,
              lastGetStatus: `HTTP 304 Not Modified · Zero payload bytes · ETag ${snap.etag}`,
            }));
            return;
          }
          etagRef.current = snap.etag;
          setFactory((prev) => ({
            ...prev,
            resources: snap.resources,
            etag: snap.etag,
            lastGetStatus: `HTTP 200 GET /api/v1/resources · ETag ${snap.etag} (click again for 304)`,
          }));
          return;
        }
        const headers: Record<string, string> = {};
        if (etagRef.current) headers['If-None-Match'] = etagRef.current;
        const res = await fetch('/api/v1/resources?limit=25', { headers });
        const nextEtag = res.headers.get('ETag') ?? etagRef.current;
        if (nextEtag) etagRef.current = nextEtag;

        if (res.status === 304) {
          setFactory((prev) => ({
            ...prev,
            lastGetStatus: `HTTP 304 Not Modified · Zero payload bytes · ETag ${nextEtag ?? ''}`,
          }));
          return;
        }
        const data = await res.json();
        setFactory((prev) => ({
          ...prev,
          resources: Array.isArray(data.items) ? data.items : prev.resources,
          etag: nextEtag ?? prev.etag,
          lastGetStatus: `HTTP ${res.status} GET /api/v1/resources · ETag ${nextEtag ?? 'n/a'} (click again for 304)`,
        }));
      },

      onPatchResource: async (
        id: string,
        action: 'verify' | 'approve' | 'halt',
        staleEpoch = false
      ) => {
        if (!isLocalDevServer()) {
          const res = await browserM2m.patchResource(id, action, staleEpoch);
          if (!res.ok) {
            setFactory((prev) => ({
              ...prev,
              lastEstopFeedback: `HTTP ${res.status} LOCKED: ${res.error}`,
            }));
            await refreshFactory();
            return;
          }
          setFactory((prev) => ({
            ...prev,
            lastEstopFeedback: `HTTP 200 ${action.toUpperCase()} ${id} at E_cmd ${res.cmdEpoch} · Receipt #${res.receipt.seq}`,
          }));
          if (mode === 'studio') {
            setCompetencyLog((prev) => [
              {
                id: `comp-${Date.now().toString(36)}`,
                timestamp: new Date().toISOString(),
                tier,
                action,
                epoch: res.cmdEpoch,
                resourceId: id,
              },
              ...prev,
            ]);
          }
          await refreshFactory();
          return;
        }
        const cmdEpoch = staleEpoch ? factory.systemEpoch - 1 : factory.systemEpoch + 1;
        const res = await fetch(`/api/v1/resources/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, cmdEpoch }),
        });
        const data = await res.json();
        if (res.status === 423) {
          setFactory((prev) => ({
            ...prev,
            lastEstopFeedback: `HTTP 423 LOCKED: ${data.error ?? `Stale E_cmd ${cmdEpoch} <= E_sys ${factory.systemEpoch}`}`,
          }));
          await refreshFactory();
          return;
        }
        setFactory((prev) => ({
          ...prev,
          lastEstopFeedback: `HTTP ${res.status} ${action.toUpperCase()} ${id} at E_cmd ${cmdEpoch} · Receipt #${data.receipt?.seq ?? ''}`,
        }));
        if (mode === 'studio') {
          setCompetencyLog((prev) => [
            {
              id: `comp-${Date.now().toString(36)}`,
              timestamp: new Date().toISOString(),
              tier,
              action,
              epoch: cmdEpoch,
              resourceId: id,
            },
            ...prev,
          ]);
        }
        await refreshFactory();
      },

      onEraseResource: async (id: string) => {
        if (!isLocalDevServer()) {
          const res = await browserM2m.eraseResource(id);
          setFactory((prev) => ({
            ...prev,
            lastGetStatus: `HTTP 200 VCP ERASURE ${id} · ${res.ok ? res.receipt.digest.slice(0, 14) : 'shredded'}`,
          }));
          await refreshFactory();
          return;
        }
        const res = await fetch(`/api/v1/resources/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        setFactory((prev) => ({
          ...prev,
          lastGetStatus: `HTTP ${res.status} VCP ERASURE ${id} · ${data.receipt?.digest?.slice(0, 14) ?? 'shredded'}`,
        }));
        await refreshFactory();
      },

      onPushAppsScriptBatch: async (rows: Array<[string, string, number]>) => {
        if (!isLocalDevServer()) {
          const data = await browserM2m.pushAppsScriptBatch(rows);
          setFactory((prev) => ({
            ...prev,
            lastAppsScriptResult: data,
            lastGetStatus: `HTTP 200 Google Companion Webhook · ${data.processedCount} rows · ${data.sheetIoCallsUsed} Sheet I/O`,
          }));
          await refreshFactory();
          return;
        }
        const res = await fetch('/api/apps-script/webhook', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': `sheet-${Date.now()}`,
          },
          body: JSON.stringify({
            spreadsheetId: '1VEKLOM_SHEET_CMD',
            sheetName: 'FactoryOrders',
            rows,
          }),
        });
        const data = (await res.json()) as AppsScriptBatchResponse;
        setFactory((prev) => ({
          ...prev,
          lastAppsScriptResult: data,
          lastGetStatus: `HTTP ${res.status} Google Companion Webhook · ${data.processedCount} rows · ${data.sheetIoCallsUsed} Sheet I/O`,
        }));
        await refreshFactory();
      },

      onOpenGovernanceDrawer: () => setGovernanceOpen(true),
    }),
    [factory.systemEpoch, mode, tier, refreshFactory]
  );

  // Capsule Spatial Manipulations
  const handleStartDrag = useCallback(
    (capsuleId: string, clientX: number, clientY: number) => {
      const target = capsules.find((c) => c.id === capsuleId);
      if (!target) return;
      setDragging({
        capsuleId,
        startClientX: clientX,
        startClientY: clientY,
        originX: target.x,
        originY: target.y,
      });
    },
    [capsules]
  );

  const handleFlipSlot = useCallback((capsuleId: string) => {
    setCapsules((prev) =>
      prev.map((c) => (c.id === capsuleId ? { ...c, slot: c.slot === 'A' ? 'B' : 'A' } : c))
    );
  }, []);

  const handleToggleMinimize = useCallback((capsuleId: string) => {
    setCapsules((prev) =>
      prev.map((c) => (c.id === capsuleId ? { ...c, minimized: !c.minimized } : c))
    );
  }, []);

  const handleClone = useCallback((capsuleId: string) => {
    setCapsules((prev) => {
      const cloned = cloneCapsuleInstance(prev, capsuleId, 1420);
      return cloned ? [...prev, cloned] : prev;
    });
  }, []);

  const handleHide = useCallback((capsuleId: string) => {
    setCapsules((prev) =>
      prev.map((c) => {
        if (c.id !== capsuleId) return c;
        if (!canDeleteOrHideCapsule(c)) return c;
        return { ...c, hidden: true };
      })
    );
  }, []);

  const handleRestoreOrClone = useCallback((kind: CapsuleKind) => {
    setCapsules((prev) => {
      const hiddenExisting = prev.find((c) => c.kind === kind && c.hidden);
      if (hiddenExisting) {
        return prev.map((c) => (c.id === hiddenExisting.id ? { ...c, hidden: false, minimized: false } : c));
      }
      const source = prev.find((c) => c.kind === kind);
      if (!source) return prev;
      const cloned = cloneCapsuleInstance(prev, source.id, 1420);
      return cloned ? [...prev, cloned] : prev;
    });
  }, []);

  const handleWirePortClick = useCallback(
    (capsuleId: string) => {
      if (!wireSourceId) {
        setWireSourceId(capsuleId);
        return;
      }
      if (wireSourceId === capsuleId) {
        setWireSourceId(null);
        return;
      }
      const pairKey = [wireSourceId, capsuleId].sort().join('::');
      setManualBusPairs((prev) => {
        const exists = prev.some(([a, b]) => [a, b].sort().join('::') === pairKey);
        if (exists) {
          return prev.filter(([a, b]) => [a, b].sort().join('::') !== pairKey);
        }
        return [...prev, [wireSourceId, capsuleId]];
      });
      setWireSourceId(null);
    },
    [wireSourceId]
  );

  const handleResetLayout = useCallback(() => {
    setCapsules(createDefaultCapsules());
    setAnnotations([]);
    setManualBusPairs([]);
    setWireSourceId(null);
    setImportError(null);
  }, []);

  const handleExportBlueprint = useCallback(() => {
    const json = exportWorkspaceBlueprint({
      pack,
      theme,
      mode,
      capsules,
      annotations,
    });
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `veklom-command-blueprint-${pack}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [pack, theme, mode, capsules, annotations]);

  const handleImportBlueprintText = useCallback((raw: string) => {
    const parsed = parseWorkspaceBlueprint(raw);
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }
    setImportError(null);
    setPack(parsed.blueprint.pack);
    setTheme(parsed.blueprint.theme);
    setMode(parsed.blueprint.mode);
    setCapsules(parsed.blueprint.capsules);
    setAnnotations(parsed.blueprint.annotations);
  }, []);

  // Freehand Dashed SVG Annotation Handlers
  const getStageCoords = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.round(clientX - rect.left),
      y: Math.round(clientY - rect.top),
    };
  };

  const handleAnnotationPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool !== 'annotate' || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getStageCoords(e.clientX, e.clientY);
    setActiveStroke({
      id: `stroke-${Date.now().toString(36)}`,
      color: activeInk.hex,
      points: [pt],
    });
  };

  const handleAnnotationPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeStroke) return;
    const pt = getStageCoords(e.clientX, e.clientY);
    setActiveStroke((prev) => (prev ? { ...prev, points: [...prev.points, pt] } : null));
  };

  const handleAnnotationPointerUp = () => {
    if (!activeStroke) return;
    if (activeStroke.points.length >= 2) {
      setAnnotations((prev) => [...prev, activeStroke]);
    }
    setActiveStroke(null);
  };

  const visibleCapsules = useMemo(() => capsules.filter((c) => !c.hidden), [capsules]);
  const magneticBuses = useMemo(
    () => (isDesktop ? computeMagneticBuses(visibleCapsules, 195) : []),
    [isDesktop, visibleCapsules]
  );
  const manualBuses = useMemo(() => {
    if (!isDesktop) return [];
    return manualBusPairs.flatMap(([fromId, toId]) => {
      const from = visibleCapsules.find((c) => c.id === fromId);
      const to = visibleCapsules.find((c) => c.id === toId);
      if (!from || !to) return [];
      return [computeManualBusEdge(from, to)];
    });
  }, [isDesktop, manualBusPairs, visibleCapsules]);

  const stageHeight = useMemo(() => {
    if (!isDesktop) return undefined;
    const maxBottom = visibleCapsules.reduce(
      (max, c) => Math.max(max, c.y + (c.minimized ? 52 : c.height)),
      980
    );
    return Math.max(1080, maxBottom + 110);
  }, [isDesktop, visibleCapsules]);

  const activePhaseMeta =
    LIFECYCLE_PHASES.find((p) => p.id === factory.activePhase) ?? LIFECYCLE_PHASES[0];

  const contextCapsule = contextMenu?.capsuleId
    ? capsules.find((c) => c.id === contextMenu.capsuleId) ?? null
    : null;

  const strokesToRender = activeStroke ? [...annotations, activeStroke] : annotations;

  const runEdgeKernelVerification = async () => {
    setEdgeBenchStatus(locale === 'fr-CA' ? 'Vérification Edge en cours...' : 'Verifying on Cloudflare Edge...');
    try {
      const r = await fetch('https://vgpu.veklom.com/api/v1/fabric/offload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [
            {
              id: `bench-e${factory.systemEpoch}`,
              payloadText: `FRONTIER_CUT_BENCH::EPOCH=${factory.systemEpoch}::PHASE=${factory.activePhase}::PACK=${pack}`,
              windowSize: 64,
            },
          ],
        }),
      });
      const data = await r.json();
      setEdgeBenchStatus(`HTTP ${r.status} · digest=${String(data?.items?.[0]?.digest ?? data?.digest ?? 'verified').slice(0, 22)}...`);
    } catch (err) {
      setEdgeBenchStatus(`Edge error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        backgroundColor: themeSpec.baseHex,
        backgroundImage: themeSpec.backgroundImage,
        backgroundSize: themeSpec.backgroundSize,
      }}
    >
      <VeklomEcosystemHeader
        activeProduct="bench"
        productLabel="Frontier Cut Bench"
        primaryCtaHref="#bench-demo"
        primaryCtaLabel={locale === 'fr-CA' ? 'Banc spatial ↓' : 'Live Bench ↓'}
      />

      <section className="border-b border-cyan-500/20 bg-[#0B1219]/90 px-6 py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
              {locale === 'fr-CA'
                ? 'VEKLOM INC. · LCSA #1846466-9 · BANC DE FALSIFICATION REPRODUCTIBLE'
                : 'VEKLOM INC. · CBCA #1846466-9 · REPRODUCIBLE FALSIFICATION BENCH'}
            </div>
            <h1 className="mt-1 text-lg font-bold text-white">
              {locale === 'fr-CA'
                ? 'Frontier Cut Bench — Évaluation des noyaux, quantification et cycle WebMCP'
                : 'Frontier Cut Bench — Kernel Falsification, Quantization & WebMCP Lifecycle'}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void runEdgeKernelVerification()}
              className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              {locale === 'fr-CA' ? 'Vérifier le digest sur Edge' : 'Verify Digest on Edge'}
            </button>
            <span className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-xs text-slate-300">
              {edgeBenchStatus}
            </span>
          </div>
        </div>
      </section>

      <div id="bench-demo">
      <CommandTopBar
        tier={tier}
        onTierChange={setTier}
        pack={pack}
        onPackChange={setPack}
        theme={theme}
        onThemeChange={setTheme}
        mode={mode}
        onModeChange={setMode}
        systemEpoch={factory.systemEpoch}
        activePhaseLabel={`${activePhaseMeta.step} ${activePhaseMeta.id}`}
        onOpenGovernance={() => setGovernanceOpen(true)}
        onExportBlueprint={handleExportBlueprint}
      />

      {/* Mobile & Tablet Compact Control Bar (mounted only when !isDesktop so labels stay unique) */}
      {!isDesktop && (
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5">
          <select
            aria-label="Operator role tier"
            value={tier}
            onChange={(e) => setTier(e.target.value as OperatorTierId)}
            className={`h-9 flex-1 min-w-[130px] rounded-lg border ${themeSpec.borderClass} bg-black/30 px-2.5 text-xs ${themeSpec.textPrimaryClass}`}
          >
            {Object.values(OPERATOR_TIERS).map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-slate-100">
                {t.shortLabel}
              </option>
            ))}
          </select>

          <select
            aria-label="Vertical pack"
            value={pack}
            onChange={(e) => setPack(e.target.value as VerticalPackId)}
            className={`h-9 flex-1 min-w-[140px] rounded-lg border ${themeSpec.borderClass} bg-black/30 px-2.5 text-xs ${themeSpec.textPrimaryClass}`}
          >
            {VERTICAL_PACKS.map((p) => (
              <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Drafting grid theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value as DraftingGridThemeId)}
            className={`h-9 flex-1 min-w-[130px] rounded-lg border ${themeSpec.borderClass} bg-black/30 px-2.5 text-xs ${themeSpec.textPrimaryClass}`}
          >
            {Object.values(DRAFTING_THEMES).map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-slate-100">
                {t.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMode((m) => (m === 'watch' ? 'studio' : 'watch'))}
            className={`h-9 rounded-lg border ${themeSpec.borderClass} bg-black/30 px-3 text-xs font-medium ${themeSpec.textPrimaryClass} whitespace-nowrap shrink-0`}
          >
            {mode === 'watch' ? 'Watch Mode' : 'Studio 120m'}
          </button>
        </div>
      )}

      {/* Zero-Tab Full-Viewport Spatial Drafting Stage */}
      <main
        ref={stageRef}
        data-testid="spatial-stage"
        data-theme={theme}
        data-tool={tool}
        onContextMenu={(e) => {
          if ((e.target as HTMLElement).closest('[data-testid^="capsule-"]')) return;
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY, capsuleId: null });
        }}
        style={{
          minHeight: isDesktop ? `${stageHeight}px` : 'calc(100vh - 3.5rem)',
          cursor: tool === 'annotate' ? buildPencilCursorCss(activeInk.hex) : undefined,
        }}
        className="relative mx-auto w-full max-w-[1440px] px-4 py-4 lg:p-0"
      >
        {/* Desktop Magnetic + Manual Orthogonal SVG Bus Wiring Layer */}
        {isDesktop && (
          <svg
            data-testid="magnetic-bus-layer"
            data-manual-bus-count={manualBuses.length}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {magneticBuses.map((bus) => (
              <g key={bus.id}>
                <path
                  d={bus.path}
                  fill="none"
                  stroke={themeSpec.busColor}
                  strokeOpacity="0.28"
                  strokeWidth="2"
                />
                <path
                  d={bus.path}
                  fill="none"
                  stroke={themeSpec.busColor}
                  strokeWidth="1.5"
                  strokeDasharray="6 8"
                  className="animate-bus-flow"
                />
                <circle cx={bus.midX} cy={bus.midY} r="2.5" fill={themeSpec.accentHex} />
              </g>
            ))}
            {manualBuses.map((bus) => (
              <g key={bus.id} data-manual-bus="true">
                <path
                  d={bus.path}
                  fill="none"
                  stroke="#FBBF24"
                  strokeOpacity="0.35"
                  strokeWidth="3"
                />
                <path
                  d={bus.path}
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="1.8"
                  strokeDasharray="6 6"
                  className="animate-bus-flow"
                />
                <circle cx={bus.midX} cy={bus.midY} r="3.5" fill="#FBBF24" />
              </g>
            ))}
          </svg>
        )}

        {/* Spatial Capsules Container (Absolute Freeform on Desktop, Stacked Column on Mobile) */}
        <div className={isDesktop ? 'relative h-full w-full' : 'flex flex-col gap-3.5 pb-6'}>
          {visibleCapsules.map((capsule) => (
            <SpatialCapsuleCard
              key={capsule.id}
              capsule={capsule}
              themeSpec={themeSpec}
              isDesktop={isDesktop}
              isDragging={dragging?.capsuleId === capsule.id}
              tool={tool}
              wireSourceId={wireSourceId}
              onWirePortClick={handleWirePortClick}
              onStartDrag={handleStartDrag}
              onFlipSlot={handleFlipSlot}
              onToggleMinimize={handleToggleMinimize}
              onClone={handleClone}
              onHide={handleHide}
              onContextMenu={(e, capId) => {
                e.preventDefault();
                setContextMenu({ x: e.clientX, y: e.clientY, capsuleId: capId });
              }}
            >
              <CapsuleModuleBody
                capsule={capsule}
                themeSpec={themeSpec}
                tier={tier}
                pack={pack}
                mode={mode}
                factory={factory}
                actions={liveActions}
              />
            </SpatialCapsuleCard>
          ))}
        </div>

        {/* Freehand Dashed SVG Annotation Layer */}
        <svg
          data-testid="annotation-layer"
          onPointerDown={handleAnnotationPointerDown}
          onPointerMove={handleAnnotationPointerMove}
          onPointerUp={handleAnnotationPointerUp}
          className={`absolute inset-0 z-25 h-full w-full ${
            tool === 'annotate' ? 'pointer-events-auto touch-none' : 'pointer-events-none'
          }`}
        >
          {strokesToRender.map((stroke) => {
            if (stroke.points.length < 2) return null;
            const d = stroke.points
              .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
              .join(' ');
            return (
              <path
                key={stroke.id}
                d={d}
                fill="none"
                stroke={stroke.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 5"
              />
            );
          })}
        </svg>

        {/* Floating Bottom Command Dock (Fixed on Desktop, Clean Inline Footer Strip on Mobile) */}
        <div className="mt-4 pb-6 lg:mt-0 lg:pb-0">
          <FloatingCommandDock
            tool={tool}
            onToolChange={setTool}
            inkColor={inkColor}
            onInkColorChange={setInkColor}
            annotationCount={annotations.length}
            onClearAnnotations={() => setAnnotations([])}
            capsules={capsules}
            onRestoreOrClone={handleRestoreOrClone}
            onResetLayout={handleResetLayout}
            onImportBlueprintText={handleImportBlueprintText}
            importError={importError}
          />
        </div>
      </main>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          role="menu"
          aria-label="Spatial canvas context menu"
          style={{
            position: 'fixed',
            left: Math.min(contextMenu.x, window.innerWidth - 210),
            top: Math.min(contextMenu.y, window.innerHeight - 220),
            zIndex: 60,
          }}
          className="w-52 rounded-xl border border-white/15 bg-[#0D1724] p-1.5 text-xs text-slate-100 shadow-2xl"
        >
          {contextCapsule ? (
            <>
              <div className="px-2.5 py-1.5 font-medium text-slate-400 truncate">
                {contextCapsule.title}
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  handleFlipSlot(contextCapsule.id);
                  setContextMenu(null);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left hover:bg-white/10"
              >
                <span>Flip Slot A / B</span>
                <span className="font-mono text-[11px] text-slate-400">{contextCapsule.slot}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  handleClone(contextCapsule.id);
                  setContextMenu(null);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left hover:bg-white/10"
              >
                <span>Clone Capsule</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  handleToggleMinimize(contextCapsule.id);
                  setContextMenu(null);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left hover:bg-white/10"
              >
                <span>{contextCapsule.minimized ? 'Expand' : 'Minimize (noLoop)'}</span>
              </button>
              {canDeleteOrHideCapsule(contextCapsule) ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    handleHide(contextCapsule.id);
                    setContextMenu(null);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-rose-300 hover:bg-rose-500/20"
                >
                  <span>Hide Capsule</span>
                </button>
              ) : (
                <div className="px-2.5 py-1.5 text-[11px] text-amber-300/80">
                  Zone 1 Admin-Pinned (locked)
                </div>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setTool((t) => (t === 'move' ? 'annotate' : 'move'));
                  setContextMenu(null);
                }}
                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left hover:bg-white/10"
              >
                Switch to {tool === 'move' ? 'Annotate Pencil' : 'Select & Move'}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAnnotations([]);
                  setContextMenu(null);
                }}
                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left hover:bg-white/10"
              >
                Clear Dashed Annotations
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  handleResetLayout();
                  setContextMenu(null);
                }}
                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left hover:bg-white/10"
              >
                Reset Drafting Grid
              </button>
            </>
          )}
        </div>
      )}

      {/* Runtime Proof, Follow-the-Sun Relay & EU AI Act Governance Slide-Over */}
      <GovernanceRelayDrawer
        open={governanceOpen}
        onClose={() => setGovernanceOpen(false)}
        epoch={factory.systemEpoch}
        activePhase={factory.activePhase}
        tier={tier}
        onTierChange={setTier}
        totalResources={factory.resources.length}
        escalatedCount={factory.resources.filter((r) => r.status === 'escalated').length}
        receiptCount={factory.receipts.length}
        competencyLog={competencyLog}
      />
      </div>

      <VeklomEcosystemSections
        activeProduct="bench"
        productLabel="Frontier Cut Bench"
        repo="frontier-cut-bench"
        packageName="frontier-cut-bench · bench.veklom.com"
        cliCommand="git clone https://github.com/veklom-dev/frontier-cut-bench.git"
        quickstartCmd="npm install && npm run build"
      />
    </div>
  );
}

export default App;
