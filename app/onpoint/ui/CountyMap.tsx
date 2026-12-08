"use client";
// County maps for any state in public/onpoint/maps/counties. Shades by margin, six steps a side, or by shift from
// the previous election for the same office. Pass tilt for the 3D desk look.
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { loadCounties, rowMargin, type CountyFile, type CountyRow, type RaceRes } from "../lib/data";
import { RAMP_STEPS, fmtInt, fmtMargin, marginFill } from "../lib/ratings";
import { Tip, TipRow } from "./Tooltip";

export type Office = "pres" | "sen" | "gov";
const OFFICE: Record<Office, string> = { pres: "President", sen: "Senate", gov: "Governor" };

export function useCounties(st: string) {
  const [f, setF] = useState<CountyFile | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { setF(null); setErr(false); loadCounties(st).then(setF).catch(() => setErr(true)); }, [st]);
  return { f, err };
}

export function MarginRamp({ shift = false }: { shift?: boolean }) {
  const d = [...RAMP_STEPS].reverse().map((s, i) => <i key={`d${i}`} style={{ background: `var(--op-dm${6 - i})` }} title={`D ${s}+`} />);
  const r = RAMP_STEPS.map((s, i) => <i key={`r${i}`} style={{ background: `var(--op-rm${i + 1})` }} title={`R ${s}`} />);
  return <span className="op-ramp" aria-label="Margin key"><b>{shift ? "Bluer" : "D+45"}</b>{d}<i style={{ background: "var(--op-dm1)" }} /><i style={{ background: "var(--op-rm1)" }} />{r}<b>{shift ? "Redder" : "R+45"}</b></span>;
}

export default function CountyMap({ st, office = "pres", year = "2024", shade = "margin", tilt = false, sweep = true, onRace }: {
  st: string; office?: Office; year?: string; shade?: "margin" | "shift"; tilt?: boolean; sweep?: boolean; onRace?: (r: RaceRes | null) => void;
}) {
  const { f, err } = useCounties(st);
  const [hov, setHov] = useState<{ i: number; x: number; y: number } | null>(null);
  const race = f?.res[office]?.[year] ?? null;
  const prevYear = useMemo(() => {
    const ys = Object.keys(f?.res[office] ?? {}).sort();
    const i = ys.indexOf(year); return i > 0 ? ys[i - 1] : null;
  }, [f, office, year]);
  const prev = prevYear ? f?.res[office]?.[prevYear] ?? null : null;
  const byFips = useMemo(() => {
    const m = new Map<string, { now: number | null; was: number | null; row?: CountyRow }>();
    race?.u.forEach((row) => m.set(row[0], { now: rowMargin(race, row), was: null, row }));
    prev?.u.forEach((row) => { const e = m.get(row[0]); if (e) e.was = rowMargin(prev, row); });
    return m;
  }, [race, prev]);
  useEffect(() => { onRace?.(race); }, [race, onRace]);

  if (err) return <p className="op-note">County data for {st} is not on file yet.</p>;
  if (!f) return <div style={{ aspectRatio: "1.3" }} aria-busy="true" />;
  // vb is the state box as x0, y0, x1, y1
  const [vx, vy, x1, y1] = f.vb, vw = x1 - vx, vh = y1 - vy;
  const fill = (fips: string) => {
    const e = byFips.get(fips); if (!e || e.now == null) return "var(--op-nodata)";
    if (shade === "shift") return e.was == null ? "var(--op-nodata)" : marginFill((e.now - e.was) * 3);
    return marginFill(e.now);
  };
  const h = hov ? f.c[hov.i] : null;
  const he = h ? byFips.get(h[0]) : null;

  return (
    <div style={{ position: "relative" }}>
      <svg className={`op-cmap ${tilt ? "is-tilt op-lift" : ""} ${sweep ? "is-sweep" : ""}`} viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img"
        aria-label={`${st} ${OFFICE[office]} ${year} by county`} onMouseLeave={() => setHov(null)}>
        {f.c.map(([fips, name, d], i) => (
          <path key={fips} d={d} className={`cty ${byFips.get(fips)?.now == null ? "is-nodata" : ""}`} fill={fill(fips)}
            style={{ "--d": `${Math.min(900, i * 6)}ms` } as CSSProperties}
            onMouseMove={(e) => setHov({ i, x: e.clientX, y: e.clientY })}><title>{name}</title></path>
        ))}
        {h ? <path className="chov" d={h[2]} /> : null}
      </svg>
      {hov && h && race ? (
        <Tip x={hov.x} y={hov.y} title={`${h[1]} County`}>
          {he?.row ? (
            <>
              <TipRow k={race.a[0]} v={`${fmtInt(he.row[1])} · ${((he.row[1] / he.row[3]) * 100).toFixed(1)}%`} />
              <TipRow k={race.b[0]} v={`${fmtInt(he.row[2])} · ${((he.row[2] / he.row[3]) * 100).toFixed(1)}%`} />
              <TipRow k="Margin" v={fmtMargin(he.now)} />
              {he.was != null ? <TipRow k={`Shift from ${prevYear}`} v={`${he.now! - he.was < 0 ? "D" : "R"} ${Math.abs(he.now! - he.was).toFixed(1)}`} /> : null}
              <TipRow k="Votes" v={fmtInt(he.row[3])} />
            </>
          ) : <TipRow k="Result" v="Not on file" />}
        </Tip>
      ) : null}
    </div>
  );
}

/** The statewide result as candidate cards and bars, summed from the county file. */
export function RaceResult({ race, called = true }: { race: RaceRes | null; called?: boolean }) {
  if (!race) return null;
  const [a, b, tot] = race.t;
  const rows = ([[race.a, a], [race.b, b]] as const).map(([[name, p], v]) => ({ name, p, v, pct: (v / tot) * 100 })).sort((x, y) => y.v - x.v);
  return (
    <div className="op-stack">
      <div className="op-cands">
        {rows.map((r, i) => (
          <div key={r.name} className={`op-cand ${i === 0 && called ? "is-win" : ""}`} data-p={r.p}>
            <small>{r.p === "D" ? "Democrat" : r.p === "R" ? "Republican" : "Independent"}</small>
            <b>{r.name}</b>
            <span className="pct">{r.pct.toFixed(1)}%</span>
            <small>{fmtInt(r.v)} votes</small>
          </div>
        ))}
      </div>
      <div className="op-resbars">
        {rows.map((r) => (
          <div key={r.name} className="op-resbar"><span>{r.name}</span>
            <span className="t"><i style={{ width: `${r.pct}%`, background: r.p === "D" ? "var(--op-d2)" : r.p === "R" ? "var(--op-r2)" : "var(--op-ind)" }} /></span>
            <span className="v">{r.pct.toFixed(1)}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ---------- v5: the county board, for any county map on the site ---------- */
type Shape = { f: string; n: string; d: string };
const firstX = (d: string) => { const m = /M\s*(-?[\d.]+)/i.exec(d); return m ? parseFloat(m[1]) : 0; };

/** Any county map in the new look: the Map Maker ramp, tilted on a lit pedestal with the stacked shadow and the gloss
 *  bevel, hairline navy borders, counties sweeping in west to east, the hovered county lifting under the tip card,
 *  a zoom inset on the biggest county and the margin key. The page hands in its own shapes and its own live margins,
 *  so a forecast map and a results map look the same. Margins are Republican minus Democratic, leaned. */
export function CountyBoard({ shapes, viewBox, margin, shift, tip, lit, focus, focusLabel, label, unit = "counties", animKey = "", pedestal = true }: {
  shapes: Shape[]; viewBox: string; margin: (fips: string) => number | null | undefined; shift?: boolean;
  tip?: (fips: string) => { title: string; rows: [string, string][] } | null; lit?: string | null;
  focus?: string | null; focusLabel?: string; label: string; unit?: string; animKey?: string; pedestal?: boolean;
}) {
  const [hov, setHov] = useState<{ f: string; x: number; y: number } | null>(null);
  const [vx, , vw] = useMemo(() => viewBox.split(/\s+/).map(Number), [viewBox]);
  const delay = (d: string) => `${Math.round(Math.max(0, Math.min(1, (firstX(d) - vx) / (vw || 1))) * 900)}ms`;
  const up = hov?.f ?? lit ?? null;
  const upShape = up ? shapes.find((s) => s.f === up) : null;
  const t = hov && tip ? tip(hov.f) : null;
  // the inset frames the focus county, measured once it is drawn
  const [box, setBox] = useState<string | null>(null);
  const fShape = focus ? shapes.find((s) => s.f === focus) : null;
  const measure = useCallback((el: SVGPathElement | null) => {
    if (!el) return;
    try { const b = el.getBBox(); const pad = Math.max(b.width, b.height) * 0.9; setBox(`${b.x - pad} ${b.y - pad} ${b.width + 2 * pad} ${b.height + 2 * pad}`); } catch { /* not drawn yet */ }
  }, []);
  const fill = (f: string) => { const m = margin(f); return marginFill(m == null ? null : shift ? m * 3 : m); };

  return (
    <div className="op-cboard">
      <div className={pedestal ? "op-cstage" : undefined} style={{ position: "relative" }}>
        <svg key={animKey} className="op-cmap is-tilt is-sweep" viewBox={viewBox} role="img" aria-label={label} onMouseLeave={() => setHov(null)}>
          {shapes.map((s) => (
            <path key={s.f} d={s.d} className="cty" fill={fill(s.f)} style={{ "--d": delay(s.d) } as CSSProperties}
              ref={focus === s.f ? measure : undefined}
              onMouseMove={(e) => setHov({ f: s.f, x: e.clientX, y: e.clientY })}><title>{s.n}</title></path>
          ))}
          {upShape ? <path className="chov" d={upShape.d} fill={fill(upShape.f)} /> : null}
        </svg>
      </div>
      <div className="op-cfoot">
        {fShape && box ? (
          <figure className="op-cfig" aria-hidden="true">
            <div className="op-cinset">
              <svg viewBox={box}>
                {shapes.map((s) => <path key={s.f} d={s.d} fill={fill(s.f)} stroke="#0b1020" strokeWidth={s.f === focus ? 2 : 0.6} vectorEffect="non-scaling-stroke" opacity={s.f === focus ? 1 : 0.55} />)}
                <path d={fShape.d} fill="none" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <figcaption className="op-cinset__cap">{focusLabel ?? fShape.n}</figcaption>
          </figure>
        ) : null}
        <div className="op-cfoot__k"><MarginRamp shift={shift} /><span className="op-note">{shapes.length.toLocaleString("en-US")} {unit}. Hover any one for its numbers.</span></div>
      </div>
      {hov && t ? <Tip x={hov.x} y={hov.y} title={t.title}>{t.rows.map(([k, v]) => <TipRow key={k} k={k} v={v} />)}</Tip> : null}
    </div>
  );
}
