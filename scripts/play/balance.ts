// Campaign 2028 balance bot: an automated player runs thousands of general elections with fixed strategies and reports any
// strategy that wins far more often than the others, so balance problems are caught before players and reviewers find them.
// Run from the repo root:  npx tsx scripts/play/balance.ts [games per strategy, default 200] [difficulty, default lean]
// Pure engine, no browser: the same functions the game calls, the same seeds, so any odd game can be replayed exactly.
import fs from "node:fs";
import path from "node:path";
import * as E from "../../app/play/y28/engine28";
import * as NX from "../../app/play/y28/next28";

const d = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/play/2028.json"), "utf8")) as E.Data;
const N = Number(process.argv[2] ?? 200); const diff = (process.argv[3] ?? "lean") as E.Diff;

type Strat = { name: string; week: (s: E.GenS, G: { rng: number }) => void };
const closest = (s: E.GenS, k = 4) => { const ms = E.readMargins(d, s); return d.states.map((x, i) => ({ st: x.st, w: x.ev / (1 + Math.abs(ms[i]) ** 1.5) })).filter((x) => !x.st.includes("-")).sort((a, b) => b.w - a.w).slice(0, k).map((x) => x.st); };
const spendDays = (s: E.GenS, f: () => E.Res) => { let guard = 0; while (s.days > 0 && guard++ < 20) { const r = f(); if (!r.ok) break; } };
const STRATS: Strat[] = [
  { name: "Rallies only", week: (s) => { const c = closest(s, 3); let k = 0; spendDays(s, () => E.genRally(d, s, c[k++ % c.length])); } },
  { name: "Television only", week: (s, G) => { for (const st of closest(s, 5)) E.genTV(d, s, st, Math.max(0, Math.min(s.cash * 0.12, 12e6)), "contrast", G); spendDays(s, () => E.genFund(d, s, "call")); } },
  { name: "Attack ads", week: (s, G) => { for (const st of closest(s, 5)) E.genTV(d, s, st, Math.max(0, Math.min(s.cash * 0.12, 12e6)), "attack", G); spendDays(s, () => E.genFund(d, s, "call")); } },
  { name: "Ground game", week: (s) => { for (const st of closest(s, 4)) if (!s.offices.includes(st)) E.genOffice(d, s, st); const c = closest(s, 3); let k = 0; spendDays(s, () => E.genHall(d, s, c[k++ % c.length])); } },
  { name: "Balanced", week: (s, G) => { const c = closest(s, 4); E.genTV(d, s, c[0], Math.min(s.cash * 0.1, 10e6), "contrast", G); if (!s.offices.includes(c[1])) E.genOffice(d, s, c[1]); let k = 0; spendDays(s, () => (k++ % 2 ? E.genRally(d, s, c[k % c.length]) : E.genFund(d, s, "dinner"))); } },
  { name: "Platform to the center", week: (s, G) => { if (NX.hasPlat(d)) { NX.initPlat(d, s); const nf = NX.natFx(d); const cur = s.nx!.plat!; NX.setPlatform(d, s, cur.map((v, k) => v + (-nf[k] > 0 ? 1 : -1))); } const c = closest(s, 3); E.genTV(d, s, c[0], Math.min(s.cash * 0.1, 10e6), "contrast", G); let k = 0; spendDays(s, () => E.genRally(d, s, c[k++ % c.length])); } },
  { name: "Do nothing", week: () => {} },
];
const pairs: [string, string][] = [["Harris", "Vance"], ["Newsom", "Vance"], ["Ocasio-Cortez", "Rubio"], ["Shapiro", "Carlson"]];
const rows: { name: string; side: E.Party; win: number; ev: number }[] = [];
for (const st of STRATS) for (const side of ["D", "R"] as E.Party[]) {
  let win = 0, ev = 0;
  for (let k = 0; k < N; k++) {
    const [dn, rn] = pairs[k % pairs.length]; const me = side === "D" ? dn : rn, op = side === "D" ? rn : dn; const seed = 1000 + k * 7919;
    const G = { rng: seed ^ 0x5eed }; const s = E.newGeneral(d, side, me, op, null, null, null, diff, seed);
    while (!s.done) { st.week(s, G); E.genEnd(d, s, G); }
    const r = E.election(d, s, seed + 1); if (r.win) win++; ev += r.ev;
  }
  rows.push({ name: st.name, side, win: win / N, ev: ev / N });
}
const base = rows.filter((r) => r.name === "Do nothing");
console.log(`Campaign 2028 balance bot: ${N} games per strategy and side, difficulty ${diff}\n`);
console.log("Strategy".padEnd(26) + "Side  Win rate  Avg EV  Over doing nothing");
for (const r of rows) { const b = base.find((x) => x.side === r.side)!; console.log(r.name.padEnd(26) + r.side.padEnd(6) + `${(r.win * 100).toFixed(0)}%`.padEnd(10) + r.ev.toFixed(0).padEnd(8) + `${((r.win - b.win) * 100).toFixed(0)} pts`); }
const flag = rows.filter((r) => r.name !== "Do nothing").filter((r) => { const others = rows.filter((x) => x.side === r.side && x.name !== r.name && x.name !== "Do nothing"); const avg = others.reduce((a, x) => a + x.win, 0) / Math.max(1, others.length); return r.win - avg > 0.15; });
console.log(flag.length ? `\nTOO STRONG: ${flag.map((r) => `${r.name} as ${r.side}`).join(", ")} wins 15 points more often than the other strategies.` : "\nNo strategy runs away from the others.");
