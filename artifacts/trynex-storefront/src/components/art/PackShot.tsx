import { useId } from "react";
import type { PackShape } from "@/data/beautyProducts";

// A drawn pack in the product's colours. It is deliberately not a photo and
// carries no logo, only the brand name as plain text on the label.

const SHAPES: Record<PackShape, { body: string; cap: string; label: [x: number, y: number, w: number, h: number] }> = {
  tube: { body: "M62 40h76l-8 122q-1 10-11 10H81q-10 0-11-10Z", cap: "M80 172h40v22q0 6-6 6H86q-6 0-6-6Z", label: [72, 74, 56, 58] },
  dropper: { body: "M70 92q0-10 10-10h40q10 0 10 10v96q0 12-12 12H82q-12 0-12-12Z", cap: "M88 82V62h24v20ZM92 62V34q0-10 8-10t8 10v28Z", label: [76, 112, 48, 60] },
  pump: { body: "M66 82q0-10 10-10h48q10 0 10 10v106q0 12-12 12H78q-12 0-12-12Z", cap: "M86 72V58h28v14ZM96 58V40h-6q-20 0-20-10h40q8 0 8 8v2h-14v18Z", label: [73, 100, 54, 68] },
  jar: { body: "M48 112q0-6 6-6h92q6 0 6 6v64q0 20-20 20H68q-20 0-20-20Z", cap: "M46 78q0-10 10-10h88q10 0 10 10v26H46Z", label: [62, 124, 76, 48] },
  bottle: { body: "M66 78q0-14 14-14h40q14 0 14 14v108q0 14-14 14H80q-14 0-14-14Z", cap: "M82 64V36q0-6 6-6h24q6 0 6 6v28Z", label: [73, 94, 54, 74] },
  spray: { body: "M72 84q0-12 12-12h32q12 0 12 12v104q0 12-12 12H84q-12 0-12-12Z", cap: "M82 72V38q0-10 10-10h16q10 0 10 10v34Z", label: [77, 100, 46, 68] },
  compact: { body: "M34 140a66 56 0 1 0 132 0a66 56 0 1 0-132 0Z", cap: "M46 86a54 44 0 1 1 108 0q-54-18-108 0Z", label: [66, 118, 68, 44] },
  lipstick: { body: "M76 116h48v72q0 10-10 10H86q-10 0-10-10Z", cap: "M84 116V62q0-26 32-34v88Z", label: [80, 136, 40, 44] },
  wand: { body: "M82 100h36v88q0 10-10 10H92q-10 0-10-10Z", cap: "M84 100V40q0-12 16-12t16 12v60Z", label: [85, 118, 30, 62] },
  pencil: { body: "M88 74h24v124H88Z", cap: "M88 74 96 34q4-8 8 0l8 40Z", label: [90, 96, 20, 88] },
  rollon: { body: "M72 100q0-12 12-12h32q12 0 12 12l-6 86q-1 12-12 12H90q-11 0-12-12Z", cap: "M76 88V58q0-28 24-28t24 28v30Z", label: [79, 112, 42, 56] },
  sachet: { body: "M54 46h92v148H54Z", cap: "M54 38h92v14H54Z", label: [66, 78, 68, 82] },
  bar: { body: "M36 108q0-14 14-14h100q14 0 14 14v46q0 14-14 14H50q-14 0-14-14Z", cap: "M50 94q50-22 100 0Z", label: [58, 112, 84, 38] },
  razor: { body: "M92 86h16l4 98q0 14-12 14t-12-14Z", cap: "M58 44h84q6 0 6 6v20q0 8-8 8h-28l-4 8H92l-4-8H60q-8 0-8-8V50q0-6 6-6Z", label: [90, 112, 20, 56] },
};

function lines(brand: string): string[] {
  const words = brand.split(" ");
  if (words.length === 1) return [brand];
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), words.slice(half).join(" ")];
}

export function PackShot({ shape, colors, brand, className }: { shape: PackShape; colors: [string, string]; brand: string; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { body, cap, label } = SHAPES[shape];
  const [pack, accent] = colors;
  const rows = lines(brand);
  const narrow = label[2] < 34;
  const size = Math.min(11, ((narrow ? label[3] : label[2]) - 6) / (Math.max(...rows.map((row) => row.length)) * 0.6));
  const cx = label[0] + label[2] / 2;
  const cy = label[1] + label[3] / 2;
  return (
    <svg viewBox="0 0 200 224" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`b${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" /><stop offset="0.24" stopColor="#fff" stopOpacity="0.5" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`s${id}`}><stop offset="0" stopColor="#000" stopOpacity="0.28" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="100" cy="203" rx="70" ry="11" fill={`url(#s${id})`} />
      <path d={cap} fill={accent} /><path d={cap} fill={`url(#b${id})`} />
      <path d={body} fill={pack} stroke={accent} strokeOpacity="0.25" /><path d={body} fill={`url(#b${id})`} />
      <rect x={label[0]} y={label[1]} width={label[2]} height={label[3]} rx="4" fill="#fff" fillOpacity="0.92" />
      <rect x={label[0]} y={label[1]} width={label[2]} height="3" fill={accent} />
      <g transform={narrow ? `rotate(-90 ${cx} ${cy})` : undefined} fill="#1f2937" fontWeight="800" textAnchor="middle" fontSize={size} fontFamily="inherit">
        {rows.map((row, index) => <text key={row} x={cx} y={cy + size * 0.36 + (index - (rows.length - 1) / 2) * size * 1.2}>{row}</text>)}
      </g>
    </svg>
  );
}
