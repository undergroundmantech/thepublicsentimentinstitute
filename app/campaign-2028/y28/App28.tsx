"use client";
// Campaign 2028: the title, the setup, and the road from the first debate stage to election night, played full screen.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as E from "./engine28";
import * as NX from "./next28";
import { TermCard } from "./Next28UI";
import { LENGTHS } from "./deep28";
import { newStory } from "./story28";
import * as MO from "./more28";
import { Recount28, Speech28, AfterCard, Hundred28, DailyBoard, saveDaily } from "./Extra28";
import { partyName } from "./cards28";
import Prim28 from "./Prim28";
import Gen28 from "./Gen28";
import County28 from "./County28";
import Share28, { resOf } from "./Share28";
import { decodeRes } from "../share28";
import { Title28, VPPick, Convention, Night28, Result28, Trophies } from "./Scenes28";
import { FEMALE, type Game, type Mode, load28, save28, pct, short, firstSentence, Face28 } from "./ui28";
import { TROPHIES, earned, addTrophies, trophyCase } from "./trophies28";
import PlayApp, { type PIndex } from "../PlayApp";
import { cls } from "../px/ui";
import { seedOf } from "../px/sprites";
import { sfx, unlock, setSound, soundState } from "../px/sound";
import { AdUnit, adBreak, onLeaveNative, onMute } from "./ads28";
import * as CT from "./cty28";

type Screen = "title" | "setup" | "game" | "classic";
/** Ready made races: one tap sets the candidates, the map and the ballot, then straight to the general election. */
const PRESETS: { name: string; blurb: string; party: E.Party; me: string; op: string; scen: string; third?: string }[] = [
  { name: "Talarico in Texas", blurb: "James Talarico against Vance, with South Texas still swinging toward Democrats. Can Texas finally flip?", party: "D", me: "Talarico", op: "Vance", scen: "texas" },
  { name: "The Ocasio-Cortez nomination", blurb: "The progressive wins the primary. Now win the country against Vance in an even race.", party: "D", me: "Ocasio-Cortez", op: "Vance", scen: "tied" },
  { name: "Vance against the forecast", blurb: "Vance against Harris on the real On Point forecast. The model has him well behind. Prove it wrong.", party: "R", me: "Vance", op: "Harris", scen: "model" },
  { name: "The great realignment", blurb: "Rubio against Newsom, with the Rust Belt redder and the Sun Belt bluer than ever.", party: "R", me: "Rubio", op: "Newsom", scen: "realign" },
  { name: "A third party surge", blurb: "Shapiro against Rubio, with a centrist independent on every ballot pulling from both sides.", party: "D", me: "Shapiro", op: "Rubio", scen: "tied", third: "Centrist independent" },
];
const MODES: { k: Mode; name: string; blurb: string }[] = [
  { k: "full", name: "The whole road", blurb: "Run the primaries, win the nomination, pick a running mate and take it to November." },
  { k: "primary", name: "Primaries only", blurb: "Fight for the nomination state by state, from the first debates to the last delegates." },
  { k: "general", name: "General election", blurb: "Skip to the nominee. Pick your opponent, your running mate and ten weeks to 270." },
];

function otherNominee(d: E.Data, p: E.Party, seed: number): { op: string; opVp: string | null } {
  const cs = d.cands[p].slice().sort((a, b) => b.nom - a.nom); const g = { rng: seed };
  let r = E.rand(g) * cs.reduce((a, c) => a + Math.max(0.002, c.nom), 0); let op = cs[0].n;
  for (const c of cs) { r -= Math.max(0.002, c.nom); if (r <= 0) { op = c.n; break; } }
  const vp = cs.find((c) => c.n !== op)?.n ?? null;
  return { op, opVp: vp };
}
/** The daily challenge: one race for everyone today, picked from the date. */
function dailyGame(d: E.Data): Game {
  const day = MO.dailySeed(); const G = { rng: day };
  const p: E.Party = E.rand(G) < 0.5 ? "D" : "R"; const top = (q: E.Party) => d.cands[q].slice().sort((a, b) => b.nom - a.nom).slice(0, 4);
  const meC = top(p)[Math.floor(E.rand(G) * 4)]; const o = otherNominee(d, p === "D" ? "R" : "D", day);
  return { v: 28, mode: "general", phase: "vp", party: p, me: meC.n, diff: "tossup", seed: day, rng: day ^ 0x2028, third: null, seen: [], log: [], mgr: "data", len: 12, plong: false, scen: "tied", daily: day, op: o.op, opVp: o.opVp };
}
/** A friend's shared race: same nominees, same year and the same seed, from the running mate pick on. */
function challengeGame(d: E.Data, code: string): Game | null {
  const r = decodeRes(code); if (!r) return null; const opP: E.Party = r.p === "D" ? "R" : "D";
  if (!d.cands[r.p]?.some((c) => c.n === r.me) || !d.cands[opP]?.some((c) => c.n === r.op)) return null;
  const seed = Number(r.seed) || MO.dailySeed(); const diff = (r.diff && r.diff in E.DIFF ? r.diff : "tossup") as E.Diff;
  return { v: 28, mode: "general", phase: "vp", party: r.p, me: r.me, diff, seed, rng: seed ^ 0x2028, third: null, seen: [], log: [], mgr: "data", len: 12, plong: false, scen: "tied", daily: r.day, op: r.op, opVp: d.cands[opP].find((c) => c.n !== r.op)?.n ?? null };
}
const label = (g: Game) => `${g.me}, ${g.phase === "primary" ? `primaries turn ${(g.P?.t ?? 0) + 1}` : g.phase === "general" ? `general week ${g.Gn?.week ?? 1}` : g.phase === "night" ? "election night" : g.phase === "vp" ? "picking a running mate" : g.phase}`;

export default function App28({ idx }: { idx: PIndex }) {
  const root = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<E.Data | null>(null);
  const [err, setErr] = useState("");
  const [screen, setScreen] = useState<Screen>("title");
  const [g, setG] = useState<Game | null>(null);
  const [saved, setSaved] = useState<Game | null>(null);
  const [full, setFull] = useState(true);
  const [owned, setOwned] = useState<string[]>([]);
  // setup
  const [mode, setMode] = useState<Mode>("full");
  const [party, setParty] = useState<E.Party>("D");
  const [me, setMe] = useState<string | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [third, setThird] = useState<string>("none");
  const [diff, setDiff] = useState<E.Diff>("lean");
  const [mgr, setMgr] = useState<E.Mgr>("data");
  const [len, setLen] = useState(12);
  const [plong, setPlong] = useState(true);
  const [scen, setScen] = useState("tied");
  const [hard, setHard] = useState(false);
  const [level, setLevel] = useState(true);
  const [iron, setIron] = useState(false);
  const [nightCty, setNightCty] = useState<string | null>(null);

  useEffect(() => {
    // the campaign data, and every county from the forecast for the county ground game; the game still runs without them
    const cty = fetch("/c28/cty/index.json").then((r) => (r.ok ? r.json() : null)).catch(() => null) as Promise<CT.CIdx | null>;
    fetch("/c28/2028.json").then((r) => r.json()).then(async (j: E.Data) => { const c = await cty; await NX.loadPacks(); const j2 = NX.withCustom(j); setD(c ? { ...j2, cty: c } : j2); }).catch(() => setErr("The 2028 campaign data did not load. Refresh to try again."));
  }, []);
  useEffect(() => {
    const s = load28();
    // read once from this device after the page mounts
    queueMicrotask(() => { if (s && s.v === 28) setSaved(s); setOwned(trophyCase()); });
  }, []);
  // Leaving full screen any way the browser allows, the Esc key or its own exit control, also leaves the game's full
  // screen frame, so the page and the game never disagree about which mode they are in.
  const native = useRef(false);
  // an ad needs the browser's own full screen off to show; the game's frame stays, so nothing on screen moves
  useEffect(() => {
    onLeaveNative(() => { native.current = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
    let before: { sfx: boolean; music: boolean } | null = null;
    onMute((on) => { if (on) { before = soundState(); setSound({ sfx: false, music: false }); } else if (before) { setSound(before); before = null; } });
    return () => { onLeaveNative(null); onMute(null); };
  }, []);
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement && native.current) { native.current = false; setFull(false); } };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.fullscreenElement && !document.querySelector(".px-modal")) setFull(false); };
    document.addEventListener("fullscreenchange", onChange); window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("fullscreenchange", onChange); window.removeEventListener("keydown", onKey); };
  }, []);
  // full screen covers the site, so the page behind it should not scroll
  useEffect(() => {
    if (!full || screen === "classic") return; const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = o; };
  }, [full, screen]);
  const commit = useCallback((x: Game) => {
    if (x.phase === "over" && !x.trophies) { const t = d ? earned(d, x) : []; x.trophies = t; addTrophies(t); setOwned(trophyCase()); }
    if (x.phase === "over" && x.daily && x.night && !x.logged) { x.logged = true; saveDaily({ day: x.daily, me: x.me, ev: x.night.ev, win: x.night.win, pop: x.night.pop }); }
    setG(x);
    // ironman: a lost campaign is gone for good
    if (x.iron && x.phase === "over" && x.night && !x.night.win) save28(null); else save28(x);
  }, [d]);
  // links into the game: ?as=Name opens the setup with that candidate picked, ?daily=1 starts today's challenge and
  // ?c=<code> starts a friend's shared race with the same seed
  const linked = useRef(false);
  useEffect(() => {
    if (!d || linked.current) return; linked.current = true;
    let q: URLSearchParams; try { q = new URLSearchParams(window.location.search); } catch { return; }
    const as = q.get("as"), c = q.get("c");
    if (c) { const x = challengeGame(d, c); if (x) { commit(x); setScreen("game"); setFull(false); } return; }
    if (q.get("daily")) { commit(dailyGame(d)); setScreen("game"); setFull(false); return; }
    if (as) {
      const low = as.toLowerCase();
      for (const p of ["D", "R"] as E.Party[]) { const hit = d.cands[p].find((x) => x.n.toLowerCase() === low || low.endsWith(" " + x.n.toLowerCase()) || x.n.toLowerCase().endsWith(low)); if (hit) { setParty(p); setMe(hit.n); setFull(false); setScreen("setup"); return; } }
    }
  }, [d, commit]);
  /** Into full screen: the game's frame covers the page, and the browser goes full screen too where it can. Phones
   * that cannot full screen a page element, such as the iPhone, get the frame alone. Out of it: both undone. */
  const goFull = (on: boolean) => {
    setFull(on);
    if (on) {
      const el = root.current;
      if (el?.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().then(() => { native.current = true; }).catch(() => { native.current = false; });
    } else {
      native.current = false;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  };
  // starting or continuing a campaign always opens the game full screen
  const enter = () => { unlock(); goFull(true); };

  const opP: E.Party = party === "D" ? "R" : "D";
  // a candidate's pull on the national margin is stored Republican minus Democratic; show it from their own side
  const own = (x: number) => (party === "R" ? x : -x);
  const mine = useMemo(() => (d ? d.cands[party].slice().sort((a, b) => b.nom - a.nom || b.field - a.field) : []), [d, party]);
  const theirs = useMemo(() => (d ? d.cands[opP].slice().sort((a, b) => b.nom - a.nom || b.field - a.field) : []), [d, opP]);

  const shell = (body: React.ReactNode, foot?: React.ReactNode) => (
    <>
      <div className="y28-shell">
        <div ref={root} className={cls("px-app y28-app", full && "y28-full")}>
          <div className="y28-screen">{body}</div>
          <div className="y28-foot">{foot ?? <span className="px-k">Campaign 2028 · On Point Politics</span>}<button type="button" className={cls("px-btn sm y28-fs", full && "on")} onClick={() => goFull(!full)}>{full ? "Exit full screen" : "Play full screen"}</button></div>
        </div>
      </div>
      {!full ? <AdUnit format="horizontal" minH={90} className="y28-ad-below" k="below" /> : null}
    </>
  );

  if (screen === "classic") return (
    <div className="y28-classicwrap">
      <div className="y28-back"><button type="button" className="px-btn sm" onClick={() => setScreen("title")}>Back to Campaign 2028</button></div>
      <PlayApp idx={idx} />
    </div>
  );
  if (!d) return shell(<div className="px-lobby"><p className="px-note">{err || "Loading the 2028 map…"}</p></div>);

  /** The daily challenge: one race for everyone today, picked from the date. */
  const daily = () => { if (!d) return; sfx("fanfare"); commit(dailyGame(d)); setScreen("game"); };
  const start = () => {
    if (!me) return; enter(); sfx("fanfare");
    const seed = (Date.now() % 1e9) | 0; const t = third === "none" ? null : third;
    const base: Game = { v: 28, mode, phase: "primary", party, me, diff, seed, rng: seed ^ 0x2028, third: t, seen: [], log: [], mgr, len, plong, scen: level && scen === "model" ? "tied" : scen, hard, iron, level };
    if (mode === "general") {
      const o = op ?? theirs[0].n; base.op = o; base.opVp = theirs.find((c) => c.n !== o)?.n ?? null; base.phase = "vp";
    } else {
      base.P = E.newPrimary(d, party, me, diff, seed, plong, level); base.P.mgr = mgr;
      base.log.push({ t: 0, kind: "event", s: `${me} announces a run for the ${partyName(party)} nomination, with ${E.MGR[mgr].name.toLowerCase()} running the campaign.` });
    }
    commit(base); setScreen("game");
  };
  const toGeneral = (x: Game, vp: string | null) => {
    const shifts = x.P?.shifts ?? {}; const cashAdd = x.P ? Math.min(80e6, Math.max(0, x.P.cash) * 0.35) : 0; // primary money carries over, up to a point
    if (!x.op) { const o = otherNominee(d, x.party === "D" ? "R" : "D", x.seed + 77); x.op = o.op; x.opVp = o.opVp; }
    x.Gn = E.newGeneral(d, x.party, x.me, x.op!, vp, x.opVp ?? null, x.third, x.diff, x.seed + 5, shifts, cashAdd, x.mgr ?? "data", x.len ?? 12);
    // the starting map and hard mode
    MO.moreOf(d, x.Gn).hard = !!x.hard; if (x.hard) { x.Gn.opCash *= 1.25; x.Gn.cash *= 0.85; }
    if (x.scen && x.scen !== "model") { x.Gn.scen = MO.scenarioShift(d, x.Gn, x.scen); x.Gn.trend = [{ w: 0, ...E.snapshot(d, x.Gn) }]; x.Gn.lowP = x.Gn.trend[0].p; }
    // what you said in the primary stays on the record in November
    if (x.P?.story) x.Gn.story = { ...newStory(), said: x.P.story.said };
    x.phase = "general"; x.log = [{ t: 1, kind: "event", s: `The general election begins: ${x.me}${vp ? ` and ${vp}` : ""} against ${x.op}${x.opVp ? ` and ${x.opVp}` : ""}.` }];
    const promise = x.P?.vpPromise;
    if (promise && vp !== promise) { x.Gn.nat -= 0.4; x.Gn.enth[0] = Math.max(0, x.Gn.enth[0] - 3); x.log.push({ t: 1, kind: "bad", s: `${promise} says you broke your promise of the vice presidency, and their voters are not happy.`, fx: -0.4 }); }
    commit(x);
  };
  const primDone = (x0: Game) => {
    const x = structuredClone(x0); const P = x.P!;
    if (P.contested) { x.phase = "convention"; commit(x); return; }
    if (P.nominee === x.me) { if (x.mode === "primary") { x.phase = "over"; x.lost = undefined; } else x.phase = "vp"; }
    else { x.phase = "over"; x.lost = `${P.nominee} won the ${partyName(x.party)} nomination.`; }
    commit(x);
  };
  const convDone = (won: boolean, note: string) => {
    const x = structuredClone(g!); const P = x.P!;
    if (won) { P.nominee = x.me; x.log.push({ t: P.t, kind: "result", s: note }); x.phase = x.mode === "primary" ? "over" : "vp"; }
    else { P.nominee = P.field.filter((r) => r.n !== x.me).sort((a, b) => b.del - a.del)[0]?.n; x.phase = "over"; x.lost = `${note} ${P.nominee} is the nominee.`; }
    commit(x);
  };

  if (screen === "title") return shell(
    <div className="y28-titlewrap">
      <Title28 extra={d ? <DailyBoard onPlay={() => { enter(); daily(); }} /> : null} saved={saved ? label(saved) : null} onNew={() => { enter(); setScreen("setup"); }} onResume={() => { enter(); if (saved) { setG(saved); setScreen("game"); } }} onClassic={() => { goFull(false); setScreen("classic"); }} />
      {full ? <button type="button" className="px-btn sm y28-exitfs" onClick={() => goFull(false)}>Exit full screen</button> : <button type="button" className="px-press y28-exitfs" onClick={() => goFull(true)}>Play full screen</button>}
      <div className="y28-asof"><span className="px-k">Model data as of {d.asOf} · Election Day {d.election}</span><span className="px-k">Trophies {owned.length} of {TROPHIES.length}</span></div>
    </div>,
  );

  if (screen === "setup") return shell(
    <div className="y28-setup">
      <div className="px-lobby">
        <section className="px-step">
          <div className="px-sh"><span className="px-n">★</span><h2>Ready made races</h2></div>
          <div className="px-diffs">{PRESETS.filter((x) => d.cands[x.party].some((c) => c.n === x.me) && d.cands[x.party === "D" ? "R" : "D"].some((c) => c.n === x.op)).map((x) => (
            <button key={x.name} type="button" className={cls("px-diff", mode === "general" && me === x.me && op === x.op && scen === x.scen && "on")} onClick={() => { setMode("general"); setParty(x.party); setMe(x.me); setOp(x.op); setScen(x.scen); if (x.scen === "model") setLevel(false); setThird(x.third && d.third.some((t) => t.n === x.third) ? x.third : "none"); sfx("click"); }}><b>{x.name}</b><small>{x.blurb}</small></button>))}</div>
          <p className="px-note">Pick one to fill in the race below, then pick your running mate and go, or set up your own.</p>
        </section>
        <section className="px-step">
          <div className="px-sh"><span className="px-n">1</span><h2>How far do you want to run</h2></div>
          <div className="px-diffs len">{MODES.map((m) => <button key={m.k} type="button" className={cls("px-diff", mode === m.k && "on")} aria-pressed={mode === m.k} onClick={() => { setMode(m.k); sfx("click"); }}><b>{m.name}</b><small>{m.blurb}</small></button>)}</div>
        </section>
        <section className="px-step">
          <div className="px-sh"><span className="px-n">2</span><h2>Pick a party</h2></div>
          <div className="px-chips y28-party">{(["D", "R"] as E.Party[]).map((p) => <button key={p} type="button" className={cls(party === p && "on", p.toLowerCase())} onClick={() => { setParty(p); setMe(null); setOp(null); sfx("click"); }}>{p === "D" ? "Democrats" : "Republicans"}</button>)}</div>
        </section>
        <section className="px-step">
          <div className="px-sh"><span className="px-n">3</span><h2>Pick your candidate</h2><span className="px-k">Sorted by the On Point nomination odds</span></div>
          <div className="y28-cands">{mine.map((c) => (
            <button key={c.n} type="button" className={cls("y28-cand", me === c.n && "on")} aria-pressed={me === c.n} onClick={() => { setMe(c.n); sfx("card"); }} style={{ ["--cc" as string]: c.c } as React.CSSProperties}>
              <Face28 seed={seedOf(c.n)} party={party} size={64} female={FEMALE.has(c.n)} talking={me === c.n} />
              <b>{c.n}</b><small>{short(firstSentence(c.lane), 96)}</small>
              <span className="px-k">Nomination {c.nom >= 0.005 ? pct(c.nom) : "long shot"} · vs field {own(c.nat) >= 0 ? "+" : ""}{own(c.nat).toFixed(1)}{c.out ? " · not in the model's field today" : ""}</span>
            </button>
          ))}</div>
        </section>
        <section className="px-step">
          <div className="px-sh"><span className="px-n">4</span><h2>Hire a campaign manager</h2></div>
          <div className="px-diffs y28-mgrs">{(Object.keys(E.MGR) as E.Mgr[]).map((k) => <button key={k} type="button" className={cls("px-diff", mgr === k && "on")} aria-pressed={mgr === k} onClick={() => { setMgr(k); sfx("click"); }}><Face28 seed={seedOf(`mgr2028${k}`)} role="staff" party={party} size={44} /><b>{E.MGR[k].name}</b><small>{E.MGR[k].blurb}</small></button>)}</div>
        </section>
        {mode === "general" ? (
          <section className="px-step">
            <div className="px-sh"><span className="px-n">5</span><h2>Pick your opponent</h2></div>
            <div className="px-chips">{theirs.slice(0, 16).map((c) => <button key={c.n} type="button" className={(op ?? theirs[0].n) === c.n ? "on" : ""} onClick={() => { setOp(c.n); sfx("click"); }}>{c.n}</button>)}</div>
          </section>
        ) : null}
        {mode !== "primary" ? (
          <section className="px-step">
            <div className="px-sh"><span className="px-n">{mode === "general" ? 6 : 5}</span><h2>Third party on the ballot</h2></div>
            <div className="px-chips"><button type="button" className={third === "none" ? "on" : ""} onClick={() => setThird("none")}>Two way race</button>{d.third.map((t) => <button key={t.n} type="button" className={third === t.n ? "on" : ""} onClick={() => { setThird(t.n); sfx("click"); }}>{t.n}</button>)}</div>
            {third !== "none" ? (() => { const t = d.third.find((x) => x.n === third)!; return <p className="px-note"><b>{t.n}</b>: {short(t.lane, 200)} About {t.share.toFixed(1)} percent nationally, drawing {t.rlean > t.dlean ? "more from Republicans" : t.rlean < t.dlean ? "more from Democrats" : "evenly"}. {t.status}</p>; })() : null}
          </section>
        ) : null}
        <section className="px-step">
          <div className="px-sh"><span className="px-n">{mode === "general" ? 7 : mode === "full" ? 6 : 5}</span><h2>How long a campaign</h2></div>
          {mode !== "general" ? <div className="px-chips"><button type="button" className={plong ? "on" : ""} onClick={() => setPlong(true)}>Long primary, from summer 2027</button><button type="button" className={!plong ? "on" : ""} onClick={() => setPlong(false)}>Short primary, from fall 2027</button></div> : null}
          {mode !== "primary" ? <div className="px-diffs len">{LENGTHS.map((l) => <button key={l.w} type="button" className={cls("px-diff", len === l.w && "on")} aria-pressed={len === l.w} onClick={() => { setLen(l.w); sfx("click"); }}><b>{l.name} · {l.w} weeks</b><small>{l.blurb}</small></button>)}</div> : null}
        </section>
        <section className="px-step">
          <div className="px-sh"><span className="px-n">⚖</span><h2>Playing field</h2></div>
          <div className="px-diffs">
            <button type="button" className={cls("px-diff", level && "on")} aria-pressed={level} onClick={() => { setLevel(true); if (scen === "model") setScen("tied"); sfx("click"); }}><b>Level, every candidate starts even</b><small>The same money, no head start in the primary polls and a tied national race. Each candidate keeps their own strong and weak states and voter groups, so Stephen A. Smith plays as hard as Harris.</small></button>
            <button type="button" className={cls("px-diff", !level && "on")} aria-pressed={!level} onClick={() => { setLevel(false); sfx("click"); }}><b>Real standing</b><small>Every candidate starts where the On Point model has them today: the frontrunners with the money and the polls, the long shots with neither.</small></button>
          </div>
        </section>
        <section className="px-step">
          <div className="px-sh"><span className="px-n">{mode === "general" ? 8 : mode === "full" ? 7 : 6}</span><h2>The year</h2></div>
          <div className="px-diffs">{(Object.keys(E.DIFF) as E.Diff[]).map((k) => <button key={k} type="button" className={cls("px-diff", diff === k && "on")} aria-pressed={diff === k} onClick={() => { setDiff(k); sfx("click"); }}><b>{E.DIFF[k].name}</b><small>{E.DIFF[k].blurb}</small></button>)}</div>
        </section>
        {mode !== "primary" ? <section className="px-step">
          <div className="px-sh"><span className="px-n">{mode === "general" ? 9 : 8}</span><h2>The starting map</h2></div>
          <div className="px-diffs">{MO.SCENARIOS.map((x) => <button key={x.k} type="button" className={cls("px-diff", scen === x.k && "on")} aria-pressed={scen === x.k} onClick={() => { setScen(x.k); if (x.k === "model") setLevel(false); sfx("click"); }}><b>{x.l}</b><small>{x.blurb}</small></button>)}</div>
          <p className="px-note">In an even race both parties start with the same chance. Across 640 test campaigns played the same way, a steady player won 68 percent of the time as the Democrat and 72 percent as the Republican in a friendly year, and 44 and 50 percent in the model&rsquo;s year.</p>
          <details className="y28-real">
            <summary>How real is this? What the research says</summary>
            <ul>
              <li><b>Television.</b> Ads move presidential votes by fractions of a point, late ads count most, and the effect is nearly gone a week or two later. Here half of a week&rsquo;s advertising is gone by the next week. <a href="https://www.cambridge.org/core/journals/american-political-science-review/article/effect-of-television-advertising-in-united-states-elections/29ED18D9FB4B7AA52F6404ECF15F4114" target="_blank" rel="noopener">Sides, Vavreck and Warshaw</a>, <a href="https://gwern.net/doc/economics/advertising/politics/2011-gerber.pdf" target="_blank" rel="noopener">Gerber and colleagues</a></li>
              <li><b>Rallies.</b> A visit gives a small local bump that fades in days, and it brings in donations. Here more than half of a rally&rsquo;s bump fades, and the crowd gives money and volunteers. <a href="https://journals.sagepub.com/stoken/rbtfl/VsPHQOuv/kMzA/full" target="_blank" rel="noopener">Wood</a>, <a href="https://www.nber.org/system/files/working_papers/w28043/w28043.pdf" target="_blank" rel="noopener">Snyder and Yousaf</a></li>
              <li><b>Field offices.</b> Obama&rsquo;s 2008 offices were worth about a point where they opened, and ground campaigns raise turnout several points in targeted states. Here a field program starts small and grows every week it runs. <a href="https://journals.sagepub.com/doi/10.1177/1532673x13500520" target="_blank" rel="noopener">Darr and Levendusky</a>, <a href="https://www.cambridge.org/core/journals/political-science-research-and-methods/article/aggregate-effects-of-largescale-campaigns-on-voter-turnout/20C500B0DE62227873FD24CB3555F779" target="_blank" rel="noopener">Enos and Fowler</a></li>
              <li><b>Debates.</b> Studies find debates rarely move vote choice by much. Here one night is capped at about a point and half the bounce fades. <a href="https://cepr.org/voxeu/columns/minimal-effects-tv-debates-between-candidates" target="_blank" rel="noopener">Le Pennec and Pons</a></li>
              <li><b>Running mates.</b> The home state edge is small and often not there at all. Here it is two points at most. <a href="https://onlinelibrary.wiley.com/doi/10.1111/psq.12068" target="_blank" rel="noopener">Devine and Kopko</a></li>
              <li><b>Polls.</b> National polls missed by 2.6 points on average in 2024 and 4.5 in 2020, and state polls by 3.0 and 5.1. Election night here carries errors of that size, shared across states. <a href="https://aapor.org/wp-content/uploads/2025/10/AAPOR-Task-Force-on-2024-Pre-Election-Polling_Report.pdf" target="_blank" rel="noopener">AAPOR 2024</a>, <a href="https://aapor.org/wp-content/uploads/2022/11/AAPOR-Task-Force-on-2020-Pre-Election-Polling_Report-FNL.pdf" target="_blank" rel="noopener">AAPOR 2020</a></li>
              <li><b>Weather.</b> An inch of rain cuts turnout by about a point, and in past decades that helped Republicans. With more Democrats now voting early, a storm here costs Republicans a little instead. <a href="https://onlinelibrary.wiley.com/doi/full/10.1111/j.1468-2508.2007.00565.x" target="_blank" rel="noopener">Gomez, Hansford and Krause</a></li>
            </ul>
            <p className="px-note">Real campaigns move a close race by a point or two, not ten. That is true here as well, so the map you start with matters and so does every week.</p>
          </details>
        </section> : null}
        <section className="px-step">
          <div className="px-sh"><span className="px-n">{mode === "general" ? 10 : mode === "full" ? 9 : 7}</span><h2>Challenge</h2></div>
          <div className="px-chips"><button type="button" className={hard ? "on" : ""} aria-pressed={hard} onClick={() => setHard(!hard)}>Hard mode: a richer rival who answers everything</button><button type="button" className={iron ? "on" : ""} aria-pressed={iron} onClick={() => setIron(!iron)}>Ironman: lose and the save is gone</button></div>
        </section>
      </div>
      <div className="px-gobar"><span>{me ? <><b>{me}</b> for president · {E.MGR[mgr].name}</> : "Choose a candidate"}</span><div className="px-row"><button type="button" className="px-btn sm" onClick={() => setScreen("title")}>Back</button><button type="button" className="px-press" disabled={!me} onClick={start}>Launch the campaign</button></div></div>
    </div>,
  );

  // the game
  if (!g) return null;
  const menu = () => { setScreen("title"); setSaved(load28()); };
  const again = () => { adBreak("again", "start").then(() => { save28(null); setSaved(null); setG(null); setScreen("setup"); }); };
  const foot = <><button type="button" className="px-btn sm" onClick={menu}>Save and quit</button><span className="px-k">{g.me} · {partyName(g.party)} · {E.DIFF[g.diff].name}{g.daily ? " · daily challenge" : ""}{g.hard ? " · hard" : ""}{g.iron ? " · ironman" : ""}</span></>;
  return shell(
    <>
      {g.phase === "primary" && g.P ? <Prim28 d={d} g={g} commit={commit} onDone={primDone} /> : null}
      {g.phase === "convention" && g.P ? <Convention d={d} P={g.P} onDone={convDone} /> : null}
      {g.phase === "vp" ? <VPPick d={d} party={g.party} me={g.me} promised={g.P?.vpPromise} onPick={(vp) => { sfx("fanfare"); toGeneral(structuredClone(g), vp); }} /> : null}
      {g.phase === "general" && g.Gn ? <Gen28 d={d} g={g} commit={commit} onDone={(x) => { const y = structuredClone(x); y.phase = "night"; commit(y); }} /> : null}
      {g.phase === "night" && g.Gn && g.night ? <Night28 d={d} s={g.Gn} res={g.night} onDone={() => { adBreak("result").then(() => { const y = structuredClone(g); y.phase = MO.recountsFor(y.night!).length ? "recount" : "over"; commit(y); }); }} /> : null}
      {g.phase === "recount" && g.Gn && g.night ? <Recount28 d={d} s={g.Gn} res={g.night} seed={g.seed + 270} onDone={(res, lg) => { const y = structuredClone(g); y.night = res; y.Gn!.result = res; y.legacy = (y.legacy ?? 0) + lg; y.phase = "over"; commit(y); }} /> : null}
      {g.phase === "hundred" && g.Gn && g.night ? <Hundred28 d={d} s={g.Gn} res={g.night} seed={g.seed + 100} legacy={g.legacy ?? 0} onDone={(h) => { const y = structuredClone(g); y.hund = h; y.phase = "over"; commit(y); }} /> : null}
      {g.phase === "over" && g.Gn && g.night ? <Result28 d={d} s={g.Gn} res={g.night} trophies={g.trophies} start={{ p: g.Gn.trend[0]?.p ?? 0.5, ev: g.Gn.trend[0]?.ev ?? 269 }} onAgain={again} onMenu={menu}
        extra={<><Share28 r={resOf(d, g.Gn, g.night, { day: g.daily, diff: g.diff, seed: g.seed, sc: g.scen })} /><AfterCard d={d} s={g.Gn} res={g.night} legacy={g.legacy ?? 0} iron={g.iron} onGovern={g.night.win && !g.hund ? () => { const y = structuredClone(g); y.phase = "hundred"; commit(y); } : undefined} />{d.cty ? <section className="px-step y28-cty-res"><span className="px-k">County by county</span><div className="px-row">{g.night.calls.filter((c) => !c.st.includes("-") && d.cty?.[c.st]).sort((a, b) => a.close - b.close).slice(0, 6).map((c) => <button key={c.st} type="button" className={cls("px-btn sm", c.win ? "up" : "dn")} onClick={() => setNightCty(c.st)}>{E.nameOf(d, c.st)} {c.m >= 0 ? "+" : ""}{c.m.toFixed(1)}</button>)}</div></section> : null}<AdUnit minH={250} className="y28-ad-result" k="result" /></>} /> : null}
      {g.phase === "over" && g.Gn && g.night && nightCty ? <County28 d={d} S={g.Gn} st={nightCty} run={() => {}} onClose={() => setNightCty(null)} final={g.night.calls.find((c) => c.st === nightCty)?.m ?? 0} /> : null}
      {g.phase === "over" && g.Gn && g.night && !g.speech ? <Speech28 s={g.Gn} res={g.night} onPick={(k, v) => { const y = structuredClone(g); y.speech = k; y.legacy = (y.legacy ?? 0) + v; commit(y); }} /> : null}
      {g.phase === "over" && g.hund && g.Gn && g.night?.win ? <TermCard g={g} onRun={() => {
        // a full term, then 2032: the same ticket against the other party's next strongest name, on the approval earned
        const T = NX.termOf(g.hund!); const opP: E.Party = g.party === "D" ? "R" : "D";
        const op2 = d!.cands[opP].filter((c) => c.n !== g.op && !c.n.startsWith("Generic")).sort((a, b) => b.nom - a.nom)[0]?.n ?? g.op!;
        const opVp2 = d!.cands[opP].find((c) => c.n !== op2 && !c.n.startsWith("Generic"))?.n ?? null;
        const y = structuredClone(g); const seed = g.seed + 2032;
        y.Gn = E.newGeneral(d!, g.party, g.me, op2, g.Gn!.vp, opVp2, null, g.diff, seed, {}, 0, g.mgr ?? "data", g.len ?? 12);
        y.Gn.nat += T.nat; y.Gn.nx = { ...(y.Gn.nx ?? {}), cycle: 2032, approval: T.approval }; y.Gn.trend = [{ w: 0, ...E.snapshot(d!, y.Gn) }];
        y.op = op2; y.opVp = opVp2; y.seed = seed; y.rng = seed ^ 0x2032; y.night = undefined; y.hund = undefined; y.trophies = undefined; y.speech = undefined; y.logged = undefined; y.phase = "general";
        y.log = [{ t: 1, kind: "event", s: `2032: President ${g.me} runs for a second term at ${T.approval} percent approval, against ${op2}.` }];
        commit(y);
      }} /> : null}
      {g.phase === "over" && g.hund ? <div className="y28-hund-sum px-note">Your first hundred days: approval {g.hund.approval.toFixed(0)} percent, {g.hund.passed.length} of 3 priorities signed, 2030 House outlook {g.hund.midHouse >= 0 ? "+" : ""}{g.hund.midHouse} seats.</div> : null}
      {g.phase === "over" && !g.night ? (
        <div className="px-lobby y28-result">
          <section className="px-step">
            <span className={cls("px-tag", g.lost ? "hot" : "real")}>{g.lost ? "Campaign over" : "Nominee"}</span>
            <h2 className="y28-big">{g.lost ? "The road ends here" : `${g.me} is the ${partyName(g.party)} nominee`}</h2>
            <p className="px-note">{g.lost ?? `You won ${g.P?.field[0].del.toLocaleString() ?? 0} delegates and ${g.P?.field[0].wins ?? 0} contests.`}</p>
            <Trophies ids={g.trophies ?? []} />
            <div className="px-row">
              {!g.lost ? <button type="button" className="px-press" onClick={() => { const y = structuredClone(g); y.mode = "full"; y.phase = "vp"; y.trophies = undefined; setG(y); save28(y); }}>Keep going to November</button> : null}
              <button type="button" className="px-press ghost" onClick={again}>Run again</button><button type="button" className="px-press ghost" onClick={menu}>Main menu</button>
            </div>
          </section>
        </div>
      ) : null}
    </>,
    foot,
  );
}
