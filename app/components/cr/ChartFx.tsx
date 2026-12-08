"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import "./chartfx.css";

// Chart motion for the whole site, driven by the real markup, so the final values, labels and tooltips are
// whatever the page already rendered. Three behaviours:
//   bars    any empty bar with a percentage width grows from zero to that width when it scrolls into view, and
//           glides to its new width when a filter or a series changes the number;
//   lines   every sparkline, trend line and small chart wipes in left to right, and wipes again when its data
//           changes (a new path, new points, or a redrawn chart);
//   reduced motion gets none of it: nothing is hidden, the final values are simply there.
// The server HTML is always the finished chart. This only arms the start states after it has found the marks.
const LINE_SEL = "svg.wbr-spark, svg.ph-spark, svg.cfx, [data-cfx] svg, .tile svg, .pix-card svg, .recharts-wrapper .recharts-line, .recharts-wrapper .recharts-area";
const BAR_TAGS = new Set(["I", "SPAN", "S", "B", "EM", "U"]);

export default function ChartFx() {
  const path = usePathname();
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.querySelector("main") ?? document.body;
    const seen = new WeakSet<Element>();
    // a mark at its start state has no visible area (scaled to zero or clipped away), so the observer watches the
    // mark's parent box instead and starts every mark that hangs off it
    const wait = new Map<Element, Element[]>();
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { wait.get(e.target)?.forEach((m) => m.classList.add("cfx-go")); wait.delete(e.target); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });

    const arm = (el: Element, cls: string) => {
      if (seen.has(el)) return;
      const box = (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg" ? el.closest("svg")?.parentElement : el.parentElement) ?? el.parentElement;
      if (!box) return;
      seen.add(el); el.classList.add(cls);
      const list = wait.get(box); if (list) list.push(el); else { wait.set(box, [el]); io.observe(box); }
    };
    const isBar = (el: HTMLElement) => {
      if (!BAR_TAGS.has(el.tagName)) return false;
      const w = el.style.width;
      if (!w || !w.endsWith("%")) return false;
      if (el.childElementCount || (el.textContent ?? "").trim()) return false;
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.height <= 30;
    };
    const scan = (scope: ParentNode) => {
      scope.querySelectorAll<HTMLElement>('[style*="width"]').forEach((el) => {
        if (seen.has(el) || !isBar(el)) return;
        if (el.style.right && el.style.right !== "auto") el.classList.add("cfx-r");
        arm(el, "cfx-bar");
      });
      scope.querySelectorAll<SVGElement>(LINE_SEL).forEach((el) => {
        if (el.closest(".stu")) return; // the studio chart draws itself
        arm(el, "cfx-line");
      });
    };
    const replay = (el: Element) => {
      if (!el.classList.contains("cfx-go")) return;
      el.classList.remove("cfx-go"); void (el as HTMLElement).getBoundingClientRect(); el.classList.add("cfx-go");
    };
    let raf = 0; const dirty = new Set<Element>(); let rescan = false;
    const flush = () => {
      raf = 0;
      if (rescan) { rescan = false; scan(root); }
      dirty.forEach((n) => { const line = n.closest?.(".cfx-line"); if (line) replay(line); });
      dirty.clear();
    };
    const mo = new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "childList") { if (m.addedNodes.length) rescan = true; const t = m.target as Element; if (t.closest?.(".cfx-line")) dirty.add(t); }
        else if (m.type === "attributes") dirty.add(m.target as Element);
      }
      if (!raf) raf = requestAnimationFrame(flush);
    });
    document.documentElement.classList.add("cfx");
    scan(root);
    mo.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["d", "points"] });
    return () => { mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [path]);
  return null;
}
