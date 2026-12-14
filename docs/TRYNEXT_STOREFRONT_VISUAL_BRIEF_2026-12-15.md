# Trynext Lifestyle storefront visual brief

**Purpose:** Guide incremental visual improvements to the existing Trynext storefront. This is a design brief, not authorization to replace pages or change commerce behavior.

## Brand direction

Make Trynext feel like a Bangladesh-rooted custom-products studio with the energy of contemporary streetwear and the care of a dependable local maker. Lead with real products, useful customization, and clear delivery/payment reassurance. Use local context through the brand’s language, service details, and customers’ designs rather than decorative stereotypes.

Keep the current warm, bright palette: ember orange (`#E85D04`) as the primary action color, the existing orange/yellow range for highlights, warm off-white surfaces, dark ink for strong reading contrast, and Bangladesh green for trust or success states. Reuse the storefront’s current theme tokens and Outfit display face. Avoid introducing a parallel palette, extra type system, or new global theme.

## Visual principles

- **Product first:** Give product imagery a stable aspect ratio and enough space to read fabric, print, color, and shape. Keep the current R2 product-image pipeline, lazy-loading behavior, product fallback, and catalog data. Do not substitute demo products or decorative images for the live catalog.
- **Clear hierarchy:** Make the custom-design proposition and the two existing paths—**Start Designing** and the shop/bestsellers CTA—immediately legible. Use orange for primary actions, not every badge, border, and ornament. Keep headings, prices, delivery information, and trust cues easy to scan.
- **Warm, not crowded:** Use a small number of warm background fields, restrained gradients, consistent card radii, and spacing that lets products breathe. Motion and floating elements must not obscure copy, controls, or product details.
- **Mobile is a full design target:** At 360–390px, keep primary actions, product-family discovery, key stats, and the WhatsApp control comfortably separated. A horizontal family strip may reveal the next card, but its swipe affordance and intentional edge clipping should be clear. Never create document-level horizontal scrolling.
- **Respect the whole system:** Reuse current components and responsive patterns. Keep storefront navigation, category URLs, SEO, product details, cart, customization, checkout, admin, and mobile behavior intact.

## Baseline observations (2026-12-15)

Read-only Chromium captures of the live homepage returned HTTP 200 at 360, 375, 390, 768, 1024, and 1280 CSS pixels. Document and body scroll widths matched each viewport. The small-screen floating WhatsApp control overlaps some homepage statistic labels; the mobile family strip shows partial neighboring cards at the edge. Review both intentionally before changing their position or interaction. The hero typewriter and announcement ticker make captures frame-dependent. Below-fold product images start without a source by design, then load their R2 URLs when near the viewport; do not flag that initial lazy state as broken media.

## Accessibility and motion

Retain semantic headings, meaningful product alt text, visible keyboard focus, adequate text contrast, and at least 44px touch targets for primary interactions. Keep screen-reader output stable while decorative visuals animate. Honor `prefers-reduced-motion`: replace continuous hero typing/parallax and decorative looping with a readable static state while preserving the product-family message and all links. The current global CSS reduces CSS animation, but the hero’s JavaScript typewriter is deliberately kept running; verify and correct that behavior during any motion-related implementation.

## Safe implementation sequence

1. Make a focused homepage-only pass on hero hierarchy, mobile statistics spacing, and floating-contact clearance.
2. Review product-card imagery and responsive catalog density without changing card actions, pricing, stock, variants, or wishlist behavior.
3. Extend to other public surfaces only as separate, reviewed increments. Treat the design studio, admin, cart, and checkout as preservation-critical; do not restyle them as collateral work.

## Acceptance gates

- Recheck 360, 375, 390, 768, 1024, and 1280px. Confirm no page-level horizontal overflow, clipped primary actions, or floating-control overlap with essential content.
- Test normal and reduced-motion preferences, keyboard focus, and touch target sizes. Ensure every visible product image has stable dimensions and a graceful fallback.
- Preserve all 70 live products, categories, image sources, prices, options, search/navigation, SEO, cart, checkout/payment, authentication, admin, and mobile workflows. Verify with fixtures and read-only smoke checks; never submit a real order or payment.
- Keep visual source edits on a focused branch from current `origin/main`. Run storefront tests and package typecheck, inspect the full diff, then use required hosted gates and deployment smoke checks before release.

## Non-goals

No replacement site, new commerce flow, live catalog mutation, storage migration, visual-only removal of useful content, production setting changes, customer-data testing, or redesign of admin/mobile applications as part of the first storefront increment.
