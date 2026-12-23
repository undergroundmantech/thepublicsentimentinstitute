import Link from "@/app/components/Link";
import WorldStage from "@/app/components/world/WorldStage";
import { Lockup } from "./opp/Logo";
import { MENU } from "./navMenu";
import { Pointy } from "@/app/components/home/Mascot";
import Count from "@/app/components/opp/Count";

// Dec 8 2026: the broadcast footer. A closing pitch with the record behind it, an outlined marquee of what the desk
// does, then the same link groups as the masthead (navMenu.ts). The groups keep the details.fgrp markup so phones
// still fold them into one screen (phone.css). Every hire link lands on the services page or the email.
const dedupe = (a: (readonly [string, string])[]) => a.filter((x, i, arr) => arr.findIndex((y) => y[0] === x[0]) === i);
const COLS = MENU.filter((g) => !g.direct).flatMap((g) => g.more
  ? g.cols.map((c) => ({ h: c.h, links: dedupe([[c.href ?? g.href, `All of ${c.h}`] as const, ...c.links.map((l) => [l.href, l.label] as const)]) }))
  : [{ h: g.label, links: dedupe([[g.href, `All of ${g.label}`] as const, ...g.cols.flatMap((c) => c.links.map((l) => [l.href, l.label] as const))]) }]);

const MARQ = ["Nonpartisan", "Voter file samples", "Leaned results", "48 to 72 hours", "476 of 506 races", "Same day quotes", "Crosstabs on every poll", "Built in Miami"];
const SOCIAL: [string, string][] = [
  ["X", "https://x.com/onpointpolitics"],
  ["YouTube", "https://www.youtube.com/@onpointpoliticsofficial?sub_confirmation=1"],
  ["Discord", "https://discord.gg/EKP4HaSH3"],
  ["Newsletter", "https://onpointpolitics.substack.com"],
];

const CO: [string, string][] = [["/about", "About us"], ["/on-point-polling/services", "Services and pricing"], ["/contact", "Contact"], ["/accuracy", "2026 accuracy report"], ["/analysis", "Analysis"], ["/workshops", "Workshops"], ["/community", "Community"], ["/alerts", "Free alerts"], ["/search", "Search"], ["/llms.txt", "For language models"]];

export default function Footer() {
  return (
    <footer className="opp dkf">
      <div className="dkf-strip" aria-hidden="true" />
      <div className="wrap">
        <section className="dkf-cta" aria-labelledby="dkf-h">
          <WorldStage world="signal" />
          <Pointy className="cam-foot" pose="sit" prop="flag" size={96} look={-1} />
          <div>
            <p className="eye">On Point Polling · Nonpartisan</p>
            <h2 id="dkf-h">Need to be right?<br /><b>Get a quote today.</b></h2>
            <p>The desk behind these forecasts polls for campaigns, committees, causes and companies. Send the decision you are facing and a written proposal comes back the same business day.</p>
            <div className="dkf-row">
              <Link className="dkf-btn gold" href="/on-point-polling/services" data-ev="Footer hire" data-ev-d='{"to":"services"}'>See services and pricing</Link>
              <a className="dkf-btn" href="mailto:pollster@onpointpolitics.us?subject=Polling%20proposal%20request" data-ev="Footer hire" data-ev-d='{"to":"email"}'>pollster@onpointpolitics.us</a>
            </div>
          </div>
          <div className="dkf-proof">
            <Link href="/accuracy"><b><Count value={476} /> of 506</b><span>2026 federal and governor races called right</span></Link>
            <Link href="/accuracy"><b>D +<Count value={13.1} decimals={1} /></b><span>final national poll. The result was D +14.0</span></Link>
            <Link href="/majority-tracker"><b><Count value={39} /> and 38</b><span>Schumer projected 12 days out, and his final vote</span></Link>
            <Link href="/on-point-polling/services"><b>48 to <Count value={72} /></b><span>hours to field a poll on the voter file</span></Link>
          </div>
        </section>
      </div>

      <div className="dkf-marq" aria-hidden="true">
        <ul>{[...MARQ, ...MARQ].map((m, i) => <li key={i}>{m}</li>)}</ul>
      </div>

      <div className="foot">
        <div className="wrap">
          <div className="cols">
            <div className="dkf-brand">
              <div style={{ display: "grid", gap: 10 }}>
                <span className="fbrand"><Lockup height={40} /></span>
                <p>Nonpartisan polling, forecasts and election results from On Point Polling in Miami. Leaned results on every number, crosstabs on every poll.</p>
                <ul className="dkf-co">{CO.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
              </div>
              <nav className="dkf-social" aria-label="On Point elsewhere">
                {SOCIAL.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noopener" {...(l === "YouTube" ? { "data-ev": "YouTube subscribe", "data-ev-d": '{"from":"footer"}' } : {})}>{l}</a>)}
              </nav>
            </div>
            {COLS.map((c) => (
              // a collapsible group: always open on a wide screen, folded on a phone by LiteMotion so the footer is one screen
              <details key={c.h} className="fgrp" open>
                <summary><h4>{c.h}</h4></summary>
                <ul>{c.links.map(([href, label]) => <li key={href + label}><Link href={href}>{label}</Link></li>)}</ul>
              </details>
            ))}
          </div>
          <div className="bottom">
            <span><Link href="/backroom" className="foot-quiet" aria-label="Copyright">©</Link> 2026 On Point Politics and On Point Polling</span>
            <span className="dkf-live"><i aria-hidden="true" />Desk live from Miami</span>
            <span><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/on-point-polling/sms">SMS opt in</Link></span>
          </div>
        </div>
      </div>
    </footer>
  );
}
