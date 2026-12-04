

## Product activation checkpoint (2026-12-05)

```text
Status: complete — 60 staged products activated and published
Last completed: Rehearsed the idempotent activation on a temporary Neon branch,
  applied it to production, linked every staged draft to its product row, merged
  PR #122 into main, and completed live customer/admin-boundary verification.
Stopped at: After production activation, normal GitHub merge, hosted checks, and
  live API/page verification.
Files/areas changed: lib/db/src/schema/index.ts; lib/db/migrations/
  010_activate_product_draft_proposals.sql; this handoff.
Remaining work: None for the requested 60-product activation scope.
Blocker: None.
Next safe action: Manage launch stock, imagery, prices, and featured status from
  the existing Admin Products panel as ordinary products; do not rerun the
  activation migration manually outside the migration runner.
Verification: Temporary Neon rehearsal passed with 70 products, 70 unique slugs,
  10 activated rows per family, accurate category counts, valid prices/stock,
  zero invalid draft links, and unchanged 74 orders/40 customers. Production
  matched those checks. Live readiness returned HTTP 200 with db=true and
  catalog=true; public product listing returned 70 products; pages 1/2/3
  returned 24/24/22 products; one detail route per family returned HTTP 200;
  water-bottles filtering returned 10 products; sitemap returned HTTP 200 with
  60 activated product URLs; /admin/products returned HTTP 200; protected draft
  API returned the expected HTTP 401. PR #122 hosted checks all passed:
  Cloudflare Pages, active app verification, CI build-and-check, and security
  scan. Main merge commit: 34ef48a8a816a2bd3c45439d4ea0c3717ddd8d7b.
```
