import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { ORG_ID, SITE, seo } from "@/app/lib/seo";
import InceptionBadge from "./badge";
import "./nvi.css";

// Nov 30 2026: On Point Polling's membership in the NVIDIA Inception program. Copy follows NVIDIA's own usage rules: the full
// program name, member and never partner, the badge as NVIDIA's original file on a light panel, smaller than the On Point
// logo, and NVIDIA's legal line at the foot. Nothing about how the models are built is disclosed.
const TITLE = "On Point Polling Joins the NVIDIA Inception Program";
const DESC = "On Point Polling is a member of the NVIDIA Inception program, NVIDIA's program for startups. Here is what On Point builds: the 2028 presidential forecast, voter modeling across every county, Campaign 2028 and Political AI.";
const PATH = "/nvidia-inception";

export const metadata = seo({
  title: TITLE, description: DESC, path: PATH, type: "article", published: "2026-11-30", modified: "2026-11-30",
  keywords: ["NVIDIA Inception", "NVIDIA Inception program", "NVIDIA Inception member", "On Point Polling", "On Point Politics", "AI election forecast",
    "voter modeling", "2028 election forecast", "political AI", "polling startup"],
});

const LEGAL = "© 2025 NVIDIA and the NVIDIA logo are trademarks and/or registered trademarks of NVIDIA Corporation in the U.S. and other countries.";

export default function NvidiaInception() {
  const url = `${SITE.url}${PATH}`;
  return (
    <div className="opp nvi">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "NewsArticle", "@id": `${url}#article`, headline: TITLE, description: DESC, url, datePublished: "2026-11-30T09:00:00-05:00",
          dateModified: "2026-11-30T09:00:00-05:00", author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID }, about: ["NVIDIA Inception program", "Election forecasting", "Public opinion polling"] },
        { "@type": "Organization", "@id": ORG_ID, name: SITE.name,
          memberOf: { "@type": "ProgramMembership", programName: "NVIDIA Inception program", hostingOrganization: { "@type": "Organization", name: "NVIDIA", url: "https://www.nvidia.com" } } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "On Point Polling", item: `${SITE.url}/on-point-polling` },
          { "@type": "ListItem", position: 3, name: "NVIDIA Inception Program", item: url }] },
      ] }} />
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span className="sep">/</span><Link href="/on-point-polling">On Point Polling</Link><span className="sep">/</span><span>NVIDIA Inception Program</span></nav>

      <header className="nvi-hero">
        <div>
          <span className="eye g">Announcement · November 30, 2026</span>
          <h1>On Point Polling joins the <em>NVIDIA Inception Program</em></h1>
          <p className="lede">On Point Polling is excited to announce its membership in the NVIDIA Inception program, NVIDIA&apos;s program for startups. On Point is an independent, nonpartisan polling and election modeling firm, and its work runs on data at the scale of every voter and every county in the country.</p>
          <div className="nvi-cta">
            <Link className="btn g" href="/2028">See the 2028 forecast</Link>
            <Link className="btn" href="/contact#brief">Work with On Point</Link>
          </div>
        </div>
        <InceptionBadge height={64} />
      </header>

      <section className="sec nvi-grid" aria-label="What On Point builds">
        <article className="nvi-card">
          <span className="k">Forecasting</span>
          <h2>The 2028 presidential forecast</h2>
          <p>Every matchup on the board, the primaries, the electoral map and the Senate, state by state and county by county, rerun as new polling comes in.</p>
          <Link href="/2028">Open the forecast</Link>
        </article>
        <article className="nvi-card">
          <span className="k">Voter modeling</span>
          <h2>Every voter, every county</h2>
          <p>Each county is built from real respondents and the full range of what they told us, so each candidate pairing gets its own electorate instead of a uniform swing.</p>
          <Link href="/forecast/methodology">How the forecast works</Link>
        </article>
        <article className="nvi-card">
          <span className="k">Free game</span>
          <h2>Campaign 2028</h2>
          <p>Run for president on the forecast&apos;s own numbers: win the primaries, choose a running mate and fight county by county to 270.</p>
          <Link href="/play">Play Campaign 2028</Link>
        </article>
        <article className="nvi-card">
          <span className="k">In development</span>
          <h2>Political AI</h2>
          <p>An answer layer over On Point&apos;s national respondent database and election data, so campaigns and newsrooms can ask the electorate a question in plain words. It is in development and not yet released.</p>
          <Link href="/contact#brief">Ask about early access</Link>
        </article>
      </section>

      <section className="sec nvi-record">
        <div>
          <span className="eye g">The record behind it</span>
          <h2>Our final 2026 national poll was D+13.1 against a D+14.0 result.</h2>
          <p>That was second closest of 28 final national polls, and the On Point forecast called 476 of 506 federal and governor races. Every pollster says they were accurate. We would rather show you, misses included.</p>
        </div>
        <Link className="btn white" href="/accuracy">Read the full report card</Link>
      </section>

      <section className="sec nvi-faq">
        <h2>Questions</h2>
        <details><summary>What is the NVIDIA Inception program?</summary><p>NVIDIA Inception is NVIDIA&apos;s program for startups. On Point Polling is a member of NVIDIA Inception.</p></details>
        <details><summary>Is On Point Polling partnered with NVIDIA?</summary><p>No. On Point Polling is a member of the NVIDIA Inception program. Membership is not an endorsement or an investment, and On Point remains independent and nonpartisan.</p></details>
        <details><summary>Does this change how On Point polls?</summary><p>No. On Point Polling&apos;s fieldwork, questionnaires and weighting stay exactly as they were, and every number is still published with its record at the accuracy page.</p></details>
      </section>

      <p className="nvi-legal">{LEGAL}</p>
    </div>
  );
}
