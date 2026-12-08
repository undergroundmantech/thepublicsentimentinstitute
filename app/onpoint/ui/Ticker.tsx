"use client";
// The live strip under the masthead. By default it reads the 2028 Senate ratings and the On Point 2028 presidential
// model from public/onpoint/maps/us.json, so it never shows a number the map does not.
import { useEffect, useState, type CSSProperties } from "react";
import { loadUs } from "../lib/data";
import { RATING_TO_CAT, catFlat, catLight, classify, fmtMargin, type Cat } from "../lib/ratings";

export type TickItem = { k: string; v: string; cat?: Cat; href?: string };

export function Ticker({ label = "2028 Desk", items: given }: { label?: string; items?: TickItem[] }) {
  const [items, setItems] = useState<TickItem[]>(given ?? []);
  useEffect(() => {
    if (given) return;
    let live = true;
    loadUs().then((u) => {
      const close = u.states.filter((s) => Math.abs(s.m28) < 8).sort((a, b) => Math.abs(a.m28) - Math.abs(b.m28)).slice(0, 10)
        .map((s) => ({ k: `${s.st} President`, v: fmtMargin(s.m28), cat: classify(s.m28), href: "/2028" }));
      const sen = u.senate.seats.filter((s) => s.rating && !s.rating.startsWith("Safe"))
        .map((s) => ({ k: `${s.st} Senate`, v: s.rating as string, cat: RATING_TO_CAT[s.rating as string], href: "/2028/senate" }));
      if (live) setItems([...close, ...sen]);
    }).catch(() => {});
    return () => { live = false; };
  }, [given]);
  if (!items.length) return <div className="op-ticker" aria-hidden="true"><span className="op-ticker__label">{label}</span></div>;
  const row = [...items, ...items];
  return (
    <div className="op-ticker" role="region" aria-label={label}>
      <span className="op-ticker__label"><span>On Point</span> {label}</span>
      <div className="op-ticker__view">
        <div className="op-ticker__track" style={{ "--op-tick-dur": `${Math.max(30, items.length * 5)}s` } as CSSProperties}>
          {row.map((t, i) => {
            const chip = t.cat ? <span className="op-rate" data-r={t.cat} style={{ background: catFlat(t.cat), color: catLight(t.cat) ? "var(--op-label-dark)" : "#fff" }}>{t.v}</span> : <em>{t.v}</em>;
            const inner = <><b>{t.k}</b>{chip}</>;
            return t.href ? <a key={i} className="op-tick" href={t.href} aria-hidden={i >= items.length} tabIndex={i >= items.length ? -1 : undefined}>{inner}</a>
              : <span key={i} className="op-tick" aria-hidden={i >= items.length}>{inner}</span>;
          })}
        </div>
      </div>
    </div>
  );
}
