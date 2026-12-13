# Trynext Lifestyle hosting audit and failover plan

**Audit date:** 2026-12-10
**Production domain:** `https://trynext.shop`
**Repository:** `georgelsmith333-hub/New-Trynext`

## Current production topology

The customer-facing site is the Cloudflare Pages project `trynext-shop-new`, connected to `georgelsmith333-hub/New-Trynext` on `main`. Its canonical domains are `trynext.shop` and `www.trynext.shop`. The latest verified production deployment is commit `4c811e5d2790e92c23b0b2c1a572862e66b8a8a6`; the deployment succeeded and the existing production smoke checks returned HTTP 200. Older Pages projects remain in the account, but they do not own the canonical domain and should not be treated as production.

The active API is Render service `trynex-lifestyle-main-render` in the `Azim's workspace` workspace, running as a Free Node web service in Oregon at `https://trynex-lifestyle-main-render.onrender.com`. It deploys from the same GitHub repository and `main` branch. The legacy Render service `trynex-lifestyle` is suspended and points to the old repository. It is not an active production origin.

The source-of-truth database is Neon project `trynex` in `us-east-1`, on the Free plan, with the ready `production` branch. The schema contains the complete ecommerce surface: products, orders, customers, administrators, sessions, idempotency keys, settings, mockups, drafts, reviews, blog content, and related tables. The Cloudflare R2 bucket `trynex` stores product and application objects. Redis is optional Upstash cache state; it is not an authority for orders, stock, payments, authentication, or customer data.

## Measured usage and headroom

Neon reported 90,551,162 data-transfer bytes, 21,299 compute seconds, and 82,256 active seconds for the primary project during 2026-12-01 through 2027-01-01. The primary branch logical size is 91,226,112 bytes, approximately 87 MiB, versus Neon’s 1 GiB per-project storage allowance. The largest table is `design_drafts` at approximately 50 MB; `orders` is approximately 3.9 MB and `products` approximately 168 kB. The secondary project `trynex-db` reported only 107,006 transfer bytes and 160 compute seconds in the same observation period. These numbers show substantial current headroom, but they do not prove that the secondary database is current or safe for writes. Neon’s Free plan currently provides 100 CU-hours per project per month, 1 GB Postgres storage per project, 20 GB total account storage, and 5 GB public transfer per project per month. When a project exhausts compute or transfer, that project is restricted; the other projects are not automatically converted into a transactionally synchronized replacement. [1]

The active R2 bucket contains 174 listed objects totaling 59,990,674 bytes, approximately 57.2 MiB. The listing was read-only, complete, and not truncated. This is far below Cloudflare R2’s documented Free allowance of 10 GB-month storage, 1 million Class A operations per month, and 10 million Class B operations per month, with free standard-storage egress. The object listing does not measure monthly operation counts or historical egress. [2]

Render’s queried memory samples were mostly approximately 129–251 MB on the 512 MB Free service. The metrics response contained multiple short-lived instance labels, consistent with restarts or deployments, but the requested `instance_count` and `http_request_count` series were empty. The empty HTTP series is not evidence of zero traffic. The available response is insufficient to calculate reliable instance-hour consumption or request volume. Render documents 750 Free instance-hours per workspace per calendar month, sleep after 15 minutes without inbound traffic, an approximately one-minute wake, one 512 MB instance, and an ephemeral filesystem. [3]

Cloudflare’s current connector can inspect Pages deployments, Workers inventory, and R2 objects, but the account billing and usage endpoints returned HTTP 403 because the connected credential lacks `billing:read`. Therefore current Pages/Workers invocation consumption is not claimed. Pages’ published limits remain relevant capacity constraints: 500 builds per month, one concurrent build, 20,000 files per site, 25 MiB maximum individual asset, 100 Pages projects per account, and 100 custom domains per project. [4]

Upstash consumption is not measurable from the connected environment because no Upstash account connector is available. The official pricing page currently lists the Free Redis tier as 250 MB data, 10 GB monthly bandwidth, and 500,000 monthly commands. The same page identifies the Free tier as intended for prototypes and hobby projects, so it should not be represented as a production HA system. [5]

## What the current failover code really does

The database candidate order is `DATABASE_URL_MAIN`, `DATABASE_FAILOVER`, `DATABASE_ANALYTICS`, `DATABASE_URL_TRYNEXT_DB`, and finally `DATABASE_URL`. Startup and connection-error recovery select the first reachable candidate with `products` and `orders` tables. That is a useful availability fallback, but schema reachability is not a freshness check. A candidate can contain the complete schema and still be missing a recent order, stock decrement, payment-evidence update, customer change, or idempotency record.

The configured backup synchronizer performs a full mirror every 30 minutes when explicitly enabled. It verifies table compatibility, protects against an empty source, truncates target tables, copies rows in dependency order, and resynchronizes sequences. This protects against some disaster scenarios but is asynchronous and destructive to the target copy by design. A write after the last successful sync can be absent from the target. It therefore cannot safely be treated as automatic zero-loss promotion.

The Pages gateway has a safer boundary. Writes, authenticated requests, administration, AI work, and other non-idempotent operations remain pinned to the primary. Only bounded anonymous public reads may use configured read origins, and failed reads may be retried. The current committed configuration routes both primary and reads to the verified active Render service because the former standby is suspended. The API runtime also rejects mutations when it is explicitly configured as a standby. These safeguards preserve order idempotency and prevent replaying a customer mutation against a read-only origin, but they do not create database replication.

R2 currently selects one backend. There is no verified dual-write or object-replication path, so moving the API alone would not guarantee that product images, customer uploads, payment evidence, or mockup assets exist at the replacement backend. Redis has optional primary and secondary best-effort cache support, but cache fallback cannot preserve authoritative ecommerce state.

## Compliant target architecture

The professional design is one authoritative write database, one provider-native or otherwise transactionally replicated standby, and separate read replicas only when their lag is observable. Every order, stock change, payment-evidence update, authentication mutation, and idempotency-key write must commit to the authority. A promotion controller must require an explicit operator-approved promotion token plus a freshness proof from the replication system. It must reject an empty, schema-only, stale, or unknown-lag candidate. It must never promote merely because a connection succeeds.

Object storage needs its own replication contract. New objects should be written to the authoritative bucket and, during a migration window, copied to an independently verified destination with checksums and a manifest. The application should only switch a storage backend after a complete object/key inventory and checksum comparison. Existing R2 credentials must not be rotated. Customer uploads and payment evidence require special verification because losing them is not equivalent to losing a cache entry.

The Pages gateway should remain a stable public edge. It may fail over safe reads after health and freshness checks, but it should not replay mutations. API deployment candidates should be immutable builds from the same Git commit, with secrets, Telegram settings, auth configuration, payment configuration, and storage bindings provisioned before traffic changes. DNS or edge-origin changes require a controlled provider action and propagation verification; free-tier quota exhaustion cannot guarantee seamless zero-downtime migration.

Quota monitoring can be automated as an alerting and release-gate function. It should report Neon compute/transfer/storage, Render instance-hour and service status, Cloudflare build and object-storage usage where authorized, and Upstash data/bandwidth/commands where connected. It should stop new migration activity or request operator approval when a threshold is reached. It should not create or rotate accounts to evade a limit. Cloudflare’s terms expressly prohibit exceeding or circumventing service limitations, and Render reserves the right to create limits or suspend access. [6] [7]

## Safe implementation decision for this checkpoint

No provider account, DNS record, secret, R2 object, Neon production row, order, payment, or customer record was changed during this audit. No second account was created. No candidate was promoted. That is intentional: the connected evidence does not prove that `trynex-db`, the archived Neon branch, or any configured database URL is a zero-loss transactional standby, and the current connectors do not provide the billing or Upstash usage data needed to implement quota-triggered migration responsibly.

The safe release content for this checkpoint is the durable audit and handoff update. Existing application behavior remains unchanged. A code change that automatically writes to a reachable but stale database would make the requested “nothing missed” guarantee less true, not more true, so it is not being introduced without a real replication freshness mechanism and an authorized target.

The next safe production step is to obtain or authorize one of the following: a provider-native transactional standby with lag/LSN visibility; an explicitly owned second provider account approved under its terms; or a paid/production plan with documented HA and usage APIs. Then configure the standby in a non-production validation path, run a checksum/count/lag comparison without overwriting the primary, verify R2 inventory and secrets, and only afterward add a fail-closed promotion controller and perform a controlled release through GitHub, CI, Render, and Cloudflare.

## References

[1]: https://neon.com/docs/introduction/plans "Neon plans and Free plan quotas"
[2]: https://developers.cloudflare.com/r2/pricing/ "Cloudflare R2 pricing and included usage"
[3]: https://render.com/docs/free "Render Free instance limits"
[4]: https://developers.cloudflare.com/pages/platform/limits/ "Cloudflare Pages platform limits"
[5]: https://upstash.com/pricing/redis "Upstash Redis pricing and Free tier"
[6]: https://www.cloudflare.com/website-terms/ "Cloudflare Website Terms"
[7]: https://render.com/terms "Render Terms of Service"
