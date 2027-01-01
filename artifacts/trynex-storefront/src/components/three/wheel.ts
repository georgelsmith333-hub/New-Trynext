/** Where a card stands. `d` is how many places it is from the front card. */
export interface Spot { x: number; z: number; turn: number; shade: number; visible: boolean }

/** Shortest way round a closed row: -count/2 … count/2. */
export function around(distance: number, count: number): number {
  const half = count / 2;
  return ((((distance + half) % count) + count) % count) - half;
}

/** Products on a round table, seen from the front. */
export function ringSpot(d: number, count: number, radius: number): Spot {
  const angle = (d / count) * Math.PI * 2;
  const depth = (1 - Math.cos(angle)) / 2;
  return { x: Math.sin(angle) * radius, z: -depth * radius * 1.7, turn: Math.sin(angle) * 24, shade: depth, visible: true };
}

/** One card in front, the others standing behind it on both sides. */
export function coverSpot(d: number, width: number): Spot {
  const near = Math.min(1, Math.abs(d)), far = Math.max(0, Math.abs(d) - 1), side = Math.sign(d);
  return { x: side * (near * width * 0.74 + far * width * 0.36), z: -near * width * 0.5 - far * width * 0.16, turn: -side * near * 52, shade: Math.min(1, near * 0.3 + far * 0.22), visible: Math.abs(d) < 3.6 };
}

/** Where a throw ends: the nearest card in the direction it was thrown. */
export function landOn(position: number, speed: number): number {
  const reach = Math.max(-2.4, Math.min(2.4, speed * 0.22));
  return Math.round(position + reach);
}
