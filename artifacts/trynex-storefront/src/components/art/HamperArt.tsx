import { useId, type ReactNode } from "react";
import type { HamperIdea, HamperPiece } from "@/data/hamperIdeas";

// Draws a hamper from its contents: balloons float on top, flowers stand at the
// back, gifts sit in front, and the box, basket or wrap covers their feet.

const flower = (x: number, y: number, r: number, petal: string, heart: string, n = 7) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => <ellipse key={i} rx={r * 0.42} ry={r * 0.72} cy={-r * 0.55} fill={petal} transform={`rotate(${(360 / n) * i})`} />)}
    <circle r={r * 0.42} fill={heart} />
  </g>
);
const rose = (x: number, y: number, r: number, c: string) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c} /><path d={`M${-r * 0.7} 0a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 1.3} ${-r * 0.3}M${-r * 0.35} ${r * 0.1}a${r * 0.4} ${r * 0.4} 0 1 1 ${r * 0.6} ${r * 0.3}M${-r * 0.8} ${r * 0.35}q${r * 0.8} ${r * 0.7} ${r * 1.6} 0`} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
  </g>
);
const leaves = (points: Array<[number, number, number]>) => points.map(([x, y, a]) => <path key={`${x}${y}`} d="M0 0q16-26 0-46q-16 20 0 46Z" fill="#4F7F52" transform={`translate(${x} ${y}) rotate(${a})`} />);
const SPOTS: Array<[number, number, number]> = [[96, 150, 19], [134, 128, 21], [176, 118, 23], [218, 126, 21], [256, 148, 19], [154, 160, 18], [200, 158, 18]];

function flowers(kind: HamperPiece): ReactNode {
  const bed = leaves([[84, 178, -46], [120, 150, -28], [176, 130, 0], [232, 150, 28], [270, 178, 46]]);
  if (kind === "roses") return <>{bed}{SPOTS.map(([x, y, r], i) => rose(x, y, r, i % 3 === 1 ? "#A3132B" : "#C81D3B"))}</>;
  if (kind === "tulips") return <>{bed}{SPOTS.map(([x, y, r], i) => <path key={i} d={`M${-r * 0.8} ${-r * 0.7}l${r * 0.4} ${r * 0.4}l${r * 0.4} ${-r * 0.6}l${r * 0.4} ${r * 0.6}l${r * 0.4} ${-r * 0.4}v${r * 0.8}a${r * 0.8} ${r * 0.8} 0 0 1 ${-r * 1.6} 0Z`} fill={i % 2 ? "#F7B7CB" : "#FDF0F4"} stroke="#D98BA6" strokeWidth="1.5" transform={`translate(${x} ${y})`} />)}</>;
  if (kind === "sunflowers") return <>{bed}{SPOTS.map(([x, y, r]) => flower(x, y, r * 1.1, "#F6B21B", "#6B3E14", 12))}</>;
  return <>{bed}{SPOTS.map(([x, y, r], i) => [flower(x, y, r, "#F58FB0", "#FCE38A"), rose(x, y, r * 0.86, "#8E5BB5"), flower(x, y, r, "#FFFFFF", "#F6B21B", 9)][i % 3])}</>;
}

function balloons(heart: boolean): ReactNode {
  const list: Array<[number, number, string]> = heart
    ? [[120, 52, "#E11D48"], [176, 34, "#F472B6"], [232, 54, "#BE123C"]]
    : [[106, 58, "#F97316"], [150, 34, "#22B8CF"], [202, 32, "#F43F5E"], [246, 58, "#FACC15"]];
  return list.map(([x, y, c]) => (
    <g key={x}>
      <path d={`M${x} ${y + 30}Q${(x + 176) / 2} ${y + 80} 176 172`} fill="none" stroke="#9CA3AF" strokeWidth="1.3" />
      {heart
        ? <path d="M0 26C-46-2-26-34 0-14C26-34 46-2 0 26Z" fill={c} transform={`translate(${x} ${y + 4})`} />
        : <><ellipse cx={x} cy={y} rx="23" ry="28" fill={c} /><path d={`M${x - 4} ${y + 32}l4-6 4 6Z`} fill={c} /></>}
      <ellipse cx={x - 9} cy={y - 10} rx="5" ry="9" fill="#fff" fillOpacity="0.5" transform={`rotate(20 ${x - 9} ${y - 10})`} />
    </g>
  ));
}

/** Front gifts are drawn standing on y = 0 around x = 0, about 70 units tall. */
const GIFTS: Partial<Record<HamperPiece, ReactNode>> = {
  goldchoc: <g>{[[-26, -14], [0, -14], [26, -14], [-13, -36], [13, -36], [0, -58]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="14" fill="#D4A017" /><path d={`M${x - 9} ${y - 6}q9-8 18 0M${x - 11} ${y + 3}q11 8 22 0`} stroke="#FFF1B8" strokeWidth="1.6" fill="none" /><circle cx={x} cy={y} r="5" fill="#7A4A12" /></g>)}</g>,
  chocbar: <g>{[[-14, -10, "#5B2A86"], [12, 8, "#7B3F1D"]].map(([x, a, c]) => <g key={String(x)} transform={`translate(${x} 0) rotate(${a})`}><rect x="-13" y="-72" width="26" height="74" rx="3" fill={String(c)} /><path d="M-13-46h26M-13-24h26" stroke="#fff" strokeOpacity="0.35" /><rect x="-9" y="-64" width="18" height="12" rx="2" fill="#F7D794" /></g>)}</g>,
  teddy: <g><circle cx="-18" cy="-68" r="9" fill="#A9744F" /><circle cx="18" cy="-68" r="9" fill="#A9744F" /><ellipse cx="0" cy="-16" rx="27" ry="24" fill="#B98058" /><circle cx="0" cy="-52" r="23" fill="#B98058" /><ellipse cx="0" cy="-45" rx="10" ry="8" fill="#F1DCC6" /><circle cx="-8" cy="-56" r="2.6" fill="#2b1a10" /><circle cx="8" cy="-56" r="2.6" fill="#2b1a10" /><path d="M-3-48h6l-3 4Z" fill="#2b1a10" /><path d="M-12-29l12 6 12-6v12l-12-6-12 6Z" fill="#E11D48" /></g>,
  mug: <g><path d="M-26-56h46v46q0 10-10 10h-26q-10 0-10-10Z" fill="#fff" stroke="#D1D5DB" /><path d="M20-46h8q12 0 12 14t-12 14h-8" fill="none" stroke="#E5E7EB" strokeWidth="6" /><path d="M-3-20c-16-10-9-22 0-14c9-8 16 4 0 14Z" fill="#E85D04" /></g>,
  tshirt: <g><path d="M-14-70 -40-56-32-36-22-40V0h44V-40L32-36 40-56 14-70Q0-58-14-70Z" fill="#1F2937" /><path d="M-10-34h20M-10-26h20M-6-18h12" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" /></g>,
  cake: <g><rect x="-34" y="-34" width="68" height="34" rx="5" fill="#F9A8D4" /><path d="M-34-28q8 12 17 0q9 12 17 0q9 12 17 0q9 12 17 0v-6h-68Z" fill="#fff" /><rect x="-24" y="-54" width="48" height="22" rx="4" fill="#FDE68A" />{[-12, 0, 12].map((x) => <g key={x}><rect x={x - 1.5} y="-68" width="3" height="14" fill="#60A5FA" /><ellipse cx={x} cy="-72" rx="2.6" ry="4.5" fill="#FB923C" /></g>)}</g>,
  candle: <g><rect x="-18" y="-46" width="36" height="46" rx="5" fill="#FFF7ED" stroke="#E7D5C0" /><rect x="-18" y="-30" width="36" height="16" fill="#E7C9A9" /><path d="M0-46v-7" stroke="#57534E" strokeWidth="2" /><path d="M0-72q9 11 0 19q-9-8 0-19Z" fill="#FB923C" /></g>,
  skincare: <g><rect x="-34" y="-58" width="18" height="58" rx="4" fill="#C7E3DA" /><rect x="-31" y="-70" width="12" height="13" rx="2" fill="#5E8F7D" /><rect x="-12" y="-28" width="34" height="28" rx="5" fill="#F6D6DF" /><rect x="-13" y="-38" width="36" height="12" rx="3" fill="#C2708C" /><path d="M26 0V-46h12V0Z" fill="#FCE9C2" /><path d="M29-46v-14h6v14Z" fill="#B98A4A" /></g>,
  perfume: <g><rect x="-22" y="-46" width="44" height="46" rx="8" fill="#F5E1B8" stroke="#C59B4B" /><rect x="-8" y="-62" width="16" height="16" rx="3" fill="#B8862F" /><rect x="-13" y="-32" width="26" height="18" rx="2" fill="#fff" fillOpacity="0.8" /></g>,
  card: <g transform="rotate(-8)"><rect x="-30" y="-46" width="60" height="44" rx="3" fill="#fff" stroke="#E5E7EB" /><path d="M-20-34h40M-20-26h40M-20-18h24" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" /><path d="M18-8c-10-6-6-14 0-9c6-5 10 3 0 9Z" fill="#E11D48" /></g>,
  frame: <g transform="rotate(5)"><rect x="-26" y="-66" width="52" height="66" rx="3" fill="#8B5E3C" /><rect x="-19" y="-59" width="38" height="52" fill="#DCEBF5" /><circle cx="-6" cy="-36" r="6" fill="#F0B99A" /><circle cx="8" cy="-36" r="6" fill="#C98A63" /><path d="M-18-8q12-28 18-14q8-14 18 14Z" fill="#4B7F9E" /></g>,
  book: <g transform="rotate(-6)"><rect x="-24" y="-64" width="46" height="64" rx="3" fill="#1D4E89" /><path d="M-16-64V0" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" /><path d="M-6-44h20M-6-36h20" stroke="#F9E9B8" strokeWidth="3" /><rect x="26" y="-70" width="5" height="66" rx="2" fill="#E0A100" transform="rotate(12 28 -30)" /></g>,
  dates: <g><path d="M-36-24h72l-8 24h-56Z" fill="#C59B4B" />{[[-22, -28], [-8, -30], [6, -28], [20, -29], [-14, -40], [0, -42], [13, -40]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="10" ry="6.5" fill="#5A2C14" transform={`rotate(-18 ${x} ${y})`} />)}</g>,
  tea: <g><path d="M-22-60h44v60h-44Z" fill="#3F6B4B" /><path d="M-22-60 0-72l22 12Z" fill="#2F523A" /><rect x="-15" y="-46" width="30" height="24" rx="2" fill="#F4F1DE" /><path d="M0-40q9 7 0 15q-9-8 0-15Z" fill="#6A994E" /></g>,
  cap: <g><path d="M-30-16q0-38 30-38t30 38Z" fill="#1F2937" /><path d="M20-20q32-2 34 10q-18-4-52-4Z" fill="#111827" /><circle cx="0" cy="-54" r="3" fill="#E85D04" /><path d="M-8-34h16M-5-27h10" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" /></g>,
  fruit: <g><circle cx="-20" cy="-16" r="16" fill="#DC2626" /><circle cx="18" cy="-16" r="17" fill="#F59E0B" /><circle cx="-2" cy="-40" r="15" fill="#65A30D" /><path d="M-20-32q2-8 8-8M-2-54q2-7 8-8" stroke="#5A2C14" strokeWidth="2.5" fill="none" /></g>,
  snacks: <g><path d="M-26-48h52l-7 48h-38Z" fill="#fff" stroke="#E5E7EB" /><path d="M-26-48h11l3 48h-7ZM-4-48h9l-1 48h-7ZM17-48h9l-7 48h-6Z" fill="#DC2626" />{[-20, -8, 5, 17, -13, 0, 12].map((x, i) => <circle key={x} cx={x} cy={i < 4 ? -52 : -63} r="8.5" fill={i % 2 ? "#FDE9B5" : "#FFF6D9"} stroke="#EAD08A" />)}</g>,
  baby: <g><path d="M-22-58h12q10 9 20 0h12l14 14-9 12-6-5v18q0 19-21 19t-21-19v-18l-6 5-9-12Z" fill="#BFDBFE" stroke="#93C5FD" /><path d="M0-22c-11-7-7-15 0-10c7-5 11 3 0 10Z" fill="#fff" /></g>,
};

export function HamperArt({ idea, className }: { idea: Pick<HamperIdea, "art" | "base" | "colors">; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [main, soft] = idea.colors;
  const back = idea.art.find((piece) => ["roses", "tulips", "sunflowers", "mixedflowers"].includes(piece));
  const air = idea.art.find((piece) => piece === "balloons" || piece === "heartballoons");
  const gifts = idea.art.filter((piece) => GIFTS[piece]);
  const spots = gifts.length >= 4 ? [84, 144, 208, 268] : gifts.length === 3 ? [100, 176, 252] : gifts.length === 2 ? [128, 224] : [176];
  const scale = idea.base === "bouquet" ? 0.72 : back ? 0.96 : 1.16;
  return (
    <svg viewBox="0 0 352 288" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`g${id}`} cy="0.4"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor={soft} /></radialGradient>
        <linearGradient id={`d${id}`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.18" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.22" /></linearGradient>
      </defs>
      <rect width="352" height="288" fill={`url(#g${id})`} />
      <ellipse cx="176" cy="268" rx="140" ry="11" fill="#000" fillOpacity="0.12" />
      {air && balloons(air === "heartballoons")}
      {idea.base === "basket" && <path d="M60 212Q60 78 176 78T292 212" fill="none" stroke="#A9713F" strokeWidth="9" />}
      {idea.base === "bouquet" && <path d="M66 168 176 122 286 168 214 266h-76Z" fill={soft} stroke={main} strokeOpacity="0.35" />}
      {back && flowers(back)}
      {gifts.map((piece, index) => <g key={piece} transform={`translate(${idea.base === "bouquet" ? 176 + (spots[index] - 176) * 0.62 : spots[index]} ${idea.base === "bouquet" ? 206 : 226}) scale(${scale})`}>{GIFTS[piece]}</g>)}
      {idea.base === "box" && <><path d="M44 206h264l-10 60H54Z" fill={main} /><path d="M44 206h264l-10 60H54Z" fill={`url(#d${id})`} /><rect x="38" y="200" width="276" height="14" rx="3" fill={main} /><path d="M162 200h28v66h-28Z" fill={soft} fillOpacity="0.92" /><path d="M176 206q-34-26-42-6t42 12q34 8 42-12t-42 6Z" fill={soft} stroke={main} strokeOpacity="0.5" /></>}
      {idea.base === "basket" && <><path d="M46 206h260l-24 60H70Z" fill="#C68B4F" />{[0, 1, 2].map((row) => <path key={row} d={`M${52 + row * 7} ${222 + row * 15}H${300 - row * 7}`} stroke="#8F5B2A" strokeWidth="4" strokeDasharray="15 7" strokeDashoffset={row * 11} />)}<rect x="40" y="199" width="272" height="13" rx="6" fill="#A9713F" /><path d="M176 212q-30-22-38-4t38 12q30 6 38-12t-38 4Z" fill={main} /></>}
      {idea.base === "bouquet" && <><path d="M70 172 176 206 282 172 214 266h-76Z" fill={main} /><path d="M70 172 176 206 282 172 214 266h-76Z" fill={`url(#d${id})`} /><path d="M176 236q-30-20-38-2t38 10q30 8 38-10t-38 2Z" fill={soft} /></>}
    </svg>
  );
}
