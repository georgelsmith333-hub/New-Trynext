// Pure helpers for the hero's motion. Kept free of React and the DOM so the
// decisions can be unit-tested deterministically.

export interface RotationState {
  reducedMotion: boolean;
  documentHidden: boolean;
  heroInView: boolean;
  phraseCount: number;
}

/** Rotation runs only when motion is allowed, the tab and hero are visible, and there is more than one phrase. */
export function shouldRotatePhrases(state: RotationState): boolean {
  if (state.phraseCount < 2) return false;
  if (state.reducedMotion) return false;
  if (state.documentHidden) return false;
  return state.heroInView;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Pointer position relative to the hero surface, never the viewport. */
export function toLocalPoint(rect: RectLike, clientX: number, clientY: number) {
  return { x: clientX - rect.left, y: clientY - rect.top };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Pointer position as -1..1 from the surface centre; (0, 0) for a degenerate rect. */
export function toTilt(rect: RectLike, clientX: number, clientY: number) {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  const local = toLocalPoint(rect, clientX, clientY);
  return {
    x: clamp((local.x / rect.width) * 2 - 1, -1, 1),
    y: clamp((local.y / rect.height) * 2 - 1, -1, 1),
  };
}
