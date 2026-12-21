import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function readHeroSource() {
  return readFileSync(new URL("./TypewriterHero.tsx", import.meta.url), "utf8");
}

describe("Home hero keyword rotation", () => {
  it("retains the complete customer-facing product phrase sequence", () => {
    const source = readHeroSource();

    expect(source).toContain('"T-Shirts."');
    expect(source).toContain('"Hoodies."');
    expect(source).toContain('"Mugs."');
    expect(source).toContain('"Caps."');
    expect(source).toContain('"Water Bottles."');
    expect(source).toContain('"Custom Gifts."');
  });

  it("makes the mobile product-family strip visibly and keyboard-accessibly scrollable", () => {
    const source = readHeroSource();

    expect(source).toContain("Swipe for more");
    expect(source).toContain('role="region"');
    expect(source).toContain("tabIndex={0}");
    expect(source).toContain("snap-x snap-mandatory");
  });

  it("keeps mobile hero statistics clear of the fixed support control with compact spacing", () => {
    const source = readHeroSource();

    expect(source).toContain("clamp(0.75rem, 3vw, 2rem)");
    expect(source).toContain("mb-1 md:mb-6");
    expect(source).toContain('className="md:hidden w-full"');
    expect(source).toContain("gap-1 sm:gap-2.5 justify-center md:justify-start mb-1 sm:mb-7");
    expect(source).toContain("px-3 py-1 sm:py-1.5");
  });

  it("rotates complete phrases without hover, and is static under reduced motion", () => {
    const source = readHeroSource();

    expect(source).toContain("function usePhraseRotation");
    expect(source).toContain("window.setInterval");
    // The rotation decision goes through the tested helper, not a bare `true`.
    expect(source).toContain("shouldRotatePhrases({");
    expect(source).toContain("reducedMotion: reduced");
    expect(source).toContain("const activePhrase = usePhraseRotation(phrases, rotating)");
    expect(source).not.toContain("usePhraseRotation(phrases, true)");
    expect(source).toContain("<AnimatePresence initial={false} mode=\"wait\">");
    expect(source).toContain('duration: 0.42');
    expect(source).toContain('className="hero-phrase-slot"');
    expect(source).toContain('className="hero-phrase"');
    expect(source).toContain('setAnnouncedPhrase(phrases[0] ?? "");');
    expect(source).not.toContain("useTypewriter");
    expect(source).not.toContain("twCursorBlink");
  });

  it("keeps every desktop showcase tile on a semantic Wouter link", () => {
    const source = readHeroSource();

    expect(source).toContain('<Link href={p.href}');
    expect(source).not.toContain("window.location.href");
    expect(source).not.toContain("repeat: Infinity");
  });
});
