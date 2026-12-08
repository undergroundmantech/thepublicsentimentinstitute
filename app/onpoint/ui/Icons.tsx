// Line icons for v3, drawn on a 24 grid with a 1.6 stroke so they sit beside JetBrains Mono labels.
import type { SVGProps } from "react";

const P: Record<string, string> = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  arrowUR: "M7 17L17 7M9 7h8v8",
  arrowL: "M19 12H5M11 6l-6 6 6 6",
  map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14",
  poll: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  chart: "M3 3v18h18M7 15l4-4 3 3 6-7",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11.5v1",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4.2-4.2",
  pen: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  rocket: "M12 15l-3-3c1.5-4.5 4.5-8 10-9-1 5.5-4.5 8.5-9 10zM9 12l-4 1-2 3 4 1M12 15l-1 4 3 2 1-4M15 7.5a1 1 0 1 0 0 .01",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 13v4M8 21h8M9 17h6",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 3.5a4 4 0 0 1 0 7.5M22 21c0-3-1.5-5-4-5.8",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  spark: "M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z",
  vote: "M4 13h16v7H4zM8 13V5h8v8M10 9l1.5 1.5L14 8",
  ai: "M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M7 6h10v12H7zM10 10h4v4h-4z",
  play: "M8 5l11 7-11 7z",
};
export type IconName = keyof typeof P;
export function Icon({ name, ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={P[name]} fill={name === "spark" || name === "play" ? "currentColor" : "none"} />
    </svg>
  );
}
