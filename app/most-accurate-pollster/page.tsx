import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { ORG_ID, SITE, seo } from "@/app/lib/seo";
import { PollRanking } from "@/app/accuracy/Bench";
import { dm, faqLd, getBench, getPolling, rankingLd } from "@/app/accuracy/bench";
import { getAcc } from "@/app/accuracy/data";
import AccFX from "@/app/accuracy/fx/AccFX";
import BallotScrolly from "@/app/accuracy/fx/BallotScrolly";
import HTrack from "@/app/accuracy/fx/HTrack";
import { CallCards, Chapter, Dumbbells, PollRace } from "@/app/accuracy/fx/Story";
import "@/app/accuracy/acc.css";
import "@/app/accuracy/fx/fx.css";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import CrRail from "@/app/components/cr/CrRail";

// The landing page for "most accurate pollster": the 2026 ranking of every final national poll against the count, and our
// own polls race by race. Numbers come from public/accuracy/benchmarks-2026.json, polling-2026.json and 2026.json.
export const metadata = seo({
  title: "The most accurate pollsters of 2026, ranked",
  description: "Every final national generic ballot poll of the 2026 midterms, ranked against the D +14.0 count. AtlasIntel was closest at 0.1 points; On Point Polling was second at 0.9 with D +13.1. Every On Point poll scored race by race.",
  path: "/most-accurate-pollster",
  type: "article",
  published: "2026-11-06",
  modified: "2026-11-19",
  ownImage: true,
  keywords: ["most accurate pollster 2026", "most accurate pollsters", "pollster accuracy rankings", "pollster ranking 2026", "2026 generic ballot polls", "On Point Polling", "VT Analytics"],
});


export default function MostAccuratePollster() {
  const B = getBench();
  const A = getAcc();
  const P = getPolling();
  const polls = B.national.polls, g = B.generic;
  return (
    <div className="opp sv acc">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "Article", "@id": `${SITE.url}/most-accurate-pollster#article`, headline: "The most accurate pollsters of 2026, ranked", url: `${SITE.url}/most-accurate-pollster`,
          datePublished: "2026-11-06T08:00:00-05:00", dateModified: "2026-11-19T08:00:00-05:00", image: `${SITE.url}/most-accurate-pollster/opengraph-image.jpg`,
          author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, about: ["Opinion poll accuracy", "2026 United States elections"],
          description: `Every final national generic ballot poll against the D +${g.result.margin.toFixed(1)} count. ${polls[0].name} was closest; On Point Polling, at ${dm(g.us.margin)}, was second of ${polls.length}.` },
        rankingLd(B, "/most-accurate-pollster"),
        faqLd(B, [{ q: "How accurate were On Point Polling's state polls in 2026?", a: `On Point Polling's final polls called ${P.summary.all.right} of ${P.summary.all.n} Senate, governor and House race winners in ${P.summary.states} states. Its Senate polls missed the final margin by ${P.summary.senate.mae.toFixed(1)} points on average, with ${P.summary.senate.within1} of ${P.summary.senate.n} within a point.` }]),
      ] }} />
      <AccFX />

      <CrHero world="ring" pose="trophy" crumbs={[["Home", "/"], ["Accuracy", "/accuracy"], ["Pollster ranking"]]}
        eyebrow="Pollster accuracy · the 2026 midterms"
        title={<>Every final poll, <Hi>against the count.</Hi></>}
        lede={<>The national House vote came in at D +{g.result.margin.toFixed(1)}. {polls[0].name} was closest at {dm(polls[0].final)}, {polls[0].score.toFixed(1)} off. On Point Polling&apos;s final national poll had Democrats ahead {g.us.d.toFixed(1)} to {g.us.r.toFixed(1)}, a margin of {g.us.margin.toFixed(1)}: second of {polls.length}, {Math.abs(g.us.margin - g.result.margin).toFixed(1)} off.</>}
        stats={[
          { k: "Our final national poll", v: g.us.margin, d: 1, prefix: "D +", tone: "d", sub: `${g.us.n.toLocaleString("en-US")} registered voters, October 28` },
          { k: "The count", v: g.result.margin, d: 1, prefix: "D +", tone: "ink", sub: `About 98 percent of the expected vote, ${g.result.asof_label}` },
          { k: "Our miss", v: Math.abs(g.us.margin - g.result.margin), d: 1, suffix: " pts", tone: "good", sub: `Second of ${polls.length}. The averages missed by ${(g.result.margin - g.averages.margin).toFixed(1)}` },
          { k: "Race winners called", v: P.summary.all.right, suffix: ` of ${P.summary.all.n}`, tone: "gold", sub: `By our final polls in ${P.summary.states} states` },
        ]}
        actions={[{ href: "/on-point-polling", label: "Commission a poll", primary: true }, { href: "/accuracy", label: "The full accuracy report" }]} />
      <CrRail label="The ranking" items={[["#poll", "The final polls"], ["#ranking", "Rankings"], ["#our-polls", "Our polls"], ["#calls", "The forecast"], ["#faq", "Questions"]]} />

      <Chapter id="poll" eye="The final generic ballot" title={<>Where every final poll landed.</>}>
        <BallotScrolly polls={polls.map((p) => ({ name: p.name, final: p.final, us: p.us }))} us={g.us.margin} result={g.result.margin} averages={g.averages.margin}
          steps={[
            { k: "The averages", t: `The polling averages closed near D +${g.averages.margin.toFixed(1)}.` },
            { k: "Our final poll", t: `On Point Polling had Democrats up ${g.us.margin.toFixed(1)}.` },
            { k: "The result", t: `The count is D +${g.result.margin.toFixed(1)}, nine tenths of a point from our poll.` },
            { k: "Every final poll", t: `All ${polls.length} final national polls, side by side. Only ${polls[0].name} landed closer than ours.` },
          ]} />
      </Chapter>

      <Chapter id="ranking" eye="The rankings" title={<>Every final national poll, ranked.</>}
        lede={<>Ranked by each poll&apos;s distance from the count; shorter bars are better. {polls[0].name} was {polls[0].score.toFixed(1)} off, we were {Math.abs(g.us.margin - g.result.margin).toFixed(1)} off, and {polls[2].name} was {polls[2].score.toFixed(1)} off.</>}>
        <div className="ch-body"><PollRace b={B} /></div>
        <details className="card acc-more"><summary>The ranking as a table</summary><PollRanking b={B} /></details>
        <p className="bx-src">{B.national.method} The count is D +{g.result.margin.toFixed(1)}, {g.result.counted_votes_m} million votes as of {g.result.asof_label}, from the {g.result.source}.{B.national.source ? <> Ranking: <a href={B.national.source.url} target="_blank" rel="noopener noreferrer">{B.national.source.name}</a>.</> : null} On Point&apos;s final poll: {g.us.n.toLocaleString("en-US")} registered voters, fielded October 28, 2026, {g.us.note.toLowerCase()}.</p>
      </Chapter>

      <Chapter id="our-polls" eye="Our state and district polls" title={<>{P.summary.all.right} of {P.summary.all.n} race winners, misses included.</>}
        lede={<>Our final poll in each race, against the count. Senate polls missed by {P.summary.senate.mae.toFixed(1)} points on average. Governor polls missed by {P.summary.governor.mae.toFixed(1)}, with Democrats running ahead of them.</>}>
        <div className="ch-body"><Dumbbells rows={P.races} /></div>
      </Chapter>

      <Chapter id="calls" eye="The forecast built on these polls" title={<>{A.headline.all.called_right} of {A.headline.all.races} races, and the calls nobody else made.</>}>
        <HTrack label="The calls nobody else made"><CallCards b={B} /></HTrack>
      </Chapter>

      <Chapter id="faq" eye="Questions" title={<>Who was the most accurate pollster in 2026?</>}>
        <div className="ch-body card card-b acc-prose">
          <p>On the national generic ballot, {polls[0].name}: its final poll had {dm(polls[0].final)} against a count of D +{g.result.margin.toFixed(1)}, {polls[0].score.toFixed(1)} points off. On Point Polling, the polling arm behind On Point Politics, working with VT Analytics, was second of {polls.length}: its final national survey had {dm(g.us.margin)}, {Math.abs(g.us.margin - g.result.margin).toFixed(1)} points off. The polling averages missed by {(g.result.margin - g.averages.margin).toFixed(1)}.</p>
          <p>Every number here is checkable. The forecast that used this polling is <Link href="/forecast/2026">archived exactly as published</Link> on November 3, and <Link href="/accuracy">the accuracy report</Link> scores every race against the count.</p>
          <p><Link href="/on-point-polling">Commission a poll from On Point Polling.</Link></p>
        </div>
      </Chapter>
    </div>
  );
}
