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

    expect(source).toContain("clamp(1rem, 4vw, 2.5rem)");
    expect(source).toContain("mb-1 md:mb-6");
    expect(source).toContain('className="md:hidden w-full mt-1"');
    expect(source).toContain("gap-1 sm:gap-2.5 justify-center md:justify-start mb-2 sm:mb-7");
    expect(source).toContain("px-3 py-1 sm:py-1.5");
  });

  it("resets safely after configured phrases change and keeps reduced motion static", () => {
    const source = readHeroSource();

    expect(source).toContain('indexRef.current = 0;');
    expect(source).toContain('setText(safe[0]);');
    expect(source).toContain('setPhase("holding");');
    expect(source).toContain('if (enabled) return;');
    expect(source).toContain("enabled: !reduced");
    expect(source).toContain("if (!enabled) return;");
    expect(source).toContain('setAnnouncedPhrase(phrases[0] ?? "");');
    expect(source).not.toContain('const id = window.setInterval(() => {');
    expect(source).toContain('animation: reduced ? undefined : "twCursorBlink 1s steps(2, start) infinite"');
  });
});
