// Product photos live in Cloudflare R2 behind its public development address
// (pub-….r2.dev). Cloudflare rate-limits that address and does not cache it, so
// photos were slow and could fail when several customers browsed at once.
// /media/product-images/… serves the same files from our own domain and keeps
// them in the edge cache. Only this one bucket and folder can be read.

export const R2_PUBLIC_ORIGIN = "https://pub-0ef16878c2c34942b4c318420d1db86d.r2.dev";
const PATH = /^\/media\/(product-images\/[A-Za-z0-9%._~()/-]+)$/;
const IMAGE_CACHE = "public, max-age=604800, s-maxage=2592000, immutable";

export function isMediaPath(path: string): boolean {
  return path.startsWith("/media/");
}

export async function serveMedia(context: { request: Request; waitUntil?: (work: Promise<unknown>) => void }): Promise<Response> {
  const { request } = context;
  const url = new URL(request.url);
  const key = url.pathname.match(PATH)?.[1];
  if (!key || /(^|\/)\.\.?(\/|$)|%2e|%2f|%5c/i.test(key)) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const cacheKey = new Request(`${url.origin}/media/${key}`, { method: "GET" });
  const cached = await cache?.match(cacheKey);
  if (cached) return cached;

  let upstream: Response;
  try {
    upstream = await fetch(`${R2_PUBLIC_ORIGIN}/${key}`, { signal: AbortSignal.timeout(15_000) });
  } catch {
    upstream = new Response(null, { status: 504 });
  }
  const type = upstream.headers.get("content-type") ?? "";
  if (!upstream.ok || !type.startsWith("image/")) {
    // The old address still works as a fallback for a busy moment.
    if (upstream.status === 404) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
    return new Response(null, { status: 302, headers: { Location: `${R2_PUBLIC_ORIGIN}/${key}`, "Cache-Control": "no-store" } });
  }
  const headers = new Headers({ "Content-Type": type, "Cache-Control": IMAGE_CACHE, "X-Content-Type-Options": "nosniff" });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  const response = new Response(upstream.body, { status: 200, headers });
  if (cache) {
    const store = cache.put(cacheKey, response.clone()).catch(() => undefined);
    if (context.waitUntil) context.waitUntil(store); else await store;
  }
  return response;
}
