"use client";
// The hero's live field console, Dec 8 2026: an illustration of a national poll coming in. Completes land on the
// map state by state, the margin of error tightens as the count climbs, the weighting bars wander off target while
// the sample builds and then rake onto it, and the desk stamps the poll delivered. Then it runs again.
// The server renders the finished state, so the panel reads correctly with no script and with reduced motion.
// The map paths arrive as children from the server, so the 150 KB of outlines never ship in the client bundle.
import { useEffect, useRef, type ReactNode } from "react";

type Pt = [string, number, number, number]; // state, x, y, weight
const ROWS: [string, number][] = [["Age", 0.64], ["Education", 0.41], ["Race", 0.72], ["2024 vote", 0.53]];
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const moe = (n: number) => (n < 30 ? "--" : (196 * Math.sqrt(0.25 / n)).toFixed(1));

export default function FieldConsole({ children, pts, n = 1009 }: { children: ReactNode; pts: Pt[]; n?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const ping = useRef<SVGGElement>(null);
  const cnt = useRef<HTMLElement>(null), err = useRef<HTMLElement>(null), st = useRef<HTMLElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]), tags = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    const total = pts.reduce((a, p) => a + p[3], 0);
    const pick = () => { let r = Math.random() * total; for (const p of pts) { r -= p[3]; if (r <= 0) return p; } return pts[0]; };
    const seeds = ROWS.map(() => Math.random() * 6);
    const FIELD = 7200, RAKE = 1700, HOLD = 2600, CYCLE = FIELD + RAKE + HOLD;
    let raf = 0, t0 = 0, lastPing = 0, live = false;

    const stamp = (s: string, cls: string) => { if (st.current && st.current.textContent !== s) { st.current.textContent = s; el.dataset.phase = cls; } };
    const frame = (t: number) => {
      if (!t0) t0 = t;
      const k = (t - t0) % CYCLE;
      if (k < FIELD) {
        const p = k / FIELD, e = 1 - Math.pow(1 - p, 2.2), got = Math.max(1, n * e);
        if (cnt.current) cnt.current.textContent = fmt(got);
        if (err.current) err.current.textContent = moe(got);
        stamp("Fielding", "field");
        ROWS.forEach(([, target], i) => {
          const off = Math.sin(t / 420 + seeds[i] * 3) * 0.16 * (1 - p * 0.6) + Math.sin(t / 170 + seeds[i]) * 0.03;
          bars.current[i]?.style.setProperty("--w", String(Math.min(0.98, Math.max(0.06, target + off))));
          if (tags.current[i]) tags.current[i]!.textContent = "Raw";
        });
        // completes arrive faster as the field period warms up
        if (t - lastPing > 70 + 160 * (1 - p) && ping.current) {
          lastPing = t;
          const [code, x, y] = pick();
          const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          c.setAttribute("cx", String(x)); c.setAttribute("cy", String(y)); c.setAttribute("r", "3");
          c.setAttribute("class", "fc-ping");
          ping.current.appendChild(c);
          window.setTimeout(() => c.remove(), 1100);
          const path = el.querySelector(`path[data-st="${code}"]`);
          if (path) { path.classList.add("hit"); window.setTimeout(() => path.classList.remove("hit"), 650); }
        }
      } else if (k < FIELD + RAKE) {
        const p = (k - FIELD) / RAKE, e = 1 - Math.pow(1 - p, 3);
        if (cnt.current) cnt.current.textContent = fmt(n);
        if (err.current) err.current.textContent = moe(n);
        stamp("Raking", "rake");
        ROWS.forEach(([, target], i) => {
          const b = bars.current[i]; if (!b) return;
          const cur = Number(b.style.getPropertyValue("--w") || target);
          b.style.setProperty("--w", String(cur + (target - cur) * Math.min(1, e * 0.35 + 0.05)));
          if (tags.current[i]) tags.current[i]!.textContent = p > 0.7 ? "On target" : "Raking";
        });
      } else {
        stamp("Delivered", "done");
        ROWS.forEach(([, target], i) => { bars.current[i]?.style.setProperty("--w", String(target)); if (tags.current[i]) tags.current[i]!.textContent = "On target"; });
      }
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !live) { live = true; t0 = 0; raf = requestAnimationFrame(frame); }
      else if (!e.isIntersecting && live) { live = false; cancelAnimationFrame(raf); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [pts, n]);

  return (
    <div className="fc" ref={box} data-phase="done" role="img" aria-label={`Illustration of a national poll being fielded: ${fmt(n)} completes, a margin of error of ${moe(n)} points, weighted on age, education, race and 2024 vote, then delivered.`}>
      <div className="fc-bar"><span className="rec" aria-hidden="true" />Live field<em>Illustration · a national poll coming in</em></div>
      <div className="fc-map" aria-hidden="true">
        {children}
        <svg viewBox="0 0 760 440" className="fc-over"><g ref={ping} /></svg>
      </div>
      <div className="fc-read" aria-hidden="true">
        <div><span>Completes</span><b ref={cnt}>{fmt(n)}</b></div>
        <div><span>Margin of error</span><b><i ref={err}>{moe(n)}</i> pts</b></div>
        <div><span>Status</span><b ref={st} className="fc-st">Delivered</b></div>
      </div>
      <div className="fc-w" aria-hidden="true">
        {ROWS.map(([label, target], i) => (
          <div key={label} className="fc-row">
            <span className="l">{label}</span>
            <span className="trk"><i ref={(r) => { bars.current[i] = r; }} style={{ ["--w" as string]: target }} /><u style={{ left: `${target * 100}%` }} /></span>
            <span className="tag" ref={(r) => { tags.current[i] = r; }}>On target</span>
          </div>
        ))}
      </div>
    </div>
  );
}
