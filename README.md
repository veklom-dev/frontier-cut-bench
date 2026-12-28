<div align="center">

<img src="./assets/veklom-logo.svg" alt="VEKLOM" width="240">

# FrontierCutBench (Veklom Sovereign M2M & WebMCP Gateway)

### Phase-scoped M2M governance, persistent hash-chained receipt ledger, and WebMCP lifecycle gateway

**A VEKLOM Technology Product**

[Website](https://veklom.com/) |
[Manifest](./veklom.yaml) |
[Security](./SECURITY.md) |
[License](./LICENSE.md)

</div>

---

# 01. Corporate & Product Identity

| Field | Value |
|---|---|
| Legal Entity | Veklom Inc. |
| Jurisdiction | Canada |
| Corporate Statute | Canada Business Corporations Act |
| Product | FrontierCutBench / Veklom Sovereign M2M & WebMCP Gateway |
| Product ID | VKLM-FCB-001 |
| Division | Sovereign Runtime & M2M Governance |
| Repository Type | Source |
| Product Version | 1.0.0 |
| Documentation Version | 1.0.0-draft |
| Development Status | EXPERIMENTAL |
| Verification Status | PENDING |
| Ownership Status | PENDING |
| License | See [LICENSE.md](./LICENSE.md) |
| Maintainer | PENDING |
| Last Reviewed | 2026-12-28 |

Corporate identity verification:
- Legal name: Veklom Inc.
- Incorporation number: NOT DISCLOSED
- Corporate record reference: PENDING
- Verification date: PENDING

Corporate identity does not establish ownership of every asset contained in this repository.

---

# 02. Executive Overview

## What is FrontierCutBench?

FrontierCutBench (containing the **Veklom Sovereign M2M & WebMCP Gateway**) is a TypeScript, React, Vite, and Express application providing a phase-scoped WebMCP tool gateway, an HTTP REST API with ETag conditional requests and idempotency keys, and a persistent SHA-256 hash-chained receipt ledger. Every mutation records a measured receipt with `prevDigest` chaining so tampering can be detected via `GET /api/v1/receipts/verify`. It is currently in active development (`EXPERIMENTAL`) with unit tests passing under Node.js 22.

## Why does it exist?

To replace volatile in-memory mocks and ambient agent tool access with deterministic lifecycle-phase gating, atomic disk persistence, idempotent mutations, and verifiable audit chains.

## Who is it for?

- Developers integrating WebMCP phase-scoped tools and REST/HATEOAS APIs.
- Enterprise evaluators reviewing deterministic receipt chaining and runtime telemetry.
- Google Apps Script edge connectors using batched webhooks (`@OnlyCurrentDoc`).

## Who is it not for?

- Production regulated deployments without independent security, legal, and compliance review.
- Use cases requiring hardware-backed HSM/TEE signing not yet configured in this repository.

---

# 03. Problem, Solution & Differentiation

## The Problem

Autonomous agent integrations frequently expose ambient write tools across all lifecycle stages and rely on unverified or in-memory state that cannot be cryptographically audited after a restart.

## The VEKLOM Approach

The gateway restricts WebMCP tool exposure to the active lifecycle phase (`discover`, `plan`, `verify`, `execute`, `escalate`, `archive`), enforces epoch-fenced updates (`HTTP 423`), and persists a full 64-hex SHA-256 hash-chained receipt ledger with atomic temp-file-and-rename writes.

## Differentiation

| Capability | VEKLOM Approach | Evidence |
|---|---|---|
| Phase-scoped WebMCP tools | Out-of-phase tool invocations fail closed with `HTTP 403` | `VKLM-EVD-001` |
| Hash-chained receipt ledger | Full 64-hex SHA-256 `prevDigest` chain with `verifyReceiptChain()` | `VKLM-EVD-001` |
| Persistent idempotency | Atomic JSON persistence preserves state and idempotency keys across restarts | `VKLM-EVD-001` |

Differentiation statements must be supported by appropriate evidence. No competitive superiority is implied without documented comparative testing.

---

# 04. Capabilities & Maturity

| ID | Capability | Status | Evidence |
|---|---|---|---|
| VKLM-CAP-001 | JIT WebMCP phase-scoped tool gating (`HTTP 403` out-of-phase) | VERIFIED | [m2mLifecycle.test.ts](./src/lib/m2mLifecycle.test.ts) |
| VKLM-CAP-002 | Persistent SHA-256 hash-chained receipt ledger with tamper detection | VERIFIED | [m2mLifecycle.test.ts](./src/lib/m2mLifecycle.test.ts) |
| VKLM-CAP-003 | Real runtime telemetry on `GET /api/v1/health` and chain verify endpoint | IMPLEMENTED | [server.ts](./server.ts) |
| VKLM-CAP-004 | Formal VGS-004 manifest schema and CI compliance gate | IMPLEMENTED | [veklom.yaml](./veklom.yaml) |
| VKLM-CAP-005 | Independent third-party security audit & hardware attestation | PLANNED | N/A |

## Status Definitions

- **VERIFIED**: Supported by documented reproducible evidence within a specified test scope.
- **IMPLEMENTED**: Functionality exists, but verification may be incomplete.
- **EXPERIMENTAL**: Under active evaluation.
- **PLANNED**: Not yet implemented.
- **RESTRICTED**: Not publicly disclosed or distributed.
- **DEPRECATED**: No longer recommended for use.

A VERIFIED designation does not automatically mean independent certification or production readiness.

---

# 05. System Architecture

## Components

| Component | Responsibility | Interface |
|---|---|---|
| Express API Server ([server.ts](./server.ts)) | REST/HATEOAS API, WebMCP invoke gateway, Apps Script webhook, health/verify endpoints | HTTP JSON (`/api/v1/*`, `/api/webmcp/*`, `/api/apps-script/*`) |
| M2M Lifecycle Engine ([m2mLifecycle.ts](./src/lib/m2mLifecycle.ts)) | Phase transitions, resource CRUD, idempotency, epoch fencing (`423`), SHA-256 hash chain | TypeScript module |
| Shared Tool Catalog ([m2mShared.ts](./src/lib/m2mShared.ts)) | Lifecycle phases, WebMCP tool definitions, Apps Script bundle generator | TypeScript module |
| React/Vite Frontend (`src/`) | Operator console UI | Browser SPA |

## Trust Boundaries

- Public discovery metadata (`README.md`, `veklom.yaml`) grants no execution authority.
- Apps Script webhooks accept `X-Apps-Script-Token` or `Authorization: Bearer` verified with `timingSafeEqual` when `APPS_SCRIPT_WEBHOOK_SECRET` is configured.
- Out-of-phase WebMCP invocations are rejected server-side with `HTTP 403`.
- Stale epoch mutations are rejected with `HTTP 423 Locked`.

---

# 06. Product Boundaries & Limitations

## Supported

- Node.js 22+ unit testing via `node --experimental-strip-types --test`.
- Local atomic JSON ledger persistence via `VEKLOM_STATE_FILE` (default: `.data/veklom-ledger.json`).

## Not Supported

- Distributed multi-node consensus (single-node atomic JSON file ledger).
- Cloudflare Workers runtime without adapting Node built-in `fs`/Express APIs.

## Known Limitations

| ID | Limitation | Impact | Mitigation |
|---|---|---|---|
| VKLM-LIM-001 | Local JSON file persistence is single-node | Not suitable for horizontal multi-instance writes | Use a transactional database for multi-node deployments |
| VKLM-LIM-002 | `node_modules` not pre-installed in archive | `tsc --noEmit` and Vite build require dependency install | Run `npm install` or `bun install` before building |

## Unverified Claims

- Independent third-party security audit: `PENDING`.
- Legal chain-of-title and incorporation number disclosure: `PENDING`.

---

# 07. System Requirements

| Requirement | Specification |
|---|---|
| Operating System | Windows, Linux, macOS |
| Runtime | Node.js v22+ (tested on `v22.23.5`) |
| Package Manager | `npm` or `bun` |
| Storage | Writable local directory for `.data/veklom-ledger.json` |

---

# 08. Installation & Downloads

## Quick Start

```bash
npm install
npm run dev
```

## Verification

```bash
node --experimental-strip-types --test src/lib/m2mLifecycle.test.ts
```

---

# 09. Reproducibility & Evidence

| Evidence ID | Claim | Artifact | Status |
|---|---|---|---|
| VKLM-EVD-001 | 4/4 `m2mLifecycle` tests pass on Node `v22.23.5` (355ms) | [m2mLifecycle.test.ts](./src/lib/m2mLifecycle.test.ts) | DEVELOPER_REPORTED |

Independent verification status: **PENDING**

---

# 10. Security & Privacy

- Do not publicly disclose exploitable vulnerabilities.
- Never commit `.env` files, private keys, or webhook secrets.
- Regulatory references (PIPEDA, Quebec Law 25) are design considerations, not certifications.

---

# 11. Intellectual Property & Ownership

Veklom Inc. identifies this repository as part of its technology portfolio. This designation does not independently establish legal ownership of every included asset.

| Category | Status |
|---|---|
| Source Code | PENDING |
| Documentation | PENDING |
| Trademarks | PENDING |
| Inventions | PENDING |
| Third-Party Components | PENDING |

No patent protection, patent application, or patent grant is implied unless explicitly documented.

---

# 12. Licensing

See [LICENSE.md](./LICENSE.md). Public availability does not automatically mean open-source licensing.

---

# 13. Commercial Applications

- Commercial availability: `RESEARCH`
- Commercial availability must not be inferred from technical implementation status alone.

---

# 14. Machine Discovery & Integration

- Product ID: `VKLM-FCB-001`
- Machine-readable metadata: [veklom.yaml](./veklom.yaml)
- JSON Schema: [veklom.schema.json](./schemas/veklom.schema.json)

Discovery does not grant execution authority, access to private source code, or commercial licensing rights.

---

# 15. Federal Incorporation Disclaimer

Veklom Inc. is identified as a Canadian corporation incorporated under the Canada Business Corporations Act. Federal incorporation does not constitute Government of Canada endorsement, regulatory certification, approval of software or security claims, patent protection, trademark registration, automatic transfer of intellectual property, or a guarantee of commercial or technical performance.

---

# 16. Legal Notices

Copyright © 2026 Veklom Inc. (rights holder verification PENDING). All rights reserved except as expressly permitted by applicable licenses.

---

# 17. Corporate Footer

**VEKLOM** — *Where Cloud Meets Its Private Side.*
Canadian Technology · Governed Execution · Sovereign Infrastructure
https://veklom.com
Standard: `VGS-004` (`1.0.0-draft`) | Last Reviewed: `2026-12-28`
