import { cutoutUrl, depthUrl } from "@/data/cutouts";

/**
 * Draws real product photos as solid objects. Every photo has a depth picture
 * (how far each part stands out); a fine net is pushed out by that depth, so
 * the photo turns, catches the light and mirrors in the floor. No library.
 */
export interface Pose {
  /** Pixels from the middle of the stage, and towards the viewer. */
  x: number; z: number;
  /** Degrees. */
  turn: number; tilt?: number;
  /** 0 is in full light, 1 is at the dark back of the stage. */
  shade: number;
  /** Width of the photo in pixels. */
  size: number;
  /** Pixels above the floor. */
  lift?: number;
}
export interface View { width: number; height: number; centre: number; floor: number; eye: number; distance: number }

const NET = 52;
/** How deep a product is, as a part of its width, and how much it shines. */
function body(name: string): [number, number] {
  if (/mug/.test(name)) return [0.3, 0.4];
  if (/bottle/.test(name)) return [0.15, 0.5];
  if (/beauty/.test(name)) return [0.2, 0.3];
  if (/cap/.test(name)) return [0.3, 0.04];
  if (/gift/.test(name)) return [0.2, 0.08];
  if (/hoodie/.test(name)) return [0.17, 0.03];
  return [0.13, 0.03];
}
/** How big a product stands next to a hoodie. */
export function standing(name: string): number {
  if (/mug/.test(name)) return 0.66;
  if (/cap/.test(name)) return 0.72;
  if (/bottle/.test(name)) return 0.84;
  if (/beauty/.test(name)) return 0.84;
  return 1;
}

const VERTEX = `#version 300 es
precision highp float;
in vec2 spot;
uniform sampler2D depthMap;
uniform vec3 place; uniform vec2 turn; uniform vec2 shape; uniform vec4 view; uniform vec2 screen; uniform float mirror;
out vec2 uv; out float high; out mat3 spin;
void main() {
  uv = spot;
  float d = textureLod(depthMap, spot, 0.0).r;
  vec3 p = vec3((spot.x - 0.5) * shape.x, (0.5 - spot.y) * shape.x, (d - 0.45) * shape.x * shape.y);
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y);
  spin = mat3(cy, 0.0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx);
  p = spin * p;
  high = (p.y + shape.x * 0.5 + place.y) / shape.x;
  p += vec3(place.x, place.y + shape.x * 0.5, place.z);
  p.y *= mirror;
  float w = view.w - p.z;
  gl_Position = vec4((p.x * view.w + view.x * w) / (screen.x * 0.5), ((p.y - view.z) * view.w + (view.z + view.y) * w) / (screen.y * 0.5), -p.z / 4000.0 * w, w);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; in float high; in mat3 spin;
uniform sampler2D photo; uniform sampler2D depthMap;
uniform vec2 shape; uniform float shade; uniform float gloss; uniform float mirror; uniform vec3 night;
out vec4 ink;
void main() {
  vec4 c = mirror < 0.0 ? texture(photo, uv, 2.2) : texture(photo, uv);
  if (c.a < 0.012) discard;
  float e = 0.016;
  float dx = textureLod(depthMap, uv + vec2(e, 0.0), 0.0).r - textureLod(depthMap, uv - vec2(e, 0.0), 0.0).r;
  float dy = textureLod(depthMap, uv + vec2(0.0, e), 0.0).r - textureLod(depthMap, uv - vec2(0.0, e), 0.0).r;
  vec3 n0 = normalize(vec3(-dx * shape.y / (2.0 * e), dy * shape.y / (2.0 * e), 1.0));
  vec3 n = spin * n0;
  vec3 key = normalize(vec3(-0.45, 0.55, 0.8));
  float light = clamp(1.0 + 0.62 * (dot(n, key) - dot(n0, key)) + 0.16 * (dot(n, key) - 0.72), 0.5, 1.34);
  float shine = pow(max(dot(reflect(-key, n), vec3(0.0, 0.0, 1.0)), 0.0), 26.0) * gloss;
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.6) * 0.34 * max(n.x, 0.0);
  vec3 col = c.rgb * light + (shine + rim * vec3(1.0, 0.62, 0.3)) * c.a;
  col = mix(col, night * c.a, shade);
  float a = c.a;
  if (mirror < 0.0) { float fade = clamp(1.0 - high * 1.7, 0.0, 1.0) * 0.36 * (1.0 - shade * 0.6); col *= fade; a *= fade; }
  ink = vec4(col, a);
}`;
const SHADOW_VERTEX = `#version 300 es
precision highp float;
in vec2 spot;
uniform vec3 place; uniform vec2 shape; uniform vec4 view; uniform vec2 screen;
out vec2 at;
void main() {
  at = spot * 2.0 - 1.0;
  vec3 p = vec3(place.x + at.x * shape.x, 0.0, place.z + at.y * shape.y);
  float w = view.w - p.z;
  gl_Position = vec4((p.x * view.w + view.x * w) / (screen.x * 0.5), ((p.y - view.z) * view.w + (view.z + view.y) * w) / (screen.y * 0.5), 0.0, w);
}`;
const SHADOW_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; uniform vec4 tone; out vec4 ink;
void main() { float a = smoothstep(1.0, 0.0, length(at)); ink = vec4(tone.rgb, 1.0) * a * a * tone.a; }`;

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const made = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(made, shader);
  }
  gl.bindAttribLocation(made, 0, "spot");
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made) || "3D program failed");
  const names = new Map<string, WebGLUniformLocation | null>();
  return { made, at: (name: string) => { if (!names.has(name)) names.set(name, gl.getUniformLocation(made, name)); return names.get(name)!; } };
}

async function picture(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

interface Options {
  /** "mirror" is a polished dark floor, "soft" a light table with soft shadows. */
  floor: "mirror" | "soft";
  night?: [number, number, number];
  /** Called when a photo is ready, and when the browser takes the canvas away. */
  onChange?: () => void;
  onLost?: () => void;
}

export function createDepthStage(canvas: HTMLCanvasElement, names: readonly string[], { floor, night = [0.11, 0.045, 0.02], onChange, onLost }: Options) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) throw new Error("No WebGL2");
  const solid = program(gl, VERTEX, FRAGMENT), blob = program(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const points = new Float32Array((NET + 1) ** 2 * 2), order = new Uint16Array(NET * NET * 6);
  for (let y = 0, p = 0; y <= NET; y++) for (let x = 0; x <= NET; x++) { points[p++] = x / NET; points[p++] = y / NET; }
  for (let y = 0, i = 0; y < NET; y++) for (let x = 0; x < NET; x++) { const a = y * (NET + 1) + x, b = a + NET + 1; order.set([a, b, a + 1, a + 1, b, b + 1], i); i += 6; }
  const net = gl.createVertexArray(); gl.bindVertexArray(net);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  const sheet = gl.createVertexArray(); gl.bindVertexArray(sheet);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let gone = false;
  const load = (image: HTMLImageElement, old: WebGLTexture | null, colour: boolean) => {
    const texture = old ?? gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, colour);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (colour) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, colour ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  };
  const goods = names.map((name) => ({ name, body: body(name), photo: null as WebGLTexture | null, depth: null as WebGLTexture | null }));
  // Small photos first, so the stage fills at once; the sharp ones follow.
  const first = goods.map(async (item) => {
    const [photo, depth] = await Promise.all([picture(cutoutUrl(item.name, "small")), picture(depthUrl(item.name))]);
    if (gone) return;
    item.photo = load(photo, item.photo, true); item.depth = load(depth, null, false);
    onChange?.();
  });
  void Promise.allSettled(first).then(async () => {
    for (const item of goods) {
      if (gone || !item.photo) continue;
      const photo = await picture(cutoutUrl(item.name)).catch(() => null);
      if (gone) return;
      if (photo) { load(photo, item.photo, true); onChange?.(); }
    }
  });

  const lost = (event: Event) => { event.preventDefault(); gone = true; onLost?.(); };
  canvas.addEventListener("webglcontextlost", lost);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthFunc(gl.LEQUAL);

  return {
    ready: () => goods.some((item) => item.photo),
    draw(poses: readonly Pose[], view: View) {
      if (gone) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1), w = Math.round(view.width * ratio), h = Math.round(view.height * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const rows = poses.map((pose, index) => ({ pose, item: goods[index] })).filter((row) => row.item?.photo && row.item.depth).sort((a, b) => a.pose.z - b.pose.z);
      const common = (at: (name: string) => WebGLUniformLocation) => {
        // view: middle of the stage, floor line, height of the eye, distance of the eye
        gl.uniform4f(at("view"), view.centre - view.width / 2, view.height / 2 - view.floor, view.eye, view.distance);
        gl.uniform2f(at("screen"), view.width, view.height);
      };
      const product = (row: typeof rows[number], mirror: number) => {
        const { pose, item } = row;
        gl.useProgram(solid.made); gl.bindVertexArray(net); common(solid.at);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, item.photo); gl.uniform1i(solid.at("photo"), 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, item.depth); gl.uniform1i(solid.at("depthMap"), 1);
        gl.uniform3f(solid.at("place"), pose.x, pose.lift ?? 0, pose.z);
        gl.uniform2f(solid.at("turn"), (pose.turn * Math.PI) / 180, ((pose.tilt ?? 0) * Math.PI) / 180);
        gl.uniform2f(solid.at("shape"), pose.size, item.body[0]);
        gl.uniform1f(solid.at("gloss"), item.body[1]); gl.uniform1f(solid.at("shade"), pose.shade * 0.82); gl.uniform1f(solid.at("mirror"), mirror);
        gl.uniform3f(solid.at("night"), night[0], night[1], night[2]);
        gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.DEPTH_TEST);
      };
      if (floor === "mirror") for (const row of rows) product(row, -1);
      gl.useProgram(blob.made); gl.bindVertexArray(sheet); common(blob.at);
      for (const { pose, item } of rows) {
        const wide = pose.size * (/bottle/.test(item.name) ? 0.24 : 0.46);
        gl.uniform3f(blob.at("place"), pose.x, 0, pose.z);
        gl.uniform2f(blob.at("shape"), wide * 1.15, wide * 0.42);
        gl.uniform4f(blob.at("tone"), ...(floor === "mirror" ? [0.02, 0.008, 0.002, 0.75] : [0.22, 0.09, 0.02, 0.42]) as [number, number, number, number]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      for (const row of rows) product(row, 1);
    },
    dispose() {
      gone = true;
      canvas.removeEventListener("webglcontextlost", lost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
export type DepthStage = ReturnType<typeof createDepthStage>;
