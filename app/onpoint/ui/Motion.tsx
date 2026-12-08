"use client";
// Entrances for the whole site. Mount <OpMotion /> once in the layout.
// It turns motion on only when script runs and the reader has not asked for reduced motion, then marks .op-reveal
// and .op-words blocks with .is-in as they scroll into view. Without it every block simply shows, finished.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export function OpMotion() {
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("js-motion");
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    const scan = () => document.querySelectorAll(".op-reveal:not(.is-in),.op-words:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); root.classList.remove("js-motion"); };
  }, []);
  return null;
}

/** A headline whose words rise out of a mask one after another. */
export function Words({ text, as: Tag = "span", className = "" }: { text: string; as?: "span" | "h1" | "h2"; className?: string }) {
  const words = text.split(" ");
  return (
    <Tag className={`op-words ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="op-mask" aria-hidden="true" style={{ "--i": i } as CSSProperties}>
          <span>{w}</span>{i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

/** Wraps children so they rise into place on scroll. delay in ms staggers a row. */
export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "section" | "li" }) {
  return <Tag className={`op-reveal ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>{children}</Tag>;
}

/** A number whose changed digits roll in, the map maker scoreboard move. */
export function Roll({ value, className = "" }: { value: string | number; className?: string }) {
  const s = String(value);
  const prev = useRef<string>("");
  const [old, setOld] = useState("");
  useEffect(() => { setOld(prev.current); prev.current = s; }, [s]);
  const padOld = old.padStart(s.length);
  return (
    <span className={`op-roll ${className}`} aria-label={s}>
      {[...s].map((ch, i) => (
        <span key={`${i}-${ch}`} aria-hidden="true" className={padOld[i] !== ch ? "is-roll" : ""} style={{ animationDelay: `${i * 45}ms` }}>{ch}</span>
      ))}
    </span>
  );
}
