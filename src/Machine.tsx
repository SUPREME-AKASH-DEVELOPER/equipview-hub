import type { ReactNode } from "react";
import type { Machine } from "./data";

/** Paper pink, light when cool and deep when hot. One hue, so it reads as "more". */
const STOPS = [[250, 228, 230], [231, 150, 178], [189, 66, 113], [122, 26, 72]];
export function heat(t: number) {
  const x = Math.max(0, Math.min(0.999, t)) * (STOPS.length - 1);
  const i = Math.floor(x);
  return `rgb(${STOPS[i].map((c, k) => Math.round(c + (STOPS[i + 1][k] - c) * (x - i))).join(" ")})`;
}

const EDGE = { stroke: "#f7ecdc", strokeWidth: 1.6, strokeLinejoin: "round" } as const;
const trim = "#241046";
const sand = "#e9dcc4";

/** One drawing per kind of equipment, on a 160 by 130 sheet. The pipe runs through y = 74. */
const BODIES: Record<string, (fill: string) => ReactNode> = {
  pump: (f) => (
    <>
      <path d="M52 112l8-14h42l8 14z" fill={sand} />
      <path d="M81 38h33v20H98z" fill={f} {...EDGE} />
      <circle cx="80" cy="74" r="33" fill={f} {...EDGE} />
      <circle cx="80" cy="74" r="20" fill={trim} />
      <g className="spin" style={{ transformOrigin: "80px 74px" }}>{[0, 60, 120, 180, 240, 300].map((r) => <path key={r} d="M80 74c2-7 7-13 13-14-1 7-6 12-13 14z" fill={sand} transform={`rotate(${r} 80 74)`} />)}<circle cx="80" cy="74" r="4" fill={sand} /></g>
    </>
  ),
  compressor: (f) => (
    <>
      <path d="M40 112v-9h80v9z" fill={sand} />
      <path d="M38 40l66 16v36l-66 16z" fill={f} {...EDGE} />
      <path d="M104 60h16v28h-16z" fill={sand} />
      {[50, 64, 78, 92].map((x, i) => <path key={x} d={`M${x} ${49 + i * 3.4}v${50 - i * 6.8}`} stroke={trim} strokeWidth="4.5" strokeLinecap="round" />)}
    </>
  ),
  valve: (f) => (
    <>
      <path d="M77 46h6v28h-6z" fill={sand} />
      <path d="M46 50l34 24-34 24z" fill={f} {...EDGE} />
      <path d="M114 50L80 74l34 24z" fill={f} {...EDGE} />
      <g className="turn" style={{ transformOrigin: "80px 42px" }}><path d="M56 38h48v8H56z" fill={sand} /><path d="M56 36h7v12h-7zM97 36h7v12h-7z" fill={trim} /></g>
    </>
  ),
  heatexchanger: (f) => (
    <>
      <path d="M48 112l5-14h10l5 14zM92 112l5-14h10l5 14z" fill={sand} />
      <path d="M44 48h72c17 0 17 52 0 52H44c-17 0-17-52 0-52z" fill={f} {...EDGE} />
      <path d="M48 48v52M112 48v52" stroke="#f7ecdc" strokeWidth="1.6" />
      <path className="run" d="M54 61h52M54 74h52M54 87h52" stroke={trim} strokeWidth="5" strokeLinecap="round" strokeDasharray="13 9" />
    </>
  ),
  reactor: (f) => (
    <>
      <path d="M54 118l5-20h8v20zM106 118l-5-20h-8v20z" fill={sand} />
      <path d="M50 46c0-24 60-24 60 0v42c0 24-60 24-60 0z" fill={f} {...EDGE} />
      <path d="M62 46h36v44c0 11-36 11-36 0z" fill={trim} />
      <path d="M72 12h16v14H72z" fill={sand} />
      <path d="M80 26v52" stroke={sand} strokeWidth="3.5" />
      <g className="stir" style={{ transformOrigin: "80px 80px" }}><path d="M66 75h28v9H66z" fill={sand} /></g>
    </>
  ),
  condenser: (f) => (
    <>
      <path d="M46 118v-10h68v10z" fill={sand} />
      <path d="M52 30h56v78H52z" fill={f} {...EDGE} />
      <path d="M46 22h68v12H46z" fill={sand} />
      <path d="M62 46h36l-36 11h36L62 68h36L62 79h36L62 90h36" fill="none" stroke={trim} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
    </>
  ),
  other: (f) => (
    <>
      <path d="M44 112v-9h72v9z" fill={sand} />
      <path d="M46 40h68v63H46z" fill={f} {...EDGE} />
      <path d="M58 53h44v16H58z" fill={trim} />
      <circle cx="66" cy="85" r="5.5" fill={trim} /><circle cx="84" cy="85" r="5.5" fill={trim} />
    </>
  ),
};
const kind = (type: string) => {
  const k = type.toLowerCase().replace(/[^a-z]/g, "");
  return k in BODIES ? k : k.includes("exchang") || k === "hx" ? "heatexchanger" : (Object.keys(BODIES).find((b) => k.includes(b)) ?? "other");
};

export default function Drawing({ machine, flow, temperature, pressure }: { machine: Machine; flow: number; temperature: number; pressure: number }) {
  const w = 5 + flow * 23;
  const a = -120 + pressure * 240;
  return (
    <svg viewBox="0 0 160 130" className="drawing w-full" aria-hidden="true">
      {/* Pipe: thicker means more flow */}
      <rect x="0" y={74 - w / 2} width="160" height={w} fill="#c5b28e" />
      <rect x="0" y={74 - w / 2} width="160" height={w * 0.3} fill="#fff" opacity="0.25" />
      <g className="body">{BODIES[kind(machine.type)](heat(temperature))}</g>
      {/* Gauge: the needle runs from the lowest pressure on the sheet to the highest */}
      <g transform="translate(136 26)">
        <circle r="17" fill="#f7ecdc" /><circle r="17" fill="none" stroke={trim} strokeWidth="2.5" />
        {[-120, -60, 0, 60, 120].map((d) => <path key={d} d="M0-13.5v3.5" stroke={trim} strokeWidth="1.6" transform={`rotate(${d})`} />)}
        <path className="needle" d="M-2 3L0-11 2 3z" fill="#96305a" style={{ transform: `rotate(${a}deg)` }} /><circle r="2.4" fill={trim} />
      </g>
    </svg>
  );
}
