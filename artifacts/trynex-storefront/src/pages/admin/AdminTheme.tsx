import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { AlertCircle, Check, ExternalLink, RotateCcw, Save } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Loader } from "@/components/ui/Loader";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders } from "@/lib/utils";
import { PREVIEW_PARAM, SITE_THEMES, resolveSiteTheme, type SiteThemeId } from "@/themes/registry";

type WithTheme = { siteTheme?: string | null } | undefined;

export default function AdminTheme() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useGetSettings({
    request: { headers: getAuthHeaders() },
    query: { staleTime: 0, refetchOnMount: "always" } as never,
  });
  const { mutateAsync, isPending } = useUpdateSettings({ request: { headers: getAuthHeaders() } });
  const [saved, setSaved] = useState<SiteThemeId | null>(null);
  const [choice, setChoice] = useState<SiteThemeId | null>(null);
  const stored = data ? resolveSiteTheme((data as WithTheme)?.siteTheme) : null;

  useEffect(() => { if (stored) { setSaved(stored); setChoice((now) => now ?? stored); } }, [stored]);

  if (isLoading) return <AdminLayout><Loader /></AdminLayout>;
  if (isError || !saved || !choice) {
    return (
      <AdminLayout>
        <div role="alert" className="mx-auto mt-16 max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" aria-hidden="true" />
          <h1 className="mt-3 text-xl font-black text-gray-900">The theme could not be loaded</h1>
          <p className="mt-2 text-sm text-gray-600">Nothing on the site has changed.</p>
          <button type="button" onClick={() => void refetch()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again</button>
        </div>
      </AdminLayout>
    );
  }

  const nameOf = (id: SiteThemeId) => SITE_THEMES.find((theme) => theme.id === id)!.name;
  const save = async () => {
    try {
      const answer = await mutateAsync({ data: { siteTheme: choice } as never });
      if ((answer as WithTheme)?.siteTheme !== choice) throw new Error("The server did not keep the theme. Please try again in a few minutes.");
      setSaved(choice);
      queryClient.setQueriesData({ queryKey: ["/api/settings"] }, (old: unknown) => (old && typeof old === "object" ? { ...old, siteTheme: choice } : old));
      void queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: `${nameOf(choice)} is live`, description: "Open the site to see it. Visitors already on the site see it on their next visit or refresh." });
    } catch (error) {
      toast({ title: "The theme was not saved", description: error instanceof Error ? error.message : "Please try again.", variant: "destructive" });
    }
  };
  const changed = choice !== saved;

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl pb-24" data-testid="admin-theme">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-gray-900">Theme</h1>
            <p className="mt-1 text-sm text-gray-600">Choose how the whole shop looks. Products, prices, orders and text stay the same.</p>
          </div>
          <button type="button" onClick={() => void save()} disabled={!changed || isPending} data-testid="button-save-theme" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-orange-600 px-6 font-bold text-white transition-colors hover:bg-orange-700 disabled:opacity-50">
            <Save className="h-4 w-4" aria-hidden="true" /> {isPending ? "Saving..." : changed ? `Save and use ${nameOf(choice)}` : "Saved"}
          </button>
        </div>

        <fieldset className="mt-8 grid gap-6 md:grid-cols-2">
          <legend className="sr-only">Site theme</legend>
          {SITE_THEMES.map((theme) => {
            const on = theme.id === choice;
            return (
              <div key={theme.id} className={`overflow-hidden rounded-2xl border-2 bg-white transition-colors ${on ? "border-orange-500" : "border-gray-200 hover:border-gray-300"}`}>
                <label className="block cursor-pointer has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-orange-300">
                  <input type="radio" name="site-theme" value={theme.id} checked={on} onChange={() => setChoice(theme.id)} className="sr-only" data-testid={`theme-${theme.id}`} />
                  <img src={theme.image} alt={`Homepage in the ${theme.name} theme`} width={960} height={600} className="aspect-[8/5] w-full border-b border-gray-100 object-cover object-top" />
                  <span className="flex items-start justify-between gap-4 p-5 pb-3">
                    <span>
                      <span className="flex flex-wrap items-center gap-2 text-xl font-black text-gray-900">{theme.name}{theme.id === saved && <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">Live now</span>}</span>
                      <span className="mt-1 block text-sm text-gray-600">{theme.summary}</span>
                    </span>
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${on ? "border-orange-500 bg-orange-500 text-white" : "border-gray-300"}`} aria-hidden="true">{on && <Check className="h-4 w-4" />}</span>
                  </span>
                </label>
                <ul className="space-y-1.5 px-5 text-sm text-gray-700">{theme.points.map((point) => <li key={point} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{point}</li>)}</ul>
                <a href={`/?${PREVIEW_PARAM}=${theme.id}`} target="_blank" rel="noopener noreferrer" className="m-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-800 hover:bg-gray-50"><ExternalLink className="h-4 w-4" aria-hidden="true" /> Preview in a new tab</a>
              </div>
            );
          })}
        </fieldset>
        <p className="mt-6 text-sm leading-6 text-gray-600">A preview changes only that one browser tab. After you save, the new theme shows at once where you are, and everywhere else within about 10 minutes. You can switch back at any time.</p>
      </div>
    </AdminLayout>
  );
}
