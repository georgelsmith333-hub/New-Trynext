import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { __resetGatewayState, onRequest } from "../../../functions/api/[[catchall]].ts";
import { onRequest as middleware } from "../../../functions/_middleware";
import { settingsCacheKey, withSavedTheme } from "../../../functions/_theme";

const ORIGIN = "https://trynext.shop";
const store = new Map<string, Response>();
const cache = {
  match: async (request: Request) => store.get(request.url)?.clone(),
  put: async (request: Request, response: Response) => { store.set(request.url, response.clone()); },
  delete: async (request: Request) => store.delete(request.url),
};
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const page = () => new Response("<!doctype html><html><head><title>x</title></head><body></body></html>", { headers: { "Content-Type": "text/html", ETag: "abc" } });
const call = (method: string, body?: string) => onRequest({
  request: new Request(`${ORIGIN}/api/settings`, { method, body, headers: { "content-type": "application/json", cookie: method === "PUT" ? "s=1" : "" } }),
  env: {}, params: { path: ["settings"] }, waitUntil: () => undefined,
} as never) as Promise<Response>;

beforeEach(() => { store.clear(); __resetGatewayState(); vi.stubGlobal("caches", { default: cache }); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("theme at the edge", () => {
  it("starts the page in the saved theme and drops the file's validators", async () => {
    await cache.put(settingsCacheKey(ORIGIN), json({ siteTheme: "3d-dynamic" }));
    const result = await withSavedTheme(new Request(`${ORIGIN}/products`), page());
    expect(await result.text()).toContain('window.__TRYNEXT_THEME__="3d-dynamic"');
    expect(result.headers.get("ETag")).toBeNull();
  });
  it("passes General, admin, missing settings and unsafe values on untouched", async () => {
    const same = async (path: string) => { const original = page(); expect(await withSavedTheme(new Request(ORIGIN + path), original)).toBe(original); };
    await same("/");
    for (const siteTheme of ["general", '"><script>', undefined]) {
      await cache.put(settingsCacheKey(ORIGIN), json({ siteTheme }));
      await same("/");
    }
    await cache.put(settingsCacheKey(ORIGIN), json({ siteTheme: "3d-dynamic" }));
    await same("/admin/theme");
  });
  it("is used for real visitors in the page middleware", async () => {
    await cache.put(settingsCacheKey(ORIGIN), json({ siteTheme: "3d-dynamic" }));
    const result = await middleware({ request: new Request(`${ORIGIN}/products`, { headers: { "user-agent": "Mozilla/5.0" } }), env: { ASSETS: { fetch: async () => page() } }, params: {}, waitUntil: () => undefined } as never) as Response;
    expect(await result.text()).toContain("__TRYNEXT_THEME__");
  });
  it("forgets the kept settings as soon as an admin saves", async () => {
    let theme = "general";
    vi.stubGlobal("fetch", vi.fn(async () => json({ siteTheme: theme })));
    expect(await (await call("GET")).json()).toEqual({ siteTheme: "general" });
    expect(store.has(settingsCacheKey(ORIGIN).url)).toBe(true);
    theme = "3d-dynamic";
    expect((await call("PUT", "{}")).status).toBe(200);
    expect(store.has(settingsCacheKey(ORIGIN).url)).toBe(false);
    expect(await (await call("GET")).json()).toEqual({ siteTheme: "3d-dynamic" });
  });
  it("does not serve settings older than ten minutes", async () => {
    let theme = "general";
    vi.stubGlobal("fetch", vi.fn(async () => json({ siteTheme: theme })));
    await call("GET");
    theme = "3d-dynamic";
    vi.useFakeTimers({ now: Date.now() + 11 * 60_000, toFake: ["Date"] });
    expect(await (await call("GET")).json()).toEqual({ siteTheme: "3d-dynamic" });
  });
});
