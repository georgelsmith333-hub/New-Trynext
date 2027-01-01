import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Group, LatheGeometry,
  Mesh, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace, SphereGeometry, Texture, TorusGeometry, TubeGeometry, Vector2, Vector3, ConeGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { printLines } from "./scenes";

export interface PrintFont { family: string; weight: number; spacing?: string }
const BOLD: PrintFont = { family: "Outfit, 'Hind Siliguri', sans-serif", weight: 900, spacing: "-0.03em" };
const TEXTURE = 1024;
/** Where a print sits on each garment photo, as shares of the photo. */
const PRINT_AREA = { tshirt: { y: 0.44, width: 0.38, size: 0.15 }, hoodie: { y: 0.5, width: 0.32, size: 0.125 } } as const;
export type GarmentKind = keyof typeof PRINT_AREA;

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string): Promise<HTMLImageElement> {
  let image = images.get(src);
  if (!image) {
    image = new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => { images.delete(src); reject(new Error(`Could not load ${src}`)); };
      el.src = src;
    });
    images.set(src, image);
  }
  return image;
}

function canvas(size: number, height = size): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const el = document.createElement("canvas");
  el.width = size; el.height = height;
  return [el, el.getContext("2d", { willReadFrequently: true })!];
}

function drawPrint(ctx: CanvasRenderingContext2D, text: string, ink: string, box: { x: number; y: number; width: number; size: number }, font: PrintFont) {
  const lines = printLines(text);
  let size = box.size * (lines.length > 3 ? 0.7 : 1);
  const set = () => {
    ctx.font = `${font.weight} ${size}px ${font.family}`;
    if ("letterSpacing" in ctx) (ctx as { letterSpacing: string }).letterSpacing = font.spacing === undefined ? "0px" : `${parseFloat(font.spacing) * size}px`;
  };
  set();
  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
  if (widest > box.width) { size *= box.width / widest; set(); }
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, index) => ctx.fillText(line, box.x, box.y + (index - (lines.length - 1) / 2) * size * 1.06));
}

function textureFrom(el: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(el);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Averages along rows, then columns. */
function soften(source: Float32Array, size: number, radius: number): Float32Array {
  let from = source;
  for (const across of [true, false]) {
    const to = new Float32Array(from.length);
    for (let a = 0; a < size; a++) for (let b = 0; b < size; b++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const c = Math.min(size - 1, Math.max(0, b + k));
        sum += from[across ? a * size + c : c * size + a];
      }
      to[across ? a * size + b : b * size + a] = sum / (radius * 2 + 1);
    }
    from = to;
  }
  return from;
}

/**
 * Height map from the photo's outline. It is exactly zero at the outline, so
 * the front and back meet there and the garment is closed from every side.
 */
function heights(image: HTMLImageElement, grid: number): { h: Float32Array; inside: Uint8Array } {
  const size = grid * 2 + 1, round = 25; // Two samples per grid cell: no rounding, no ripples.
  const [, ctx] = canvas(size);
  ctx.drawImage(image, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const mask = new Uint8Array(size * size);
  const distance = new Float32Array(size * size);
  for (let i = 0; i < mask.length; i++) { mask[i] = data[i * 4 + 3] > 120 ? 1 : 0; distance[i] = mask[i] ? 1e6 : 0; }
  // Two sweeps give the distance to the outline.
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= size || y >= size ? 0 : distance[y * size + x]);
  const relax = (x: number, y: number, dir: 1 | -1) => {
    const i = y * size + x;
    distance[i] = Math.min(distance[i], at(x - dir, y) + 1, at(x, y - dir) + 1, at(x - dir, y - dir) + 1.41, at(x + dir, y - dir) + 1.41);
  };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) relax(x, y, 1);
  for (let y = size - 1; y >= 0; y--) for (let x = size - 1; x >= 0; x--) relax(x, y, -1);
  const dome = distance.map((d) => { const t = 1 - Math.min(1, d / round); return Math.sqrt(1 - t * t); });
  const smooth = soften(soften(dome, size, 4), size, 4);
  const h = new Float32Array((grid + 1) ** 2);
  const inside = new Uint8Array(h.length);
  for (let row = 0; row <= grid; row++) for (let col = 0; col <= grid; col++) {
    const x = Math.min(size - 1, Math.round((col / grid) * (size - 1)));
    const y = Math.min(size - 1, Math.round((row / grid) * (size - 1)));
    const i = row * (grid + 1) + col;
    h[i] = smooth[y * size + x] * Math.min(1, Math.max(0, distance[y * size + x] - 2.5) / 8);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (mask[Math.min(size - 1, Math.max(0, y + dy)) * size + Math.min(size - 1, Math.max(0, x + dx))]) inside[i] = 1;
    }
  }
  return { h, inside };
}

function garmentGeometry(map: { h: Float32Array; inside: Uint8Array }, grid: number, side: 1 | -1): BufferGeometry {
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  for (let row = 0; row <= grid; row++) for (let col = 0; col <= grid; col++) {
    const u = col / grid, v = 1 - row / grid;
    const height = map.h[row * (grid + 1) + col];
    // Loose folds that run down the cloth, stronger towards the hem.
    const fold = Math.sin(u * 21 + v * 3) * 0.006 * height * (1.2 - v);
    position.push(u - 0.5, v - 0.5, side * height * 0.1 + fold);
    uv.push(u, v);
  }
  for (let row = 0; row < grid; row++) for (let col = 0; col < grid; col++) {
    const a = row * (grid + 1) + col, b = a + 1, c = a + grid + 1, d = c + 1;
    if (!map.inside[a] && !map.inside[b] && !map.inside[c] && !map.inside[d]) continue;
    if (side === 1) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export interface GarmentLook { kind: GarmentKind; color: string; text?: string; ink?: string; font?: PrintFont }

/** A real garment photo with volume, a front print and a plain back. */
export class Garment extends Group {
  private front = new Mesh<BufferGeometry, MeshStandardMaterial>();
  private back = new Mesh<BufferGeometry, MeshStandardMaterial>();
  private turn = 0;
  constructor() {
    super();
    for (const mesh of [this.front, this.back]) {
      mesh.material = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.92, alphaTest: 0.3, alphaToCoverage: true, envMapIntensity: 0.25 });
      mesh.castShadow = true;
      mesh.visible = false;
      this.add(mesh);
    }
  }
  /** Resolves true once this look is on, false if a later one replaced it. */
  async wear(look: GarmentLook): Promise<boolean> {
    const ticket = ++this.turn;
    const font = look.font ?? BOLD;
    const [photo] = await Promise.all([
      loadImage(`/images/maker/${look.kind}-${look.color}.webp`),
      document.fonts?.load(`${font.weight} 80px ${font.family}`, look.text || "A").catch(() => undefined),
    ]);
    if (ticket !== this.turn) return false;
    const [plain, plainCtx] = canvas(TEXTURE);
    plainCtx.drawImage(photo, 0, 0, TEXTURE, TEXTURE);
    // Rounds off the stair steps of the cut-out (older Safari skips the blur).
    plainCtx.globalCompositeOperation = "destination-in";
    plainCtx.filter = "blur(3px)";
    plainCtx.drawImage(photo, 0, 0, TEXTURE, TEXTURE);
    const [printed, ctx] = canvas(TEXTURE);
    ctx.drawImage(plain, 0, 0);
    if (look.text) {
      const area = PRINT_AREA[look.kind];
      drawPrint(ctx, look.text, look.ink ?? "#ffffff", { x: TEXTURE / 2, y: area.y * TEXTURE, width: area.width * TEXTURE, size: area.size * TEXTURE }, font);
    }
    const map = heights(photo, 100);
    this.dress(this.front, garmentGeometry(map, 100, 1), textureFrom(printed));
    this.dress(this.back, garmentGeometry(map, 100, -1), textureFrom(plain));
    return true;
  }
  private dress(mesh: Mesh<BufferGeometry, MeshStandardMaterial>, geometry: BufferGeometry, map: Texture) {
    mesh.geometry.dispose();
    mesh.material.map?.dispose();
    mesh.geometry = geometry;
    mesh.material.map = map;
    mesh.material.bumpMap = map;
    mesh.material.bumpScale = 0.8;
    mesh.material.needsUpdate = true;
    mesh.visible = true;
  }
}

/** An 11 oz mug, about one unit tall, with a print that wraps around it. */
export class Mug extends Group {
  private print: Mesh<CylinderGeometry, MeshPhysicalMaterial>;
  private ticket = 0;
  constructor() {
    super();
    const glaze = new MeshPhysicalMaterial({ color: "#fbf7f1", roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.75 });
    const r = 0.42, h = 0.5;
    const profile = [[0, -h], [r - 0.06, -h], [r - 0.015, -h + 0.02], [r, -h + 0.07], [r, h - 0.03], [r - 0.002, h - 0.016], [r - 0.009, h - 0.006], [r - 0.022, h], [r - 0.035, h - 0.006], [r - 0.042, h - 0.016], [r - 0.045, h - 0.03], [r - 0.045, -h + 0.08], [r - 0.09, -h + 0.05], [0, -h + 0.05]];
    const cup = new Mesh(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 72), glaze);
    const curve = new CatmullRomCurve3([[r - 0.02, 0.3], [r + 0.17, 0.31], [r + 0.27, 0.16], [r + 0.26, -0.08], [r + 0.14, -0.26], [r - 0.02, -0.31]].map(([x, y]) => new Vector3(x, y, 0)));
    const handle = new Mesh(new TubeGeometry(curve, 48, 0.048, 16), glaze);
    const span = 2.5;
    this.print = new Mesh(
      new CylinderGeometry(r + 0.004, r + 0.004, 0.8, 64, 1, true, -span / 2, span),
      new MeshPhysicalMaterial({ transparent: true, alphaTest: 0.02, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.6, depthWrite: false }),
    );
    this.print.visible = false;
    for (const mesh of [cup, handle]) { mesh.castShadow = true; mesh.receiveShadow = false; }
    this.add(cup, handle, this.print);
  }
  async write(text: string, ink: string, font: PrintFont = BOLD): Promise<boolean> {
    const ticket = ++this.ticket;
    await document.fonts?.load(`${font.weight} 80px ${font.family}`, text || "A").catch(() => undefined);
    if (ticket !== this.ticket) return false;
    // The print area is 2.5 * 0.42 = 1.05 wide and 0.8 tall.
    const [el, ctx] = canvas(1024, 780);
    drawPrint(ctx, text, ink, { x: 512, y: 390, width: 640, size: 190 }, font);
    this.print.material.map?.dispose();
    this.print.material.map = textureFrom(el);
    this.print.material.needsUpdate = true;
    this.print.visible = true;
    return true;
  }
}

/** A gift box with a lid, ribbon and bow, about one unit wide. */
export function giftBox(): Group {
  const group = new Group();
  const paper = new MeshStandardMaterial({ color: "#fff1e2", roughness: 0.7, envMapIntensity: 0.5 });
  const satin = new MeshPhysicalMaterial({ color: "#e2540a", roughness: 0.35, sheen: 1, sheenColor: new Color("#ffb27a"), sheenRoughness: 0.4, envMapIntensity: 0.7 });
  const add = (mesh: Mesh, x: number, y: number, z: number) => { mesh.position.set(x, y, z); mesh.castShadow = true; group.add(mesh); return mesh; };
  add(new Mesh(new RoundedBoxGeometry(0.92, 0.6, 0.92, 4, 0.03), paper), 0, -0.2, 0);
  add(new Mesh(new RoundedBoxGeometry(1, 0.2, 1, 4, 0.035), paper), 0, 0.15, 0);
  add(new Mesh(new RoundedBoxGeometry(0.15, 0.62, 0.935, 2, 0.01), satin), 0, -0.2, 0);
  add(new Mesh(new RoundedBoxGeometry(0.935, 0.62, 0.15, 2, 0.01), satin), 0, -0.2, 0);
  add(new Mesh(new RoundedBoxGeometry(0.15, 0.215, 1.015, 2, 0.01), satin), 0, 0.15, 0);
  add(new Mesh(new RoundedBoxGeometry(1.015, 0.215, 0.15, 2, 0.01), satin), 0, 0.15, 0);
  for (const side of [-1, 1]) {
    const loop = add(new Mesh(new TorusGeometry(0.15, 0.045, 14, 40), satin), side * 0.16, 0.37, 0);
    loop.scale.set(1.15, 0.8, 1.7);
    loop.rotation.set(0.1, 0, side * 0.42);
  }
  const knot = add(new Mesh(new SphereGeometry(0.075, 24, 18), satin), 0, 0.3, 0);
  knot.scale.set(1.15, 0.9, 1.3);
  return group;
}

export function balloon(color: string): Group {
  const group = new Group();
  const skin = new MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 });
  const points: Vector2[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI;
    const down = Math.max(0, -Math.cos(t));
    points.push(new Vector2(Math.sin(t) * 0.38 * (1 - 0.16 * down), Math.cos(t) * -0.46 * (1 + 0.12 * down) + 0.1));
  }
  // Points run from the top down once flipped; the narrow end is at the bottom.
  const body = new Mesh(new LatheGeometry(points.map((p) => new Vector2(p.x, 0.2 - p.y)).reverse(), 56), skin);
  skin.side = DoubleSide;
  const low = Math.min(...points.map((p) => 0.2 - p.y));
  const knot = new Mesh(new ConeGeometry(0.045, 0.07, 20), skin);
  knot.position.y = low - 0.025;
  const string = new Mesh(
    new TubeGeometry(new CatmullRomCurve3([[0, low - 0.05], [0.03, low - 0.25], [-0.03, low - 0.45], [0.02, low - 0.7]].map(([x, y]) => new Vector3(x, y, 0))), 24, 0.004, 5),
    new MeshStandardMaterial({ color: "#a8765a", roughness: 0.9 }),
  );
  body.castShadow = true;
  group.add(body, knot, string);
  return group;
}

export function disposeTree(root: Group) {
  root.traverse((item) => {
    if (!(item instanceof Mesh)) return;
    item.geometry.dispose();
    for (const material of Array.isArray(item.material) ? item.material : [item.material]) {
      (material as MeshStandardMaterial).map?.dispose();
      material.dispose();
    }
  });
}
