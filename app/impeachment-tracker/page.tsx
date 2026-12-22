import type { Metadata } from "next";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, datasetLd, graph, isoDay, pageLd, seo } from "@/app/lib/seo";
import { CAND, HOUSE, NEED, NEWS, PARTY, SENATORS, SWING, SWORN_IN, TIER, UPDATED, tally } from "./data";
import Chamber from "./Chamber";
import Roster from "./Roster";
import House from "./House";
import { HOUSE_ROWS, H_NEED } from "./house";
import Toon from "@/app/majority-tracker/Toon";
import "@/app/majority-tracker/tracker.css";
import "./impeach.css";
import AdUnit from "@/app/components/AdUnit";
import StayConnected from "@/app/components/StayConnected";
import HireBand from "@/app/components/HireBand";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import CrRail from "@/app/components/cr/CrRail";

// Dec 7 2026: the Impeachment Tracker. Rebuilt every hour so the countdown stays current between updates.
export const revalidate = 3600;

const day = (d: string, y = true) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", ...(y ? { year: "numeric" } : {}) });
const T = tally();
const HY = HOUSE_ROWS.filter((r) => r[4] === "Y").length;
// conviction takes two thirds of the senators who vote: the fewest abstentions that would let our convict count remove him
const SIT = Math.max(0, 100 - Math.floor((3 * T.C) / 2));
const DESC = `Would Congress impeach and remove Trump? Our projection of every vote: the House impeaches ${HY} to ${435 - HY}, and the Senate falls ${T.short} short of removal at ${T.C} to ${T.A}. All 435 House members and 100 senators, with their records, statements and our confidence.`;

export const metadata: Metadata = seo({
  title: "Trump impeachment tracker: how every senator and House member would vote",
  description: DESC,
  path: "/impeachment-tracker",
  type: "article",
  modified: isoDay(UPDATED),
  ownImage: true,
  keywords: ["Trump impeachment tracker", "Trump impeachment whip count", "House impeachment vote count", "how would my representative vote on impeachment", "Senate impeachment trial projection", "John Thune impeachment", "senators who could convict Trump", "impeachment abstain two thirds present", "Trump impeachment 2027", "Senate conviction vote", "would the Senate convict Trump", "third Trump impeachment", "Republican senators impeachment", "67 votes to convict", "Impeachment Tracker", "Murkowski impeachment", "Trump removal from office"],
});

const FAQ: [string, string][] = [
  ["Do senators who abstain or vote present count?", `No. The Constitution requires two thirds of the members present, so a senator who sits out or votes present lowers the bar. With all 100 voting it takes ${NEED}. On our count of ${T.C} to convict, removal would succeed if ${SIT} senators who would otherwise acquit sat it out instead. In the House, impeachment needs a majority of those voting, and present votes do not count toward the total.`],
  ["How accurate is On Point Politics?", "Our final 2026 national poll was D+13.1 against a D+14.0 result, second closest of 28. Our forecast called 476 of 506 races and projected 56 Democratic Senate seats, which is what Democrats won. On the Senate Democratic leader race we projected Chuck Schumer at 39 votes 12 days out, and he won with 38."],
  ["Has Trump been impeached a third time?", "No. The Republican House tabled four forced votes on articles of impeachment, in June 2025, December 2025, September 2026 and December 2026. Democrats take the House on January 3, 2027, and their leaders have not decided whether to bring articles."],
  ["How many votes does it take to convict and remove Trump?", `Two thirds of the senators present, which is ${NEED} if all 100 vote. The Democratic caucus holds ${T.dems} seats in January, so conviction needs at least ${T.rNeed} Republicans.`],
  ["Would the Senate convict Trump?", `Not on today's count. We project ${T.C} votes to convict and ${T.A} to acquit, ${T.short} short of ${NEED}. Even if every low confidence call broke toward removal, the count would reach ${T.bestC}.`],
  ["Which Republican senators might vote to convict?", `We project ${T.rC}: Lisa Murkowski, who voted to convict in 2021, and eight more we rate low confidence. John Thune, Jerry Moran, Shelley Moore Capito, Mike Rounds, Todd Young, John Boozman and John Hoeven all criticized Trump in 2021 but acquitted only because he had already left office, a reason that would not apply to a sitting president. John Curtis has called the Trump family's dealings corruption. None has said how they would vote.`],
  ["Would the House impeach Trump?", `On our count, yes: ${HY} members to impeach, ${435 - HY} against, with ${H_NEED} needed. ${HOUSE_ROWS.filter((r) => r[5] === "stated").length} Democrats already voted to keep impeachment alive on a forced vote in 2025 or 2026.`],
  ["Which senators have called for Trump's removal?", `${SENATORS.filter((x) => x.tier === "stated" && x.pick === "C").map((x) => x.name).join(", ")} have said Trump should be impeached or removed. Every other call on this page is our estimate.`],
];

const Gavel = ({ side }: { side: "C" | "A" }) => (
  <svg viewBox="0 0 100 100" className="mt-ffc it-glyph" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill={side === "C" ? "#22b07d" : "#f08a24"} />
    <g stroke="#1b1328" strokeWidth="3" strokeLinejoin="round">
      <rect x="26" y="26" width="36" height="16" rx="4" fill="#f6efe6" transform="rotate(-35 44 34)" />
      <rect x="46" y="38" width="7" height="34" rx="3" fill="#8a5a36" transform="rotate(-35 50 55)" />
      <rect x="24" y="74" width="44" height="9" rx="3" fill="#6e4b35" />
    </g>
  </svg>
);

export default function ImpeachmentTrackerPage() {
  const days = Math.max(0, Math.ceil((new Date(SWORN_IN + "T17:00:00Z").getTime() - Date.now()) / 864e5));
  const swing = SWING.map((n) => SENATORS.find((s) => s.name === n)!).filter(Boolean);
  return (
    <div className="opp mt it">
      <JsonLd data={graph(
        crumbsLd([["Home", "/"], ["Polls", "/polls"], ["Impeachment Tracker", "/impeachment-tracker"]]),
        pageLd({ name: "Impeachment Tracker: how every senator and House member would vote on Trump", description: DESC, path: "/impeachment-tracker", modified: isoDay(UPDATED), about: "Impeachment of Donald Trump" }),
        datasetLd({ name: "On Point Politics Impeachment Tracker", description: `Projected vote of all 435 House members and 100 senators on impeaching and removing President Trump, with recorded votes, statements and confidence for each. House ${HY} to ${435 - HY}; Senate ${T.C} to ${T.A}.`, path: "/impeachment-tracker", modified: UPDATED, keywords: ["impeachment", "Senate", "House of Representatives", "whip count", "Donald Trump"], measured: ["Projected impeachment vote by member", "Projected conviction vote by senator", "Confidence tier", "Recorded votes on forced impeachment resolutions"] }),
      )} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <CrHero world="capitol" pose="gavel" crumbs={[["Home", "/"], ["Trackers", "/trackers"], ["Impeachment Tracker"]]}
        eyebrow={days > 0 ? `Projected impeachment · ${days} ${days === 1 ? "day" : "days"} until the new Congress` : `Projected impeachment · new Congress sworn in ${day(SWORN_IN, false)}`}
        title={<>Impeachment <Hi>Tracker</Hi></>}
        lede="Would a Democratic House impeach President Trump a third time, and would the Senate remove him? Every one of the 435 House members and 100 senators who sit in January, and how we project each would vote."
        meta={<><span>Updated <b>{day(UPDATED, false)}</b></span><span>New Congress <b>{day(SWORN_IN, false)}</b></span><span><b>535</b> members, one call each</span></>}
        stats={[
          { k: "House to impeach", v: HY, sub: `${H_NEED} needed · ${435 - HY} against`, tone: "vio" },
          { k: "Senate to convict", v: T.C, sub: `${NEED} needed · ${T.firmC} on record`, tone: "vio" },
          { k: "Senate to acquit", v: T.A, sub: `${T.firmA} on record`, tone: "gold" },
          { k: "Short of removal", v: T.short, sub: "votes on our count", tone: "ink" },
        ]}
        actions={[{ href: "#it-ch-h", label: "See the Senate, seat by seat", primary: true }, { href: "/impeachment-tracker/cabinet", label: "The Cabinet Tracker" }, { href: "/majority-tracker", label: "Majority Tracker" }]} />
      <CrRail items={[["#it-ch-h", "Senate"], ["#it-house-h", "Process"], ["#it-hs-h", "House"], ["#it-news-h", "Latest"], ["#it-fence-h", "Swing votes"], ["#it-all", "Every senator"], ["#it-faq-h", "Explained"]]} />

      <section className="mt-show mt-duel" aria-label="The projected Senate vote">
        <div className="mt-show-bg" aria-hidden="true" />
        <div className="mt-ring">
          {(["C", "A"] as const).map((k) => (
            <div key={k} className={`mt-fighter p-${k === "C" ? "S" : "V"}${k === "A" && T.C < NEED ? " lead" : ""}${k === "C" && T.C >= NEED ? " lead" : ""}`}>
              <div className="mt-bubble">{k === "C" ? "Remove him from office" : "Keep him in office"}</div>
              <Gavel side={k} />
              <div className="mt-fname"><b>{CAND[k].name}</b><span>{k === "C" ? `${T.rC} Republican${T.rC === 1 ? "" : "s"} in our count` : `${T.dA} Democrat${T.dA === 1 ? "" : "s"} in our count`}</span></div>
              <div className="mt-fnum"><b>{k === "C" ? T.C : T.A}</b><span>projected · {k === "C" ? T.firmC : T.firmA} on record</span></div>
            </div>
          ))}
          <div className="mt-vs" aria-hidden="true"><span>VS</span><em>{NEED} to convict</em></div>
        </div>
      </section>

      <aside className="mt-note" role="note">
        <b>No articles have passed. This is our projection.</b>
        <p>The Republican House has tabled every forced impeachment vote. Democrats take the House on {day(SWORN_IN)} and have not decided whether to bring articles. For senators who have not said how they would vote, every call here is On Point Politics&apos; best estimate from their record, their statements and their state, not a stated position. Updated {day(UPDATED)}.</p>
      </aside>

      <section className="it-rec" aria-labelledby="it-rec-h">
        <div className="mt-sec-h"><p className="eye">Why trust this count</p><h2 id="it-rec-h">We have done this before, and it held</h2></div>
        <div className="it-rec-grid">
          <Link href="/majority-tracker" className="it-rc">
            <span className="k">The Majority Tracker · Dec 1 2026</span>
            <b>Schumer: we projected 39. He got 38.</b>
            <p>We placed every one of the 56 Democrats on a secret ballot 12 days out and called Schumer&apos;s win over Van Hollen, 38 to 12. Our Van Hollen count ran 5 high at 17, and 6 of the 56 senators were not in the reported totals.</p>
          </Link>
          <Link href="/accuracy" className="it-rc">
            <span className="k">The 2026 midterms</span>
            <b>Our final national poll: D+13.1. The result: D+14.0.</b>
            <p>Second closest of 28 final national polls. Our forecast called 476 of 506 federal and governor races, and every one of the 315 races we rated safe went as called.</p>
          </Link>
          <Link href="/accuracy" className="it-rc">
            <span className="k">The Senate we are counting</span>
            <b>We projected 56 Democratic seats. Democrats won 56.</b>
            <p>No other major forecast went above 53. Our House projection of 247 Democratic seats was the closest of the major forecasts. Every miss is on the report card too.</p>
          </Link>
        </div>
      </section>

      <Chamber rows={SENATORS} />

      <dl className="mt-strip">
        <div><dt>Needed to convict</dt><dd>{NEED}</dd><span>two thirds of 100 senators</span></div>
        <div><dt>Projected</dt><dd><b className="mt-c-S">{T.C}</b> · <b className="mt-c-V">{T.A}</b></dd><span>convict and acquit</span></div>
        <div><dt>Short of removal</dt><dd className="it-gap">{T.short}</dd><span>votes on our count</span></div>
        <div><dt>Republicans needed</dt><dd>{T.rNeed}</dd><span>with every Democrat. Our count has {T.rC}</span></div>
        <div><dt>Best case for removal</dt><dd><b className="mt-c-S">{T.bestC}</b></dd><span>if every low confidence call flips</span></div>
        <div><dt>Or if they sit out</dt><dd className="it-gap">{SIT}</dd><span>acquit votes abstaining would let {T.C} remove him</span></div>
      </dl>

      <section className="it-house" aria-labelledby="it-house-h">
        <div className="mt-sec-h"><p className="eye">The process</p><h2 id="it-house-h">Where impeachment stands</h2></div>
        <ol className="it-steps">
          <li className="done"><b>Articles introduced</b><span>Al Green, John Larson and Steve Cohen have all filed articles</span></li>
          <li className="no"><b>House vote</b><span>Tabled three times by the Republican House</span></li>
          <li className="next"><b>Democratic House</b><span>Takes over {day(SWORN_IN, false)}. Jeffries has ruled nothing in or out</span></li>
          <li><b>House and Senate</b><span>{H_NEED} to impeach, our count {HY}. {NEED} to convict, our count {T.C}</span></li>
        </ol>
        <ol className="it-tl">{HOUSE.map(([d, what, src, href], i) => (
          <li key={i}><time dateTime={d}>{day(d)}</time><p>{what}</p><a href={href} target="_blank" rel="noopener noreferrer">{src}</a></li>
        ))}</ol>
      </section>

      <House />

      <section className="mt-news" aria-labelledby="it-news-h">
        <div className="mt-sec-h"><p className="eye">The latest</p><h2 id="it-news-h">What changed</h2></div>
        <ol>{NEWS.map(([d, what, src, href], i) => (
          <li key={i}><time dateTime={d}>{day(d, false)}</time><p>{what}</p><a href={href} {...(href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{src}</a></li>
        ))}</ol>
      </section>

      <AdUnit />

      <section className="mt-fence" aria-labelledby="it-fence-h">
        <div className="mt-sec-h"><p className="eye">The swing senators</p><h2 id="it-fence-h">The {swing.length} votes that decide it</h2></div>
        <ul>
          {swing.map((s) => (
            <li key={s.name} className={`p-${s.pick === "C" ? "S" : "V"}`}>
              <Toon name={s.name} side={s.pick} size={96} className="mt-fence-face" uid="f" />
              <div>
                <b>{s.name}</b><span>{PARTY[s.party]} · {s.st} · leaning {CAND[s.pick].name.toLowerCase()} · {TIER[s.tier].short.toLowerCase()}{TIER[s.tier].estimate ? " confidence" : ""}</span>
                <p>{s.note}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-fence-n">{(() => { const top = T.C + swing.filter((s) => s.pick === "A").length, low = T.C - swing.filter((s) => s.pick === "C").length; return `If every swing senator here voted to convict, the count would reach ${top}${top >= NEED ? `, ${top === NEED ? "exactly" : "just"} enough to remove him` : `, still ${NEED - top} short`}. If they all broke the other way, it would fall to ${low}.`; })()}</p>
      </section>

      <StayConnected from="impeachment-tracker" title="Know the moment the count moves" note="An email when a senator takes a side, a new On Point video breaks it down, or a new poll drops. Free, and you can leave any time." pick={["majority", "videos"]} />

      <Roster rows={SENATORS} />

      <AdUnit />
      <section className="mt-faq" aria-labelledby="it-faq-h">
        <div className="mt-sec-h"><p className="eye">Impeachment in brief</p><h2 id="it-faq-h">Trump impeachment, explained</h2></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <HireBand title="Put the desk behind this tracker on your race" stats={[["476 of 506", "2026 races called"], ["1 vote", "off on the Schumer count"], ["D +13.1", "final national poll, result D +14.0"], ["48 to 72 hrs", "to field a custom poll"]]} />

      <p className="mt-foot">No articles of impeachment have passed the House in Trump&apos;s second term, so no senator has cast a vote. Stated positions come from senators&apos; public statements. Every other call is On Point Politics&apos; estimate from each senator&apos;s record, including the 2021 trial, their statements and their state, and is labeled with our confidence. Seats are the Senate that sits in January 2027, including the senators elect and the two appointees who will fill the seats of governors elect Amy Klobuchar and Marsha Blackburn. The portraits are cartoons drawn for this page. See also the <Link href="/impeachment-tracker/cabinet">Cabinet Tracker</Link>, the <Link href="/majority-tracker">Majority Tracker</Link>, the <Link href="/polls/approval">Trump approval average</Link> and the <Link href="/forecast/2028">2028 forecast</Link>.</p>
    </div>
  );
}
