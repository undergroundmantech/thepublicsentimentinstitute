// SAMPLE DATA for the design system page only. Every chart that uses it is labeled Sample data.
// Real pages pass their own series from the polling feeds.
import type { Poll, Series } from "./PollingAverage";
import type { PollRow } from "./PollTable";

function walk(seed: number, n: number, start: number, drift: number, wobble: number) {
  let x = seed, v = start; const out: number[] = [];
  for (let i = 0; i < n; i++) { x = (x * 9301 + 49297) % 233280; v += drift + ((x / 233280) - 0.5) * wobble; out.push(+v.toFixed(1)); }
  return out;
}
const days = (n: number, from = "2026-06-01", step = 7) => Array.from({ length: n }, (_, i) => { const d = new Date(from + "T12:00:00"); d.setDate(d.getDate() + i * step); return d.toISOString().slice(0, 10); });

const T = days(27);
const dem = walk(7, 27, 46.2, 0.1, 0.9), rep = walk(19, 27, 44.8, -0.04, 0.9);
export const SAMPLE_BALLOT: Series[] = [
  { name: "Democrats", party: "D", points: T.map((t, i) => ({ t, v: dem[i] })) },
  { name: "Republicans", party: "R", points: T.map((t, i) => ({ t, v: rep[i] })) },
];
export const SAMPLE_BALLOT_POLLS: Poll[] = T.flatMap((t, i) => [0, 1].map((k) => ({ t, pollster: "Sample", vals: { Democrats: +(dem[i] + Math.sin(i * 3 + k) * 2.2).toFixed(1), Republicans: +(rep[i] + Math.cos(i * 2 + k) * 2.2).toFixed(1) } })));
const ap = walk(3, 27, 43.5, -0.06, 0.8), dis = walk(11, 27, 53.2, 0.07, 0.8);
export const SAMPLE_APPROVAL: Series[] = [
  { name: "Approve", party: "A", points: T.map((t, i) => ({ t, v: ap[i] })) },
  { name: "Disapprove", party: "X", points: T.map((t, i) => ({ t, v: dis[i] })) },
];
export const SAMPLE_ROWS: PollRow[] = [
  { dates: "Nov 18 to 20", pollster: "Sample Poll A", sample: "1,200", pop: "LV", a: ["Dem", 49.1], b: ["Rep", 45.0], grade: "gold" },
  { dates: "Nov 15 to 19", pollster: "Sample Poll B", sample: "980", pop: "RV", a: ["Dem", 47.6], b: ["Rep", 46.2] },
  { dates: "Nov 12 to 16", pollster: "Sample Poll C", sample: "1,500", pop: "LV", a: ["Dem", 46.0], b: ["Rep", 47.4], grade: "lean" },
  { dates: "Nov 10 to 14", pollster: "Sample Poll D", sample: "2,000", pop: "RV", a: ["Dem", 48.8], b: ["Rep", 44.1], onPoint: true },
  { dates: "Nov 8 to 11", pollster: "Sample Poll E", sample: "800", pop: "A", a: ["Dem", 45.0], b: ["Rep", 45.0], grade: "out" },
];
