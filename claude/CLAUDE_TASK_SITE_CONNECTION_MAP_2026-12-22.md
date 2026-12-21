# Claude task — verify the Trynext site connection map

**Requested by:** owner, relayed by Manus on 2026-12-22
**Repository:** `georgelsmith333-hub/New-Trynext`
**Scope:** source review, local/throwaway verification, and documentation only.

## Objective

Read `claude/SITE_CONNECTION_MAP_2026-12-22.md` and verify that it matches the current repository source. The purpose is to give Claude a single accurate map of where the storefront, Pages gateway, Render API, database candidates, R2/S3 storage, Redis, authentication, payments, notifications, AI providers, scheduler, GitHub, and deployment checks connect.

## Required work

1. Read `CLAUDE.md`, `AGENTS.md`, the newest dated sections of `AGENT_HANDOFF.md` and `CLAUDE_HANDOFF_CHECKLIST.md`, then read the connection map.
2. Check each source claim against the current files named in the map. Correct only source-level inaccuracies.
3. Identify contradictions between current source and historical memory files. Do not silently adopt historical provider claims.
4. Report each connection as `source-wired`, `local-tested`, `throwaway-tested`, `provider-reported`, `live-observed`, or `unknown`.
5. Add a concise dated checkpoint to `claude/reports.md` and `AGENT_HANDOFF.md` with files reviewed, corrections, tests, limitations, and the next safe action.
6. If a source-level gap or contradiction is found, open a small documentation or test PR. Do not make a provider or runtime change merely to prove the map.

## Hard boundaries

- Do not inspect or mutate production orders, customers, payments, stock, bucket objects, database rows, DNS, CORS, Render settings, Neon settings, Upstash settings, Cloudflare settings, credentials, secrets, or feature flags.
- Do not run migrations or the `_migrations` query against an unconfirmed production target.
- Do not enable `DURABLE_ORDER_IDEMPOTENCY`.
- Do not claim that `render.yaml` proves the effective Render database target or secret values.
- Do not claim that a Cloudflare Pages check proves a live smoke test.
- Do not claim Telegram, SMTP, R2 uploads, AI providers, scheduler jobs, or replication are active without dated provider/live evidence.
- Preserve the 25% COD advance policy, order safeguards, water-bottle hold, and 94-candidate-surface gate.
- Do not merge, close, force-push, or rewrite another owner/Manus branch.

## Safe stopping point

If the map is accurate enough and no source gap is found, do not create a no-op code PR. Record that Claude is waiting for the owner evidence listed in `claude/CLAUDE_NEEDS.md`, especially the verified non-production standby inputs, N12 migration list, N11 active-status export, and real-device/live upload evidence.
