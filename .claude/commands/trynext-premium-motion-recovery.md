---
name: trynext-premium-motion-recovery
description: Recover and quality-audit Trynext's premium storefront motion across desktop, mobile, touch, and reduced-motion contexts without disturbing commerce or Design Studio behavior.
---

# Trynext Premium Motion Recovery — Claude Code Command

You are taking ownership of a **full recovery and quality-audit pass**, not a cosmetic accessibility-only polish. Work in the confirmed repository `georgelsmith333-hub/New-Trynext` and treat the current checkout, current source, tests, and the newest handoff as authoritative.

## User-reported production symptoms

The desktop homepage now visibly rotates complete hero product-family phrases such as:

- `T-Shirts.`
- `Hoodies.`
- `Long Sleeve.` / `Long Sleeves.`
- `Mugs.`
- `Caps.`
- `Water Bottles.`
- `Custom Gifts.`
- `আপনার ডিজাইন.`

However, the owner reports that on mobile the hero animation is not responding or is not visibly behaving as intended. The owner also reports that the premium background touch/mouse-hover effect appears to affect the whole website instead of a deliberate visual surface, and that the intended premium interaction is still badly missing.

Do not dismiss this as subjective. Establish the facts with source inspection, focused tests, responsive browser evidence, and a clear before/after explanation.

## Required startup protocol

Before editing anything:

1. Read `AGENTS.md`.
2. Read the newest dated checkpoint in `AGENT_HANDOFF.md`.
3. Read `CLAUDE_HANDOFF_CHECKLIST.md`.
4. Read `replit.md` only for architecture and historical context.
5. Inspect `git status`, current branch, remote, current `main`, and the current source.
6. Report these headings before implementation:
   - Completed
   - Last stopping point
   - Remaining work
   - Blockers
   - Plan
   - Existing behavior to preserve
   - Verification
   - Safe parallel work

Do not assume the previous PR or production state from chat. Verify the current branch and deployed source independently.

## Primary outcome

Deliver a polished, clearly perceptible, responsive premium-motion system in the customer storefront where:

1. The homepage hero works visibly and reliably at desktop, tablet, and narrow mobile widths.
2. Complete product-family phrases rotate; never return to a character-by-character typewriter or blinking-cursor illusion.
3. The stable prefix remains exactly `You Imagine, We Craft`; only the complete product-family phrase transitions.
4. The transition is intentional and perceptible during ordinary viewing: use a composed phrase-level transition with an appropriate hold, reserved layout space, no clipping, and no accidental horizontal overflow.
5. Mobile behavior is not dependent on mouse hover, `mouseenter`, `mousemove`, or a fine pointer. Touch/coarse-pointer devices must receive the intended visual experience without requiring a tap to make the hero advance.
6. Any premium pointer-following or ambient background effect is scoped to its intended hero/section surface, never the whole document, never arbitrary links/buttons, and never the admin panel.
7. Desktop mouse interaction and mobile touch interaction are distinct where necessary. Do not emulate hover on touch by leaving sticky states on the page.
8. Reduced-motion users receive a complete static phrase and no nonessential phrase, pointer, hover, parallax, or decorative transforms.

## Current implementation clues to verify, not blindly trust

The current storefront implementation includes:

- Hero source: `artifacts/trynex-storefront/src/components/home/TypewriterHero.tsx`
- Hero regression coverage: `artifacts/trynex-storefront/src/components/home/TypewriterHero.rotation.test.ts`
- Global motion regression coverage: `artifacts/trynex-storefront/src/components/storefront-motion.regressions.test.ts`
- App motion scope and global `MotionConfig`: `artifacts/trynex-storefront/src/App.tsx`
- Global styles and interaction selectors: `artifacts/trynex-storefront/src/index.css`
- Customer/admin scope is represented by `storefront-motion-enabled`; preserve and strengthen this boundary.
- The hero currently has a desktop/tablet product grid and a separate mobile horizontal product strip. Audit both paths; do not fix only the desktop branch.
- The current global CSS includes scoped tactile rules targeting broad `button`, `a[href]`, and `[role="button"]` selectors. Determine whether those selectors, portal content, generic hover rules, or any pointer-following code cause the reported whole-site effect. Replace broad behavior with explicit opt-in classes or data attributes where appropriate.

Search the entire storefront source for all of these before deciding the root cause:

- `storefront-motion-enabled`
- `mousemove`, `pointermove`, `mouseenter`, `mouseleave`, `touchstart`, `touchmove`
- `whileHover`, `whileTap`, `onHoverStart`, `onHoverEnd`
- global `a[href]`, `button`, `[role="button"]`, `:hover`, `:active`
- document/body style mutation, CSS variables, pointer coordinates, `transform`, `filter`, `backdrop-filter`, and `box-shadow`
- `AnimatePresence`, `MotionConfig`, and every route-level page wrapper

## Implementation requirements

### A. Hero phrase rotation

- Preserve settings-driven custom phrases and the fallback product-family phrase list.
- Normalize phrases safely and keep complete punctuation-bearing phrases.
- Reserve phrase width without forcing mobile overflow. Use a responsive strategy such as measured/container-safe sizing, wrapping where appropriate, or a stable phrase slot that is tested at approximately 320–390 CSS px widths.
- Keep the accessible heading meaningful. Do not expose character-by-character announcements.
- Use a polite, atomic phrase-level live region only when the phrase changes.
- Ensure the timer is cleaned up on unmount, does not duplicate under React Strict Mode, and does not advance while reduced motion is active.
- Ensure phrase changes continue on mobile without mouse events. Do not make advancement depend on visibility of the desktop product grid.
- Use `prefers-reduced-motion` and the existing global `MotionConfig reducedMotion="user"`; do not remove or bypass the global configuration.
- Preserve semantic Wouter links for all hero product tiles and usable keyboard focus.

### B. Mobile and touch behavior

- Reproduce the reported mobile problem at representative widths, at minimum 320×844, 360×800, 390×844, and 430×932, plus tablet 768×900.
- Test with a coarse pointer/touch emulation and with no hover capability. If browser tooling cannot fully emulate a real phone, record that limitation precisely and use the strongest available touch emulation.
- Confirm the phrase advances while the user simply views the hero; it must not require tapping, hovering, swiping, or focusing a hidden control.
- Confirm the mobile product strip remains horizontally scrollable, keyboard/focus usable where applicable, and does not steal vertical page scrolling.
- Do not introduce `touch-action: none` on page-wide ancestors. Use `touch-action` only on a deliberately interactive gesture surface, such as an existing Design Studio canvas or a narrowly scoped pointer effect.
- Do not attach global pointer listeners that cause page-wide repaint or change the entire document background.
- Avoid sticky `:hover` visual states on coarse pointers with media queries such as `(hover: hover) and (pointer: fine)` where appropriate.
- Keep touch targets usable and preserve safe-area behavior, CTA navigation, cart access, and scroll behavior.

### C. Premium background/pointer effect

First identify exactly what the owner calls the “premium background touch or mouse hovering effect.” If the effect is absent, broken, or too broad, implement or repair it deliberately rather than adding a generic cursor gimmick.

The intended effect must:

- Be visually premium but restrained: a localized ambient glow, gradient shift, or spotlight within the hero/explicitly opted-in section.
- Follow a mouse only on fine-hover devices and only inside the opted-in surface bounds.
- Respond to touch as a short-lived localized interaction or gracefully fall back to static ambient styling; never continuously follow a finger across the whole page.
- Use `requestAnimationFrame` or an equivalent bounded update strategy if pointer coordinates drive CSS variables.
- Prefer CSS custom properties on the effect surface over mutating `document.body` or the root document.
- Be `pointer-events: none` for decorative layers so links, buttons, product tiles, and scrolling remain usable.
- Be absent or static under reduced motion.
- Never affect `/admin` or admin portals, Design Studio editing surfaces, cart/checkout controls, modal focus behavior, or customer interaction semantics.
- Never make every link/button scale, glow, move, or blur merely because it exists under a body class. Generic button/link tactile feedback must remain small, scoped, and intentional.
- Avoid perpetual decorative floating/bobbing loops. Use entrance motion and user-triggered responses only.

If the current whole-site behavior comes from the global selectors in `index.css`, replace it with explicit opt-in selectors/classes and add regression tests proving unrelated routes and controls are unaffected.

### D. Preserve existing product and commerce behavior

Do not alter the following except where a direct motion bug requires a narrowly scoped change:

- Product catalogue, ProductCard pricing/availability, filters, sorting, and navigation.
- Cart drawer, cart state, checkout, payment validation, COD 25% advance policy, account/auth, order tracking, invoices, and API clients.
- Admin route rendering, authentication, settings, page builder, AI developer, and admin-only styling.
- Customer-only `storefront-motion-enabled` behavior and the global `MotionConfig reducedMotion="user"` contract.
- Design Studio artwork dragging, resizing, rotation, pinch, pointer capture, canvas editing, export, 2D/3D composition, original upload metadata, and cart snapshots.
- Smart v10.3 runtime assets, canonical six-family surface routing, protected product details, and fail-closed mockup rules.
- Runtime asset URLs, provider settings, database schema, production data, native mobile app behavior, and API behavior.

Do not turn a web storefront responsive fix into an Expo mobile-app rewrite unless current evidence proves the report is about the native app and the owner explicitly expands the scope.

## Tests to add or update before claiming completion

Write regression coverage first for every confirmed defect. At minimum cover:

1. Complete phrase rotation includes the product-family phrases and never renders a character cursor/typewriter loop.
2. Phrase rotation remains enabled on mobile/no-hover conditions and is disabled under reduced motion.
3. Phrase-level live announcements are polite, atomic, and not per-character.
4. Phrase slot does not create horizontal overflow at narrow widths.
5. Hero links remain semantic and keyboard-addressable on desktop and mobile.
6. Pointer-following/background variables are scoped to an opted-in hero/section element, not `document.body`, `document.documentElement`, or arbitrary routes.
7. Coarse-pointer/touch paths do not retain sticky hover or require a mouse event.
8. Admin routes and portals are not affected by customer premium motion.
9. Design Studio pointer/touch handlers and global reduced-motion behavior remain intact.
10. No perpetual decorative animation is introduced outside the intended hero/section.

Use deterministic fake timers or injected timing where possible. Do not write brittle tests that only search for a particular implementation string; test the behavior and the scope contract.

## Verification gates

Run, record, and report the exact results:

- Focused hero and motion tests.
- Full storefront test suite.
- Storefront typecheck.
- Production storefront build.
- Root/workspace typecheck if relevant to changed files.
- `git diff --check`.
- Browser evidence at desktop, tablet, and narrow mobile widths.
- Touch/coarse-pointer evidence where tooling allows.
- Reduced-motion evidence where tooling allows.
- Admin route isolation evidence.
- No console errors attributable to the change.

Local API/catalogue limitations must be stated honestly. Do not claim populated ProductCard, cart drawer, checkout, order/payment, or live Design Studio interactions were tested if backing API data is unavailable.

## Release and handoff rules

- Work on a focused feature branch.
- Do not force-push, rewrite history, merge, auto-merge, deploy, mutate provider settings, change production configuration, mutate customer data, create orders, or submit payments unless the owner separately authorizes those actions.
- Keep the diff limited to the motion implementation, focused tests, and durable handoff notes.
- Do not commit screenshots, caches, pasted chat records, secrets, credentials, or unrelated attachments.
- Update `AGENT_HANDOFF.md` with the exact status format required by `AGENTS.md`:

```text
Status:
Last completed:
Stopped at:
Files/areas changed:
Remaining work:
Blocker:
Next safe action:
Verification:
```

Final report must distinguish clearly among local, committed, pushed, merged, and deployed states.

## Suggested execution sequence

1. Establish the current branch/main/live bundle facts.
2. Reproduce the desktop, tablet, mobile, coarse-pointer, and reduced-motion states.
3. Trace the hero mobile branch and all global motion/pointer selectors.
4. Add failing focused tests for each confirmed gap.
5. Implement the smallest architecture-consistent repair with explicit opt-in motion scopes.
6. Re-run focused tests, full storefront tests, typecheck, build, and diff checks.
7. Re-run responsive browser evidence, including mobile/no-hover and reduced motion.
8. Review the diff for commerce/admin/Design Studio regressions and secret or attachment leakage.
9. Update the handoff and stop at a review-ready branch unless separate publication approval is supplied.

Do not declare success because a desktop screenshot looks attractive. Success requires mobile responsiveness, correct touch semantics, a clearly scoped premium effect, reduced-motion correctness, preserved commerce/accessibility behavior, and evidence for every claim.
