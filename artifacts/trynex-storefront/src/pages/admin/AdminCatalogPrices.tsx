import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Eye, EyeOff, Loader2, Plus, RotateCcw, Save, Search, Trash2, X } from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { BEAUTY_CATEGORIES, BEAUTY_PRODUCTS } from "@/data/beautyProducts";
import { HAMPER_IDEAS, HAMPER_MOODS } from "@/data/hamperIdeas";
import { useToast } from "@/hooks/use-toast";
import { applyBeauty, applyHampers, NO_EXTRAS, type CatalogEntry, type CatalogExtras } from "@/lib/catalogExtras";
import { makeSlug, mergeDraft, validateDraft, type Draft, type Section } from "@/lib/catalogDraft";
import { uploadToStorage } from "@/lib/storageUpload";
import { getApiUrl, getAuthHeaders } from "@/lib/utils";

const INPUT = "h-10 w-full rounded-xl border border-[#dfe5dd] bg-white px-3 text-sm font-semibold text-[#1c261c] focus:border-[#e85d04] focus:outline-none";
const FILTERS = [["all", "All"], ["unpriced", "No price"], ["nophoto", "No photo"], ["soldout", "Out of stock"], ["hidden", "Hidden"]] as const;
type Filter = (typeof FILTERS)[number][0];

async function uploadPhoto(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error("Choose a JPG, PNG, WebP or GIF photo.");
  if (file.size > 20 * 1024 * 1024) throw new Error("The photo is larger than 20 MB.");
  const request = await fetch(getApiUrl("/api/storage/uploads/request-url"), {
    method: "POST", headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
  });
  if (!request.ok) throw new Error((await request.json().catch(() => ({})))?.message || "Could not prepare the upload");
  const { uploadURL, objectPath, fallbackUploadURL } = await request.json();
  await uploadToStorage({ uploadURL, fallbackUploadURL }, file, file.type, { resolveApiUrl: getApiUrl });
  return `/api/storage/public-objects${objectPath}`;
}

/** One place for prices, photos, stock and visibility of beauty items and mixed hampers. */
const RowPhoto = ({ src }: { src?: string }) => src ? <img src={src} alt="" loading="lazy" className="h-14 w-14 object-contain" /> : <span className="grid h-14 w-14 place-items-center bg-gray-100 text-center text-[10px] font-bold text-gray-500">No photo</span>;

export default function AdminCatalogPrices() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [section, setSection] = useState<Section>("beauty");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft>({ beauty: {}, hampers: {} });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState({ name: "", brand: "", size: "", group: "", price: "", about: "" });
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadFor = useRef<string | null>(null);

  const { data: saved, isPending, isError, refetch } = useQuery<CatalogExtras>({
    queryKey: ["admin-catalog-extras"],
    queryFn: async () => {
      // The admin header makes every cache step aside, so this is always current.
      const response = await fetch(getApiUrl("/api/catalog-extras"), { headers: getAuthHeaders(), cache: "no-store" });
      if (!response.ok) throw new Error("Could not load prices");
      return response.json();
    },
  });

  const current = useMemo(() => mergeDraft(saved ?? NO_EXTRAS, draft), [saved, draft]);
  const groups: readonly { id: string; label: string }[] = section === "beauty" ? BEAUTY_CATEGORIES : HAMPER_MOODS;
  const rows = useMemo(() => {
    const all = section === "beauty"
      ? applyBeauty(current, true).map((item) => ({ slug: item.slug, title: item.name, sub: `${item.brand} · ${item.size}`, group: item.category as string, photo: item.imageUrl, art: <RowPhoto src={item.imageUrl} /> }))
      : applyHampers(current, true).map((item) => ({ slug: item.slug, title: item.name, sub: item.items.join(", "), group: item.mood as string, photo: item.imageUrl, art: <RowPhoto src={item.imageUrl} /> }));
    const base = section === "beauty" ? new Map(BEAUTY_PRODUCTS.map((item) => [item.slug, item.price])) : new Map(HAMPER_IDEAS.map((item) => [item.slug, item.price]));
    return all.map((row) => ({ ...row, entry: current[section][row.slug] ?? {}, basePrice: base.get(row.slug) }));
  }, [current, section]);
  const counts = useMemo(() => {
    const matches = (row: (typeof rows)[number], id: Filter) =>
      id === "all" || (id === "unpriced" && !(row.entry.price ?? row.basePrice)) || (id === "nophoto" && !row.photo) || (id === "soldout" && !!row.entry.soldOut) || (id === "hidden" && !!row.entry.hidden);
    return { matches, by: Object.fromEntries(FILTERS.map(([id]) => [id, rows.filter((row) => matches(row, id)).length])) as Record<Filter, number> };
  }, [rows]);
  const words = query.trim().toLowerCase();
  const shown = rows.filter((row) => counts.matches(row, filter) && (!words || `${row.title} ${row.sub}`.toLowerCase().includes(words)));
  const changes = Object.keys(draft.beauty).length + Object.keys(draft.hampers).length;

  const edit = (slug: string, patch: CatalogEntry) => setDraft((old) => ({ ...old, [section]: { ...old[section], [slug]: { ...(old[section][slug] ?? {}), ...patch } } }));
  const undo = (slug: string) => setDraft((old) => { const next = { ...old[section] }; delete next[slug]; return { ...old, [section]: next }; });

  const save = async () => {
    const problem = validateDraft(current, draft);
    if (problem) { toast({ title: "Please check one item", description: problem, variant: "destructive" }); return; }
    setSaving(true);
    try {
      const response = await fetch(getApiUrl("/api/admin/catalog-extras"), { method: "PATCH", headers: { "Content-Type": "application/json", ...getAuthHeaders() }, body: JSON.stringify(draft) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body?.message || "Could not save");
      queryClient.setQueryData(["admin-catalog-extras"], body);
      void queryClient.invalidateQueries({ queryKey: ["catalog-extras"] });
      setDraft({ beauty: {}, hampers: {} });
      toast({ title: "Saved", description: "Customers see it within about a minute." });
    } catch (error) {
      toast({ title: "Not saved", description: error instanceof Error ? error.message : "Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    const slug = uploadFor.current;
    if (!file || !slug) return;
    setUploading(slug);
    try {
      edit(slug, { imageUrl: await uploadPhoto(file) });
      toast({ title: "Photo ready", description: "Press Save changes to show it to customers." });
    } catch (error) {
      toast({ title: "Upload failed", description: error instanceof Error ? error.message : "Please try again.", variant: "destructive" });
    } finally {
      setUploading(null);
    }
  };

  const addItem = () => {
    const slug = makeSlug(added.name, new Set(rows.map((row) => row.slug)));
    if (!slug) { toast({ title: "Write a name with English letters or numbers", variant: "destructive" }); return; }
    const list = added.about.split("\n").map((line) => line.trim()).filter(Boolean);
    edit(slug, {
      custom: true, name: added.name.trim(), group: added.group || groups[0].id, ...(Number(added.price) > 0 ? { price: Math.round(Number(added.price)) } : {}),
      ...(section === "beauty" ? { brand: added.brand.trim(), size: added.size.trim(), about: added.about.trim() } : { items: list }),
    });
    setAdded({ name: "", brand: "", size: "", group: "", price: "", about: "" });
    setAdding(false);
    setFilter("all");
    setQuery("");
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl pb-28" data-testid="admin-catalog-prices">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-black tracking-tight">Beauty &amp; hamper prices</h1>
            <p className="mt-1 max-w-xl text-sm text-[#687468]">Change prices, add real photos, mark items out of stock or hide them. Nothing changes for customers until you save.</p>
          </div>
          <button type="button" onClick={() => setAdding((value) => !value)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1c261c] px-4 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add {section === "beauty" ? "product" : "hamper"}</button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl bg-[#e9eee7] p-1" role="group" aria-label="List">
            {(["beauty", "hampers"] as const).map((id) => <button key={id} type="button" aria-pressed={section === id} onClick={() => { setSection(id); setFilter("all"); setAdding(false); }} className={`h-9 rounded-lg px-4 text-sm font-bold ${section === id ? "bg-white text-[#c94e00] shadow-sm" : "text-[#687468]"}`}>{id === "beauty" ? "Beauty products" : "Gift hampers"}</button>)}
          </div>
          <label className="relative min-w-[14rem] flex-1"><span className="sr-only">Search items</span><Search className="absolute left-3 top-3 h-4 w-4 text-[#8b948a]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or brand" className={`${INPUT} pl-9`} /></label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter">
          {FILTERS.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`h-9 rounded-full px-3.5 text-xs font-bold ${filter === id ? "bg-[#e85d04] text-white" : "bg-white text-[#536153] ring-1 ring-[#dfe5dd]"}`}>{label} {counts.by[id]}</button>)}
        </div>

        {adding && (
          <form className="mt-5 grid gap-3 rounded-2xl border border-[#f2c6a5] bg-[#fff9f4] p-5 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); addItem(); }}>
            <label className="text-xs font-bold sm:col-span-2">Name<input required value={added.name} onChange={(event) => setAdded({ ...added, name: event.target.value })} className={`${INPUT} mt-1`} /></label>
            {section === "beauty" && <><label className="text-xs font-bold">Brand<input value={added.brand} onChange={(event) => setAdded({ ...added, brand: event.target.value })} className={`${INPUT} mt-1`} /></label><label className="text-xs font-bold">Size<input value={added.size} onChange={(event) => setAdded({ ...added, size: event.target.value })} placeholder="50 ml" className={`${INPUT} mt-1`} /></label></>}
            <label className="text-xs font-bold">Section<select value={added.group || groups[0].id} onChange={(event) => setAdded({ ...added, group: event.target.value })} className={`${INPUT} mt-1`}>{groups.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
            <label className="text-xs font-bold">Price (৳)<input type="number" min={1} value={added.price} onChange={(event) => setAdded({ ...added, price: event.target.value })} className={`${INPUT} mt-1`} /></label>
            <label className="text-xs font-bold sm:col-span-2">{section === "beauty" ? "Short description" : "What is inside (one per line)"}<textarea rows={3} value={added.about} onChange={(event) => setAdded({ ...added, about: event.target.value })} className={`${INPUT} mt-1 h-auto py-2`} /></label>
            <div className="flex gap-2 sm:col-span-2"><button type="submit" className="h-10 rounded-xl bg-[#e85d04] px-5 text-sm font-bold text-white">Add to list</button><button type="button" onClick={() => setAdding(false)} className="h-10 rounded-xl px-4 text-sm font-bold text-[#687468]">Cancel</button></div>
          </form>
        )}

        {isPending ? <div className="mt-10 flex items-center gap-2 text-sm text-[#687468]"><Loader2 className="h-4 w-4 animate-spin" /> Loading prices…</div>
          : isError ? <div className="mt-8 rounded-2xl bg-red-50 p-6 text-sm text-red-800">Could not load the saved prices, so editing is off to protect them. <button type="button" onClick={() => void refetch()} className="font-bold underline">Try again</button></div>
          : shown.length === 0 ? <p className="mt-10 text-sm text-[#687468]">Nothing here.</p>
          : (
            <ul className="mt-5 divide-y divide-[#e8ede6] overflow-hidden rounded-2xl border border-[#e1e8df] bg-white">
              {shown.map((row) => {
                const { entry, slug } = row;
                const dirty = slug in draft[section];
                const number = (value: string) => (value === "" ? null : Math.max(0, Math.round(Number(value))));
                return (
                  <li key={slug} className={`grid items-center gap-3 p-3 sm:grid-cols-[4.5rem_7rem_7rem_minmax(0,1fr)] xl:grid-cols-[4.5rem_minmax(0,1fr)_7rem_7rem_auto] sm:p-4 ${dirty ? "bg-[#fff9f4]" : ""} ${entry.hidden ? "opacity-60" : ""}`}>
                    <button type="button" onClick={() => { uploadFor.current = slug; fileInput.current?.click(); }} disabled={uploading !== null} aria-label={`${entry.imageUrl ? "Change" : "Add"} photo of ${row.title}`} className="group relative grid h-16 w-[4.5rem] sm:max-xl:row-span-2 place-items-center overflow-hidden rounded-xl bg-[#f4f6f2]">
                      {uploading === slug ? <Loader2 className="h-5 w-5 animate-spin text-[#e85d04]" /> : entry.imageUrl ? <img src={entry.imageUrl} alt="" className="h-full w-full object-cover" /> : row.art}
                      <span className="absolute bottom-0.5 right-0.5 grid h-6 w-6 place-items-center rounded-full bg-white text-[#e85d04] shadow"><Camera className="h-3.5 w-3.5" /></span>
                    </button>
                    <div className="min-w-0 sm:max-xl:col-span-3"><p className="font-bold leading-snug">{row.title}{entry.custom && <span className="ml-2 rounded bg-[#edf5ff] px-1.5 py-0.5 text-[10px] font-black text-[#3972a8]">ADDED</span>}</p><p className="line-clamp-2 text-xs text-[#687468]">{row.sub}</p></div>
                    <label className="text-[11px] font-bold text-[#687468]">Price ৳<input type="number" min={1} inputMode="numeric" value={entry.price ?? ""} placeholder={row.basePrice ? String(row.basePrice) : "Not set"} onChange={(event) => edit(slug, { price: number(event.target.value) })} className={INPUT} /></label>
                    <label className="text-[11px] font-bold text-[#687468]">Old price ৳<input type="number" min={1} inputMode="numeric" value={entry.oldPrice ?? ""} placeholder="None" onChange={(event) => edit(slug, { oldPrice: number(event.target.value) })} className={INPUT} /></label>
                    <div className="flex items-center gap-1.5 sm:pt-4">
                      <button type="button" aria-pressed={!!entry.soldOut} onClick={() => edit(slug, { soldOut: !entry.soldOut })} className={`h-10 whitespace-nowrap rounded-xl px-3 text-xs font-bold ${entry.soldOut ? "bg-red-100 text-red-800" : "bg-[#e7f6ec] text-[#1e7a3d]"}`}>{entry.soldOut ? "Out of stock" : "In stock"}</button>
                      <button type="button" aria-label={entry.hidden ? `Show ${row.title}` : `Hide ${row.title}`} onClick={() => edit(slug, { hidden: !entry.hidden })} className="grid h-10 w-10 place-items-center rounded-xl bg-[#f0f4ee] text-[#536153]">{entry.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                      {entry.imageUrl && <button type="button" aria-label={`Remove photo of ${row.title}`} onClick={() => edit(slug, { imageUrl: null })} className="grid h-10 w-10 place-items-center rounded-xl bg-[#f0f4ee] text-[#536153]"><X className="h-4 w-4" /></button>}
                      {dirty ? <button type="button" aria-label={`Undo changes to ${row.title}`} onClick={() => undo(slug)} className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffede0] text-[#c94e00]"><RotateCcw className="h-4 w-4" /></button>
                        : entry.custom && <button type="button" aria-label={`Delete ${row.title}`} onClick={() => setDraft((old) => ({ ...old, [section]: { ...old[section], [slug]: null } }))} className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-700"><Trash2 className="h-4 w-4" /></button>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(event) => { void onFile(event.target.files?.[0]); event.target.value = ""; }} />
      </div>
      {changes > 0 && (
        <div className="fixed inset-x-3 bottom-24 z-40 sm:bottom-4 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-[#1c261c] p-3 pl-5 text-white shadow-2xl">
          <p className="text-sm font-bold" aria-live="polite">{changes} unsaved {changes === 1 ? "change" : "changes"}</p>
          <div className="flex gap-2"><button type="button" onClick={() => setDraft({ beauty: {}, hampers: {} })} className="h-11 rounded-xl px-3 text-sm font-bold text-white/70 hover:text-white">Discard</button><button type="button" onClick={() => void save()} disabled={saving || uploading !== null || isError} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#e85d04] px-5 text-sm font-black disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes</button></div>
        </div>
      )}
    </AdminLayout>
  );
}
