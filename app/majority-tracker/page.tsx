import type { Metadata } from "next";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, graph, isoDay, pageLd, seo } from "@/app/lib/seo";
import { CAND, NEWS, NEXT, PROJECTED_ON, RESULT, SENATORS, SWING, TIER, UPDATED, VOTE_DATE, tally } from "./data";
import Roster from "./Roster";
import Chamber from "./Chamber";
import Toon from "./Toon";
import "./tracker.css";
import AdUnit from "@/app/components/AdUnit";
import StayConnected from "@/app/components/StayConnected";
import HireBand from "@/app/components/HireBand";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import CrRail from "@/app/components/cr/CrRail";

// rebuilt every hour, so the countdown and the tally stay current between updates
export const revalidate = 3600;

const day = (d: string, y = true) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", ...(y ? { year: "numeric" } : {}) });
const T = tally();
const DESC = RESULT
  ? `Chuck Schumer was reelected Senate Democratic leader on ${day(RESULT.date)}, ${RESULT.S} votes to Chris Van Hollen's ${RESULT.V}. On Point Politics projected ${T.S} for Schumer, one vote off, with a call for all ${T.caucus} members of the caucus. See every call against the result.`
  : `Who has the votes to lead Senate Democrats? Live whip count of the ${day(VOTE_DATE)} Senate Democratic leader election, Chuck Schumer vs Chris Van Hollen: all ${T.caucus} members of the incoming caucus, their stated and reported positions and On Point Politics' estimate for everyone else.`;

export const metadata: Metadata = seo({
  title: RESULT ? "Schumer beats Van Hollen 38 to 12: our whip count against the result" : "Schumer vs Van Hollen whip count: Senate Democratic leader race",
  description: DESC,
  path: "/majority-tracker",
  type: "article",
  modified: isoDay(UPDATED),
  keywords: ["Schumer Van Hollen", "Senate Democratic leader election", "Senate majority leader vote", "Schumer whip count", "Chris Van Hollen leader", "who supports Van Hollen", "Senate Democratic leadership vote December 1", "Chuck Schumer challenge", "Majority Tracker"],
});

const FAQ: [string, string][] = [
  ...(RESULT ? [["Who won the Senate Democratic leader election?", `Chuck Schumer, ${RESULT.S} votes to Chris Van Hollen's ${RESULT.V}, on ${day(RESULT.date)}, as reported by ${RESULT.src}. On Point Politics projected ${T.S} votes for Schumer on ${day(PROJECTED_ON)}.`] as [string, string]] : []),
  [RESULT ? "When was the Senate Democratic leader election?" : "When is the Senate Democratic leader election?", `Senate Democrats ${RESULT ? "voted" : "vote"} on ${day(VOTE_DATE)} in a secret ballot of the caucus.`],
  ["Who is running for Senate Democratic leader?", "Chuck Schumer of New York, the leader since 2017, and Chris Van Hollen of Maryland, who announced his challenge on November 12, 2026."],
  ["How many votes does it take to win?", `${T.need} of the ${T.caucus} members of the incoming caucus, a simple majority, now that the AP has called Alaska for Mary Peltola.`],
  ["Which senators back Chris Van Hollen?", `${SENATORS.filter((s) => s.pick === "V" && !TIER[s.tier].estimate && !/^Chris Van Hollen/.test(s.name)).map((s) => s.name).join(", ")} are on record against Schumer or for Van Hollen. Every other pick on this page is our estimate.`],
  ["Which senators back Chuck Schumer?", `${T.firmS} members are on record for Schumer, including ${SENATORS.filter((s) => s.pick === "S" && !TIER[s.tier].estimate && s.name !== "Chuck Schumer").slice(0, 8).map((s) => s.name).join(", ")}.`],
];

export default function MajorityTrackerPage() {
  const vhNeed = T.need - T.bestV;
  const days = Math.max(0, Math.ceil((new Date(VOTE_DATE + "T15:00:00Z").getTime() - Date.now()) / 864e5));
  const swing = SENATORS.filter((s) => SWING.includes(s.name));
  const next = SENATORS.filter((s) => NEXT.includes(s.name));
  const lead = RESULT ? (RESULT.S > RESULT.V ? "S" : "V") : T.S >= T.need ? "S" : T.V >= T.need ? "V" : null;
  return (
    <div className="opp mt">
      <JsonLd data={graph(
        crumbsLd([["Home", "/"], ["Polls", "/polls"], ["Majority Tracker", "/majority-tracker"]]),
        pageLd({ name: "Majority Tracker: Senate Democratic leader election", description: DESC, path: "/majority-tracker", modified: isoDay(UPDATED), about: "Senate Democratic leader election" }),
      )} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <CrHero world="capitol" pose="gavel" crumbs={[["Home", "/"], ["Trackers", "/trackers"], ["Majority Tracker"]]}
        eyebrow={RESULT ? `Final result · voted ${day(RESULT.date, false)}` : days > 0 ? `Live whip count · ${days} ${days === 1 ? "day" : "days"} to the vote` : `Live whip count · vote day ${day(VOTE_DATE, false)}`}
        title={<>Majority <Hi>Tracker</Hi></>}
        lede={RESULT ? <>Schumer keeps the job, {RESULT.S} to {RESULT.V}. We tracked every member of the caucus for three weeks and projected {T.S} for Schumer, one vote off.</> : <>Who leads Senate Democrats? Every member of the incoming caucus, and where we project each one on {day(VOTE_DATE)}.</>}
        meta={<><span>Updated <b>{day(UPDATED, false)}</b></span><span>Our last count <b>{day(PROJECTED_ON, false)}</b></span><span><b>{T.caucus}</b> senators, one call each</span></>}
        stats={RESULT ? [
          { k: "Schumer, actual", v: RESULT.S, sub: `we projected ${T.S}`, tone: "vio" },
          { k: "Van Hollen, actual", v: RESULT.V, sub: `we projected ${T.V}`, tone: "gold" },
          { k: "Needed to win", v: T.need, sub: `of ${T.caucus} in the caucus`, tone: "ink" },
          { k: "Schumer call off by", v: Math.abs(T.S - RESULT.S), sub: "twelve days out", tone: "good" },
        ] : [
          { k: "Schumer, projected", v: T.S, sub: `${T.firmS} on record`, tone: "vio" },
          { k: "Van Hollen, projected", v: T.V, sub: `${T.firmV} on record`, tone: "gold" },
          { k: "Needed to win", v: T.need, sub: `of ${T.caucus} in the caucus`, tone: "ink" },
        ]}
        actions={[{ href: "#mt-ch-h", label: "Open the chamber", primary: true }, { href: "/impeachment-tracker", label: "Impeachment Tracker" }, { href: "/accuracy", label: "Our record" }]} />
      <CrRail items={[...(RESULT ? [["#mt-result-h", "Result"] as [string, string]] : []), ["#mt-ch-h", "Chamber"], ["#mt-news-h", "Latest"], ...(RESULT ? [] : [["#mt-fence-h", "On the fence"] as [string, string]]), ["#mt-all", "Every senator"], ["#mt-faq-h", "Explained"]]} />

      <section className="mt-show mt-duel" aria-label="The two candidates">
        <div className="mt-show-bg" aria-hidden="true" />
        <div className="mt-ring">
          {(["S", "V"] as const).map((k) => (
            <div key={k} className={`mt-fighter p-${k}${lead === k ? " lead" : ""}`}>
              <div className="mt-bubble">{RESULT ? (k === lead ? "Wins" : "Falls short") : k === "S" ? "Says he has the votes" : "Challenging since Nov 12"}</div>
              <Toon name={CAND[k].full} side={k} size={190} className="mt-ffc" uid="h" />
              <div className="mt-fname"><b>{CAND[k].full}</b><span>{CAND[k].st} · {k === "S" ? "leader since 2017" : "the challenger"}</span></div>
              <div className="mt-fnum">{RESULT ? <><b>{RESULT[k]}</b><span>votes · we projected {k === "S" ? T.S : T.V}</span></> : <><b>{k === "S" ? T.S : T.V}</b><span>projected · {k === "S" ? T.firmS : T.firmV} on record</span></>}</div>
            </div>
          ))}
          <div className="mt-vs" aria-hidden="true"><span>VS</span><em>{T.need} to win</em></div>
        </div>
      </section>

      {RESULT ? (
        <section className="mt-result" aria-labelledby="mt-result-h">
          <div className="mt-sec-h"><p className="eye">The result against our count</p><h2 id="mt-result-h">We called it, and the count was one vote off</h2></div>
          <div className="mt-res-grid">
            {(["S", "V"] as const).map((k) => (
              <div key={k} className={`mt-res p-${k}${k === lead ? " won" : ""}`}>
                <span className="who">{CAND[k].full}{k === lead ? " · winner" : ""}</span>
                <div className="nums"><div><small>We projected</small><b>{k === "S" ? T.S : T.V}</b></div><div><small>Actual</small><b className={`mt-c-${k}`}>{RESULT![k]}</b></div></div>
                <span className="off">{Math.abs((k === "S" ? T.S : T.V) - RESULT![k]) === 0 ? "Exact" : `Off by ${Math.abs((k === "S" ? T.S : T.V) - RESULT![k])}`}</span>
              </div>
            ))}
            <div className="mt-res note">
              <span className="who">How we did</span>
              <p>We set our last count on {day(PROJECTED_ON)}, twelve days before the vote, with a call for all {T.caucus} members. Schumer landed one vote under our number. Van Hollen ran five under, so the low confidence calls we gave him leaned too far his way. {T.caucus - RESULT.S - RESULT.V} members of the caucus are not in the reported totals.</p>
              <a href={RESULT.href} target="_blank" rel="noopener noreferrer">Vote count reported by {RESULT.src}</a>
            </div>
          </div>
        </section>
      ) : null}

      <aside className="mt-note" role="note">
        <b>{RESULT ? "Our final count, kept as it stood." : "These are our best estimates."}</b>
        <p>The vote is a secret ballot. For senators who haven&apos;t announced a vote, every pick here is On Point Politics&apos; best estimate, not a reported position{RESULT ? <>. Below is the count as we last set it on {day(PROJECTED_ON)}. Individual votes were never released, so each call stays our estimate.</> : <>, and the count will move as senators take sides. Updated {day(UPDATED)}.</>}</p>
      </aside>

      <Chamber rows={SENATORS} need={T.need} />

      <dl className="mt-strip">
        <div><dt>Needed to win</dt><dd>{T.need}</dd><span>a majority of the {T.caucus} member caucus</span></div>
        <div><dt>On record</dt><dd><b className="mt-c-S">{T.firmS}</b> · <b className="mt-c-V">{T.firmV}</b></dd><span>stated or reported, the rest are our estimates</span></div>
        <div><dt>Best cases</dt><dd><b className="mt-c-S">{T.bestS}</b> · <b className="mt-c-V">{T.bestV}</b></dd><span>if every low confidence call flips one way</span></div>
        {RESULT ? <div><dt>Final vote</dt><dd><b className="mt-c-S">{RESULT.S}</b> · <b className="mt-c-V">{RESULT.V}</b></dd><span>{day(RESULT.date, false)}, per {RESULT.src}</span></div> : null}
        <div><dt>Betting market</dt><dd><b className="mt-c-S">91%</b> · <b className="mt-c-V">8%</b></dd><span>Kalshi traders, Nov 18</span></div>
      </dl>

      <section className="mt-news" aria-labelledby="mt-news-h">
        <div className="mt-sec-h"><p className="eye">The latest</p><h2 id="mt-news-h">What changed in the race</h2></div>
        <ol>{NEWS.map(([d, what, src, href], i) => (
          <li key={i}><time dateTime={d}>{day(d, false)}</time><p>{what}</p><a href={href} target="_blank" rel="noopener noreferrer">{src}</a></li>
        ))}</ol>
      </section>

      <AdUnit />

      {RESULT ? null : <section className="mt-fence" aria-labelledby="mt-fence-h">
        <div className="mt-sec-h"><p className="eye">On the fence</p><h2 id="mt-fence-h">The senators who can still move the count</h2></div>
        <ul>
          {[...swing, ...next].map((s, i) => (
            <li key={s.name} className={`p-${s.pick}${i >= swing.length ? " next" : ""}`}>
              <Toon name={s.name} side={s.pick} size={96} className="mt-fence-face" uid="f" />
              <div>
                <b>{s.name}</b><span>{s.st} · leaning {CAND[s.pick].name} · {TIER[s.tier].short.toLowerCase()} confidence</span>
                <p>{s.note}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-fence-n">Even if every low confidence Schumer pick flips, Van Hollen reaches {T.bestV}. He would also need {vhNeed > 0 ? `at least ${vhNeed}` : "none of the"} senators we rate medium for Schumer.</p>
      </section>}

      <StayConnected from="majority-tracker" title={RESULT ? "Get the next call first" : "Know the moment the leader count moves"} note={RESULT ? "An email when we track the next big vote, a new On Point video breaks it down, or a new poll drops. Free, and you can leave any time." : "An email when a senator moves, a new On Point video breaks it down, or a new poll drops. Free, and you can leave any time."} pick={["majority", "videos"]} />

      <Roster rows={SENATORS} />

      <AdUnit />
      <section className="mt-faq" aria-labelledby="mt-faq-h">
        <div className="mt-sec-h"><p className="eye">The race in brief</p><h2 id="mt-faq-h">Schumer vs Van Hollen, explained</h2></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <HireBand title="Hire the desk that called this race" stats={[["39 and 38", "our Schumer projection, and his vote"], ["476 of 506", "2026 races called"], ["Same day", "written quote"], ["48 to 72 hrs", "to field a custom poll"]]} />

      <p className="mt-foot">The leader election is a secret ballot, so individual votes may never be public. Stated and reported positions come from senators&apos; public statements and news reports. Every other pick is On Point Politics&apos; estimate from each senator&apos;s record, statements and ties to the candidates, and is labeled with our confidence. The portraits are cartoons drawn for this page. See also the <Link href="/impeachment-tracker">Impeachment Tracker</Link>, our count of every senator and House member on removing Trump, the <Link href="/polls/approval">Trump approval average</Link>, the <Link href="/polls/generic-ballot">generic ballot</Link> and the <Link href="/forecast/2028">2028 forecast</Link>.</p>
    </div>
  );
}
