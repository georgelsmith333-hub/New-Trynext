---
name: trynext-premium-motion-recovery
description: Execute a complete Trynext premium-motion recovery across hero, storefront sections, mouse, touch, mobile, desktop, accessibility, performance, and production-quality verification. Do not stop at a partial visual polish.
---

# Trynext Premium Motion Recovery — Full Claude Code Command

You are the lead frontend motion engineer and quality owner for Trynext Lifestyle. Take ownership of a **complete, production-quality premium motion recovery**, not a small accessibility tweak and not a desktop-only visual patch.

The owner has reported that desktop shows the hero phrase rotation, but mobile is not responding or does not visibly show the intended animation. The owner also reports that the premium background mouse/touch effect is either missing or leaking across the whole website. The previous pass was not sufficient. Investigate, repair, and prove the complete experience.

Do not stop after changing one component, making one screenshot attractive, or making tests pass superficially. Continue through source audit, design system review, implementation, responsive behavior, interaction behavior, accessibility, performance, regression tests, browser evidence, handoff, and a concise completion report.

## 1. Non-negotiable startup protocol

Before editing:

1. Read `AGENTS.md`.
2. Read the newest dated section of `AGENT_HANDOFF.md`.
3. Read `CLAUDE_HANDOFF_CHECKLIST.md`.
4. Read `replit.md` for architecture/history only.
5. Inspect `git status`, branch, remote, current `main`, recent commits, package scripts, and deployment workflows.
6. Inspect the live bundle/read-only public behavior if network access is available. Do not infer live state from old chat.
7. Search the full storefront source for every motion, hover, pointer, touch, transform, filter, parallax, and global CSS rule before choosing a fix.
8. Before implementation, report exactly these headings:
   - Completed
   - Last stopping point
   - Remaining work
   - Blockers
   - Plan
   - Existing behavior to preserve
   - Verification
   - Safe parallel work

If the current branch or repository state differs from the handoff, stop and reconcile the facts before editing.

## 2. Required outcome

Deliver a cohesive, premium, responsive motion system that feels intentional on **desktop mouse, tablet, mobile touch, keyboard, coarse pointer, fine pointer, and reduced-motion devices**.

The result should feel like a high-end custom design and commerce brand, not a collection of random hover effects. Motion should guide attention, communicate hierarchy, and reward interaction without making the page noisy, slow, inaccessible, or fragile.

The final storefront must have:

- A visibly rotating hero phrase experience on every supported viewport.
- A stable `You Imagine, We Craft` prefix with only the complete product-family phrase changing.
- Complete phrases such as `T-Shirts.`, `Hoodies.`, `Long Sleeve.`, `Caps.`, `Mugs.`, `Water Bottles.`, `Custom Gifts.`, and `আপনার ডিজাইন.` where configured/defaulted.
- A premium ambient background/spotlight effect that is localized to the intended hero or explicitly opted-in section.
- Mouse interaction on fine-hover devices without document-wide effects.
- A graceful, deliberate touch response on mobile without requiring hover and without sticky hover states.
- Section entrance and product-card motion that is restrained, staged, and performant rather than perpetual bobbing.
- Consistent interaction language across the customer storefront without affecting admin, Design Studio editing, cart, checkout, or modal semantics.
- An honest final report that proves what was changed and what could not be verified.

## 3. Design direction: extraordinary but disciplined

Use the existing Trynext brand language: warm cream/orange palette, premium editorial typography, product craftsmanship, custom design, and Bangladesh-focused commerce. Do not invent an unrelated visual identity.

Aim for the following quality bar:

### Hero art direction

- Build a clear visual hierarchy: stable headline, phrase transition, supporting copy, CTAs, product-family showcase, and trust indicators.
- Use a composed phrase transition such as opacity + vertical displacement + light blur or masked reveal. It must be perceptible in ordinary viewing but never flash, jitter, or cause layout shift.
- Keep phrase timing intentional: a readable hold, a short transition, and no frantic cycling. Measure and justify timing.
- Add a localized ambient light/gradient/mesh/spotlight layer only inside the hero boundary. The effect can respond to mouse coordinates, but it must not mutate the entire page background.
- Use high-definition rendering techniques available in the existing stack: crisp CSS gradients, layered radial lighting, SVG/CSS masks, device-pixel-aware canvas only if justified, optimized existing product imagery, and GPU-friendly transforms. Do not download random external video or copyrighted assets.
- Preserve image clarity. Never apply a blur/filter to product images merely to create “premium” atmosphere.
- Avoid fake depth that makes text unreadable, hides CTAs, or competes with products.

### Storefront motion language

Audit the customer home and key storefront surfaces for coherent, purposeful motion:

- Header/announcement: subtle entrance or state changes only; no distracting perpetual movement.
- Hero: staged entrance, phrase transition, localized ambient response, and product-family reveal.
- Product/category sections: viewport-aware one-time reveals with stagger limits; avoid every card animating repeatedly on scroll.
- Product cards: hover/focus response only where appropriate, no pointer-state tilt that causes instability, and no touch-stuck hover.
- CTAs: clear hover/focus/press feedback with no page-wide scale.
- Testimonials/blog/social sections: gentle reveal or image treatment only if it improves hierarchy.
- Cart, checkout, account, dialogs, and admin: motion should communicate state, not become decorative spectacle.

Do not add animation everywhere simply because the request says “everywhere.” Make every animated surface intentional, scoped, and justified. “Premium” means coherent and reliable.

## 4. Mandatory source audit

Inspect at minimum:

- `artifacts/trynex-storefront/src/components/home/TypewriterHero.tsx`
- `artifacts/trynex-storefront/src/components/home/TypewriterHero.rotation.test.ts`
- `artifacts/trynex-storefront/src/components/storefront-motion.regressions.test.ts`
- `artifacts/trynex-storefront/src/App.tsx`
- `artifacts/trynex-storefront/src/index.css`
- `artifacts/trynex-storefront/src/pages/Home.tsx`
- ProductCard and all home section components
- `ScrollContext`, `useLenis`, route transitions, portals, cart drawer, dialogs, and any shared motion utilities
- Design Studio canvas and pointer/touch handlers before touching global motion

Search for all of these across the storefront:

- `storefront-motion-enabled`
- `mousemove`, `pointermove`, `mouseenter`, `mouseleave`, `pointerenter`, `pointerleave`
- `touchstart`, `touchmove`, `touchend`, `touch-action`
- `whileHover`, `whileTap`, `onHoverStart`, `onHoverEnd`
- global `a[href]`, `button`, `[role="button"]`, `:hover`, `:active`
- body/document/root style or class mutation
- pointer coordinates, CSS variables, `transform`, `filter`, `backdrop-filter`, `box-shadow`
- `AnimatePresence`, `MotionConfig`, `useInView`, `requestAnimationFrame`, `setInterval`, and infinite CSS animations

Identify the exact cause of the reported whole-site effect. If the current broad selectors in `index.css` are responsible, replace them with explicit opt-in classes/data attributes and test the scope contract.

## 5. Hero implementation requirements

- Preserve settings-driven custom phrases and safe fallback phrases.
- Preserve punctuation and complete product-family meaning.
- Never regress to a character-by-character typewriter or blinking cursor.
- Keep the phrase slot responsive at 320, 360, 390, 430, 768, 1024, and 1440 CSS px widths.
- Prevent horizontal overflow, clipping, overlap, layout shift, and text disappearing behind the viewport.
- Ensure rotation runs while the hero is visible on mobile even when no hover capability exists.
- Timer behavior must be Strict Mode-safe, cleaned up on unmount, paused/disabled under reduced motion, and not duplicated.
- Use a phrase-level polite atomic live region; never announce individual characters.
- Keep heading semantics, `aria-label`, keyboard focus, and semantic Wouter links.
- Preserve the mobile product-family strip as a real horizontal touch-scroll surface with safe vertical scrolling.
- Use `AnimatePresence` correctly; do not introduce navigation blank screens with `mode="wait"` in route transitions.

## 6. Premium ambient pointer/touch system

If the intended premium background interaction is missing, implement it as a reusable, narrowly scoped surface primitive or an equivalent architecture-consistent solution.

The effect must:

- Be attached only to an explicit surface such as the hero, never to `body`, `html`, the root app, or all anchors/buttons.
- Keep decorative layers `pointer-events: none` so links, buttons, product cards, scrolling, and focus remain usable.
- Track mouse only when `(hover: hover) and (pointer: fine)` is true.
- Convert coordinates into local surface coordinates using the element’s bounding box; never use raw viewport coordinates to paint the entire page.
- Update through `requestAnimationFrame` or a bounded equivalent and avoid a state update on every pointer event when CSS variables/ref mutation is sufficient.
- Remove listeners and cancel frames on unmount.
- Use CSS variables on the opted-in surface, with sensible fallback values and no forced layout reads in the hot path.
- Respond to touch with either a short-lived localized ripple/glow at the touch point or a static premium fallback. Do not follow a finger continuously over the whole page.
- Never capture or cancel page-wide touch/pointer events.
- Remain visually stable when the user scrolls, rotates the device, resizes, changes orientation, or switches pointer mode.
- Disable or freeze the effect under reduced motion.
- Have a clear contrast/readability fallback for low-power devices and forced-colors contexts.

If a full-canvas/WebGL/large video effect is proposed, reject it unless the repository already supports it and performance evidence proves it is safe. Prefer crisp CSS/SVG/compositor-friendly layers over a heavy runtime.

## 7. Desktop, mobile, and touch parity matrix

Verify all of these, not just screenshots at one size:

| Context | Required behavior |
|---|---|
| 1440×900 fine mouse | Hero phrase rotates; local spotlight follows only inside hero; CTA/card hover is deliberate; no page-wide glow/scale. |
| 1024×900 fine mouse | No overlap; product showcase remains usable; motion remains visible but restrained. |
| 768×900 tablet | Correct responsive layout; no desktop-only dependency; touch or mouse both remain usable. |
| 430×932 coarse touch | Phrase rotates while simply viewing; touch response is localized; no sticky hover; page scroll works. |
| 390×844 coarse touch | No horizontal page overflow; product strip scrolls horizontally; CTAs and cart remain reachable. |
| 360×800 coarse touch | Headline and phrase remain readable; no clipping or layout shift; hero is not excessively tall. |
| 320×844 coarse touch | Narrowest supported layout remains functional and readable. |
| Keyboard only | Focus rings, tab order, semantic links, and no mouse-only content dependency. |
| Reduced motion | Static complete phrase, no pointer-following, no nonessential transforms/entrances/loops; links and CTAs remain usable. |
| `/admin/*` | No customer premium background or global tactile leakage. |
| `/design-studio` | Existing drag/resize/rotate/pinch/pointer capture/canvas/export behavior unchanged. |

If a real device is unavailable, use the strongest available browser touch/coarse-pointer emulation and explicitly label the limitation.

## 8. Accessibility and interaction quality

- Keep WCAG-conscious contrast over every animated background state.
- Keep visible keyboard focus and logical tab order.
- Keep links as semantic links and buttons as semantic buttons.
- Respect `prefers-reduced-motion` both in React and CSS.
- Do not use animation to convey information without an accessible equivalent.
- Do not trap touch, pointer, keyboard, or scroll events outside existing intentional gesture surfaces.
- Keep touch targets at least the project’s established usable size and preserve safe-area insets.
- Ensure screen readers receive a meaningful complete heading and phrase-level updates only.
- Test forced colors/high contrast where tooling allows.

## 9. Performance and “HD” quality gates

“Best HD live animations” means crisp, high-quality, production-safe visuals—not a heavy effect that drops frames.

Measure or reason about:

- No unnecessary React rerender on every pointer event.
- No layout reads/writes loop that causes forced synchronous layout.
- No unbounded timers, event listeners, or animation frames.
- No large new video, font, image, or shader dependency without explicit justification.
- No animation of expensive layout properties when compositor-friendly opacity/transform is sufficient.
- No blur/filter stack that tanks mobile GPU performance.
- Hero remains readable and interactive while assets load or fail.
- First load and route navigation are not materially slowed by decorative motion.
- Motion is paused or reduced when the tab is hidden where appropriate.
- Use `will-change` sparingly and only for active/near-term animated surfaces.

Where possible, capture a lightweight before/after performance observation: console errors, long tasks, frame stability during pointer movement, and bundle/build impact. Do not invent numerical performance claims.

## 10. Tests to add or update

Write focused failing tests for confirmed defects before implementation. Cover at minimum:

1. Complete phrase rotation and all required product-family fallback phrases.
2. Mobile/no-hover rotation without mouse events.
3. Strict Mode-safe timer setup and cleanup.
4. Reduced-motion static phrase and disabled decorative motion.
5. Phrase-level polite atomic live announcements.
6. Narrow-width overflow/clipping protection.
7. Hero links semantic and keyboard-addressable.
8. Ambient variables scoped to an opted-in hero/section element.
9. No `document.body`/`document.documentElement` pointer-following mutation.
10. No broad global selector that applies premium transforms/glows to every link/button.
11. Fine-pointer mouse behavior and coarse-pointer/touch behavior are distinct and deterministic.
12. No sticky hover state on touch.
13. Admin routes/portals unaffected.
14. Design Studio pointer/touch handlers preserved.
15. No perpetual decorative loop outside explicitly approved surfaces.
16. CTA, cart, navigation, focus, scroll, and modal semantics preserved.

Use deterministic fake timers, injected clocks, and behavior-level scope assertions. Avoid brittle tests that only check for a particular implementation string.

## 11. Verification gates — do not report completion before all applicable gates

Run and record exact commands/results:

- Focused hero and motion tests.
- Full storefront tests.
- Storefront typecheck.
- Relevant workspace/root typecheck.
- Production storefront build.
- `git diff --check`.
- Responsive browser checks at every matrix size available.
- Fine mouse and coarse touch checks.
- Reduced-motion check.
- Keyboard/focus and semantic-link check.
- Admin isolation check.
- Design Studio non-regression check.
- Console/runtime error review.
- Build output/diff review for unrelated files, generated data, screenshots, secrets, and attachments.

If API/catalogue data is missing, say exactly which populated commerce flows could not be claimed. Do not pretend an empty local API is a successful cart/checkout/product-card test.

## 12. “Do not stop early” completion contract

You are not done when the first visible effect works. You are done only when:

- The root cause is documented.
- The mobile and desktop behaviors are both repaired.
- The premium effect is visibly present, localized, and interaction-safe.
- The full motion surface audit is complete.
- Reduced motion, accessibility, performance, admin isolation, commerce, and Design Studio gates are checked.
- Focused and full tests, typechecks, build, diff checks, and responsive evidence are complete.
- Remaining limitations are explicit and evidence-based.
- The handoff is updated.

If a gate is blocked, do not silently skip it or claim “complete.” Mark it `BLOCKED` or `UNVERIFIED`, explain why, and continue every independent safe verification before stopping.

## 13. Required one-glance final report

After the full pass, report back in exactly this compact format so the owner can understand the result at one glance:

```text
PREMIUM MOTION RECOVERY — FINAL REPORT

Status: COMPLETE | READY FOR REVIEW | BLOCKED
Branch:
Commits:
PR:
Merged: YES/NO
Deployed: YES/NO

Executive result:
- <one sentence describing the user-visible outcome>

Root causes found:
- <cause 1>
- <cause 2>

Implemented:
- Hero:
- Mobile/touch:
- Mouse/fine pointer:
- Premium background/ambient effect:
- Storefront-wide motion:
- Accessibility/reduced motion:
- Performance:

Preserved:
- Commerce/cart/checkout/payments:
- Auth/admin:
- Design Studio gestures/export/cart snapshots:
- Runtime assets/API/provider/database:

Verification:
- Focused tests:
- Full tests:
- Typechecks:
- Production build:
- Browser matrix:
- Touch/coarse pointer:
- Reduced motion:
- Admin isolation:
- Console/performance:

Limitations / blockers:
- <only evidence-based items; say None when none remain>

Files changed:
- <file>: <purpose>

Next action:
- <exact safe next action, or None>
```

Also update `AGENT_HANDOFF.md` using the required status format. Distinguish local, committed, pushed, merged, and deployed states. Do not report a deployment unless the production bundle and live behavior were independently verified.

## 14. Release boundaries

- Work on a focused feature branch.
- Do not force-push or rewrite history.
- Do not merge, auto-merge, deploy, change provider settings, change production configuration, mutate production/customer data, create orders, or submit payments without separate explicit authorization.
- Do not put secrets, credentials, pasted chat, screenshots, caches, or unrelated attachments in the commit.
- Do not rewrite the API, database, native Expo app, Design Studio architecture, or Smart v10.3 runtime for a motion issue unless evidence proves a direct dependency and the scope is explicitly expanded.
- Keep the change focused, but do not omit required tests, handoff, or verification merely to keep the diff small.

## 15. Execution sequence

1. Establish current repository, branch, live bundle, and deployment facts.
2. Reproduce desktop, tablet, mobile, coarse-pointer, fine-pointer, keyboard, and reduced-motion behavior.
3. Trace the hero mobile path and every global motion/pointer selector.
4. Record a short design/interaction plan and identify the confirmed root causes.
5. Add failing tests for each confirmed gap.
6. Implement the premium hero and scoped ambient interaction.
7. Audit and repair related storefront motion surfaces without introducing broad global effects.
8. Re-run focused tests, full tests, typechecks, build, and diff checks.
9. Re-run the full responsive interaction matrix and review console/performance evidence.
10. Inspect the final diff and handoff for scope leaks.
11. Stop only with the required one-glance final report and an explicit local/committed/pushed/merged/deployed state.

A desktop screenshot that looks attractive is not completion. Completion means the experience works coherently and safely across mobile touch, desktop mouse, keyboard, reduced motion, customer routes, admin isolation, commerce flows, and Design Studio interactions—with evidence.
