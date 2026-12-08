"use client";
// The scroll layer, v4. One engine, a handful of scene shells, and the On Point scenes built from them.
// Mount <OpScroll /> once in the layout. See app/onpoint/SCROLL.md for every recipe.
//
// How it works: the engine writes CSS variables, CSS does all the moving.
//   --p   0 to 1 progress. On a sticky scene it runs while the stage is pinned, on any other block while it crosses the screen.
//   --v   -1 to 1, the same pass centered on the middle of the screen, for parallax.
//   --c   0 to 1 on a stacked card, how far the next card has slid over it.
//   --mx  --my  -1 to 1 pointer position inside a [data-op-pointer] block, fine pointers only.
//   --op-page  0 to 1 on the root, how far down the page the reader is.
// Without script, or with reduced motion, nothing is written: every scene shows its rest frame and the sticky tracks collapse.
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CAT_NAME, CATS } from "../lib/ratings";
import CountyMap from "./CountyMap";
import { Icon } from "./Icons";
import { Planet, Spark, Torus } from "./Renders";
import UsMap, { type MapSource, type Tally } from "./UsMap";
import { Roll } from "./Motion";

type V = CSSProperties & Record<`--${string}`, string | number>;
const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/* ---------- engine ---------- */

export function OpScroll() {
  const [ch, setCh] = useState<{ i: number; n: number; label: string } | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("js-scroll");
    const live = new Set<HTMLElement>();
    const seen = new WeakSet<Element>();
    let chapters: HTMLElement[] = [];
    let raf = 0, last = -1;
    const put = (el: HTMLElement, k: string, v: number) => el.style.setProperty(k, v.toFixed(4));
    const frame = () => {
      raf = 0;
      const H = innerHeight, max = root.scrollHeight - H;
      put(root, "--op-page", max > 0 ? clamp(scrollY / max) : 0);
      live.forEach((el) => {
        const r = el.getBoundingClientRect(), mode = el.dataset.opScroll;
        if (mode === "track") {
          const d = r.height - H;
          put(el, "--p", d > 1 ? clamp(-r.top / d) : clamp((H - r.top) / (H + r.height)));
        } else if (mode === "pin") {
          const nx = el.nextElementSibling as HTMLElement | null;
          put(el, "--c", nx ? clamp((r.bottom - nx.getBoundingClientRect().top) / r.height) : 0);
        } else {
          const p = clamp((H - r.top) / (H + r.height));
          put(el, "--p", p); put(el, "--v", p * 2 - 1);
        }
      });
      let at = -1;
      chapters.forEach((el, i) => { const r = el.getBoundingClientRect(); if (r.top <= H * 0.5 && r.bottom > H * 0.5) at = i; });
      if (at !== last) { last = at; setCh(at < 0 ? null : { i: at + 1, n: chapters.length, label: chapters[at].dataset.opChapter ?? "" }); }
    };
    const mast = () => { const m = document.querySelector<HTMLElement>(".op-mast"); if (m) root.style.setProperty("--op-mast-h", `${m.offsetHeight}px`); };
    const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? live.add(e.target as HTMLElement) : live.delete(e.target as HTMLElement))); req(); }, { rootMargin: "25% 0px" });
    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-op-scroll]").forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
      chapters = [...document.querySelectorAll<HTMLElement>("[data-op-chapter]")];
      last = -2; mast(); req();
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    addEventListener("scroll", req, { passive: true });
    const resize = () => { mast(); req(); };
    addEventListener("resize", resize);
    // pointer parallax: only for a mouse or pen, never for touch
    const fine = matchMedia("(pointer: fine)").matches;
    let pr = 0, pe: PointerEvent | null = null;
    const pmove = (e: PointerEvent) => {
      pe = e;
      if (!pr) pr = requestAnimationFrame(() => {
        pr = 0; if (!pe) return;
        const host = (pe.target as Element | null)?.closest?.("[data-op-pointer]") as HTMLElement | null;
        if (!host) return;
        const r = host.getBoundingClientRect();
        put(host, "--mx", ((pe.clientX - r.left) / r.width) * 2 - 1);
        put(host, "--my", ((pe.clientY - r.top) / r.height) * 2 - 1);
      });
    };
    if (fine) addEventListener("pointermove", pmove, { passive: true });
    return () => {
      io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(pr);
      removeEventListener("scroll", req); removeEventListener("resize", resize); removeEventListener("pointermove", pmove);
      root.classList.remove("js-scroll");
    };
  }, []);
  return (
    <>
      <div className="op-progress" aria-hidden="true" />
      {ch && ch.n > 1 ? (
        <div className="op-chapters" aria-hidden="true">
          <b>{String(ch.i).padStart(2, "0")}</b><small>/ {String(ch.n).padStart(2, "0")}</small><i /><span>{ch.label}</span>
        </div>
      ) : null}
    </>
  );
}

/* ---------- shells ---------- */

/** A sticky scene. len is the scroll track in screen heights times 100, rest is the frame shown without motion. */
export function Scene({ children, len = 200, rest = 1, chapter, className = "", label }: { children: ReactNode; len?: number; rest?: 0 | 1; chapter?: string; className?: string; label?: string }) {
  return (
    <section className={`op-scene ${className}`} data-op-scroll="track" data-op-chapter={chapter} aria-label={label} style={{ "--len": len, "--rest": rest } as V}>
      <div className="op-scene__stage">{children}</div>
    </section>
  );
}

/** Something that fades and rises in between a and b of its scene, and out between out[0] and out[1]. */
export function Beat({ a, b, out, children, className = "", style }: { a: number; b: number; out?: [number, number]; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={`op-beat ${className}`} style={{ "--a": a, "--b": b, ...(out ? { "--o1": out[0], "--o2": out[1] } : {}), ...style } as V}>{children}</div>;
}

/** Follows the pointer inside its [data-op-pointer] host. depth is pixels of travel; negative moves against the pointer. */
export const Float = ({ depth = 20, children, style, className = "" }: { depth?: number; children: ReactNode; style?: CSSProperties; className?: string }) =>
  <div className={`op-float ${className}`} style={{ "--depth": depth, ...style } as V} aria-hidden="true">{children}</div>;

export const ScrollCue = ({ label = "Scroll" }: { label?: string }) =>
  <span className="op-cue" aria-hidden="true"><i /><small>{label}</small></span>;

/* ---------- scenes ---------- */

/** Reference: the parallax desert. The headline sits between layers, then the map and its ground rise over it. */
export function SandwichHero({ word = "2028", kicker = "On Point Politics · The 2028 desk", lede, cta = { href: "/2028", text: "Open the forecast" }, margins, source = "model", modelLabel }: { word?: string; kicker?: string; lede?: string; cta?: { href: string; text: string }; margins?: Record<string, number>; source?: MapSource; modelLabel?: string }) {
  // The number and the map each get their own ground. Nothing floats over either one, at any scroll position.
  return (
    <Scene len={100} rest={0} chapter="The forecast" className="op-sandwich" label={`${word} forecast`}>
      <div className="op-sw op-sw--clear">
        <div className="op-sw__sky" />
        <div className="op-sw__copy">
          <p className="op-kicker">{kicker}</p>
          <h1 className="op-chrome">{word}<span className="op-dot">.</span></h1>
          {lede ? <p className="op-sw__lede">{lede}</p> : null}
          <a className="op-pillbtn" href={cta.href}>{cta.text}<Icon name="arrow" /></a>
        </div>
        <div className="op-sw__map"><UsMap source={source} margins={margins} modelLabel={modelLabel} sweep="margin" labels={false} /></div>
      </div>
    </Scene>
  );
}

/** Reference: the giant studio wordmark. Full width type, a render standing in front, the words part as you scroll past. */
export function GiantType({ left = "On", right = "Point", art, corners, as: Tag = "h2", chapter = "On Point", label }: { left?: string; right?: string; art?: ReactNode; corners?: { tl?: ReactNode; tr?: ReactNode; bl?: ReactNode; br?: ReactNode }; as?: "h1" | "h2"; chapter?: string; label?: string }) {
  return (
    <section className="op-giant" data-op-scroll="view" data-op-pointer="" data-op-chapter={chapter}>
      <Tag className="op-giant__word" aria-label={label ?? `${left} ${right}`}><span>{left}</span><span>{right}</span></Tag>
      <div className="op-giant__art">{art}</div>
      {corners?.tl ? <div className="op-giant__c op-giant__c--tl">{corners.tl}</div> : null}
      {corners?.tr ? <div className="op-giant__c op-giant__c--tr">{corners.tr}</div> : null}
      {corners?.bl ? <div className="op-giant__c op-giant__c--bl">{corners.bl}</div> : null}
      {corners?.br ? <div className="op-giant__c op-giant__c--br">{corners.br}</div> : null}
    </section>
  );
}

/** Days until a date, filled in after mount so the server and the browser agree. */
export function DaysTo({ date, fallback }: { date: string; fallback: string }) {
  const [d, setD] = useState<number | null>(null);
  useEffect(() => { setD(Math.max(0, Math.ceil((new Date(`${date}T00:00:00-05:00`).getTime() - Date.now()) / 864e5))); }, [date]);
  return <>{d === null ? fallback : `${d.toLocaleString("en-US")} days out`}</>;
}

/** Reference: the product film. The map starts as a close, steep shot and pulls back to the forecast as you scroll. */
export function ScrollFilm({ title = "Every state. Every rating.", captions = ["Start with every county.", "Roll them up to every state.", "Run it 20,000 times."], kicker = "The 2028 forecast · On Point model", label = "The 2028 forecast map", margins, source = "model", modelLabel, hrefs, names, win, tally }: {
  title?: string; captions?: [string, string, string]; kicker?: string; label?: string;
  /** live margins by state, so the film shows the site's own model */
  margins?: Record<string, number>; source?: MapSource; modelLabel?: string; hrefs?: Record<string, string>;
  /** a tally the page counted itself, for maps where the seat math on file does not apply */
  tally?: { D: number; R: number; note: string };
  /** who the two tallies belong to */
  names?: { D: string; R: string };
  /** the leader's win probability, 0 to 1, drawn as a line that fills to its value */
  win?: { name: string; p: number; party: "D" | "R" };
}) {
  const [t, setT] = useState<Tally | null>(null);
  const onTally = useCallback((x: Tally) => setT(x), []);
  const pct = win ? Math.round(win.p * 100) : 0;
  return (
    <Scene len={260} rest={1} chapter="The map" className="op-film" label={label}>
      <div className="op-film__side">
        <p className="op-kicker">{kicker}</p>
        <div className="op-film__caps">
          <Beat a={-1} b={0} out={[0.06, 0.18]}><h2 className="op-mega"><span className="op-chrome">{title}</span></h2></Beat>
          <Beat a={0.18} b={0.28} out={[0.4, 0.48]}><p>{captions[0]}</p></Beat>
          <Beat a={0.46} b={0.56} out={[0.66, 0.74]}><p>{captions[1]}</p></Beat>
          <Beat a={0.72} b={0.82}><p>{captions[2]}</p></Beat>
        </div>
        {t ? (
          <Beat a={0.78} b={0.92} className="op-film__tally">
            <div><b className="op-film__d"><Roll value={tally ? tally.D : t.D} /></b><small>{names?.D ?? "Democrat"}</small></div>
            <div><b className="op-film__r"><Roll value={tally ? tally.R : t.R} /></b><small>{names?.R ?? "Republican"}</small></div>
            <p>{tally ? tally.note : `${t.target} ${t.unit.toLowerCase()} to win`}</p>
            {win ? (
              <div className="op-film__win">
                <svg viewBox="0 0 200 26" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="0" y1="13" x2="200" y2="13" className="trk" />
                  <line x1="100" y1="3" x2="100" y2="23" className="mid" />
                  <line x1="0" y1="13" x2={pct * 2} y2="13" className={`val ${win.party === "D" ? "d" : "r"}`} pathLength={1} />
                </svg>
                <small>{win.name} wins {win.p > 0.99 ? "more than 99" : win.p < 0.01 ? "fewer than 1" : pct} in 100 runs</small>
              </div>
            ) : null}
          </Beat>
        ) : null}
        <div className="op-film__legend">
          {CATS.map((c, i) => <Beat key={c} a={0.5 + i * 0.035} b={0.6 + i * 0.035}><span className="op-rate" data-r={c}>{CAT_NAME[c]}</span></Beat>)}
        </div>
      </div>
      <div className="op-film__map"><UsMap source={source} margins={margins} modelLabel={modelLabel} hrefs={hrefs} sweep="margin" tilt={false} labels onTally={onTally} /></div>
    </Scene>
  );
}

/** Reference: the stacked phone cards. Each card pins under the last, and the one underneath sinks and dims. */
export function CardStack({ cards }: { cards: { title: string; text: string; art: ReactNode; href?: string }[] }) {
  return (
    <ol className="op-cardstack">
      {cards.map((c, i) => (
        <li key={i} className="op-stackcard" data-op-scroll="pin" style={{ "--i": i } as V}>
          <div className="op-stackcard__head">
            <small>{String(i + 1).padStart(2, "0")}</small>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            {c.href ? <a className="op-pillbtn op-pillbtn--line" href={c.href}>Learn more<Icon name="arrow" /></a> : null}
          </div>
          <div className="op-stackcard__art">{c.art}</div>
        </li>
      ))}
    </ol>
  );
}

/** Paper cards fanned out, for a poll result. Real numbers only. */
export const Papers = ({ items }: { items: { kicker: string; lines: [string, string, string?][] }[] }) => (
  <div className="op-papers" aria-hidden="true">
    {items.map((p, i) => (
      <div key={i} className="op-paper" style={{ "--k": i } as V}>
        <small>{p.kicker}</small>
        {p.lines.map(([l, v, c], j) => <p key={j}><span>{l}</span><b style={c ? { color: c } : undefined}>{v}</b></p>)}
      </div>
    ))}
  </div>
);

type Screen = { label: string; title: string; art: ReactNode };

/** Reference: the app showcase. Three phones rise into a fan as the section comes up. */
export function RiseFan({ kicker, title, text, screens }: { kicker: string; title: ReactNode; text: string; screens: [Screen, Screen, Screen] }) {
  return (
    <section className="op-fan" data-op-scroll="view" data-op-chapter="Every screen">
      <div className="op-wrap op-stack" style={{ alignItems: "center", gap: 14 }}>
        <p className="op-kicker op-kicker--spaced">{kicker}</p>
        <h2 className="op-mega op-fan__h">{title}</h2>
        <p className="op-lede">{text}</p>
      </div>
      <div className="op-fan__row">
        {screens.map((s, i) => (
          <div key={i} className="op-phone">
            <div className="op-phone__screen"><span className="op-phone__notch" /><span className="op-phone__bar">On Point<i /></span><div className="op-phone__art"><small>{s.label}</small><b>{s.title}</b>{s.art}</div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Reference: the layered illustrated landscape. Ridges at four depths rise at four speeds into a closing call. */
export function Ridges({ children }: { children: ReactNode }) {
  return (
    <section className="op-ridges" data-op-scroll="view" data-op-pointer="" data-op-chapter="Get a quote">
      <Float depth={14} style={{ left: "18%", top: "16%" }}><Spark size={14} /></Float>
      <Float depth={-22} style={{ right: "22%", top: "10%" }}><Spark size={22} /></Float>
      <Float depth={30} style={{ right: "12%", top: "30%" }}><Torus size={90} thick={14} /></Float>
      <div className="op-ridges__copy op-wrap">{children}</div>
      {[0, 1, 2, 3].map((k) => (
        <svg key={k} className="op-ridge" data-k={k} viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true">
          <path d={ridge(1600, 400, 70 + k * 46, 2.2 + k * 0.9, k + 3)} />
          {k === 3 ? <path d={ridge(1600, 400, 70 + k * 46, 2.2 + k * 0.9, k + 3, true)} className="op-ridge__rim" /> : null}
        </svg>
      ))}
    </section>
  );
}

/** A soft ridge line across the width, the same every render. rim returns only the top edge. */
function ridge(w: number, h: number, base: number, waves: number, seed: number, rim = false) {
  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, x = t * w;
    const y = h - base - Math.sin(t * Math.PI * waves + seed) * base * 0.32 - Math.sin(t * Math.PI * waves * 1.9 + seed * 1.7) * base * 0.1;
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return rim ? `M${pts.join(" L")}` : `M0 ${h} L${pts.join(" L")} L${w} ${h} Z`;
}

/** A small county map that fills a phone or card. */
export const MiniCounty = ({ st, office = "sen", year = "2026" }: { st: string; office?: "sen" | "gov" | "pres"; year?: string }) =>
  <div className="op-minimap"><CountyMap st={st} office={office} year={year} sweep={false} /></div>;

export const MiniPlanet = ({ st, size = 420 }: { st: string; size?: number }) =>
  <div style={{ "--gsz": `min(${size}px, 78vw)` } as V} className="op-giant__planet"><Planet st={st} office="sen" year="2026" /></div>;
