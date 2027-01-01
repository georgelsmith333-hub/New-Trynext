/** Which 3D objects stand where, per page. Plain data, so it can be tested without a GPU. */
export type PropKind = "lead" | "tee" | "mug" | "box" | "balloonA" | "balloonB" | "balloonC";
export interface Placement {
  kind: PropKind;
  /** Position in the window: -1 left, 1 right / 1 top, -1 bottom. */
  x: number; y: number;
  /** Height as a share of the window height. */
  size: number;
  /** Distance from the camera plane; negative is further away. */
  z?: number;
  /** Turn in radians: x, y, z. */
  turn?: [number, number, number];
}
export interface Scene { id: string; wide: Placement[]; narrow: Placement[]; home?: boolean }

const HOME: Scene = {
  id: "home", home: true,
  wide: [
    { kind: "lead", x: 0.45, y: -0.05, size: 0.71, z: 0.3, turn: [0, -0.3, 0.03] },
    { kind: "tee", x: 0.79, y: 0.33, size: 0.46, z: -2.2, turn: [0.05, -0.55, -0.14] },
    { kind: "mug", x: 0.75, y: -0.58, size: 0.22, z: 2.6, turn: [0.24, -0.5, 0.05] },
    { kind: "box", x: 0.12, y: -0.7, size: 0.2, z: 1, turn: [0.42, 0.55, 0] },
  ],
  narrow: [
    { kind: "lead", x: -0.06, y: -0.47, size: 0.42, z: 0.2, turn: [0, -0.25, 0.03] },
    { kind: "tee", x: 0.72, y: -0.24, size: 0.25, z: -2, turn: [0.05, -0.5, -0.12] },
    { kind: "mug", x: 0.58, y: -0.72, size: 0.14, z: 1.8, turn: [0.24, -0.45, 0.05] },
    { kind: "box", x: -0.7, y: -0.74, size: 0.12, z: 1, turn: [0.42, 0.55, 0] },
  ],
};

const page = (id: string, wide: Placement[], narrow: Placement[]): Scene => ({ id, wide, narrow });

const SHOP = page("shop", [
  { kind: "tee", x: 1.02, y: 0.45, size: 0.36, z: -0.6, turn: [0.1, -0.5, -0.12] },
  { kind: "mug", x: -1.02, y: -0.1, size: 0.2, z: 0.4, turn: [0.24, 0.5, -0.05] },
  { kind: "box", x: 1.02, y: -0.62, size: 0.2, turn: [0.4, 0.6, 0] },
], [
  { kind: "tee", x: 0.86, y: 0.7, size: 0.2, z: -0.6, turn: [0.1, -0.5, -0.12] },
]);

/** The product list has an empty band beside its tabs. */
const LIST = page("list", [
  { kind: "tee", x: 0.55, y: 0.67, size: 0.26, z: -0.4, turn: [0.05, -0.45, -0.1] },
  { kind: "mug", x: 0.27, y: 0.63, size: 0.13, z: 0.8, turn: [0.24, -0.5, 0.05] },
  { kind: "box", x: -1.08, y: -0.55, size: 0.2, turn: [0.4, 0.6, 0] },
], []);

const GIFT = page("gift", [
  { kind: "balloonA", x: -1, y: 0.35, size: 0.3, turn: [0, 0, 0.12] },
  { kind: "balloonB", x: 1.01, y: 0.2, size: 0.34, turn: [0, 0, -0.1] },
  { kind: "balloonC", x: 0.86, y: 0.62, size: 0.24, z: -1, turn: [0, 0, 0.08] },
  { kind: "box", x: -1.07, y: -0.5, size: 0.24, turn: [0.4, 0.6, 0] },
], [
  { kind: "balloonB", x: 0.92, y: 0.72, size: 0.17, turn: [0, 0, -0.1] },
  { kind: "balloonA", x: -0.95, y: -0.5, size: 0.15, turn: [0, 0, 0.12] },
]);

const DESK = page("desk", [
  { kind: "mug", x: 0.93, y: 0.5, size: 0.25, turn: [0.26, -0.55, 0.08] },
  { kind: "box", x: -1.08, y: -0.4, size: 0.2, turn: [0.4, 0.6, 0] },
], [
  { kind: "mug", x: 0.84, y: 0.68, size: 0.13, turn: [0.26, -0.55, 0.08] },
]);

/** Nothing moves behind a payment or a design in progress. */
const NONE = page("none", [], []);

export function sceneFor(path: string): Scene {
  if (path === "/") return HOME;
  if (/^\/(admin|checkout|design-studio)/.test(path)) return NONE;
  if (/^\/(hampers|referral|sale|birthday-gift|custom-gift|corporate-gift)/.test(path)) return GIFT;
  if (/^\/(products|shop)\/?$/.test(path)) return LIST;
  if (/^\/(product\/|wishlist|size-guide|custom-|reunion|bulk)/.test(path)) return SHOP;
  return DESK;
}

export interface Print { text: string; color: string; ink: string; kind: "hoodie" | "tshirt" }
/** What the front garment on the homepage wears, one after the other. */
export const LEAD_PRINTS: Print[] = [
  { kind: "hoodie", color: "navy", text: "Batch 2027", ink: "#ffb703" },
  { kind: "tshirt", color: "white", text: "Ma's Kitchen", ink: "#c2410c" },
  { kind: "hoodie", color: "burgundy", text: "বন্ধু চিরকাল", ink: "#ffe3c2" },
  { kind: "tshirt", color: "black", text: "Rahim 10", ink: "#ff8a3c" },
];

/** Splits a print into short lines, the way the 2D preview does. */
export function printLines(text: string): string[] {
  const words = text.trim() || "Your text";
  if (words.length <= 9 || !words.includes(" ")) return [words];
  return words.split(/\s+/).reduce<string[]>((all, word) => {
    const last = all[all.length - 1];
    if (last && (last + word).length < 9) all[all.length - 1] = `${last} ${word}`; else all.push(word);
    return all;
  }, []);
}
