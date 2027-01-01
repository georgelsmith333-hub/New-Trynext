import { lazy, Suspense, useEffect, useMemo, useSyncExternalStore } from "react";
import { useLocation } from "wouter";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { PREVIEW_PARAM, SITE_THEMES, readThemePreview, resolveSiteTheme, type SiteThemeId } from "./registry";

const load3D = () => import("./three-d/Effects");
const Effects3D = lazy(load3D);

let preview: SiteThemeId | null = null;
try { preview = typeof window === "undefined" ? null : readThemePreview(window.location.search, window.sessionStorage); } catch { /* storage blocked */ }
const listeners = new Set<() => void>();
function endPreview() {
  preview = null;
  try { readThemePreview(`?${PREVIEW_PARAM}=off`, window.sessionStorage); } catch { /* storage blocked */ }
  const url = new URL(window.location.href);
  url.searchParams.delete(PREVIEW_PARAM);
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  listeners.forEach((listener) => listener());
}
const usePreview = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => preview, () => null);

/** The theme this visitor sees: a preview in this tab, or the one saved in Admin > Theme. */
export function useSiteTheme(): SiteThemeId {
  const { siteTheme } = useSiteSettings();
  return usePreview() ?? resolveSiteTheme(siteTheme);
}

/** Puts the active theme on the page. General adds nothing at all. */
export function SiteThemeLayer() {
  const theme = useSiteTheme();
  const previewing = usePreview();
  const [path] = useLocation();
  const admin = /^\/admin(?:\/|$)/.test(path);
  const active = admin ? "general" : theme;

  useEffect(() => {
    const root = document.documentElement;
    if (active === "general") delete root.dataset.siteTheme; else root.dataset.siteTheme = active;
  }, [active]);

  const name = useMemo(() => SITE_THEMES.find((item) => item.id === previewing)?.name, [previewing]);
  return (
    <>
      {active === "3d-dynamic" && <ErrorBoundary section="3D theme" fallback={<span hidden />}><Suspense fallback={null}><Effects3D /></Suspense></ErrorBoundary>}
      {previewing && !admin && (
        <div role="status" className="fixed bottom-24 left-1/2 sm:bottom-4 z-[70] flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-2xl bg-gray-950 py-2 pl-5 pr-2 text-sm font-bold text-white shadow-2xl">
          <span>Preview: {name}<span className="hidden sm:inline">. Only you see this.</span></span>
          <button type="button" onClick={endPreview} className="min-h-11 rounded-xl bg-white px-4 text-gray-950">End<span className="hidden sm:inline"> preview</span></button>
        </div>
      )}
    </>
  );
}
