import Papa from "papaparse";

export interface Machine { name: string; type: string; flow: number; pressure: number; temperature: number }
export type Measure = "flow" | "pressure" | "temperature";
export interface Sheet { id: string; name: string; at: string; machines: Machine[] }

export const MEASURES: { id: Measure; name: string; unit: string }[] = [
  { id: "flow", name: "Flow", unit: "m³/h" },
  { id: "pressure", name: "Pressure", unit: "bar" },
  { id: "temperature", name: "Temperature", unit: "°C" },
];

const COLUMNS: Record<keyof Machine, RegExp> = {
  name: /^(equipment ?name|equipment|name|tag|id)$/,
  type: /^(type|equipment ?type|kind|category)$/,
  flow: /^flow ?(rate)?/,
  pressure: /^press(ure)?/,
  temperature: /^temp(erature)?/,
};

/** Reads CSV or a table pasted from a spreadsheet. Rows it can't use are left out and listed. */
export function read(text: string): { machines: Machine[]; skipped: string[]; error?: string } {
  const { data } = Papa.parse<string[]>(text.replace(/^\uFEFF/, "").trim(), { skipEmptyLines: "greedy" });
  const fail = (error: string) => ({ machines: [], skipped: [], error });
  if (data.length < 2) return fail("That needs a header row and at least one machine under it.");
  const head = data[0].map((h) => h.toLowerCase().replace(/[_-]+/g, " ").replace(/\(.*?\)|\[.*?\]/g, "").trim());
  const at = Object.fromEntries(Object.entries(COLUMNS).map(([k, re]) => [k, head.findIndex((h) => re.test(h))])) as Record<keyof Machine, number>;
  const missing = Object.entries(at).filter(([k, i]) => i < 0 && k !== "type").map(([k]) => ({ name: "Equipment Name", flow: "Flowrate", pressure: "Pressure", temperature: "Temperature" })[k]);
  if (missing.length) return fail(`I can't find ${missing.length > 1 ? "these columns" : "this column"}: ${missing.join(", ")}. The header row needs Equipment Name, Type, Flowrate, Pressure and Temperature.`);
  const machines: Machine[] = [];
  const skipped: string[] = [];
  data.slice(1).forEach((row, i) => {
    const cell = (k: keyof Machine) => (row[at[k]] ?? "").trim();
    const num = (k: Measure) => (cell(k) === "" ? NaN : Number(cell(k).replace(/,/g, "")));
    const m: Machine = { name: cell("name"), type: at.type < 0 ? "Other" : cell("type") || "Other", flow: num("flow"), pressure: num("pressure"), temperature: num("temperature") };
    const bad = MEASURES.find((x) => !Number.isFinite(m[x.id]));
    if (!m.name) skipped.push(`Line ${i + 2} has no name.`);
    else if (bad) skipped.push(`${m.name} has no usable ${bad.name.toLowerCase()}.`);
    else machines.push(m);
  });
  if (!machines.length) return fail("None of those rows had numbers I could read.");
  return { machines, skipped };
}

export const mean = (list: Machine[], k: Measure) => list.reduce((n, m) => n + m[k], 0) / list.length;
export const range = (list: Machine[], k: Measure): [number, number] => {
  const v = list.map((m) => m[k]);
  return [Math.min(...v), Math.max(...v)];
};
/** Where a value sits between the lowest and highest, from 0 to 1. A flat set sits in the middle. */
export const share = (v: number, [lo, hi]: [number, number]) => (hi === lo ? 0.5 : (v - lo) / (hi - lo));
export const tidy = (n: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: Math.abs(n) < 20 ? 1 : 0 }).format(n);
/** "HeatExchanger" → "Heat exchanger" */
export const say = (type: string) => {
  const s = type.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};
/** Round, evenly spaced marks that cover the values. */
export function ticks([lo, hi]: [number, number], n = 5): number[] {
  const raw = (hi - lo || Math.abs(hi) || 1) / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((x) => x * p).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let v = Math.floor(lo / step) * step; v < hi + step * 0.999; v += step) out.push(+v.toFixed(6));
  return out;
}

const KEY = "equipview";
export function history(): Sheet[] {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(s) ? s : [];
  } catch { return []; }
}
export function keep(sheets: Sheet[]) {
  try { localStorage.setItem(KEY, JSON.stringify(sheets.slice(0, 5))); } catch { /* full or blocked: the sheet still shows */ }
}

export const SAMPLE: Machine[] = [
  ["Pump-1", "Pump", 120, 5.2, 110], ["Compressor-1", "Compressor", 95, 8.4, 95], ["Valve-1", "Valve", 60, 4.1, 105], ["HeatExchanger-1", "HeatExchanger", 150, 6.2, 130], ["Pump-2", "Pump", 132, 5.6, 118],
  ["Valve-2", "Valve", 58, 4.0, 102], ["Reactor-1", "Reactor", 140, 7.5, 140], ["Pump-3", "Pump", 125, 5.3, 115], ["Condenser-1", "Condenser", 160, 6.8, 125], ["Compressor-2", "Compressor", 100, 8.0, 98],
  ["HeatExchanger-2", "HeatExchanger", 155, 6.3, 132], ["Valve-3", "Valve", 62, 4.2, 107], ["Pump-4", "Pump", 130, 5.9, 119], ["Reactor-2", "Reactor", 145, 7.2, 138], ["Condenser-2", "Condenser", 165, 6.9, 128],
].map(([name, type, flow, pressure, temperature]) => ({ name, type, flow, pressure, temperature }) as Machine);
