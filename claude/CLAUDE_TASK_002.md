# Claude work order 002 — database freshness prerequisites and promotion gate

**Command status:** Ready for review; owner/provider prerequisites are required before runtime wiring.
**Task number:** `002`
**Repository:** `georgelsmith333-hub/New-Trynext`
**Canonical branch:** `main`
**Base commit when prepared:** `357f62b6c814f56a1ce7dcb0c6521a6b4b5f1a9a`
**Production domain:** `https://trynext.shop`

## Start here

Read `AGENTS.md`, the newest dated sections of `AGENT_HANDOFF.md`, `replit.md`, `CLAUDE.md`, `CLAUDE_HANDOFF_CHECKLIST.md`, `HOSTING_AUDIT_AND_FAILOVER_PLAN.md`, and the latest Task 001 report in `claude/reports.md`. Inspect the current branch, worktree, `origin/main`, open PRs, workflow results, and current provider deployment evidence before editing. Do not use PR #137 as the Task 001 source of truth: it remains open and is superseded by the Task 001 implementation merged through PR #138 and the report update merged through PR #139.

## Owner objective

Establish a provider-neutral, fail-closed path for determining whether a database candidate is fresh enough to be considered for a future, explicitly approved promotion. Protect the existing primary and all live ecommerce behavior. A reachable database or matching schema alone is not evidence of freshness.

Task 001 added `lib/db/src/freshness.ts` and focused tests. That contract is not connected to runtime candidate selection. Its report confirms that the current full-mirror synchronizer records no freshness watermark and may replace target contents. No configured candidate is proven to be a transactionally synchronized standby. Do not claim that production promotion is safe until the evidence source and target exist.

## Current task boundary

Do not promote a candidate, change runtime roles, edit production environment variables, change Pages origins or DNS, enable backup synchronization, change provider plans, create accounts, rotate credentials, or write to production Neon or R2. Do not run a destructive migration, overwrite data, place an order, submit payment evidence, upload customer artwork, change stock, or mutate production settings.

Work in one of these two modes:

1. **Prerequisites absent (default):** complete the owner/provider checklist below, verify the current fail-closed contract and tests, and stop before runtime promotion wiring. The deliverable is documentation and validation only.
2. **Prerequisites supplied and authorized:** first record their evidence and scope in a reviewed, non-production validation plan. Implement a freshness-record producer and runtime gate only on an isolated target with focused tests. Production use requires a separate explicit approval and independent release gates.

Do not proceed in mode 2 based only on a provider's schema reachability, a periodic asynchronous mirror, successful connection, row counts without a comparable watermark, or owner intent without an identified evidence source.

## Owner/provider prerequisites

Supply or confirm these items through an authorized provider view or a sanitized evidence file. Do not send secrets, connection strings, signed URLs, private account data, or customer records in chat or commits.

- **Authority and target:** identify the existing authoritative project/branch and an owned, terms-compliant standby. State which service is authoritative for writes. Do not create a second account as a quota workaround.
- **Replication evidence:** name the provider-supported replication or snapshot mechanism. Document how it exposes source and target snapshot identities, last successful sync time, schema version, comparable row counts/checksums, and lag, LSN, or another monotonic watermark. State the evidence's accuracy and freshness window.
- **Data safety:** confirm how validation uses a non-production branch, fixture, or isolated database. Provide rollback and retention expectations. Do not overwrite the production source or use the asynchronous full mirror as zero-loss replication.
- **Object parity:** identify an authorized R2 destination and the read-only procedure for comparing object keys, byte sizes, and cryptographic checksums. The existing R2 credential must remain unchanged. Include customer uploads, payment evidence, product images, and mockup assets in the parity scope.
- **Runtime/configuration parity:** identify how primary and standby runtime roles are set and verified. Document Pages origin routing, secrets/configuration parity, auth/session continuity, payment settings, Telegram settings, scheduler ownership, and how the standby remains mutation-blocked until an approved promotion.
- **Cutover and rollback:** document the operator who can approve promotion, promotion preconditions, rollback owner and steps, cache treatment, DNS/edge propagation expectations, and a communication/incident plan. Do not promise zero downtime or zero data loss without evidence.
- **Current live verification:** use read-only checks only. Record UTC timestamp, request origin, status, and safe response fields for readiness, catalog pagination, a representative product route, and the public storefront. Mark blocked routes `UNVERIFIED` with the exact status; do not infer application failure from one sandbox network restriction.

## Freshness contract and candidate-state requirements

Use the existing contract in `lib/db/src/freshness.ts` as the source of truth unless source review finds a concrete defect. Preserve these states:

- `authoritative`
- `standby-synchronized`
- `standby-stale`
- `standby-empty`
- `standby-schema-only`
- `standby-unknown`
- `promotion-blocked`

A promotion-eligible standby must pass schema compatibility and an independently verifiable freshness comparison. Missing, malformed, expired, incomparable, or unknown-lag evidence must fail closed. Preserve an explicit operator approval boundary. An unverified candidate must never acquire write authority because of a network error, connection retry, or table-presence probe.

## Required tests before runtime wiring

Add or extend focused tests before integrating a producer or runtime gate. Tests must demonstrate that:

- Empty and schema-only candidates cannot become write authority.
- Stale, expired, malformed, incomparable, or unknown-lag evidence cannot become write authority.
- A synchronized candidate passes only when both schema compatibility and all required freshness evidence pass.
- `promotion-blocked` is fail-closed and requires explicit approval to leave the blocked state.
- Writes, authenticated requests, admin requests, AI/provider-consuming operations, sitemap handling, and other pinned routes are never replayed to a standby.
- Only bounded anonymous safe public reads may use the existing configured retry policy.
- Redis or object-storage fallback cannot become an authority for orders, payments, stock, authentication, or customer records.

Use fixtures or isolated non-production services. Never weaken the existing gateway rules or create production traffic mutations to make a test pass.

## Verification and delivery

Inspect the actual package scripts and run the relevant checks. At minimum, for documentation-only work run `git diff --check` and rely on current required CI if the exact branch gates are green. For shared-library changes run that package's tests/typecheck and full `pnpm typecheck`. For Pages gateway changes run:

```bash
pnpm --filter @workspace/trynex-storefront exec vitest run functions/api/gateway.test.ts
```

For API source changes run API typecheck and `node ./build.mjs` from `artifacts/api-server` before runtime verification. Never claim a local build if native dependencies prevent it. Review the full diff and verify that no secret, database URL, signed URL, attachment, screenshot, cache, customer data, or unrelated untracked file is included.

Use a focused branch from the latest `origin/main` and the normal PR path. Wait for required GitHub checks, including Cloudflare Pages, Active App verification, CI build-and-check, and CI security scan. Report branch, PR, checks, merge, provider deployment, and live smoke checks as separate states. Do not merge or deploy a runtime promotion change without explicit owner authorization and provider evidence.

## Required report-back

Append a report to `claude/reports.md` with:

- **Status:** DONE / PARTIAL / BLOCKED / UNVERIFIED.
- **Scope:** evidence reviewed, files changed, and whether runtime behavior changed.
- **Freshness evidence:** source/target identities, watermark type, sync time, schema and checksum/row comparison, and observed state; redact private values.
- **Evidence:** exact tests, local/live checks, branch, commit, PR, hosted checks, merge, and deployment, each identified separately.
- **Preserved:** storefront, product catalog, customization, checkout, payments, orders, stock, authentication, admin, storage, and deployment behavior.
- **Blockers:** exact owner/provider prerequisites still missing; never include secrets.
- **Next task:** recommend Task 003 only when an isolated non-production target and evidence source are authorized. Otherwise state the exact owner action required before continuing.

Update `AGENT_HANDOFF.md` with `Status`, `Last completed`, `Stopped at`, `Files/areas changed`, `Remaining work`, `Blocker`, `Next safe action`, and `Verification`. Keep the existing history; append a dated checkpoint rather than rewriting prior reports.

## Task numbering and later roadmap

This work order is Task 002. Do not skip or overwrite task numbers. Task 003 is non-production database-standby validation; Task 004 is R2 parity/cutover rehearsal; Task 005 is provider usage monitoring and release gates; Task 006 is isolated failover/rollback rehearsal; Task 007 is a controlled production migration only with explicit approval and evidence; Task 008 is post-release verification and the operating runbook. These are future tasks, not authorization for provider or production mutations.

## Non-negotiable preservation rules

- Preserve the live 70-product catalog and all current product pricing, variants, images, pagination, and customization behavior.
- Preserve checkout calculations, COD's 25% advance, wallet/bank behavior, payment evidence, order creation and idempotency, stock, customer/admin authentication, and notifications.
- Preserve gateway write pinning and the standby mutation guard. Never replay mutations.
- Preserve the current R2 objects and credential. Never use Redis as a source of truth.
- Preserve the accepted Smart v10.3 mockup runtime and its surface/provenance gates. Editable PSD/PSB masters remain outside public assets.
- Keep all customer-mutating tests isolated. No production order, payment, upload, customer/admin record, stock change, or setting mutation.
