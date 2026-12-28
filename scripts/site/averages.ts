// Rebuilds the polling averages the site shows from the poll lists in app/_polling.
//   npx tsx --tsconfig tsconfig.json scripts/site/averages.ts
// Writes public/data/averages.json and public/data/primaries-avg.json. Add new polls to the data files first.
import fs from "node:fs";
import { DESK_AGGREGATES, buildAggregate, MULTI_AGGREGATES, buildMulti } from "@/app/_polling/lib/aggregates";

const OUT = process.env.OUT ?? "public/data";
const W = (f: string, o: string) => { fs.writeFileSync(OUT + "/" + f, o); console.log(f, fs.statSync(OUT + "/" + f).size); };
const lines = (a: unknown[]) => "[\n" + a.map((x) => JSON.stringify(x)).join(",\n") + "\n]";
const r1 = (x: number) => Math.round(x * 10) / 10;

const keep = DESK_AGGREGATES.filter((d) => !/^2024-|^2025-/.test(d.id));
const avgs = keep.map((d) => { const b = buildAggregate(d);
  return { id: d.id, label: d.label, cat: d.category, title: d.title, a: d.seriesA, b: d.seriesB, latest: b.latest, n: b.polls.length,
    start: b.daily[0]?.date, line: b.daily.map((x) => [r1(x.a), r1(x.b)]),
    polls: b.polls.filter((p) => Number.isFinite(p.a) && Number.isFinite(p.b)).sort((x, y) => y.date.localeCompare(x.date)).map((p) => [p.date, p.pollster, p.sampleSize, p.sampleType, r1(p.a), r1(p.b), p.grade, Math.round((p.share ?? 0) * 1000) / 10]) }; });
W("averages.json", lines(avgs));
const prims = MULTI_AGGREGATES.map((d) => { const b = buildMulti(d); const lat = b.latest!; const ix = lat.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 8).map((x) => x[1]);
  return { id: d.id, title: d.title, names: ix.map((i) => d.series[i].label), start: b.daily[0].date, end: b.daily.at(-1)!.date, latest: ix.map((i) => lat[i]), line: b.daily.map((x) => ix.map((i) => x.v[i])),
    polls: b.polls.sort((x, y) => y.date.localeCompare(x.date)).slice(0, 60).map((p) => [p.date, p.pollster, p.sampleSize, p.sampleType, ...ix.map((i) => (Number.isFinite(p.v[i]) ? p.v[i] : null))]), n: b.polls.length }; });
W("primaries-avg.json", lines(prims));
