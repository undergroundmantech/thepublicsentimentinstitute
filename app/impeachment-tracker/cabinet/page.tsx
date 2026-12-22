import type { Metadata } from "next";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, datasetLd, graph, isoDay, pageLd, seo } from "@/app/lib/seo";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import CrRail from "@/app/components/cr/CrRail";
import { NEED, tally } from "../data";
import { CAB_UPDATED, GONE, HEG, HEG_SWING, OFFICIALS, STATUS } from "./cab";
import Chamber from "../Chamber";
import Roster from "../Roster";
import HireBand from "@/app/components/HireBand";
import StayConnected from "@/app/components/StayConnected";
import AdUnit from "@/app/components/AdUnit";
import "@/app/majority-tracker/tracker.css";
import "../impeach.css";

// Dec 8 2026: the Cabinet Tracker, answering the most asked follow up to the Impeachment Tracker.
export const revalidate = 3600;

const day = (d: string, y = true) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", ...(y ? { year: "numeric" } : {}) });
const T = tally(HEG);
const brief = (s: string) => { const t = s.split(". ").slice(0, 2).join(". "); return t.endsWith(".") ? t : t + "."; };
const ACTIVE = OFFICIALS.filter((o) => o.status !== "none");
const DESC = `Would Congress remove Pete Hegseth, RFK Jr., Linda McMahon or any other Trump cabinet official? Every impeachment effort against every sitting official, and our seat by seat Senate projection on Hegseth: ${T.C} to convict, ${T.short} short of ${NEED}. The House already voted once.`;

export const metadata: Metadata = seo({
  title: "Cabinet impeachment tracker: Hegseth, RFK Jr., McMahon and every Trump official",
  description: DESC,
  path: "/impeachment-tracker/cabinet",
  type: "article",
  modified: isoDay(CAB_UPDATED),
  keywords: ["Hegseth impeachment", "Pete Hegseth impeachment vote", "would the Senate convict Hegseth", "Hegseth impeachment whip count", "cabinet impeachment tracker", "RFK Jr impeachment", "Linda McMahon impeachment", "Russell Vought impeachment", "Todd Blanche impeachment", "Massie articles of impeachment Hegseth", "Hegseth removed from office", "secretary of defense impeached", "cabinet members impeached", "Trump cabinet removal"],
});

const FAQ: [string, string][] = [
  ["Is Pete Hegseth being impeached?", `Not yet. The Republican House voted 211 to 204 on November 10, 2026 to send Thomas Massie's eight articles to the Judiciary Committee, which shelves them for this Congress. Democrats take the House on January 3, 2027, Hakeem Jeffries is a hard yes, and we project the new House impeaches him.`],
  [`Would the Senate convict Hegseth?`, `Our seat by seat count reaches ${T.C} of the ${NEED} needed, ${T.short} short, the closest any removal count has come in this administration. ${T.rC} Republicans sit in our convict column, and if every low confidence acquit call flipped, the count would reach ${T.bestC}.`],
  ["Which cabinet officials have articles of impeachment against them?", "Four sitting officials have faced filed articles or floor action: Pete Hegseth, three sets of articles and a House vote; Linda McMahon, Suzanne Bonamici's resolution with 22 members signed on; Russell Vought, Sydney Kamlager-Dove's two articles over impoundment; and Robert F. Kennedy Jr., Haley Stevens's resolution. Hank Johnson and Deborah Ross are pushing to impeach Attorney General Todd Blanche but have not filed. Yassamin Ansari says Commerce Secretary Howard Lutnick should be impeached and Andy Kim has called on him to resign, with no articles filed."],
  ["Has a cabinet member ever been removed by impeachment?", "No. Only three have ever been impeached: War Secretary William Belknap in 1876, who was acquitted after resigning, DHS Secretary Alejandro Mayorkas in 2024, whose articles the Senate dismissed, and no one else. Conviction of a cabinet officer takes the same two thirds of the Senate a president's does."],
  ["Why is Hegseth easier to convict than Trump?", "Removing a secretary spares the presidency. Seven of the Republicans in our convict column acquitted Trump in 2021 only because he had already left office, and a vote against a secretary does not overturn an election. Jurors can also read the eight articles against the War Powers Resolution's text, a drier case than incitement."],
  ["What about officials who already left?", "Kristi Noem drew an impeachment resolution with 187 cosigners before Trump fired her in March 2026, and Pam Bondi drew two resolutions before she was fired in April 2026 over the Epstein files. Firing mooted both efforts, which is one reason articles rarely reach a vote: the president can always remove an official first."],
];

export default function CabinetTrackerPage() {
  return (
    <div className="opp mt it">
      <JsonLd data={graph(
        crumbsLd([["Home", "/"], ["Impeachment Tracker", "/impeachment-tracker"], ["Cabinet", "/impeachment-tracker/cabinet"]]),
        pageLd({ name: "Cabinet impeachment tracker: every effort against every sitting Trump official", description: DESC, path: "/impeachment-tracker/cabinet", modified: isoDay(CAB_UPDATED), about: "Impeachment of United States cabinet officials" }),
        datasetLd({ name: "On Point Politics Cabinet Impeachment Tracker", description: `Every impeachment resolution and removal call against sitting Trump cabinet officials, and a projected Senate conviction vote on Pete Hegseth by senator: ${T.C} to convict, ${T.A} to acquit.`, path: "/impeachment-tracker/cabinet", modified: CAB_UPDATED, keywords: ["impeachment", "cabinet", "Pete Hegseth", "Senate", "whip count"], measured: ["Impeachment resolutions by official", "Projected conviction vote by senator", "Confidence tier"] }),
      )} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <CrHero world="capitol" pose="magnifier" crumbs={[["Home", "/"], ["Trackers", "/trackers"], ["Impeachment Tracker", "/impeachment-tracker"], ["Cabinet"]]}
        eyebrow={`The Cabinet Tracker · updated ${day(CAB_UPDATED, false)}`}
        title={<>Would Congress remove <Hi>the cabinet?</Hi></>}
        lede="Readers asked whether we track impeachment beyond Trump. We do now: every resolution and removal call against every sitting cabinet official, and a full seat by seat Senate projection on the one the House has already voted on, Pete Hegseth."
        stats={[
          { k: "Hegseth: to convict", v: T.C, sub: `${NEED} needed`, tone: "vio" },
          { k: "Hegseth: to acquit", v: T.A, sub: `${T.short} short of removal`, tone: "gold" },
          { k: "House vote on Hegseth", v: "211 to 204", sub: "sent the articles to committee", tone: "ink" },
          { k: "Officials with efforts", v: ACTIVE.length, sub: `of ${OFFICIALS.length} tracked`, tone: "ink" },
        ]}
        actions={[{ href: "#hegseth", label: "The Hegseth count", primary: true }, { href: "#it-cab-h", label: "Every official" }, { href: "/impeachment-tracker", label: "The Trump tracker" }]} />
      <CrRail items={[["#it-heg-h", "Hegseth"], ["#it-cab-h", "Every official"], ["#it-gone-h", "Already out"], ["#it-crec-h", "Our record"], ["#it-cfaq-h", "Explained"]]} />

      <aside className="mt-note" role="note">
        <b>No sitting cabinet official has been impeached. This is our projection.</b>
        <p>Resolution counts and cosigners come from the House record. For senators who have not said how they would vote on removing Hegseth, every call is On Point Politics&apos; estimate from their record, their statements and their state, labeled with our confidence. Updated {day(CAB_UPDATED)}.</p>
      </aside>

      <section className="it-house" id="hegseth" aria-labelledby="it-heg-h">
        <div className="mt-sec-h"><p className="eye">The headline case</p><h2 id="it-heg-h">Pete Hegseth: the House has already voted once</h2></div>
        <p className="it-lede">Thomas Massie, a Republican, wrote the eight articles: three War Powers Resolution violations over the Iran war, the civilian toll, the strikes that killed at least 243 people on boats, retaliation against Senator Mark Kelly, the Maduro operation and Yemen. On November 10 the Republican House buried them in committee, 211 to 204. In January the House is Democratic, Hakeem Jeffries is a hard yes, and voters back impeachment over the Iran war 51 to 34. Here is how we project the trial the Senate would then hold.</p>
        <ol className="it-tl">{OFFICIALS[0].timeline!.map(([d, what, src, href], i) => (
          <li key={i}><time dateTime={d}>{day(d)}</time><p>{what}</p><a href={href} target="_blank" rel="noopener noreferrer">{src}</a></li>
        ))}</ol>
      </section>

      <Chamber rows={HEG} who="Hegseth" swingNames={HEG_SWING} />

      <dl className="mt-strip">
        <div><dt>Needed to convict</dt><dd>{NEED}</dd><span>two thirds of 100 senators</span></div>
        <div><dt>Projected</dt><dd><b className="mt-c-S">{T.C}</b> · <b className="mt-c-V">{T.A}</b></dd><span>convict and acquit</span></div>
        <div><dt>Short of removal</dt><dd className="it-gap">{T.short}</dd><span>votes on our count</span></div>
        <div><dt>Republicans to convict</dt><dd>{T.rC}</dd><span>in our count, of the {T.rNeed} needed with every Democrat</span></div>
        <div><dt>Best case for removal</dt><dd><b className="mt-c-S">{T.bestC}</b></dd><span>if every low confidence call flips</span></div>
        <div><dt>Versus Trump</dt><dd>{T.C} v {tally().C}</dd><span>our Hegseth count runs {T.C - tally().C} votes ahead of our Trump count</span></div>
      </dl>

      <AdUnit />

      <section aria-labelledby="it-cab-h" style={{ margin: "8px 0 30px" }}>
        <div className="mt-sec-h"><p className="eye">Every sitting official</p><h2 id="it-cab-h">The whole cabinet, one card each</h2></div>
        <p className="it-lede">{ACTIVE.length} sitting officials face a floor vote, filed articles or public removal calls. Each card opens a full page: what has been filed, who signed on, what happens in 2027 and our call.</p>
        <div className="it-cab">
          {OFFICIALS.map((o) => (
            <Link key={o.slug} href={`/impeachment-tracker/cabinet/${o.slug}`} className={`it-oc st-${STATUS[o.status].cls}`}>
              <div className="hd"><div><b>{o.name}</b><span className="off">{o.office}</span></div><span className={`it-st st-${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span></div>
              <p>{brief(o.blurb)}</p>
              <span className="go">The full case →</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="it-gone-h" style={{ margin: "0 0 30px" }}>
        <div className="mt-sec-h"><p className="eye">Already out</p><h2 id="it-gone-h">Fired before the House could act</h2></div>
        <ul className="it-gone" style={{ margin: 0, padding: 0 }}>
          {GONE.map((g) => (
            <li key={g.name}><span className="k">{g.out}</span><b>{g.name}</b><span className="off" style={{ color: "var(--mute)", fontSize: 12.5 }}>{g.office}</span><p>{g.note}</p></li>
          ))}
        </ul>
      </section>

      <section className="it-rec" aria-labelledby="it-crec-h">
        <div className="mt-sec-h"><p className="eye">Why trust this count</p><h2 id="it-crec-h">The same desk that called 2026</h2></div>
        <div className="it-rec-grid">
          <Link href="/majority-tracker" className="it-rc">
            <span className="k">The Majority Tracker · Dec 1 2026</span>
            <b>Schumer: we projected 39. He got 38.</b>
            <p>We placed all 56 Democrats on a secret leadership ballot 12 days out and called the winner one vote off. These are the same senators we place on Hegseth above.</p>
          </Link>
          <Link href="/accuracy" className="it-rc">
            <span className="k">The 2026 midterms</span>
            <b>476 of 506 races. D+13.1 against a D+14.0 result.</b>
            <p>Our final national poll was second closest of 28, and we projected 56 Democratic Senate seats when no other major forecast went above 53. Democrats won 56.</p>
          </Link>
          <Link href="/impeachment-tracker" className="it-rc">
            <span className="k">The companion page</span>
            <b>The Trump tracker: all 535 members placed.</b>
            <p>The presidential count this page grew out of: every House member and senator on impeaching and removing Trump, updated as they speak.</p>
          </Link>
        </div>
      </section>

      <StayConnected from="impeachment-tracker-cabinet" title="Know when a cabinet count moves" note="An email when articles are filed, a senator takes a side or the House schedules a vote. Free, and you can leave any time." pick={["majority", "videos"]} />

      <Roster rows={HEG} />

      <AdUnit />
      <section className="mt-faq" aria-labelledby="it-cfaq-h">
        <div className="mt-sec-h"><p className="eye">Cabinet impeachment in brief</p><h2 id="it-cfaq-h">Removing a cabinet official, explained</h2></div>
        {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <HireBand title="Put the desk behind this tracker on your question" stats={[["476 of 506", "2026 races called"], ["1 vote", "off on the Schumer count"], ["D +13.1", "final national poll, result D +14.0"], ["48 to 72 hrs", "to field a custom poll"]]} />

      <p className="mt-foot">No articles of impeachment against a sitting cabinet official have passed the House, so no senator has cast a vote. Stated positions come from public statements, including calls for an official&apos;s firing or resignation. Every other call is On Point Politics&apos; estimate, labeled with our confidence. The chamber is the Senate that sits in January 2027. Resolution and cosigner counts follow the House record as compiled by the trackers cited above. The portraits are cartoons drawn for this page. See also the <Link href="/impeachment-tracker">Trump Impeachment Tracker</Link>, the <Link href="/majority-tracker">Majority Tracker</Link> and the <Link href="/polls/approval">Trump approval average</Link>.</p>
    </div>
  );
}
