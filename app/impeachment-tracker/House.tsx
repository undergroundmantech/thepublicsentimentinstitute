"use client";
// The House half of the Impeachment Tracker: 435 seats as a dot hemicycle, a vote to impeach fills from the left and a
// vote against from the right, firmest at the walls. The line sits at 218. Under it, every member in a searchable list.
import { useMemo, useState } from "react";
import { TIER, TIERS, type Tier } from "./data";
import { HOUSE_ROWS, H_NEED, type HPick, type HRow } from "./house";

type Mode = "proj" | "record" | "flipY" | "flipN";
const MODES: { k: Mode; label: string; note: string }[] = [
  { k: "proj", label: "Our projection", note: "Recorded votes on the forced impeachment votes plus our estimate for every new member." },
  { k: "record", label: "On record only", note: "Only members who voted to keep impeachment alive in 2025 or 2026. Everyone else waits in the aisle." },
  { k: "flipY", label: "Low calls flip to impeach", note: "Every low confidence no moves to yes." },
  { k: "flipN", label: "Low calls flip against", note: "Every low confidence yes moves to no. The worst case for impeachment." },
];
type Side = HPick | "U";
const CLS: Record<Side, string> = { Y: "S", N: "V", U: "U" };
const LABEL: Record<HPick, string> = { Y: "Impeach", N: "Against" };
const PNAME = { D: "Democrat", R: "Republican" } as const;
const W = 1000, CX = 500, CY = 520, RIN = 150, ROUT = 480, NROW = 13;

function seats() {
  const radii = Array.from({ length: NROW }, (_, i) => RIN + ((ROUT - RIN) * i) / (NROW - 1));
  const tot = radii.reduce((a, r) => a + r, 0);
  const counts = radii.map((r) => Math.round((435 * r) / tot));
  counts[NROW - 1] += 435 - counts.reduce((a, b) => a + b, 0);
  const out: { x: number; y: number; a: number }[] = [];
  radii.forEach((r, i) => { const n = counts[i]; for (let j = 0; j < n; j++) { const a = Math.PI - (Math.PI * j) / (n - 1); out.push({ x: Math.round((CX + r * Math.cos(a)) * 100) / 100, y: Math.round((CY - r * Math.sin(a)) * 100) / 100, a }); } });
  return out.sort((p, q) => q.a - p.a);
}
const SEATS = seats();
const LINE_A = (SEATS[H_NEED - 1].a + SEATS[H_NEED].a) / 2;
const rank = (t: Tier) => TIERS.indexOf(t);
const key = (r: HRow) => `${r[0]}-${r[1]}`;
const dist = (r: HRow) => `${r[0]}-${r[1] === 0 ? "AL" : r[1]}`;

function sideOf(r: HRow, m: Mode): Side {
  if (m === "record") return r[5] === "stated" ? r[4] : "U";
  if (m === "flipY" && r[4] === "N" && r[5] === "low") return "Y";
  if (m === "flipN" && r[4] === "Y" && r[5] === "low") return "N";
  return r[4];
}

export default function House() {
  const [mode, setMode] = useState<Mode>("proj");
  const [sel, setSel] = useState<HRow | null>(null);
  const [q, setQ] = useState(""); const [pick, setPick] = useState<"all" | HPick>("all");
  const [party, setParty] = useState<"all" | "D" | "R">("all"); const [kind, setKind] = useState<"all" | Tier | "new">("all");
  const [st, setSt] = useState("all"); const [more, setMore] = useState(60);

  const plan = useMemo(() => {
    const by = (s: Side) => HOUSE_ROWS.filter((r) => sideOf(r, mode) === s);
    const Y = by("Y").sort((a, b) => rank(a[5]) - rank(b[5]));
    const U = by("U").sort((a, b) => (a[4] === b[4] ? 0 : a[4] === "Y" ? -1 : 1));
    const N = by("N").sort((a, b) => rank(b[5]) - rank(a[5]));
    return { Y: Y.length, N: N.length, U: U.length, at: new Map([...Y, ...U, ...N].map((r, i) => [key(r), i])) };
  }, [mode]);
  const states = useMemo(() => [...new Set(HOUSE_ROWS.map((r) => r[0]))].sort(), []);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return HOUSE_ROWS.filter((r) => (pick === "all" || r[4] === pick) && (party === "all" || r[3] === party) && (st === "all" || r[0] === st) &&
      (kind === "all" || (kind === "new" ? r[7] === 1 : r[5] === kind)) && (!s || `${r[2]} ${dist(r)} ${r[6]}`.toLowerCase().includes(s)));
  }, [q, pick, party, kind, st]);
  const m = MODES.find((x) => x.k === mode)!;
  const won = plan.Y >= H_NEED;
  const rd = (v: number) => Math.round(v * 100) / 100;
  const lx = (r: number) => rd(CX + r * Math.cos(LINE_A)), ly = (r: number) => rd(CY - r * Math.sin(LINE_A));
  const pct = (n: number) => `${(100 * n) / 435}%`;

  return (
    <section className="it-hs" aria-labelledby="it-hs-h">
      <div className="mt-sec-h"><p className="eye">Step one is the House</p><h2 id="it-hs-h">Would the House impeach?</h2></div>
      <p className="it-lede">Impeachment takes a simple majority of members voting, {H_NEED} if all 435 vote; members who vote present or miss it lower that number. Democrats hold 260 seats in January and Republicans 173, with two Louisiana seats in December runoffs that Republicans are favored to win.</p>
      <div className="mt-rope" role="img" aria-label={`${plan.Y} to impeach, ${plan.N} against, ${H_NEED} needed`}>
        <div className="side l"><b className="mt-c-S">{plan.Y}</b><span>Impeach</span></div>
        <div className="track"><i className="f S" style={{ width: pct(plan.Y) }} /><i className="f V" style={{ width: pct(plan.N) }} /><i className="mid" style={{ left: pct(H_NEED) }} /><span className="lab" style={{ left: pct(H_NEED) }}>{H_NEED} to impeach</span></div>
        <div className="side r"><b className="mt-c-V">{plan.N}</b><span>Against</span></div>
      </div>
      <div className="mt-ch-grid">
        <div className="mt-hemi in it-hemi">
          <svg viewBox={`0 0 ${W} 560`} role="group" aria-label="House seats">
            <line x1={lx(RIN - 24)} y1={ly(RIN - 24)} x2={lx(ROUT + 34)} y2={ly(ROUT + 34)} className={`aisle${won ? " won S" : ""}`} />
            <text x={lx(ROUT + 50)} y={ly(ROUT + 50)} className="aisle-t" textAnchor="middle">{H_NEED} TO IMPEACH</text>
            {HOUSE_ROWS.map((r) => {
              const p = SEATS[plan.at.get(key(r))!], side = sideOf(r, mode);
              return (
                <circle key={key(r)} cx={p.x} cy={p.y} r={9.5} className={`hd s-${CLS[side]} t-${r[5]} p-${r[3]}${sel && key(sel) === key(r) ? " sel" : ""}${st !== "all" && r[0] !== st ? " dim" : ""}`}
                  tabIndex={0} role="button" aria-label={`${r[2]}, ${PNAME[r[3]]}, ${dist(r)}. ${side === "U" ? "Not on record" : LABEL[side]}. ${TIER[r[5]].label}.`}
                  onMouseEnter={() => setSel(r)} onFocus={() => setSel(r)} onClick={() => setSel(r)}><title>{`${r[2]}, ${dist(r)}`}</title></circle>
              );
            })}
            <g className="mt-read" transform={`translate(${CX} ${CY - 22})`}>
              <text className="big" textAnchor="middle" y="-34"><tspan className="S">{plan.Y}</tspan><tspan className="dot" dx="14">·</tspan><tspan className="V" dx="14">{plan.N}</tspan></text>
              <text className="sub" textAnchor="middle" y="4">{won ? `Impeached with ${plan.Y - H_NEED + 1} to spare` : `${H_NEED - plan.Y} short of impeachment`}</text>
            </g>
          </svg>
        </div>
        <aside className="mt-side">
          <div className="mt-modes" role="radiogroup" aria-label="House scenario">
            {MODES.map((x) => <button key={x.k} type="button" role="radio" aria-checked={mode === x.k} className={mode === x.k ? "on" : ""} onClick={() => setMode(x.k)}>{x.label}</button>)}
          </div>
          <p className="mt-mnote">{m.note}</p>
          <div className="mt-card" aria-live="polite">
            {sel ? (
              <>
                <div className={`hd it-hcard s-${CLS[sideOf(sel, mode)]}`}><div><b>{sel[2]}</b><span>{PNAME[sel[3]]} · {dist(sel)}</span></div></div>
                <div className="tags">
                  <span className={`tag s-${CLS[sideOf(sel, mode)]}`}>{sideOf(sel, mode) === "U" ? "Not on record" : LABEL[sideOf(sel, mode) as HPick]}</span>
                  <span className={`tag ${TIER[sel[5]].estimate ? "est" : "rec"}`}>{sel[5] === "stated" ? "On record" : TIER[sel[5]].label}</span>
                  {sel[7] ? <span className="tag">New in January</span> : null}
                </div>
                <p>{sel[6]}</p>
              </>
            ) : <p className="empty">Point at a seat to see how each member would vote and why.</p>}
          </div>
          <label className="it-stsel">Highlight a state
            <select value={st} onChange={(e) => setSt(e.target.value)}><option value="all">Every state</option>{states.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          </label>
        </aside>
      </div>

      <div className="mt-tools it-htools">
        <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setMore(60); }} placeholder="Find a member, district or state" aria-label="Find a member, district or state" />
        <div className="mt-seg" role="group" aria-label="Projected vote">
          {(["all", "Y", "N"] as const).map((k) => <button key={k} type="button" aria-pressed={pick === k} className={`${pick === k ? "on" : ""}${k !== "all" ? " p-" + CLS[k] : ""}`} onClick={() => setPick(k)}>{k === "all" ? "Both" : LABEL[k]}</button>)}
        </div>
        <select value={party} onChange={(e) => setParty(e.target.value as typeof party)} aria-label="Party"><option value="all">Both parties</option><option value="D">Democrats</option><option value="R">Republicans</option></select>
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Position">
          <option value="all">Every position</option><option value="stated">On record</option><option value="high">High confidence</option><option value="med">Medium confidence</option><option value="low">Low confidence</option><option value="new">New members</option>
        </select>
        <span className="mt-count">{list.length} of 435</span>
      </div>
      <div className="it-hlist" role="table" aria-label="Every House member">
        <div className="it-hrow h" role="row"><span role="columnheader">Member</span><span role="columnheader">Seat</span><span role="columnheader">Projected</span><span role="columnheader">Why</span></div>
        {list.slice(0, more).map((r) => (
          <div key={key(r)} className={`it-hrow p-${CLS[r[4]]}`} role="row">
            <span role="cell"><b>{r[2]}</b><i className={`it-pb p-${r[3]}`}>{r[3]}</i>{r[7] ? <em>New</em> : null}</span>
            <span role="cell" className="mono">{dist(r)}</span>
            <span role="cell"><span className={`mt-pk p-${CLS[r[4]]}`}>{LABEL[r[4]]}</span><small>{r[5] === "stated" ? "On record" : `${TIER[r[5]].short} confidence`}</small></span>
            <span role="cell" className="why">{r[6]}</span>
          </div>
        ))}
        {!list.length && <p className="mt-none">No member matches.</p>}
      </div>
      {list.length > more ? <button type="button" className="it-more" onClick={() => setMore((n) => n + 120)}>Show more · {list.length - more} left</button> : null}
    </section>
  );
}
