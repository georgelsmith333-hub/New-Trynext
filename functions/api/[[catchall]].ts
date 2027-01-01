/*
 * Cloudflare Pages Function — route-aware API gateway for the 4-Render
 * multi-route topology.
 *
 * Routing:
 *   WRITES (POST/PUT/PATCH/DELETE), ADMIN, AUTH and AI generation
 *       → PRIMARY only (4th Render). Never replayed to a standby, even after
 *         an ambiguous timeout, so a mutation can never be duplicated.
 *   SAFE PUBLIC READS (anonymous GET/HEAD on the allowlist below)
 *       → READ origins in round-robin (load splitting across Render 2/3),
 *         with bounded failover on 502/503/504/network failure and a short
 *         down-skip so a suspended origin is not hammered. The primary is the
 *         LAST read candidate so it stays light.
 *   OPTIONS → answered at the edge.
 *
 * Origins come from functions/gateway-config.ts (authoritative, committed) or
 * the dashboard env overrides (API_PRIMARY_ORIGIN / API_READ_ORIGINS). There is
 * no hardcoded Render fallback: if a role has no origin the gateway fails
 * closed with a truthful JSON error instead of pinning traffic to a dead host.
 */

import { settingsCacheKey } from "../_theme";
import {
  REQUEST_TIMEOUT_MS,
  READ_TOTAL_BUDGET_MS,
  RETRYABLE_STATUSES,
  ORIGIN_DOWN_SKIP_MS,
  ORIGIN_DOWN_THRESHOLD,
  isSafePublicRead,
  isPrimaryOnlyRead,
  primaryRequestTimeoutMs,
  resolveOrigins,
} from "../gateway-config";

const CANONICAL_STOREFRONT_URL = "https://trynext.shop";

interface GatewayEnv {
  API_URL?: string;
  API_ORIGIN?: string;
  TRYNEXT_API_URL?: string;
  API_ORIGINS?: string;
  API_PRIMARY_ORIGIN?: string;
  API_READ_ORIGINS?: string;
}

const DOWN_STATE = new Map<string, { fails: number; skipUntil: number }>();
let readCursor = 0;

function markFailure(origin: string): void {
  const entry = DOWN_STATE.get(origin) ?? { fails: 0, skipUntil: 0 };
  entry.fails += 1;
  if (entry.fails >= ORIGIN_DOWN_THRESHOLD) {
    entry.skipUntil = Date.now() + ORIGIN_DOWN_SKIP_MS;
  }
  DOWN_STATE.set(origin, entry);
}

function markSuccess(origin: string): void {
  DOWN_STATE.delete(origin);
}

function isSkipped(origin: string): boolean {
  const entry = DOWN_STATE.get(origin);
  if (!entry) return false;
  if (Date.now() >= entry.skipUntil) {
    DOWN_STATE.delete(origin);
    return false;
  }
  return true;
}

/** Read origins in round-robin order, skipping origins briefly marked down. */
function orderedReadOrigins(origins: string[]): string[] {
  const healthy = origins.filter((origin) => !isSkipped(origin));
  const pool = healthy.length > 0 ? healthy : origins;
  if (pool.length === 0) return [];
  const start = readCursor % pool.length;
  readCursor += 1;
  return [...pool.slice(start), ...pool.slice(0, start)];
}

function corsHeaders(origin: string): Headers {
  const headers = new Headers();
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Idempotency-Key");
  headers.set("Access-Control-Allow-Methods", "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS");
  headers.set("Vary", "Origin");
  return headers;
}

function makeTargetUrl(origin: string, path: string, search: string): URL {
  return new URL(`/api/${path}${search}`, `${origin}/`);
}

function shouldRetryReadResponse(response: Response): boolean {
  if (RETRYABLE_STATUSES.has(response.status)) return true;
  return response.status === 404
    && response.headers.get("x-render-routing")?.toLowerCase() === "no-server";
}

function publicReadCacheControl(path: string): string {
  // Catalog reads are safe to serve stale while a suspended Render instance
  // wakes. Mutations bump the API-side generation and the short browser TTL
  // keeps admin/catalog changes visible quickly.
  if (path === "products" || path.startsWith("products/") || path === "categories") {
    return "public, max-age=15, s-maxage=60, stale-while-revalidate=300";
  }
  return "public, max-age=10, s-maxage=30, stale-while-revalidate=60";
}

/** A copy younger than this is served as it is. */
const EDGE_FRESH_MS = 60_000;
/**
 * An older copy is still served at once while a new one is fetched behind the
 * scenes. The shop has few visitors per Cloudflare location, so a copy that
 * died after 60 seconds meant that almost everybody waited for the API in the
 * United States. Checkout always re-checks price and stock on the server.
 */
const EDGE_KEEP_SECONDS = 6 * 60 * 60;
/** Settings hold the chosen theme and offers, so an old copy of them is dropped much sooner. */
const SETTINGS_KEEP_MS = 10 * 60_000;
const STORED_AT_HEADER = "x-trynext-stored-at";

const PUBLIC_CACHE_QUERY_PARAMETERS = new Set([
  "category",
  "categoryid",
  "color",
  "customizable",
  "family",
  "featured",
  "gender",
  "includetotal",
  "limit",
  "order",
  "maxprice",
  "minprice",
  "page",
  "published",
  "side",
  "slug",
  "sort",
  "status",
  "surfacekey",
  "tag",
  "type",
]);

const SEARCH_QUERY_PARAMETERS = new Set(["q", "query", "search", "term", "keyword"]);
const SAFE_PUBLIC_CACHE_X_HEADERS = new Set([
  "x-client-ip",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-port",
  "x-forwarded-proto",
  "x-real-ip",
  "x-requested-with",
]);

function isPublicCacheInputSafe(request: Request, url: URL): boolean {
  let hasUnknownExtensionHeader = false;
  request.headers.forEach((_value, name) => {
    const normalizedName = name.toLowerCase();
    if (normalizedName.startsWith("x-") && !SAFE_PUBLIC_CACHE_X_HEADERS.has(normalizedName)) {
      hasUnknownExtensionHeader = true;
    }
  });

  // Cookies do not matter here: they are removed before a public read is sent
  // to the API, so the answer cannot depend on them. Refusing them turned the
  // cache off for every visitor who carried a Google Analytics cookie.
  if (
    request.method.toUpperCase() !== "GET"
    || request.headers.has("authorization")
    || hasUnknownExtensionHeader
  ) {
    return false;
  }

  for (const key of url.searchParams.keys()) {
    const normalizedKey = key.toLowerCase();
    if (SEARCH_QUERY_PARAMETERS.has(normalizedKey) || !PUBLIC_CACHE_QUERY_PARAMETERS.has(normalizedKey)) {
      return false;
    }
  }

  return true;
}

const CACHEABLE_LISTS = new Set(["categories", "products", "settings", "hampers", "catalog-extras", "blog", "testimonials"]);

function isCacheableCatalogPath(path: string): boolean {
  if (CACHEABLE_LISTS.has(path)) return true;
  if (!path.startsWith("products/")) return false;
  return !path.split("/").some((segment) => segment.toLowerCase() === "search");
}

function isPublicCacheResponseSafe(response: Response): boolean {
  if (response.status !== 200 || response.headers.has("set-cookie")) return false;

  const cacheControl = response.headers.get("cache-control") ?? "";
  if (/\b(?:private|no-store|no-cache)\b/i.test(cacheControl)) return false;

  const vary = (response.headers.get("vary") ?? "")
    .split(",")
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);
  // Compression is redone at the edge, so Accept-Encoding cannot mix answers up.
  // The API always sends it, and rejecting it kept this cache empty for good.
  return vary.every((header) => header === "origin" || header === "accept-encoding");
}

async function makeEdgeCacheResponse(response: Response): Promise<Response> {
  const headers = new Headers(response.headers);
  // The cache key already includes the request host, and CORS headers are
  // rebuilt on every hit. Keeping Vary: Origin on this synthetic request (which
  // intentionally has no Origin header) makes Cache API writes/matches miss.
  // The body is stored as plain text, so the encoding headers must go too.
  for (const name of ["vary", "content-encoding", "content-length", "x-trynext-edge-cache", "x-trynext-edge-cache-store"]) headers.delete(name);
  headers.set(STORED_AT_HEADER, String(Date.now()));
  headers.set("Cache-Control", `public, s-maxage=${EDGE_KEEP_SECONDS}`);
  return new Response(await response.text(), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function canonicalizeSitemapResponse(
  response: Response,
  path: string,
): Promise<{ body: BodyInit | null; changed: boolean }> {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (path !== "sitemap.xml" || !response.ok || !contentType.includes("xml")) {
    return { body: response.body, changed: false };
  }

  const body = await response.text();
  const canonicalBody = body.replace(
    /https:\/\/[a-z0-9-]+\.pages\.dev/gi,
    CANONICAL_STOREFRONT_URL,
  );
  return { body: canonicalBody, changed: canonicalBody !== body };
}

/** Reset in-memory routing state; exported for tests only. */
export function __resetGatewayState(): void {
  DOWN_STATE.clear();
  readCursor = 0;
}

export const onRequest: PagesFunction<GatewayEnv> = (context) => handle(context, true);

async function handle(context: Parameters<PagesFunction<GatewayEnv>>[0], useCache: boolean): Promise<Response> {
  const { request, env, params } = context;
  const originalUrl = new URL(request.url);
  const pathSegments = (params["catchall"] as string[] | string)
    ?? (params["path"] as string[] | string)
    ?? [];
  const rawPath = Array.isArray(pathSegments) ? pathSegments.join("/") : pathSegments;
  // The request pathname is authoritative for Pages root catch-all Functions;
  // params.catchall may be empty or may include the /api prefix depending on
  // the runtime route matcher. Keep both names as compatibility fallbacks.
  const pathnamePath = originalUrl.pathname
    .replace(/^\/+/, "")
    .replace(/^api(?:\/|$)/i, "")
    .replace(/^\/+/, "");
  const parameterPath = rawPath.replace(/^\/?api(?:\/|$)/i, "").replace(/^\/+/, "");
  const path = pathnamePath || parameterPath;
  const method = request.method.toUpperCase();
  const apiPath = `/${path}`;
  const safeRead = isSafePublicRead(method, apiPath, request);
  const primaryOnlyRead = isPrimaryOnlyRead(method, apiPath);
  const origin = originalUrl.origin;
  const responseCors = corsHeaders(origin);
  const edgeCache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const publicCacheInputSafe = safeRead && isPublicCacheInputSafe(request, originalUrl);
  const cacheable = publicCacheInputSafe && isCacheableCatalogPath(path);
  const cacheKeyUrl = new URL(originalUrl.toString());
  cacheKeyUrl.searchParams.set("_trynext_origin", origin);
  const cacheKey = new Request(cacheKeyUrl.toString(), { method: "GET" });

  if (useCache && cacheable && edgeCache) {
    const cached = await edgeCache.match(cacheKey);
    const age = Date.now() - Number(cached?.headers.get(STORED_AT_HEADER) ?? 0);
    if (cached && !(path === "settings" && age > SETTINGS_KEEP_MS)) {
      const cachedHeaders = new Headers(cached.headers);
      if (age > EDGE_FRESH_MS) context.waitUntil?.(handle(context, false).then(() => undefined, () => undefined));
      cachedHeaders.delete(STORED_AT_HEADER);
      cachedHeaders.set("Cache-Control", publicReadCacheControl(path));
      responseCors.forEach((value, key) => cachedHeaders.set(key, value));
      cachedHeaders.set("X-Trynext-Edge-Cache", "HIT");
      cachedHeaders.set("X-Trynext-Edge-Cache-Store", "HIT");
      return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers: cachedHeaders });
    }
  }

  if (method === "OPTIONS") {
    responseCors.set("Cache-Control", "public, max-age=600");
    return new Response(null, { status: 204, headers: responseCors });
  }

  const roles = resolveOrigins(env as Record<string, string | undefined>);
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  // Writes, admin, auth, and AI generation go to the PRIMARY only.
  const candidates = (safeRead && !primaryOnlyRead)
    ? orderedReadOrigins(roles.reads)
    : roles.primary.slice(0, 1);
  const routeKind = (safeRead && !primaryOnlyRead) ? "read" : "write";

  if (candidates.length === 0) {
    const failed = new Headers(responseCors);
    failed.set("Content-Type", "application/json");
    failed.set("Cache-Control", "no-store");
    return new Response(
      JSON.stringify({
        error: "api_unavailable",
        message: "The API is temporarily unavailable.",
        status: 503,
        detail: routeKind === "write"
          ? "No primary API origin configured"
          : "No read API origin configured",
      }),
      { status: 503, headers: failed },
    );
  }

  let lastStatus = 503;
  let lastError = "No API origin responded";
  const readDeadline = routeKind === "read" ? Date.now() + READ_TOTAL_BUDGET_MS : null;

  for (const apiOrigin of candidates) {
    const remainingReadBudget = readDeadline === null ? REQUEST_TIMEOUT_MS : readDeadline - Date.now();
    if (remainingReadBudget <= 0) {
      lastError = `Read budget exhausted after ${READ_TOTAL_BUDGET_MS}ms`;
      break;
    }
    const targetUrl = makeTargetUrl(apiOrigin, path, originalUrl.search);
    const headers = new Headers(request.headers);
    headers.set("Host", new URL(apiOrigin).host);
    headers.delete("origin");
    headers.delete("referer");
    if (safeRead && !primaryOnlyRead) headers.delete("cookie");

    const requestInit: RequestInit & { duplex?: "half" } = {
      method,
      headers,
      body: method === "GET" || method === "HEAD" ? undefined : request.body,
      redirect: "follow",
    };
    if (requestInit.body) requestInit.duplex = "half";
    const proxyRequest = new Request(targetUrl.toString(), requestInit);

    try {
      const timeoutMs = routeKind === "read"
        ? Math.min(REQUEST_TIMEOUT_MS, remainingReadBudget)
        : primaryRequestTimeoutMs(apiPath);
      const response = await fetch(proxyRequest, {
        signal: AbortSignal.timeout(timeoutMs),
      });
      lastStatus = response.status;
      if (routeKind === "read" && shouldRetryReadResponse(response)) {
        lastError = `Origin ${apiOrigin} returned ${response.status}`;
        markFailure(apiOrigin);
        continue;
      }

      markSuccess(apiOrigin);
      const responseHeaders = new Headers(response.headers);
      responseCors.forEach((value, key) => responseHeaders.set(key, value));
      responseHeaders.set("X-Trynext-Origin", new URL(apiOrigin).host);
      responseHeaders.set("X-Trynext-Route", routeKind);
      const canonicalizedSitemap = await canonicalizeSitemapResponse(response, path);
      if (canonicalizedSitemap.changed) {
        responseHeaders.delete("content-length");
        responseHeaders.set("X-Trynext-Sitemap-Canonical", CANONICAL_STOREFRONT_URL);
      }
      // Saved settings (theme, offers) show at once in the admin's own region.
      if (method === "PUT" && path === "settings" && response.ok && edgeCache) {
        await edgeCache.delete(settingsCacheKey(origin)).catch(() => false);
      }
      const cacheSafeResponse = isPublicCacheResponseSafe(response);
      if (safeRead && publicCacheInputSafe && cacheSafeResponse) {
        responseHeaders.set("Cache-Control", publicReadCacheControl(path));
      } else {
        responseHeaders.set("Cache-Control", "private, no-store");
      }

      const output = new Response(canonicalizedSitemap.body, {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
      });
      if (cacheable && edgeCache && cacheSafeResponse) {
        output.headers.set("X-Trynext-Edge-Cache", "MISS");
        output.headers.set("X-Trynext-Edge-Cache-Store", "STORING");
        try {
          await edgeCache.put(cacheKey, await makeEdgeCacheResponse(output.clone()));
          output.headers.set("X-Trynext-Edge-Cache-Store", "STORED");
        } catch (cacheError) {
          output.headers.set("X-Trynext-Edge-Cache-Store", "FAILED");
          console.warn("[edge-cache] catalog response was not stored", {
            path,
            errorName: cacheError instanceof Error ? cacheError.name : "unknown",
          });
        }
      } else if (cacheable && edgeCache) {
        output.headers.set("X-Trynext-Edge-Cache", "BYPASS");
        output.headers.set("X-Trynext-Edge-Cache-Store", "UNSAFE_RESPONSE");
      }
      return output;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      markFailure(apiOrigin);
      if (routeKind === "write") break;
    }
  }

  const failed = new Headers(responseCors);
  failed.set("Content-Type", "application/json");
  failed.set("Cache-Control", "no-store");
  return new Response(
    JSON.stringify({ error: "api_unavailable", message: "The API is temporarily unavailable.", status: lastStatus, detail: lastError }),
    { status: 503, headers: failed },
  );
}
