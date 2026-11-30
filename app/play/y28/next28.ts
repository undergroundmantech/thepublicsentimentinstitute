// Campaign 2028, the Steam systems. Pure functions over the same plain state, so every game still saves as JSON and
// replays from its seed. Everything here reads public/play/2028.json:
//   platform    the fifteen issue positions of the On Point voter model; moving a position moves every state by how that
//               state's own voters react to it (plat.fx), not by a flat rule
//   polls       commissioned polls of any size: a small poll is cheap and can mislead, a big one is sharp and costs more
//   personas    six composite voters in each battleground, each the weight of a real group of respondents, whose lean moves
//               with the race in their state and with the platform on the issues they react to
//   news        one story a week the press is chasing; ride it if your position wins it, change the subject if not
//   scars       a scandal that went badly stays in the news and fades week by week
//   rival       the other campaign has a personality, aggressive, cautious or populist, and reacts to what you do
//   primaries   the expectations game: the press sets a number for you in each early contest, and beating it is what counts
//   term        after the hundred days, a full term and the 2032 race, starting from the approval you earned
//   packs       events and scandals from data files in public/play/content, so new content is a file, not code
//   run file    the full saved game with its seed and every action, to reproduce any bug exactly
import type { Data, GenS, PrimS, Party, Res, LogItem, Crisis } from "./engine28";
import * as E from "./engine28";
import { CARDS, CRISES } from "./cards28";

// ------------------------------------------------------------- the data the voter model adds to 2028.json
export type PlatDim = { k: string; l: string };
export type Persona = { n: string; age: string; race: string; edu: string; g: "M" | "F"; v24: string; top: string; outlook: string; share: number; lean: number; fx: number[]; real: number };
export type PlatData = { dims: PlatDim[]; scale: string; pos: Record<Party, Record<string, number[]>>; fx: Record<string, number[]>; lean: Record<string, number>; note: string };
export type DataX = Data & { plat?: PlatData; personas?: Record<string, Persona[]> };
const X = (d: Data) => d as DataX;

export type News = { k: number; title: string; heat: number; w: number; rode?: boolean; dodged?: boolean };
export type Scar = { t: string; h: number; w: number };
export type OpStyle = "aggressive" | "cautious" | "populist";
export type IPoll = { w: number; st: string; n: number; m: number; moe: number };
export type Act = { w: number; at?: string; t: string };
/** Everything the Steam systems keep, in one place on the general election state. */
export type NX = { plat?: number[]; base?: number[]; rd?: number[]; platW?: number; news?: News | null; scars?: Scar[]; style?: OpStyle; atkW?: number;
  ipolls?: IPoll[]; acts?: Act[]; cycle?: number; approval?: number; start?: number[] };
export const nx = (s: GenS): NX => (s.nx ??= {});

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const stIx = (d: Data, st: string) => d.states.findIndex((x) => x.st === st);
const baseSt = (st: string) => st.split("-")[0];
const opParty = (p: Party): Party => (p === "D" ? "R" : "D");

// ============================================================= 1. the platform on the real voter model
export const hasPlat = (d: Data) => !!X(d).plat?.dims?.length;
export const dims = (d: Data) => X(d).plat?.dims ?? [];
/** A candidate's positions on the model's issues; the party's average for a name the model has no positions for. */
export function platOf(d: Data, p: Party, name: string): number[] {
  const P = X(d).plat; if (!P) return [];
  const own = P.pos[p]?.[name]; if (own) return own.slice();
  const all = Object.values(P.pos[p] ?? {}); if (!all.length) return P.dims.map(() => 0);
  return P.dims.map((_, k) => all.reduce((a, v) => a + v[k], 0) / all.length);
}
export const partyMean = (d: Data, p: Party) => { const all = Object.values(X(d).plat?.pos[p] ?? {}); const n = Math.max(1, all.length); return dims(d).map((_, k) => all.reduce((a, v) => a + v[k], 0) / n); };
/** The national effect of each issue, R minus D points per step of the Democrat's position, weighted by votes. */
export function natFx(d: Data): number[] {
  const P = X(d).plat; if (!P) return [];
  let t = 0; const out = P.dims.map(() => 0);
  for (const x of d.states) { if (x.st.includes("-")) continue; const f = P.fx[x.st]; if (!f) continue; t += x.votes; f.forEach((v, k) => (out[k] += v * x.votes)); }
  return out.map((v) => v / Math.max(1, t));
}
/** How each state's margin moves, R minus D, from the player's platform against where the candidate started. */
export function platRD(d: Data, s: GenS): number[] {
  const P = X(d).plat; const N = nx(s); if (!P || !N.plat || !N.base) return d.states.map(() => 0);
  const side = s.party === "D" ? 1 : -1; // a Republican's step moves the margin the other way
  return d.states.map((x) => { const f = P.fx[baseSt(x.st)]; if (!f) return 0; let m = 0; f.forEach((v, k) => (m += v * (N.plat![k] - N.base![k]))); return side * m; });
}
/** Start the platform for the general: the nominee's own positions plus whatever the primary moved. */
export function initPlat(d: Data, s: GenS) {
  if (!hasPlat(d)) return; const N = nx(s); if (N.base) return;
  N.base = platOf(d, s.party, s.me); N.plat = N.base.slice(); N.rd = d.states.map(() => 0);
}
/** Roll out a new platform. One policy rollout a week, at most one step on any issue, two days of the candidate's time.
 * Each state moves by how its own voters react; moving away from your party costs your base some enthusiasm, and moving
 * far from where you started gets you called a flip flopper. */
export function setPlatform(d: Data, s: GenS, pos: number[]): Res & { lines?: { l: string; v: number }[] } {
  initPlat(d, s); const N = nx(s); if (!N.plat || !N.base) return { ok: false, t: "The platform needs the model's issue data." };
  if (N.platW === s.week) return { ok: false, t: "You already rolled out a policy change this week." };
  if (s.days < 2) return { ok: false, t: "A policy rollout takes two days." };
  const next = pos.map((v, k) => clamp(Math.round(v * 2) / 2, N.plat![k] - 1, N.plat![k] + 1)).map((v) => clamp(v, -2, 2));
  if (next.every((v, k) => v === N.plat![k])) return { ok: false, t: "Nothing changed." };
  const before = E.natMargin(d, E.myMargins(d, s));
  const pm = partyMean(d, s.party);
  const away = next.reduce((a, v, k) => a + (Math.abs(v - pm[k]) - Math.abs(N.plat![k] - pm[k])), 0);
  const flipOld = N.plat!.reduce((a, v, k) => a + Math.max(0, Math.abs(v - N.base![k]) - 1), 0);
  const flipNew = next.reduce((a, v, k) => a + Math.max(0, Math.abs(v - N.base![k]) - 1), 0);
  N.plat = next; N.platW = s.week; s.days -= 2;
  N.rd = platRD(d, s);
  s.enth[0] = clamp(s.enth[0] - 2.5 * away, 0, 100);
  const flip = -0.35 * (flipNew - flipOld); s.nat += flip;
  const after = E.natMargin(d, E.myMargins(d, s));
  const lines = [{ l: "Voters' reaction across the states", v: after - before - flip }, ...(flip ? [{ l: "Flip flop attacks", v: flip }] : []), ...(away ? [{ l: "Your base's enthusiasm", v: -away * 2.5 / 25 }] : [])];
  return { ok: true, t: `Policy rollout: your national margin moves ${after - before >= 0 ? "+" : ""}${(after - before).toFixed(2)} as voters in every state react.`, fx: after - before, lines };
}

// ============================================================= 2. commissioned polls of any size
export const POLL_N = [300, 600, 1000, 2000] as const;
export const pollCost = (s: GenS, n: number) => Math.round((0.3e6 + n * 900) * E.mgrOf(s).poll);
/** A poll's error on the margin, in points: about 52 over the square root of the sample. */
export const pollSdN = (n: number) => 52 / Math.sqrt(n);
export function commissionPoll(d: Data, s: GenS, st: string, n: number, G: { rng: number }): Res {
  const cost = pollCost(s, n); if (s.cash < cost) return { ok: false, t: `A ${n} voter poll costs ${E.usd(cost)}.` };
  const i = stIx(d, st); if (i < 0) return { ok: false, t: "No such state." };
  s.cash -= cost; s.spent = (s.spent ?? 0); s.polledW = { ...(s.polledW ?? {}), [st]: s.week };
  const sd = pollSdN(n) * E.mgrOf(s).poll;
  if (s.fog) s.fog[i] = E.gauss(G) * sd * 0.8;
  const m = E.myMargins(d, s)[i] + (s.fog?.[i] ?? 0); const moe = 1.96 * sd;
  const N = nx(s); N.ipolls = [...(N.ipolls ?? []), { w: s.week, st, n, m: Math.round(m * 10) / 10, moe: Math.round(moe * 10) / 10 }].slice(-40);
  return { ok: true, t: `${n} voter poll of ${d.states[i].n}: ${E.lead(m)}, give or take ${moe.toFixed(1)}. ${n <= 300 ? "A small sample: it can mislead you." : n >= 2000 ? "A big sample: as sharp as a poll gets." : ""}`.trim(), fx: 0 };
}

// ============================================================= 3. voter personas
export type PersonaNow = { p: Persona; lean: number; was: number; status: string; why: string };
const ISSUE_DIMS: [RegExp, string[]][] = [
  [/econom|cost|jobs/i, ["cash", "tariffs", "populism"]], [/health|medicare|social security/i, ["aca", "maha"]], [/immigra|border/i, ["deport", "path"]],
  [/foreign|war|israel/i, ["iran_war", "israel_aid", "greenland"]], [/corrupt|democracy|government/i, ["stock_ban", "doge"]], [/energy|climate/i, ["data_centers"]],
  [/civil|abortion|rights|trans|culture/i, ["anti_woke", "faith"]], [/crime|guns/i, ["anti_woke", "deport"]], [/educat/i, ["anti_woke", "doge"]],
];
export const issueDims = (top: string) => ISSUE_DIMS.find(([r]) => r.test(top))?.[1] ?? ["populism"];
/** Each persona now, in the player's favor: their group's lean in Harris against Vance, moved by how the race in their
 * state has moved from that baseline, and by the platform on the issues they react to. */
export function personasNow(d: Data, s: GenS, st: string): PersonaNow[] {
  const P = X(d).personas?.[st]; if (!P?.length) return [];
  const i = stIx(d, st); if (i < 0) return [];
  const side = s.party === "D" ? -1 : 1; // R minus D into the player's favor
  const hv = d.px?.["Harris|Vance"]?.[i] ?? d.states[i].m;
  const now = E.marginsRD(d, s)[i]; const shift = now - hv; const shift0 = (nx(s).start?.[i] ?? now) - hv;
  const N = nx(s); const D = dims(d); const sideP = s.party === "D" ? 1 : -1;
  return P.map((p) => {
    const plat = N.plat && N.base ? p.fx.reduce((a, v, k) => a + sideP * v * (N.plat![k] - N.base![k]) * 3, 0) : 0;
    const rd = clamp(p.lean + shift * 1.6 + plat, -99, 99); const lean = side * rd; const was = side * clamp(p.lean + shift0 * 1.6, -99, 99);
    const status = lean > 30 ? "With you" : lean > 8 ? "Leaning your way" : lean > -8 ? "Undecided" : lean > -30 ? "Leaning their way" : "With them";
    const ks = issueDims(p.top); const best = ks.map((k) => D.findIndex((x) => x.k === k)).filter((k) => k >= 0)
      .map((k) => ({ k, v: sideP * p.fx[k] * -1 })).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0];
    const why = best ? `Cares most about ${p.top.toLowerCase()}. ${D[best.k].l}: ${best.v > 0 ? "supporting it" : "opposing it"} wins ${p.g === "F" ? "her" : "him"} over.` : `Cares most about ${p.top.toLowerCase()}.`;
    return { p, lean, was, status, why };
  });
}

// ============================================================= 4. election night: the late count
/** States whose last ballots, mail and the big cities, are counted last and lean the other way from the early count. */
export const LATE_COUNT: Record<string, number> = { PA: 2.2, MI: 1.6, WI: 1.8, AZ: -1.4, NV: 1.5, GA: 1.2, NC: 0.6, CA: 2.5, OR: 1.2, WA: 1.2, NY: 1.0, IL: 1.0, MN: 0.8, NM: 0.8 };
/** The margin shown at a share counted, in the player's favor: early, Election Day, then the late count. */
export function lateShift(st: string, party: Party, f: number): number {
  const L = LATE_COUNT[baseSt(st)] ?? 0; if (!L) return 0; const side = party === "D" ? 1 : -1;
  // until the last fifth is in, the shown margin runs the other way by part of what the late count will add back
  return f < 0.8 ? -side * L * 0.6 * (1 - f / 0.8) : 0;
}

// ============================================================= 5. the rival's personality
export const STYLES: Record<OpStyle, { name: string; blurb: string }> = {
  aggressive: { name: "Aggressive", blurb: "Answers every attack with a bigger one and spends hardest on negative ads." },
  cautious: { name: "Cautious", blurb: "Protects narrow leads, avoids risks, rarely attacks first." },
  populist: { name: "Populist", blurb: "Lives in the industrial Midwest, holds rallies and fires up its base." },
};
export function initStyle(s: GenS, G: { rng: number }) { const N = nx(s); if (N.style) return; const k = E.rand(G); N.style = k < 0.36 ? "aggressive" : k < 0.68 ? "cautious" : "populist"; }
const RUST = ["PA", "MI", "WI", "OH", "MN", "IA"];
export function rivalWeek(d: Data, s: GenS, G: { rng: number }, out: LogItem[]) {
  const N = nx(s); const st = N.style; if (!st) return; const k = E.DIFF[s.diff].opp; const ms = E.myMargins(d, s);
  if (st === "aggressive") {
    if (N.atkW === s.week) { const hit = 0.28 * k * (0.7 + E.rand(G) * 0.6); s.nat -= hit; out.push({ t: s.week, kind: "rival", s: `${s.op} answered your attack ads with a bigger wave of their own.`, fx: -hit }); }
    const top = d.states.map((x, i) => ({ i, w: x.ev / (1 + Math.abs(ms[i]) ** 1.5) })).sort((a, b) => b.w - a.w).slice(0, 3);
    for (const x of top) s.opAds[x.i] += 0.18 * k;
  } else if (st === "cautious") {
    const hold = d.states.map((x, i) => ({ i, m: ms[i] })).filter((x) => x.m < 0 && x.m > -3.5).slice(0, 4);
    for (const x of hold) s.opAds[x.i] += 0.22 * k;
    if (hold.length) out.push({ t: s.week, kind: "rival", s: `${s.op}'s cautious campaign spent the week protecting narrow leads in ${hold.map((x) => d.states[x.i].st).join(", ")}.` });
  } else {
    const at = RUST.map((x) => stIx(d, x)).filter((i) => i >= 0).sort((a, b) => Math.abs(ms[a]) - Math.abs(ms[b])).slice(0, 2);
    for (const i of at) s.pers[i] -= 0.22 * k;
    s.enth[1] = clamp(s.enth[1] + 1.2, 0, 100);
    out.push({ t: s.week, kind: "rival", s: `${s.op} packed arenas in ${at.map((i) => d.states[i].n).join(" and ")}; their base is fired up.` });
  }
}

// ============================================================= 6. the news cycle and the scars
const NEWS_T: Record<string, string[]> = {
  israel_aid: ["Congress fights over a new aid package for Israel"], iran_war: ["Strikes on Iran dominate the week"], tariffs: ["Prices jump as new tariffs hit"],
  deport: ["Raids and deportations lead every newscast"], path: ["A bipartisan citizenship bill surfaces in the Senate"], maha: ["A food dye ban splits the country"],
  aca: ["Premiums spike as subsidies lapse"], doge: ["Agency cuts close a veterans clinic"], stock_ban: ["A senator's perfectly timed stock trades"], data_centers: ["A town fights a giant AI data center"],
  populism: ["A strike shuts down a major automaker"], faith: ["A prayer in schools case reaches the Supreme Court"], anti_woke: ["A school board fight goes national"],
  greenland: ["The Greenland talks collapse"], cash: ["The rebate checks debate"],
};
/** One story a week. It favors whoever is closer to the voters on it, unless someone changes the subject. */
export function dealNews(d: Data, s: GenS, G: { rng: number }) {
  const D = dims(d); if (!D.length) return; const k = Math.floor(E.rand(G) * D.length);
  const ts = NEWS_T[D[k].k] ?? [D[k].l]; nx(s).news = { k, title: ts[Math.floor(E.rand(G) * ts.length)], heat: 0.7 + E.rand(G) * 0.6, w: s.week };
}
/** Who the story favors, in points to the player: how much better the player's position is than the rival's with the
 * country's voters on that issue. */
export function newsEdge(d: Data, s: GenS): number {
  const n = nx(s).news; if (!n) return 0; const f = natFx(d)[n.k] ?? 0;
  const me = nx(s).plat?.[n.k] ?? platOf(d, s.party, s.me)[n.k] ?? 0; const op = platOf(d, opParty(s.party), s.op)[n.k] ?? 0;
  return clamp(-f * (me - op) * 1.2, -1, 1);
}
export function rideNews(d: Data, s: GenS): Res {
  const n = nx(s).news; if (!n || n.w !== s.week) return { ok: false, t: "No story this week." }; if (n.rode || n.dodged) return { ok: false, t: "You already played this story." };
  if (s.days < 2) return { ok: false, t: "Riding a story takes two days of interviews." };
  s.days -= 2; n.rode = true; const e = newsEdge(d, s) * n.heat; s.nat += e;
  return { ok: true, t: e >= 0 ? `You rode "${n.title}": your position wins it, +${e.toFixed(2)}.` : `You leaned into "${n.title}" and it backfired: voters side with ${s.op} on it, ${e.toFixed(2)}.`, fx: e };
}
export function dodgeNews(s: GenS): Res {
  const n = nx(s).news; if (!n || n.w !== s.week) return { ok: false, t: "No story this week." }; if (n.rode || n.dodged) return { ok: false, t: "You already played this story." };
  if (s.stamina < 15) return { ok: false, t: "Too tired to change the subject." };
  s.stamina -= 15; n.dodged = true; n.heat *= 0.4; return { ok: true, t: `You changed the subject. "${n.title}" cools down.`, fx: 0 };
}
export function addScar(s: GenS, t: string, sev = 1) { const N = nx(s); N.scars = [...(N.scars ?? []), { t, h: sev, w: s.week }]; }
export function newsWeek(d: Data, s: GenS, G: { rng: number }, out: LogItem[]) {
  const N = nx(s);
  // an unplayed story still lands on the side it favors, at half strength
  if (N.news && N.news.w === s.week && !N.news.rode && !N.news.dodged) { const e = newsEdge(d, s) * N.news.heat * 0.5; s.nat += e; if (Math.abs(e) >= 0.05) out.push({ t: s.week, kind: e >= 0 ? "event" : "bad", s: `"${N.news.title}" ran all week ${e >= 0 ? "in your favor" : `in ${s.op}'s favor`}.`, fx: e }); }
  if (N.scars?.length) {
    let tot = 0; N.scars = N.scars.map((x) => { tot += 0.12 * x.h; return { ...x, h: x.h * 0.6 }; }).filter((x) => x.h >= 0.15);
    if (tot > 0.02) { s.nat -= tot; out.push({ t: s.week, kind: "bad", s: `Old scandals are still in the news, fading.`, fx: -tot }); }
  }
  dealNews(d, s, { rng: G.rng + s.week * 97 });
}

// ============================================================= the week's hook, called from genEnd
export function nextWeek(d: Data, s: GenS, G: { rng: number }, out: LogItem[]) {
  initPlat(d, s); initStyle(s, G); rivalWeek(d, s, G, out); newsWeek(d, s, G, out);
  const N = nx(s); if (N.plat && N.base) N.rd = platRD(d, s);
}

// ============================================================= 7. the primary expectations game
/** The number the press sets for you in a contest: the public read of your share, which is not the truth. */
export function expectation(d: Data, s: PrimS, st: string): number {
  if (s.ex?.[st] != null) return s.ex[st];
  const me = s.field[0].n; const sh = E.primShares(d, s, st)[me] ?? 0;
  let h = 0; for (const c of st + me) h = (h * 31 + c.charCodeAt(0)) >>> 0; const noise = ((h % 1000) / 1000 - 0.5) * 8;
  return Math.max(1, Math.round(sh + noise + (s.buzz - 50) / 10));
}
/** Lower the bar: a day of interviews saying the state is hard for you. The bar drops, and your buzz with it. */
export function lowerBar(d: Data, s: PrimS, st: string): Res {
  if (s.days < 1) return { ok: false, t: "No time left this turn." };
  const cur = expectation(d, s, st); s.ex = { ...(s.ex ?? {}), [st]: Math.max(1, cur - 3) }; s.days -= 1; s.buzz = clamp(s.buzz - 3, 0, 100);
  return { ok: true, t: `You told reporters ${E.nameOf(d, st)} is an uphill climb. The bar drops to ${s.ex[st]} percent.` };
}
/** After a contest: beating the press's number is what moves money and momentum, in the early states above all. */
export function afterContest(d: Data, s: PrimS, st: string, out: LogItem[]) {
  const me = s.field[0].n; const got = s.results[st]?.sh[me]; if (got == null) return;
  const ex = expectation(d, s, st); const diff = got - ex; const early = (d.primary[s.party].cal.find((c) => c[0] === st)?.[1] ?? 4) === 1;
  const k = (early ? 0.6 : 0.2) * diff / 100; s.field[0].mom += k; s.buzz = clamp(s.buzz + diff * (early ? 1.2 : 0.4), 0, 100);
  if (Math.abs(diff) >= 2) out.push({ t: s.t, kind: diff > 0 ? "result" : "bad", s: `${E.nameOf(d, st)}: you ${diff > 0 ? "beat" : "fell short of"} expectations by ${Math.abs(diff).toFixed(0)} points, ${got.toFixed(0)} against the ${ex} the press set.`, fx: k });
}

// ============================================================= 8. a full term and 2032
export type TermPlan = { approval: number; nat: number; note: string };
export function termOf(h: { approval: number; passed: string[]; midHouse: number }): TermPlan {
  const yrs = clamp(h.approval + (h.passed.length - 1.5) * 1.5 + h.midHouse * 0.05, 25, 70);
  const nat = (yrs - 46) / 2.2;
  return { approval: Math.round(yrs), nat: Math.round(nat * 10) / 10, note: yrs >= 50 ? "A popular president: the race starts on your terms." : yrs >= 44 ? "A divided country: a coin flip start." : "Underwater: you start behind and have to earn it back." };
}

// ============================================================= 9. content packs
export type Pack = { id: string; name: string; cards?: (typeof CARDS)[number][]; crises?: (typeof CRISES)[number][] };
let packsLoaded = false;
/** Loads every pack listed in public/play/content/index.json once and adds its events and scandals to the decks. */
export async function loadPacks(): Promise<string[]> {
  if (packsLoaded) return []; packsLoaded = true; const got: string[] = [];
  try {
    const ix = await fetch("/play/content/index.json").then((r) => (r.ok ? r.json() : { packs: [] })) as { packs: string[] };
    for (const f of ix.packs ?? []) {
      try {
        const p = (await fetch(`/play/content/${f}`).then((r) => r.json())) as Pack;
        for (const c of p.cards ?? []) if (!CARDS.some((x) => x.id === c.id)) CARDS.push(c);
        for (const c of p.crises ?? []) if (!CRISES.some((x) => x.id === c.id)) CRISES.push(c);
        got.push(p.name);
      } catch { /* a broken pack is skipped */ }
    }
  } catch { /* no packs */ }
  return got;
}

// ============================================================= 10. custom candidates from the editor
export type Custom = { v: 1; n: string; party: Party; home: string; strength: number; pos: number[]; lane: string };
const CK = "opp.y28.custom.v1";
export function loadCustom(): Custom[] { try { return JSON.parse(localStorage.getItem(CK) || "[]") as Custom[]; } catch { return []; } }
export function saveCustom(c: Custom[]) { try { localStorage.setItem(CK, JSON.stringify(c)); } catch { /* storage off */ } }
/** Adds the player's own candidates to the data: positions on the model's issues, a home state and an overall strength. */
export function withCustom(d: Data, list = loadCustom()): Data {
  if (!list.length) return d; const out = structuredClone(d) as DataX;
  for (const c of list) {
    const base = out.cands[c.party][0]; if (!base || out.cands[c.party].some((x) => x.n === c.n)) continue;
    const i = out.states.findIndex((x) => x.st === c.home);
    // the candidate's effect on every state, R minus D: its overall strength everywhere and a home state edge
    const sg = c.party === "D" ? -1 : 1; const eff = out.states.map((x, k) => sg * (c.strength + (k === i || baseSt(x.st) === c.home ? 3 : 0)));
    out.cands[c.party].push({ ...structuredClone(base), n: c.n, c: c.lane || "Custom candidate", nat: -c.strength * (c.party === "D" ? 1 : -1), home: c.home ? { [c.home]: 3 } : {}, hyp: 1, lane: c.lane || "custom",
      nom: 0.05, field: 1, eff, effSrc: "custom", note: "Built in the scenario editor.", src: "custom", sim: {} });
    if (out.plat && c.pos.length === out.plat.dims.length) out.plat.pos[c.party][c.n] = c.pos.slice();
  }
  return out;
}

// ============================================================= 11. the run file
export function logAct(s: GenS, t: string, at?: string) { const N = nx(s); N.acts = [...(N.acts ?? []), { w: s.week, at, t: t.slice(0, 160) }].slice(-600); }
export type RunFile = { kind: "campaign2028-run"; v: 1; saved: string; game: unknown };
export const runFile = (g: unknown): RunFile => ({ kind: "campaign2028-run", v: 1, saved: new Date().toISOString(), game: g });
export function readRun(t: string): unknown | null { try { const j = JSON.parse(t); return j?.kind === "campaign2028-run" ? j.game : null; } catch { return null; } }

export type { Crisis };
