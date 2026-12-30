import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BEAUTY_PRODUCTS } from "../data/beautyProducts";
import { BEAUTY_SLUGS, EDITORIAL_GUIDE_SLUGS, RETIRED_POST_SLUGS as API_RETIRED } from "../../../api-server/src/lib/editorialGuideSlugs";
import { HOME_GUIDES } from "../components/home/HomeGuides";
import { LANDING_PAGES } from "../data/landingPages";
import { EDITORIAL_GUIDES, RETIRED_POST_SLUGS, isReplacedPost } from "./editorialGuides";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const app = readFileSync(path.join(root, "src/App.tsx"), "utf8");
const routes = new Set([...app.matchAll(/<Route path="([^"]+)"/g)].map((match) => match[1]));

describe("editorial guides", () => {
  it("has more than fifty complete, unique articles", () => {
    expect(EDITORIAL_GUIDES.length).toBeGreaterThan(50);
    expect(new Set(EDITORIAL_GUIDES.map((guide) => guide.slug)).size).toBe(EDITORIAL_GUIDES.length);
    expect(new Set(EDITORIAL_GUIDES.map((guide) => guide.title)).size).toBe(EDITORIAL_GUIDES.length);
    for (const guide of EDITORIAL_GUIDES) {
      expect(guide.contentMarkdown.split(/\s+/).length, guide.slug).toBeGreaterThan(180);
      expect(guide.description.length, guide.slug).toBeLessThanOrEqual(170);
      expect(guide.faqs.length, guide.slug).toBeGreaterThanOrEqual(3);
      expect(existsSync(path.join(root, "public", guide.cover!)), guide.slug).toBe(true);
    }
  });

  it("links only to pages that exist", () => {
    const slugs = new Set(EDITORIAL_GUIDES.map((guide) => guide.slug));
    for (const guide of EDITORIAL_GUIDES) {
      const links = [...guide.contentMarkdown.matchAll(/\]\((\/[^)\s]+)\)/g)].map((match) => match[1]).concat(guide.relatedLinks.map((link) => link.href));
      for (const link of links) {
        const page = link.split(/[?#]/)[0];
        expect(page.startsWith("/blog/") ? slugs.has(page.slice(6)) : routes.has(page), `${guide.slug} -> ${link}`).toBe(true);
      }
    }
  });

  it("keeps the sitemap list, the homepage cards and the retired list in step", () => {
    expect([...EDITORIAL_GUIDE_SLUGS].sort()).toEqual(EDITORIAL_GUIDES.map((guide) => guide.slug).sort());
    expect([...BEAUTY_SLUGS].sort()).toEqual(BEAUTY_PRODUCTS.map((item) => item.slug).sort());
    expect(API_RETIRED).toEqual(RETIRED_POST_SLUGS);
    for (const card of HOME_GUIDES) expect(EDITORIAL_GUIDES).toContainEqual(expect.objectContaining(card));
  });

  it("hides database posts that a guide replaced", () => {
    expect(isReplacedPost("behind-the-scenes-trynex-lifestyle")).toBe(true);
    expect(isReplacedPost("care-guide-custom-printed-tshirts")).toBe(true);
    expect(isReplacedPost("eid-gift-ideas-personalised-apparel")).toBe(false);
  });
});

describe("customer claims the owner corrected on 2026-12-30", () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === "admin" || name === "studio" ? [] : files(full);
    return /\.(tsx?|txt)$/.test(name) && !/\.test\./.test(name) ? [full] : [];
  });

  it("does not bring back print methods, fabric, delivery or return promises that are not true", () => {
    const wrong = [/\bDTG\b/, /Direct-to-Garment/i, /puff print/i, /24 hours nationwide/i, /same-day delivery/i, /24-hour express/i, /230[-–]320 ?GSM/i, /within 3 days/i, /as few as 10 pieces/i, /engrav/i];
    const checked = [...files(path.join(root, "src/pages")), ...files(path.join(root, "src/content")), ...files(path.join(root, "src/data")), ...files(path.join(root, "src/components/home")), ...files(path.join(root, "src/components/layout")), path.join(root, "public/llms.txt")];
    for (const file of checked) {
      const text = readFileSync(file, "utf8");
      for (const claim of wrong) expect(claim.test(text), `${path.relative(root, file)} says ${claim}`).toBe(false);
    }
  });

  it("points the group landing pages at the planner", () => {
    expect(LANDING_PAGES["corporate-gift-dhaka"].ctaHref).toBe("/bulk-orders");
    expect(LANDING_PAGES["reunion-tshirt-bangladesh"].ctaHref).toContain("/bulk-orders");
    expect(routes.has("/bulk-orders")).toBe(true);
    expect(routes.has("/reunion-tshirt-bangladesh")).toBe(true);
  });
});
