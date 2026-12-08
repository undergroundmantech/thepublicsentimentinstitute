"use client";
// The depth field: a cinematic 3D stage in CSS, no footage. See app/onpoint/DEPTH.md for the recipes.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type V = CSSProperties & Record<`--${string}`, string | number>;

/** Stage with planes. Sets --mx and --my from the pointer and --p from scroll on itself, every plane reads them. */
export function DepthStage({ children, floor = true, beams = true, grain = true, shapes = "default", full = false, minHeight = 520, className = "" }: {
  children: ReactNode; floor?: boolean; beams?: boolean; grain?: boolean; shapes?: "default" | "ballots" | "none" | ReactNode; full?: boolean; minHeight?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, mx = 0, my = 0;
    const set = () => { raf = 0; el.style.setProperty("--mx", mx.toFixed(3)); el.style.setProperty("--my", my.toFixed(3)); };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(set);
    };
    const scroll = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    el.addEventListener("pointermove", move); addEventListener("scroll", scroll, { passive: true }); scroll();
    return () => { el.removeEventListener("pointermove", move); removeEventListener("scroll", scroll); cancelAnimationFrame(raf); };
  }, []);
  const preset = shapes === "default" ? (
    <>
      <div className="op-plane" data-depth="far"><Ring s={150} x="76%" y="10%" /><Cube s={46} x="46%" y="6%" fd="-4s" /></div>
      <div className="op-plane" data-depth="mid"><Shard s={80} x="86%" y="52%" /><Cube s={64} x="44%" y="80%" brand fd="-2s" /></div>
      <div className="op-plane" data-depth="near"><Slab s={130} x="70%" y="76%" fd="-6s" /></div>
    </>
  ) : shapes === "ballots" ? (
    <>
      <div className="op-plane" data-depth="far"><Slab s={90} x="14%" y="14%" /><Slab s={70} x="80%" y="8%" fd="-3s" /></div>
      <div className="op-plane" data-depth="mid"><Slab s={120} x="84%" y="46%" fd="-5s" /><Ring s={110} x="4%" y="50%" /></div>
      <div className="op-plane" data-depth="near"><Slab s={150} x="10%" y="78%" fd="-8s" /></div>
    </>
  ) : shapes === "none" ? null : shapes;
  return (
    <div ref={ref} className={`op-stage ${full ? "op-stage--full" : ""} ${className}`} style={{ minHeight }}>
      {beams ? <div className="op-plane" data-depth="far"><div className="op-beam" /><div className="op-beam op-beam--cool" style={{ "--bx": "18%", "--bw": "40%" } as V} /></div> : null}
      {floor ? <div className="op-plane"><div className="op-floor" /><div className="op-horizon" /></div> : null}
      {preset}
      <div className="op-stage__subject">{children}</div>
      {grain ? <div className="op-grain" aria-hidden="true" /> : null}
    </div>
  );
}

type ShapeProps = { s?: number; x?: string; y?: string; fd?: string; rx?: string; ry?: string };
const shapeStyle = ({ s, x, y, fd, rx, ry }: ShapeProps): V => ({ ...(s ? { "--s": `${s}px` } : {}), ...(x ? { "--x": x } : {}), ...(y ? { "--y": y } : {}), ...(fd ? { "--fd": fd } : {}), ...(rx ? { "--rx": rx } : {}), ...(ry ? { "--ry": ry } : {}) });
export const Cube = (p: ShapeProps & { brand?: boolean }) => <div className={`op-shape op-cube ${p.brand ? "op-cube--brand" : ""}`} style={shapeStyle(p)} aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>;
export const Ring = (p: ShapeProps) => <div className="op-shape op-ring" style={shapeStyle(p)} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>;
export const Slab = (p: ShapeProps) => <div className="op-shape op-slab" style={shapeStyle(p)} aria-hidden="true"><i /><i /><i /></div>;
export const Shard = (p: ShapeProps) => <div className="op-shape op-shard" style={shapeStyle(p)} aria-hidden="true" />;

/** A lit pedestal for a map or a single number, the spotlight look from the early vote graphics. */
export function Pedestal({ children }: { children: ReactNode }) {
  return (
    <div className="op-pedestal">
      <div className="op-beam" aria-hidden="true" />
      <div className="op-pool" aria-hidden="true" />
      <div className="op-pedestal__top" aria-hidden="true" />
      <div className="op-pedestal__subject">{children}</div>
    </div>
  );
}

export type Stop = { when: string; title: string; text?: string };
/** A timeline as a road into the distance. Near stops are large and bright, far stops small and dim. */
export function Timeline3D({ stops, height = 460 }: { stops: Stop[]; height?: number }) {
  const n = stops.length;
  return (
    <div className="op-tl3d" style={{ "--tl-h": `${height}px` } as V}>
      <div className="op-tl3d__road" aria-hidden="true" />
      <ol className="op-tl3d__list">
        {stops.map((s, i) => {
          const k = n > 1 ? i / (n - 1) : 0;           // 0 far, 1 near
          const sc = 0.62 + k * 0.38;
          return (
            <li key={i} className="op-tl3d__stop" data-side={i % 2 ? "l" : "r"}
              style={{ "--top": `${4 + k * 70}%`, "--sc": sc.toFixed(2), "--op": (0.55 + k * 0.45).toFixed(2), "--d": `${(n - i) * 90}ms`, zIndex: i } as V}>
              <time>{s.when}</time><b>{s.title}</b>{s.text ? <p>{s.text}</p> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Cuboid bars with a lit top and a shaded side. v is 0 to 100. */
export function Bars3D({ bars, height = 220 }: { bars: { label: string; v: number; shown?: string; color?: string }[]; height?: number }) {
  return (
    <div className="op-bar3d" style={{ "--h": `${height}px` } as V} role="img" aria-label={bars.map((b) => `${b.label} ${b.shown ?? b.v}`).join(", ")}>
      {bars.map((b) => (
        <div key={b.label} className="op-bar3d__col">
          <b>{b.shown ?? b.v}</b>
          <div className="op-bar3d__b" style={{ "--v": `${Math.max(4, Math.min(100, b.v)) * 0.78}%`, ...(b.color ? { "--c": b.color } : {}) } as V} />
          <small>{b.label}</small>
        </div>
      ))}
    </div>
  );
}

/** Polls standing as pillars on the floor: one pillar per poll, height by margin. */
export function PollPillars({ polls }: { polls: { label: string; margin: number }[] }) {
  return (
    <div style={{ position: "relative", height: 200, perspective: 900 }} aria-hidden="true">
      <div style={{ position: "absolute", inset: 0, transform: "rotateX(58deg) rotateZ(-28deg)", transformStyle: "preserve-3d", transformOrigin: "50% 70%" }}>
        {polls.map((p, i) => (
          <div key={i} className="op-pillar" style={{ position: "absolute", left: `${8 + (i % 8) * 11}%`, top: `${20 + Math.floor(i / 8) * 26}%`, "--ph": `${Math.min(140, 16 + Math.abs(p.margin) * 9)}px`, "--c": p.margin < 0 ? "var(--op-d2)" : "var(--op-r2)", transform: "rotateX(-90deg)", transformOrigin: "50% 100%" } as V}>
            <i /><i /><i />
          </div>
        ))}
      </div>
    </div>
  );
}
