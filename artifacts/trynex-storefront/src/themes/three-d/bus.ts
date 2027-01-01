import type { World } from "./world";
/** Lets the homepage hero talk to the canvas that sits behind every page. */
export const stage: { world: World | null; paused: boolean } = { world: null, paused: false };
export function pauseStage(paused: boolean) { stage.paused = paused; stage.world?.setPaused(paused); }
