"use client";
// The map maker scoreboard, seat bar, verdict and rating legend, plus UsBoard, which puts them beside the map.
import { useCallback, useState } from "react";
import { CATS, CAT_NAME, catFlat, type Cat } from "../lib/ratings";
import { Roll } from "./Motion";
import UsMap, { type MapSource, type Tally } from "./UsMap";

export function Scoreboard({ D, R, target, names = ["Democrat", "Republican"], note }: { D: number; R: number; target: number; names?: [string, string]; note?: [string, string] }) {
  const need = (n: number) => (n >= target ? <><b>{n - target}</b> over {target}</> : <><b>{target - n}</b> short of {target}</>);
  return (
    <div className="op-score">
      {([["d", D, names[0], note?.[0]], ["r", R, names[1], note?.[1]]] as const).map(([k, n, nm, extra]) => (
        <div key={k} className={`op-sc op-sc--${k} ${(k === "d" ? D > R : R > D) ? "is-lead" : ""}`}>
          <span className="op-sc__nm">{nm}</span>
          <span className="op-sc__num"><Roll value={n} /></span>
          <span className="op-sc__prog"><i style={{ width: `${Math.min(100, (n / target) * 100)}%` }} /></span>
          <span className="op-sc__sub">{need(n)}{extra ? <>, {extra}</> : null}</span>
        </div>
      ))}
    </div>
  );
}

export function SeatBar({ t }: { t: Tally }) {
  const segs: [string, number, string][] = [
    ["hold D", t.holdD, "color-mix(in srgb,var(--op-d3) 60%,#06080f)"],
    ...(["D3", "D2", "D1", "D0", "T", "R0", "R1", "R2", "R3"] as Cat[]).map((c) => [c, t.by[c], c === "T" ? "repeating-linear-gradient(135deg,var(--op-tu) 0 5px,#a8996f 5px 10px)" : catFlat(c)] as [string, number, string]),
    ["hold R", t.holdR, "color-mix(in srgb,var(--op-r3) 60%,#06080f)"],
  ];
  const mark = t.target === 270 ? 270 : t.total / 2;
  return (
    <div className="op-seatbar">
      <div className="op-seatbar__marks">
        <span className="l">{t.unit}</span>
        <span style={{ left: `${(mark / t.total) * 100}%` }}>{t.target === 270 ? "270 to win" : `${mark} for control`}</span>
        <span className="r">{t.total} total</span>
      </div>
      <div className="op-seatbar__bar" role="img" aria-label={`Democrats ${t.D}, Republicans ${t.R}, toss up ${t.T}`}>
        {segs.filter((s) => s[1] > 0).map(([k, v, bg]) => <span key={k} style={{ width: `${(v / t.total) * 100}%`, background: bg }} />)}
        <i className="mark" style={{ left: `calc(${(mark / t.total) * 100}% - 1px)` }} />
      </div>
    </div>
  );
}

export function Verdict({ t, names = ["Democrat", "Republican"] }: { t: Tally; names?: [string, string] }) {
  let txt = `${t.T} ${t.unit === "Electoral votes" ? "votes" : "races"} undecided`, cls = "";
  if (t.D >= t.target) { txt = t.unit === "Electoral votes" ? `${names[0]} wins` : `Democratic ${t.unit === "Seats" ? "majority" : "lead"}`; cls = "op-verdict--d"; }
  else if (t.R >= t.target) { txt = t.unit === "Electoral votes" ? `${names[1]} wins` : `Republican ${t.unit === "Seats" ? "majority" : "lead"}`; cls = "op-verdict--r"; }
  return <div className={`op-verdict op-sweep ${cls}`} role="status"><span>{txt}</span><em>{t.D === t.R ? "" : `+${Math.abs(t.D - t.R)}`}</em></div>;
}

export function RatingLegend({ by, showNone = false }: { by?: Record<Cat, number>; showNone?: boolean }) {
  const mx = by ? Math.max(1, ...CATS.map((c) => by[c])) : 1;
  return (
    <div className="op-legend">
      {[...CATS, ...(showNone ? (["X"] as Cat[]) : [])].map((c) => (
        <div key={c} className="op-leg">
          <i style={{ background: c === "D0" ? "repeating-linear-gradient(135deg,var(--op-d0) 0 5px,#6f86c9 5px 7px)" : c === "R0" ? "repeating-linear-gradient(135deg,var(--op-r0) 0 5px,#d0605c 5px 7px)" : catFlat(c) }} />
          <span>{CAT_NAME[c]}</span>
          <u><s style={{ width: by ? `${(by[c] / mx) * 100}%` : 0, background: catFlat(c) }} /></u>
          <b>{by ? by[c] : ""}</b>
        </div>
      ))}
    </div>
  );
}

const MODES: [MapSource, string, string][] = [
  ["model", "2028 model", "On Point 2028 presidential model"],
  ["result2024", "2024 result", "The 2024 presidential result"],
  ["senate", "Senate", "2028 Senate ratings"],
  ["governor", "Governors", "Governors by last result"],
];

/** The whole map maker board: scoreboard, verdict and legend on the left, the tilted map on the right. */
export function UsBoard({ start = "model", title = "Road to 270" }: { start?: MapSource; title?: string }) {
  const [src, setSrc] = useState<MapSource>(start);
  const [t, setT] = useState<Tally | null>(null);
  const onTally = useCallback((x: Tally) => setT(x), []);
  const m = MODES.find((x) => x[0] === src)!;
  return (
    <section className="op-board op-side" aria-label={m[2]}>
      <aside className="op-stack" style={{ padding: "20px 18px", background: "var(--op-panel)", borderRight: "1px solid var(--op-line)" }}>
        <div className="op-stack" style={{ gap: 5 }}>
          <span className="op-eye">{m[2]}</span>
          <h2 className="op-h2" style={{ fontSize: "clamp(28px,2.6vw,40px)" }}>{src === "senate" ? "Battle for the Senate" : src === "governor" ? "Race for governor" : title}</h2>
        </div>
        {t ? <Scoreboard D={t.D} R={t.R} target={t.target} note={t.holdD ? [`${t.holdD} not up`, `${t.holdR} not up`] : undefined} /> : null}
        {t ? <Verdict t={t} /> : null}
        <div className="op-stack" style={{ gap: 6 }}>
          <div className="op-card__h"><span className="op-eye">Ratings</span><span className="op-eye">{t?.unit}</span></div>
          <RatingLegend by={t?.by} />
        </div>
      </aside>
      <div className="op-mapfield op-stack">
        <div className="op-row" style={{ justifyContent: "space-between" }}>
          <div className="op-seg" role="group" aria-label="Map">
            {MODES.map(([k, l]) => <button key={k} type="button" aria-pressed={src === k} onClick={() => setSrc(k)}>{l}</button>)}
          </div>
          {src === "model" ? <span className="op-pill op-pill--gold">20,000 simulations</span> : <span className="op-pill">{src === "result2024" ? "Certified result" : src === "senate" ? "On Point ratings" : "Last result"}</span>}
        </div>
        {t ? <SeatBar t={t} /> : null}
        <UsMap key={src} source={src} onTally={onTally} />
      </div>
    </section>
  );
}
