"use client";
// The Impeachment Tracker chamber: all 100 seats of the Senate that sits in January 2027 as a hemicycle. Votes to
// convict fill from the left wall, votes to acquit from the right, firmest at the walls and least certain toward the
// middle. The line sits at the 67th seat, two thirds, so the gap between the convict side and the line is the number
// of senators still missing. Scenarios reseat the chamber live; every seat is a button with the senator's card.
// Styling comes from the Majority Tracker's sheet: convict takes the s-S seat class and acquit the s-V one, with
// this page's own colors set on .opp.mt.it.
import { useEffect, useMemo, useRef, useState } from "react";
import { CAND, PARTY, SWING, TIER, TIERS, type Pick, type Senator, type Tier } from "./data";
import Toon, { ToonG } from "@/app/majority-tracker/Toon";

type Mode = "proj" | "record" | "flipC" | "flipA";
const MODES: { k: Mode; label: string; note: string }[] = [
  { k: "proj", label: "Our projection", note: "Stated positions plus our estimate for everyone else." },
  { k: "record", label: "On record only", note: "Only senators who have said how they would vote. Everyone else waits in the aisle." },
  { k: "flipC", label: "Low calls flip to convict", note: "Every low confidence acquit estimate moves to convict. The best case for removal." },
  { k: "flipA", label: "Low calls flip to acquit", note: "Every low confidence convict estimate moves to acquit. The best case for Trump." },
];
type Side = Pick | "U";
const CLS: Record<Side, string> = { C: "S", A: "V", U: "U" };
type Seat = { x: number; y: number; a: number };

const W = 1000, CX = 500, CY = 520, RIN = 176, ROUT = 470, ROWS = [12, 16, 20, 24, 28], HR = 20;

function seats(): Seat[] {
  const out: Seat[] = [];
  ROWS.forEach((n, i) => {
    const r = RIN + ((ROUT - RIN) * i) / (ROWS.length - 1);
    for (let j = 0; j < n; j++) {
      const a = Math.PI - (Math.PI * j) / (n - 1);
      out.push({ x: CX + r * Math.cos(a), y: CY - r * Math.sin(a), a });
    }
  });
  return out.sort((p, q) => q.a - p.a || Math.hypot(p.x - CX, p.y - CY) - Math.hypot(q.x - CX, q.y - CY));
}
const SEATS = seats();
// the two thirds line runs between the 66th and 67th seats around the arc
/** Conviction takes two thirds of the senators present and voting, so every senator who sits out lowers the bar. */
export const needFor = (voting: number) => Math.ceil((2 * voting) / 3);
const lineA = (n: number) => (SEATS[n - 1].a + SEATS[n].a) / 2;
// who sits out first: the least firm votes to acquit, Republicans before Democrats
const SKIP_ORDER = (rows: Senator[]) => rows.filter((x) => x.pick === "A").sort((a, b) => rank(b.tier) - rank(a.tier) || (a.party === "R" ? -1 : 1)).map((x) => x.name);
const rank = (t: Tier) => TIERS.indexOf(t);

function sideOf(x: Senator, m: Mode, out?: Set<string>): Side {
  if (out?.has(x.name)) return "U";
  if (m === "record") return TIER[x.tier].estimate ? "U" : x.pick;
  if (m === "flipC" && x.pick === "A" && x.tier === "low") return "C";
  if (m === "flipA" && x.pick === "C" && x.tier === "low") return "A";
  return x.pick;
}

function useTween(v: number) {
  const [n, setN] = useState(v);
  const from = useRef(v);
  useEffect(() => {
    const a = from.current, b = v; if (a === b) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = b; setN(b); return; }
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 3); setN(Math.round(a + (b - a) * e)); if (k < 1) raf = requestAnimationFrame(step); else from.current = b; };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [v]);
  return n;
}

export default function Chamber({ rows, who = "Trump", swingNames }: { rows: Senator[]; who?: string; swingNames?: string[] }) {
  const [mode, setMode] = useState<Mode>("proj");
  const [focus, setFocus] = useState<Set<Tier | "swing" | "R">>(new Set());
  const [sel, setSel] = useState<Senator | null>(null);
  const [pinned, setPinned] = useState(false);
  const [ready, setReady] = useState(false);
  const [skip, setSkip] = useState(0);
  const out = useMemo(() => new Set(SKIP_ORDER(rows).slice(0, skip)), [rows, skip]);
  const NEED = needFor(rows.length - skip);
  useEffect(() => { const t = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(t); }, []);

  const plan = useMemo(() => {
    const flipped = (x: Senator) => sideOf(x, mode, out) !== x.pick && sideOf(x, mode, out) !== "U";
    const by = (s: Side) => rows.filter((x) => sideOf(x, mode, out) === s);
    const C = by("C").sort((a, b) => Number(flipped(a)) - Number(flipped(b)) || rank(a.tier) - rank(b.tier));
    const U = by("U").sort((a, b) => (a.pick === b.pick ? rank(a.tier) - rank(b.tier) : a.pick === "C" ? -1 : 1));
    const A = by("A").sort((a, b) => Number(flipped(b)) - Number(flipped(a)) || rank(b.tier) - rank(a.tier));
    const order = [...C, ...U, ...A];
    return { C: C.length, A: A.length, U: U.length, at: new Map(order.map((x, i) => [x.name, i])), flipped };
  }, [rows, mode, out]);

  const nC = useTween(plan.C), nA = useTween(plan.A);
  const won = plan.C >= NEED;
  const m = MODES.find((x) => x.k === mode)!;
  const swing = new Set(swingNames ?? SWING);
  const lit = (x: Senator) => !focus.size || focus.has(x.tier) || (focus.has("swing") && swing.has(x.name)) || (focus.has("R") && x.party === "R");
  const toggle = (k: Tier | "swing" | "R") => setFocus((f) => { const n = new Set(f); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const show = sel;
  const pct = (n: number) => `${(100 * n) / rows.length}%`;
  const rd = (v: number) => Math.round(v * 100) / 100;
  const LA = lineA(Math.max(1, Math.min(rows.length - 1, plan.C >= NEED ? NEED : NEED + plan.U)));
  const lx = (r: number) => rd(CX + r * Math.cos(LA)), ly = (r: number) => rd(CY - r * Math.sin(LA));

  return (
    <section className="mt-chamber" aria-labelledby="it-ch-h">
      <h2 id="it-ch-h" className="sr">The Senate</h2>
      <div className="mt-rope" role="img" aria-label={`${plan.C} to convict, ${plan.A} to acquit${plan.U ? `, ${plan.U} not on record` : ""}, ${NEED} needed to convict`}>
        <div className="side l"><b className="mt-c-S">{nC}</b><span>Convict</span></div>
        <div className="track">
          <i className="f S" style={{ width: pct(plan.C) }} />
          <i className="f V" style={{ width: pct(plan.A) }} />
          <i className="mid" style={{ left: pct(NEED) }} />
          <span className="lab" style={{ left: pct(NEED) }}>{NEED} to convict{skip ? ` of ${rows.length - skip} voting` : ""}</span>
        </div>
        <div className="side r"><b className="mt-c-V">{nA}</b><span>Acquit</span></div>
      </div>

      <div className="mt-ch-grid">
        <div className={`mt-hemi${ready ? " in" : ""}`}>
          <svg viewBox={`0 0 ${W} 560`} role="group" aria-label="Senate seats">
            <defs>
              <radialGradient id="it-floor" cx="50%" cy="100%" r="70%"><stop offset="0" stopColor="rgba(34,176,125,.16)" /><stop offset="1" stopColor="rgba(34,176,125,0)" /></radialGradient>
            </defs>
            <path d={`M ${CX - ROUT - 34} ${CY} A ${ROUT + 34} ${ROUT + 34} 0 0 1 ${CX + ROUT + 34} ${CY} Z`} fill="url(#it-floor)" />
            {[RIN - 30, ROUT + 34].map((r) => <path key={r} d={`M ${CX - r} ${CY} A ${r} ${r} 0 0 1 ${CX + r} ${CY}`} className="arc" />)}
            <line x1={lx(RIN - 26)} y1={ly(RIN - 26)} x2={lx(ROUT + 40)} y2={ly(ROUT + 40)} className={`aisle${won ? " won S" : ""}`} />
            <text x={lx(ROUT + 58)} y={ly(ROUT + 58)} className="aisle-t" textAnchor="middle">{NEED} TO CONVICT</text>
            {rows.map((x) => {
              const k = plan.at.get(x.name)!, p = SEATS[k], side = sideOf(x, mode, out), t = x.tier;
              const flip = plan.flipped(x);
              return (
                <g key={x.name} className={`seat s-${CLS[side]} t-${t === "med" ? "med" : t}${lit(x) ? "" : " dim"}${show?.name === x.name ? " sel" : ""}${flip ? " flip" : ""}${focus.has("swing") && swing.has(x.name) ? " swing" : ""}`}
                  style={{ transform: ready ? `translate(${p.x}px, ${p.y}px)` : `translate(${CX}px, ${CY + 30}px) scale(.2)`, transitionDelay: ready ? `${(k * 9) % 800}ms` : "0ms" }}
                  tabIndex={0} role="button" aria-pressed={pinned && show?.name === x.name}
                  aria-label={`${x.name}, ${x.party}, ${x.st}. ${side === "U" ? "Not on record" : CAND[side].name}. ${TIER[t].label}.`}
                  onMouseEnter={() => { if (!pinned) setSel(x); }} onFocus={() => setSel(x)}
                  onClick={() => { setSel(x); setPinned(!(pinned && sel?.name === x.name)); }}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(x); setPinned(true); } }}>
                  <circle r={HR + 3.5} className="body" />
                  <g className="face"><g transform={`translate(${-HR} ${-HR}) scale(${(2 * HR) / 100})`}><ToonG name={x.toon ?? x.name} side={side === "U" ? "U" : side} uid="i" /></g></g>
                  <g className={`it-pty p-${x.party}`} transform={`translate(${-HR * 0.78} ${HR * 0.78})`}><circle r="7.5" /><text y="3.4" textAnchor="middle">{x.party}</text></g>
                  {t === "stated" ? <g className="star" transform={`translate(${HR * 0.72} ${-HR * 0.72})`}><circle r="7" /><path d="M0 -4 1.2 -1.2 4 -1.1 1.7 .7 2.5 3.5 0 1.9 -2.5 3.5 -1.7 .7 -4 -1.1 -1.2 -1.2Z" /></g> : null}
                  <title>{`${x.name}, ${x.party}, ${x.st}`}</title>
                </g>
              );
            })}
            <g className="mt-read" transform={`translate(${CX} ${CY - 22})`}>
              <text className="big" textAnchor="middle" y="-34"><tspan className="S">{nC}</tspan><tspan className="dot" dx="14">·</tspan><tspan className="V" dx="14">{nA}</tspan></text>
              <text className="sub" textAnchor="middle" y="4">{won ? `${who} is removed` : `${NEED - plan.C} short of removal`}{skip ? ` · ${skip} sit out` : ""}</text>
            </g>
          </svg>
        </div>

        <aside className="mt-side">
          <div className="mt-modes" role="radiogroup" aria-label="Scenario">
            {MODES.map((x) => (
              <button key={x.k} type="button" role="radio" aria-checked={mode === x.k} className={mode === x.k ? "on" : ""} onClick={() => setMode(x.k)}>{x.label}</button>
            ))}
          </div>
          <p className="mt-mnote">{m.note}</p>
          <div className="it-skip">
            <label htmlFor="it-skip"><span>Senators who sit out or vote present</span><b>{skip}</b></label>
            <input id="it-skip" type="range" min={0} max={10} step={1} value={skip} onChange={(e) => setSkip(Number(e.target.value))} />
            <p>Conviction needs two thirds of the senators who vote, not of all 100. {skip ? `With ${skip} sitting out, ${rows.length - skip} vote and ${NEED} convicts. The first to sit out here are the least firm votes to acquit: ${[...out].map((n) => n.split(" ").slice(-1)[0]).join(", ")}.` : "Move the slider to see how senators who abstain lower the bar."}</p>
          </div>

          <div className="mt-card" aria-live="polite">
            {show ? (
              <>
                <div className={`hd s-${CLS[sideOf(show, mode, out)]}`}><Toon name={show.toon ?? show.name} side={sideOf(show, mode, out)} size={76} className="mt-cface" uid="k" /><div><b>{show.name}</b><span>{PARTY[show.party]} · {show.st}</span></div></div>
                <div className="tags">
                  <span className={`tag s-${CLS[sideOf(show, mode, out)]}`}>{out.has(show.name) ? "Sits out" : sideOf(show, mode, out) === "U" ? "Not on record" : CAND[sideOf(show, mode, out) as Pick].name}</span>
                  <span className={`tag ${TIER[show.tier].estimate ? "est" : "rec"}`}>{TIER[show.tier].label}</span>
                  {plan.flipped(show) ? <span className="tag flip">Flipped in this scenario</span> : null}
                  {show.isNew ? <span className="tag">New in January</span> : null}
                </div>
                <p>{show.note}</p>
                {pinned ? <button type="button" className="unpin" onClick={() => setPinned(false)}>Unpin</button> : <span className="hint">Click a seat to pin it</span>}
              </>
            ) : <p className="empty">Point at a seat, or tab through them, to see how each senator would vote and why.</p>}
          </div>

          <div className="mt-focus" role="group" aria-label="Highlight">
            <span className="h">Highlight</span>
            {TIERS.map((t) => <button key={t} type="button" aria-pressed={focus.has(t)} className={focus.has(t) ? "on" : ""} onClick={() => toggle(t)}><i className={`k t-${t}`} />{TIER[t].short}</button>)}
            <button type="button" aria-pressed={focus.has("R")} className={focus.has("R") ? "on" : ""} onClick={() => toggle("R")}><i className="k it-kr" />Republicans</button>
            <button type="button" aria-pressed={focus.has("swing")} className={focus.has("swing") ? "on" : ""} onClick={() => toggle("swing")}><i className="k swing" />Swing senators</button>
          </div>
        </aside>
      </div>
    </section>
  );
}
