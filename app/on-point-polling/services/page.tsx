import type { Metadata } from "next";
import { Barlow_Semi_Condensed, Big_Shoulders, JetBrains_Mono } from "next/font/google";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { SITE, seo } from "@/app/lib/seo";
import { CONTACT, ENGAGE, GROUPS, SERVICES, quoteHref, svcHref } from "../home/services";
import { AUDIENCES, audHref } from "../home/audiences";
import { US_STATE_PATHS } from "@/app/_polling/lib/usStatePaths";
import FieldConsole from "./FieldConsole";
import Scoreboard from "./Scoreboard";
import "./svc.css";
import WorldStage from "@/app/components/world/WorldStage";

// Dec 8 2026: the services page rebuilt in the On Point broadcast look, with the whole sale process on the page:
// what to send, the same day quote, fielding and delivery. One funnel: every button lands on /contact#brief or
// on pollster@onpointpolitics.us. Data still comes from home/services.ts, so the hub and service pages stay in step.
const disp = Big_Shoulders({ weight: ["700", "900"], subsets: ["latin"], variable: "--sv-d", display: "swap" });
const text = Barlow_Semi_Condensed({ weight: ["500", "600", "700"], subsets: ["latin"], variable: "--sv-t", display: "swap" });
const mono = JetBrains_Mono({ weight: ["500", "700"], subsets: ["latin"], variable: "--sv-m", display: "swap" });

export const metadata: Metadata = seo({
  title: "Polling services: campaign polls, message testing, tracking and voter modeling",
  description: `Every On Point Polling service in one place: ${SERVICES.slice(0, 8).map((s) => s.name.toLowerCase()).join(", ")} and more, for candidates, party committees, PACs, ballot measures, advocacy groups, media and companies. Fielded on the voter file in 48 to 72 hours, with a written quote the same day.`,
  path: "/on-point-polling/services",
  keywords: ["polling services", "political polling services", "campaign polling", "hire a pollster", "poll for my campaign", "message testing", "tracking poll", "candidate viability poll", "ballot measure poll", "post election poll", "voter modeling", "white label polling", "nonpartisan pollster", "how much does a poll cost"],
});

const FAQ = [
  { q: "How much does a poll cost?", a: "Polls are quoted per project on geography, sample size, questionnaire length and cadence. A short district poll costs far less than a long statewide benchmark, and programs cost less per wave than separate polls. Send the scope and you will have a written quote the same day." },
  { q: "How fast can you deliver?", a: "Most polls field in 48 to 72 hours from an approved questionnaire. Message tests, viability studies and autopsies usually take about a week from the first call to the memo." },
  { q: "Do you work with both parties?", a: "Yes. On Point Polling is nonpartisan and works with Democrats, Republicans, independents and nonpartisan clients with the same method. Client work is confidential and never shared with another client." },
  { q: "What size of race can you poll?", a: "Anything from a national poll to a city council ward. Samples come from the voter file for the exact jurisdiction, so small districts can be polled when online panels cannot reach them." },
  { q: "How do you collect responses?", a: "Text to web invitations to registered voters drawn from the L2 voter file, with online panel to fill groups that are hard to reach. Every complete is matched back to its voter record." },
  { q: "What do you deliver?", a: "Leaned likely voter and registered voter toplines, full crosstabs, a written memo and the weighted data, with a walkthrough call. Modeling work adds scores, dashboards or a private County Desk." },
];

const STEPS: { n: string; b: string; p: string; i: string }[] = [
  { n: "01", b: "Tell us the decision", p: "Send the race or topic, the geography, your timeline and a budget or a sample size. Two sentences is enough to start.", i: "5 minutes" },
  { n: "02", b: "Same day proposal", p: "A written scope with the price, the method, the timeline and exactly what arrives. No calls required before you see a number.", i: "Same business day" },
  { n: "03", b: "Fielding", p: "Questionnaire approved, then into the field: text to web on the L2 voter file, matched back to each voter record.", i: "48 to 72 hours" },
  { n: "04", b: "Delivery and briefing", p: "Leaned toplines, full crosstabs, the weighted data and a written memo, walked through live with your team.", i: "With a walkthrough call" },
];

// electoral votes as a stand in for where completes come from in the console illustration
const EV: Record<string, number> = { AL: 9, AK: 3, AZ: 11, AR: 6, CA: 54, CO: 10, CT: 7, DE: 3, DC: 3, FL: 30, GA: 16, HI: 4, ID: 4, IL: 19, IN: 11, IA: 6, KS: 6, KY: 8, LA: 8, ME: 4, MD: 10, MA: 11, MI: 15, MN: 10, MS: 6, MO: 10, MT: 4, NE: 5, NV: 6, NH: 4, NJ: 14, NM: 5, NY: 28, NC: 16, ND: 3, OH: 17, OK: 7, OR: 8, PA: 19, RI: 4, SC: 9, SD: 3, TN: 11, TX: 40, UT: 6, VT: 3, VA: 13, WA: 12, WV: 4, WI: 10, WY: 3 };
const PTS = Object.entries(US_STATE_PATHS).filter(([k]) => EV[k]).map(([k, v]) => [k, Math.round(v.c[0] * 10) / 10, Math.round(v.c[1] * 10) / 10, Math.max(1, EV[k] - 2)] as [string, number, number, number]);

export default function Services() {
  const url = `${SITE.url}/on-point-polling/services`;
  return (
    <div className={`opp svx ${disp.variable} ${text.variable} ${mono.variable}`}>
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span className="sep">/</span><Link href="/on-point-polling">On Point Polling</Link><span className="sep">/</span><span>Services</span></nav>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "OfferCatalog", "@id": `${url}#catalog`, name: "On Point Polling services", url, itemListElement: GROUPS.map((g) => ({ "@type": "OfferCatalog", name: g.name, description: g.blurb,
          itemListElement: SERVICES.filter((s) => s.group === g.id).map((s) => ({ "@type": "Offer", url: `${SITE.url}${svcHref(s)}`, itemOffered: { "@type": "Service", "@id": `${SITE.url}${svcHref(s)}#service`, name: s.name, description: s.short, provider: { "@id": `${SITE.url}/on-point-polling#service` } } })) })) },
        { "@type": "FAQPage", mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE.url }, { "@type": "ListItem", position: 2, name: "On Point Polling", item: `${SITE.url}/on-point-polling` }, { "@type": "ListItem", position: 3, name: "Services", item: url }] },
      ] }} />

      <header className="svx-hero split">
        <WorldStage world="desk" className="svx-world ws-keep" eager />
        <div>
        <p className="svx-eye">On Point Polling · Services and pricing</p>
        <h1 className="svx-kin"><span><i>Research for people</i></span><span><i>who need to <b>be right</b></i></span></h1>
        <p className="svx-lede"><b>{SERVICES.length} services in five practice areas</b>, from a single district poll to a full cycle program. Nonpartisan, fielded on the voter file, quoted in writing the same day you ask.</p>
        <div className="svx-row">
          <Link className="svx-btn gold" href={quoteHref()}>Request a proposal</Link>
          <a className="svx-btn" href={`mailto:${CONTACT}?subject=${encodeURIComponent("Polling proposal request")}`}>Email the pollster</a>
          <span className="mono">{CONTACT}</span>
        </div>
        <nav className="svx-jump" aria-label="Practice areas">{GROUPS.map((g) => <a key={g.id} href={`#${g.id}`}>{g.name}</a>)}<a href="#engage">Ways to buy</a><a href="#process">How it works</a><a href="/story">The film</a></nav>
        </div>
        <FieldConsole pts={PTS}>
          <svg viewBox="0 0 760 440"><g className="fc-states">{Object.entries(US_STATE_PATHS).map(([k, v]) => <path key={k} d={v.d} data-st={k} />)}</g></svg>
        </FieldConsole>
      </header>

      <Scoreboard />

      <section id="process" className="svx-flow svx-rv" aria-labelledby="flow-h">
        <p className="svx-eye">The sale, start to finish</p>
        <h2 id="flow-h">From question to quote to crosstabs</h2>
        <div className="svx-flow-rail">
          <span className="pkt" aria-hidden="true" />
          {STEPS.map((s) => (
            <div key={s.n} className="svx-step"><u>{s.n}</u><b>{s.b}</b><p>{s.p}</p><i>{s.i}</i></div>
          ))}
        </div>
        <div className="svx-row"><Link className="svx-btn gold" href={quoteHref()}>Start step one</Link><span className="mono">No retainers required · every engagement quoted in writing first</span></div>
      </section>

      <div className="svx-marquee" aria-hidden="true">
        <ul>
          {[...SERVICES, ...SERVICES].map((s, i) => <li key={`${s.slug}-${i}`}><a href={`#${s.slug}`} tabIndex={-1}>{s.name}</a></li>)}
        </ul>
      </div>

      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className="svx-sec svx-rv" aria-labelledby={`h-${g.id}`}>
          <div className="svx-sec-h"><p className="svx-eye">Practice area</p><h2 id={`h-${g.id}`}>{g.name}</h2><p className="blurb">{g.blurb}</p></div>
          <div className="svx-cards">
            {SERVICES.filter((s) => s.group === g.id).map((s) => (
              <article key={s.slug} className="svx-card" id={s.slug}>
                <em>{s.kicker}</em>
                <h3><Link href={svcHref(s)}>{s.name}</Link></h3>
                <span>{s.short}</span>
                <p className="for"><b>Built for</b>{s.forWho}</p>
                <ul>{s.deliver.slice(0, 3).map((w) => <li key={w}>{w}</li>)}</ul>
                <div className="links"><Link href={svcHref(s)}>Full scope</Link><Link className="g2" href={quoteHref({ service: s.slug })}>Get a quote</Link></div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section id="engage" className="svx-sec svx-rv" aria-labelledby="eng-h">
        <div className="svx-sec-h"><p className="svx-eye">Engagement</p><h2 id="eng-h">Four ways to buy</h2><p className="blurb">Every engagement is quoted in writing before work starts. Programs cost less per wave than separate studies.</p></div>
        <div className="svx-engage svx-stag">{ENGAGE.map((e) => (
          <div key={e.name}><h3>{e.name}</h3><p>{e.s}</p><ul>{e.inc.map((i) => <li key={i}>{i}</li>)}</ul><p className="fit">Fits: {e.fit}</p></div>
        ))}</div>
      </section>

      <section className="svx-sec svx-rv" aria-labelledby="aud-h">
        <div className="svx-sec-h"><p className="svx-eye">Clients</p><h2 id="aud-h">Research by kind of client</h2></div>
        <ul className="svx-auds">{AUDIENCES.map((a) => <li key={a.slug}><Link href={audHref(a)}><span className="k">{a.label}</span><h3>{a.title}</h3><span className="more">See the research</span></Link></li>)}</ul>
      </section>

      <section className="svx-sec svx-rv" aria-labelledby="faq-h">
        <div className="svx-sec-h"><p className="svx-eye">Questions</p><h2 id="faq-h">Buying research from On Point Polling</h2></div>
        <div className="svx-faq">{FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>

      <section className="svx-cta-end svx-rv" aria-labelledby="end-h">
        <p className="svx-eye">Start today</p>
        <h2 id="end-h">Tell us the decision.<br />We will <b>design the research.</b></h2>
        <p className="svx-lede">Send the race or topic, the geography, your timeline and a budget or sample size. You will have a written proposal and quote the same business day.</p>
        <div className="svx-row"><Link className="svx-btn gold" href={quoteHref()}>Request a proposal</Link><Link className="svx-btn" href="/on-point-polling/methodology">Read the methodology</Link></div>
        <span className="mono">Or email <a href={`mailto:${CONTACT}`}>{CONTACT}</a> · nonpartisan · client work is confidential</span>
      </section>

      <Link href={quoteHref()} className="svx-float" aria-label="Request a same day quote"><i aria-hidden="true" />Same day quote</Link>
    </div>
  );
}
