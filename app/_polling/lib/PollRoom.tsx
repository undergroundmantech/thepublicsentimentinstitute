"use client";

/**
 * PollRoom: the way into every polling average, drawn as an analyst's room. A dry erase
 * whiteboard fills the wall under a picture light. Tabs written across the top switch between
 * the House, Senate, governor, national and archive averages; map groups draw the marker map
 * with every race in a list beside it, other groups show sticky notes. The page that opens an
 * average writes that average on the same board, below the line.
 */

import Link from "@/app/components/Link";
import React, { useEffect, useMemo, useState } from "react";
import StateRaceMap, { INK, type MapRow } from "./StateRaceMap";
import { Pointy } from "@/app/components/home/Mascot";

export type RoomItem = { id: string; label: string; value: string; color: string; spark: number[]; n: number; last?: string | null; href?: string; sub?: string; st?: string; margin?: number | null; fresh?: number };

const NOTE = ["#fff3a6", "#ffd9e4", "#d7f0ff", "#dff7cf", "#ffe2bf"];

export function inkOf(color: string) {
  const c = (color || "").toLowerCase();
  if (c.includes("dem")) return INK.D;
  if (c.includes("gop") || c.includes("rep")) return INK.R;
  if (c.includes("disapprove")) return "var(--gop)";
  if (c.includes("approve")) return "var(--win)";
  if (c.includes("7a4bb0") || c.includes("purple")) return INK.I;
  if (c.startsWith("#")) return color;
  return INK[""];
}

function Spark({ data, color, h = 26 }: { data: number[]; color: string; h?: number }) {
  if (data.length < 2) return <svg className="wbr-spark" aria-hidden style={{ height: h }} />;
  const w = 100;
  const lo = Math.min(...data), hi = Math.max(...data), span = hi - lo || 1;
  const d = data.map((v, i) => `${i ? "L" : "M"}${((i / (data.length - 1)) * w).toFixed(1)},${(h - 2 - ((v - lo) / span) * (h - 4)).toFixed(1)}`).join("");
  return <svg className="wbr-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ height: h }} aria-hidden><path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>;
}

function Item({ it, onPick, active, className, children, style }: { it: RoomItem; onPick?: (id: string) => void; active: boolean; className: string; children: React.ReactNode; style?: React.CSSProperties }) {
  const cls = `${className}${active ? " on" : ""}`;
  if (it.href && (!onPick || it.href.startsWith("/forecast"))) return <Link href={it.href} className={cls} style={style}>{children}</Link>;
  return <button type="button" className={cls} style={style} onClick={() => onPick?.(it.id)}>{children}</button>;
}

export default function PollRoom({
  groups, group, onGroup, items, allItems, activeId, onPick, mapRows, office, onMapPick, notes = true, listTitle, active, tray, children, intro,
}: {
  groups: { id: string; label: string; count: number }[];
  group: string;
  onGroup: (g: string) => void;
  items: RoomItem[];
  allItems: { id: string; label: string; group: string; href?: string }[];
  activeId: string;
  onPick?: (id: string) => void;
  mapRows: MapRow[];
  office: string | null;
  onMapPick?: (id: string) => void;
  notes?: boolean;
  listTitle?: string;
  active: { title: string; value: string; color: string; polls: number } | null;
  tray?: React.ReactNode;
  children?: React.ReactNode;
  intro?: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"close" | "polls" | "az">("close");
  const [stFilter, setStFilter] = useState<string | null>(null);
  useEffect(() => { import("./usStatePaths").catch(() => {}); }, []);
  useEffect(() => { setStFilter(null); setQ(""); }, [group]);

  const showMap = !!office;
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const rows = items.filter((x) => (!stFilter || x.st === stFilter) && (!t || `${x.label} ${x.sub ?? ""} ${x.st ?? ""}`.toLowerCase().includes(t)));
    const m = (x: RoomItem) => (x.margin == null ? 999 : Math.abs(x.margin));
    return [...rows].sort((a, b) => sort === "close" ? m(a) - m(b) : sort === "polls" ? b.n - a.n : a.label.localeCompare(b.label));
  }, [items, q, sort, stFilter]);

  const pickMap = (id: string) => {
    if (onMapPick) { onMapPick(id); const st = mapRows.find((r) => r.id === id)?.abbr ?? null; setStFilter((s) => (s === st ? null : st)); return; }
    const it = items.find((x) => x.id === id);
    if (onPick) onPick(id); else if (it?.href && typeof window !== "undefined") window.location.href = it.href;
  };
  const jump = (id: string) => {
    const x = allItems.find((a) => a.id === id);
    if (onPick && !x?.href?.startsWith("/forecast")) onPick(id); else if (x?.href && typeof window !== "undefined") window.location.href = x.href;
  };

  return (
    <section className="wbroom" aria-label="Find a polling average">
      <style>{CSS}</style>
      <div className="wbr-wall" aria-hidden="true" />
      <div className="wbr-lamp" aria-hidden="true"><i className="arm" /><i className="bar" /><i className="glow" /></div>
      <div className="wbr-board">
        <div className="wbr-frame">
          <div className="wbr-surface">
            {intro ? <div className="wbr-intro">{intro}</div> : null}
            <div className="wbr-head">
              <div className="wbr-title">Find a poll</div>
              <div className="wbr-tabs" role="tablist" aria-label="Groups of averages">
                {groups.map((g) => (
                  <button key={g.id} type="button" role="tab" aria-selected={g.id === group} className={g.id === group ? "on" : ""} onClick={() => onGroup(g.id)}>
                    {g.label}<small>{g.count}</small>
                  </button>
                ))}
              </div>
              <label className="wbr-jump">
                <span>Jump to</span>
                <select value={allItems.some((x) => x.id === activeId) ? activeId : ""} onChange={(e) => e.target.value && jump(e.target.value)} aria-label="Jump to any average">
                  {!allItems.some((x) => x.id === activeId) ? <option value="">Pick a race</option> : null}
                  {groups.map((g) => (
                    <optgroup key={g.id} label={g.label}>
                      {allItems.filter((x) => x.group === g.id).map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                    </optgroup>
                  ))}
                </select>
              </label>
            </div>

            <div className={`wbr-body${showMap ? " map" : ""}`}>
              {showMap ? (
                <div className="wbr-map">
                  <p className="wbr-how">{onMapPick ? "Tap a state to list its polled districts. Colour is the district polling average, closest first." : "Tap a state, a sticky note or a race in the list. Colour is the current On Point average: pale when close, deep when safe."}</p>
                  <StateRaceMap rows={mapRows} activeId={onMapPick ? (stFilter ? mapRows.find((r) => r.abbr === stFilter)?.id ?? "" : "") : activeId} onPick={pickMap} office={office!} notes={notes} hint={onMapPick ? "Click to list its districts" : "Click to open this average"} />
                </div>
              ) : null}
              <div className={`wbr-list${showMap ? "" : " wide"}`}>
                <div className="wbr-lh">
                  <b>{listTitle ?? "Every race"}{stFilter ? <> in {stFilter} <button type="button" className="wbr-x" onClick={() => setStFilter(null)} aria-label="Show every state">erase</button></> : null}</b>
                  <span>{list.length}</span>
                </div>
                <div className="wbr-tools">
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a state, race or candidate" aria-label="Find a race" />
                  <div className="wbr-sort">{([["close", "Closest"], ["polls", "Most polls"], ["az", "A to Z"]] as const).map(([k, l]) => <button key={k} type="button" className={sort === k ? "on" : ""} onClick={() => setSort(k)}>{l}</button>)}</div>
                </div>
                {showMap ? (
                  <ol className="wbr-rows">
                    {list.map((it) => {
                      const ink = inkOf(it.color);
                      return (
                        <li key={it.id}>
                          <Item it={it} onPick={onPick} active={it.id === activeId} className="wbr-row">
                            {it.st ? <span className="st">{it.st}</span> : null}
                            <span className="nm"><b>{it.label}</b>{it.sub ? <small>{it.sub}</small> : null}</span>
                            <span className="v" style={{ color: ink }}>{it.value || "…"}</span>
                            <Spark data={it.spark} color={ink} h={18} />
                            <span className="n">{it.n ? `${it.n} polls` : ""}{it.fresh ? <em> · {it.fresh} new</em> : null}</span>
                          </Item>
                        </li>
                      );
                    })}
                    {!list.length ? <li className="wbr-empty">Nothing written here yet.</li> : null}
                  </ol>
                ) : (
                  <div className="wbr-cards">
                    {list.map((it, i) => {
                      const ink = inkOf(it.color);
                      return (
                        <Item key={it.id} it={it} onPick={onPick} active={it.id === activeId} className="wbr-card"
                          style={{ "--rot": `${[-1.6, 1.1, -0.8, 1.5, -1.1, 0.7][i % 6]}deg`, "--ink": ink, "--note": NOTE[i % NOTE.length], animationDelay: `${Math.min(i, 24) * 30}ms` } as React.CSSProperties}>
                          <span className="t">{it.label}</span>
                          <span className="v">{it.value || "…"}</span>
                          <Spark data={it.spark} color={ink} />
                          <span className="s">{it.n ? `${it.n} polls` : ""}{it.fresh ? ` · ${it.fresh} new` : ""}</span>
                        </Item>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {active && active.value ? (
              <div className="wbr-now" aria-live="polite">
                <span className="lbl">Below the line</span>
                <b>{active.title}</b>
                <span className="v" style={{ color: inkOf(active.color) }}>{active.value}</span>
                <span className="n">{active.polls} polls</span>
              </div>
            ) : null}
            {children ? <div className="wbr-below">{children}</div> : null}
          </div>
        </div>
        <div className="wbr-tray">
          <span className="mk b" aria-hidden="true" /><span className="mk r" aria-hidden="true" /><span className="mk k" aria-hidden="true" /><span className="mk g" aria-hidden="true" />
          <span className="eraser" aria-hidden="true" />
          {tray ? <div className="wbr-tray-ctl">{tray}</div> : null}
        </div>
      </div>
      <div className="wbr-floor" aria-hidden="true" />
      {active && active.value ? (
        <Pointy className="wbr-pty" pose="point" prop="pointer" size={92} flip
          say={<><b>{active.value}</b><br /><span style={{ opacity: .8 }}>{active.polls} polls in the average</span></>} />
      ) : null}
    </section>
  );
}

const CSS = `
/* Dec 8 2026: the poll board in the On Point broadcast look. The whiteboard room, its lamp, floor, sticky notes and
   marker fonts are retired; the same structure now reads as a deck panel on the site's own tokens, in both themes. */
.wbroom { --font-mark: var(--font-d); --font-hand: var(--font-b);
  position: relative; isolation: isolate; margin: 0 calc(50% - 50vw) 0; padding: 30px max(16px, calc(50vw - 50%)) 46px; }
.wbr-wall, .wbr-floor, .wbr-lamp { display: none; }
.wbr-board { position: relative; width: 100%; max-width: 1900px; margin: 0 auto; }
.wbr-frame { position: relative; border-radius: 12px; background: var(--dk-panel, rgba(14,18,32,.92)); border: 1px solid var(--line); box-shadow: 0 30px 70px -40px rgba(0,0,0,.9); overflow: hidden; }
.wbr-frame::before { content: ""; position: absolute; inset: 0 0 auto; height: 4px; background: var(--grad); z-index: 1; }
.wbr-surface { position: relative; padding: 26px 28px 22px; color: var(--ink2); }
.wbr-intro { margin: 0 0 4px; }
.wbr-intro h1, .wbr-intro h2 { margin: 0; font: 900 clamp(36px, 4.4vw, 64px)/.94 var(--font-d); text-transform: uppercase; letter-spacing: .006em; color: var(--ink); }
.wbr-intro h1 em, .wbr-intro h2 em { font-style: normal; background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.wbr-intro p { margin: 12px 0 0; max-width: 820px; font: 500 17px/1.42 var(--font-b); color: var(--ink2); }
.wbr-head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: 20px; padding-top: 18px; border-top: 1px solid var(--line); }
.wbr-title { display: inline-flex; align-items: center; gap: 10px; font: 700 12px var(--font-m); letter-spacing: .2em; text-transform: uppercase; color: var(--accent); }
.wbr-title::before { content: ""; width: 8px; height: 8px; background: var(--accent); transform: rotate(45deg); }
.wbr-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.wbr-tabs button { appearance: none; cursor: pointer; padding: 7px 12px; border-radius: 5px; border: 1px solid var(--line2); background: transparent; font: 700 13.5px var(--font-b); letter-spacing: .06em; text-transform: uppercase; color: var(--ink2); transition: background .15s, border-color .15s, color .15s; }
.wbr-tabs button small { font: 700 10px var(--font-m); margin-left: 6px; color: var(--mute); }
.wbr-tabs button:hover { border-color: var(--accent); color: var(--ink); }
.wbr-tabs button.on { background: var(--accent-fill); border-color: var(--accent-fill); color: var(--on-accent); }
.wbr-tabs button.on small { color: inherit; opacity: .7; }
.wbr-tabs button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.wbr-jump { margin-left: auto; display: inline-flex; align-items: center; gap: 10px; font: 700 11px var(--font-m); letter-spacing: .14em; text-transform: uppercase; color: var(--mute); }
.wbr-jump span { white-space: nowrap; }
.wbr-jump select { max-width: 280px; font: 600 14px var(--font-b); color: var(--ink); background: var(--bg2); border: 1px solid var(--line2); border-radius: 6px; padding: 8px 10px; }
.wbr-how { margin: 4px 0 2px; font: 500 14px/1.4 var(--font-b); color: var(--mute); }
.wbr-body { display: grid; grid-template-columns: 1fr; gap: 20px; margin-top: 14px; }
.wbr-body.map { grid-template-columns: minmax(0, 1fr) minmax(300px, 400px); align-items: start; }
.wbr-map { min-width: 0; --wbm-max: calc(100vh - 250px); }
.wbr-list { min-width: 0; display: flex; flex-direction: column; max-height: calc(100vh - 210px); border-left: 1px solid var(--line); padding-left: 18px; }
.wbr-list.wide { max-height: none; border-left: 0; padding-left: 0; }
.wbr-lh { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.wbr-lh b { font: 900 22px var(--font-d); text-transform: uppercase; letter-spacing: .01em; color: var(--ink); }
.wbr-lh span { font: 700 11px var(--font-m); color: var(--mute); }
.wbr-x { appearance: none; border: 0; background: none; color: var(--accent); font: 700 11px var(--font-m); letter-spacing: .1em; text-transform: uppercase; cursor: pointer; margin-left: 8px; }
.wbr-tools { display: grid; gap: 8px; margin: 10px 0 8px; }
.wbr-tools input { font: 500 15px var(--font-b); color: var(--ink); background: var(--bg2); border: 1px solid var(--line2); border-radius: 6px; padding: 9px 12px; outline: none; }
.wbr-tools input:focus { border-color: var(--accent); }
.wbr-tools input::placeholder { color: var(--mute); }
.wbr-sort { display: flex; gap: 6px; flex-wrap: wrap; }
.wbr-sort button { appearance: none; cursor: pointer; font: 700 10.5px var(--font-m); letter-spacing: .12em; text-transform: uppercase; color: var(--mute); background: none; border: 1px solid transparent; padding: 5px 9px; border-radius: 4px; }
.wbr-sort button:hover { color: var(--ink); }
.wbr-sort button.on { color: var(--accent); border-color: rgba(var(--accent-rgb), .5); }
.wbr-rows { list-style: none; margin: 0; padding: 0 4px 0 0; overflow-y: auto; flex: 1; scrollbar-width: thin; }
.wbr-row { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; grid-template-areas: "st nm v" "st sp n"; gap: 0 10px; align-items: center; padding: 8px 6px; border: 0; border-bottom: 1px solid var(--line); color: inherit; text-decoration: none; width: 100%; text-align: left; background: none; cursor: pointer; font: inherit; transition: background .15s; }
.wbr-row:hover, .wbr-row:focus-visible { background: rgba(var(--accent-rgb), .08); outline: none; }
.wbr-row.on { background: rgba(34, 196, 122, .1); box-shadow: inset 3px 0 0 #22c47a; }
.wbr-row .st { grid-area: st; font: 800 11px var(--font-m); color: var(--ink2); border: 1px solid var(--line2); border-radius: 4px; text-align: center; padding: 3px 0; }
.wbr-row .nm { grid-area: nm; min-width: 0; }
.wbr-row .nm b { display: block; font: 700 15.5px/1.15 var(--font-b); color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wbr-row .nm small { display: block; font: 600 10.5px var(--font-m); color: var(--mute); }
.wbr-row .v { grid-area: v; font: 900 20px var(--font-d); white-space: nowrap; letter-spacing: .01em; }
.wbr-row .wbr-spark { grid-area: sp; width: 100%; height: 18px; }
.wbr-row .n { grid-area: n; font: 600 10px var(--font-m); color: var(--mute); white-space: nowrap; }
.wbr-row .n em { font-style: normal; color: #22c47a; font-weight: 800; }
.wbr-empty { padding: 18px 4px; font: 500 15px var(--font-b); color: var(--mute); }
.wbr-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; padding: 8px 0 4px; }
.wbr-card { --c: var(--dk-blue, #3d7bff); position: relative; display: grid; gap: 3px; align-content: start; text-align: left; padding: 14px 16px 12px; border: 1px solid var(--line); border-top: 4px solid var(--c); border-radius: 10px; cursor: pointer; color: var(--ink2); text-decoration: none; font: inherit;
  background: var(--card-bg); box-shadow: 0 18px 36px -28px rgba(0,0,0,.8); transition: transform .2s, border-color .2s, box-shadow .2s; animation: wb-drop .45s cubic-bezier(.2,1,.3,1) both; }
.wbr-cards > :nth-child(4n+2) { --c: var(--dk-violet, #9b5cff); } .wbr-cards > :nth-child(4n+3) { --c: var(--dk-red, #ff3b5c); } .wbr-cards > :nth-child(4n+4) { --c: var(--dk-gold, #e8c66a); }
.wbr-card:hover, .wbr-card:focus-visible { transform: translateY(-3px); border-color: var(--line2); border-top-color: var(--c); outline: none; }
.wbr-card.on { box-shadow: 0 0 0 2px var(--accent), 0 18px 36px -28px rgba(0,0,0,.8); }
.wbr-card .t { font: 700 13px/1.2 var(--font-b); letter-spacing: .05em; text-transform: uppercase; color: var(--mute); }
.wbr-card .v { font: 900 30px/1.02 var(--font-d); letter-spacing: .01em; color: var(--ink); }
.wbr-card .s { font: 600 9.5px var(--font-m); letter-spacing: .08em; text-transform: uppercase; color: var(--mute); margin-top: 4px; }
.wbr-spark { display: block; width: 100%; }
.wbr-now { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line); }
.wbr-now .lbl { font: 700 10.5px var(--font-m); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
.wbr-now b { font: 900 24px var(--font-d); text-transform: uppercase; color: var(--ink); }
.wbr-now .v { font: 900 26px var(--font-d); }
.wbr-now .n { margin-left: auto; font: 700 10px var(--font-m); letter-spacing: .1em; text-transform: uppercase; color: var(--mute); }
.wbr-below { margin-top: 12px; }
.wbr-tray { position: relative; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 10px 0 0; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--line); background: var(--dk-panel, rgba(14,18,32,.92)); }
.wbr-tray:not(:has(.wbr-tray-ctl)) { display: none; }
.wbr-tray .mk, .wbr-tray .eraser { display: none; }
.wbr-tray-ctl { margin-left: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; color: var(--ink); }
.wbr-tray-ctl .eye { color: var(--accent); }
.wbroom .wbr-pty { position: absolute; right: 18px; bottom: 30px; z-index: 4; }
@media (max-width: 1500px) { .wbroom .wbr-pty { display: none; } }
@media (max-width: 1100px) { .wbr-body.map { grid-template-columns: 1fr; } .wbr-list { max-height: 520px; border-left: 0; padding-left: 0; border-top: 1px solid var(--line); padding-top: 12px; } .wbr-map { --wbm-max: none; } }
@media (max-width: 700px) {
  .wbroom { padding: 22px 8px 34px; }
  .wbr-surface { padding: 16px 12px; }
  .wbr-tabs { flex-wrap: nowrap; overflow-x: auto; max-width: 100%; } .wbr-tabs button { white-space: nowrap; }
  .wbr-jump { margin-left: 0; width: 100%; } .wbr-jump select { flex: 1; max-width: none; }
  .wbr-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .wbr-card .v { font-size: 25px; }
  .wbr-tray-ctl { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) { .wbr-card { animation: none; } }
`;
