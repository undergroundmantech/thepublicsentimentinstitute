"use client";
// A 2027 governor race in the same format as a 2028 state page: the state as a 3D paper slab beside its name and
// rating, the matchup chips, a duel bar between the two nominees, the counties drawn in under a pencil outline with
// the hovered county lifting off the page, 100 simulated elections, the margin's range, the biggest counties and the
// primaries. The geometry is the 2028 forecast's own; every county carries the 2027 model's margin for each matchup.
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { useBoil, useInView, washColor, washInk } from "@/onpoint-sketchbook/react/SketchMap";
import Toon from "@/app/majority-tracker/Toon";
import { fmtMg, fmtPct, last } from "@/app/2028/lib";
import { RATE, rateOf } from "@/app/2028/rate28";
import CrHero from "@/app/components/cr/CrHero";
import { CountyBoard } from "@/app/onpoint/ui/CountyMap";
import { fmtInt, fmtMargin } from "@/app/onpoint/lib/ratings";

export type C27 = { f: string; n: string; d: string; votes: number; m24: number | null; m: Record<string, number> };
export type P27 = { id: string; r: string; d: string; p: number; pR: number; margin: number };
type Top = { name: string; win: number; party: "R" | "D" | "I" };
const fmtV = (n: number) => Math.round(n).toLocaleString("en-US");

export default function State27({ name, code, general, incumbent, outline, box, counties, pairs, spread, prim, unit }:
  { name: string; code: string; general: string; incumbent: string; outline: string; box: [number, number, number, number]; counties: C27[]; pairs: P27[]; spread: number; prim: { R: Top[]; D: Top[] }; unit: string }) {
  const [sel, setSel] = useState(pairs[0].id);
  const [hov, setHov] = useState<{ f: string; x: number; y: number } | null>(null);
  const [lit, setLit] = useState<string | null>(null);
  const [mode, setMode] = useState<"m" | "s">("m");
  const p = pairs.find((x) => x.id === sel) ?? pairs[0];
  const rt = RATE[rateOf(p.margin)];

  const res = useMemo(() => {
    let D = 0, R = 0; const cty = new Map<string, { D: number; R: number; m: number; t: number }>();
    for (const c of counties) { const m = c.m[p.id] ?? 0; const d = (c.votes * (1 - m / 100)) / 2, r = c.votes - d; D += d; R += r; cty.set(c.f, { D: d, R: r, m, t: c.votes }); }
    return { D, R, T: D + R, cty };
  }, [counties, p.id]);
  const big = useMemo(() => [...counties].sort((a, b) => b.votes - a.votes).slice(0, 8), [counties]);
  const mapBox = useRef<HTMLElement>(null);
  const go = useInView(mapBox); useBoil(mapBox);

  const [x, y, w, h] = box; const pad = Math.max(w, h) * 0.06;
  const vb = `${x - pad} ${y - pad} ${w + 2 * pad} ${h + 2 * pad}`;
  const rWin = p.pR >= 0.5, pW = rWin ? p.pR : 1 - p.pR;
  const W = rWin ? last(p.r) : last(p.d), L = rWin ? last(p.d) : last(p.r);
  const lo = p.margin - spread, hi = p.margin + spread;
  const dSh = res.D / res.T, rSh = res.R / res.T;
  const nD = Math.round((1 - p.pR) * 100);
  const S = 25, pos = (m: number) => Math.max(0, Math.min(100, ((m + S) / (2 * S)) * 100));
  const plural = unit === "Parish" ? "parishes" : "counties";

  return (
    <div className="s28">
      <CrHero
        eyebrow={<>The 2027 governors · {general}</>}
        title={name}
        lede={<>{incumbent}. {W} wins in {fmtPct(pW)} of runs against {L}. Pick any other pairing and every {unit === "Parish" ? "parish" : "county"} reruns.</>}
        stats={[
          { k: "Rating", v: rt.label, color: rt.text ?? rt.color, sub: <>{last(p.d)} against {last(p.r)}</> },
          { k: "Projected margin", v: fmtMg(p.margin), tone: p.margin <= 0 ? "d" : "r", sub: "leaned" },
          { k: `${W} wins`, v: fmtPct(pW), tone: p.margin <= 0 ? "d" : "r", sub: "of runs" },
        ]} />

      <div className="s28-mu" role="group" aria-label="Matchup">
        {pairs.map((q) => <button key={q.id} type="button" aria-pressed={q.id === sel} className={q.id === sel ? "on" : ""} onClick={() => setSel(q.id)}>{last(q.d)} v {last(q.r)}<em>{fmtPct(q.p)}</em></button>)}
      </div>

      <section className="s28-duel" aria-label="Projected vote">
        <div className={`s28-who d${!rWin ? " won" : ""}`}>
          <Toon name={p.d} side="D" size={96} className="s28-face" uid="g" />
          <div><b>{p.d}</b><span>Democrat · {fmtV(res.D)} votes</span>{!rWin ? <em>Favored</em> : null}</div>
        </div>
        <div className="s28-bar" role="img" aria-label={`${last(p.d)} ${(dSh * 100).toFixed(1)}%, ${last(p.r)} ${(rSh * 100).toFixed(1)}%`}>
          <i className="d" style={{ flexGrow: dSh }}><b>{(dSh * 100).toFixed(1)}%</b></i>
          <i className="r" style={{ flexGrow: rSh }}><b>{(rSh * 100).toFixed(1)}%</b></i>
          <span className="half" />
        </div>
        <div className={`s28-who r${rWin ? " won" : ""}`}>
          <div><b>{p.r}</b><span>Republican · {fmtV(res.R)} votes</span>{rWin ? <em>Favored</em> : null}</div>
          <Toon name={p.r} side="R" size={96} className="s28-face" uid="g" />
        </div>
        <p className="s28-oth">{fmtPct(p.p)} chance this is the November matchup · {fmtV(res.T)} votes expected</p>
      </section>

      <div className="s28-grid">
        <section ref={mapBox} className={`s28-map ${go ? "sk-map-go" : "sk-map-wait"}`} aria-label={`${name} by ${unit.toLowerCase()}`} onMouseLeave={() => setHov(null)}>
          <div className="h28-modes s">
            <div className="sk-seg" role="radiogroup" aria-label={`Color the ${plural} by`}>
              {([["m", "Margin"], ["s", "Change from 2024"]] as ["m" | "s", string][]).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={mode === k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{l}</button>)}
            </div>
            <span className="h28-closest">{counties.length} {plural} · hover any one for its vote</span>
          </div>
          <CountyBoard shapes={counties} viewBox={vb} shift={mode === "s"} animKey={`${mode}|${sel}`} lit={lit} focus={big[0]?.f} focusLabel={big[0] ? `${big[0].n}, the most votes` : undefined}
            label={`${name} 2027 governor forecast by ${unit.toLowerCase()}`} unit={plural}
            margin={(f) => { const r = res.cty.get(f); const c = counties.find((q) => q.f === f); if (!r || !c) return null; return mode === "s" ? (c.m24 != null ? r.m - c.m24 : null) : r.m; }}
            tip={(f) => { const r = res.cty.get(f); const c = counties.find((q) => q.f === f); if (!r || !c) return null; return { title: `${c.n}, ${code}`, rows: [[last(p.d), `${fmtInt(r.D)} · ${((r.D / r.t) * 100).toFixed(1)}%`], [last(p.r), `${fmtInt(r.R)} · ${((r.R / r.t) * 100).toFixed(1)}%`], ["Margin", fmtMargin(r.m)], ...(c.m24 != null ? [["In 2024", fmtMargin(c.m24)] as [string, string]] : []), ["Votes", fmtInt(r.t)]] }; }} />
        </section>

        <aside className="s28-side">
          <section className="s28-card" aria-labelledby="g27-sims">
            <h2 id="g27-sims">100 simulated elections</h2>
            <div key={p.id} className="s28-dots" role="img" aria-label={`${last(p.d)} wins ${nD} of 100, ${last(p.r)} wins ${100 - nD}`}>
              {Array.from({ length: 100 }, (_, i) => <i key={i} className={i < nD ? "d" : "r"} style={{ "--i": i } as CSSProperties} />)}
            </div>
            <p className="s28-dl"><b className="d">{last(p.d)} {nD}</b><b className="r">{100 - nD} {last(p.r)}</b></p>
            <p className="s28-say">{pW >= 0.95 ? `${W} wins almost every time.` : pW >= 0.8 ? `${W} wins most of the time, but ${L} takes it in about ${Math.round((1 - pW) * 100)} of 100.` : pW >= 0.6 ? `${W} is ahead, and ${L} wins about ${Math.round((1 - pW) * 100)} of 100.` : "Close to a coin flip."}</p>
          </section>
          <section className="s28-card" aria-labelledby="g27-rng">
            <h2 id="g27-rng">Where the margin could land</h2>
            <div className="s28-strip" aria-hidden="true">
              <span className="z" style={{ left: "50%" }} />
              <span className="band" style={{ left: `${pos(lo)}%`, width: `${pos(hi) - pos(lo)}%` }} />
              <span className="pt" style={{ left: `${pos(p.margin)}%`, background: rt.color }} />
            </div>
            <p className="s28-ends"><span>D +{S}</span><span>Even</span><span>R +{S}</span></p>
            <p className="s28-say">8 in 10 runs land between <b>{fmtMg(lo)}</b> and <b>{fmtMg(hi)}</b>.</p>
          </section>
          <section className="s28-card" aria-labelledby="g27-big">
            <h2 id="g27-big">The biggest {plural}</h2>
            <ul className="s28-big">
              {big.map((c) => { const r = res.cty.get(c.f)!; return <li key={c.f} onMouseEnter={() => setLit(c.f)} onMouseLeave={() => setLit(null)} className={lit === c.f ? "on" : undefined}><span className="n">{c.n.replace(/ Parish$/, "")}</span><span className="v">{fmtV(r.t)}</span><span className="m" style={{ background: washColor(r.m), color: washInk(r.m) }}>{fmtMg(r.m)}</span></li>; })}
            </ul>
          </section>
          <section className="s28-card" aria-labelledby="g27-prim">
            <h2 id="g27-prim">{name}&apos;s {code === "LA" ? "open primary" : "primaries"}</h2>
            {(["D", "R"] as const).map((k) => { const s = prim[k]; return s.length ? (
              <div key={k} className="s28-pm">
                <span className="h">{code === "LA" ? (k === "D" ? "Democrats" : "Republicans") : k === "D" ? "Democratic" : "Republican"}</span>
                {s.slice(0, 4).map((c) => <div key={c.name} className="row"><Toon name={c.name} side={k} size={28} uid="q" /><span className="n">{c.name}</span><span className="bar"><i style={{ width: `${c.win * 100}%`, background: k === "D" ? "#1f3fd1" : "#d42a2a" }} /></span><b>{fmtPct(c.win)}</b></div>)}
              </div>
            ) : null; })}
          </section>
        </aside>
      </div>
    </div>
  );
}
