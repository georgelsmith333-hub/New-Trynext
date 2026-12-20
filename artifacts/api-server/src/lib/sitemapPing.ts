/* ═══════════════════════════════════════════════════════════════════════
   Sitemap Ping Utility
   ───────────────────────────────────────────────────────────────────────
   Notifies Google and Bing to re-crawl our sitemap immediately after
   new content is published (products, blog posts). Without this, search
   engines may not discover new content for days.

   Both Google and Bing support the ?sitemap= ping endpoint as a fast
   alternative to the Search Console manual submission flow.
   Response codes 200/301 indicate the ping was accepted.

   Also submits the changed URL directly via IndexNow — a protocol shared
   by Bing, Yandex, Seznam and Naver that pushes new/changed URLs for
   near-real-time (re)indexing instead of waiting on the next crawl.
   Bing's index is what Microsoft Copilot and several AI answer engines
   use for live grounding, so this is the fastest lever we have for
   getting new Trynext pages surfaced in AI chat answers.

   Fire-and-forget — we never await this in request handlers.
═══════════════════════════════════════════════════════════════════════ */

const SITE_HOST = "trynext.shop";
const SITE_ORIGIN = `https://${SITE_HOST}`;
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;

// Key file published at the site root (public/<key>.txt), proving control
// of the domain to IndexNow — required by the protocol, no secret value.
const INDEXNOW_KEY = "c2d2b34aebd8aa14a061b86db3ff394e";

const PING_URLS = [
  `https://www.google.com/ping?sitemap=${encodeURIComponent(SITEMAP_URL)}`,
  `https://www.bing.com/ping?sitemap=${encodeURIComponent(SITEMAP_URL)}`,
];

/**
 * Fire-and-forget sitemap ping. Call this after publishing any new
 * product or blog post. Never awaited in request handlers — it runs
 * in the background and errors are silently swallowed.
 */
export function pingSitemaps(): void {
  for (const url of PING_URLS) {
    fetch(url, { method: "GET" }).catch(() => {});
  }
}

/**
 * Fire-and-forget IndexNow submission for one or more changed/new URLs.
 * Call alongside pingSitemaps() with the specific page(s) that changed
 * (e.g. a product or blog post detail URL) for the fastest pickup.
 */
export function pushIndexNow(urls: string[]): void {
  if (urls.length === 0) return;
  fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: SITE_HOST,
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
      urlList: urls,
    }),
  }).catch(() => {});
}
