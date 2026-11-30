"use client";
// The Steam systems on screen: the platform, the voters, the news desk, commissioned polls, the primary expectations, the
// full term and the run file. Each pane takes the game and hands a change back through the same run and commit pattern
// as the rest of Campaign 2028, so every action saves and replays.
import React, { useMemo, useState } from "react";
import * as E from "./engine28";
import * as NX from "./next28";
import { cls, sur } from "../px/ui";
import { ptsLead, type Game } from "./ui28";

const sgn = (v: number, n = 1) => `${v >= 0 ? "+" : ""}${v.toFixed(n)}`;
const POSL = (v: number) => (v >= 1.5 ? "Strongly support" : v >= 0.5 ? "Support" : v > -0.5 ? "Neutral" : v > -1.5 ? "Oppose" : "Strongly oppose");

// ------------------------------------------------------------- the platform
export function PlatformPane({ d, S, onApply }: { d: E.Data; S: E.GenS; onApply: (pos: number[]) => void }) {
  const D = NX.dims(d);
  const base = S.nx?.base ?? NX.platOf(d, S.party, S.me);
  const cur = S.nx?.plat ?? base;
  const op = NX.platOf(d, S.party === "D" ? "R" : "D", S.op);
  const nf = useMemo(() => NX.natFx(d), [d]);
  const [draft, setDraft] = useState<number[]>(cur);
  if (!D.length) return <p className="px-note">This build of the game has no issue model data.</p>;
  const gain = -draft.reduce((a, v, k) => a + nf[k] * (v - cur[k]), 0);
  const used = S.nx?.platW === S.week;
  return (
    <div className="y28-pane nx-plat">
      <h3>Your platform</h3>
      <p className="px-note y28-small">Fifteen positions from the On Point voter model. Every state reacts through its own voters, so a move that wins Arizona can cost Pennsylvania. One rollout a week, up to one step per issue, two days of the candidate&apos;s time. Straying far from where you started gets you called a flip flopper, and straying from your party cools your base.</p>
      <ul className="nx-sliders">{D.map((x, k) => {
        const per = -nf[k]; const v = draft[k];
        return (
          <li key={x.k}>
            <div className="nx-sl-h"><b>{x.l}</b><small className={per >= 0 ? "up" : "dn"}>{per >= 0 ? "Support gains" : "Opposition gains"} {Math.abs(per).toFixed(2)} a step nationally</small></div>
            <div className="nx-sl-r">
              <input type="range" min={-2} max={2} step={0.5} value={v} aria-label={`${x.l}: ${POSL(v)}`} disabled={used}
                onChange={(e) => { const nv = Number(e.target.value); setDraft((dr) => dr.map((y, j) => (j === k ? Math.max(cur[k] - 1, Math.min(cur[k] + 1, nv)) : y))); }} />
              <span className="nx-pos">{POSL(v)}</span>
            </div>
            <div className="nx-marks"><span>You started at {POSL(base[k]).toLowerCase()}</span><span>{sur(S.op)}: {POSL(op[k] ?? 0).toLowerCase()}</span></div>
          </li>
        );
      })}</ul>
      <div className="nx-plat-foot">
        <span className={cls("nx-gain", gain >= 0 ? "up" : "dn")}>Expected national effect {sgn(gain, 2)}</span>
        <button type="button" className="px-btn" disabled={used || draft.every((v, k) => v === cur[k])} onClick={() => onApply(draft)}><small>2 days</small>{used ? "Rolled out this week" : "Roll out the platform"}</button>
        <button type="button" className="px-btn sm" onClick={() => setDraft(cur)}>Reset</button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------- the voters
export function VotersPane({ d, S, st, onPick }: { d: E.Data; S: E.GenS; st: string | null; onPick: (st: string) => void }) {
  const all = Object.keys((d as NX.DataX).personas ?? {});
  const here = st && all.includes(st) ? st : all[0];
  const P = here ? NX.personasNow(d, S, here) : [];
  if (!all.length) return <p className="px-note">This build of the game has no voter personas.</p>;
  return (
    <div className="y28-pane nx-voters">
      <h3>Voters in {E.nameOf(d, here)}</h3>
      <div className="px-row nx-st">{all.map((x) => <button key={x} type="button" className={cls("px-btn sm", x === here && "on")} onClick={() => onPick(x)}>{x}</button>)}</div>
      <p className="px-note y28-small">Six composite voters, each standing for a real group of respondents in the state. Names are invented; the leanings come from the voter model and move with your campaign there and with your platform.</p>
      <ul className="nx-pcards">{P.map((x) => (
        <li key={x.p.n + x.p.age} className={cls(x.lean > 8 ? "me" : x.lean < -8 ? "op" : "mid")}>
          <div className="nx-ph"><b>{x.p.n}</b><span>{x.p.age}, {x.p.race.toLowerCase()}, {x.p.edu.toLowerCase()}</span></div>
          <div className="nx-pv">2024: {x.p.v24 === "Did not vote" ? "stayed home" : `voted ${x.p.v24}`} · about {x.p.share}% of the state&apos;s voters</div>
          <div className="nx-lean" aria-label={`${x.status}, ${Math.round(x.lean)}`}><i style={{ left: `${50 + x.lean / 2}%` }} /><em style={{ left: `${50 + x.was / 2}%` }} /></div>
          <div className="nx-ps"><b>{x.status}</b><small>{x.lean - x.was >= 0 ? "+" : ""}{(x.lean - x.was).toFixed(0)} since the start</small></div>
          <p>{x.why}</p>
        </li>
      ))}</ul>
    </div>
  );
}

// ------------------------------------------------------------- the news desk and the rival
export function NewsPane({ d, S, onRide, onDodge }: { d: E.Data; S: E.GenS; onRide: () => void; onDodge: () => void }) {
  const n = S.nx?.news; const st = S.nx?.style;
  const e = n ? NX.newsEdge(d, S) * n.heat : 0; const live = n && n.w === S.week && !n.rode && !n.dodged;
  return (
    <div className="y28-pane nx-news">
      <h3>The news desk</h3>
      {n ? <div className={cls("nx-story", e >= 0 ? "me" : "op")}>
        <span className="px-k">This week&apos;s story · heat {Math.round(n.heat * 100)}</span><b>{n.title}</b>
        <p>{e >= 0.05 ? `Voters side with you on this. Riding it is worth about ${sgn(e, 2)}.` : e <= -0.05 ? `Voters side with ${sur(S.op)} on this. Left alone it costs you about ${(e * 0.5).toFixed(2)}.` : "Voters are split on this one."}</p>
        {live ? <div className="px-row"><button type="button" className="px-btn" onClick={onRide}><small>2 days</small>Ride the story</button><button type="button" className="px-btn" onClick={onDodge}><small>15 stamina</small>Change the subject</button></div>
          : <p className="px-note">{n.rode ? "You rode it this week." : n.dodged ? "You changed the subject." : "A new story lands next week."}</p>}
      </div> : <p className="px-note">The first story lands at the end of week 1.</p>}
      {S.nx?.scars?.length ? <><span className="px-k">Still in the news</span><ul className="y28-wire">{S.nx.scars.map((x, k) => <li key={k} className="bad">{x.t} · fading, {Math.round(x.h * 100)}%</li>)}</ul></> : null}
      {st ? <><span className="px-k">The other campaign</span><p className="px-note"><b>{NX.STYLES[st].name}.</b> {NX.STYLES[st].blurb}</p></> : null}
    </div>
  );
}

// ------------------------------------------------------------- commissioned polls
export function PollOrder({ d, S, st, onPoll }: { d: E.Data; S: E.GenS; st: string | null; onPoll: (st: string, n: number) => void }) {
  const at = st ?? "PA"; const mine = (S.nx?.ipolls ?? []).slice().reverse().slice(0, 10);
  return (
    <div className="nx-pollorder">
      <span className="px-k">Commission a poll of {E.nameOf(d, at)}</span>
      <div className="px-row">{NX.POLL_N.map((n) => <button key={n} type="button" className="px-btn sm" onClick={() => onPoll(at, n)}><small>{E.usd(NX.pollCost(S, n))} · ±{(1.96 * NX.pollSdN(n)).toFixed(1)}</small>{n.toLocaleString()} voters</button>)}</div>
      <p className="px-note y28-small">Pick the state on the map. A small poll is cheap and can mislead you; a big one is sharp and expensive. Your read of a state fades in about two weeks.</p>
      {mine.length ? <table className="y28-tbl"><thead><tr><th>Your poll</th><th>Week</th><th>Voters</th><th>Margin</th></tr></thead>
        <tbody>{mine.map((p, k) => <tr key={k} className={p.m >= 0 ? "good" : "bad"}><td>{E.nameOf(d, p.st)}</td><td>{p.w}</td><td>{p.n.toLocaleString()}</td><td>{ptsLead(p.m, sur(S.me), sur(S.op))} <small>±{p.moe}</small></td></tr>)}</tbody></table> : null}
    </div>
  );
}

// ------------------------------------------------------------- the primary expectations
export function ExpectBar({ d, P, states, onLower }: { d: E.Data; P: E.PrimS; states: string[]; onLower: (st: string) => void }) {
  if (!states.length) return null;
  return (
    <div className="nx-expect">
      <span className="px-k">The expectations game</span>
      <ul>{states.slice(0, 6).map((st) => <li key={st}><b>{E.nameOf(d, st)}</b><span>The press expects {NX.expectation(d, P, st)}% for you</span><button type="button" className="px-btn sm" onClick={() => onLower(st)}><small>1 day · buzz</small>Lower the bar</button></li>)}</ul>
      <p className="px-note y28-small">Beating the number moves money and momentum more than winning, most of all in the early states.</p>
    </div>
  );
}

// ------------------------------------------------------------- the full term and 2032
export function TermCard({ g, onRun }: { g: Game; onRun: () => void }) {
  if (!g.hund || !g.night?.win) return null; const T = NX.termOf(g.hund);
  return (
    <section className="px-step nx-term">
      <span className="px-k">Your term</span>
      <b>Approval at the end of the term: {T.approval} percent</b>
      <p className="px-note">{T.note} The 2032 race starts {T.nat >= 0 ? `${T.nat} points in your favor` : `${-T.nat} points behind`} on the national environment.</p>
      <button type="button" className="px-press" onClick={onRun}>Run for reelection in 2032</button>
    </section>
  );
}

// ------------------------------------------------------------- the run file
export function RunFileBar({ g, onLoad }: { g: Game; onLoad: (x: Game) => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const save = () => {
    const blob = new Blob([JSON.stringify(NX.runFile(g))], { type: "application/json" }); const u = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = u; a.download = `campaign2028-run-${g.seed}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); setMsg("Run file saved.");
  };
  return (
    <div className="nx-run">
      <button type="button" className="px-btn sm" onClick={save}>Save run file</button>
      <label className="px-btn sm">Load run file<input type="file" accept="application/json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const x = NX.readRun(await f.text()); if (x) { onLoad(x as Game); setMsg("Run loaded."); } else setMsg("That is not a Campaign 2028 run file."); }} /></label>
      {msg ? <small>{msg}</small> : null}
    </div>
  );
}
