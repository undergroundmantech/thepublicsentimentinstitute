// Server wrapper for the scroll film: renders the US map and the ping layer once on the server, so the 150 KB of
// state outlines never ship in the client bundle, and hands FilmClient the ping coordinates to light up on scroll.
import { US_STATE_PATHS } from "@/app/_polling/lib/usStatePaths";
import FilmClient from "./FilmClient";
import "./film.css";

// two pings per state, nudged off the centroid so the field looks organic rather than gridded
const PINGS: [string, number, number][] = Object.entries(US_STATE_PATHS).flatMap(([st, v]) => {
  if (st === "DC") return [] as [string, number, number][];
  const [cx, cy] = v.c;
  const j = (seed: number) => (((seed * 2654435761) % 29) - 14) * 0.9;
  const code = st.charCodeAt(0) * 31 + st.charCodeAt(1);
  return [
    [st, Math.round((cx + j(code)) * 10) / 10, Math.round((cy + j(code + 7)) * 10) / 10],
    [`${st}2`, Math.round((cx + j(code + 13)) * 10) / 10, Math.round((cy + j(code + 23)) * 10) / 10],
  ] as [string, number, number][];
});

export default function PollFilm() {
  return (
    <FilmClient
      pings={PINGS}
      map={
        <svg viewBox="0 0 760 440" aria-hidden="true">
          <g className="pf-states">{Object.entries(US_STATE_PATHS).map(([k, v]) => <path key={k} d={v.d} />)}</g>
        </svg>
      }
    />
  );
}
