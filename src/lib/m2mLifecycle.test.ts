import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  createM2mEngine,
  generateAppsScriptBundle,
  getJitToolsForPhase,
  isToolAllowedInPhase,
} from './m2mLifecycle.ts';

test('JIT WebMCP tool gating exposes ONLY phase-appropriate tools and refuses out-of-phase execution (HTTP 403)', () => {
  const discoverTools = getJitToolsForPhase('discover').map((t) => t.name);
  assert.ok(discoverTools.includes('veklom_list_resources'));
  assert.ok(discoverTools.includes('veklom_run_semm_sieve'));
  assert.equal(discoverTools.includes('veklom_execute_permit'), false);
  assert.equal(isToolAllowedInPhase('veklom_execute_permit', 'discover'), false);
  assert.equal(isToolAllowedInPhase('veklom_execute_permit', 'execute'), true);

  const engine = createM2mEngine();
  const blocked = engine.invokeWebMcpTool('veklom_execute_permit', { resourceId: 'ord-1002' });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.status, 403);
  assert.match(blocked.error ?? '', /TOOL_NOT_IN_ACTIVE_PHASE/);
});

test('Complete 6-stage M2M lifecycle runs end-to-end through JIT WebMCP tools with SCITT/Vaara/Sello receipts', () => {
  const engine = createM2mEngine();

  // 1. Discover
  const d = engine.invokeWebMcpTool('veklom_run_semm_sieve');
  assert.equal(d.ok, true);

  // 2. Plan -> Draft Order
  engine.setPhase('plan');
  const drafted = engine.invokeWebMcpTool('veklom_draft_order', {
    title: 'Automated RISC-V Inference Node Patch',
    app: 'Build & Cartridge Factory',
    amountUsd: 12000,
  });
  assert.equal(drafted.ok, true);
  assert.equal(drafted.status, 201);
  const newOrderId = (drafted.result as { id: string }).id;

  // 3. Verify -> KV-PRM
  engine.setPhase('verify');
  const verified = engine.invokeWebMcpTool('veklom_verify_kv_prm', { resourceId: newOrderId });
  assert.equal(verified.ok, true);
  assert.equal(verified.receipt?.kind, 'VAARA_DECISION');

  // 4. Execute -> ConsequencePermit (0x51) + Sello HPKE
  engine.setPhase('execute');
  const executed = engine.invokeWebMcpTool('veklom_execute_permit', { resourceId: newOrderId });
  assert.equal(executed.ok, true);
  assert.equal(executed.receipt?.kind, 'SELLO_HPKE_WITNESS');
  assert.ok((executed.receipt?.wireBytes ?? 0) > 0);
  assert.match(executed.receipt?.digest ?? '', /^sha256:[0-9a-f]{64}$/);
  assert.equal(engine.verifyReceiptChain().valid, true);

  // 5. Escalate -> Human Watch HTTP 423 override check (stale rejected, fresh accepted)
  engine.setPhase('escalate');
  const stale = engine.invokeWebMcpTool('veklom_watch_override_423', {
    resourceId: 'ord-1003',
    decision: 'halt',
    cmdEpoch: 1410,
  });
  assert.equal(stale.ok, false);
  assert.equal(stale.status, 423);

  const fresh = engine.invokeWebMcpTool('veklom_watch_override_423', {
    resourceId: 'ord-1003',
    decision: 'approve',
    cmdEpoch: engine.getLifecycleSnapshot().epoch + 1,
  });
  assert.equal(fresh.ok, true);

  // 6. Archive -> SCITT RFC 9942 Handover Digest
  engine.setPhase('archive');
  const archived = engine.invokeWebMcpTool('veklom_seal_scitt_handover', { shiftRegion: 'EMEA' });
  assert.equal(archived.ok, true);
  assert.equal(archived.receipt?.kind, 'SCITT_RFC9942');
});

test('Full-maturity GET ETag, Idempotency-Key, VCP Erasure DELETE, and Google Apps Script batch connector work cleanly', () => {
  const engine = createM2mEngine();
  const etagBefore = engine.computeCollectionEtag();

  // Idempotent create
  const c1 = engine.createResource(
    { title: 'Telemetry Calibration', app: 'Local Sovereign Compute', amountUsd: 4000 },
    'idem-key-1'
  );
  const c2 = engine.createResource(
    { title: 'Telemetry Calibration', app: 'Local Sovereign Compute', amountUsd: 4000 },
    'idem-key-1'
  );
  assert.equal(c1.ok, true);
  assert.equal(c2.ok, true);
  if (c1.ok && c2.ok) {
    assert.equal(c1.data.id, c2.data.id);
    assert.equal(c2.idempotentReplay, true);
  }
  assert.notEqual(engine.computeCollectionEtag(), etagBefore);

  // VCP Erasure DELETE (append-only GDPR digest-only tombstone)
  if (c1.ok) {
    const del = engine.deleteResourceVcpErasure(c1.data.id);
    assert.equal(del.ok, true);
    if (del.ok) {
      assert.equal(del.data.status, 'erased');
      assert.equal(del.receipt.kind, 'VCP_ERASURE');
    }
  }

  // Google Apps Script bulk batch webhook (2 Sheet I/O calls, < 100KB CacheService safe)
  const batch = engine.processAppsScriptBatch(
    {
      spreadsheetId: 'sheet-abc-123',
      sheetName: 'Q1_Ops',
      rows: [
        ['Vendor Invoice #882', 'ERP & Payment Rails', 22000],
        ['CapEx Hardware Purchase', 'ERP & Payment Rails', 165000],
      ],
    },
    'gas-batch-1'
  );
  assert.equal(batch.ok, true);
  if (batch.ok) {
    assert.equal(batch.data.processedCount, 2);
    assert.equal(batch.data.escalatedCount, 1);
    assert.equal(batch.data.sheetIoCallsUsed, 2);
    assert.equal(batch.data.cacheTtlSeconds, 21600);
    assert.ok(batch.data.payloadBytes < 100_000);
  }

  // Apps Script generated bundle preserves @OnlyCurrentDoc, getValues/setValues, CacheService, and ETag GET
  const bundle = generateAppsScriptBundle('https://sovereign.example.com/');
  assert.match(bundle.codeGs, /@OnlyCurrentDoc/);
  assert.match(bundle.codeGs, /getValues\(\)/);
  assert.match(bundle.codeGs, /setValues\(/);
  assert.match(bundle.codeGs, /CacheService\.getScriptCache\(\)/);
  assert.match(bundle.codeGs, /If-None-Match/);
  assert.match(bundle.manifestJson, /spreadsheets\.currentonly/);
});

test('Persistent ledger survives restarts, preserves idempotency, and detects receipt tampering', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'veklom-ledger-test-'));
  const stateFile = path.join(dir, 'ledger.json');
  try {
    const engine1 = createM2mEngine({ stateFile, seed: false });
    assert.equal(engine1.listResources().total, 0);

    const created = engine1.createResource(
      { title: 'Persistent Node Rollout', app: 'Local Sovereign Compute', amountUsd: 9500 },
      'persist-idem-1'
    );
    assert.equal(created.ok, true);
    const epochAfterCreate = engine1.getMetrics().epoch;

    // Reload from disk into a fresh engine instance
    const engine2 = createM2mEngine({ stateFile, seed: false });
    assert.equal(engine2.listResources().total, 1);
    assert.equal(engine2.getMetrics().epoch, epochAfterCreate);
    assert.equal(engine2.verifyReceiptChain().valid, true);

    // Idempotency key survives restart
    const replay = engine2.createResource(
      { title: 'Persistent Node Rollout', app: 'Local Sovereign Compute', amountUsd: 9500 },
      'persist-idem-1'
    );
    assert.equal(replay.ok, true);
    if (replay.ok) {
      assert.equal(replay.idempotentReplay, true);
    }

    // Tampering with persisted receipt is detected by verifyReceiptChain()
    const raw = JSON.parse(readFileSync(stateFile, 'utf8'));
    raw.receipts[0].actor = 'Tampered Actor';
    writeFileSync(stateFile, JSON.stringify(raw), 'utf8');

    const engine3 = createM2mEngine({ stateFile, seed: false });
    const check = engine3.verifyReceiptChain();
    assert.equal(check.valid, false);
    assert.equal(check.brokenAtSeq, raw.receipts[0].seq);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
