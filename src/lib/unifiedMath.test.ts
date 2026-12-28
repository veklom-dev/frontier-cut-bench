import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_GOODHART_KPIS,
  PQC_PROFILES,
  SEMM_AUDITS,
  SEQLOCK_BENCHMARK,
  STRUCTURAL_ISOMORPHISMS,
  TRUST_LAYERS,
  UNIFIED_COMPARISON,
  UNIFIED_RECEIPTS,
  UNIFIED_ROLLOUT_PHASES,
} from '../data/unifiedData';
import {
  classifyEdmondsonZone,
  computeDiscoveryYield,
  computeKnowledgeRetentionPct,
  computeUnifiedEconomics,
  computeVroomMotivation,
  evaluateEpochCommand,
  generateUnifiedBriefMarkdown,
  runManagerCycle,
  simulateAppsScriptQuota,
  validateConsultationForm,
} from './unifiedMath';

test('unified blueprint datasets preserve exact source counts and invariants', () => {
  assert.equal(UNIFIED_COMPARISON.length, 6);
  assert.equal(SEQLOCK_BENCHMARK.length, 5);
  assert.equal(UNIFIED_RECEIPTS.length, 6);
  assert.equal(PQC_PROFILES.length, 3);
  assert.equal(TRUST_LAYERS.length, 4);
  assert.equal(SEMM_AUDITS.length, 5);
  assert.equal(STRUCTURAL_ISOMORPHISMS.length, 9);
  assert.equal(UNIFIED_ROLLOUT_PHASES.length, 3);
});

test('unified CFO economics blends sovereign envelope with exception-rate payroll recapture', () => {
  const base = computeUnifiedEconomics({
    headcount: 80,
    fragmentedTools: 16,
    monthlyCloudAiUsd: 70000,
    currentExceptionPct: 18,
    targetExceptionPct: 6,
  });
  const noReduction = computeUnifiedEconomics({
    headcount: 80,
    fragmentedTools: 16,
    monthlyCloudAiUsd: 70000,
    currentExceptionPct: 18,
    targetExceptionPct: 18,
  });

  assert.ok(base.sovereignEnvelopeUsd >= 8_000_000 && base.sovereignEnvelopeUsd <= 10_000_000);
  assert.ok(base.annualExceptionPayrollRecaptureUsd > 0);
  assert.equal(noReduction.annualExceptionPayrollRecaptureUsd, 0);
  assert.ok(base.netMonthlyEconomicValueUsd > noReduction.netMonthlyEconomicValueUsd);
  assert.ok(base.cashPaybackMonths > 0 && base.cashPaybackMonths < 12);
});

test('epoch-fenced HTTP 423 E-stop accepts strictly newer epochs and rejects stale replays', () => {
  const ok = evaluateEpochCommand(1411, 1410);
  assert.equal(ok.accepted, true);
  assert.equal(ok.httpStatus, 200);
  assert.equal(ok.nextSystemEpoch, 1411);

  const stale = evaluateEpochCommand(1410, 1411);
  assert.equal(stale.accepted, false);
  assert.equal(stale.httpStatus, 423);
  assert.equal(stale.nextSystemEpoch, 1411);

  const equal = evaluateEpochCommand(1411, 1411);
  assert.equal(equal.accepted, false);
  assert.equal(equal.httpStatus, 423);
});

test('discovery yield peaks at 120m and retention matches 63.8% at 2.5 years', () => {
  const peak = computeDiscoveryYield(120);
  assert.equal(peak.novelFindingsPerHr, 3.05);
  assert.equal(peak.verifiedYieldPerHr, 2.6);
  assert.equal(peak.driftRiskPct, 12);
  assert.equal(computeKnowledgeRetentionPct(2.5), 63.8);
});

test('Apps Script quota simulator models 2,000 -> 2 I/O reduction accurately', () => {
  const naive = simulateAppsScriptQuota({
    tier: 'consumer',
    rowsPerRun: 1000,
    dailyRuns: 40,
    useBulkBatching: false,
    useEdgeOffload: false,
    useCacheWriteThrough: false,
  });
  assert.equal(naive.sheetIoCallsPerRun, 2000);
  assert.equal(naive.status, 'Quota Breach');

  const decoupled = simulateAppsScriptQuota({
    tier: 'workspace',
    rowsPerRun: 1000,
    dailyRuns: 40,
    useBulkBatching: true,
    useEdgeOffload: true,
    useCacheWriteThrough: true,
  });
  assert.equal(decoupled.sheetIoCallsPerRun, 2);
  assert.equal(decoupled.ioReductionFactor, 1000);
  assert.equal(decoupled.status, 'Resilient');
});

test('Edmondson classifier, Vroom motivation, validation, and unified markdown brief work cleanly', () => {
  assert.equal(classifyEdmondsonZone(80, 82).zone, 'Learning Zone');
  assert.equal(classifyEdmondsonZone(30, 82).zone, 'Anxiety Zone');
  assert.equal(computeVroomMotivation(0.85, 0.9, 0.85), 65.0);

  const invalid = validateConsultationForm({
    fullName: '',
    workEmail: 'bad',
    company: '',
    scopeId: '',
    notes: '',
  });
  assert.equal(invalid.valid, false);

  const md = generateUnifiedBriefMarkdown({
    economics: {
      headcount: 85,
      fragmentedTools: 16,
      monthlyCloudAiUsd: 75000,
      currentExceptionPct: 18,
      targetExceptionPct: 6,
    },
    flaggedSemmIds: ['SEMM-02', 'SEMM-05'],
    leaseMinutes: 120,
    safetyScore: 78,
    standardsScore: 84,
    kpis: INITIAL_GOODHART_KPIS,
    completedMilestoneIds: ['up1-1'],
  });
  assert.ok(md.includes('Veklom Sovereign'));
  assert.ok(md.includes('18% → 6%'));
  assert.ok(md.includes('1 / 12'));
});

test('local AI corporate manager advances epochs autonomously and escalates only boundary exceptions', () => {
  const nominal = runManagerCycle(['app-workspace', 'app-inference', 'app-settlement'], 1410, false);
  assert.equal(nominal.nextEpoch, 1411);
  assert.equal(nominal.autonomousActionsExecuted, 96);
  assert.equal(nominal.escalatedDecision, null);
  assert.ok(nominal.receiptDigest.startsWith('scitt:sha256:'));

  const edge = runManagerCycle(['app-workspace', 'app-inference', 'app-settlement'], 1411, true);
  assert.equal(edge.nextEpoch, 1412);
  assert.ok(edge.escalatedDecision !== null);
  assert.equal(edge.escalatedDecision?.status, 'Pending Watch Review');
  assert.equal(edge.escalatedDecision?.sourceApp, 'ERP & Payment Rails');
});

