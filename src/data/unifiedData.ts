export interface UnifiedComparisonRow {
  dimension: string;
  legacy: string;
  unified: string;
  quantifiedGain: string;
}

export type CanvasThemeId = 'alabaster' | 'drafting-green' | 'blueprint-steel' | 'obsidian';

export interface CanvasThemeSpec {
  id: CanvasThemeId;
  name: string;
  isDark: boolean;
  bgClass: string;
  gridStyle: string;
}

export type VerticalPackId = 'sre' | 'payments' | 'ai-fleet';

export interface SpatialCapsuleSpec {
  id: string;
  title: string;
  zone: 'Zone 1 · Admin-Pinned' | 'Zone 2 · Bounded';
  pinned?: boolean;
  packRelevance: Record<
    VerticalPackId,
    {
      slotALabel: string;
      slotAMetrics: Array<{ k: string; v: string }>;
      slotBLabel: string;
      slotBState: string;
      slotBStatus: 'Nominal' | 'Watch' | 'Sealed';
    }
  >;
}

export interface SeqlockBenchmarkRow {
  metric: string;
  legacyJson: string;
  seqlockSab: string;
  impact: string;
}

export interface IsaOrderingRow {
  arch: string;
  model: string;
  primitives: string;
  mechanism: string;
}

export interface UnifiedReceiptRow {
  id: string;
  origin: 'Seqlock Core' | 'Neuralese Core' | 'Trust Layer';
  role: string;
  status: string;
  latency: string;
  efficiency: string;
}

export interface EcosystemEntity {
  id: string;
  name: string;
  category: 'sovereign' | 'contrast';
  valuation: string;
  primitive: string;
  role: string;
}

export interface TransportBoundaryRow {
  channel: string;
  regime: string;
  permitted: string;
  prohibited: string;
}

export interface PqcAlgorithmProfile {
  id: 'ml-dsa-65' | 'slh-dsa-128s' | 'slh-dsa-256s';
  name: string;
  standard: string;
  publicKeyBytes: number;
  signatureBytes: number;
  latencyRange: string;
  stackHeadroom: string;
  routingRole: string;
  note: string;
}

export interface TrustProtocolCard {
  id: string;
  name: string;
  standard: string;
  overhead: string;
  mechanism: string;
  threatSolved: string;
}

export interface EuAiActMapping {
  article: string;
  mandate: string;
  veklomMechanism: string;
}

export interface SemmAudit {
  id: 'SEMM-01' | 'SEMM-02' | 'SEMM-03' | 'SEMM-04' | 'SEMM-05';
  title: string;
  dogma: string;
  physicalInvariant: string;
  intervention: string;
  metric: string;
  annualLeakageUsd: number;
}

export interface StructuralIsomorphism {
  id: string;
  name: string;
  domain: 'Network' | 'Authority' | 'Isolation' | 'Memory' | 'Verification';
  precedent: string;
  mechanism: string;
  invariant: string;
}

export type MetricClass = 'sensor' | 'control' | 'incentive';

export interface GoodhartKpiItem {
  id: string;
  metric: string;
  classification: MetricClass;
  counterbalance: string;
  gamingRisk40Pct: string;
}

export interface UnifiedRolloutPhase {
  id: string;
  phase: string;
  horizon: string;
  title: string;
  gate: string;
  milestones: Array<{ id: string; label: string }>;
}

export interface EngagementScope {
  id: string;
  audience: string;
  name: string;
  timeline: string;
  investment: string;
  summary: string;
  deliverables: string[];
}

export const UNIFIED_COMPARISON: UnifiedComparisonRow[] = [
  {
    dimension: 'Capital & Compute Custody',
    legacy: '$750M+ SaaS roll-up (45+ acquisitions) + metered cloud APIs with external telemetry leakage',
    unified: '$8M–$10M sovereign envelope running Cohere 2-GPU North, Tenstorrent RISC-V, and Tailscale WireGuard mesh',
    quantifiedGain: '75x–93x capital compression',
  },
  {
    dimension: 'Operator Interface Paradigm',
    legacy: 'Rigid navbars, nested tabs, CRUD tables; React JSON IPC stalls at 120–450 ms P99',
    unified: 'Zero-tab spatial stage with movable capsules, Clone + A/B flipping, and 28-second 3-click onboarding',
    quantifiedGain: '60-second white-labeling',
  },
  {
    dimension: 'Telemetry & Verification Core',
    legacy: 'JSON postMessage heap churn (142.8 MB/s GC) + quadratic O(d·L²) post-hoc text checks',
    unified: '64B cache-aligned Seqlock SAB (RCPT-1410) + O(d·L) KV-PRM latent proof cache (RCPT-1419)',
    quantifiedGain: '1.12 ms P99 · 6.3 ms proof · 0% drift',
  },
  {
    dimension: 'External Transport Boundaries',
    legacy: 'Monolithic Apps Script / middleware polling exhausting 6-min caps and 10-RPC queues',
    unified: 'WebTransport + Seqlock hot path; decoupled @OnlyCurrentDoc Apps Script intake; isolated <=1 b/s CQC probes',
    quantifiedGain: '1,000x Workspace I/O drop (2,000 → 2)',
  },
  {
    dimension: 'Cryptographic & Sandbox Trust',
    legacy: 'Machine-bound HSMs vulnerable to VM snapshot cloning; self-logged agent trails; rwlock stalls',
    unified: 'HTTP 423 epoch E-Stop, lock-free RCU/EBR PQC, SCITT (RFC 9942), Vaara, Sello HPKE, and 2cVM (SEV-SNP + Wasm)',
    quantifiedGain: '6.18% 2cVM overhead · <100 ms rotation',
  },
  {
    dimension: 'Workforce Cadence & Safety',
    legacy: '8–10 hr monitoring fatigue (8.4–9.1 hr AI sprawl), individual commissions, and surveillance KPIs',
    unified: '4–6 hr Watch Mode relays + 120-min Studio discovery leases + Learning Zone safety + Goodhart Audits',
    quantifiedGain: '3.6x engagement · -71% burnout · 18%→6% review',
  },
];

export const CANVAS_THEMES: CanvasThemeSpec[] = [
  {
    id: 'alabaster',
    name: 'Alabaster Minimal',
    isDark: false,
    bgClass: 'bg-[#FAFAFA] text-[#09090B]',
    gridStyle:
      'radial-gradient(circle, rgba(15, 23, 42, 0.14) 1px, transparent 1px), linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
  },
  {
    id: 'drafting-green',
    name: 'Drafting Green',
    isDark: true,
    bgClass: 'bg-[#0F1F1C] text-[#ECFDF5]',
    gridStyle:
      'radial-gradient(circle, rgba(167, 243, 208, 0.18) 1px, transparent 1px), linear-gradient(to right, rgba(167, 243, 208, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(167, 243, 208, 0.06) 1px, transparent 1px)',
  },
  {
    id: 'blueprint-steel',
    name: 'Blueprint Steel',
    isDark: true,
    bgClass: 'bg-[#0F1B2D] text-[#EFF6FF]',
    gridStyle:
      'radial-gradient(circle, rgba(147, 197, 253, 0.2) 1px, transparent 1px), linear-gradient(to right, rgba(147, 197, 253, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(147, 197, 253, 0.07) 1px, transparent 1px)',
  },
  {
    id: 'obsidian',
    name: 'Clean Obsidian',
    isDark: true,
    bgClass: 'bg-[#111215] text-[#F4F4F5]',
    gridStyle:
      'radial-gradient(circle, rgba(255, 255, 255, 0.14) 1px, transparent 1px), linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
  },
];

export const VERTICAL_PACKS: Array<{
  id: VerticalPackId;
  name: string;
  feedProtocol: string;
  summary: string;
}> = [
  {
    id: 'sre',
    name: 'SRE Over-Night Watch',
    feedProtocol: 'OpenTelemetry traces + Seqlock SAB',
    summary: 'Follow-the-Sun incident triage with automated handover digests and zero-copy dependency manifolds.',
  },
  {
    id: 'payments',
    name: 'Payment Rails Control',
    feedProtocol: 'ISO 20022 + FIX settlement feeds',
    summary: 'Deterministic settlement monitoring with Vaara backLink pairs and HTTP 423 circuit breakers.',
  },
  {
    id: 'ai-fleet',
    name: 'AI Worker Fleet Command',
    feedProtocol: 'WebTransport + KV-PRM + Sello HPKE',
    summary: 'Tracks token velocity, 6.3 ms latent verification, and 8T SRAM CIM perimeter attestation.',
  },
];

export const SPATIAL_CAPSULES: SpatialCapsuleSpec[] = [
  {
    id: 'cap-seqlock',
    title: 'Seqlock SAB Telemetry Bus',
    zone: 'Zone 2 · Bounded',
    packRelevance: {
      sre: {
        slotALabel: 'Slot A · Raw Worker Telemetry',
        slotAMetrics: [
          { k: 'Ingest Rate', v: '100,000 /s' },
          { k: 'P99 Latency', v: '1.12 ms' },
          { k: 'V8 GC Churn', v: '0.00 MB/s' },
          { k: 'Cache Line', v: '64B Isolated' },
        ],
        slotBLabel: 'Slot B · Watch Relay Cue',
        slotBState: 'OTel trace bus steady — 0% frame tearing across 19 channels.',
        slotBStatus: 'Nominal',
      },
      payments: {
        slotALabel: 'Slot A · FIX / ISO 20022 Bus',
        slotAMetrics: [
          { k: 'Frame Rate', v: '100,000 /s' },
          { k: 'P50 Read', v: '500 µs' },
          { k: 'Lock Cost', v: '5 µs atomic' },
          { k: 'Timestamp', v: 'BigInt64' },
        ],
        slotBLabel: 'Slot B · Settlement Cue',
        slotBState: 'Settlement stream synchronized — zero queue backpressure.',
        slotBStatus: 'Nominal',
      },
      'ai-fleet': {
        slotALabel: 'Slot A · WebTransport Stream',
        slotAMetrics: [
          { k: 'KV-PRM Proof', v: '4.6 ms' },
          { k: 'Proof Cache', v: '6.3 ms (-85%)' },
          { k: '8T SRAM CIM', v: '2.4 ns / 94.4%' },
          { k: 'Seed Drift', v: '0.00%' },
        ],
        slotBLabel: 'Slot B · Fleet Cue',
        slotBState: '24 cartridges nominal — zero hallucination escalation.',
        slotBStatus: 'Nominal',
      },
    },
  },
  {
    id: 'cap-perimeter',
    title: 'Sovereign Perimeter & 2cVM',
    zone: 'Zone 2 · Bounded',
    packRelevance: {
      sre: {
        slotALabel: 'Slot A · PQC & Containment',
        slotAMetrics: [
          { k: 'WireGuard Mesh', v: 'Tailscale ZT' },
          { k: 'PQC VTable', v: 'ML-DSA-65 RCU' },
          { k: '2cVM Overhead', v: '6.18% total' },
          { k: 'Kill Time', v: '<0.8 ms' },
        ],
        slotBLabel: 'Slot B · Perimeter Cue',
        slotBState: 'Landlock LSM & AMD SEV-SNP enclave attested with zero drift.',
        slotBStatus: 'Sealed',
      },
      payments: {
        slotALabel: 'Slot A · SCITT & Sello Notary',
        slotAMetrics: [
          { k: 'COSE Receipt', v: 'RFC 9942' },
          { k: 'Sello Sign1', v: '467 B / 0.45ms' },
          { k: 'Vaara Link', v: 'Contiguous' },
          { k: 'Epoch Fence', v: 'VCHIP-X-001' },
        ],
        slotBLabel: 'Slot B · Notary Cue',
        slotBState: 'All settlement actions witness-cosigned and gap-verified.',
        slotBStatus: 'Sealed',
      },
      'ai-fleet': {
        slotALabel: 'Slot A · IEEE 2874 & Attestation',
        slotAMetrics: [
          { k: 'KEM / Sig', v: 'ML-KEM-1024' },
          { k: 'Cipher', v: 'AES-256-GCM' },
          { k: '2cVM Wasm', v: '5.36% + 0.77%' },
          { k: 'AISS Chain', v: 'v2.0 VDR' },
        ],
        slotBLabel: 'Slot B · Trust Cue',
        slotBState: 'Mutual sandbox boundaries locked via Commitment Manifest.',
        slotBStatus: 'Sealed',
      },
    },
  },
  {
    id: 'cap-lease',
    title: 'Dual-Lease & EU AI Act Oversight',
    zone: 'Zone 2 · Bounded',
    packRelevance: {
      sre: {
        slotALabel: 'Slot A · Relay & Art. 14 Audit',
        slotAMetrics: [
          { k: 'Watch Shift', v: '4–6 hr Relay' },
          { k: 'Studio Cap', v: '120 min Peak' },
          { k: 'Review Rate', v: '6.0% (vs 18%)' },
          { k: 'EU AI Act', v: 'Art. 12/13/14' },
        ],
        slotBLabel: 'Slot B · Shift Handover Cue',
        slotBState: 'EMEA → AMER handover digest compiled; operator fatigue low.',
        slotBStatus: 'Watch',
      },
      payments: {
        slotALabel: 'Slot A · Competency & Controls',
        slotAMetrics: [
          { k: 'Operator Tier', v: 'Tier 3 Sign-Off' },
          { k: 'Exception Rate', v: '6.0% Target' },
          { k: 'GDPR Trail', v: 'VCP ERASURE' },
          { k: 'Bias Check', v: 'Art. 14(4)(b)' },
        ],
        slotBLabel: 'Slot B · Oversight Cue',
        slotBState: 'Confidence distributions visible; 100% Art. 14 traceability.',
        slotBStatus: 'Nominal',
      },
      'ai-fleet': {
        slotALabel: 'Slot A · Discovery Lease Telemetry',
        slotAMetrics: [
          { k: 'Peak Yield', v: '2.60 /hr' },
          { k: 'Novel Rate', v: '3.05 /hr' },
          { k: 'Drift Risk', v: '12% at 120m' },
          { k: 'Uzzi Hit', v: '9.11% (1.82x)' },
        ],
        slotBLabel: 'Slot B · Lease Cue',
        slotBState: 'Inside optimal 1–3 hr discovery window; checkpoint scheduled.',
        slotBStatus: 'Nominal',
      },
    },
  },
];

export const SEQLOCK_BENCHMARK: SeqlockBenchmarkRow[] = [
  {
    metric: 'Throughput (10k updates/sec)',
    legacyJson: '8,240 updates/sec (saturation)',
    seqlockSab: '10,000 updates/sec (0% loss)',
    impact: '+21.3% throughput; zero serialization stalls',
  },
  {
    metric: 'Throughput (100k updates/sec)',
    legacyJson: 'Failed (event-loop breakdown)',
    seqlockSab: '100,000 updates/sec (zero-copy)',
    impact: '10x hardware-rate ingestion scale',
  },
  {
    metric: 'P99 Tail Latency',
    legacyJson: '48.20 ms (120–450 ms DOM)',
    seqlockSab: '1.12 ms (500 µs p50 · 5 µs lock)',
    impact: '97.6% tail latency reduction',
  },
  {
    metric: 'V8 GC Allocation Rate',
    legacyJson: '~142.8 MB/sec (heavy churn)',
    seqlockSab: '0.00 MB/sec (~20 MB flat RSS)',
    impact: 'Zero Stop-The-World GC; -95% CPU instructions',
  },
  {
    metric: 'CPU Cache Coherence',
    legacyJson: 'High L3 invalidations via IPC',
    seqlockSab: 'Isolated 64B cache-line access',
    impact: 'Eliminates false sharing & bus contention',
  },
];

export const ISA_ORDERING: IsaOrderingRow[] = [
  {
    arch: 'x86-64',
    model: 'Strong (TSO)',
    primitives: 'MOV; LOCK-prefixed / XCHG',
    mechanism: 'Implicit load/store order; MFENCE for sequential consistency',
  },
  {
    arch: 'ARM64 (AArch64)',
    model: 'Weak (Relaxed)',
    primitives: 'Load-Acquire (LDAR) · Store-Release (STLR)',
    mechanism: 'One-way instruction barriers; optional DMB ISH',
  },
  {
    arch: 'ARMv8.1+ LSE',
    model: 'Weak (LSE)',
    primitives: 'Single-instruction LDADD, SWP, CAS',
    mechanism: 'Hardware atomic RMW without exclusive-monitor livelock',
  },
];

export const UNIFIED_RECEIPTS: UnifiedReceiptRow[] = [
  {
    id: 'RCPT-1410',
    origin: 'Seqlock Core',
    role: 'Double-Buffered 64B SAB Seqlock + 19-ch LTTB Ring Buffer',
    status: 'PROMOTED_VERIFIED (VCS 0.719)',
    latency: '1.12 ms P99 (5 µs lock)',
    efficiency: '0.00 MB/s GC · 3/3 mutation audit',
  },
  {
    id: 'RCPT-1419',
    origin: 'Neuralese Core',
    role: 'V2 + V3 Hybrid Core (Latent Search + RFC 8785 SHA-256 Proof Cache)',
    status: 'PROMOTED_VERIFIED (VCS 0.808)',
    latency: '6.3 ms median',
    efficiency: '-85% CPU · 48 MB RAM · 98/100 safety',
  },
  {
    id: 'RCPT-1420',
    origin: 'Neuralese Core',
    role: 'V1 Promoted (8-token PID + sampled verification)',
    status: 'PROMOTED_VERIFIED (VCS 0.808)',
    latency: '48.0 ms median',
    efficiency: '-40% CPU · 4.5 GB · 95/100 safety',
  },
  {
    id: 'RCPT-1421',
    origin: 'Neuralese Core',
    role: 'Secondary-Core 64B SPSC Lock-Free Ring Buffer & Decay',
    status: 'PROMOTED_VERIFIED (VCS 0.808)',
    latency: '45 µs median',
    efficiency: '-15% CPU · 94% L3 hit · 0% torn',
  },
  {
    id: 'RCPT-1302 / 1345',
    origin: 'Neuralese Core',
    role: 'Structural Proof-Trace Cache & 3-Part Sync (LPVB + KV Mask)',
    status: 'PROMOTED_VERIFIED',
    latency: '8.36 ms (3.43x speedup)',
    efficiency: '88/100 hits · 3/3 poison evictions',
  },
  {
    id: 'VCHIP-X-001',
    origin: 'Trust Layer',
    role: 'Software-Defined Epoch Fencing, ConsequencePermit (0x51), Biscuit',
    status: 'Verified Live In-Process',
    latency: '69.80 µs migration',
    efficiency: 'Replaces HSM/TPM · 1,000-strike revoke',
  },
];

export const ECOSYSTEM_ENTITIES: EcosystemEntity[] = [
  {
    id: 'cohere',
    name: 'Cohere',
    category: 'sovereign',
    valuation: '$25B target · $240M+ ARR (~70% GM) · CAD $240M compute grant',
    primitive: 'Private AI Deployments (85% rev); Command A on 2 GPUs; North platform',
    role: 'Data-resident enterprise inference without public cloud telemetry exposure.',
  },
  {
    id: 'tenstorrent',
    name: 'Tenstorrent',
    category: 'sovereign',
    valuation: '$6.2B Series E ($2.3B–$2.5B raised) · 1,220 employees',
    primitive: 'Open RISC-V & Tensix Galaxy servers + licensable processor IP',
    role: 'Eliminates proprietary GPU lock-in for owned local open-weight compute.',
  },
  {
    id: 'tailscale',
    name: 'Tailscale',
    category: 'sovereign',
    valuation: '$1.5B Series C · 10,000+ enterprise clients',
    primitive: 'Identity-First WireGuard Zero-Trust Mesh (BeyondCorp)',
    role: 'Links distributed nodes, microVMs, and local hardware without legacy VPNs.',
  },
  {
    id: 'quantum',
    name: 'Photonic & Nord Quantique',
    category: 'sovereign',
    valuation: 'Photonic $2.7B · Nord Quantique $1.4B (1:1 qubit target 2030)',
    primitive: 'Fault-Tolerant & Bosonic Quantum Horizon',
    role: 'Drives immediate adoption of RCU ML-DSA-65 / SLH-DSA post-quantum agility.',
  },
  {
    id: 'beacon',
    name: 'Beacon Software (Roll-Up Contrast)',
    category: 'contrast',
    valuation: '$1.75B val · $750M+ raised · 45+ acquisitions · $200M+ ARR',
    primitive: 'Growth-equity M&A roll-up with heterogeneous legacy codebases',
    role: 'Requires 75x–93x more external capital than the $8M–$10M sovereign engine.',
  },
  {
    id: 'clearco',
    name: 'Clearco (Leveraged Contrast)',
    category: 'contrast',
    valuation: 'Compressed $2.0B (2021) → $0.30B (2023) · 550 → 110 staff',
    primitive: 'Capital-intensive transaction lending',
    role: 'Demonstrates fragility of leveraged models versus owned infrastructure.',
  },
];

export const TRANSPORT_BOUNDARIES: TransportBoundaryRow[] = [
  {
    channel: 'WebTransport (HTTP/3 QUIC) + Seqlock SAB',
    regime: '100,000+ updates/sec · 1.12 ms P99 · 0% HoL blocking',
    permitted: 'Primary Watch Mode telemetry & spatial capsule rendering bus',
    prohibited: '—',
  },
  {
    channel: 'Google Apps Script / Workspace Add-ons',
    regime: '10 concurrent google.script.run · 30s–6m cap · 6 hr/day Workspace quota',
    permitted: 'Batched getValues/setValues I/O, @OnlyCurrentDoc Card UI approvals, async webhooks',
    prohibited: 'High-frequency polling or multi-user live dashboard hosting',
  },
  {
    channel: 'Counterfactual Quantum MCP (SLAZ)',
    regime: '<= 1 bit/sec (1–5 s/bit) · 0.17% leakage · 11–17 dB loss',
    permitted: 'Low-bandwidth optical / noise-sensitive QPU diagnostic probes',
    prohibited: 'General telemetry transport or Watch Mode critical alerts',
  },
];

export const PQC_PROFILES: PqcAlgorithmProfile[] = [
  {
    id: 'ml-dsa-65',
    name: 'ML-DSA-65 (Dilithium)',
    standard: 'NIST FIPS 204',
    publicKeyBytes: 1952,
    signatureBytes: 3309,
    latencyRange: '60–400 µs',
    stackHeadroom: '~80 KB async worker stack',
    routingRole: 'High-throughput APIs, edge services & AISS v2.0 hybrid signing',
    note: 'Uses Fiat-Shamir with Aborts (3.85–5.10 avg iterations); isolated onto async worker queues via RCU AtomicPtr swap.',
  },
  {
    id: 'slh-dsa-128s',
    name: 'SLH-DSA-128s (SPHINCS+)',
    standard: 'NIST FIPS 205',
    publicKeyBytes: 32,
    signatureBytes: 7856,
    latencyRange: '1–80 ms',
    stackHeadroom: 'Pre-allocated 49,856 B ABI slot',
    routingRole: 'Root CA certificates & long-horizon archival Merkle logs',
    note: 'Stateless hash-based conservatism; zero lattice assumptions; rotated cleanly without rwlock stalls via EBR.',
  },
  {
    id: 'slh-dsa-256s',
    name: 'SLH-DSA-256s / 256f',
    standard: 'NIST FIPS 205',
    publicKeyBytes: 64,
    signatureBytes: 29792,
    latencyRange: '40–280 ms',
    stackHeadroom: 'Max 49,856 B worst-case ABI buffer',
    routingRole: 'Post-quantum disaster fallback & sovereign root anchors',
    note: 'Supported live in-process via PqcSignatureVTable hot-swap + Firecracker 32B seed expansion (<100 ms snapshot boot).',
  },
];

export const TRUST_LAYERS: TrustProtocolCard[] = [
  {
    id: 'scitt',
    name: 'COSE Receipts & SCITT Transparency',
    standard: 'RFC 9942 / RFC 9943 · VCP-07',
    overhead: 'IANA params 394 / 395 / 396',
    mechanism: 'Append-only Merkle inclusion (-1) & consistency (-2) proofs; CCF_LEDGER_SHA256 TEE early evidence; VCP ERASURE crypto-shredding.',
    threatSolved: 'Replaces proprietary audit logs with offline-verifiable, GDPR-compatible transparency.',
  },
  {
    id: 'vaara',
    name: 'Vaara Decision–Execution Pairs',
    standard: 'draft-sirkkavaara-vaara-receipt-15',
    overhead: 'jcs-rfc8785 canonical digest',
    mechanism: 'Splits decision ("allow") and execution (outcomeDerived) via mandatory backLink + signed seq/runningCount completeness block.',
    threatSolved: 'Turns silently dropped records or mismatched evidence digests into fail-closed detectable gaps.',
  },
  {
    id: 'sello',
    name: 'Sello Notarized Agent Receipts',
    standard: 'COSE_Sign1 + HPKE + JWS',
    overhead: '467 B wire · 0.454 ms sign · 0.281 ms verify',
    mechanism: 'Inverts trust boundary: receiving MCP/API service signs receipt, HPKE-encrypts to owner_hpke_pk, logs under SHA-256(token).',
    threatSolved: 'Eliminates the flaw of autonomous agents self-reporting their own external tool actions.',
  },
  {
    id: '2cvm',
    name: 'Two-Way Confidential VM (2cVM) + RVM',
    standard: 'AMD SEV-SNP + Wasm Component Model',
    overhead: '6.18% combined (0.77% TEE + 5.36% Wasm)',
    mechanism: 'Immutable Launch Commitment Manifest (/lock, /attestation) in volatile RAM vs. 4.18×10⁵% FHE overhead; RVM Rust MMU defense-in-depth.',
    threatSolved: 'Protects mutually distrustful parties from both untrusted hosts and co-resident workloads.',
  },
];

export const EU_AI_ACT_MAPPINGS: EuAiActMapping[] = [
  {
    article: 'Article 14(4)(b)',
    mandate: 'Anti-Automation Bias',
    veklomMechanism: 'Watch Mode capsules surface confidence distributions, provenance metadata, and evidence tags inline.',
  },
  {
    article: 'Article 14(4)(d)',
    mandate: 'Real-Time Stop & Override',
    veklomMechanism: 'Zone 1 Admin-Pinned HTTP 423 epoch-fenced E-Stops emit gap-evident Vaara + SCITT (RFC 9942) pairs.',
  },
  {
    article: 'Article 14(4)(a)',
    mandate: 'System-Specific Competency',
    veklomMechanism: 'Studio Mode simulator shares the exact production canvas to log Tier 1–3 certification proofs.',
  },
  {
    article: 'Articles 12 & 13',
    mandate: 'Continuous Recording & GDPR',
    veklomMechanism: 'Vaara contiguity, optional rfc3161-eidas-qualified timestamps, and VCP ERASURE digest-only references.',
  },
];

export const SEMM_AUDITS: SemmAudit[] = [
  {
    id: 'SEMM-01',
    title: 'Spatial Ergonomics vs. Floating 2D Clutter',
    dogma: 'Force nested 2D dashboards or wrist laser pointers inside <0.7m peripersonal work boundaries.',
    physicalInvariant: 'Vergence-accommodation conflict and cognitive fatigue degrade monotonically under high-clutter spatial layouts.',
    intervention: 'Replace nested tabs with a zero-tab minimalist spatial stage, drafting grids, and direct <0.7m ergonomic reach.',
    metric: 'Wrist trajectory jerk (m/s³) & 28-second operator onboarding',
    annualLeakageUsd: 180000,
  },
  {
    id: 'SEMM-02',
    title: 'Epistemic AI & Ambient Authority',
    dogma: 'Patch AI hallucinations and blanket credentials with quadratic post-hoc text guardrails.',
    physicalInvariant: '15 bits/token text compression drops latent fidelity while O(d·L²) post-hoc checks let early errors compound.',
    intervention: 'Attenuate authority with Biscuit Datalog + Sello inverted receipts and verify via 4.6 ms O(d·L) KV-PRM.',
    metric: '0.00% cross-seed drift · 0.454 ms Sello receipt creation',
    annualLeakageUsd: 420000,
  },
  {
    id: 'SEMM-03',
    title: 'Autonomous Execution Without Finality',
    dogma: 'Rely on machine-bound HSMs and un-fenced VMs vulnerable to snapshot replay and stale overrides.',
    physicalInvariant: 'VM cloning duplicates state unless monotonic epoch fencing binds every external consequence.',
    intervention: 'Deploy VCHIP-X-001 (69.80 µs) + HTTP 423 epoch-fenced E-Stops + 2cVM immutable launch manifests.',
    metric: '100% stale replay rejection (HTTP 423) · 6.18% 2cVM overhead',
    annualLeakageUsd: 310000,
  },
  {
    id: 'SEMM-04',
    title: 'Open-Loop Runs & 8–10 Hour Fatigue',
    dogma: 'Run unconstrained multi-hour agent loops and expect humans to supervise for 8.4–9.1 hours/day.',
    physicalInvariant: 'Discovery yield peaks at 120 minutes (3.05 novel / 2.60 verified) and degrades beyond 180 minutes.',
    intervention: 'Enforce 120-min Studio Discovery Leases paired with 4–6 hr Follow-the-Sun Watch Mode relays.',
    metric: '12% drift at 120m · -71% burnout · 18% → 6% exception rate',
    annualLeakageUsd: 290000,
  },
  {
    id: 'SEMM-05',
    title: 'Cloud Token Markups vs. Sovereign Arbitrage',
    dogma: 'Rent centralized cloud AI APIs and stream unquantized BF16 KV caches over saturated buses.',
    physicalInvariant: 'Token-emission markups and JSON IPC heap churn (142.8 MB/s) erode margin and cap throughput.',
    intervention: 'Run Cohere 2-GPU / Tenstorrent RISC-V with 1.25-bit MiSTiQ + 64B Seqlock SAB zero-copy runtime.',
    metric: '100,000 updates/sec · 1.12 ms P99 · 78% cloud API avoided',
    annualLeakageUsd: 540000,
  },
];

export const STRUCTURAL_ISOMORPHISMS: StructuralIsomorphism[] = [
  { id: 'ISO-01', name: 'Store-and-Forward', domain: 'Network', precedent: 'Roman Cursus Publicus & Venetian fleets', mechanism: 'UUCP batching, DTN, Merkle DAG sync', invariant: 'Zero loss across partitions' },
  { id: 'ISO-02', name: 'Attenuated Capabilities', domain: 'Authority', precedent: 'Exchequer tally sticks & Letters of Marque', mechanism: 'Biscuit Datalog, Plan 9 namespaces, CHERI', invariant: 'Zero ambient authority' },
  { id: 'ISO-03', name: 'Permanent Blueprint, Ephemeral Runtime', domain: 'Isolation', precedent: 'Classical bronze coinage dies', mechanism: 'Firecracker microVMs (<100 ms) & crash-only actors', invariant: '24 cartridges frozen' },
  { id: 'ISO-04', name: 'Containment Corridors', domain: 'Isolation', precedent: '1423 Venetian Lazzaretto & shear-pin fuses', mechanism: 'Landlock LSM, cgroups v2, 2cVM, SIGKILL 9', invariant: '<0.8 ms deterministic kill' },
  { id: 'ISO-05', name: 'Shared Memory Offsets', domain: 'Memory', precedent: '1494 Florentine double-entry grids', mechanism: '64B Seqlock SAB + .vkg binary shards', invariant: '0.00 MB/s GC · 94% L3 hit' },
  { id: 'ISO-06', name: 'Hopfield Kinetic Proofreading', domain: 'Verification', precedent: '1974 enzymatic tRNA/DNA proofreading', mechanism: 'VCS Promotion Gate + O(d·L) KV-PRM', invariant: '4.6 ms (~5,000x fewer FLOPs)' },
  { id: 'ISO-07', name: 'Heylighen Stigmergy', domain: 'Verification', precedent: 'Swarm pheromone decay gradients', mechanism: 'Decaying routing hints + Retirement Monitor', invariant: 'Auto-retires >5% FPR / 30d' },
  { id: 'ISO-08', name: 'Ashby Requisite Variety', domain: 'Authority', precedent: '1956 cybernetic homeostatic planes', mechanism: 'Four Decoupled Planes & Consequence Sink', invariant: '9 executable runtime guards' },
  { id: 'ISO-09', name: 'Landauer Thermodynamic Bound', domain: 'Verification', precedent: '1961 k_B T ln 2 bit-erasure bound', mechanism: 'EPOCH replay digests + TOPLOC + SCITT', invariant: '258 B / 32 tok hash' },
];

export const INITIAL_GOODHART_KPIS: GoodhartKpiItem[] = [
  {
    id: 'kpi-1',
    metric: 'Exception-Review Rate (18% → 6% Target)',
    classification: 'incentive',
    counterbalance: 'Paired with post-handover incident escape rate & Vaara audit completeness',
    gamingRisk40Pct: 'Auto-approving yellow alerts without inspection; blocked by Art. 14(4)(b) confidence checks.',
  },
  {
    id: 'kpi-2',
    metric: 'Seqlock P99 Latency & Cross-Seed Drift',
    classification: 'control',
    counterbalance: 'Hard guardrail: <= 1.12 ms P99, 0.00% drift across 110 baseline tests',
    gamingRisk40Pct: 'Dropping telemetry channels; trapped by 3/3 adversarial mutation audit.',
  },
  {
    id: 'kpi-3',
    metric: 'Raw PR Commits & Shift Click Volume',
    classification: 'sensor',
    counterbalance: 'Diagnostic sensor only — strictly decoupled from pay or discipline',
    gamingRisk40Pct: 'Splitting fixes into micro-commits or artificial UI clicks.',
  },
];

export const PUBLIC_GRANTS = [
  { name: 'Canada Federal Reskilling Package', detail: '$450M national pool covering 50,000 workers transitioning to AI-augmented workflows' },
  { name: 'Workforce Retention & Retraining (WRRP)', detail: '$1,000 per eligible worker (Oct 2026 – Mar 2028) for shift-reduction retention' },
  { name: 'Ontario Job Grant (COJG)', detail: 'Up to $10,000–$15,000 per trainee for Tier 1–3 Studio/Watch certification' },
  { name: 'US WIOA Incumbent-Worker Grants', detail: 'Federal/state reskilling offsets paired with IRC §482 / OECD IP-OpCo licensing' },
];

export const UNIFIED_ROLLOUT_PHASES: UnifiedRolloutPhase[] = [
  {
    id: 'u-phase-1',
    phase: 'Phase 1',
    horizon: 'Months 1–3',
    title: 'FinOps Baseline, Sovereign Compute & Seqlock Runtime',
    gate: 'Baseline ROI sign-off · 100k updates/s at 1.12 ms P99 · 3/3 mutation kill rate · 0.00% drift',
    milestones: [
      { id: 'up1-1', label: 'Audit SEMM-01–05 fragility, map exception queues (18% → 6%), and execute IRC §482 IP licensing' },
      { id: 'up1-2', label: 'Provision Cohere 2-GPU / Tenstorrent RISC-V compute inside a Tailscale identity-first WireGuard mesh' },
      { id: 'up1-3', label: 'Deploy COOP/COEP headers, 64B-aligned Seqlock SAB harness (RCPT-1410), and freeze 110 baseline tests' },
      { id: 'up1-4', label: 'Launch async ML-DSA-65 RCU worker queues with 49,856 B pre-allocated PqcSignatureVTable buffers' },
    ],
  },
  {
    id: 'u-phase-2',
    phase: 'Phase 2',
    horizon: 'Months 4–6',
    title: 'Spatial Studio, SCITT/2cVM Trust, Edge Decoupling & Learning Zone',
    gate: 'EU AI Act Art. 12/13/14 records · <100 ms Firecracker rotation · 6.18% 2cVM overhead · 1,000x Apps Script I/O drop',
    milestones: [
      { id: 'up2-1', label: 'Launch Zero-Tab Studio/Watch Mode with 28-second onboarding, Zone 1 HTTP 423 E-Stops, and 120-min lease timers' },
      { id: 'up2-2', label: 'Enable RFC 9942 SCITT/CCF receipts, Vaara backLink pairs, Sello HPKE notarization, and 2cVM Launch Manifests' },
      { id: 'up2-3', label: 'Refactor Workspace automations into @OnlyCurrentDoc batched edge listeners + CacheService (6-hr TTL) & isolate CQC probes' },
      { id: 'up2-4', label: 'Replace individual commissions with SDT monthly gainsharing, weekly 15–30m syncs, and Goodhart KPI Audits' },
    ],
  },
  {
    id: 'u-phase-3',
    phase: 'Phase 3',
    horizon: 'Months 7–12',
    title: '24/7 Follow-the-Sun Relay, Grants, VHIL Ergonomics & Dignified Exit',
    gate: 'Continuous APAC/EMEA/AMER 4–6 hr relays · W-2 Tier 1–3 payroll · Public grant capture · DAF CSR live',
    milestones: [
      { id: 'up3-1', label: 'Activate 4–6 hour Follow-the-Sun Watch Mode relays across APAC, EMEA, and AMER with WebTransport & SPIFFE/xDS' },
      { id: 'up3-2', label: 'Roll out Tier 1–3 Studio-certified W-2 hiring pipelines and file Ontario Job Grant / WRRP / WIOA reskilling claims' },
      { id: 'up3-3', label: 'Enforce Stanford VHIL 4-protocol digital ergonomics (30% video window, Hide Self-View, audio blocks) & Realistic Job Previews' },
      { id: 'up3-4', label: 'Establish employee-governed DAF CSR (iFoster youth scaffolding) and 157-study 30/60-day dignified offboarding protocol' },
    ],
  },
];

// Operational factory telemetry & blueprints only — no hardcoded consulting price tiers.

export interface ConnectedFactoryApp {
  id: string;
  name: string;
  layer: string;
  protocol: string;
  authorityScope: string;
  autonomousTask: string;
  humanEscalationRule: string;
}

export interface ManagerSequenceStep {
  step: string;
  title: string;
  actor: 'Local AI Manager' | 'Deterministic Runtime' | 'Human-in-the-Loop';
  latency: string;
  action: string;
  artifact: string;
}

export const CONNECTED_FACTORY_APPS: ConnectedFactoryApp[] = [
  {
    id: 'app-workspace',
    name: 'Google Workspace Edge',
    layer: 'Intake & Approvals',
    protocol: '@OnlyCurrentDoc · Bulk getValues() · Webhook',
    authorityScope: 'Single-doc read/write · 6-hr CacheService',
    autonomousTask: 'Batches forms, invoices, and operational requests into structured event payloads.',
    humanEscalationRule: 'Escalates malformed contracts or non-standard terms to Watch Mode.',
  },
  {
    id: 'app-inference',
    name: 'Local Sovereign Compute',
    layer: 'Cohere 2-GPU / Tenstorrent',
    protocol: 'Loopback vLLM · Tailscale WireGuard · MiSTiQ 1.25b',
    authorityScope: 'Zero-WAN egress · Biscuit Datalog lease',
    autonomousTask: 'Synthesizes operational plans, runs SEMM checks, and executes 4.6 ms KV-PRM proofreading.',
    humanEscalationRule: 'Halts and flags when confidence spread exceeds Art. 14(4)(b) band.',
  },
  {
    id: 'app-settlement',
    name: 'ERP & Payment Rails',
    layer: 'ISO 20022 / FIX / Ledger',
    protocol: 'ConsequencePermit (0x51) · Sello HPKE',
    authorityScope: 'Hard spend cap (Zone 1 Admin-Pinned)',
    autonomousTask: 'Reconciles routine settlements, vendor batches, and FinOps cost ledgers automatically.',
    humanEscalationRule: 'Requires Tier 3 human sign-off above spend threshold or epoch mismatch.',
  },
  {
    id: 'app-pipeline',
    name: 'Build & Cartridge Factory',
    layer: '2cVM + 110 Frozen Tests',
    protocol: 'AMD SEV-SNP + Wasm · Firecracker <100 ms',
    authorityScope: 'Landlock LSM · cgroups v2 · 0.00% drift',
    autonomousTask: 'Compiles, tests, and promotes verified software cartridges with RFC 9942 SCITT receipts.',
    humanEscalationRule: 'Blocks promotion on any mutation failure or >0% cross-seed drift.',
  },
  {
    id: 'app-workforce',
    name: 'Dual-Lease Ops & Payroll',
    layer: '4–6 hr Watch + 120m Studio',
    protocol: 'Vaara Handover Digest · Goodhart Partition',
    authorityScope: 'Sensor KPIs decoupled from pay/discipline',
    autonomousTask: 'Compiles Follow-the-Sun handover summaries, schedules 120m Studio checkpoints, and tracks monthly gainsharing.',
    humanEscalationRule: 'Human managers retain 100% authority over coaching, hiring, and dignified exits.',
  },
];

export const MANAGER_SEQUENCE_STEPS: ManagerSequenceStep[] = [
  {
    step: '01',
    title: 'Ingest & Physical Sieve',
    actor: 'Local AI Manager',
    latency: '1.12 ms P99',
    action: 'Ingests events from connected apps via Seqlock SAB / batched Workspace webhooks and strips noise against SEMM-01–05 invariants.',
    artifact: '64B Zero-Copy Frame (RCPT-1410)',
  },
  {
    step: '02',
    title: 'Attenuated Dispatch',
    actor: 'Local AI Manager',
    latency: '69.80 µs',
    action: 'Assigns tasks across local compute, ERP, and build cartridges using scoped Biscuit Datalog tokens (never ambient credentials).',
    artifact: 'ConsequencePermit (0x51)',
  },
  {
    step: '03',
    title: 'In-Flight Latent Proofreading',
    actor: 'Deterministic Runtime',
    latency: '4.6–6.3 ms',
    action: 'Verifies hidden-state plans via O(d·L) KV-PRM and RFC 8785 proof cache before any downstream app mutates real state.',
    artifact: 'VCS Promotion Gate (RCPT-1419)',
  },
  {
    step: '04',
    title: 'Inverted Witness Notarization',
    actor: 'Deterministic Runtime',
    latency: '0.454 ms',
    action: 'Receiving factory app signs a Sello COSE_Sign1 receipt (467 B) linked to a Vaara decision–execution pair in SCITT (RFC 9942).',
    artifact: 'Vaara + Sello HPKE Receipt',
  },
  {
    step: '05',
    title: 'Minimalist Human Escalation (6%)',
    actor: 'Human-in-the-Loop',
    latency: '4–6 hr Relay',
    action: 'Auto-completes ~94% of nominal cycles; surfaces only boundary exceptions with confidence bands to the Watch operator holding HTTP 423 E-Stop.',
    artifact: 'EU AI Act Art. 14 Record',
  },
  {
    step: '06',
    title: 'Handover & Goodhart Guard',
    actor: 'Local AI Manager',
    latency: '120m / Shift End',
    action: 'Resets discovery leases at 120 min, publishes shift handover digests, and enforces Sensor/Control/Incentive separation so the manager never games KPIs.',
    artifact: 'Immutable Shift Digest',
  },
];

