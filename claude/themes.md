# Site themes

The look of the shop is chosen in **Admin > Content > Theme**. Two themes exist:

| Id | Name | What it is |
| --- | --- | --- |
| `general` | General | The design that was live on 2026-12-31. The default. |
| `3d-dynamic` | 3D Dynamic | Real-time 3D studio behind every page. **Never switched on by code; only the owner does that.** |

## How a saved theme reaches the site

1. `PUT /api/settings` with `siteTheme` (admin only; unknown ids get a 400).
2. The gateway deletes its kept copy of the settings in the admin's region. Other regions refuse settings older than 10 minutes.
3. The page middleware writes the saved theme into the HTML, so visitors do not see General first. General pages are sent unchanged.
4. `src/themes/SiteTheme.tsx` puts `data-site-theme` on `<html>` and loads the theme's code. General visitors download no 3D code.

Preview without saving: open the site with `?preview_theme=3d-dynamic`. It stays in that one tab; `End preview` or `?preview_theme=off` ends it.

## Backup of the General design

- Exact code before themes existed: commit `84c0d1400792f1ca7061fbf22fba0aaf6a41243a` (pull request 175) on `main`.
- To go back to General: choose General in the admin panel. No deployment is needed.
- To see or restore the old code: `git checkout 84c0d140 -- <path>` on a new branch.
- Keep General's own components (`TypewriterHero`, `GiftStories`, `LiveMaker`) working; 3D Dynamic also uses them when 3D fails.

## Files of 3D Dynamic (`artifacts/trynex-storefront/src/themes/three-d/`)

- `scenes.ts` which object stands where on which page; `objects.ts` the 3D objects, built from the real garment photos in `public/images/maker/`.
- `world.ts` the canvas behind all pages. It animates on the homepage and otherwise draws only on scroll, pointer or page change. Slow devices get fewer pixels, then no shadows.
- `Hero3D.tsx`, `MakerStage.tsx`, `GiftRing.tsx` homepage parts; `theme.css` cards, buttons, sections.
- No 3D support or data-saver: a photo version. Reduced motion: one still frame. Checkout and the Design Studio have no objects.

## Adding a theme

1. Add it to `SITE_THEMES` in `src/themes/registry.ts` with a picture in `public/images/themes/`.
2. Add the id to `SITE_THEME_IDS` in `artifacts/api-server/src/lib/siteThemes.ts`. A test fails if the two lists differ.
3. Load its code from `SiteTheme.tsx` with `lazy()`, and scope its CSS to `[data-site-theme="<id>"]`.
