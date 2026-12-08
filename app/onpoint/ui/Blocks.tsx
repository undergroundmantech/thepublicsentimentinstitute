// v3 editorial blocks. Pure markup on the onpoint.css classes, safe in server components.
import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "./Icons";

type V = CSSProperties & Record<`--${string}`, string | number>;

export function StatStrip({ items }: { items: { icon: IconName; value: ReactNode; label: string }[] }) {
  return <div className="op-statstrip">{items.map((s, i) => <div key={i}><Icon name={s.icon} /><b>{s.value}</b><span>{s.label}</span></div>)}</div>;
}

export function StatBox({ items, foot }: { items: { value: ReactNode; label: string }[]; foot?: ReactNode }) {
  return <div className="op-statbox" style={{ "--n": items.length } as V}>{items.map((s, i) => <div key={i}><b>{s.value}</b><small>{s.label}</small></div>)}{foot ? <div className="op-statbox__foot">{foot}</div> : null}</div>;
}

/** A service card with a 3D render breaking out of it. art sits at the bottom, or above the card with top. */
export function ObjCard({ icon, title, text, href = "#", art, top = false, ry = 0, ty = 0 }: { icon: IconName; title: string; text: string; href?: string; art: ReactNode; top?: boolean; ry?: number; ty?: number }) {
  return (
    <a className={`op-objcard ${top ? "op-objcard--top" : ""}`} href={href} style={{ "--ry": `${ry}deg`, "--ty": `${ty}px` } as V}>
      {top ? <div className="op-objcard__art">{art}</div> : null}
      <span className="op-objcard__ic"><Icon name={icon} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      <span className="op-roundbtn op-roundbtn--solid" aria-hidden="true"><Icon name="arrowUR" /></span>
      {!top ? <div className="op-objcard__art">{art}</div> : null}
    </a>
  );
}

export function ProjectCard({ title, meta, href = "#", art }: { title: string; meta: string; href?: string; art: ReactNode }) {
  return (
    <a className="op-projcard" href={href}>
      <div className="op-projcard__art">{art}</div>
      <div className="op-projcard__meta"><b>{title}</b><span>{meta}</span></div>
      <span className="op-roundbtn" aria-hidden="true"><Icon name="arrowUR" /></span>
    </a>
  );
}

export function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return <ol className="op-steps">{steps.map((s, i) => <li key={i}><i>{String(i + 1).padStart(2, "0")}</i><div><b>{s.title}</b><span>{s.text}</span></div></li>)}</ol>;
}

export function Flow({ steps }: { steps: { title: string; text: string; icon: IconName }[] }) {
  return <div className="op-flow" style={{ "--n": steps.length } as V}>{steps.map((s, i) => <div key={i}><small>{String(i + 1).padStart(2, "0")}</small><b>{s.title}</b><p>{s.text}</p><Icon name={s.icon} /></div>)}</div>;
}

export function SlideIndex({ at, of }: { at: number; of: number }) {
  return <div className="op-index" aria-label={`${at} of ${of}`}><span>{String(at).padStart(2, "0")}</span><small>{String(of).padStart(2, "0")}</small><i /></div>;
}

export function CtaBand({ title, accent, after = "", text, href, cta, chrome = false }: { title: string; accent: string; after?: string; text: string; href: string; cta: string; chrome?: boolean }) {
  return (
    <section className={`op-cta3 ${chrome ? "op-cta3--chrome" : ""}`}>
      <div><h3>{title} <em>{accent}</em>{after}</h3><p>{text}</p></div>
      <span className="op-spark" style={{ "--sz": "26px" } as V} aria-hidden="true" />
      <a className="op-pillbtn" href={href}>{cta}<Icon name="arrow" /></a>
    </section>
  );
}

export const Kicker = ({ children, spaced = false }: { children: ReactNode; spaced?: boolean }) => <p className={`op-kicker ${spaced ? "op-kicker--spaced" : ""}`}>{children}</p>;
