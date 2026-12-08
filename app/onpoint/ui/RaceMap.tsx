"use client";
// The race opener map: the state's counties or districts, shaded by the forecast the page computed, on the lit
// pedestal with the stacked shadow and the gloss bevel. Shapes sweep in west to east and end visible. The hover
// card is drawn on the body, so it sits at the cursor. With reduced motion the finished map shows at once.
import { useCallback, useState, type CSSProperties } from "react";
import { Tip, TipRow } from "./Tooltip";

export type RaceMapLabel = { t: string; s: string; c: string };

export default function RaceMap({ paths, fills, labels, label, focus }: { paths: { id: string; d: string }[]; fills: Record<string, string>; labels?: Record<string, RaceMapLabel>; label: string; focus?: string }) {
  const [vb, setVb] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [hov, setHov] = useState<{ id: string; x: number; y: number } | null>(null);
  const measure = useCallback((g: SVGGElement | null) => {
    if (!g) return;
    try { const b = g.getBBox(); if (b.width > 0) setVb({ x: b.x - b.width * 0.03, y: b.y - b.height * 0.03, w: b.width * 1.06, h: b.height * 1.06 }); } catch { /* not drawn yet */ }
  }, []);
  const firstX = (d: string) => { const m = /M\s*(-?[\d.]+)/.exec(d); return m ? Number(m[1]) : 0; };
  const delay = (d: string) => (vb ? `${Math.round(Math.max(0, Math.min(1, (firstX(d) - vb.x) / (vb.w || 1))) * 800)}ms` : "0ms");
  const t = hov && labels ? labels[hov.id] : null;
  const up = hov ? paths.find((p) => p.id === hov.id) : focus ? paths.find((p) => p.id === focus) : null;
  return (
    <div className="op-cstage op-racemap">
      <svg className={`op-cmap is-tilt${vb ? " is-sweep" : ""}`} viewBox={vb ? `${vb.x} ${vb.y} ${vb.w} ${vb.h}` : "0 0 100 60"} role="img" aria-label={label} onMouseLeave={() => setHov(null)} style={vb ? undefined : { opacity: 0 }}>
        <g ref={measure}>
          {paths.map((p) => (
            <path key={p.id} d={p.d} className="cty" fill={fills[p.id] ?? "var(--op-nu)"} style={{ "--d": delay(p.d) } as CSSProperties}
              onMouseMove={(e) => setHov({ id: p.id, x: e.clientX, y: e.clientY })} />
          ))}
        </g>
        {up ? <path className="chov" d={up.d} fill={fills[up.id] ?? "var(--op-nu)"} /> : null}
      </svg>
      {hov && t ? <Tip x={hov.x} y={hov.y} title={t.t}>{t.s ? <TipRow k="Forecast" v={<span style={{ color: t.c }}>{t.s}</span>} /> : null}</Tip> : null}
    </div>
  );
}
