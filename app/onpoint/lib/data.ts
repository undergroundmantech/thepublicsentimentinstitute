// Loads the map files in public/onpoint/maps once per visit.
// us.json comes from the On Point Map Maker. counties/XX.json holds one state's county shapes and its results.

export type UsState = { st: string; name: string; ev: number; m24: number; m28: number; lx: number; ly: number; d: string };
export type UsExtra = { st: string; name: string; ev: number; m24: number; m28: number; d?: string; lx?: number; ly?: number };
export type Seat = { st: string; name: string; party: "D" | "R"; rating?: string; est?: number; last?: number; lastY?: string };
export type PastRow = { m: number; t: string; a?: number };
export type UsData = {
  bbox: [number, number, number, number];
  states: UsState[];
  extra: UsExtra[];
  nat24: number;
  senate: { holdD: number; holdR: number; seats: Seat[]; sim?: Record<string, number> };
  gov: { holdD: number; holdR: number; seats: Seat[] };
  past: Record<"pres" | "sen" | "gov", Record<string, Record<string, PastRow>>>;
};
/** [fips, votes for a, votes for b, total votes] */
export type CountyRow = [string, number, number, number];
export type RaceRes = { a: [string, string]; b: [string, string]; u: CountyRow[]; t: [number, number, number] };
export type CountyFile = {
  st: string;
  vb: [number, number, number, number];
  c: [string, string, string][];
  res: Partial<Record<"pres" | "sen" | "gov", Record<string, RaceRes>>>;
};

// A page can point the maps elsewhere by setting window.__OP_MAP_BASE before the components load.
export const MAP_BASE: string = (globalThis as { __OP_MAP_BASE?: string }).__OP_MAP_BASE ?? "/onpoint/maps";
const cache = new Map<string, Promise<unknown>>();
function get<T>(url: string): Promise<T> {
  if (!cache.has(url)) cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(`${url} ${r.status}`); return r.json(); }));
  return cache.get(url) as Promise<T>;
}
export const loadUs = () => get<UsData>(`${MAP_BASE}/us.json`);
export const loadCounties = (st: string) => get<CountyFile>(`${MAP_BASE}/counties/${st.toUpperCase()}.json`);
export const loadCountyIndex = () => get<Record<string, Partial<Record<"pres" | "sen" | "gov", string[]>>>>(`${MAP_BASE}/counties/index.json`);

/** Republican minus Democratic margin in points for one county row. */
export function rowMargin(res: RaceRes, row: CountyRow): number | null {
  const [, a, b, tot] = row;
  if (!tot) return null;
  const dv = res.a[1] === "D" ? a : res.b[1] === "D" ? b : 0;
  const rv = res.a[1] === "R" ? a : res.b[1] === "R" ? b : 0;
  return ((rv - dv) / tot) * 100;
}
