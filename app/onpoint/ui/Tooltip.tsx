"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** The map maker tooltip: a name bar, then label and value rows. It is drawn on the body, outside every tilted,
 *  filtered or transformed map, so it always sits at the pointer. It flips to stay on screen. */
export function Tip({ x, y, title, children }: { x: number; y: number; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(true); }, []);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    let L = x + 14, T = y + 16;
    if (L + w > innerWidth - 8) L = x - w - 12;
    if (T + h > innerHeight - 8) T = y - h - 12;
    el.style.left = `${Math.max(8, L)}px`; el.style.top = `${Math.max(8, T)}px`;
  });
  if (!on) return null;
  return createPortal(<div ref={ref} className="op-tip" role="tooltip"><b>{title}</b>{children}</div>, document.body);
}
export const TipRow = ({ k, v }: { k: string; v: ReactNode }) => <span className="tr"><i style={{ fontStyle: "normal" }}>{k}</i><em>{v}</em></span>;

/** SVG defs every On Point map shares: hatched tilt fills and the hard extruded lift. */
/** One hidden copy of the defs for the whole page, so older maps can use the lift filter from CSS. Mounted in the layout. */
export function OpDefs() {
  return <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}><MapDefs /></svg>;
}

export function MapDefs() {
  return (
    <defs>
      {([["op-hD0", "var(--op-d0)", "#6f86c9"], ["op-hR0", "var(--op-r0)", "#d0605c"]] as const).map(([id, base, line]) => (
        <pattern key={id} id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={base} /><rect width="2" height="7" fill={line} />
        </pattern>
      ))}
      {/* the map maker lift, plus a gloss bevel: a specular highlight along every upper left edge, clipped to the shape */}
      <filter id="op-lift" x="-6%" y="-6%" width="112%" height="126%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="bump" />
        <feSpecularLighting in="bump" surfaceScale="3.2" specularConstant=".9" specularExponent="24" lightingColor="#ffffff" result="spec">
          <feDistantLight azimuth="232" elevation="48" />
        </feSpecularLighting>
        <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
        <feComposite in="SourceGraphic" in2="specIn" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0" result="lit" />
        <feDropShadow in="lit" dx="0" dy="5" stdDeviation="0" floodColor="#2b3350" floodOpacity="1" result="s1" />
        <feDropShadow in="s1" dx="0" dy="9" stdDeviation="0" floodColor="#03040a" floodOpacity="1" result="s2" />
        <feDropShadow in="s2" dx="0" dy="26" stdDeviation="9" floodColor="#000" floodOpacity=".55" />
      </filter>
    </defs>
  );
}
