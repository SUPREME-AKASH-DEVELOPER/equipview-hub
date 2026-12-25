import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Dialog } from "./ui";
import Drawing, { heat } from "./Machine";
import { MEASURES, SAMPLE, history, keep, mean, range, read, say, share, ticks, tidy, type Machine, type Measure, type Sheet } from "./data";

const EXAMPLE: Sheet = { id: "sample", name: "sample_equipment_data.csv", at: "", machines: SAMPLE };
type Limits = Record<Measure, number | null>;
const NONE: Limits = { flow: null, pressure: null, temperature: null };

export default function Home() {
  const [saved, setSaved] = useState<Sheet[]>([]);
  const [sheet, setSheet] = useState<Sheet>(EXAMPLE);
  const [type, setType] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [limits, setLimits] = useState<Limits>(NONE);
  const [adding, setAdding] = useState(false);
  const [skipped, setSkipped] = useState<string[]>([]);
  useEffect(() => {
    const s = history();
    setSaved(s);
    if (s[0]) setSheet(s[0]);
  }, []);

  const all = sheet.machines;
  const spans = useMemo(() => ({ flow: range(all, "flow"), pressure: range(all, "pressure"), temperature: range(all, "temperature") }), [all]);
  const types = useMemo(() => [...all.reduce((m, x) => m.set(x.type, (m.get(x.type) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]), [all]);
  const shown = type ? all.filter((m) => m.type === type) : all;
  const over = (m: Machine) => MEASURES.filter((x) => limits[x.id] !== null && m[x.id] > limits[x.id]!);
  const flagged = shown.filter((m) => over(m).length);
  const one = all.find((m) => m.name === picked);

  const show = (s: Sheet) => { setSheet(s); setType(""); setPicked(null); setLimits(NONE); setSkipped([]); };
  const add = (name: string, machines: Machine[], left: string[]) => {
    const s: Sheet = { id: crypto.randomUUID?.() ?? String(Date.now()), name, at: new Date().toISOString(), machines };
    const next = [s, ...saved].slice(0, 5);
    setSaved(next); keep(next); show(s); setSkipped(left); setAdding(false);
    scrollTo({ top: 0, behavior: "smooth" });
  };
  const drop = (id: string) => {
    const next = saved.filter((s) => s.id !== id);
    setSaved(next); keep(next);
    if (sheet.id === id) show(next[0] ?? EXAMPLE);
  };

  return (
    <div className="paper p-table" style={{ backgroundSize: "60rem auto, 100% 100%" }}>
      <header className="wrap no-print flex items-center justify-between gap-4 py-4">
        <a href="/" className="flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-[-0.02em]">
          <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#f1e7d6" /><circle cx="32" cy="32" r="27" fill="none" stroke="#8f45e2" strokeWidth="6" /><path d="M28 38l17-19-9 24z" fill="#96305a" /></svg>
          EquipView
        </a>
        <button className="btn" onClick={() => setAdding(true)}>Add your file</button>
      </header>

      <main>
        <section className="wrap overflow-x-clip pt-8 sm:pt-12">
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-12">
            <h1 className="text-[clamp(2.6rem,7vw,6rem)]">{all.length} {all.length === 1 ? "machine" : "machines"}, one sheet</h1>
            <p className="max-w-[52ch] text-lg text-soft sm:text-xl">Every row of a CSV becomes a machine you can read at a glance. A wider pipe means more flow, deeper pink means hotter, and the needle is pressure.</p>
          </div>
          {skipped.length > 0 && <p role="status" className="paper p-pink on-paper mt-6 rounded-[3px] px-5 py-3.5 font-medium">{skipped.length} {skipped.length === 1 ? "row was" : "rows were"} left out. {skipped.slice(0, 4).join(" ")}{skipped.length > 4 && ` And ${skipped.length - 4} more.`}</p>}

          <div className="no-print mt-8 flex flex-wrap gap-2" role="group" aria-label="Show one kind of machine">
            <button className="chip" aria-pressed={!type} onClick={() => setType("")}>All <b className="font-semibold">{all.length}</b></button>
            {types.map(([t, n]) => <button key={t} className="chip" aria-pressed={type === t} onClick={() => setType(type === t ? "" : t)}>{say(t)} <b className="font-semibold">{n}</b></button>)}
          </div>

          <div className="relative mt-9">
            <span aria-hidden="true" className="tape paper p-pink -left-5 -top-3 -rotate-[28deg]" /><span aria-hidden="true" className="tape paper p-beige -right-5 -top-3 rotate-[26deg]" />
            <div className="plan paper on-dark px-2 pb-5 pt-7 sm:px-6 sm:pt-9">
              <ul key={sheet.id} className="relative z-[1] grid grid-cols-2 gap-x-2 gap-y-5 min-[560px]:grid-cols-3 lg:grid-cols-5">
                {all.map((m, i) => {
                  const hot = over(m);
                  return (
                    <li key={m.name + i} className="min-w-0">
                      <button className={`unit p-1.5 pb-3 ${type && m.type !== type ? "dim" : ""}`} aria-pressed={picked === m.name} onClick={() => setPicked(picked === m.name ? null : m.name)} style={{ "--i": Math.min(i, 24) } as CSSProperties}>
                        {hot.length > 0 && <span className="flag paper p-pink on-paper rounded-[2px] px-2.5 py-0.5 text-[0.95rem] font-semibold shadow-lg">{tidy(m[hot[0].id])} {hot[0].unit}</span>}
                        <Drawing machine={m} flow={share(m.flow, spans.flow)} pressure={share(m.pressure, spans.pressure)} temperature={share(m.temperature, spans.temperature)} />
                        <span className="mt-1 block truncate text-[1.05rem] font-semibold">{m.name}</span>
                        <span className="sr-only">{say(m.type)}, {tidy(m.flow)} m³/h, {tidy(m.pressure)} bar, {tidy(m.temperature)} °C.{hot.length > 0 && " Over the limit."}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Legend spans={spans} />
            </div>
          </div>
          <div aria-live="polite" className="min-h-[7.5rem] pt-5">{one ? <Detail m={one} all={all} spans={spans} /> : <p className="no-print text-soft">Press a machine for its numbers.</p>}</div>
        </section>

        <section className="wrap pb-20 pt-10 sm:pb-28">
          <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr] lg:items-end">
            <h2 className="text-[clamp(2rem,4.6vw,3.6rem)]">Set a limit, see who’s over it</h2>
            <p className="max-w-[54ch] text-lg text-soft" role="status">{Object.values(limits).every((v) => v === null) ? "Slide a pink handle to the left. Every machine past it gets a flag here and on the sheet." : flagged.length ? `${flagged.length} of ${shown.length} over: ${flagged.map((m) => m.name).join(", ")}.` : "Nothing is over the limits you set."}</p>
          </div>
          <div className="mt-10 grid gap-12">
            {MEASURES.map((x) => <Strip key={`${sheet.id}-${x.id}`} measure={x} list={shown} span={spans[x.id]} limit={limits[x.id]} onLimit={(v) => setLimits({ ...limits, [x.id]: v })} picked={picked} onPick={setPicked} />)}
          </div>
        </section>

        <section className="paper p-beige on-paper">
          <div className="wrap grid gap-10 py-20 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <h2 className="text-[clamp(2rem,4.6vw,3.6rem)]">Does pressure follow heat?</h2>
              <p className="mt-4 max-w-[44ch] text-lg text-soft">{relation(shown)}</p>
            </div>
            <Scatter list={shown} spans={spans} picked={picked} onPick={setPicked} />
          </div>
        </section>

        <Numbers list={shown} over={over} name={sheet.name} type={type} />

        <section className="wrap no-print pb-24">
          <h2 className="text-3xl sm:text-4xl">Your last five files</h2>
          <p className="mt-3 max-w-[56ch] text-lg text-soft">They stay in this browser. Nothing is uploaded.</p>
          {saved.length ? (
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {saved.map((s) => (
                <li key={s.id} className={`paper ${s.id === sheet.id ? "p-pink" : "p-beige"} on-paper flex items-center gap-2 rounded-[3px] pl-5 pr-2`}>
                  <button onClick={() => { show(s); scrollTo({ top: 0, behavior: "smooth" }); }} className="min-h-[4rem] min-w-0 flex-1 text-left"><span className="block truncate text-lg font-semibold">{s.name}</span><span className="text-soft">{s.machines.length} machines, {new Date(s.at).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</span></button>
                  <button className="link px-3" onClick={() => drop(s.id)} aria-label={`Delete ${s.name}`}>Delete</button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-5"><button className="btn" onClick={() => setAdding(true)}>Add your first file</button></p>}
          {sheet.id !== "sample" && <button className="link mt-4" onClick={() => { show(EXAMPLE); scrollTo({ top: 0, behavior: "smooth" }); }}>Go back to the sample</button>}
        </section>
      </main>
      <footer className="wrap no-print border-t border-rule py-7 text-soft"><p>Made by <a className="font-semibold text-ink underline underline-offset-4" href="https://akash-portfolio-ashy.vercel.app/">Akash Lakhwan</a>. The code is on <a className="font-semibold text-ink underline underline-offset-4" href="https://github.com/SUPREME-AKASH-DEVELOPER/equipview-hub">GitHub</a>.</p></footer>
      {adding && <AddFile onClose={() => setAdding(false)} onAdd={add} />}
    </div>
  );
}

function Legend({ spans }: { spans: Record<Measure, [number, number]> }) {
  const end = "text-[0.95rem] font-medium";
  return (
    <dl className="relative z-[1] mt-6 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-white/20 px-2 pt-5">
      <div className="flex items-center gap-3"><dt className="font-semibold">Flow</dt><dd className="flex items-center gap-2"><span className={end}>{tidy(spans.flow[0])}</span><svg viewBox="0 0 90 28" className="h-7 w-[5.6rem]" aria-hidden="true"><path d="M0 11.5L90 0v28L0 16.5z" fill="#c5b28e" /></svg><span className={end}>{tidy(spans.flow[1])} m³/h</span></dd></div>
      <div className="flex items-center gap-3"><dt className="font-semibold">Temperature</dt><dd className="flex items-center gap-2"><span className={end}>{tidy(spans.temperature[0])}</span><i className="block h-5 w-[5.6rem] rounded-[2px] ring-1 ring-[#f7ecdc]" style={{ background: `linear-gradient(90deg, ${[0, 0.33, 0.66, 1].map(heat).join(",")})` }} /><span className={end}>{tidy(spans.temperature[1])} °C</span></dd></div>
      <div className="flex items-center gap-3"><dt className="font-semibold">Pressure</dt><dd className="flex items-center gap-2"><span className={end}>{tidy(spans.pressure[0])}</span><svg viewBox="-20 -18 40 26" className="h-7" aria-hidden="true"><path d="M-14 8a16 16 0 1 1 28 0" fill="none" stroke="#f7ecdc" strokeWidth="3" /><path d="M-2 3L7-10 2 4z" fill="#f0bfcf" /></svg><span className={end}>{tidy(spans.pressure[1])} bar</span></dd></div>
    </dl>
  );
}

function Detail({ m, all, spans }: { m: Machine; all: Machine[]; spans: Record<Measure, [number, number]> }) {
  const kin = all.filter((x) => x.type === m.type);
  return (
    <div className="paper p-beige on-paper lift flex flex-wrap items-center gap-x-10 gap-y-4 rounded-[3px] px-5 py-4 sm:px-7">
      <p className="mr-auto"><strong className="block text-2xl tracking-[-0.02em]">{m.name}</strong><span className="text-soft">{say(m.type)}{kin.length > 1 ? `, one of ${kin.length}` : ", the only one"}</span></p>
      {MEASURES.map((x) => {
        const avg = mean(kin, x.id), gap = avg ? Math.round((m[x.id] / avg - 1) * 100) : 0;
        return (
          <p key={x.id} className="min-w-[8.5rem]">
            <span className="block text-soft">{x.name}</span>
            <span className="block text-2xl font-bold tracking-[-0.02em]">{tidy(m[x.id])} <span className="text-base font-medium">{x.unit}</span></span>
            <span aria-hidden="true" className="my-1.5 block h-1.5 rounded-full bg-night/20"><i className="block h-full rounded-full bg-violet" style={{ width: `${Math.max(4, share(m[x.id], spans[x.id]) * 100)}%` }} /></span>
            <span className="text-[0.95rem] text-soft">{kin.length < 2 ? "\u00a0" : gap === 0 ? "Average for its kind" : `${Math.abs(gap)}% ${gap > 0 ? "above" : "below"} its kind`}</span>
          </p>
        );
      })}
    </div>
  );
}

/** One line per measure, one dot per machine, and a handle for the limit. */
function Strip({ measure, list, span, limit, onLimit, picked, onPick }: { measure: (typeof MEASURES)[number]; list: Machine[]; span: [number, number]; limit: number | null; onLimit: (v: number | null) => void; picked: string | null; onPick: (n: string) => void }) {
  const marks = ticks(span);
  const lo = marks[0], hi = marks[marks.length - 1];
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const step = (hi - lo) / 200;
  const at = limit ?? hi;
  const avg = mean(list, measure.id);
  // Dots that would overlap stack upwards.
  const rows: number[][] = [];
  const dots = [...list].sort((a, b) => a[measure.id] - b[measure.id]).map((m) => {
    const p = x(m[measure.id]);
    let r = rows.findIndex((row) => row.every((q) => Math.abs(q - p) > 2.6));
    if (r < 0) r = rows.push([]) - 1;
    rows[r].push(p);
    return { m, p, r: Math.min(r, 4) };
  });
  const [tip, setTip] = useState<Machine | null>(null);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-xl">{measure.name} <span className="font-medium text-soft">averages {tidy(avg)} {measure.unit}</span></h3>
        <p className="flex min-h-11 items-center gap-4 font-medium">{limit === null ? <span className="text-soft">No limit</span> : <>Limit {tidy(at)} {measure.unit}<button className="link" onClick={() => onLimit(null)} aria-label={`Clear the ${measure.name.toLowerCase()} limit`}>Clear</button></>}</p>
      </div>
      <div className="px-3.5">
        <div className="relative h-28" onPointerLeave={() => setTip(null)}>
          {marks.map((t) => <i key={t} className="absolute bottom-0 top-0 w-px bg-white/10" style={{ left: `${x(t)}%` }} />)}
          <i className="absolute bottom-0 h-20 w-[3px] -translate-x-1/2 rounded bg-iris" style={{ left: `${x(avg)}%` }} />
          {limit !== null && <i className="absolute inset-y-0 right-0 bg-pink/15" style={{ left: `${x(at)}%` }} />}
          {dots.map(({ m, p, r }) => {
            const out = limit !== null && m[measure.id] > limit;
            return <button key={m.name + p} tabIndex={-1} data-free aria-hidden="true" onPointerEnter={() => setTip(m)} onClick={() => onPick(m.name)} className="absolute grid h-6 w-6 -translate-x-1/2 place-items-center" style={{ left: `${p}%`, bottom: 4 + r * 19 }}><i className={`block rounded-full ring-2 ring-[#1e1c22] transition-colors ${picked === m.name ? "h-5 w-5" : "h-3.5 w-3.5"} ${out ? "bg-pink" : "bg-[#d9c7a4]"}`} /></button>;
          })}
          {tip && <span className="paper p-beige on-paper pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-[3px] px-3 py-1 font-semibold shadow-xl" style={{ left: `${x(tip[measure.id])}%`, translate: `${-x(tip[measure.id])}% -50%` }}>{tip.name}, {tidy(tip[measure.id])} {measure.unit}</span>}
        </div>
        <div className="relative h-11">
          <i className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-white/25" />
          <input type="range" min={lo} max={hi} step={step} value={at} onChange={(e) => onLimit(+e.target.value >= hi - step / 2 ? null : +e.target.value)} aria-label={`${measure.name} limit`} aria-valuetext={limit === null ? "No limit" : `${tidy(at)} ${measure.unit}`} className="limit !left-[-0.875rem] !w-[calc(100%+1.75rem)]" />
        </div>
        <div className="relative h-6 text-[0.95rem] text-soft" aria-hidden="true">{marks.map((t) => <span key={t} className="absolute -translate-x-1/2" style={{ left: `${x(t)}%` }}>{tidy(t)}</span>)}</div>
      </div>
    </div>
  );
}

/** Pearson's r, said in words. Too few points and it says so. */
function relation(list: Machine[]) {
  if (list.length < 5) return "Five machines or more are needed to say anything about that.";
  const p = mean(list, "pressure"), t = mean(list, "temperature");
  const s = (f: (m: Machine) => number) => list.reduce((n, m) => n + f(m), 0);
  const r = s((m) => (m.pressure - p) * (m.temperature - t)) / Math.sqrt(s((m) => (m.pressure - p) ** 2) * s((m) => (m.temperature - t) ** 2) || 1);
  const a = Math.abs(r);
  const how = a < 0.2 ? "No. Knowing one tells you almost nothing about the other." : a < 0.5 ? `Only loosely. Hotter machines tend to run at ${r > 0 ? "higher" : "lower"} pressure, with plenty of exceptions.` : a < 0.8 ? `Mostly. Hotter machines usually run at ${r > 0 ? "higher" : "lower"} pressure.` : `Closely. The hotter the machine, the ${r > 0 ? "higher" : "lower"} its pressure.`;
  return `${how} The correlation is ${r.toFixed(2)}, where 0 means none and 1 or −1 means perfect.`;
}

function Scatter({ list, spans, picked, onPick }: { list: Machine[]; spans: Record<Measure, [number, number]>; picked: string | null; onPick: (n: string) => void }) {
  const [tip, setTip] = useState<Machine | null>(null);
  const tx = ticks(spans.temperature), ty = ticks(spans.pressure, 4);
  const x = (v: number) => ((v - tx[0]) / (tx[tx.length - 1] - tx[0])) * 100;
  const y = (v: number) => 100 - ((v - ty[0]) / (ty[ty.length - 1] - ty[0])) * 100;
  const show = tip ?? list.find((m) => m.name === picked);
  return (
    <figure>
      <figcaption className="mb-3 flex justify-between font-medium text-soft"><span>Pressure, bar</span><span>Temperature, °C</span></figcaption>
      <div className="relative ml-8 mr-4 h-72 sm:h-96" onPointerLeave={() => setTip(null)}>
        {ty.map((t) => <span key={t} aria-hidden="true" className="absolute left-0 right-0 h-px bg-night/15" style={{ top: `${y(t)}%` }}><i className="absolute -left-8 -top-3 not-italic text-soft">{tidy(t)}</i></span>)}
        {list.map((m, i) => <button key={m.name + i} tabIndex={-1} data-free aria-hidden="true" onPointerEnter={() => setTip(m)} onClick={() => onPick(m.name)} className="absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center" style={{ left: `${x(m.temperature)}%`, top: `${y(m.pressure)}%` }}><i className={`block rounded-full ring-2 ring-[#ece0ca] ${show === m ? "h-5 w-5 bg-rose" : "h-4 w-4 bg-violet"}`} /></button>)}
        {show && <span className="pointer-events-none absolute z-10 whitespace-nowrap rounded-[3px] bg-night px-3 py-1.5 font-semibold text-milk shadow-xl" style={{ left: `${x(show.temperature)}%`, top: `${y(show.pressure)}%`, translate: `${-x(show.temperature)}% ${y(show.pressure) < 20 ? "60%" : "-150%"}` }}>{show.name}: {tidy(show.temperature)} °C, {tidy(show.pressure)} bar</span>}
      </div>
      <div aria-hidden="true" className="relative ml-8 mr-4 mt-2 h-6 text-soft">{tx.map((t) => <span key={t} className="absolute -translate-x-1/2" style={{ left: `${x(t)}%` }}>{tidy(t)}</span>)}</div>
    </figure>
  );
}

function Numbers({ list, over, name, type }: { list: Machine[]; over: (m: Machine) => (typeof MEASURES)[number][]; name: string; type: string }) {
  const [by, setBy] = useState<{ k: keyof Machine; up: boolean } | null>(null);
  const rows = by ? [...list].sort((a, b) => (typeof a[by.k] === "number" ? (a[by.k] as number) - (b[by.k] as number) : String(a[by.k]).localeCompare(String(b[by.k]), "en", { numeric: true })) * (by.up ? 1 : -1)) : list;
  const head = (k: keyof Machine, label: string, unit?: string) => (
    <th scope="col" aria-sort={by?.k === k ? (by.up ? "ascending" : "descending") : "none"} className={`p-0 font-semibold ${unit ? "text-right" : "text-left"}`}>
      <button onClick={() => setBy(by?.k === k ? (by.up ? { k, up: false } : null) : { k, up: true })} className={`inline-flex min-h-11 w-full items-center gap-1.5 px-3 hover:text-pink ${unit ? "justify-end" : ""}`}>{label}<svg viewBox="0 0 10 14" className="h-3 w-2.5 shrink-0" aria-hidden="true"><path d="M5 0l4 5H1z" fill="currentColor" opacity={by?.k === k && by.up ? 1 : 0.3} /><path d="M5 14L1 9h8z" fill="currentColor" opacity={by?.k === k && !by.up ? 1 : 0.3} /></svg></button>
    </th>
  );
  return (
    <section className="wrap py-20 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><h2 className="text-[clamp(2rem,4.6vw,3.6rem)]">Every number</h2><p className="mt-3 break-all text-lg text-soft">{name}{type && `, ${say(type).toLowerCase()} only`}</p></div>
        <button className="btn-line no-print" onClick={() => print()}>Print or save as PDF</button>
      </div>
      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Equipment table">
        <table className="w-full min-w-[38rem] border-collapse text-lg">
          <thead className="border-b-2 border-ink/50"><tr>{head("name", "Name")}{head("type", "Type")}{MEASURES.map((x) => <Fragment key={x.id}>{head(x.id, `${x.name}, ${x.unit}`, x.unit)}</Fragment>)}</tr></thead>
          <tbody>
            {rows.map((m, i) => {
              const hot = over(m).map((x) => x.id);
              return (
                <tr key={m.name + i} className="border-b border-rule">
                  <th scope="row" className="px-3 py-2.5 text-left font-semibold">{m.name}</th><td className="px-3 py-2.5 text-soft">{say(m.type)}</td>
                  {MEASURES.map((x) => <td key={x.id} className="px-3 py-2.5 text-right">{hot.includes(x.id) ? <span className="rounded-[2px] bg-pink px-2 py-0.5 font-semibold text-night">{tidy(m[x.id])}<span className="sr-only"> over the limit</span></span> : tidy(m[x.id])}</td>)}
                </tr>
              );
            })}
          </tbody>
          <tfoot className="font-semibold"><tr><th scope="row" className="px-3 py-3 text-left">Average</th><td />{MEASURES.map((x) => <td key={x.id} className="px-3 py-3 text-right">{tidy(mean(list, x.id))}</td>)}</tr></tfoot>
        </table>
      </div>
    </section>
  );
}

function AddFile({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string, machines: Machine[], skipped: string[]) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [hover, setHover] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const take = (name: string, raw: string) => {
    const r = read(raw);
    if (r.error) return setError(r.error);
    onAdd(name, r.machines, r.skipped);
  };
  const file = async (f?: File) => {
    if (!f) return;
    if (!/\.(csv|tsv|txt)$/i.test(f.name)) return setError(`${f.name} isn't a CSV. In Excel or Sheets, choose Download or Save as, then CSV.`);
    if (f.size > 2e6) return setError("That file is over 2 MB. Split it into smaller ones.");
    take(f.name, await f.text());
  };
  return (
    <Dialog title="Add your file" onClose={onClose}>
      <div onDragOver={(e) => { e.preventDefault(); setHover(true); }} onDragLeave={() => setHover(false)} onDrop={(e) => { e.preventDefault(); setHover(false); file(e.dataTransfer.files[0]); }} className={`grid place-items-center gap-3 rounded-[3px] border-2 border-dashed px-5 py-9 text-center ${hover ? "border-violet bg-violet/10" : "border-night/40"}`}>
        <p className="text-lg">Drop a CSV here, or</p>
        <input ref={input} type="file" accept=".csv,.tsv,.txt,text/csv" className="sr-only" tabIndex={-1} aria-label="CSV file" onChange={(e) => { file(e.target.files?.[0]); e.target.value = ""; }} />
        <button className="btn" onClick={() => input.current?.click()}>Choose a file</button>
      </div>
      <label htmlFor="paste" className="mb-1.5 mt-6 block font-semibold">Or paste rows from a spreadsheet</label>
      <textarea id="paste" rows={4} value={text} onChange={(e) => { setText(e.target.value); setError(""); }} className="field" placeholder="Equipment Name, Type, Flowrate, Pressure, Temperature" />
      {error && <p role="alert" className="mt-3 font-semibold text-[#8f1c48]">{error}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button className="btn" onClick={() => (text.trim() ? take("Pasted table", text) : setError("Paste some rows first, with the header row on top."))}>Draw the sheet</button>
        <a className="link" href="/sample_equipment_data.csv" download>Download a sample CSV</a>
      </div>
    </Dialog>
  );
}
