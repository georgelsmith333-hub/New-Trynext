import { Router, type IRouter } from "express";
import { z } from "zod";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/adminAuth";
import { getAdminId, logActivity } from "../lib/activityLog";

// Prices, photos, stock and visibility for the beauty range and the mixed gift
// hampers, plus items the owner adds. The texts that ship with the storefront
// stay in its source; this stores only what the owner changes, as one JSON row
// in the settings table, so no schema change is needed.

const router: IRouter = Router();
const KEY = "catalogExtras";
export const MAX_CUSTOM_ITEMS = 300;

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/);
const text = (max: number) => z.string().trim().max(max);
const price = z.number().int().min(1).max(1_000_000);

const EntrySchema = z.object({
  price: price.nullable().optional(),
  oldPrice: price.nullable().optional(),
  imageUrl: z.string().trim().max(600).regex(/^(https:\/\/|\/(?!\/))[^\s"'<>]*$/).nullable().optional(),
  soldOut: z.boolean().optional(),
  hidden: z.boolean().optional(),
  // Items the owner adds, and wording changes to existing ones.
  custom: z.boolean().optional(),
  brand: text(60).optional(),
  name: text(140).optional(),
  nameBn: text(140).optional(),
  size: text(60).optional(),
  group: text(30).optional(),
  about: text(500).optional(),
  key: text(200).optional(),
  use: text(400).optional(),
  items: z.array(text(120).min(1)).max(20).optional(),
}).strict();

const SectionPatch = z.record(slug, EntrySchema.nullable());
const PatchSchema = z.object({ beauty: SectionPatch.optional(), hampers: SectionPatch.optional() }).strict();

type Entry = z.infer<typeof EntrySchema>;
export type CatalogExtras = { beauty: Record<string, Entry>; hampers: Record<string, Entry> };

export function parseExtras(raw: string | null | undefined): CatalogExtras {
  const empty: CatalogExtras = { beauty: {}, hampers: {} };
  try {
    const value = JSON.parse(raw ?? "{}");
    for (const section of ["beauty", "hampers"] as const) {
      for (const [id, entry] of Object.entries(value?.[section] ?? {})) {
        const parsed = EntrySchema.safeParse(entry);
        if (slug.safeParse(id).success && parsed.success) empty[section][id] = parsed.data;
      }
    }
  } catch { /* damaged row: behave as if nothing was changed */ }
  return empty;
}

/** Applies a patch item by item. `null` removes the owner's changes for an item. */
export function mergeExtras(current: CatalogExtras, patch: z.infer<typeof PatchSchema>): CatalogExtras {
  const next: CatalogExtras = { beauty: { ...current.beauty }, hampers: { ...current.hampers } };
  for (const section of ["beauty", "hampers"] as const) {
    for (const [id, change] of Object.entries(patch[section] ?? {})) {
      if (change === null) { delete next[section][id]; continue; }
      const merged: Record<string, unknown> = { ...next[section][id], ...change };
      for (const [field, value] of Object.entries(merged)) if (value === null || value === undefined) delete merged[field];
      next[section][id] = merged as Entry;
    }
  }
  return next;
}

async function readExtras(): Promise<CatalogExtras> {
  const [row] = await db.select().from(settingsTable).where(eq(settingsTable.key, KEY));
  return parseExtras(row?.value);
}

router.get("/catalog-extras", async (req, res) => {
  try {
    res.set("Cache-Control", "public, max-age=15, s-maxage=60");
    res.json(await readExtras());
  } catch (err) {
    req.log.error({ err }, "Failed to read catalogue extras");
    res.set("Cache-Control", "no-store");
    res.status(500).json({ error: "internal_error", message: "Failed to read catalogue extras" });
  }
});

router.patch("/admin/catalog-extras", requireAdmin, async (req, res) => {
  const parsed = PatchSchema.safeParse(req.body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    res.status(400).json({ error: "validation_error", message: `${issue.path.join(" › ") || "Data"}: ${issue.message}` });
    return;
  }
  try {
    const before = await readExtras();
    const after = mergeExtras(before, parsed.data);
    for (const section of ["beauty", "hampers"] as const) {
      const custom = Object.entries(after[section]).filter(([, entry]) => entry.custom);
      if (custom.length > MAX_CUSTOM_ITEMS) { res.status(400).json({ error: "validation_error", message: `At most ${MAX_CUSTOM_ITEMS} added items` }); return; }
      const unnamed = custom.find(([, entry]) => !entry.name);
      if (unnamed) { res.status(400).json({ error: "validation_error", message: `${unnamed[0]}: a name is required` }); return; }
      const wrong = Object.entries(after[section]).find(([, entry]) => entry.oldPrice && (!entry.price || entry.oldPrice <= entry.price));
      if (wrong) { res.status(400).json({ error: "validation_error", message: `${wrong[0]}: the old price must be higher than the price` }); return; }
    }
    const value = JSON.stringify(after);
    await db.insert(settingsTable).values({ key: KEY, value }).onConflictDoUpdate({ target: settingsTable.key, set: { value, updatedAt: new Date() } });
    const changed = [...Object.keys(parsed.data.beauty ?? {}), ...Object.keys(parsed.data.hampers ?? {})];
    const pick = (source: CatalogExtras) => Object.fromEntries(changed.map((id) => [id, source.beauty[id] ?? source.hampers[id] ?? null]));
    logActivity({ action: "update", entity: "setting", entityId: 0, entityName: `Beauty and hampers (${changed.length} items)`, before: pick(before), after: pick(after), adminId: getAdminId(req) });
    res.json(after);
  } catch (err) {
    req.log.error({ err }, "Failed to save catalogue extras");
    res.status(500).json({ error: "internal_error", message: "Failed to save. Please try again." });
  }
});

export default router;
