# Site themes

The look of the shop is chosen in **Admin > Content > Theme**. Two themes exist:

| Id | Name | What it is |
| --- | --- | --- |
| `general` | General | The homepage of 2026-12-30 (commit `c965313`) with better hero cards, a round product table and a sliding hamper row. The default. |
| `3d-dynamic` | 3D Dynamic | A dark, lit 3D stage at the top of every page, drawn from our own product photos. **Never switched on by code; only the owner does that.** |

## How a saved theme reaches the site

1. `PUT /api/settings` with `siteTheme` (admin only; unknown ids get a 400).
2. The gateway deletes its kept copy of the settings in the admin's region. Other regions refuse settings older than 10 minutes.
3. The page middleware writes the saved theme into the HTML, so visitors do not see General first. General pages are sent unchanged.
4. `src/themes/SiteTheme.tsx` puts `data-site-theme` on `<html>` and loads the theme's code. General visitors download no 3D code.

Preview without saving: open the site with `?preview_theme=3d-dynamic`. It stays in that one tab; `End preview` or `?preview_theme=off` ends it.

## Backups (never delete)

| What | Where |
| --- | --- |
| The site before the homepage redesign ("yesterday") | commit `c9653131` on `main` (pull request 173) |
| The redesigned homepage, before themes | commit `bc5feadf` (pull request 174) |
| Last code before themes | commit `84c0d140` (pull request 175) |

These commits are part of `main`, so they stay as long as nobody rewrites its history. (Claude may not push tags. The owner can add one on GitHub: Releases > Draft a new release > choose the commit.)

To bring something back: new branch from `main`, then `git checkout <commit> -- <path>`, test, pull request. Never rewrite `main`.
To switch the look only: Admin > Theme. No deployment is needed.

## Shared parts (both themes)

- `src/components/three/`: `wheel.ts` where a card stands, `useWheel.ts` drag, swipe, arrow keys and turning, `WheelControls.tsx` buttons. The component that calls `useWheel` must render its stage at once; wait for data in a parent.
- `public/cutouts/`: products without background. `large` on top level, `small/` 360 px, `depth/` a depth map. Listed in `src/data/cutouts.ts`. A product without a cut-out simply shows its photo.
- `src/lib/image-fallback.ts`: when a photo fails, our own small copy comes first and the placeholder last.

## Files of 3D Dynamic (`artifacts/trynex-storefront/src/themes/three-d/`)

- `depth.ts` draws a product photo with its depth map in WebGL2. No model files and no 3D library.
- `cast.ts` which products stand on which page. Every name needs a cut-out and a depth map; a test checks it.
- `StageRing.tsx` a turning row of products, `Turntable.tsx` one product that turns under the finger, `Hero3D.tsx`, `PageStage.tsx`, `StudioStage.tsx`, `theme.css`.
- `../PageIntro.tsx`: a page has `<PageIntro stage="…" title="…" />` for 3D Dynamic and its old heading inside `<GeneralOnly>`. `header` is for pages whose content starts under the menu; `slim` is the low version.
- It draws only while it is on screen. Without WebGL2, in data-saver mode or after a lost context, the same photos stand there without 3D. Reduced motion stops all turning. Checkout and the Design Studio have no stage.

## Adding a theme

1. Add it to `SITE_THEMES` in `src/themes/registry.ts` with a picture in `public/images/themes/`.
2. Add the id to `SITE_THEME_IDS` in `artifacts/api-server/src/lib/siteThemes.ts`. A test fails if the two lists differ.
3. Load its code from `SiteTheme.tsx` with `lazy()`, and scope its CSS to `[data-site-theme="<id>"]`.
