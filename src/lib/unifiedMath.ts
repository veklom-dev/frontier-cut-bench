import {
  SEMM_AUDITS,
  UNIFIED_ROLLOUT_PHASES,
  type GoodhartKpiItem,
  type SemmAudit,
} from '../data/unifiedData';

export interface UnifiedEconomicsInputs {
  headcount: number;
  fragmentedTools: number;
  monthlyCloudAiUsd: number;
  currentExceptionPct: number;
  targetExceptionPct: number;
}

export interface UnifiedEconomicsOutput {
  sovereignEnvelopeUsd: number;
  capitalCompressionRatio: number;
  annualCloudApiAvoidedUsd: number;
  annualToolConsolidationUsd: number;
  annualExceptionPayrollRecaptureUsd: number;
  estimatedPublicGrantOffsetUsd: number;
  totalAnnualEconomicValueUsd: number;
  netMonthlyEconomicValueUsd: number;
  cashPaybackMonths: number;
}

export function computeUnifiedEconomics(
  inputs: UnifiedEconomicsInputs
): UnifiedEconomicsOutput {
  const headcount = Math.max(15, Math.min(500, inputs.headcount));
  const fragmentedTools = Math.max(1, Math.min(60, inputs.fragmentedTools));
  const monthlyCloudAiUsd = Math.max(5000, Math.min(500000, inputs.monthlyCloudAiUsd));
  const currentEx = Math.max(2, Math.min(40, inputs.currentExceptionPct));
  const targetEx = Math.max(1, Math.min(currentEx, inputs.targetExceptionPct));

  // Model 1: $8M–$10M Sovereign Envelope vs $750M SaaS Roll-Up
  const scale = Math.min(1, Math.max(0, (headcount - 20) / 280));
  const sovereignEnvelopeUsd = Math.round(8_000_000 + scale * 2_000_000);
  const capitalCompressionRatio = Number((750_000_000 / sovereignEnvelopeUsd).toFixed(1));

  // Model 1: 78% cloud API markup avoided via Cohere 2-GPU / Tenstorrent RISC-V + MiSTiQ
  const annualCloudApiAvoidedUsd = Math.round(monthlyCloudAiUsd * 12 * 0.78);

  // Model 1: Redundant SaaS stack consolidation (~$140/user/yr per redundant system beyond 3)
  const redundantTools = Math.max(0, fragmentedTools - 3);
  const annualToolConsolidationUsd = Math.round(redundantTools * headcount * 140);

  // Model 2 CFO Benchmark: Exception-review reduction (e.g. 18% -> 6%) drives hard payroll recapture
  // Assume avg fully loaded operator cost $92,000/yr; cutting exception review fraction frees high-value capacity
  const exceptionDeltaFraction = (currentEx - targetEx) / 100;
  const annualExceptionPayrollRecaptureUsd = Math.round(
    headcount * 92_000 * exceptionDeltaFraction * 0.85
  );

  // Model 2 Public Workforce Incentives: conservative blended $3,500/trainee across WRRP ($1k) + COJG/WIOA (up to $10k-$15k)
  const estimatedPublicGrantOffsetUsd = Math.round(Math.min(headcount, 60) * 3500);

  const totalAnnualEconomicValueUsd =
    annualCloudApiAvoidedUsd +
    annualToolConsolidationUsd +
    annualExceptionPayrollRecaptureUsd;
  const netMonthlyEconomicValueUsd = Math.round(totalAnnualEconomicValueUsd / 12);

  // Net initial build cost after grant offsets (baseline $380K core build)
  const netInitialOutlay = Math.max(120_000, 380_000 - estimatedPublicGrantOffsetUsd);
  const cashPaybackMonths =
    netMonthlyEconomicValueUsd > 0
      ? Number((netInitialOutlay / netMonthlyEconomicValueUsd).toFixed(1))
      : 0;

  return {
    sovereignEnvelopeUsd,
    capitalCompressionRatio,
    annualCloudApiAvoidedUsd,
    annualToolConsolidationUsd,
    annualExceptionPayrollRecaptureUsd,
    estimatedPublicGrantOffsetUsd,
    totalAnnualEconomicValueUsd,
    netMonthlyEconomicValueUsd,
    cashPaybackMonths,
  };
}

export interface EpochEvalResult {
  accepted: boolean;
  httpStatus: 200 | 423;
  nextSystemEpoch: number;
  message: string;
}

/**
 * Authoritative HTTP 423 Epoch-Fenced E-Stop Gate:
 * ACCEPT if E_cmd > E_sys; REJECT (HTTP 423 Locked) if E_cmd <= E_sys.
 */
export function evaluateEpochCommand(
  cmdEpoch: number,
  sysEpoch: number
): EpochEvalResult {
  if (cmdEpoch > sysEpoch) {
    return {
      accepted: true,
      httpStatus: 200,
      nextSystemEpoch: cmdEpoch,
      message: `ACCEPT (HTTP 200) — Epoch advanced ${sysEpoch} → ${cmdEpoch}; producer halted & Vaara+SCITT receipt sealed.`,
    };
  }
  return {
    accepted: false,
    httpStatus: 423,
    nextSystemEpoch: sysEpoch,
    message: `REJECT (HTTP 423 Locked) — Stale/replayed epoch E_cmd=${cmdEpoch} <= E_sys=${sysEpoch}; failed closed.`,
  };
}

export interface DiscoveryPoint {
  minutes: number;
  novelFindingsPerHr: number;
  verifiedYieldPerHr: number;
  driftRiskPct: number;
  zone: 'Warm-Up' | 'Optimal 1–3 hr Window' | 'Context Saturation';
}

export function computeDiscoveryYield(minutes: number): DiscoveryPoint {
  const m = Math.max(30, Math.min(240, minutes));
  const dist = (m - 120) / 68;
  const bell = Math.exp(-0.5 * dist * dist);

  const novelFindingsPerHr = Number((0.85 + 2.2 * bell).toFixed(2));
  const verifiedYieldPerHr = Number((0.52 + 2.08 * bell).toFixed(2));

  let driftRiskPct: number;
  if (m <= 120) {
    driftRiskPct = Math.round(7 + ((m - 30) / 90) * 5);
  } else {
    const excess = (m - 120) / 120;
    driftRiskPct = Math.min(68, Math.round(12 + 52 * excess * excess));
  }

  const zone: DiscoveryPoint['zone'] =
    m < 60 ? 'Warm-Up' : m <= 180 ? 'Optimal 1–3 hr Window' : 'Context Saturation';

  return {
    minutes: m,
    novelFindingsPerHr,
    verifiedYieldPerHr,
    driftRiskPct,
    zone,
  };
}

export function computeKnowledgeRetentionPct(years: number, lambda = 0.18): number {
  return Number((Math.exp(-lambda * Math.max(0, years)) * 100).toFixed(1));
}

export type AppsScriptTier = 'consumer' | 'workspace';

export interface AppsScriptSimInputs {
  tier: AppsScriptTier;
  rowsPerRun: number;
  dailyRuns: number;
  useBulkBatching: boolean;
  useEdgeOffload: boolean;
  useCacheWriteThrough: boolean;
}

export interface AppsScriptSimResult {
  sheetIoCallsPerRun: number;
  ioReductionFactor: number;
  estimatedSingleRunSeconds: number;
  singleRunCapSeconds: number;
  singleRunBreach: boolean;
  dailyTriggerMinutes: number;
  dailyTriggerCapMinutes: number;
  dailyTriggerBreach: boolean;
  dailyPropertyWrites: number;
  status: 'Resilient' | 'Warning' | 'Quota Breach';
}

export function simulateAppsScriptQuota(inputs: AppsScriptSimInputs): AppsScriptSimResult {
  const rows = Math.max(50, Math.min(5000, inputs.rowsPerRun));
  const dailyRuns = Math.max(1, Math.min(2000, inputs.dailyRuns));

  const naiveIo = rows * 2;
  const sheetIoCallsPerRun = inputs.useBulkBatching ? 2 : naiveIo;
  const ioReductionFactor = Number((naiveIo / sheetIoCallsPerRun).toFixed(0));

  const ioSeconds = inputs.useBulkBatching ? 0.65 : rows * 0.28;
  const computeSeconds = inputs.useEdgeOffload ? 1.2 : rows * 0.045;
  const estimatedSingleRunSeconds = Number((ioSeconds + computeSeconds).toFixed(1));

  const singleRunCapSeconds = 360;
  const singleRunBreach = estimatedSingleRunSeconds > singleRunCapSeconds;

  const dailyTriggerMinutes = Number(((estimatedSingleRunSeconds * dailyRuns) / 60).toFixed(1));
  const dailyTriggerCapMinutes = inputs.tier === 'workspace' ? 360 : 90;
  const dailyTriggerBreach = dailyTriggerMinutes > dailyTriggerCapMinutes;

  const rawPropWrites = dailyRuns * (inputs.useBulkBatching ? 4 : Math.max(10, Math.round(rows / 10)));
  const dailyPropertyWrites = inputs.useCacheWriteThrough
    ? Math.max(4, Math.round(dailyRuns * 0.15))
    : rawPropWrites;

  let status: AppsScriptSimResult['status'] = 'Resilient';
  if (singleRunBreach || dailyTriggerBreach || dailyPropertyWrites > 50000) {
    status = 'Quota Breach';
  } else if (
    estimatedSingleRunSeconds > singleRunCapSeconds * 0.7 ||
    dailyTriggerMinutes > dailyTriggerCapMinutes * 0.7
  ) {
    status = 'Warning';
  }

  return {
    sheetIoCallsPerRun,
    ioReductionFactor,
    estimatedSingleRunSeconds,
    singleRunCapSeconds,
    singleRunBreach,
    dailyTriggerMinutes,
    dailyTriggerCapMinutes,
    dailyTriggerBreach,
    dailyPropertyWrites,
    status,
  };
}

export interface EdmondsonClassification {
  zone: 'Apathy Zone' | 'Comfort Zone' | 'Anxiety Zone' | 'Learning Zone';
  summary: string;
  prescription: string;
}

export function classifyEdmondsonZone(
  safety: number,
  standards: number
): EdmondsonClassification {
  const highSafety = safety >= 55;
  const highStandards = standards >= 55;

  if (highSafety && highStandards) {
    return {
      zone: 'Learning Zone',
      summary: 'Protected prohibitive voice, rapid error correction, and disciplined delivery (3.6x engagement).',
      prescription: 'Pair 4–6 hr Watch relays and 120-min Studio leases with monthly gainsharing and Goodhart Audits.',
    };
  }
  if (!highSafety && highStandards) {
    return {
      zone: 'Anxiety Zone',
      summary: 'Defensive silence, suppressed warnings, and hidden systemic risk under high-pressure targets.',
      prescription: 'Retire individual surveillance KPIs, cap Watch shifts at 4–6 hrs, and protect prohibitive voice.',
    };
  }
  if (highSafety && !highStandards) {
    return {
      zone: 'Comfort Zone',
      summary: 'High interpersonal warmth without measurable throughput or deterministic verification.',
      prescription: 'Introduce weekly 15–30m behavioral milestones and paired Incentive + Quality metrics.',
    };
  }
  return {
    zone: 'Apathy Zone',
    summary: 'Disengagement, cynicism, and low ownership across operations and leadership.',
    prescription: 'Rebuild Autonomy, Competence, and Relatedness (SDT) with competitive base pay and clear ownership.',
  };
}

export function computeVroomMotivation(e: number, i: number, v: number): number {
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  return Number((clamp(e) * clamp(i) * clamp(v) * 100).toFixed(1));
}

export interface ConsultationFormInput {
  fullName: string;
  workEmail: string;
  company: string;
  scopeId: string;
  notes: string;
}

export function validateConsultationForm(form: ConsultationFormInput): {
  valid: boolean;
  errors: Partial<Record<keyof ConsultationFormInput, string>>;
} {
  const errors: Partial<Record<keyof ConsultationFormInput, string>> = {};
  if (!form.fullName.trim() || form.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.workEmail.trim())) {
    errors.workEmail = 'Enter a valid work email address.';
  }
  if (!form.company.trim() || form.company.trim().length < 2) {
    errors.company = 'Enter your organization name.';
  }
  if (!form.scopeId.trim()) {
    errors.scopeId = 'Select an engagement scope.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export interface UnifiedClientState {
  economics: UnifiedEconomicsInputs;
  flaggedSemmIds: Array<SemmAudit['id']>;
  leaseMinutes: number;
  safetyScore: number;
  standardsScore: number;
  kpis: GoodhartKpiItem[];
  completedMilestoneIds: string[];
}

export function generateUnifiedBriefMarkdown(state: UnifiedClientState): string {
  const econ = computeUnifiedEconomics(state.economics);
  const lease = computeDiscoveryYield(state.leaseMinutes);
  const climate = classifyEdmondsonZone(state.safetyScore, state.standardsScore);
  const flagged = SEMM_AUDITS.filter((a) => state.flaggedSemmIds.includes(a.id));
  const totalMilestones = UNIFIED_ROLLOUT_PHASES.reduce(
    (sum, p) => sum + p.milestones.length,
    0
  );

  return [
    '# Veklom Sovereign — Unified Operational Readiness Brief',
    '',
    'Combines the $8M–$10M Sovereign-First Operational Blueprint with the Veklom Modular Command Factory.',
    '',
    '## 1. Unified CFO & Sovereign Unit Economics',
    `- Team Size: ${state.economics.headcount} operators`,
    `- Fragmented SaaS Systems: ${state.economics.fragmentedTools}`,
    `- Monthly Cloud AI Spend: $${state.economics.monthlyCloudAiUsd.toLocaleString()}`,
    `- Exception-Review Compression: ${state.economics.currentExceptionPct}% → ${state.economics.targetExceptionPct}%`,
    `- Sovereign Operational Envelope: $${(econ.sovereignEnvelopeUsd / 1_000_000).toFixed(2)}M (${econ.capitalCompressionRatio}x compression vs. $750M Roll-Up)`,
    `- Net Monthly Economic Value: $${econ.netMonthlyEconomicValueUsd.toLocaleString()} / mo ($${econ.totalAnnualEconomicValueUsd.toLocaleString()} / yr)`,
    `- Est. Public Reskilling Grant Offset: $${econ.estimatedPublicGrantOffsetUsd.toLocaleString()} (Est. Cash Payback: ${econ.cashPaybackMonths} mos)`,
    '',
    '## 2. Semmelweis Sieve Diagnosis',
    ...flagged.map((a) => `- **${a.id} (${a.title})**: ${a.intervention}`),
    ...(flagged.length === 0 ? ['- No SEMM flags selected yet.'] : []),
    '',
    '## 3. Dual-Lease Workforce & Human Systems',
    `- Studio Discovery Lease: ${lease.minutes} min (${lease.zone} · ${lease.verifiedYieldPerHr} verified/hr · ${lease.driftRiskPct}% drift)`,
    `- Edmondson Climate: **${climate.zone}** (Safety ${state.safetyScore}, Standards ${state.standardsScore})`,
    `- Goodhart KPI Partition (${state.kpis.length} metrics):`,
    ...state.kpis.map((k) => `  - [${k.classification.toUpperCase()}] ${k.metric} — ${k.counterbalance}`),
    '',
    '## 4. 3-Phase Unified Rollout Readiness',
    `- Completed Milestones: ${state.completedMilestoneIds.length} / ${totalMilestones}`,
    ...UNIFIED_ROLLOUT_PHASES.map((p) => {
      const done = p.milestones.filter((m) => state.completedMilestoneIds.includes(m.id)).length;
      return `  - ${p.phase} (${p.horizon}): ${done}/${p.milestones.length} complete`;
    }),
    '',
  ].join('\n');
}

export interface EscalatedDecision {
  id: string;
  epoch: number;
  sourceApp: string;
  summary: string;
  confidencePct: number;
  reason: string;
  status: 'Pending Watch Review' | 'Approved (Vaara Sealed)' | 'Halted (HTTP 423)';
}

export interface ManagerCycleSummary {
  nextEpoch: number;
  autonomousActionsExecuted: number;
  activeAppCount: number;
  escalatedDecision: EscalatedDecision | null;
  receiptDigest: string;
}

export function runManagerCycle(
  enabledAppIds: string[],
  currentEpoch: number,
  injectEdgeException: boolean
): ManagerCycleSummary {
  const nextEpoch = currentEpoch + 1;
  const activeAppCount = Math.max(1, enabledAppIds.length);
  const autonomousActionsExecuted = activeAppCount * 32;
  const hexTag = ((nextEpoch * 2654435761) >>> 0).toString(16).padStart(8, '0');
  const receiptDigest = `scitt:sha256:${hexTag}…e${nextEpoch}`;

  if (!injectEdgeException) {
    return {
      nextEpoch,
      autonomousActionsExecuted,
      activeAppCount,
      escalatedDecision: null,
      receiptDigest,
    };
  }

  return {
    nextEpoch,
    autonomousActionsExecuted: Math.max(1, autonomousActionsExecuted - 1),
    activeAppCount,
    receiptDigest,
    escalatedDecision: {
      id: `esc-${nextEpoch}`,
      epoch: nextEpoch,
      sourceApp: enabledAppIds.includes('app-settlement')
        ? 'ERP & Payment Rails'
        : 'Local Sovereign Compute',
      summary:
        'Cross-border vendor settlement batch ($142,800) exceeded Zone 1 autonomous spend ceiling by 14%.',
      confidencePct: 81.4,
      reason: 'Zone 1 Admin-Pinned Spend Cap + EU AI Act Art. 14(4)(b) boundary check',
      status: 'Pending Watch Review',
    },
  };
}

