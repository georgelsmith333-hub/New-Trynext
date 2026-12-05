#!/usr/bin/env node
/**
 * Audits the repo-hosted product images behind artifacts/api-server/add-trendy-products.ts.
 *
 * Fails (exit 1) when a seeded product points at a missing file or when two
 * seeded products would show the same picture. Everything else is reported so
 * the owner can decide (redundant copies, unused finished designs, known
 * artwork defects). Read-only: it never writes or deletes anything.
 *
 *   node scripts/audit-product-images.mjs
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const seedFile = join(root, "artifacts/api-server/add-trendy-products.ts");
const assetDir = join(root, "artifacts/trynex-storefront/public/assets/products");

/** Reviewed by eye on 2026-12-05; fix the artwork, then remove the entry. */
const KNOWN_ARTWORK_DEFECTS = {
  "tshirt_birthday.png": 'Lettering reads "Birthaay" instead of "Birthday".',
  "tshirt_panda.png": 'Identical copy of tshirt_birthday.png ("Birthaay").',
};

const md5 = (file) => createHash("md5").update(readFileSync(file)).digest("hex");

const seed = readFileSync(seedFile, "utf8");
const products = [...seed.matchAll(/name:\s*"([^"]+)"[\s\S]*?imageUrl:\s*"([^"]+)"/g)].map((m) => ({ name: m[1], url: m[2] }));
const files = readdirSync(assetDir).filter((f) => f.toLowerCase().endsWith(".png"));
const hashes = new Map(files.map((f) => [f, md5(join(assetDir, f))]));

const problems = [];
const byPicture = new Map();
for (const { name, url } of products) {
  const file = basename(url);
  if (!url.startsWith("/assets/products/") || !hashes.has(file)) {
    problems.push(`MISSING  ${name}: ${url} does not exist in public/assets/products`);
    continue;
  }
  const key = hashes.get(file);
  byPicture.set(key, [...(byPicture.get(key) ?? []), `${name} [${file}]`]);
}
for (const group of byPicture.values()) {
  if (group.length > 1) problems.push(`SHARED   one picture used by: ${group.join("  ||  ")}`);
}

const used = new Set(products.map((p) => basename(p.url)));
const groups = new Map();
for (const [file, hash] of hashes) groups.set(hash, [...(groups.get(hash) ?? []), file]);
const redundant = [...groups.values()].filter((g) => g.length > 1);
const unusedUnique = [...groups.values()].filter((g) => !g.some((f) => used.has(f))).map((g) => g[0]);
const defects = Object.entries(KNOWN_ARTWORK_DEFECTS).filter(([f]) => used.has(f) || hashes.has(f));

console.log(`Seeded products: ${products.length}`);
console.log(`Files in public/assets/products: ${files.length} (${groups.size} unique pictures)`);
console.log(`Redundant byte-identical copies: ${files.length - groups.size}`);
for (const g of redundant) console.log(`  same picture: ${g.join(" = ")}`);
console.log(`Finished designs not used by any seeded product: ${unusedUnique.length}`);
for (const f of unusedUnique) console.log(`  unused: ${f}`);
if (defects.length) {
  console.log("Known artwork defects:");
  for (const [f, why] of defects) console.log(`  ${f}: ${why}`);
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log("\nOK: every seeded product has its own existing picture.");
