"use client";
// The On Point US map, from the Map Maker: tilted 20 degrees, extruded with hard shadows, pale for close and deep
// for safe, tan toss ups, gray where there is no race. Labels carry electoral votes.
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { loadUs, type UsData } from "../lib/data";
import { CATS, CAT_NAME, RATING_TO_CAT, catFill, catFlat, catLight, classify, fmtMargin, type Cat } from "../lib/ratings";
import { MapDefs, Tip, TipRow } from "./Tooltip";

export type MapSource = "model" | "result2024" | "senate" | "governor";
export type Tally = { D: number; R: number; T: number; by: Record<Cat, number>; total: number; target: number; holdD: number; holdR: number; unit: string };

const SMALL = new Set(["VT", "NH", "MA", "RI", "CT", "NJ", "DE", "MD", "DC"]);

export function ratingsFor(u: UsData, src: MapSource): Record<string, Cat> {
  const out: Record<string, Cat> = {};
  if (src === "model" || src === "result2024") {
    [...u.states, ...u.extra].forEach((s) => { out[s.st] = classify(src === "model" ? s.m28 : s.m24); });
  } else {
    const seats = src === "senate" ? u.senate.seats : u.gov.seats;
    u.states.forEach((s) => { out[s.st] = "X"; });
    seats.forEach((s) => { out[s.st] = src === "senate" ? (RATING_TO_CAT[s.rating ?? ""] ?? classify(s.est != null ? -s.est : null)) : classify(s.last ?? null); });
  }
  return out;
}

export function tallyFor(u: UsData, src: MapSource, r: Record<string, Cat>): Tally {
  const by = Object.fromEntries([...CATS, "X"].map((c) => [c, 0])) as Record<Cat, number>;
  const pres = src === "model" || src === "result2024";
  const units = pres ? [...u.states, ...u.extra] : u.states;
  units.forEach((s) => { const c = r[s.st] ?? "X"; by[c] += pres ? s.ev : c === "X" ? 0 : 1; });
  const hold = src === "senate" ? u.senate : src === "governor" ? u.gov : { holdD: 0, holdR: 0 };
  const D = hold.holdD + by.D3 + by.D2 + by.D1 + by.D0, R = hold.holdR + by.R3 + by.R2 + by.R1 + by.R0;
  return { D, R, T: by.T, by, holdD: hold.holdD, holdR: hold.holdR, total: pres ? 538 : src === "senate" ? 100 : 50, target: pres ? 270 : src === "senate" ? 51 : 26, unit: pres ? "Electoral votes" : src === "senate" ? "Seats" : "Governors" };
}

// the sweep by margin: safe states land first, then likely, lean, tilt, and the toss ups last
const BY_MARGIN: Record<Cat, number> = { D3: 0, R3: 0, D2: 260, R2: 260, D1: 520, R1: 520, D0: 780, R0: 780, T: 1000, X: 0 };

export default function UsMap({ source = "model", ratings, margins, sweep = "lon", modelLabel = "On Point 2028 model", hrefs, labels = true, tilt = true, drop = true, selected, onSelect, onTally, className = "" }: {
  source?: MapSource; ratings?: Record<string, Cat>; labels?: boolean; tilt?: boolean; drop?: boolean;
  /** live margins by state, Republican minus Democratic, leaned. They set the ratings and the tip, so the map shows the site's own model */
  margins?: Record<string, number>; sweep?: "lon" | "margin"; modelLabel?: string; hrefs?: Record<string, string>;
  selected?: string | null; onSelect?: (st: string) => void; onTally?: (t: Tally) => void; className?: string;
}) {
  const [u, setU] = useState<UsData | null>(null);
  const [hov, setHov] = useState<{ st: string; x: number; y: number } | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { loadUs().then(setU).catch(() => setErr(true)); }, []);
  const r = useMemo(() => {
    if (!u) return {};
    if (ratings) return ratings;
    const base = ratingsFor(u, source);
    if (margins) for (const k of Object.keys(base)) base[k] = k in margins ? classify(margins[k]) : source === "model" ? base[k] : "X";
    return base;
  }, [u, ratings, margins, source]);
  useEffect(() => { if (u && onTally) onTally(tallyFor(u, source, r)); }, [u, r, source, onTally]);

  if (err) return <p className="op-note">The map could not load. Reload the page.</p>;
  if (!u) return <div className="op-mapbox" aria-busy="true" />;
  const [x0, y0, x1, y1] = u.bbox;
  const pres = source === "model" || source === "result2024";
  const seat = (st: string) => (source === "senate" ? u.senate.seats : u.gov.seats).find((s) => s.st === st);
  const hs = hov ? u.states.find((s) => s.st === hov.st) : null;

  return (
    <div className={`op-mapbox ${tilt ? "" : "op-mapbox--flat"} ${className}`}>
      <svg className={`op-usmap ${drop ? "is-drop" : ""}`} viewBox={[x0 - 6, y0 - 6, x1 - x0 + 12, y1 - y0 + 16].join(" ")} role="img"
        aria-label={`United States map, ${pres ? "president" : source}`} style={tilt ? undefined : { transform: "none" }}
        onMouseLeave={() => setHov(null)}>
        <MapDefs />
        <g filter="url(#op-lift)">
          {u.states.map((s) => {
            const c = r[s.st] ?? "X";
            return (
              <path key={s.st} d={s.d} className={`st ${c === "X" ? "is-off" : ""}`} fill={catFill(c)}
                style={{ "--d": `${sweep === "margin" ? BY_MARGIN[c] + Math.round((s.lx - x0) * 0.08) : Math.round((s.lx - x0) * 0.4)}ms` } as CSSProperties}
                onMouseMove={(e) => setHov({ st: s.st, x: e.clientX, y: e.clientY })}
                onClick={() => { if (c === "X") return; onSelect?.(s.st); const h = hrefs?.[s.st]; if (h) window.location.href = h; }}>
                <title>{s.name}</title>
              </path>
            );
          })}
        </g>
        {hs ? <path className="hov" d={hs.d} /> : null}
        {selected ? <path className="sel" d={u.states.find((s) => s.st === selected)?.d} /> : null}
        {labels ? u.states.filter((s) => !SMALL.has(s.st)).map((s) => {
          const c = r[s.st] ?? "X";
          return (
            <text key={s.st} x={s.lx} y={s.ly} className={`lbl ${c === "X" ? "is-off" : ""}`} fill={catLight(c) ? "var(--op-label-dark)" : "#fff"}>
              <tspan x={s.lx} dy={pres ? 0 : 6}>{s.st}</tspan>
              {pres ? <tspan x={s.lx} dy="13" className="ev">{s.ev}</tspan> : null}
            </text>
          );
        }) : null}
      </svg>
      {hov && hs ? (
        <Tip x={hov.x} y={hov.y} title={hs.name}>
          {pres ? <TipRow k="Electoral votes" v={hs.ev} /> : null}
          {pres || margins ? <TipRow k={modelLabel} v={fmtMargin(margins ? margins[hs.st] : hs.m28)} /> : null}
          {!pres && seat(hs.st) ? <TipRow k={source === "senate" ? "Senator" : "Governor"} v={seat(hs.st)?.name} /> : null}
          <TipRow k="2024 president" v={fmtMargin(hs.m24)} />
          <TipRow k="Rating" v={<span className="op-rate" style={{ background: catFlat(r[hs.st] ?? "X"), color: catLight(r[hs.st] ?? "X") ? "var(--op-label-dark)" : "#fff" }}>{r[hs.st] === "X" && !pres ? "No race" : CAT_NAME[r[hs.st] ?? "X"]}</span>} />
        </Tip>
      ) : null}
    </div>
  );
}
