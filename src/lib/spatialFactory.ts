import type { VerticalPackId } from '../data/unifiedData';

export type DraftingGridThemeId =
  | 'drafting-green'
  | 'blueprint-steel'
  | 'midnight-slate'
  | 'clean-obsidian';

export interface DraftingGridTheme {
  id: DraftingGridThemeId;
  name: string;
  baseHex: string;
  surfaceClass: string;
  surfaceMutedClass: string;
  borderClass: string;
  textPrimaryClass: string;
  textMutedClass: string;
  accentHex: string;
  busColor: string;
  backgroundImage: string;
  backgroundSize: string;
}

function buildDraftingGridTile(dotColor: string, lineColor: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="${lineColor}" stroke-width="1"/><circle cx="20" cy="20" r="1" fill="${dotColor}"/><circle cx="40" cy="20" r="1" fill="${dotColor}"/><circle cx="20" cy="40" r="1" fill="${dotColor}"/><circle cx="40" cy="40" r="1" fill="${dotColor}"/><circle cx="0" cy="20" r="1" fill="${dotColor}"/><circle cx="0" cy="40" r="1" fill="${dotColor}"/><circle cx="20" cy="0" r="1" fill="${dotColor}"/><circle cx="40" cy="0" r="1" fill="${dotColor}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const DRAFTING_THEMES: Record<DraftingGridThemeId, DraftingGridTheme> = {
  'drafting-green': {
    id: 'drafting-green',
    name: 'Drafting Green',
    baseHex: '#0D1E1A',
    surfaceClass: 'bg-[#122722]/94',
    surfaceMutedClass: 'bg-[#0C1A17]/92',
    borderClass: 'border-emerald-200/18',
    textPrimaryClass: 'text-emerald-50',
    textMutedClass: 'text-emerald-200/72',
    accentHex: '#34D399',
    busColor: 'rgba(52, 211, 153, 0.62)',
    backgroundImage: [
      buildDraftingGridTile('rgba(167,243,208,0.18)', 'rgba(167,243,208,0.07)'),
      'radial-gradient(ellipse 75% 55% at 18% 12%, rgba(16, 185, 129, 0.14), transparent 68%)',
    ].join(', '),
    backgroundSize: '60px 60px, 100% 100%',
  },
  'blueprint-steel': {
    id: 'blueprint-steel',
    name: 'Blueprint Steel',
    baseHex: '#0C1A2D',
    surfaceClass: 'bg-[#11243E]/94',
    surfaceMutedClass: 'bg-[#0A1627]/92',
    borderClass: 'border-sky-200/18',
    textPrimaryClass: 'text-sky-50',
    textMutedClass: 'text-sky-200/72',
    accentHex: '#60A5FA',
    busColor: 'rgba(96, 165, 250, 0.64)',
    backgroundImage: [
      buildDraftingGridTile('rgba(147,197,253,0.20)', 'rgba(147,197,253,0.075)'),
      'radial-gradient(ellipse 75% 55% at 20% 14%, rgba(59, 130, 246, 0.16), transparent 68%)',
    ].join(', '),
    backgroundSize: '60px 60px, 100% 100%',
  },
  'midnight-slate': {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    baseHex: '#0F172A',
    surfaceClass: 'bg-[#162033]/94',
    surfaceMutedClass: 'bg-[#0D1424]/92',
    borderClass: 'border-slate-300/18',
    textPrimaryClass: 'text-slate-100',
    textMutedClass: 'text-slate-300/74',
    accentHex: '#38BDF8',
    busColor: 'rgba(148, 163, 184, 0.58)',
    backgroundImage: [
      buildDraftingGridTile('rgba(203,213,225,0.16)', 'rgba(203,213,225,0.06)'),
      'radial-gradient(ellipse 70% 50% at 24% 12%, rgba(56, 189, 248, 0.11), transparent 68%)',
    ].join(', '),
    backgroundSize: '60px 60px, 100% 100%',
  },
  'clean-obsidian': {
    id: 'clean-obsidian',
    name: 'Clean Obsidian',
    baseHex: '#101114',
    surfaceClass: 'bg-[#181A1F]/95',
    surfaceMutedClass: 'bg-[#111317]/92',
    borderClass: 'border-zinc-200/15',
    textPrimaryClass: 'text-zinc-100',
    textMutedClass: 'text-zinc-400',
    accentHex: '#F4F4F5',
    busColor: 'rgba(212, 212, 216, 0.54)',
    backgroundImage: [
      buildDraftingGridTile('rgba(255,255,255,0.14)', 'rgba(255,255,255,0.05)'),
      'radial-gradient(ellipse 70% 50% at 22% 10%, rgba(255, 255, 255, 0.06), transparent 68%)',
    ].join(', '),
    backgroundSize: '60px 60px, 100% 100%',
  },
};

export type InkColorId = 'ocean-blue' | 'warm-gold' | 'mint-green' | 'bright-pink' | 'chalk-white';

export interface InkSpec {
  id: InkColorId;
  name: string;
  hex: string;
}

export const INK_COLORS: InkSpec[] = [
  { id: 'ocean-blue', name: 'Ocean Blue', hex: '#38BDF8' },
  { id: 'warm-gold', name: 'Warm Gold', hex: '#FBBF24' },
  { id: 'mint-green', name: 'Mint Green', hex: '#34D399' },
  { id: 'bright-pink', name: 'Bright Pink', hex: '#F472B6' },
  { id: 'chalk-white', name: 'Chalk White', hex: '#F8FAFC' },
];

/**
 * Generates an inline 36x36 3D pencil SVG data URI cursor pinned at the graphite tip (3, 32).
 */
export function buildPencilCursorCss(hexColor: string): string {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(hexColor) ? hexColor : '#38BDF8';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><g fill="none" fill-rule="evenodd"><path d="M26.5 3.5l6 6-19 19-7.5 2.5 2.5-7.5 18-20z" fill="${safeHex}" stroke="#0B1220" stroke-width="1.5" stroke-linejoin="round"/><path d="M23.5 6.5l6 6" stroke="#0B1220" stroke-width="1.5"/><path d="M8.5 23.5l4 4-6.5 2.5 2.5-6.5z" fill="#FDE68A" stroke="#0B1220" stroke-width="1.2" stroke-linejoin="round"/><path d="M3 32l4.2-1.4-2.8-2.8L3 32z" fill="#0F172A"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 3 32, crosshair`;
}

export type CapsuleKind =
  | 'zone1-estop'
  | 'zone1-webmcp'
  | 'cap-apps-script'
  | 'cap-ledger'
  | 'cap-perimeter'
  | 'cap-seqlock'
  | 'cap-lease-pqc';

export type ZoneAuthority = 1 | 2 | 3;

export interface CapsuleInstance {
  id: string;
  kind: CapsuleKind;
  title: string;
  zone: ZoneAuthority;
  x: number;
  y: number;
  width: number;
  height: number;
  slot: 'A' | 'B';
  minimized: boolean;
  hidden: boolean;
  cloneOf?: string;
}

export interface AnnotationStroke {
  id: string;
  color: string;
  points: Array<{ x: number; y: number }>;
}

export interface MagneticBusEdge {
  id: string;
  fromId: string;
  toId: string;
  path: string;
  midX: number;
  midY: number;
  distancePx: number;
  protocolLabel: string;
}

export interface WorkspaceBlueprint {
  version: 'veklom-command-v5';
  exportedAt: string;
  pack: VerticalPackId;
  theme: DraftingGridThemeId;
  mode: 'studio' | 'watch';
  capsules: CapsuleInstance[];
  annotations: AnnotationStroke[];
}

export const MAGNETIC_SNAP_THRESHOLD_PX = 195;

export function createDefaultCapsules(): CapsuleInstance[] {
  return [
    {
      id: 'zone1-estop',
      kind: 'zone1-estop',
      title: 'Epoch E-Stop & Watch Escalation',
      zone: 1,
      x: 20,
      y: 18,
      width: 432,
      height: 318,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
    {
      id: 'zone1-webmcp',
      kind: 'zone1-webmcp',
      title: 'JIT WebMCP Phase Gate',
      zone: 1,
      x: 492,
      y: 18,
      width: 452,
      height: 318,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
    {
      id: 'cap-apps-script',
      kind: 'cap-apps-script',
      title: 'Partner Companion Bridge',
      zone: 2,
      x: 984,
      y: 18,
      width: 432,
      height: 318,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
    {
      id: 'cap-ledger',
      kind: 'cap-ledger',
      title: 'REST / GET & Receipt Ledger',
      zone: 2,
      x: 20,
      y: 372,
      width: 520,
      height: 350,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
    {
      id: 'cap-perimeter',
      kind: 'cap-perimeter',
      title: 'Sovereign Perimeter Field',
      zone: 2,
      x: 580,
      y: 372,
      width: 400,
      height: 350,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
    {
      id: 'cap-seqlock',
      kind: 'cap-seqlock',
      title: 'Seqlock SAB Oscilloscope',
      zone: 2,
      x: 1020,
      y: 372,
      width: 396,
      height: 350,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
    {
      id: 'cap-lease-pqc',
      kind: 'cap-lease-pqc',
      title: 'Dual-Lease Timer, PQC RCU & Connected Factory',
      zone: 3,
      x: 20,
      y: 840,
      width: 1396,
      height: 212,
      slot: 'A',
      minimized: false,
      hidden: false,
    },
  ];
}

export function canDeleteOrHideCapsule(capsule: Pick<CapsuleInstance, 'zone'>): boolean {
  return capsule.zone !== 1;
}

export function getEffectiveHeight(capsule: Pick<CapsuleInstance, 'height' | 'minimized'>): number {
  return capsule.minimized ? 52 : capsule.height;
}

export function cloneCapsuleInstance(
  capsules: CapsuleInstance[],
  sourceId: string,
  stageWidth = 1440
): CapsuleInstance | null {
  const source = capsules.find((c) => c.id === sourceId);
  if (!source) return null;
  const existingClones = capsules.filter((c) => c.cloneOf === source.id || c.id.startsWith(`${source.id}-clone-`)).length;
  const cloneNum = existingClones + 1;
  const maxX = Math.max(20, stageWidth - source.width - 20);
  const nextX = Math.min(maxX, source.x + 36 * cloneNum);
  const nextY = source.y + 36 * cloneNum;

  return {
    ...source,
    id: `${source.id}-clone-${Date.now().toString(36)}-${cloneNum}`,
    title: `${source.title} (${source.slot === 'A' ? 'B' : 'A'} Clone)`,
    zone: source.zone === 1 ? 2 : source.zone,
    slot: source.slot === 'A' ? 'B' : 'A',
    minimized: false,
    hidden: false,
    x: nextX,
    y: nextY,
    cloneOf: source.id,
  };
}

function getBusProtocolLabel(a: CapsuleKind, b: CapsuleKind): string {
  const pair = [a, b].sort().join('::');
  if (pair.includes('cap-apps-script') && pair.includes('zone1-webmcp')) return 'UrlFetchApp · 2 I/O';
  if (pair.includes('zone1-estop') && pair.includes('zone1-webmcp')) return 'HTTP 423 · Biscuit';
  if (pair.includes('cap-ledger') && pair.includes('zone1-estop')) return 'Vaara · SCITT';
  if (pair.includes('cap-perimeter') && pair.includes('cap-seqlock')) return '64B SAB · 1.12 ms';
  if (pair.includes('cap-apps-script') && pair.includes('cap-seqlock')) return 'ETag 304 · Bus';
  if (pair.includes('cap-ledger') && pair.includes('cap-perimeter')) return 'Sello 467 B';
  if (pair.includes('cap-lease-pqc') && pair.includes('cap-ledger')) return 'ML-DSA RCU';
  return 'Zero-Copy Bus';
}

/**
 * Computes magnetic orthogonal SVG bus paths for visible capsules within thresholdPx edge distance.
 * Limits each node to its nearest 2 horizontal/vertical links so the drafting stage stays clean.
 */
export function computeMagneticBuses(
  capsules: CapsuleInstance[],
  thresholdPx: number = MAGNETIC_SNAP_THRESHOLD_PX
): MagneticBusEdge[] {
  const visible = capsules.filter((c) => !c.hidden);
  const candidates: Array<{
    from: CapsuleInstance;
    to: CapsuleInstance;
    dist: number;
    orientation: 'horizontal' | 'vertical';
  }> = [];

  for (let i = 0; i < visible.length; i += 1) {
    const a = visible[i];
    const aH = getEffectiveHeight(a);
    const aRight = a.x + a.width;
    const aBottom = a.y + aH;

    for (let j = i + 1; j < visible.length; j += 1) {
      const b = visible[j];
      const bH = getEffectiveHeight(b);
      const bRight = b.x + b.width;
      const bBottom = b.y + bH;

      const dx = Math.max(0, b.x - aRight, a.x - bRight);
      const dy = Math.max(0, b.y - aBottom, a.y - bBottom);
      const dist = Math.hypot(dx, dy);

      // Ignore overlapping cards (dist === 0) or cards outside threshold
      if (dist <= 0 || dist > thresholdPx) continue;

      const orientation: 'horizontal' | 'vertical' = dx >= dy ? 'horizontal' : 'vertical';
      // Require reasonable span alignment so orthogonal elbows stay crisp
      if (orientation === 'horizontal') {
        const yOverlap = Math.min(aBottom, bBottom) - Math.max(a.y, b.y);
        if (yOverlap < 24) continue;
      } else {
        const xOverlap = Math.min(aRight, bRight) - Math.max(a.x, b.x);
        if (xOverlap < 40) continue;
      }

      candidates.push({ from: a, to: b, dist, orientation });
    }
  }

  candidates.sort((c1, c2) => c1.dist - c2.dist);

  const edges: MagneticBusEdge[] = [];
  for (const item of candidates) {
    const { from, to, dist, orientation } = item;

    if (orientation === 'horizontal') {
      const left = from.x <= to.x ? from : to;
      const right = left === from ? to : from;
      const leftH = getEffectiveHeight(left);
      const rightH = getEffectiveHeight(right);

      const x1 = left.x + left.width;
      const y1 = Math.round(left.y + Math.min(leftH, rightH) * 0.48);
      const x2 = right.x;
      const y2 = Math.round(right.y + Math.min(leftH, rightH) * 0.48);
      const midX = Math.round((x1 + x2) / 2);
      const midY = Math.round((y1 + y2) / 2);

      edges.push({
        id: `${left.id}--${right.id}`,
        fromId: left.id,
        toId: right.id,
        path: `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`,
        midX,
        midY,
        distancePx: Math.round(dist),
        protocolLabel: getBusProtocolLabel(left.kind, right.kind),
      });
    } else {
      const top = from.y <= to.y ? from : to;
      const bottom = top === from ? to : from;
      const topH = getEffectiveHeight(top);
      const xOverlapStart = Math.max(top.x, bottom.x);
      const xOverlapEnd = Math.min(top.x + top.width, bottom.x + bottom.width);
      const anchorX = Math.round((xOverlapStart + xOverlapEnd) / 2);

      const x1 = anchorX;
      const y1 = top.y + topH;
      const x2 = anchorX;
      const y2 = bottom.y;
      const midY = Math.round((y1 + y2) / 2);

      edges.push({
        id: `${top.id}--${bottom.id}`,
        fromId: top.id,
        toId: bottom.id,
        path: `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`,
        midX: anchorX,
        midY,
        distancePx: Math.round(dist),
        protocolLabel: getBusProtocolLabel(top.kind, bottom.kind),
      });
    }
  }

  return edges;
}

export function exportWorkspaceBlueprint(input: Omit<WorkspaceBlueprint, 'version' | 'exportedAt'>): string {
  const payload: WorkspaceBlueprint = {
    version: 'veklom-command-v5',
    exportedAt: new Date().toISOString(),
    ...input,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseWorkspaceBlueprint(
  rawJson: string
): { ok: true; blueprint: WorkspaceBlueprint } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<WorkspaceBlueprint>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Blueprint JSON must be an object.' };
    }
    if (parsed.version !== 'veklom-command-v5') {
      return { ok: false, error: 'Unsupported blueprint version (expected veklom-command-v5).' };
    }
    if (!parsed.theme || !(parsed.theme in DRAFTING_THEMES)) {
      return { ok: false, error: 'Invalid drafting grid theme in blueprint.' };
    }
    if (!Array.isArray(parsed.capsules) || parsed.capsules.length === 0) {
      return { ok: false, error: 'Blueprint must include at least one capsule.' };
    }

    const sanitizedCapsules: CapsuleInstance[] = parsed.capsules
      .filter((c): c is CapsuleInstance => Boolean(c && typeof c.id === 'string' && typeof c.kind === 'string'))
      .map((c) => ({
        id: c.id,
        kind: c.kind,
        title: typeof c.title === 'string' ? c.title.slice(0, 64) : 'Capsule',
        zone: c.zone === 1 || c.zone === 2 || c.zone === 3 ? c.zone : 2,
        x: Number.isFinite(c.x) ? Math.max(0, Math.min(2000, Math.round(c.x))) : 20,
        y: Number.isFinite(c.y) ? Math.max(0, Math.min(2000, Math.round(c.y))) : 20,
        width: Number.isFinite(c.width) ? Math.max(300, Math.min(1420, Math.round(c.width))) : 420,
        height: Number.isFinite(c.height) ? Math.max(200, Math.min(640, Math.round(c.height))) : 330,
        slot: c.slot === 'B' ? 'B' : 'A',
        minimized: Boolean(c.minimized),
        // Enforce Zone 1 Admin-Pinned invariant even across imported JSON
        hidden: c.zone === 1 ? false : Boolean(c.hidden),
        cloneOf: typeof c.cloneOf === 'string' ? c.cloneOf : undefined,
      }));

    // Ensure required Zone 1 safety capsules always remain present
    const defaults = createDefaultCapsules();
    for (const required of defaults.filter((d) => d.zone === 1)) {
      if (!sanitizedCapsules.some((c) => c.kind === required.kind && c.zone === 1)) {
        sanitizedCapsules.unshift(required);
      }
    }

    const annotations: AnnotationStroke[] = Array.isArray(parsed.annotations)
      ? parsed.annotations.filter(
          (a): a is AnnotationStroke =>
            Boolean(a && typeof a.id === 'string' && typeof a.color === 'string' && Array.isArray(a.points))
        )
      : [];

    return {
      ok: true,
      blueprint: {
        version: 'veklom-command-v5',
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        pack: parsed.pack === 'payments' || parsed.pack === 'ai-fleet' ? parsed.pack : 'sre',
        theme: parsed.theme,
        mode: parsed.mode === 'studio' ? 'studio' : 'watch',
        capsules: sanitizedCapsules,
        annotations,
      },
    };
  } catch {
    return { ok: false, error: 'Malformed JSON syntax in workspace blueprint.' };
  }
}

export type OperatorTierId = 'tier-1' | 'tier-2' | 'tier-3';

export interface OperatorTierSpec {
  id: OperatorTierId;
  shortLabel: string;
  title: string;
  spendCeilingUsd: number;
  canEmergencyStop: boolean;
  scopeSummary: string;
}

export const OPERATOR_TIERS: Record<OperatorTierId, OperatorTierSpec> = {
  'tier-1': {
    id: 'tier-1',
    shortLabel: 'Tier 1 · Triage',
    title: 'Tier 1 — Triage Operator',
    spendCeilingUsd: 25000,
    canEmergencyStop: false,
    scopeSummary: 'Low-risk exception validation, intake verification, and approvals up to $25,000.',
  },
  'tier-2': {
    id: 'tier-2',
    shortLabel: 'Tier 2 · Specialist',
    title: 'Tier 2 — Cross-System Specialist',
    spendCeilingUsd: 100000,
    canEmergencyStop: false,
    scopeSummary: 'Multi-system reconciliation, agent path re-routing, and overrides up to $100,000.',
  },
  'tier-3': {
    id: 'tier-3',
    shortLabel: 'Tier 3 · Sign-Off',
    title: 'Tier 3 — Critical Sign-Off Specialist',
    spendCeilingUsd: Number.POSITIVE_INFINITY,
    canEmergencyStop: true,
    scopeSummary: 'High-impact policy overrides, full HTTP 423 E-Stop authority, and EU AI Act sign-offs.',
  },
};

export function canTierAuthorizeOrder(
  tierId: OperatorTierId,
  amountUsd: number,
  action: 'verify' | 'approve' | 'halt'
): { allowed: boolean; reason?: string } {
  const tier = OPERATOR_TIERS[tierId];
  if (action === 'halt' && !tier.canEmergencyStop) {
    return {
      allowed: false,
      reason: 'HTTP 423 E-Stop halt requires Tier 3 Sign-Off authority.',
    };
  }
  if (action === 'approve' && amountUsd > tier.spendCeilingUsd) {
    return {
      allowed: false,
      reason: `Order $${amountUsd.toLocaleString()} exceeds ${tier.shortLabel} cap ($${tier.spendCeilingUsd.toLocaleString()}).`,
    };
  }
  return { allowed: true };
}

/**
 * Computes an explicit user-wired orthogonal SVG bus edge between two capsules.
 */
export function computeManualBusEdge(
  from: CapsuleInstance,
  to: CapsuleInstance
): MagneticBusEdge {
  const fromH = getEffectiveHeight(from);
  const toH = getEffectiveHeight(to);
  const fCx = from.x + from.width / 2;
  const fCy = from.y + fromH / 2;
  const tCx = to.x + to.width / 2;
  const tCy = to.y + toH / 2;

  const horizontal = Math.abs(tCx - fCx) >= Math.abs(tCy - fCy);
  if (horizontal) {
    const left = fCx <= tCx ? from : to;
    const right = left === from ? to : from;
    const x1 = left.x + left.width;
    const y1 = Math.round(left.y + getEffectiveHeight(left) / 2);
    const x2 = right.x;
    const y2 = Math.round(right.y + getEffectiveHeight(right) / 2);
    const midX = Math.round((x1 + x2) / 2);
    return {
      id: `manual::${from.id}--${to.id}`,
      fromId: from.id,
      toId: to.id,
      path: `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`,
      midX,
      midY: Math.round((y1 + y2) / 2),
      distancePx: Math.round(Math.hypot(x2 - x1, y2 - y1)),
      protocolLabel: 'Pinned Bus',
    };
  }

  const top = fCy <= tCy ? from : to;
  const bottom = top === from ? to : from;
  const x1 = Math.round(top.x + top.width / 2);
  const y1 = top.y + getEffectiveHeight(top);
  const x2 = Math.round(bottom.x + bottom.width / 2);
  const y2 = bottom.y;
  const midY = Math.round((y1 + y2) / 2);
  return {
    id: `manual::${from.id}--${to.id}`,
    fromId: from.id,
    toId: to.id,
    path: `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`,
    midX: Math.round((x1 + x2) / 2),
    midY,
    distancePx: Math.round(Math.hypot(x2 - x1, y2 - y1)),
    protocolLabel: 'Pinned Bus',
  };
}

/**
 * Largest-Triangle-Three-Buckets (LTTB) downsampling preserving sharp telemetry spikes
 * across high-frequency Float32Array streams (Audit RCPT-1410).
 */
export function downsampleLttb(data: Float32Array | number[], threshold: number): number[] {
  const n = data.length;
  if (threshold >= n || threshold <= 2) {
    return Array.from(data);
  }

  const sampled: number[] = [data[0]];
  const bucketSize = (n - 2) / (threshold - 2);
  let a = 0;

  for (let i = 0; i < threshold - 2; i += 1) {
    const avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    const avgRangeEnd = Math.min(n, Math.floor((i + 2) * bucketSize) + 1);
    let avgX = 0;
    let avgY = 0;
    const avgCount = Math.max(1, avgRangeEnd - avgRangeStart);
    for (let j = avgRangeStart; j < avgRangeEnd; j += 1) {
      avgX += j;
      avgY += data[j];
    }
    avgX /= avgCount;
    avgY /= avgCount;

    const rangeOffs = Math.floor(i * bucketSize) + 1;
    const rangeTo = Math.min(n - 1, Math.floor((i + 1) * bucketSize) + 1);

    const pointAx = a;
    const pointAy = data[a];
    let maxArea = -1;
    let nextA = rangeOffs;

    for (let j = rangeOffs; j < rangeTo; j += 1) {
      const area = Math.abs(
        (pointAx - avgX) * (data[j] - pointAy) - (pointAx - j) * (avgY - pointAy)
      ) * 0.5;
      if (area > maxArea) {
        maxArea = area;
        nextA = j;
      }
    }

    sampled.push(data[nextA]);
    a = nextA;
  }

  sampled.push(data[n - 1]);
  return sampled;
}

export interface ShiftHandoverInput {
  fromRegion: 'APAC' | 'EMEA' | 'AMER';
  toRegion: 'APAC' | 'EMEA' | 'AMER';
  epoch: number;
  activePhase: string;
  tier: OperatorTierId;
  totalResources: number;
  escalatedCount: number;
  receiptCount: number;
}

export function compileShiftHandoverDigest(input: ShiftHandoverInput): string {
  const tierSpec = OPERATOR_TIERS[input.tier];
  return [
    `VEKLOM FOLLOW-THE-SUN HANDOVER DIGEST`,
    `Relay: ${input.fromRegion} → ${input.toRegion} (4–6 hr Peak Window)`,
    `System Epoch: E_sys ${input.epoch} | Active WebMCP Phase: ${input.activePhase}`,
    `Outgoing Operator: ${tierSpec.title}`,
    `Ledger Summary: ${input.totalResources} resources | ${input.escalatedCount} pending escalation(s) | ${input.receiptCount} SCITT/Vaara/Sello receipts`,
    `Runtime Verification: RCPT-1410 SPSC Double-Buffered SAB · 0% Tearing · Law 0 VeklomAuthorityGate.sol`,
    `Compliance: EU AI Act Art. 14(4)(a)/(b)/(d) continuous trail sealed.`,
  ].join('\n');
}

