// Ratings, colors and number formats shared by every On Point map, chart and table.
// Margins are always Republican minus Democratic, in points: positive leans R, negative leans D.

export type Cat = "D3" | "D2" | "D1" | "D0" | "T" | "R0" | "R1" | "R2" | "R3" | "X";
export const CATS: Exclude<Cat, "X">[] = ["D3", "D2", "D1", "D0", "T", "R0", "R1", "R2", "R3"];
export const CAT_NAME: Record<Cat, string> = {
  D3: "Safe D", D2: "Likely D", D1: "Lean D", D0: "Tilt D", T: "Toss up",
  R0: "Tilt R", R1: "Lean R", R2: "Likely R", R3: "Safe R", X: "No race",
};
export const RATING_TO_CAT: Record<string, Cat> = {
  "Safe D": "D3", "Likely D": "D2", "Lean D": "D1", "Tilt D": "D0", "Toss up": "T",
  "Tilt R": "R0", "Lean R": "R1", "Likely R": "R2", "Safe R": "R3",
};

/** Lester's scale: 0 to 2 tilt, 2 to 6 lean, 6 to 12 likely, 12 and up safe. */
export const CUTS: [number, number, number] = [2, 6, 12];

export function classify(marginR: number | null | undefined, cuts: [number, number, number] = CUTS): Cat {
  if (marginR == null || Number.isNaN(marginR)) return "X";
  const a = Math.abs(marginR);
  if (a < 0.25) return "T";
  const s = marginR < 0 ? "D" : "R";
  return (a < cuts[0] ? `${s}0` : a < cuts[1] ? `${s}1` : a < cuts[2] ? `${s}2` : `${s}3`) as Cat;
}

const HATCH: Partial<Record<Cat, string>> = { D0: "url(#op-hD0)", R0: "url(#op-hR0)" };
/** Fill for SVG shapes. Tilt ratings get the hatched pattern that OpPatterns defines. */
export function catFill(c: Cat, hatch = true): string {
  if (hatch && HATCH[c]) return HATCH[c] as string;
  if (c === "X") return "var(--op-nu)";
  if (c === "T") return "var(--op-tu)";
  return `var(--op-${c.toLowerCase()})`;
}
export const catFlat = (c: Cat) => catFill(c, false);
/** True when a label on this fill should be dark ink. */
export const catLight = (c: Cat) => ["D1", "D0", "T", "R1", "R0", "X"].includes(c);

/** County ramp: six steps a side, by absolute margin. */
const STEPS = [5, 10, 20, 30, 45];
export function marginFill(marginR: number | null | undefined): string {
  if (marginR == null || Number.isNaN(marginR)) return "var(--op-nodata)";
  const a = Math.abs(marginR);
  let i = STEPS.findIndex((s) => a < s);
  if (i < 0) i = STEPS.length;
  return `var(--op-${marginR < 0 ? "d" : "r"}m${i + 1})`;
}
export const RAMP_STEPS = STEPS;

export function fmtMargin(marginR: number | null | undefined, digits = 1): string {
  if (marginR == null || Number.isNaN(marginR)) return "n/a";
  if (Math.abs(marginR) < 0.05) return "Even";
  return `${marginR < 0 ? "D" : "R"}+${Math.abs(marginR).toFixed(digits)}`;
}
export const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");
export const partyOf = (m: number) => (Math.abs(m) < 0.05 ? "T" : m < 0 ? "D" : "R");
