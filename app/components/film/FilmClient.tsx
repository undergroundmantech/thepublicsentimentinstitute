"use client";
// The scroll film, Dec 8 2026: the life of a poll told scene by scene, with the scroll bar as the camera.
// Five pinned scenes: the question types itself, the field fans out across the map, the weights rake onto target,
// the crosstabs assemble, and the film ends on the receipt. Pure code, no video files.
// How it runs: each scene is a tall section with a sticky full screen stage. One scroll listener turns the
// section's position into a progress number from 0 to 1 and writes it to the scene as --p; CSS does the rest,
// and a few counters update imperatively. The server renders every scene finished, so without script, with
// reduced motion, or in a reader, the page is simply the whole story laid out and legible.
import Link from "@/app/components/Link";
import { useEffect, useRef, type ReactNode } from "react";

const QUESTION = "Do you approve or disapprove of the job Donald Trump is doing as president?";
const N = 1009;
const ROWS: [string, number][] = [["Age", 0.64], ["Education", 0.41], ["Race", 0.72], ["2024 vote", 0.53]];
const XTAB: [string, number, number][] = [
  ["Registered voters", 38.0, 59.8],
  ["Democrats", 6.2, 92.3],
  ["Independents", 31.4, 63.9],
  ["Republicans", 81.7, 16.5],
  ["No college degree", 41.2, 56.4],
  ["College graduates", 33.5, 64.1],
];
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const moe = (n: number) => (n < 30 ? "--" : (196 * Math.sqrt(0.25 / n)).toFixed(1));
const ease = (k: number) => 1 - Math.pow(1 - k, 3);

export default function FilmClient({ map, pings }: { map: ReactNode; pings: [string, number, number][] }) {
  const root = useRef<HTMLDivElement>(null);
  const q = useRef<HTMLSpanElement>(null);
  const cnt = useRef<HTMLElement>(null), err = useRef<HTMLElement>(null);
  const call = useRef<HTMLElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("pf-live");
    const scenes = Array.from(el.querySelectorAll<HTMLElement>(".pf-sc"));
    const order = pings.map((_, i) => i).sort((a, b) => ((a * 2654435761) % 97) - ((b * 2654435761) % 97));
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const sc of scenes) {
        const r = sc.getBoundingClientRect();
        const span = r.height - vh;
        const p = span > 10 ? Math.min(1, Math.max(0, -r.top / span)) : r.top < vh * 0.5 ? 1 : 0;
        const on = r.top < vh && r.bottom > 0;
        if (!on && sc.dataset.off === "1") continue;
        sc.dataset.off = on ? "0" : "1";
        sc.style.setProperty("--p", p.toFixed(4));
        const s = sc.dataset.s;
        if (s === "1" && q.current) {
          const n = Math.round(ease(Math.min(1, p * 1.45)) * QUESTION.length);
          const t = QUESTION.slice(0, n);
          if (q.current.textContent !== t) q.current.textContent = t;
        }
        if (s === "2") {
          const k = ease(p);
          if (cnt.current) cnt.current.textContent = fmt(Math.max(0, N * Math.min(1, k * 1.12)));
          if (err.current) err.current.textContent = moe(Math.max(1, N * Math.min(1, k * 1.12)));
          const lit = Math.round(k * order.length);
          const dots = sc.querySelectorAll<SVGElement>(".pf-ping");
          order.forEach((oi, rank) => { const d = dots[oi]; if (d) d.classList.toggle("lit", rank < lit); });
        }
        if (s === "3") {
          ROWS.forEach(([, target], i) => {
            const b = bars.current[i]; if (!b) return;
            const wobble = Math.sin(p * 18 + i * 1.7) * 0.17 * Math.max(0, 1 - Math.max(0, (p - 0.45) / 0.3));
            const settle = Math.min(1, Math.max(0, (p - 0.45) / 0.35));
            b.style.setProperty("--w", String(Math.min(0.98, Math.max(0.06, target + wobble * (1 - settle)))));
          });
        }
        if (s === "5" && call.current) {
          const v = (13.1 * ease(Math.min(1, p * 1.6))).toFixed(1);
          if (call.current.textContent !== v) call.current.textContent = v;
        }
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); el.classList.remove("pf-live"); };
  }, [pings]);

  return (
    <div className="pf" ref={root}>
      {/* ---------- open ---------- */}
      <header className="pf-open">
        <p className="pf-eye">On Point Polling presents</p>
        <h1><span><i>Every number</i></span><span><i>has a <b>life.</b></i></span></h1>
        <p className="pf-lede">This is the one a poll lives between your question and our call. Scroll to run it.</p>
        <div className="pf-cue" aria-hidden="true"><i /><span>Scroll</span></div>
      </header>

      {/* ---------- scene 1: the question ---------- */}
      <section className="pf-sc" data-s="1" aria-label="Scene one: the question">
        <div className="pf-stage">
          <p className="pf-k"><b>Scene 01</b>The question</p>
          <h2 className="pf-h">It starts with <b>one question.</b></h2>
          <div className="pf-card">
            <span className="pf-qnum">Q1 · National · registered voters</span>
            <p className="pf-q"><span ref={q}>{QUESTION}</span><i className="pf-caret" aria-hidden="true" /></p>
            <div className="pf-opts" aria-hidden="true"><span className="ap">Approve</span><span className="dis">Disapprove</span><span>Not sure</span></div>
            <span className="pf-stamp">Approved · 3 minute instrument</span>
          </div>
          <p className="pf-n">Yours takes a day to write with us. Short enough that real people finish it, sharp enough to decide something.</p>
        </div>
      </section>

      {/* ---------- scene 2: the field ---------- */}
      <section className="pf-sc" data-s="2" aria-label="Scene two: the field">
        <div className="pf-stage">
          <p className="pf-k"><b>Scene 02</b>The field</p>
          <h2 className="pf-h">Texted to voters <b>on the file.</b></h2>
          <div className="pf-map" aria-hidden="true">
            {map}
            <svg viewBox="0 0 760 440" className="pf-over">
              {pings.map(([st, x, y]) => <circle key={st} cx={x} cy={y} r="3.1" className="pf-ping" />)}
            </svg>
          </div>
          <div className="pf-read" role="img" aria-label={`${fmt(N)} completes, a margin of error of ${moe(N)} points`}>
            <div><span>Completes</span><b ref={cnt}>{fmt(N)}</b></div>
            <div><span>Margin of error</span><b><i ref={err}>{moe(N)}</i> pts</b></div>
            <div><span>Mode</span><b>Text to web</b></div>
          </div>
          <p className="pf-n">Every invitation goes to a registered voter drawn from the L2 voter file, and every complete is matched back to its record. No river samples, no bots.</p>
        </div>
      </section>

      {/* ---------- scene 3: the weight ---------- */}
      <section className="pf-sc" data-s="3" aria-label="Scene three: the weighting">
        <div className="pf-stage">
          <p className="pf-k"><b>Scene 03</b>The weight</p>
          <h2 className="pf-h">Raked until it <b>matches the electorate.</b></h2>
          <div className="pf-w">
            {ROWS.map(([label, target], i) => (
              <div key={label} className="pf-row">
                <span className="l">{label}</span>
                <span className="trk"><i ref={(r) => { bars.current[i] = r; }} style={{ ["--w" as string]: target }} /><u style={{ left: `${target * 100}%` }} /></span>
                <span className="tag">On target</span>
              </div>
            ))}
          </div>
          <p className="pf-n">Raw respondents never match the electorate, so we rake them onto it: age, education, race and the 2024 vote, recalled only by people who cast one. The leaned number is the number. Always.</p>
        </div>
      </section>

      {/* ---------- scene 4: the crosstabs ---------- */}
      <section className="pf-sc" data-s="4" aria-label="Scene four: the crosstabs">
        <div className="pf-stage">
          <p className="pf-k"><b>Scene 04</b>The crosstabs</p>
          <h2 className="pf-h">Every cut, <b>on the record.</b></h2>
          <table className="pf-t">
            <thead><tr><th scope="col">Group</th><th scope="col">Approve</th><th scope="col">Disapprove</th><th scope="col">Net</th></tr></thead>
            <tbody>
              {XTAB.map(([g, a, d], i) => (
                <tr key={g} style={{ ["--i" as string]: i }}>
                  <th scope="row">{g}</th><td className="ap">{a.toFixed(1)}</td><td className="dis">{d.toFixed(1)}</td><td className={a - d >= 0 ? "ap" : "dis"}>{(a - d) >= 0 ? "+" : ""}{(a - d).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="pf-n">Clients get every cut, the weighted data and a memo in plain language. Our public polls publish the same crosstabs for everyone.</p>
        </div>
      </section>

      {/* ---------- scene 5: the call ---------- */}
      <section className="pf-sc" data-s="5" aria-label="Scene five: the call">
        <div className="pf-stage">
          <p className="pf-k"><b>Scene 05</b>The call</p>
          <h2 className="pf-h">Then the count <b>grades it.</b></h2>
          <div className="pf-call">
            <div className="us"><span>Our final national poll</span><b>D +<em ref={call}>13.1</em></b></div>
            <div className="vs" aria-hidden="true">against</div>
            <div className="them"><span>The 2026 count</span><b>D +14.0</b></div>
          </div>
          <ul className="pf-chips">
            <li>Second closest of 28 final national polls</li>
            <li>476 of 506 races called</li>
            <li>Schumer projected 39. He won with 38</li>
          </ul>
          <p className="pf-n">Every poll we publish gets scored against the result, in public, misses included. That is the whole business: numbers you can bet a campaign on.</p>
        </div>
      </section>

      {/* ---------- close ---------- */}
      <footer className="pf-end">
        <p className="pf-eye">Your turn</p>
        <h2>Run this film on <b>your race.</b></h2>
        <p className="pf-lede">Send the decision you are facing and a written proposal comes back the same business day. Fielding takes 48 to 72 hours.</p>
        <div className="pf-row2">
          <Link className="pf-btn gold" href="/contact#brief">Request a proposal</Link>
          <Link className="pf-btn" href="/on-point-polling/services">See every service</Link>
        </div>
        <span className="pf-mono">pollster@onpointpolitics.us · nonpartisan · voter file samples</span>
      </footer>
    </div>
  );
}
