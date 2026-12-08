"use client";
// Polling average chart: the average as thick lines, each poll as a faint dot, events as gold rules, a crosshair
// readout on hover. depth puts it on the tilted 3D plate with an extruded ribbon, a cast shadow and a floor reflection.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type SeriesParty = "D" | "R" | "I" | "A" | "X" | "N";
export type Series = { name: string; party: SeriesParty; points: { t: string; v: number }[] };
export type Poll = { t: string; pollster?: string; vals: Record<string, number> };
export type ChartEvent = { t: string; label: string };

const COLOR: Record<SeriesParty, string> = { D: "var(--op-line-d)", R: "var(--op-line-r)", I: "var(--op-line-i)", A: "var(--op-approve)", X: "var(--op-disapprove)", N: "var(--op-gold)" };
const ms = (t: string) => new Date(t + (t.length === 10 ? "T12:00:00" : "")).getTime();
const P = { l: 38, r: 54, t: 14, b: 26 };
const fmtD = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function AverageChart({ series, polls = [], events = [], height = 300, depth = false }: { series: Series[]; polls?: Poll[]; events?: ChartEvent[]; height?: number; depth?: boolean }) {
  const [ref, W] = useWidth<HTMLDivElement>();
  const [hi, setHi] = useState<number | null>(null);
  const H = height;
  const g = useMemo(() => {
    const all = series.flatMap((s) => s.points);
    if (!all.length || W < 120) return null;
    const t0 = Math.min(...all.map((p) => ms(p.t))), t1 = Math.max(...all.map((p) => ms(p.t)));
    const vs = [...all.map((p) => p.v), ...polls.flatMap((p) => Object.values(p.vals))];
    const lo = Math.floor(Math.min(...vs) - 2), hiV = Math.ceil(Math.max(...vs) + 2);
    const x = (t: number) => P.l + ((t - t0) / Math.max(1, t1 - t0)) * (W - P.l - P.r);
    const y = (v: number) => P.t + (1 - (v - lo) / Math.max(1, hiV - lo)) * (H - P.t - P.b);
    const ticksY: number[] = []; const step = hiV - lo > 20 ? 10 : 5;
    for (let v = Math.ceil(lo / step) * step; v <= hiV; v += step) ticksY.push(v);
    const ticksX: number[] = []; const n = Math.max(2, Math.floor((W - P.l - P.r) / 110));
    for (let i = 0; i <= n; i++) ticksX.push(t0 + ((t1 - t0) * i) / n);
    const paths = series.map((s) => s.points.map((p, i) => `${i ? "L" : "M"}${x(ms(p.t)).toFixed(1)},${y(p.v).toFixed(1)}`).join(""));
    return { x, y, t0, t1, ticksY, ticksX, paths };
  }, [series, polls, W, H]);

  const base = series[0]?.points ?? [];
  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    if (!g) return;
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const t = g.t0 + ((e.clientX - r.left) / r.width) * (g.t1 - g.t0);
    let best = 0; base.forEach((p, i) => { if (Math.abs(ms(p.t) - t) < Math.abs(ms(base[best].t) - t)) best = i; });
    setHi(best);
  };

  const lines = (cls: string) => g ? series.map((s, i) => <path key={s.name + cls} className={`ln ${cls}`} d={g.paths[i]} stroke={COLOR[s.party]} style={{ "--len": 4000 } as CSSProperties} />) : null;
  const svg = (mirror = false) => g ? (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role={mirror ? undefined : "img"} aria-hidden={mirror || undefined}
      aria-label={mirror ? undefined : `Polling average, ${series.map((s) => `${s.name} ${s.points.at(-1)?.v.toFixed(1)}`).join(", ")}`}>
      {!mirror ? (
        <g className="ax">
          {g.ticksY.map((v) => <g key={v}><line x1={P.l} x2={W - P.r} y1={g.y(v)} y2={g.y(v)} /><text x={P.l - 8} y={g.y(v) + 4} textAnchor="end">{v}</text></g>)}
          {g.ticksX.map((t) => <text key={t} x={g.x(t)} y={H - 6} textAnchor="middle">{fmtD(t)}</text>)}
        </g>
      ) : null}
      {!mirror ? events.map((ev) => <g key={ev.t} className="ev"><line x1={g.x(ms(ev.t))} x2={g.x(ms(ev.t))} y1={P.t} y2={H - P.b} /><text x={g.x(ms(ev.t)) + 5} y={P.t + 10}>{ev.label}</text></g>) : null}
      {!mirror ? polls.flatMap((p, i) => series.map((s) => p.vals[s.name] == null ? null : <circle key={`${i}${s.name}`} className="dot" cx={g.x(ms(p.t))} cy={g.y(p.vals[s.name])} r="3.5" fill={COLOR[s.party]}><title>{`${p.pollster ?? "Poll"}: ${s.name} ${p.vals[s.name]}`}</title></circle>)) : null}
      {depth && !mirror ? <g>{lines("ln-shadow")}{lines("ln-side")}</g> : null}
      {lines("")}
      {!mirror ? series.map((s) => { const last = s.points.at(-1); return last ? <text key={s.name} x={W - P.r + 8} y={g.y(last.v) + 5} style={{ font: "900 18px var(--op-font-d)" }} fill={COLOR[s.party]}>{last.v.toFixed(1)}</text> : null; }) : null}
      {!mirror && hi != null && base[hi] ? (
        <g>
          <line className="xh" x1={g.x(ms(base[hi].t))} x2={g.x(ms(base[hi].t))} y1={P.t} y2={H - P.b} />
          {series.map((s) => { const p = s.points[hi]; return p ? <circle key={s.name} className="hd" cx={g.x(ms(p.t))} cy={g.y(p.v)} r="6" fill={COLOR[s.party]} /> : null; })}
        </g>
      ) : null}
      {!mirror ? <rect x={P.l} y={0} width={Math.max(0, W - P.l - P.r)} height={H} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHi(null)} /> : null}
    </svg>
  ) : null;

  const read = hi != null && base[hi] ? (
    <div className="op-row" style={{ gap: 14, minHeight: 22 }}>
      <span className="op-note">{fmtD(ms(base[hi].t))}</span>
      {series.map((s) => s.points[hi] ? <span key={s.name} className="op-mono" style={{ color: COLOR[s.party], fontWeight: 700 }}>{s.name} {s.points[hi].v.toFixed(1)}</span> : null)}
    </div>
  ) : <div style={{ minHeight: 22 }} className="op-note">Hover the chart for any day</div>;

  const chart = <div ref={ref} className="op-chart is-draw" style={{ height: H }}>{svg()}</div>;
  if (!depth) return <div className="op-stack" style={{ gap: 6 }}>{read}{chart}</div>;
  return (
    <div className="op-avg3d">
      <div className="op-avg3d__plate">{read}{chart}</div>
      <div className="op-avg3d__mirror" aria-hidden="true">{svg(true)}</div>
    </div>
  );
}

/** The full average card: leader and margin, each value, then the chart. */
export default function PollingAverage({ title, eyebrow, series, polls, events, depth = false, note }: { title: string; eyebrow?: string; series: Series[]; polls?: Poll[]; events?: ChartEvent[]; depth?: boolean; note?: string }) {
  const last = series.map((s) => ({ s, v: s.points.at(-1)?.v ?? 0 })).sort((a, b) => b.v - a.v);
  const lead = last[0], second = last[1];
  const gap = lead && second ? lead.v - second.v : 0;
  return (
    <article className="op-card op-avg">
      <div className="op-avg__top">
        <div className="op-stack" style={{ gap: 6 }}>
          {eyebrow ? <span className="op-eye op-eye--gold">{eyebrow}</span> : null}
          <h3 className="op-card__t">{title}</h3>
          {lead ? <div className="op-avg__lead"><b style={{ color: COLOR[lead.s.party] }}>{lead.s.name} +{gap.toFixed(1)}</b><span>AVERAGE, LEANED</span></div> : null}
        </div>
        <div className="op-avg__vals">
          {last.map(({ s, v }) => <div key={s.name} className="op-avg__val" style={{ borderLeftColor: COLOR[s.party] }}><small>{s.name}</small><b>{v.toFixed(1)}</b></div>)}
        </div>
      </div>
      <AverageChart series={series} polls={polls} events={events} depth={depth} />
      {note ? <p className="op-note">{note}</p> : null}
    </article>
  );
}
