"use client";
// All 100 senators as trading cards: a cartoon, the projected vote, how sure we are and why. Search, filter and sort
// in place; every card is plain text underneath, so the page still reads without the pictures.
import { useMemo, useState } from "react";
import { CAND, PARTY, TIER, TIERS, type Party, type Pick, type Senator, type Tier } from "./data";
import Toon from "@/app/majority-tracker/Toon";

type Sort = "pick" | "name" | "st";
const CLS: Record<Pick, string> = { C: "S", A: "V" };

export default function Roster({ rows }: { rows: Senator[] }) {
  const [q, setQ] = useState("");
  const [pick, setPick] = useState<"all" | Pick>("all");
  const [party, setParty] = useState<"all" | Party>("all");
  const [kind, setKind] = useState<"all" | "record" | "estimate" | Tier>("all");
  const [sort, setSort] = useState<Sort>("pick");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = rows.filter((r) =>
      (pick === "all" || r.pick === pick) && (party === "all" || r.party === party || (party === "D" && r.party === "I")) &&
      (kind === "all" || (kind === "record" ? !TIER[r.tier].estimate : kind === "estimate" ? TIER[r.tier].estimate : r.tier === kind)) &&
      (!s || `${r.name} ${r.st} ${r.note}`.toLowerCase().includes(s)));
    const key = (r: Senator) => sort === "name" ? r.last : sort === "st" ? r.st + r.last : `${r.pick}${TIERS.indexOf(r.tier)}`;
    return sort === "pick" ? out : [...out].sort((a, b) => key(a).localeCompare(key(b)));
  }, [rows, q, pick, party, kind, sort]);

  return (
    <section className="mt-roster" aria-labelledby="it-all">
      <div className="mt-sec-h">
        <p className="eye">The whole Senate</p>
        <h2 id="it-all">Every senator, every call</h2>
      </div>
      <div className="mt-tools">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a senator or state" aria-label="Find a senator or state" />
        <div className="mt-seg" role="group" aria-label="Projected vote">
          {(["all", "C", "A"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={pick === k} className={`${pick === k ? "on" : ""}${k !== "all" ? " p-" + CLS[k] : ""}`} onClick={() => setPick(k)}>{k === "all" ? "Both" : CAND[k].name}</button>
          ))}
        </div>
        <select value={party} onChange={(e) => setParty(e.target.value as typeof party)} aria-label="Party">
          <option value="all">Both parties</option><option value="D">Democratic caucus</option><option value="R">Republicans</option>
        </select>
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Position">
          <option value="all">Every position</option><option value="record">On record</option><option value="estimate">Our estimates</option>
          {TIERS.map((t) => <option key={t} value={t}>{TIER[t].label}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
          <option value="pick">Sort by side</option><option value="name">Sort by name</option><option value="st">Sort by state</option>
        </select>
        <span className="mt-count">{list.length} of {rows.length}</span>
      </div>
      <ul className="mt-cards">
        {list.map((r) => (
          <li key={r.name} className={`mt-tc p-${CLS[r.pick]} t-${r.tier}`}>
            <Toon name={r.toon ?? r.name} side={r.pick} size={84} className="mt-tc-face" uid="r" />
            <div className="mt-tc-b">
              <div className="mt-tc-n"><b>{r.name}</b><span>{r.party} · {r.st}</span></div>
              <div className="mt-tc-t">
                <span className={`mt-pk p-${CLS[r.pick]}`}>{CAND[r.pick].name}</span>
                <span className={`mt-tier ${TIER[r.tier].estimate ? "est" : "rec"}`}>{TIER[r.tier].estimate ? `${TIER[r.tier].short} confidence` : TIER[r.tier].label}</span>
                {r.isNew ? <span className="mt-tier est">New in January</span> : null}
              </div>
              <p>{r.note}</p>
            </div>
          </li>
        ))}
        {!list.length && <li className="mt-none">No senator matches.</li>}
      </ul>
    </section>
  );
}
