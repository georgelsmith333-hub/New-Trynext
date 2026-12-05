# Trynext Lifestyle — Full-site audit and polish plan (2026-12-05)

Status: **audit complete. Repo-side fixes for steps 1, 3, 5 (partly) and 7 are implemented in the follow-up PR; live-data steps stay unapplied (see section 6).** Everything below was
found by reading the current `main` (merged into `claude/nice-carson-nxjq7q`) and
by looking at the actual image files. The live site `trynext.shop` is not
reachable from the Claude Code sandbox (egress proxy refuses it), so nothing here
is a live-site claim. Live checks are marked **needs live verification**.

## 0. Baseline (verified in this checkout)

| Check | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | OK |
| `pnpm run typecheck` (all libs + artifacts) | OK, exit 0 |
| Storefront `vitest run` | OK, exit 0 |
| Storefront `vite build` | OK; service worker precaches 128 files / 6.5 MB |
| Largest storefront chunks | `index` 576 kB, `DesignStudioV2` 516 kB, `vendor-editor` 416 kB, `backgroundRemoval` 392 kB |

## 1. Product images — what is really wrong

There are three catalogue sources and each has a different image problem.

| Source | Products | Images each | Where the images live |
| --- | --- | --- | --- |
| `autoSeed.ts` base products | 9 | 1 (+ same URL repeated in `images`) | **Generic Unsplash stock photos**, not Trynext designs |
| `add-trendy-products.ts` | 60 | 1 (`images` = `[imageUrl]`) | `public/assets/products/*.png`, 1920×1920 |
| Draft proposals activated by migrations 010/011 | 60 | 1 | **`files.manuscdn.com/user_upload_by_module/...`**, an external upload CDN |

### 1.1 Findings (evidence in repo)

1. **Every product has exactly one picture.** No back view, no detail, no
   on-body or lifestyle shot, no colour variants. The gallery code in
   `ProductDetail.tsx` and the admin gallery field already exist, so this is a
   data/content gap, not a missing feature.
2. **The 60 draft-product images are not in the repo and not on Trynext storage.**
   `generated-product-images/` holds only `catalog_image_urls.json`; the 60 `.jpg`
   sources live outside the repo. Migration 011 points customers at the Manus upload
   CDN. If that link expires or is removed, 60 products lose their only image.
   `scripts/upload_catalog_images.py` exists for moving them to R2 (owner-gated,
   see N2/N3/N8). Migration 010 also seeds one generic Unsplash photo per family
   (the T-shirt and long-sleeve share the *same* Unsplash photo) as the pre-011
   fallback.
3. **Duplicate and unused files in `public/assets/products`:** 90 files but only
   **66 unique images** (24 byte-identical copies, e.g. `mug_cat`=`mug_shiba`,
   `cap_mesh`=`cap_sports`=`cap_tactical`, `longsleeve_map`=`_nature`=`_waffle`).
   31 files are unused by any seeded product. Seven *unique* finished designs are
   unused: `hoodie_nebula`, `tshirt_leaf`, `longsleeve_gameover`, `bottle_tactical`,
   `cap_peak`, `mug_mountain`, `longsleeve_abstract`.
4. **Two products share one picture:** "Modern Geometric Long Sleeve" and
   "Artistic Brush Stroke Long Sleeve" both use `longsleeve_artistic.png`.
5. **Wrong garment type in the Long Sleeves category:** `longsleeve_artistic`,
   `_brush`, `_floral` and `_initial` are button-up dress shirts, not long-sleeve
   tees. They sit in a "long sleeve" category next to real tees.
6. **A visible typo in artwork:** `tshirt_birthday.png` (and its identical copy
   `tshirt_panda.png`) reads **"Happy Birthaay"**. The mug version reads correctly.
7. **Image and name do not match:** e.g. `hoodie_cloud` is a plain cream hoodie
   with a tiny "Essential" label (no cloud design, identical to `hoodie_essential`);
   `longsleeve_grid` shows a palm-sunset, `longsleeve_corporate` shows the word
   "Focus".
8. **Inconsistent presentation:** `tshirt_leaf`, `hoodie_nebula`, `cap_peak`,
   `mug_mountain`, `bottle_adventure`, `longsleeve_abstract` sit on a pink rounded
   card background while the rest are clean white. Mixed backgrounds look
   unfinished in a product grid.
9. **Water bottles do not match the product policy.** The business sells *white
   sublimation* bottles, but the bottle images are teal, black, green, copper and
   steel bottles. The water-bottle customer hold stays in place (guardrail); this is
   recorded so nobody "fixes" it by activating bottle rows.
10. **Placeholder fallback is an SVG** (`/images/product-placeholder.svg`). Several
    `onError` handlers in `ProductDetail.tsx` point at it. That is the "just an
    SVG" the owner sees when an image URL fails or is empty. After items 2–3 are
    fixed it should almost never show; it should also be a branded raster/webp, not
    a flat SVG.

### 1.2 What I can and cannot do about images

- **Can (in repo, safe):** de-duplicate and rename files, fix the seed script
  mapping, add a validator that fails the build on duplicate, missing, off-brand or
  placeholder-only product images, generate consistent gallery derivatives
  (detail crop, square/portrait webp, uniform white background) from the existing
  1920 px masters, wire galleries into the product page, and produce a gap report
  per product.
- **Cannot without the owner:** fetch the 60 CDN originals (host blocked here),
  upload anything to R2 or change the live catalogue, regenerate artwork with the
  typo, or create genuine new angles/lifestyle photos (needs an approved image
  source: real photography, the accepted Smart v10.3 apparel mockup pipeline, or
  an AI image provider the owner approves).

### 1.3 Recommended image strategy (needs owner choice)

| Option | What it gives | Cost / risk |
| --- | --- | --- |
| A. Smart v10.3 mockup pipeline | Front/back + colour variants of every design on real garment photos; already accepted and gated | Needs the design art as transparent PNG per product; must pass existing gates; no AI needed |
| B. Derivatives from existing masters | Detail close-up + clean white-background crop + social/OG card | Fast and safe, but not new angles |
| C. Approved AI/lifestyle generation | On-model and scene shots | Provider approval, cost, review for typos like "Birthaay" |
| D. Real photography | Best conversion | Time and budget |

Recommendation: **B now (safe, immediate), A for apparel next, C/D later for hero
and lifestyle shots.**

## 2. Rest of the site — audit findings and decisions

Legend: **Keep** (working, leave), **Fix**, **Add**, **Defer** (owner/live access
needed).

### Storefront performance (Bangladesh mobile users)
- **Fix:** 6.5 MB service-worker precache and a 576 kB entry chunk. Narrow precache
  to the app shell + offline page and rely on runtime caching for the rest;
  lazy-load the Design Studio, editor, background-removal and chart bundles.
- **Fix:** serve product images as sized `webp`/`avif` (an `optimized/` folder exists
  but only 90 files and not applied to the 60 CDN images) and always set width/height
  to remove layout shift.
- **Defer:** Lighthouse/Web Vitals numbers need the live site.

### Product experience
- **Fix:** replace flat-SVG fallbacks with a branded fallback and a visible
  "image coming soon" state so a missing image never looks broken.
- **Add:** per-product gallery with swatches, zoom, and a "design detail" shot;
  size guide link and fit note near the size picker; delivery-date estimate near
  the add-to-cart button; sticky mobile add-to-cart (a component exists, verify it
  covers all product types).
- **Keep:** quick view, wishlist, recently viewed, frequently-bought-together,
  structured data (JSON-LD) on product pages.

### Catalogue structure
- **Fix:** clean categories (long-sleeve tees vs dress shirts), consistent naming,
  one image per distinct design, no product sharing a picture.
- **Decide:** which of the 9 base products, 60 trendy products and 60 draft
  products are all live at once (the live count is unknown from here; the owner
  sees 70+). A single reconciled catalogue list is needed before any data change.

### Checkout / orders (already hardened recently — do not regress)
- **Keep:** 25% COD advance, promo handling (409 `promo_already_used`), payment
  validation, order safeguards, durable idempotency code (disabled by default,
  migration 008 not applied).
- **Add (safe):** clearer order-summary copy and error recovery messages;
  bKash/Nagad/COD instructions driven by settings only.

### Admin
- **Keep:** product CRUD, gallery URLs, direct upload, bulk CSV, roles, health page.
- **Add:** an "Image coverage" panel (products with 0/1/2+ images, duplicate
  detection, external-host warning) and a bulk gallery upload per product.

### SEO and growth
- **Keep:** canonical, OG, JSON-LD, sitemap, category landing pages.
- **Add:** product image sitemap entries once galleries exist; alt text generated
  from the product name + design name; internal links from guides to products.

### Code quality
- **Fix (gradually, behind tests):** very large files (`Checkout.tsx` 2228 lines,
  `ProductDetail.tsx` 1751, `Home.tsx` 1619) — split into section components only
  where it reduces risk; no behaviour change.

## 3. Execution plan (ordered, each step = small PR, tests + typecheck + build)

1. **Image integrity guard (no live change).** Add a script + test that reports,
   per product, number of images, duplicates, external hosts, placeholder use, and
   fails CI on regressions. Add the gap report to the repo.
2. **Repo asset cleanup.** Remove the 24 redundant copies, fix the duplicate
   long-sleeve mapping in the seed script, keep a manifest of old → new names so
   nothing referenced by old URLs 404s (the existing `legacy-mockup-url` /
   `image-fallback` layers already handle retired URLs).
3. **Branded fallback + onError hardening** in the storefront (replace the flat
   SVG fallback; unit tests extend `image-fallback.test.ts`).
4. **Gallery derivatives (option B)** for the 60 repo-hosted masters, wired into
   the product page gallery with correct alt text and dimensions.
5. **Performance pass:** narrow precache, lazy bundles, image sizing; compare
   build output before and after.
6. **Product page and mobile polish** (swatches, fit/size hints, delivery estimate).
7. **Admin image-coverage panel.**
8. **Owner-gated live work (only with explicit approval + dry run):** move the 60
   CDN images to R2; reassign the duplicate long-sleeve image; hide or recategorise
   dress-shirt items; regenerate the "Birthaay" artwork; replace the 9 stock-photo
   base products; apply gallery data to live products.

## 4. Decisions needed from the owner

1. **Image strategy** for extra angles: A (Smart mockups), B, C or D above.
2. **Where are the 60 draft-product original JPGs?** Please place them in the repo
   (or tell me a storage location) so they can be hosted on Trynext storage rather
   than the Manus CDN. Do not paste credentials anywhere.
3. **Dress-shirt images in Long Sleeves:** keep as a new "Shirts" category, or
   replace with real long-sleeve tees?
4. **"Birthaay" T-shirt:** approve regenerating the artwork.
5. **Permission for step 8** items one by one (each needs a dry run first).
6. Confirm the **list of products that should be live** (base 9 + trendy 60 + drafts
   60 may overlap).

## 5. Guardrails kept

No production data, settings, schema, order, payment or storage change was made.
COD advance stays 25%. Water-bottle hold and the 94 candidate side-view surfaces are
untouched. No secrets written. No force-push.

## 6. Progress log (updated 2026-12-05, owner said "do what is best, don't wait")

Implemented in the repo (tests, typecheck and build pass):

- **Step 1 — image integrity guard:** `scripts/audit-product-images.mjs`
  (`pnpm run audit:product-images`) fails on missing files or two seeded products
  sharing one picture; reports redundant copies, unused finished designs and the
  known "Birthaay" defect.
- **Step 2 (part) — seed fix:** "Modern Geometric Long Sleeve" now uses its own
  picture (`longsleeve_abstract.png`) in `add-trendy-products.ts`. Redundant
  byte-identical copies were **kept on purpose**: older live records may still point
  at those file names, and deleting them could break live images. They are reported
  by the audit script and can be removed once the live report (below) shows no use.
- **Step 3 — branded fallback:** `product-placeholder.svg` now says "Photo coming
  soon" on a branded tile instead of a bare shirt outline.
- **Step 5 — performance:** service-worker install precache cut from **6.5 MB to
  2.2 MB** by leaving on-demand chunks (background removal, invoice PDF, charts,
  canvas export) and large decorative PNGs to the runtime cache.
- **Step 7 — admin "Image health" panel** in Admin → Products. It reads the live
  catalogue the admin already loads and flags: no image, placeholder, retired mockup
  URL, shared picture, stock photo, external host, single image — with filters and an
  Edit shortcut. This is how the live problems can be seen without database access.

Prepared but **not applied** (guardrail: live data needs a dry run and owner approval):
`claude/pending-live-changes/` — a read-only live image report and a guarded
one-product image fix. They are kept outside `lib/db/migrations/` because that folder
auto-runs on deploy.

- **SEO:** the sitemap no longer lists the placeholder or retired `/mockups/` (410)
  image paths, and now lists up to 5 gallery images per product instead of only the
  first (`routes/sitemap.ts`, 3 new tests; all 284 API tests pass).

Still open: steps 4 and 6 (gallery derivatives / product-page polish) and the
owner-gated live work in step 8. No credible way to create new product angles exists
without an approved image source (see decisions in section 4).
