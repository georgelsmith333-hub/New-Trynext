import type { PointerEvent as ReactPointerEvent } from "react";
import { toLocalPoint, toTilt } from "@/components/home/heroMotion";

// Pointer light and depth for one opted-in element. Values are written as CSS
// variables on that element only, so nothing re-renders and nothing outside it
// changes. index.css uses them only for a fine mouse with motion allowed;
// touch never tracks a finger.

export function trackSurface(event: ReactPointerEvent<HTMLElement>): void {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const local = toLocalPoint(rect, event.clientX, event.clientY);
  const tilt = toTilt(rect, event.clientX, event.clientY);
  el.style.setProperty("--mx", `${local.x.toFixed(1)}px`);
  el.style.setProperty("--my", `${local.y.toFixed(1)}px`);
  el.style.setProperty("--tx", tilt.x.toFixed(3));
  el.style.setProperty("--ty", tilt.y.toFixed(3));
}

export function resetSurface(event: ReactPointerEvent<HTMLElement>): void {
  const el = event.currentTarget;
  el.style.setProperty("--tx", "0");
  el.style.setProperty("--ty", "0");
}
