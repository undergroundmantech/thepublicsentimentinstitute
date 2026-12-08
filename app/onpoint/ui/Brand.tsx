import type { CSSProperties } from "react";

export const P_PATH = "M197.82,150c0,26.36-21.44,47.8-47.82,47.8-3.92,0-7.78-.47-11.5-1.4v-24.43c3.54,1.86,7.44,2.84,11.5,2.84,13.69,0,24.83-11.14,24.83-24.81s-11.14-24.83-24.83-24.83-24.81,11.14-24.81,24.83v80.38c-8.18-2.52-15.89-6.27-23.01-11.19v-69.19c0-26.38,21.46-47.84,47.82-47.84s47.82,21.46,47.82,47.84ZM150,65.85c-46.38,0-84.130,37.75-84.13,84.15v92.42c7.01,6.4,14.75,11.97,23.01,16.61v-109.03c0-33.73,27.42-61.16,61.12-61.16s61.14,27.44,61.14,61.16-27.44,61.12-61.14,61.12c-3.9,0-7.75-.36-11.5-1.08v23.28c3.77.53,7.63.8,11.5.8,46.4,0,84.15-37.75,84.15-84.13s-37.75-84.15-84.15-84.15ZM150,25c-68.92,0-125,56.06-125,125,0,28.56,9.75,56.12,27.54,78.24v-78.24c0-53.75,43.73-97.46,97.46-97.46s97.46,43.71,97.46,97.46-43.71,97.46-97.46,97.46c-4.62,0-9.3-.34-13.92-1.02-3.07-.44-6.19-1.04-9.26-1.78-8.62-2.12-16.89-5.4-24.64-9.77v30.59c8.24,3.43,16.82,5.95,25.51,7.5,2.78.51,5.7.93,8.92,1.29,4.49.47,9,.72,13.39.72,68.92,0,125-56.08,125-125S218.92,25,150,25Z";

/** The P mark. fill: "white" | "gold" | "ink" | "gradient" or any CSS color. */
export function Mark({ size = 30, fill = "currentColor", className, style }: { size?: number; fill?: string; className?: string; style?: CSSProperties }) {
  const f = fill === "white" ? "#fff" : fill === "gold" ? "var(--op-gold)" : fill === "ink" ? "var(--op-dark)" : fill === "gradient" ? "url(#op-mark-grad)" : fill;
  return (
    <svg viewBox="25 25 250 250" width={size} height={size} className={className} style={style} aria-hidden="true">
      {fill === "gradient" ? (
        <defs><linearGradient id="op-mark-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3d7bff" /><stop offset=".5" stopColor="#9b5cff" /><stop offset="1" stopColor="#ff3b5c" /></linearGradient></defs>
      ) : null}
      <path d={P_PATH} fill={f} />
    </svg>
  );
}

/** The lockup: the mark, ON POINT in display caps, and the house under it. The house is always written out:
 *  Politics on the site, Polling on the On Point Polling pages. tag adds a gold outlined label such as MAP MAKER. */
export function Lockup({ tag, size = 30, house = "Politics" }: { tag?: string; size?: number; house?: "Politics" | "Polling" }) {
  return (
    <span className="op-lock notranslate" translate="no">
      <Mark size={size} fill="currentColor" />
      <span className="op-lock__w"><b>On Point</b><i>{house}</i></span>
      {tag ? <small>{tag}</small> : null}
    </span>
  );
}
