import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPencilCursorCss,
  canDeleteOrHideCapsule,
  canTierAuthorizeOrder,
  cloneCapsuleInstance,
  compileShiftHandoverDigest,
  computeMagneticBuses,
  computeManualBusEdge,
  createDefaultCapsules,
  downsampleLttb,
  exportWorkspaceBlueprint,
  parseWorkspaceBlueprint,
} from './spatialFactory';

test('Zone 1 Admin-Pinned capsules cannot be deleted or hidden', () => {
  const capsules = createDefaultCapsules();
  const estop = capsules.find((c) => c.id === 'zone1-estop');
  const appsScript = capsules.find((c) => c.id === 'cap-apps-script');

  assert.ok(estop && appsScript);
  assert.equal(canDeleteOrHideCapsule(estop), false);
  assert.equal(canDeleteOrHideCapsule(appsScript), true);
});

test('Magnetic orthogonal bus wiring snaps capsules within 195px and drops distant ones', () => {
  const capsules = createDefaultCapsules();
  const initialEdges = computeMagneticBuses(capsules, 195);
  assert.ok(initialEdges.length >= 4, 'Default layout should magnetically wire adjacent capsules');
  assert.ok(
    initialEdges.every((e) => e.distancePx <= 195 && e.path.startsWith('M ')),
    'Every bus must be an orthogonal SVG path within 195px'
  );

  // Move cap-apps-script 500px further right so it snaps loose
  const moved = capsules.map((c) => (c.id === 'cap-apps-script' ? { ...c, x: c.x + 500 } : c));
  const movedEdges = computeMagneticBuses(moved, 195);
  assert.equal(
    movedEdges.some((e) => e.fromId === 'cap-apps-script' || e.toId === 'cap-apps-script'),
    false,
    'Distant capsule beyond 195px must detach its magnetic bus'
  );
});

test('Clone capsule creates flipped Slot A/B clone while preserving Zone 1 integrity', () => {
  const capsules = createDefaultCapsules();
  const source = capsules.find((c) => c.id === 'cap-perimeter');
  assert.ok(source);
  const cloned = cloneCapsuleInstance(capsules, 'cap-perimeter', 1440);
  assert.ok(cloned);
  assert.equal(cloned.kind, 'cap-perimeter');
  assert.equal(cloned.slot, 'B');
  assert.equal(cloned.cloneOf, 'cap-perimeter');
  assert.ok(cloned.x > source.x && cloned.y > source.y);
});

test('Ink-aware 3D pencil cursor pins graphite tip at (3, 32) with safe hex fallback', () => {
  const cursor = buildPencilCursorCss('#FBBF24');
  assert.ok(cursor.startsWith('url("data:image/svg+xml,'));
  assert.ok(cursor.endsWith(') 3 32, crosshair'));
  assert.ok(cursor.includes(encodeURIComponent('#FBBF24')));

  const fallback = buildPencilCursorCss('not-a-color');
  assert.ok(fallback.includes(encodeURIComponent('#38BDF8')));
});

test('Workspace blueprint JSON export/import restores state and enforces Zone 1 non-hidden lock', () => {
  const capsules = createDefaultCapsules().map((c) =>
    c.zone === 1 ? { ...c, hidden: true } : c
  );
  const raw = exportWorkspaceBlueprint({
    pack: 'payments',
    theme: 'blueprint-steel',
    mode: 'studio',
    capsules,
    annotations: [],
  });
  const parsed = parseWorkspaceBlueprint(raw);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.blueprint.theme, 'blueprint-steel');
    assert.equal(parsed.blueprint.pack, 'payments');
    const z1 = parsed.blueprint.capsules.filter((c) => c.zone === 1);
    assert.equal(z1.length, 2);
    assert.ok(z1.every((c) => c.hidden === false), 'Imported Zone 1 capsules must never be hidden');
  }

  const bad = parseWorkspaceBlueprint('{"version":"legacy"}');
  assert.equal(bad.ok, false);
});

test('Operator Tier 1-3 authority ceilings gate high-value approvals and HTTP 423 E-Stops', () => {
  assert.equal(canTierAuthorizeOrder('tier-1', 18000, 'approve').allowed, true);
  assert.equal(canTierAuthorizeOrder('tier-1', 142800, 'approve').allowed, false);
  assert.equal(canTierAuthorizeOrder('tier-1', 1000, 'halt').allowed, false);
  assert.equal(canTierAuthorizeOrder('tier-2', 85000, 'approve').allowed, true);
  assert.equal(canTierAuthorizeOrder('tier-2', 142800, 'approve').allowed, false);
  assert.equal(canTierAuthorizeOrder('tier-3', 500000, 'approve').allowed, true);
  assert.equal(canTierAuthorizeOrder('tier-3', 500000, 'halt').allowed, true);
});

test('LTTB downsampling compresses high-frequency stream while preserving sharp spike peak', () => {
  const raw = new Float32Array(1000);
  for (let i = 0; i < raw.length; i += 1) {
    raw[i] = Math.sin(i * 0.05) * 10;
  }
  raw[512] = 98.5; // sharp anomaly spike
  const compressed = downsampleLttb(raw, 60);
  assert.equal(compressed.length, 60);
  assert.ok(Math.max(...compressed) >= 98.0, 'LTTB must preserve sharp telemetry spikes');
});

test('Manual orthogonal bus edge and Follow-the-Sun handover digest build cleanly', () => {
  const capsules = createDefaultCapsules();
  const edge = computeManualBusEdge(capsules[0], capsules[2]);
  assert.ok(edge.path.startsWith('M ') && edge.id.startsWith('manual::'));

  const digest = compileShiftHandoverDigest({
    fromRegion: 'EMEA',
    toRegion: 'AMER',
    epoch: 1410,
    activePhase: 'discover',
    tier: 'tier-3',
    totalResources: 5,
    escalatedCount: 1,
    receiptCount: 4,
  });
  assert.ok(digest.includes('EMEA → AMER'));
  assert.ok(digest.includes('E_sys 1410'));
  assert.ok(digest.includes('VeklomAuthorityGate.sol'));
});
