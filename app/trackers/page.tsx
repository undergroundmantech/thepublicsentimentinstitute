import type { Metadata } from "next";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, graph, pageLd, seo } from "@/app/lib/seo";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import { Steps } from "@/app/onpoint/ui/Blocks";
import { NEED, SENATORS, UPDATED as IMP_UPDATED, tally as impTally } from "@/app/impeachment-tracker/data";
import { HOUSE_ROWS, H_NEED } from "@/app/impeachment-tracker/house";
import { CAB_UPDATED, HEG, OFFICIALS } from "@/app/impeachment-tracker/cabinet/cab";
import { RESULT, UPDATED as MAJ_UPDATED, tally as majTally } from "@/app/majority-tracker/data";
import "./trackers.css";

// The tracker desk, new in December 2026: one door to every seat by seat count On Point keeps.
export const revalidate = 3600;
const DESC = "Every On Point Politics tracker in one place: the Impeachment Tracker for all 535 members of Congress, the Cabinet Tracker for every sitting Trump official, and the Majority Tracker that called the Senate Democratic leader race.";
export const metadata: Metadata = seo({ title: "Trackers: the impeachment, cabinet and Senate leader counts, seat by seat", description: DESC, path: "/trackers" });

const day = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric" });

export default function TrackersPage() {
  const I = impTally(), C = impTally(HEG), M = majTally();
  const HY = HOUSE_ROWS.filter((r) => r[4] === "Y").length;
  const active = OFFICIALS.filter((o) => o.status !== "none").length;
  const bar = (a: number, total: number, need: number) => (
    <span className="tk-bar" aria-hidden="true"><i style={{ width: `${(a / total) * 100}%` }} /><em style={{ left: `${(need / total) * 100}%` }} /></span>
  );
  return (
    <div className="opp tk">
      <JsonLd data={graph(crumbsLd([["Home", "/"], ["Trackers", "/trackers"]]), pageLd({ name: "On Point Politics trackers", description: DESC, path: "/trackers" }))} />
      <CrHero world="capitol" pose="gavel" crumbs={[["Home", "/"], ["Trackers"]]}
        eyebrow="The tracker desk · three live counts"
        title={<>Every seat, <Hi>counted.</Hi></>}
        lede="When a vote has not happened yet, we count it anyway: one call for every member, each with the record behind it and how sure we are. These are the counts we keep, and the one we already closed."
        stats={[
          { k: "Members tracked", v: 535, sub: "House and Senate, one call each", tone: "ink" },
          { k: "Senate to convict Trump", v: I.C, sub: `${NEED} needed`, tone: "vio" },
          { k: "Senate to convict Hegseth", v: C.C, sub: `${NEED} needed`, tone: "vio" },
          { k: "Schumer: called, then got", v: RESULT ? `${M.S} · ${RESULT.S}` : M.S, sub: RESULT ? "one vote off, twelve days out" : "projected", tone: "good" },
        ]}
        actions={[{ href: "/impeachment-tracker", label: "Open the Impeachment Tracker", primary: true }, { href: "/accuracy", label: "How our counts have held" }]} />

      <ol className="op-rows tk-rows">
        <li><Link href="/impeachment-tracker"><small>Live · {day(IMP_UPDATED)}</small><b>Impeachment Tracker</b><span>Would a Democratic House impeach President Trump a third time, and would the Senate remove him? All {HOUSE_ROWS.length} House members and {SENATORS.length} senators, one projected vote each. House: {HY} to impeach, {H_NEED} needed.</span><em>{I.C} of {NEED}</em></Link></li>
        <li><Link href="/impeachment-tracker/cabinet"><small>Live · {day(CAB_UPDATED)}</small><b>Cabinet Tracker</b><span>Every resolution and removal call against every sitting official, {active} with active efforts, and a full Senate projection on Pete Hegseth.</span><em>{C.C} of {NEED}</em></Link></li>
        <li><Link href="/majority-tracker"><small>{RESULT ? `Closed · ${day(MAJ_UPDATED)}` : "Live whip count"}</small><b>Majority Tracker</b><span>{RESULT ? `Schumer kept the job, ${RESULT.S} to ${RESULT.V}. We placed all ${M.caucus} Democrats on a secret ballot twelve days out and projected ${M.S} for Schumer.` : `Every one of the ${M.caucus} Senate Democrats, and where we project each on the leader vote.`}</span><em>{RESULT ? RESULT.S : M.S}</em></Link></li>
        <li><Link href="/polls/approval/timeline"><small>Day by day</small><b>The approval timeline</b><span>Walk the whole term one day at a time, with every major event marked on the line.</span><em>Open</em></Link></li>
      </ol>
      <div className="tk-bars">
        <div><small>House to impeach</small>{bar(HY, HOUSE_ROWS.length, H_NEED)}<span>{HY} of {HOUSE_ROWS.length}, {H_NEED} needed</span></div>
        <div><small>Senate to convict</small>{bar(I.C, 100, NEED)}<span>{I.C} of 100, {NEED} needed, {I.short} short</span></div>
      </div>

      <section className="op-sec">
        <div className="op-sec-h"><div><p className="op-kicker">How a tracker works</p><h2 className="op-display">One call per member, <em>shown with its evidence</em></h2></div></div>
        <Steps steps={[
          { title: "On the record first", text: "A recorded vote or a public statement always outranks our estimate, and is labeled as stated." },
          { title: "Then the estimate", text: "For everyone else we read the record, the state and the politics, and label the call high, medium or low confidence." },
          { title: "Scenarios, not just a total", text: "Each chamber view shows the best case, the worst case and what happens if the low confidence calls flip." },
          { title: "Kept after the vote", text: "When the vote happens we freeze our last count beside the result, misses included. The Majority Tracker is the first one closed." },
        ]} />
      </section>
    </div>
  );
}
