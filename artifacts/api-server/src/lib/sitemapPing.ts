/* ═══════════════════════════════════════════════════════════════════════
   Telling search engines about new pages
   ───────────────────────────────────────────────────────────────────────
   Google closed its sitemap "ping" address in 2023 and Bing closed its own
   too, so those calls did nothing. Google finds changes through the sitemap
   in Search Console (see routes/seo.ts). Bing, Yandex, Seznam and Naver take
   changed addresses directly through IndexNow, and Bing's index also feeds
   Copilot and other AI answers.
═══════════════════════════════════════════════════════════════════════ */

const SITE_HOST = "trynext.shop";
const SITE_ORIGIN = `https://${SITE_HOST}`;
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;

// Key file published at the site root (public/<key>.txt), proving control
// of the domain to IndexNow — required by the protocol, no secret value.
const INDEXNOW_KEY = "c2d2b34aebd8aa14a061b86db3ff394e";

/** Pages that list products and posts, so they change whenever one of those does. */
const LISTING_PAGES = ["/", "/products", "/hampers", "/beauty", "/blog"].map((path) => `${SITE_ORIGIN}${path}`);

/** Sends addresses to IndexNow and says what it answered. */
export async function submitIndexNow(urls: string[]): Promise<{ ok: boolean; status: number | null }> {
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: SITE_HOST,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
        urlList: urls.slice(0, 10_000),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    return { ok: response.ok, status: response.status };
  } catch {
    return { ok: false, status: null };
  }
}

/** Every address in the live sitemap. */
export async function readSitemapUrls(): Promise<string[]> {
  const response = await fetch(SITEMAP_URL, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`The sitemap answered HTTP ${response.status}`);
  const urls = [...(await response.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, "&"));
  return urls.filter((url) => url.startsWith(`${SITE_ORIGIN}/`) || url === SITE_ORIGIN);
}

/** Fire and forget: the listing pages changed because a product or post did. */
export function pingSitemaps(): void {
  void submitIndexNow(LISTING_PAGES);
}

/** Fire and forget: these exact pages are new or changed. */
export function pushIndexNow(urls: string[]): void {
  if (urls.length > 0) void submitIndexNow(urls);
}
