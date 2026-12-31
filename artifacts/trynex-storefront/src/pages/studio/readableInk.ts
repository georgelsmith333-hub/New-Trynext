/** Black or white, whichever can be read on the garment colour. New text used the garment's own colour and was invisible. */
export function readableInk(hex: string): string {
  const value = /^#?([0-9a-f]{6})$/i.exec(hex)?.[1];
  if (!value) return "#111111";
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(value.slice(at, at + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? "#111111" : "#ffffff";
}
