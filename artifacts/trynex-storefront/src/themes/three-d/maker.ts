import { AmbientLight, Mesh, PerspectiveCamera, PlaneGeometry, Scene as ThreeScene, ShadowMaterial } from "three";
import { Garment, Mug, disposeTree, type GarmentKind, type PrintFont } from "./objects";
import { makeRenderer, studioLights } from "./world";

export interface MakerLook { product: GarmentKind | "mug"; color: string; text: string; ink: string; font: PrintFont }
export interface Maker { set(look: MakerLook): Promise<void>; turnBy(dx: number): void; release(): void; dispose(): void }

/** The product in the "type a name" section: draws only while it moves. */
export function createMaker(canvas: HTMLCanvasElement, still: boolean): Maker {
  const renderer = makeRenderer(canvas, true);
  const scene = new ThreeScene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 20);
  camera.position.z = 2.75;
  const dropLights = studioLights(scene, renderer, 1024);
  const wall = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ color: "#4a1500", opacity: 0.3 }));
  wall.position.z = -0.55; wall.receiveShadow = true;
  scene.add(wall, new AmbientLight("#ffffff", 0.1));
  const garment = new Garment(), mug = new Mug();
  mug.position.set(-0.07, 0, 0); mug.scale.setScalar(0.86);
  garment.visible = mug.visible = false;
  scene.add(garment, mug);

  let frame = 0, last = 0, angle = still ? 0 : -0.9, speed = 0, held = false, disposed = false, product = "";
  const wake = () => { if (!frame && !disposed) frame = requestAnimationFrame(draw); };
  function draw(now: number) {
    frame = 0;
    if (disposed) return;
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const rest = -0.22;
    const off = Math.atan2(Math.sin(angle - rest), Math.cos(angle - rest));
    if (!held) {
      if (still) { angle = rest; speed = 0; } else { speed += -off * delta * 16; speed *= Math.pow(0.02, delta); angle += speed * delta * 3; }
    }
    for (const item of [garment, mug]) item.rotation.set(item === mug ? 0.16 : 0.03, angle, 0);
    renderer.render(scene, camera);
    if (!held && !still && (Math.abs(off) > 0.003 || Math.abs(speed) > 0.003)) wake(); else last = 0;
  }
  const resize = () => {
    const size = Math.max(1, canvas.clientWidth);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, Math.max(1, canvas.clientHeight), false);
    camera.aspect = size / Math.max(1, canvas.clientHeight);
    camera.updateProjectionMatrix();
    wake();
  };
  const watch = new ResizeObserver(resize);
  watch.observe(canvas);

  return {
    async set(look) {
      const done = look.product === "mug"
        ? await mug.write(look.text, look.ink, look.font)
        : await garment.wear({ kind: look.product, color: look.color, text: look.text, ink: look.ink, font: look.font });
      if (!done || disposed) return;
      garment.visible = look.product !== "mug"; mug.visible = !garment.visible;
      const key = `${look.product}-${look.color}`;
      if (product && product !== key && !still) { angle -= 1.5; }
      product = key;
      wake();
    },
    turnBy(dx) { held = true; angle += dx * 0.012; wake(); },
    release() { held = false; speed = 0; wake(); },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      disposeTree(garment); disposeTree(mug);
      dropLights();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
