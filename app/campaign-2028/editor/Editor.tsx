"use client";
// The Campaign 2028 scenario editor: build a candidate on the voter model's fifteen issues, a home state and an overall
// strength. Candidates save in this browser and load into the game's candidate list; a file exports them to share, and the
// same file format is what a Steam Workshop item will carry.
import React, { useEffect, useState } from "react";
import type { Data, Party } from "../y28/engine28";
import * as NX from "../y28/next28";
import "./editor.css";

const POSL = (v: number) => (v >= 1.5 ? "Strongly support" : v >= 0.5 ? "Support" : v > -0.5 ? "Neutral" : v > -1.5 ? "Oppose" : "Strongly oppose");
const blank = (n: number, p: Party): NX.Custom => ({ v: 1, n: "", party: p, home: "PA", strength: 0, pos: Array(n).fill(0), lane: "" });

export default function Editor() {
  const [d, setD] = useState<NX.DataX | null>(null);
  const [list, setList] = useState<NX.Custom[]>([]);
  const [c, setC] = useState<NX.Custom | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { fetch("/c28/2028.json").then((r) => r.json()).then((j: Data) => { const x = j as NX.DataX; setD(x); setC(blank(x.plat?.dims.length ?? 15, "D")); setList(NX.loadCustom()); }); }, []);
  if (!d || !c) return <section className="px-about"><p>Loading the editor.</p></section>;
  const D = d.plat?.dims ?? [];
  const states = d.states.filter((x) => !x.st.includes("-"));
  const fromParty = (p: Party) => { const m = NX.partyMean(d, p); setC({ ...c, party: p, pos: m.map((v) => Math.round(v * 2) / 2) }); };
  const save = () => {
    const name = c.n.trim(); if (!name) { setMsg("Give your candidate a name."); return; }
    if (d.cands[c.party].some((x) => x.n === name)) { setMsg("That name is already a real candidate in the game."); return; }
    const next = [...list.filter((x) => x.n !== name), { ...c, n: name }]; NX.saveCustom(next); setList(next); setMsg(`${name} saved. Start a new game and pick ${name} from the ${c.party === "D" ? "Democrats" : "Republicans"}.`);
  };
  const exportFile = () => {
    const blob = new Blob([JSON.stringify({ kind: "campaign2028-candidates", v: 1, candidates: list }, null, 1)], { type: "application/json" }); const u = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = u; a.download = "campaign2028-candidates.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  };
  const importFile = async (f: File) => {
    try { const j = JSON.parse(await f.text()); const got = (j.candidates ?? []) as NX.Custom[]; const ok = got.filter((x) => x && x.v === 1 && x.n && (x.party === "D" || x.party === "R") && Array.isArray(x.pos));
      const next = [...list.filter((x) => !ok.some((y) => y.n === x.n)), ...ok]; NX.saveCustom(next); setList(next); setMsg(`Imported ${ok.length} candidate${ok.length === 1 ? "" : "s"}.`); }
    catch { setMsg("That file is not a Campaign 2028 candidate file."); }
  };
  return (
    <section className="ed">
      <header className="ed-h"><a href="/campaign-2028" className="px-btn sm">Back to the game</a><h1>Scenario editor</h1><p>Build your own candidate on the fifteen issues of the On Point voter model. Every state will react to your candidate through its own voters, just like the real names.</p></header>
      <div className="ed-grid">
        <div className="ed-form">
          <label>Name<input id="ed-name" value={c.n} maxLength={40} onChange={(e) => setC({ ...c, n: e.target.value })} placeholder="Your candidate" /></label>
          <div className="ed-row"><span>Party</span>{(["D", "R"] as Party[]).map((p) => <button key={p} type="button" className={`px-btn sm${c.party === p ? " on" : ""}`} onClick={() => fromParty(p)}>{p === "D" ? "Democrat" : "Republican"}</button>)}</div>
          <label>Home state<select id="ed-home" value={c.home} onChange={(e) => setC({ ...c, home: e.target.value })}>{states.map((x) => <option key={x.st} value={x.st}>{x.n}</option>)}</select></label>
          <label>Overall strength, points on the national margin: {c.strength >= 0 ? "+" : ""}{c.strength}<input id="ed-str" type="range" min={-4} max={4} step={0.5} value={c.strength} onChange={(e) => setC({ ...c, strength: Number(e.target.value) })} /></label>
          <label>Lane, a few words<input id="ed-lane" value={c.lane} maxLength={40} onChange={(e) => setC({ ...c, lane: e.target.value })} placeholder="Populist governor" /></label>
          <ul className="ed-pos">{D.map((x, k) => <li key={x.k}><span>{x.l}</span><input id={`ed-pos-${x.k}`} type="range" min={-2} max={2} step={0.5} value={c.pos[k] ?? 0} onChange={(e) => setC({ ...c, pos: c.pos.map((v, j) => (j === k ? Number(e.target.value) : v)) })} /><em>{POSL(c.pos[k] ?? 0)}</em></li>)}</ul>
          <div className="ed-row"><button type="button" className="px-press" onClick={save}>Save candidate</button>{msg ? <small className="ed-msg">{msg}</small> : null}</div>
        </div>
        <aside className="ed-list">
          <h2>Your candidates</h2>
          {list.length ? <ul>{list.map((x) => <li key={x.n}><b>{x.n}</b><span>{x.party === "D" ? "Democrat" : "Republican"} · {x.home} · {x.strength >= 0 ? "+" : ""}{x.strength}</span>
            <div><button type="button" className="px-btn sm" onClick={() => setC(x)}>Edit</button><button type="button" className="px-btn sm" onClick={() => { const n = list.filter((y) => y.n !== x.n); NX.saveCustom(n); setList(n); }}>Delete</button></div></li>)}</ul> : <p>None yet.</p>}
          <div className="ed-row"><button type="button" className="px-btn sm" onClick={exportFile} disabled={!list.length}>Export file</button><label className="px-btn sm">Import file<input type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); }} /></label></div>
          <p className="ed-note">Files you export can be shared and imported by anyone. The Steam version will publish the same files to the Workshop.</p>
        </aside>
      </div>
    </section>
  );
}
