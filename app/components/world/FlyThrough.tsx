"use client";

import { useEffect, useRef } from "react";
import Link from "@/app/components/Link";
import "./flythrough.css";

// The flight: one generated camera move from orbit, down to the night side of the country, down to the Capitol
// in mist, scrubbed by the scroll bar. The scroll is the camera. Three stills crossfade under it from the first
// paint, so the scene reads before the film has loaded, without script, and for readers who asked for less motion.
// The film is scenery; the three lines over it are live text and links.
const BEATS: { k: string; h: [string, string]; p: string; href: string; cta: string }[] = [
  { k: "From orbit", h: ["Every race,", "one globe."], p: "The 2028 presidential forecast and the 2027 governors, state by state and county by county.", href: "/2028", cta: "The 2028 forecast" },
  { k: "On the ground", h: ["Every county,", "every night."], p: "The 2026 results by county, scored against the forecast that was published before the polls closed.", href: "/results/2026", cta: "The 2026 results" },
  { k: "At the Capitol", h: ["Every average,", "one desk."], p: "Trump approval, the generic ballot and both 2028 primaries, each a single trend through every public poll.", href: "/polls", cta: "The Polling Desk" },
];

export default function FlyThrough() {
  const sec = useRef<HTMLElement | null>(null);
  const vid = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = sec.current, v = vid.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("ft-live");
    let raf = 0, p = 0, shown = 0, ready = false, asked = false;
    const read = () => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      if (!asked && v && r.top < window.innerHeight * 1.5 && r.bottom > -window.innerHeight) {
        asked = true;
        const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
        if (!conn?.saveData) {
          v.querySelectorAll("source").forEach((q) => { q.src = q.dataset.src ?? ""; });
          v.load();
          // phones only fetch film frames once playback has been asked for: start it muted and stop it at once
          v.play().then(() => v.pause()).catch(() => {});
        }
      }
    };
    const tick = () => {
      raf = 0;
      if (ready && v && v.duration) {
        // ease the film toward the scroll position so the camera glides instead of stepping
        shown += (p - shown) * 0.18;
        if (Math.abs(p - shown) < 0.0005) shown = p;
        const t = shown * (v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t;
        if (shown !== p) raf = requestAnimationFrame(tick);
      }
    };
    const onScroll = () => { read(); if (!raf) raf = requestAnimationFrame(tick); };
    const onReady = () => { ready = true; el.classList.add("ft-film"); onScroll(); };
    v?.addEventListener("loadeddata", onReady);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    read();
    return () => { v?.removeEventListener("loadeddata", onReady); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={sec} className="ft" aria-label="From orbit to the Capitol">
      <div className="ft-stage">
        <div className="ft-frames" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ft-f f1" src="/media/world/globe.jpg" alt="" width={1920} height={1074} loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ft-f f2" src="/media/world/earth.jpg" alt="" width={1920} height={1074} loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ft-f f3" src="/media/world/capitol.jpg" alt="" width={1920} height={1074} loading="lazy" decoding="async" />
          <video ref={vid} className="ft-video" muted playsInline preload="none">
            <source data-src="/media/world/flight.mp4" media="(min-width: 768px)" type="video/mp4" />
            <source data-src="/media/world/flight-720.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="ft-shade" aria-hidden="true" />
        <div className="ft-copy">
          {BEATS.map((b, i) => (
            <div key={b.k} className={`ft-beat b${i + 1}`}>
              <div className="ft-k">{b.k}</div>
              <h2><span>{b.h[0]}</span> <em>{b.h[1]}</em></h2>
              <p>{b.p}</p>
              <Link className={`btn${i === 0 ? " g" : ""}`} href={b.href}>{b.cta}</Link>
            </div>
          ))}
        </div>
        <div className="ft-rail" aria-hidden="true"><i /><span>Orbit</span><span>Country</span><span>Capitol</span></div>
      </div>
    </section>
  );
}
