let answer: boolean | undefined;
/** True when this browser can draw 3D. Data-saver visitors get the version without it. */
export function canDraw3D(): boolean {
  if (answer !== undefined) return answer;
  const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  try {
    const context = !saver && document.createElement("canvas").getContext("webgl2");
    answer = Boolean(context);
    if (context) context.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { answer = false; }
  return answer;
}
export const isLightDevice = () => ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3 || (navigator.hardwareConcurrency ?? 8) <= 3;
export const wantsStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
