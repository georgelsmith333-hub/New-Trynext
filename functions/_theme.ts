/** The key under which the gateway keeps the public settings at the edge. */
export function settingsCacheKey(origin: string): Request {
  const url = new URL("/api/settings", origin);
  url.searchParams.set("_trynext_origin", origin);
  return new Request(url.toString(), { method: "GET" });
}

/**
 * Writes the saved theme into the page, so a first visit does not start in
 * General and then change. Uses only the settings copy already at the edge: it
 * never waits for the API, and General pages are passed on untouched.
 */
export async function withSavedTheme(request: Request, page: Response): Promise<Response> {
  const url = new URL(request.url);
  if (page.status !== 200 || url.pathname.startsWith("/admin") || !(page.headers.get("Content-Type") ?? "").includes("text/html")) return page;
  try {
    const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
    const copy = await cache?.match(settingsCacheKey(url.origin));
    if (!copy) return page;
    const theme = ((await copy.json()) as { siteTheme?: unknown }).siteTheme;
    if (typeof theme !== "string" || theme === "general" || !/^[a-z0-9-]{1,40}$/.test(theme)) return page;
    const html = (await page.clone().text()).replace("<head>", `<head><script>window.__TRYNEXT_THEME__="${theme}";document.documentElement.dataset.siteTheme="${theme}"</script>`);
    const headers = new Headers(page.headers);
    // This page differs from the stored file, so its validators must not match.
    for (const name of ["etag", "last-modified", "content-length", "content-encoding"]) headers.delete(name);
    headers.set("Cache-Control", "no-cache");
    return new Response(html, { status: 200, headers });
  } catch {
    return page;
  }
}
