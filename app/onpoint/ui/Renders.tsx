"use client";
// v3 renders: 3D objects drawn in CSS and SVG. Gold and chrome only, party colors only where they carry data.
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { rowMargin } from "../lib/data";
import { marginFill } from "../lib/ratings";
import { useCounties, type Office } from "./CountyMap";

type V = CSSProperties & Record<`--${string}`, string | number>;

export const Sphere = ({ size = 220, tone = "gold", style }: { size?: number; tone?: "gold" | "chrome" | "navy" | "brand"; style?: CSSProperties }) =>
  <div className={`op-obj op-sphere ${tone === "gold" ? "" : `op-sphere--${tone}`}`} style={{ "--sz": `${size}px`, ...style } as V} aria-hidden="true" />;

export const Torus = ({ size = 240, thick = 30, tilt = -18, style }: { size?: number; thick?: number; tilt?: number; style?: CSSProperties }) =>
  <div className="op-obj op-torus" style={{ "--sz": `${size}px`, "--t": `${thick}%`, "--rz": `${tilt}deg`, ...style } as V} aria-hidden="true"><i /><i /><i /></div>;

export const Spark = ({ size = 22, ink = false, style }: { size?: number; ink?: boolean; style?: CSSProperties }) =>
  <span className={`op-spark ${ink ? "op-spark--ink" : ""}`} style={{ "--sz": `${size}px`, ...style } as V} aria-hidden="true" />;

/** Gold light trails that swirl around whatever sits under them. Each trail is drawn three times: haze, trail, core. */
export function Ribbons({ seed = 0, tone = "gold" }: { seed?: number; tone?: "gold" | "chrome" }) {
  const id = `opr${useId().replace(/:/g, "")}`;
  const paths = [
    "M40 420 C 160 260, 420 520, 560 300 S 380 80, 250 200 S 330 470, 590 520",
    "M20 300 C 180 120, 470 220, 520 380 S 260 560, 120 430",
    "M110 560 C 260 470, 520 470, 580 200",
  ];
  const c1 = tone === "gold" ? "#fff3c9" : "#ffffff", c2 = tone === "gold" ? "#e8c66a" : "#aeb4c4", c3 = tone === "gold" ? "#9c6a12" : "#4a4f5e";
  return (
    <svg className="op-ribbons" viewBox="0 0 600 600" aria-hidden="true" style={{ transform: seed ? `rotate(${seed * 37}deg)` : undefined }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c3} stopOpacity="0" /><stop offset=".3" stopColor={c2} /><stop offset=".55" stopColor={c1} /><stop offset=".8" stopColor={c2} /><stop offset="1" stopColor={c3} stopOpacity="0" />
        </linearGradient>
      </defs>
      {paths.map((d, i) => (
        <g key={i} style={{ animationDelay: `${i * 0.25}s` } as CSSProperties}>
          <path d={d} className="r-haze" stroke={`url(#${id})`} strokeWidth={34 - i * 8} />
          <path d={d} className="r-trail" stroke={`url(#${id})`} strokeWidth={14 - i * 3} transform="translate(-10 8)" />
          <path d={d} className="r-core" stroke={`url(#${id})`} strokeWidth={5 - i} style={{ "--len": 1600, animationDelay: `${i * 0.25}s` } as V} />
        </g>
      ))}
    </svg>
  );
}

/** The metal swoosh for service and work cards. */
export function ChromeWave({ tone = "chrome", flip = false }: { tone?: "chrome" | "gold"; flip?: boolean }) {
  const id = `opw${useId().replace(/:/g, "")}`;
  const stops = tone === "gold" ? ["#2a1a04", "#e8c66a", "#5a3a08", "#fff3c9", "#3a2606"] : ["#07080c", "#e9ecf5", "#3b3f4c", "#f7f7fb", "#14161d"];
  return (
    <svg className="op-wave" viewBox="0 0 400 140" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2=".4">{stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}</linearGradient></defs>
      <path d="M0 110 C 70 40, 150 150, 230 70 S 360 10, 400 60 L400 140 L0 140Z" fill={`url(#${id})`} />
      <path d="M0 120 C 80 70, 160 160, 240 95 S 360 50, 400 85" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
    </svg>
  );
}

/** A state's counties wrapped on a planet with reticles, a dashed orbit and a zoom inset on one county. */
export function Planet({ st = "TX", office = "sen", year = "2026", focus, label }: { st?: string; office?: Office; year?: string; focus?: string; label?: string }) {
  const { f } = useCounties(st);
  const race = f?.res[office]?.[year] ?? null;
  const fills = useMemo(() => {
    const m = new Map<string, string>();
    race?.u.forEach((row) => m.set(row[0], marginFill(rowMargin(race, row))));
    return m;
  }, [race]);
  const ref = useRef<SVGPathElement>(null);
  const [box, setBox] = useState<string | null>(null);
  // the zoom inset shows the focus county, or the county that cast the most votes
  const big = race ? race.u.reduce((m, r) => (r[3] > m[3] ? r : m), race.u[0])?.[0] : undefined;
  const target = f ? f.c.find((c) => c[0] === (focus ?? big)) ?? f.c[0] : null;
  useLayoutEffect(() => {
    const p = ref.current; if (!p) return;
    const b = p.getBBox(); const pad = Math.max(b.width, b.height) * 0.9;
    setBox(`${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
  }, [target]);
  if (!f) return <div className="op-planet" aria-busy="true" />;
  const [x0, y0, x1, y1] = f.vb, w = x1 - x0, h = y1 - y0, s = Math.max(w, h);
  const vb = `${x0 + w / 2 - s / 2} ${y0 + h / 2 - s / 2} ${s} ${s}`;
  const draw = (hi?: string) => f.c.map(([fips, , d]) => <path key={fips} d={d} fill={fills.get(fips) ?? "var(--op-nodata)"} stroke="#0a0d17" strokeWidth={s / 900} strokeOpacity={hi && fips !== hi ? .6 : 1} />);
  return (
    <div className="op-planet" role="img" aria-label={`${st} counties, ${year}`}>
      <div className="op-planet__ring" />
      <div className="op-planet__globe">
        <svg viewBox={vb} className="op-planet__map">{draw()}{target ? <path ref={ref} d={target[2]} fill="none" stroke="#fff" strokeWidth={s / 300} /> : null}</svg>
      </div>
      <div className="op-planet__shade" />
      <span className="op-reticle" style={{ "--x": "34%", "--y": "28%" } as V} />
      <span className="op-reticle" style={{ "--x": "72%", "--y": "58%" } as V} />
      {box && target ? (
        <>
          <div className="op-inset"><svg viewBox={box}>{draw(target[0])}<path d={target[2]} fill="none" stroke="#fff" strokeWidth={s / 260} /></svg></div>
          <span className="op-inset__label">{label ?? `${target[1]} County`}</span>
        </>
      ) : null}
    </div>
  );
}
