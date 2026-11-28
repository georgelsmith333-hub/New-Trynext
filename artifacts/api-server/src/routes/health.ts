import { Router, type IRouter, type Request, type Response } from "express";
import { sql } from "drizzle-orm";
import { db, pool } from "@workspace/db";
import { getConfiguredGoogleClientId } from "./auth";
import { ObjectStorageService } from "../lib/objectStorage";
import { getRedisStatus } from "../lib/redis";

const router: IRouter = Router();

async function checkCatalog(): Promise<void> {
  // A plain SELECT 1 can stay green while an external production database is
  // missing a product column required by the storefront. Exercise the same
  // catalog tables used by public reads so readiness reflects real service
  // capability rather than process/database reachability alone.
  await db.execute(sql`
    SELECT p.id
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.created_at DESC
    LIMIT 1
  `);
}

type BlogDiagnostics = {
  status: "ok" | "error";
  totalPosts: number | null;
  publishedPosts: number | null;
};

const BLOG_DIAGNOSTIC_TIMEOUT_MS = 1_500;
const BLOG_DIAGNOSTIC_ERROR: BlogDiagnostics = {
  status: "error",
  totalPosts: null,
  publishedPosts: null,
};
let blogDiagnosticsInFlight: Promise<BlogDiagnostics> | null = null;

function hasBlogDiagnosticPoolCapacity(): boolean {
  const stats = pool as unknown as {
    idleCount: number;
    totalCount: number;
    waitingCount: number;
    options?: { max?: number };
  };
  const configuredMax = stats.options?.max;
  const max = Number.isSafeInteger(configuredMax) && (configuredMax ?? 0) > 0
    ? configuredMax as number
    : 10;
  // One idle client at max capacity is reserved for ordinary/readiness queries;
  // otherwise this diagnostic could take the only immediately available slot.
  return stats.waitingCount === 0 && (stats.idleCount > 1 || stats.totalCount < max);
}

function parsePublishedBlogResult(result: unknown): BlogDiagnostics {
  const rows = Array.isArray(result)
    ? result
    : (result as { rows?: unknown[] } | null)?.rows;
  const row = rows?.[0] as { total_count?: unknown; published_count?: unknown } | undefined;
  if (!row) throw new Error("blog diagnostics returned no aggregate row");
  const totalPosts = Number(row.total_count);
  const publishedPosts = Number(row.published_count);
  if (!Number.isSafeInteger(totalPosts) || totalPosts < 0 ||
      !Number.isSafeInteger(publishedPosts) || publishedPosts < 0 || publishedPosts > totalPosts) {
    throw new Error("blog diagnostics returned invalid counts");
  }
  return { status: "ok", totalPosts, publishedPosts };
}

async function loadPublishedBlog(): Promise<BlogDiagnostics> {
  try {
    const result = await db.transaction(async (tx) => {
      // Bound server work even if a health request times out at the API layer.
      await tx.execute(sql`SET LOCAL statement_timeout = 1000`);
      return tx.execute(sql`
        SELECT COUNT(*)::int AS total_count,
               COUNT(*) FILTER (WHERE published = TRUE)::int AS published_count
        FROM blog_posts
      `);
    });
    return parsePublishedBlogResult(result);
  } catch {
    // Blog visibility is reported independently; a diagnostic failure must not
    // alter the established DB/catalog readiness decision or leak SQL details.
    return BLOG_DIAGNOSTIC_ERROR;
  }
}

async function checkPublishedBlog(): Promise<BlogDiagnostics> {
  // Do not queue optional diagnostics behind a saturated shared pool. Pool
  // acquisition can otherwise outlive the response deadline before PostgreSQL
  // sees the transaction-local statement timeout.
  if (!blogDiagnosticsInFlight && !hasBlogDiagnosticPoolCapacity()) return BLOG_DIAGNOSTIC_ERROR;

  if (!blogDiagnosticsInFlight) {
    const pending = loadPublishedBlog();
    blogDiagnosticsInFlight = pending;
    void pending.then(() => {
      if (blogDiagnosticsInFlight === pending) blogDiagnosticsInFlight = null;
    });
  }

  const pending = blogDiagnosticsInFlight;
  let timeout: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      pending,
      new Promise<BlogDiagnostics>((resolve) => {
        timeout = setTimeout(() => resolve(BLOG_DIAGNOSTIC_ERROR), BLOG_DIAGNOSTIC_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

router.get("/healthz", async (_req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  // Run DB + Redis checks concurrently so a slow dependency doesn't block the other.
  // getRedisStatus() bypasses the in-process fallback so a real Upstash outage
  // is reported as "error" instead of silently succeeding via in-memory map.
  const [dbResult, redisResult] = await Promise.allSettled([
    db.execute(sql`SELECT 1`),
    getRedisStatus(),
  ]);
  // Start the optional aggregate only after the primary health probes finish;
  // it must not take a scarce client from the required DB reachability check.
  const blog = await checkPublishedBlog();

  const dbStatus = dbResult.status === "fulfilled" ? "ok" : "error";

  // Extract Redis mode — default to "error" if the check itself threw (shouldn't happen).
  const redisMode = redisResult.status === "fulfilled" ? redisResult.value.mode : "error";
  const redisDetail = redisResult.status === "fulfilled" ? redisResult.value.detail : undefined;
  const storageBackend = new ObjectStorageService().getBackendName();

  // Overall status hierarchy:
  //   "error"    — DB is unreachable (requests cannot be served)
  //   "degraded" — Upstash Redis was configured but is unreachable (cache misses, no data loss)
  //   "ok"       — all configured services healthy (redis "not_configured" is intentional, not a problem)
  let overallStatus: "ok" | "degraded" | "error";
  if (dbStatus === "error") {
    overallStatus = "error";
  } else if (redisMode === "error") {
    overallStatus = "degraded";
  } else {
    overallStatus = "ok";
  }

  res.json({
    status: overallStatus,
    db: dbStatus,
    redis: redisMode,
    ...(redisDetail ? { redis_detail: redisDetail } : {}),
    blog,
    storage: storageBackend,
    runtimeRole: process.env.TRYNEXT_RUNTIME_ROLE ?? "primary",
    schedulerEnabled: process.env.SCHEDULER_ENABLED !== "false",
    backupSyncEnabled: process.env.BACKUP_SYNC_ENABLED === "true",
    ts: new Date().toISOString(),
  });
});

// Storage backend health. Reports the active backend, whether it is a
// portable (production-ready) backend, and whether the configured bucket is
// reachable with the current credentials. Presigning alone is not enough:
// signing a URL is local work and can succeed even when the bucket rejects
// every subsequent upload.
router.get("/health/storage", async (_req, res) => {
  const svc = new ObjectStorageService();
  const backend = svc.getBackendName();
  let reachable = false;
  let error: string | null = null;
  try {
    await svc.checkBackendAccess();
    reachable = true;
  } catch (err) {
    // Provider exceptions may include credentials or internal URLs; keep this
    // public health response to a stable, non-sensitive error code.
    error = "storage_unavailable";
  }
  res.json({
    backend,
    portable: backend === "r2" || backend === "s3",
    reachable,
    error,
  });
});

// Strict-contract auth diagnostic. Returns ONLY the three required
// booleans so external monitors / curl-based smoke checks have a stable
// shape. Never returns secret values. The richer diagnostic with
// per-column / per-table booleans lives at /api/auth/health.
router.get("/health/auth", async (_req, res) => {
  let dbReachable = false;
  try {
    await db.execute(sql`SELECT 1`);
    dbReachable = true;
  } catch {
    // dbReachable stays false
  }
  res.json({
    google_configured: Boolean(await getConfiguredGoogleClientId()),
    jwt_secret_present: Boolean(process.env.JWT_SECRET),
    db_reachable: dbReachable,
  });
});

// NOTE: /admin/system/health and /admin/system/env-status must remain defined
// only in routes/systemHealth.ts. Keep this router free of duplicate handlers so
// the nested `services.*` and `vars` shapes stay the single source of truth.

// Note: POST /api/admin/system/flush-cache is handled by routes/systemHealth.ts
// which is mounted correctly at /api and uses redisCacheDel.

// ── GET /api/health/liveness ──────────────────────────────────────────────
// Lightweight liveness probe for external monitoring (K8s, UptimeRobot, etc.).
// Returns fast 200 with minimal overhead — no DB query needed.
router.get("/health/liveness", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    runtimeRole: process.env.TRYNEXT_RUNTIME_ROLE ?? "primary",
  });
});

// ── GET /api/health/readiness and /api/readyz ──────────────────────────────
// Readiness probe — checks that the API can serve real requests by
// pinging the database. Keep both paths as aliases because the gateway,
// monitors, and older deployment documentation use both contracts.
const readinessHandler = async (_req: Request, res: Response) => {
  let dbOk = false;
  let catalogOk = false;
  let dbLatencyMs = 0;
  try {
    const t0 = Date.now();
    await db.execute(sql`SELECT 1 AS ok`);
    dbLatencyMs = Date.now() - t0;
    dbOk = true;
    await checkCatalog();
    catalogOk = true;
  } catch {
    // The response distinguishes a reachable database from a broken catalog
    // schema, so callers can tell a migration issue from a connection outage.
  }

  const overall = dbOk && catalogOk ? "ok" : "error";
  const httpStatus = dbOk && catalogOk ? 200 : 503;
  // Start the optional query after the readiness-critical DB/catalog work so it
  // cannot consume a connection before this request performs its core checks.
  const blog = await checkPublishedBlog();

  res.status(httpStatus).json({
    status: overall,
    db: dbOk,
    catalog: catalogOk,
    blog,
    dbLatencyMs,
    uptime: Math.floor(process.uptime()),
    memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    runtimeRole: process.env.TRYNEXT_RUNTIME_ROLE ?? "primary",
    schedulerEnabled: process.env.SCHEDULER_ENABLED !== "false",
    backupSyncEnabled: process.env.BACKUP_SYNC_ENABLED === "true",
    timestamp: new Date().toISOString(),
  });
};

router.get("/health/readiness", readinessHandler);
router.get("/readyz", readinessHandler);

export default router;
