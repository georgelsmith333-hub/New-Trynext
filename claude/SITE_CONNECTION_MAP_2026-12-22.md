# Trynext site connection map — 2026-12-22

This document is the current Claude-facing map of how Trynext is wired. It separates repository code from effective provider state. A value in source code or `render.yaml` describes intended wiring; it does not prove that the same value is active in a provider dashboard.

## The request path customers use

1. A browser loads the storefront from the Cloudflare Pages project that builds `artifacts/trynex-storefront/dist`. The repository build output is declared in `wrangler.toml`.
2. Storefront code calls same-origin paths such as `/api/products`, `/api/auth/login`, `/api/orders`, `/api/storage/...`, and `/api/ai/...`. The shared client code lives in `lib/api-client-react`; the API contract lives in `lib/api-spec` and `lib/api-zod`.
3. Cloudflare Pages Functions handle `/api/*`. The routing implementation is `functions/api/[[catchall]].ts`. The origin-role policy is `functions/gateway-config.ts`.
4. The Pages gateway forwards requests to the configured Render API origin. The committed primary origin is `https://trynex-lifestyle-main-render.onrender.com`. The committed read origin is currently the same service because the former standby is not approved as healthy.
5. The Render Node service runs `artifacts/api-server`. `render.yaml` declares the build command, start command, health path `/api/health/readiness`, automatic deploy behavior, and secret names. The effective Render service settings must still be checked in Render when a provider fact matters.

## Why the Pages gateway exists

Cloudflare Pages is the public edge and static storefront host. The API remains on Render. The gateway keeps the browser on one origin and prevents the browser from needing direct API-origin knowledge.

The gateway sends writes, authenticated requests, admin actions, AI work, and other non-idempotent operations to the primary origin. Only bounded anonymous public reads can use read origins. Authorization-bearing requests are not eligible for public-read failover. The gateway never treats a database or cache fallback as proof of safe promotion.

The gateway policy is defined in `functions/gateway-config.ts`:

- Primary-only operations include checkout/order work, admin, authentication, AI generation, liveness/readiness, and other stateful requests.
- Safe anonymous reads include catalog, categories, blog, testimonials, settings, health, and sitemap paths, subject to the explicit route policy.
- `API_PRIMARY_ORIGIN` and `API_READ_ORIGINS` may override committed origins at the Pages environment level. `API_ORIGINS` is a legacy read-only fallback and must not silently become the write authority.
- Timeouts and bounded retry rules are part of the gateway. A successful Pages check or a local build does not prove live request behavior.

## Render API responsibilities

The API is an Express/TypeScript service in `artifacts/api-server`.

It owns the server-side behavior for:

- customer authentication, guest sessions, admin sessions, roles, and JWT/cookie handling;
- products, categories, blog, testimonials, reviews, settings, customers, orders, stock, order status, payment evidence, and activity logs;
- Design Studio upload grants, object access, mockup rendering, cart snapshots, and order metadata;
- AI generation and reference routes, subject to provider credentials and route limits;
- optional Telegram notifications and webhooks;
- optional SMTP email;
- optional Upstash Redis caching and transient queue/cache state;
- health, readiness, deployment-status, scheduler, and backup-sync routes.

The service must run with production secrets in Render’s secret manager. Secret names are visible in `render.yaml`; secret values must never be placed in Git or chat.

The service health model distinguishes liveness from readiness. Readiness requires the database path needed for database-backed traffic. Redis is optional and disposable; it is not the authority for orders, stock, payments, authentication, or customer data.

## Database connection and failover behavior

The shared schema is in `lib/db/src/schema/index.ts`. The current connection candidate order in `lib/db/src/index.ts` is:

1. `DATABASE_URL_MAIN`
2. `DATABASE_FAILOVER`
3. `DATABASE_ANALYTICS`
4. `DATABASE_URL_TRYNEXT_DB`
5. `DATABASE_URL`

The code selects the first reachable candidate whose public schema contains both `products` and `orders`. That check proves connectivity and minimum schema presence only. It does not prove freshness, replication, matching rows, matching checksums, safe write authority, or zero-loss failover.

The committed `render.yaml` separately declares a Render-managed database named `trynext-db` and maps `DATABASE_URL` to its connection string. The effective production database target may be set or overridden in the Render service environment. The repository cannot prove which Neon project or branch the live service currently uses. Do not run a production query, restore a branch, change a database variable, or promote a candidate based only on this file.

The database backup synchronizer is an asynchronous full mirror. Its target is not automatically a safe promotion target. `BACKUP_SYNC_ENABLED` is explicitly `false` in the committed Render blueprint, and the current owner evidence says no active non-production standby has been verified.

`DURABLE_ORDER_IDEMPOTENCY` is a separate exact-string feature flag. The durable order guard is active only when it equals `"true"`. The flag must not be enabled or inferred from the presence of migration files. Persistent idempotency schema work is preparation/dry-run only unless the owner gives separate exact approval.

## Cloudflare R2 and object storage

`artifacts/api-server/src/lib/objectStorage.ts` selects storage in this order:

- Cloudflare R2 through the S3-compatible API when the R2 variables are present;
- a generic S3-compatible backend when its variables are present;
- local storage for development or an explicitly configured local path.

R2-related secret names include `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, and optional public-base/endpoint settings. The API creates signed or API-mediated upload paths and serves objects through API routes where required.

Product images and application objects may use public R2 URLs. Customer uploads, payment evidence, and mockup assets require stronger provenance and availability checks. A read-only bucket inventory or a configured CORS policy does not prove that a real browser upload succeeds. Do not change R2 CORS, credentials, bucket contents, or upload behavior without explicit owner authorization.

## Redis and queues

Upstash Redis is optional. The API recognizes REST URL/token variables and uses Redis for disposable cache or transient coordination. In-process fallback may be used when Redis is unavailable. Redis must not be used as a replacement for PostgreSQL or as a failover authority.

The API also contains mockup-queue and scheduler code. The effective scheduler and queue configuration must be read from the service environment and health output. Do not assume a background job is running merely because the source contains a scheduler.

## Auth, notifications, email, payments, and AI

Authentication uses API routes and database-backed sessions or JWT/cookies. Google and Facebook login require their corresponding configured client values. Admin authentication uses admin password/JWT/session settings. Never request or record credential values in a Claude reply.

Telegram support exists in source through `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, and `TELEGRAM_CHAT_ID`. The owner’s current decision is that contact messages are stored in Admin Activity Log only; Telegram and email notifications remain unconfigured. Do not claim Telegram delivery.

SMTP email support exists through `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM`. Source support for SMTP does not prove that an SMTP provider is configured or that delivery works.

Payment methods and customer contact values are settings-driven. The 25% COD advance policy and order safeguards must remain unchanged. No real checkout, payment, order, stock mutation, or customer notification may be used as a test without separate explicit approval.

AI routes can use provider credentials such as OpenAI, Pollinations, OpenRouter, Imgur, and related configured services. The presence of a provider branch in source does not prove that the provider is configured, available, paid, or approved for production. AI and mockup work must stay within the repository’s existing safety gates.

## GitHub and automatic deployment connections

The authoritative repository is `georgelsmith333-hub/New-Trynext`. Normal pushes and merges are source-control events. CI checks run from GitHub Actions. The connected Cloudflare Pages project can build from the repository and report a Pages check on pull requests.

The current Render service is documented as tracking the repository’s `main` branch and auto-deploying from source. A Render deployment result, a Cloudflare Pages check, a merged commit, and a live browser smoke check are separate facts. Claude must report them separately.

No source file proves that the current production custom-domain DNS, Pages deployment, Render environment variables, Neon target, R2 credentials, Redis credentials, SMTP, Telegram, or AI provider settings match the intended map. Those are provider-side facts and require dated read-only evidence or owner action.

## What Claude may do now

Claude may continue with source review, local tests, throwaway Postgres tests, documentation reconciliation, and sanitized evidence analysis. Claude may prepare reversible migration plans and dry runs, but must not run production migrations or queries against an unconfirmed target.

Claude must ask the owner/provider for evidence rather than guessing when the work needs a real phone, live browser behavior, real R2 upload, authenticated admin export, current database target, migration list, replication freshness, provider credentials, DNS, CORS, or deployment configuration.

The immediate owner inputs remain:

- a verified non-production standby target and named replication/snapshot mechanism;
- last successful sync time, schema compatibility, comparable counts/checksums, and freshness watermark;
- an authorized read-only `_migrations` listing from a confirmed production database target;
- a true sanitized admin product export containing active status;
- real-phone Design Studio evidence;
- approved harmless live upload/Add-to-Cart evidence without checkout;
- water-bottle approval and saved evidence for the 94 candidate surfaces.

## Source files to read first

- `CLAUDE.md` — repository rules and safety boundaries.
- `AGENTS.md` — project-wide agent rules.
- `AGENT_HANDOFF.md` — dated operational history; use its newest section, not old entries.
- `CLAUDE_HANDOFF_CHECKLIST.md` — current Claude checklist.
- `functions/gateway-config.ts` — Pages-to-Render origin roles and mutation/read routing.
- `functions/api/[[catchall]].ts` — Pages API proxy implementation.
- `render.yaml` — intended Render service/database blueprint and secret names.
- `artifacts/api-server/src/index.ts` and `artifacts/api-server/src/app.ts` — API boot and middleware.
- `lib/db/src/index.ts` — database candidate order and schema probe.
- `artifacts/api-server/src/lib/objectStorage.ts` — R2/S3/local storage selection.
- `claude/CLAUDE_NEEDS.md` — current owner inputs and unresolved evidence gates.

## Evidence labels Claude must use

Use **source-wired** for behavior visible in repository code. Use **provider-reported** for a dated dashboard/API result. Use **live-observed** for a dated request or browser check. Use **local-tested** or **throwaway-tested** for isolated verification. Use **unknown** when the repository cannot establish the effective provider setting. Never upgrade one label into another.
