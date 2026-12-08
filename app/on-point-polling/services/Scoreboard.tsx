"use client";
// The scoreboard, Dec 8 2026: the services page's track record as four live instruments instead of four numbers.
// A needle swings past and settles on our final national poll beside the result flag, a ring fills to the share of
// races called, two bars race to the Schumer projection and his final vote, and a clock hand sweeps the field window.
// Server HTML is the finished state. The motion arms only when the board is still below the screen.
import Link from "@/app/components/Link";
import { useEffect, useRef } from "react";

// gauge from D +8 on the left to D +20 on the right
const ang = (v: number) => -90 + ((v - 8) / 12) * 180;
const R = 52, C = 2 * Math.PI * R;

export default function Scoreboard() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return; // already in view: keep it still
    el.classList.add("arm");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      requestAnimationFrame(() => { el.classList.add("go"); el.classList.remove("arm"); });
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ticks = [8, 10, 12, 14, 16, 18, 20];
  return (
    <section className="sb" ref={box} aria-label="Track record">
      <Link href="/accuracy" className="sb-i sb-gauge">
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <path d="M 18 86 A 62 62 0 0 1 142 86" className="sb-arc" />
          <path d="M 18 86 A 62 62 0 0 1 142 86" className="sb-arc hot" pathLength={100} />
          {ticks.map((v) => {
            const a = (ang(v) * Math.PI) / 180, x1 = 80 + 56 * Math.sin(a), y1 = 86 - 56 * Math.cos(a), x2 = 80 + 64 * Math.sin(a), y2 = 86 - 64 * Math.cos(a);
            return <g key={v}><line x1={x1.toFixed(2)} y1={y1.toFixed(2)} x2={x2.toFixed(2)} y2={y2.toFixed(2)} className="sb-tk" /><text x={(80 + 46 * Math.sin(a)).toFixed(2)} y={(89 - 46 * Math.cos(a)).toFixed(2)} className="sb-tl" textAnchor="middle">{v}</text></g>;
          })}
          <g transform={`rotate(${ang(14).toFixed(2)} 80 86)`}><path d="M80 18 l-5 -9 h10 z" className="sb-flag" /></g>
          <g className="sb-needle" style={{ ["--a" as string]: `${ang(13.1).toFixed(2)}deg` }}><path d="M80 86 L78 30 L80 24 L82 30 Z" /><circle cx="80" cy="86" r="5" /></g>
        </svg>
        <b>D +13.1</b>
        <span>Our final national poll. The gold flag is the result, D +14.0: <em>0.9 off, second closest of 28</em></span>
      </Link>

      <Link href="/accuracy" className="sb-i sb-ring">
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r={R} className="sb-rt" />
          <circle cx="70" cy="70" r={R} className="sb-rf" style={{ strokeDasharray: C.toFixed(2), ["--o" as string]: (C * (1 - 476 / 506)).toFixed(2), ["--c" as string]: C.toFixed(2) }} transform="rotate(-90 70 70)" />
          <text x="70" y="68" textAnchor="middle" className="sb-rn">94%</text>
          <text x="70" y="86" textAnchor="middle" className="sb-rs">called right</text>
        </svg>
        <b>476 of 506</b>
        <span>2026 federal and governor races our forecast called, with every race we rated safe going as called</span>
      </Link>

      <Link href="/majority-tracker" className="sb-i sb-duel">
        <div className="sb-bars" aria-hidden="true">
          <div><span>Projected</span><i style={{ ["--w" as string]: 39 / 56 }} /><u>39</u></div>
          <div><span>Won with</span><i className="g" style={{ ["--w" as string]: 38 / 56 }} /><u>38</u></div>
          <div className="ax"><span /><em>of 56 Democratic senators</em></div>
        </div>
        <b>1 vote off</b>
        <span>Our Schumer count 12 days before the secret ballot, against the 38 votes he won with</span>
      </Link>

      <Link href="/on-point-polling/methodology" className="sb-i sb-clock">
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r="54" className="sb-ct" />
          <path d={(() => { const p = (h: number) => { const a = (h / 96) * 2 * Math.PI; return `${(70 + 54 * Math.sin(a)).toFixed(2)} ${(70 - 54 * Math.cos(a)).toFixed(2)}`; }; return `M ${p(48)} A 54 54 0 0 1 ${p(72)}`; })()} className="sb-cw" />
          {[0, 24, 48, 72].map((h) => { const a = (h / 96) * 2 * Math.PI; return <text key={h} x={(70 + 68 * Math.sin(a)).toFixed(2)} y={(73 - 68 * Math.cos(a)).toFixed(2)} textAnchor="middle" className="sb-tl">{h}h</text>; })}
          <g className="sb-hand" style={{ ["--a" as string]: `${(72 / 96) * 360}deg` }}><path d="M70 70 L68.5 26 L70 20 L71.5 26 Z" /><circle cx="70" cy="70" r="4.5" /></g>
        </svg>
        <b>48 to 72 hrs</b>
        <span>To field most polls on the voter file once the questionnaire is approved</span>
      </Link>
    </section>
  );
}
