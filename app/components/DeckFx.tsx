"use client";
// The broadcast motion layer, sitewide, Dec 8 2026. One component in the layout drives four effects on every page:
// 1. Section and page headlines below the fold wipe in behind a gradient rule the first time they reach the screen,
//    and their gold eyebrow square turns into a diamond.
// 2. Card tops draw across, staggered along each row.
// 3. Short figures in stat tiles decode like a broadcast board: the digits spin, then settle on the real value.
// 4. Gold buttons lean toward the pointer, and deck cards tilt under it.
// Everything starts visible and ends visible. Reduced motion, phones on the lite path and touch screens skip the
// pointer effects; reduced motion skips all of it. Nothing here changes what a page says.
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const HEADS = ".opp :is(.sec-h, .mt-sec-h, .ph)";
const CARDS = ".opp .card";
const GOLD = ".opp :is(.btn.g, .btn.gold, .btn.hire)";
const NUMS = ".opp :is(.kpi, .stat, .tile, .mt-strip, .it-rc, .kv, .count) :is(b, strong, dd, .v, .n, .num, .big)";
const MAGNET = ".opp :is(.btn.g, .btn.gold, .svx-btn.gold, .dkf-btn.gold)";
const TILT = ".opp :is(.svx-card, .dk-tilt, .dkf-proof > a, .it-oc)";

function decode(el: Element) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue ?? "";
    if (/\d/.test(t) && t.trim().length <= 16) nodes.push(n as Text);
  }
  nodes.forEach((node) => {
    const final = node.nodeValue ?? "";
    const t0 = performance.now(), dur = 700;
    let last = final;
    const step = (t: number) => {
      if (node.nodeValue !== last) return; // React changed it: let go
      const k = Math.min(1, (t - t0) / dur);
      const settled = Math.floor(k * final.length);
      last = k >= 1 ? final : final.split("").map((ch, i) => (i < settled || !/\d/.test(ch) ? ch : String((Math.random() * 10) | 0))).join("");
      node.nodeValue = last;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  el.classList.add("dk-num");
}

export default function DeckFx() {
  const path = usePathname();

  // reveals, rescanned on every page
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    const root = document.documentElement;
    if (root.hasAttribute("data-lite")) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        io.unobserve(el);
        if (el.matches(NUMS)) { decode(el); continue; }
        el.classList.add("dk-in");
        window.setTimeout(() => el.classList.remove("dk-arm"), 1400);
      }
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });

    const scan = (late: boolean) => {
      const vh = window.innerHeight;
      const arm = (el: Element, delay?: number) => {
        if (seen.has(el)) return; seen.add(el);
        const r = el.getBoundingClientRect();
        if (delay !== undefined) (el as HTMLElement).style.setProperty("--dk-d", `${delay}ms`);
        if (r.top < vh * 0.92 && r.bottom > 0) { el.classList.add("dk-in"); return; } // already on screen: no hide, just settle
        el.classList.add("dk-arm");
        io.observe(el);
      };
      document.querySelectorAll(HEADS).forEach((el) => arm(el));
      document.querySelectorAll(CARDS).forEach((el) => {
        const sibs = el.parentElement ? Array.from(el.parentElement.children) : [el];
        arm(el, (sibs.indexOf(el) % 4) * 90);
      });
      document.querySelectorAll(GOLD).forEach((el) => arm(el));
      // figures wait until hydration has settled, so the decode never races React for a text node
      if (late) document.querySelectorAll(NUMS).forEach((el) => {
        if (seen.has(el) || el.closest("svg, [aria-live]")) return;
        seen.add(el); io.observe(el);
      });
    };
    const t1 = requestAnimationFrame(() => scan(false));
    const t2 = window.setTimeout(() => scan(true), 1200);
    const t3 = window.setTimeout(() => scan(true), 3000);
    return () => { cancelAnimationFrame(t1); window.clearTimeout(t2); window.clearTimeout(t3); io.disconnect(); };
  }, [path]);

  // pointer: magnetic gold buttons and tilting deck cards
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover)").matches) return;
    let raf = 0, ev: PointerEvent | null = null;
    let mag: HTMLElement | null = null, tilt: HTMLElement | null = null;
    const reset = (el: HTMLElement | null) => { if (el) { el.style.transform = ""; el.style.transition = "transform .35s cubic-bezier(.3, 1.4, .5, 1)"; } };
    const paint = () => {
      raf = 0; if (!ev) return;
      const t = ev.target as Element | null;
      const m = t?.closest?.(MAGNET) as HTMLElement | null;
      if (m !== mag) { reset(mag); mag = m; }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) / r.width, dy = (ev.clientY - (r.top + r.height / 2)) / r.height;
        m.style.transition = "transform .12s ease-out";
        m.style.transform = `translate(${(dx * 10).toFixed(1)}px, ${(dy * 7 - 2).toFixed(1)}px)`;
      }
      const c = t?.closest?.(TILT) as HTMLElement | null;
      if (c !== tilt) { reset(tilt); tilt = c; }
      if (c) {
        const r = c.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        c.style.transition = "transform .1s ease-out";
        c.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      }
    };
    const move = (e: PointerEvent) => { ev = e; if (!raf) raf = requestAnimationFrame(paint); };
    const leave = () => { reset(mag); reset(tilt); mag = tilt = null; };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return null;
}
