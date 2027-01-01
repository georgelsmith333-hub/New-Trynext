import {
  AmbientLight, DirectionalLight, Group, LinearToneMapping, Mesh, PCFShadowMap, PMREMGenerator, PerspectiveCamera,
  PlaneGeometry, Scene as ThreeScene, ShadowMaterial, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Garment, Mug, balloon, disposeTree, giftBox } from "./objects";
import { LEAD_PRINTS, type Placement, type PropKind, type Scene } from "./scenes";

const FOV = 28, DISTANCE = 15;
/** Height of the window in world units at depth 0. */
const VIEW = 2 * DISTANCE * Math.tan((FOV * Math.PI) / 360);

export function makeRenderer(canvas: HTMLCanvasElement, shadows: boolean): WebGLRenderer {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  // Linear keeps ink colours true; filmic curves wash them out.
  renderer.toneMapping = LinearToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFShadowMap;
  return renderer;
}

export function studioLights(scene: ThreeScene, renderer: WebGLRenderer, shadowSize: number) {
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  const key = new DirectionalLight("#fff3e4", 1.95);
  key.position.set(-5, 6.5, 9);
  if (shadowSize) {
    key.castShadow = true;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(key.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 1, far: 28 });
    key.shadow.radius = 7;
    key.shadow.bias = -0.0006;
  }
  const rim = new DirectionalLight("#ffd0a6", 0.7);
  rim.position.set(6, 3, -4);
  scene.add(key, key.target, rim, new AmbientLight("#fff6ee", 0.22));
  return () => environment.dispose();
}

interface Prop { group: Group; ready: boolean; seen: number; phase: number }

export interface World {
  show(scene: Scene): void;
  setPaused(paused: boolean): void;
  /** Turns the front garment; `dx` is in pixels. */
  spin(dx: number): void;
  dispose(): void;
}

/**
 * One canvas that stays behind every page. On the homepage it animates while
 * visible; on other pages it draws only when something changes (scroll,
 * pointer, new page), so it costs nothing while a customer reads.
 */
export function createWorld(canvas: HTMLCanvasElement, options: { still: boolean; light: boolean }): World {
  const { still } = options;
  const renderer = makeRenderer(canvas, !options.light);
  const scene = new ThreeScene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DISTANCE;
  const wallShadow = new ShadowMaterial({ color: "#5b1c00", opacity: 0.26 });
  const dropLights = studioLights(scene, renderer, options.light ? 0 : 1024);
  if (!options.light) {
    const wall = new Mesh(new PlaneGeometry(60, 40), wallShadow);
    wall.position.z = -3;
    wall.receiveShadow = true;
    scene.add(wall);
  }

  const props = new Map<PropKind, Prop>();
  const lead = new Garment();
  let look = 0;
  const make = (kind: PropKind): Prop => {
    let prop = props.get(kind);
    if (prop) return prop;
    let group: Group;
    prop = { group: null as unknown as Group, ready: true, seen: 0, phase: props.size * 1.7 };
    if (kind === "lead") {
      group = lead;
      prop.ready = false;
      void lead.wear(LEAD_PRINTS[0]).then(() => { prop!.ready = true; wake(); }, () => undefined);
    } else if (kind === "tee") {
      const tee = new Garment();
      group = tee;
      prop.ready = false;
      void tee.wear({ kind: "tshirt", color: "white", text: "Dhaka 88", ink: "#e2540a" }).then(() => { prop!.ready = true; wake(); }, () => undefined);
    } else if (kind === "mug") {
      const mug = new Mug();
      void mug.write("Good Morning", "#e2540a").then(() => wake());
      group = mug;
    } else if (kind === "box") group = giftBox();
    else group = balloon(kind === "balloonA" ? "#ff9f6b" : kind === "balloonB" ? "#f7c9b0" : "#fbe3d2");
    prop.group = group;
    group.visible = false;
    scene.add(group);
    props.set(kind, prop);
    return prop;
  };

  let current: Scene = { id: "none", wide: [], narrow: [] };
  let paused = false, frame = 0, last = 0, clock = 0, width = 1, height = 1, disposed = false;
  let pointerX = 0, pointerY = 0, lookX = 0, lookY = 0, scroll = window.scrollY, smoothScroll = scroll;
  let turn = 0, turnSpeed = 0, nextLook = 4.6, changing = false;
  let slow = 0, ratio = Math.min(window.devicePixelRatio || 1, options.light ? 1 : 1.75);

  const placements = () => (width / height > 0.9 ? current.wide : current.narrow);
  const mod = (value: number) => ((value + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

  const resize = () => {
    width = window.innerWidth;
    // On phones the address bar changes innerHeight while scrolling; the canvas itself is 100lvh tall.
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wake();
  };

  const place = (spot: Placement, prop: Prop, delta: number): boolean => {
    const z = spot.z ?? 0;
    const reach = (DISTANCE - z) / DISTANCE;
    const half = (VIEW / 2) * reach;
    const scrolled = (smoothScroll / height) * VIEW * (1 + z * 0.09);
    const { group } = prop;
    const float = still || !current.home ? 0 : Math.sin(clock * 0.9 + prop.phase);
    group.position.set(
      spot.x * half * camera.aspect + lookX * z * 0.16,
      spot.y * half + scrolled + float * 0.07 - lookY * z * 0.1,
      z,
    );
    const [rx, ry, rz] = spot.turn ?? [0, 0, 0];
    const extra = spot.kind === "lead" ? turn : 0;
    group.rotation.set(rx + lookY * 0.16 + float * 0.02, ry + lookX * 0.32 + extra + smoothScroll * 0.0009, rz + float * 0.015);
    prop.seen = still ? 1 : prop.seen + (1 - prop.seen) * Math.min(1, delta * 4.2);
    if (1 - prop.seen < 0.002) prop.seen = 1;
    group.scale.setScalar(Math.max(0.001, spot.size * VIEW * (0.35 + 0.65 * prop.seen) * Math.min(1, prop.seen * 3)));
    group.position.y -= (1 - prop.seen) * 2.4;
    group.visible = Math.abs(group.position.y) - spot.size * VIEW < VIEW * 0.6;
    return group.visible;
  };

  const swapLook = () => {
    changing = true;
    turnSpeed = 9;
    const next = LEAD_PRINTS[(look + 1) % LEAD_PRINTS.length];
    // The new look goes on while the garment shows its back.
    const from = turn;
    const wait = () => {
      if (disposed) return;
      if (turn - from > Math.PI * 0.5 || still) {
        void lead.wear(next).then(() => { look += 1; changing = false; wake(); }, () => { changing = false; });
      } else requestAnimationFrame(wait);
    };
    wait();
  };

  const draw = (now: number) => {
    frame = 0;
    if (disposed) return;
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    const raw = last ? now - last : 16;
    last = now;
    const ease = still ? 1 : Math.min(1, delta * 5);
    lookX += (pointerX - lookX) * ease;
    lookY += (pointerY - lookY) * ease;
    smoothScroll += (scroll - smoothScroll) * (still ? 1 : Math.min(1, delta * 16));

    let moving = Math.abs(pointerX - lookX) + Math.abs(pointerY - lookY) > 0.004 || Math.abs(scroll - smoothScroll) > 0.4;
    const spots = placements();
    const wanted = new Set(spots.map((spot) => spot.kind));
    let visible = 0;
    if (current.home && !paused && !still) clock += delta;
    if (turnSpeed !== 0) {
      turn += turnSpeed * delta;
      turnSpeed *= Math.pow(0.2, delta);
      // Settle facing the customer again.
      const rest = mod(turn);
      if (Math.abs(turnSpeed) < 3.2) { turnSpeed += -rest * delta * 14; turnSpeed *= Math.pow(0.03, delta); }
      if (Math.abs(turnSpeed) < 0.02 && Math.abs(rest) < 0.01) { turnSpeed = 0; turn = 0; }
      moving = true;
    }
    for (const spot of spots) {
      const prop = make(spot.kind);
      if (!prop.ready) continue;
      if (place(spot, prop, delta)) visible += 1;
      if (prop.seen < 1) moving = true;
    }
    for (const [kind, prop] of props) if (!wanted.has(kind)) { prop.group.visible = false; prop.seen = 0; }

    const live = Boolean(current.home) && !paused && !still && visible > 0;
    if (live && clock > nextLook && !changing && lead.visible && Math.abs(turnSpeed) < 0.1) { nextLook = clock + 5.2; swapLook(); }
    renderer.render(scene, camera);

    // A slow graphics chip gets fewer pixels, then no shadows.
    if (raw < 200 && (live || moving)) {
      slow = raw > 26 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40) {
        slow = 0;
        if (ratio > 1) { ratio = 1; resize(); }
        else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; scene.traverse((item) => { if (item instanceof Mesh) item.material.needsUpdate = true; }); }
      }
    }
    if ((live || (moving && visible > 0) || prepared()) && !document.hidden) wake(); else last = 0;
  };
  const prepared = () => placements().some((spot) => props.get(spot.kind)?.ready && props.get(spot.kind)!.seen < 1 && !still);
  function wake() { if (!frame && !disposed) frame = requestAnimationFrame(draw); }

  const onScroll = () => { scroll = window.scrollY; if (scroll < height * 1.6 || Math.abs(smoothScroll - scroll) < height * 3) wake(); };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || still) return;
    pointerX = (event.clientX / width) * 2 - 1;
    pointerY = (event.clientY / height) * 2 - 1;
    if (window.scrollY < height * 1.3) wake();
  };
  const onLost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; };
  const onBack = () => { resize(); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", wake);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onBack);
  resize();

  return {
    show(next) {
      if (next.id === current.id) return;
      current = next;
      // Behind text there is no shadow: it would look like a stain.
      wallShadow.opacity = next.home ? 0.26 : 0;
      scroll = window.scrollY; smoothScroll = scroll;
      for (const prop of props.values()) prop.seen = 0;
      wake();
    },
    setPaused(value) { paused = value; wake(); },
    spin(dx) { if (still) { turn += dx * 0.01; } else turnSpeed = Math.max(-14, Math.min(14, turnSpeed + dx * 0.12)); nextLook = clock + 5.2; wake(); },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onBack);
      for (const prop of props.values()) disposeTree(prop.group);
      dropLights();
      renderer.dispose();
    },
  };
}
