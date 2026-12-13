# Claude work order 001 — Trynext production reliability and compliant HA

**Command status:** Ready for Claude to execute
**Task number:** `001`
**Repository:** `georgelsmith333-hub/New-Trynext`
**Canonical branch:** `main`
**Latest known main:** `359edf5131f27f5315b497468d48103f2caadaeb`
**Production domain:** `https://trynext.shop`

## Start here

Read these files before editing anything:

1. `AGENTS.md`
2. The newest dated section of `AGENT_HANDOFF.md`
3. `CLAUDE.md`
4. `CLAUDE_HANDOFF_CHECKLIST.md`
5. `HOSTING_AUDIT_AND_FAILOVER_PLAN.md`
6. This file
7. The newest relevant entry in `claude/reports.md`

Then inspect `git status`, the current branch, the configured remote, and the current `origin/main`. Older Claude queue files may contain historical tasks that are already complete or blocked. Current code and the newest `AGENT_HANDOFF.md` entry take priority.

## Owner objective

Make Trynext behave like a professional Bangladesh-focused ecommerce application while preserving the complete existing application. The system must keep products, catalog data, customer accounts, authentication, stock, orders, idempotency keys, payment evidence, payment methods, admin behavior, mockups, uploads, R2 objects, Telegram settings, and deployment behavior intact.

The target is compliant multi-provider resilience. It is not a system that creates accounts or cycles free tiers to avoid provider limits. A quota threshold may produce an alert or release gate. It must never silently switch writes to a stale database or destroy a target copy.

## Current verified state

- Cloudflare Pages project `trynext-shop-new` serves `trynext.shop` and `www.trynext.shop`.
- Render service `trynex-lifestyle-main-render` is the active API primary.
- Neon project `trynex` is the current PostgreSQL authority.
- The `trynex-db` Neon project and other configured database URLs are not proven transactionally synchronized standbys.
- The current backup synchronizer is a periodic full mirror. It can miss writes after its last successful run and replaces target contents during a sync.
- The Pages gateway pins writes, authenticated traffic, admin traffic, and provider-consuming operations to the primary. It may retry only safe public reads.
- R2 currently uses one selected backend. Secondary object parity is not proven.
- Redis is disposable cache state. It is not the source of truth for orders, stock, payments, customers, or authentication.
- The latest read-only live checks returned readiness HTTP 200 with `status:ok`, `db:true`, `catalog:true`, `runtimeRole:primary`, and `backupSyncEnabled:false`. Products returned 70 total products across 3 pages.
- The hosting audit measured 174 R2 objects totaling 59,990,674 bytes. It recorded Neon usage, Render observations, Cloudflare usage-scope limits, and Upstash limits in `HOSTING_AUDIT_AND_FAILOVER_PLAN.md`.

## Task 001 scope

Complete a non-mutating reliability and HA readiness pass. Do not create or use another account, change provider settings, change DNS, rotate credentials, run a production migration, overwrite Neon/R2 data, submit an order, submit a payment, upload a file, or change customer/admin data.

### 1. Reconcile the current implementation

Inspect the database candidate selection, backup sync, runtime-role guard, Pages gateway, object storage adapter, Redis adapter, health/readiness routes, scheduler, and admin DB-cluster route. Record the actual behavior and identify any confirmed defect that could send a write to an empty or stale target.

Do not rewrite working code because a historical checklist is incomplete. Preserve the current gateway write pinning and all ecommerce behavior.

### 2. Establish a freshness contract before any promotion code

Design a provider-neutral freshness record that can prove, at minimum, the source snapshot identity, target snapshot identity, last successful sync time, row/checksum comparison result, schema version, and replication lag or equivalent watermark. The contract must distinguish these states:

- `authoritative`
- `standby-synchronized`
- `standby-stale`
- `standby-empty`
- `standby-schema-only`
- `standby-unknown`
- `promotion-blocked`

A connection test plus `products` and `orders` table presence is not a freshness proof. If a safe implementation can be added without a production migration or provider change, add it with focused tests. Otherwise produce the design and explain the exact blocker.

### 3. Add fail-closed tests before considering implementation complete

Tests must prove that:

- An empty candidate cannot become a write authority.
- A schema-only candidate cannot become a write authority.
- A stale or unknown-lag candidate cannot become a write authority.
- A synchronized candidate is accepted only when the freshness contract and schema checks pass.
- Writes never replay to a read-only standby.
- Authenticated reads, admin requests, AI/provider-consuming requests, sitemap, and mutations remain pinned to the primary.
- A failed read may use a safe read origin only within the existing bounded retry policy.
- R2/cache fallbacks never replace authoritative order or payment state.

Do not weaken tests to make a candidate pass. Do not use a live database or production data as a test fixture.

### 4. Define the real migration prerequisites

Document the exact inputs still needed from an explicitly owned and terms-compliant provider target. Do not request secrets in chat and do not put credentials in files. The prerequisite list should cover database replication or snapshot export, lag/watermark visibility, schema compatibility, R2 destination and checksum parity, Render runtime role, Pages origin configuration, auth/payment/Telegram settings, rollback, and DNS/edge propagation.

Separate actions Claude can perform from actions requiring the owner or a provider dashboard. Mark unavailable evidence `UNVERIFIED`.

### 5. Verify the current release path

Run the relevant local checks after any source change:

```bash
pnpm typecheck
pnpm --filter @workspace/trynext-storefront exec vitest run functions/api/gateway.test.ts
pnpm --filter @workspace/api-server run typecheck
node ./build.mjs
# run from artifacts/api-server only when API source changes

git diff --check
```

Use the package scripts actually present in the checkout. Do not claim a local production build if the environment lacks required native bindings. Do not run a production data mutation to prove checkout, payment, upload, or admin behavior.

Run only non-mutating live checks. At minimum check readiness, product pagination, one representative product detail response, and the public site response. Record HTTP status, safe response fields, timestamp, and whether the check was local, hosted, or live.

### 6. Deliver through the normal GitHub path

If code changes are justified, use a focused branch from the current `origin/main`. Review the complete diff. Keep unrelated scripts, caches, screenshots, pasted chat, secrets, database URLs, signed URLs, and customer data out of the commit.

Open a PR. Wait for Cloudflare Pages, Active App verification, build-and-check, and security-scan gates. Merge only if all required gates pass. Verify the merge commit separately from the Pages deployment and separately from live smoke checks. Never call a local commit, pushed branch, merged PR, or Pages deployment a live application release without the corresponding evidence.

If the task produces only a design or evidence result, use a docs-only PR. Do not force an infrastructure implementation without an authorized target and freshness proof.

## Required report-back

After completing Task 001, append a report to `claude/reports.md` using this exact structure:

```md
## Claude report — Task 001 — YYYY-MM-DD
**Status:** DONE / PARTIAL / BLOCKED / UNVERIFIED
**Scope:** What was inspected or changed.
**Evidence:** Tests, live read-only checks, files, commit, PR, merge, and deployment state. State each separately.
**Preserved:** Existing customer, admin, catalog, order, payment, stock, auth, storage, and deployment behavior preserved.
**Blockers:** Exact owner/provider access or evidence still required. Never include secrets.
**Next task:** The next numbered task Claude recommends, with one sentence explaining why it is next.
```

Also update `AGENT_HANDOFF.md` with the required Status, Last completed, Stopped at, Files/areas changed, Remaining work, Blocker, Next safe action, and Verification fields. State whether each result is local, committed, pushed, merged, or deployed.

## Numbering rule for the next command

This file is Task 001. When Manus prepares the next command, it must create `claude/CLAUDE_TASK_002.md`. Claude must not invent a new task number, skip a number, or treat an old historical queue item as the next command. The next file must begin from the latest `main` and the newest Claude report.

The expected later sequence is:

- **Task 002:** implement and test the freshness/promotion contract if Task 001 proves a safe source-only change is possible; otherwise prepare the owner/provider prerequisite checklist.
- **Task 003:** validate a non-production database standby without overwriting production data.
- **Task 004:** validate R2 object inventory, checksum parity, and storage cutover/rollback without rotating the existing credential.
- **Task 005:** add quota/usage observability and alert/release gates for Render, Neon, Cloudflare, R2, and Upstash where authorized usage APIs exist.
- **Task 006:** rehearse read failover, write pinning, rollback, and recovery on isolated targets.
- **Task 007:** perform the controlled production migration or promotion only after explicit approval, freshness evidence, secret/configuration parity, and all hosted gates pass.
- **Task 008:** complete post-release verification and update the operational runbook.

These later tasks are a roadmap, not permission to perform provider mutations now.

## Non-negotiable safety rules

- Never create extra accounts or cycle accounts to evade free-tier limits.
- Never automatically promote an empty, stale, schema-only, or unknown-lag database.
- Never use an asynchronous full mirror as a zero-loss transactional standby.
- Never overwrite production Neon or R2 data as an experiment.
- Never rotate the existing R2 credential.
- Never create test orders, payments, uploads, customer records, or stock changes.
- Never replay a mutation to a read-only or secondary origin.
- Never place a secret, database URL, token, private key, signed URL, payment detail, or customer data in the repository or report.
- Preserve the 70-product catalog, product-detail behavior, pricing, checkout calculations, COD 25% advance rule, payment evidence, idempotency, authentication, admin controls, stock, mockups, R2 images, and existing deployment path.
- Stop and report the exact blocker when provider access or replication evidence is missing.
