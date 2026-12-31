"use client";
// The 2028 map, drawn the way the county war room is: every state in its real outline as a clean vector shape, shaded
// by margin, with a thin dark line between neighbors and a light edge on the one you have picked. The small
// northeastern states, DC and the Maine and Nebraska districts also get a labeled box down the right edge, so each
// one is easy to read and to click. The campaign's marks sit on top: your bus, the rival's stops, rally bursts and,
// on election night, the calls.
import React from "react";
import { US_STATE_PATHS, MAP_W, MAP_H } from "./statePaths28";

const BOXES = ["VT", "NH", "MA", "RI", "CT", "NJ", "DE", "MD", "DC", "ME-1", "ME-2", "NE-1", "NE-2", "NE-3"];
const BOX_W = 54, BOX_H = 21, BOX_GAP = 28, BOX_Y0 = 16, COL = MAP_W + 6;
export const GW = COL + BOX_W + 10, GH = MAP_H;
const boxAt = (st: string) => { const i = BOXES.indexOf(st); return i < 0 ? null : { x: COL, y: BOX_Y0 + i * BOX_GAP + (i >= 9 ? 10 : 0) }; };
const CODES = Object.keys(US_STATE_PATHS);
// where a state's name sits: its centroid, moved where that lands in the sea or on a border
const NUDGE: Record<string, [number, number]> = { FL: [11, 0], MI: [9, 9], LA: [-8, 0], CA: [-5, 0], ID: [0, 9], KY: [5, 2], WV: [-3, 3], VA: [8, 0], NY: [5, 0], OK: [8, 0], TX: [3, 0], HI: [24, -6], MN: [-4, 0], IL: [1, 0], SC: [2, 0] };
const at = (st: string): [number, number] | null => { const p = US_STATE_PATHS[st]; if (!p) return null; const n = NUDGE[st] ?? [0, 0]; return [p.c[0] + n[0], p.c[1] + n[1]]; };
const NO_LABEL = new Set([...BOXES, "DC"]);

const DR = ["#13308f", "#2a5ee8", "#5b8cff", "#a9c2ff"], RR = ["#8f1028", "#e0284b", "#ff6f8a", "#ffbdc9"];
/** Fill for an R minus D margin. */
export function shade(m: number | null) {
  if (m == null || !isFinite(m)) return "#2f1f5a";
  const a = Math.abs(m), k = a >= 15 ? 0 : a >= 7 ? 1 : a >= 3 ? 2 : 3;
  return m < 0 ? DR[k] : RR[k];
}

export type Mark = { st: string; kind: "me" | "opp" | "burst" | "call" | "next" | "won" | "lost"; t0?: number; col?: string };
export type TileProps = {
  states: string[]; fill: (st: string) => string; label?: (st: string) => string | null; sel?: string | null; hov?: string | null; marks?: Mark[];
  onPick?: (st: string) => void; onHover?: (st: string | null) => void; dim?: (st: string) => boolean; title: string;
};
export default function TileMap28({ states, fill, label, sel, hov, marks = [], onPick, onHover, dim, title }: TileProps) {
  const inMap = new Set(states);
  const off = (st: string) => !inMap.has(st) || !!dim?.(st);
  const cls = (st: string) => [off(st) ? "dim" : "", inMap.has(st) ? "live" : "", sel === st ? "on" : "", hov === st && sel !== st ? "hov" : ""].filter(Boolean).join(" ");
  const pos = (st: string) => { const b = boxAt(st); return b ? [b.x + BOX_W / 2, b.y + BOX_H / 2] as [number, number] : at(st.split("-")[0]); };
  const evt = (st: string) => inMap.has(st) ? { onClick: () => onPick?.(st), onMouseEnter: () => onHover?.(st) } : { onMouseEnter: () => onHover?.(null) };
  // the picked state is drawn last, so its bright edge is never under a neighbor's
  const order = sel && CODES.includes(sel) ? [...CODES.filter((c) => c !== sel), sel] : CODES;
  return (
    <svg className="y28-map" viewBox={`0 0 ${GW} ${GH}`} role="img" aria-label={title} style={{ ["--ar" as string]: String(GW / GH) } as React.CSSProperties} onMouseLeave={() => onHover?.(null)}>
      <defs>
        <radialGradient id="y28sea" cx="45%" cy="40%" r="75%"><stop offset="0" stopColor="#241a48" /><stop offset="1" stopColor="#0d0820" /></radialGradient>
        <filter id="y28drop" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="5" stdDeviation="0" floodColor="#000" floodOpacity=".55" /></filter>
      </defs>
      <rect width={GW} height={GH} fill="url(#y28sea)" />
      <g className="land" filter="url(#y28drop)">
        {order.map((st) => <path key={st} d={US_STATE_PATHS[st].d} fill={inMap.has(st) ? fill(st) : "#2a2048"} className={cls(st)} {...evt(st)} />)}
      </g>
      <g className="lab" pointerEvents="none">
        {CODES.map((st) => { if (NO_LABEL.has(st)) return null; const lab = label ? label(st) : st; const p = at(st); if (!lab || !p) return null;
          return <text key={st} x={p[0]} y={p[1] + 3.4} className={off(st) ? "dim" : ""}>{lab}</text>; })}
      </g>
      <g className="boxes">
        {BOXES.map((st) => { const b = boxAt(st)!; const lab = (label ? label(st) : null) ?? st.replace("-", "");
          return <g key={st} className={cls(st)} {...evt(st)}><rect x={b.x} y={b.y} width={BOX_W} height={BOX_H} rx={2} fill={inMap.has(st) ? fill(st) : "#2a2048"} /><text x={b.x + BOX_W / 2} y={b.y + BOX_H / 2 + 3.6}>{lab}</text></g>; })}
      </g>
      <g className="mk" pointerEvents="none">
        {marks.map((mk, k) => { const p = pos(mk.st); if (!p) return null; const [x, y] = p;
          if (mk.kind === "me") return <g key={k} className="bus" transform={`translate(${x + 5} ${y - 17})`}><rect x={0.8} y={1.2} width={18} height={10} rx={2} fill="#000" opacity={0.6} /><rect width={18} height={10} rx={2} fill="#ffcc4d" stroke="#1b1328" strokeWidth={1} /><rect x={2.2} y={2} width={3.4} height={3.4} fill="#3a2a5a" /><rect x={7} y={2} width={3.4} height={3.4} fill="#3a2a5a" /><rect x={11.8} y={2} width={4.2} height={3.4} fill="#3a2a5a" /><circle cx={4.5} cy={10.4} r={2} fill="#1b1328" /><circle cx={13.5} cy={10.4} r={2} fill="#1b1328" /></g>;
          if (mk.kind === "opp") return <g key={k} transform={`translate(${x - 12} ${y + 9})`} className="x"><path d="M-4,-4L4,4M4,-4L-4,4" /></g>;
          if (mk.kind === "next") return <circle key={k} className="next" cx={x + 9} cy={y - 7} r={3.4} />;
          if (mk.kind === "won" || mk.kind === "lost") return <rect key={k} x={x + 6} y={y + 5} width={8} height={8} rx={1.5} fill={mk.col ?? (mk.kind === "won" ? "#41e08f" : "#ff3b5c")} stroke="#000" strokeWidth={1.2} />;
          return <circle key={`${mk.st}${mk.kind}${mk.t0 ?? k}`} className="burst" cx={x} cy={y} r={6} stroke={mk.col ?? (mk.kind === "call" ? "#fff6e0" : "#ffcc4d")} />;
        })}
      </g>
    </svg>
  );
}
