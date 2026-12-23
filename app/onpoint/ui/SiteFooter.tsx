// The v2 footer: the pitch with the 2026 record beside it, then the menu as link columns, then the fine print.
// Every record number here comes from the On Point 2026 accuracy record.
import Link from "@/app/components/Link";
import { MENU, VSENT_URL } from "@/app/components/navMenu";
import { Lockup } from "./Brand";

const PROOF: [string, string, string][] = [
  ["/accuracy", "476 of 506", "federal and governor races called by the 2026 forecast"],
  ["/accuracy", "2nd of 28", "closest final national poll of 2026, D+13.1 against a D+14.0 result"],
  ["/accuracy", "315 of 315", "races rated safe went as called"],
  ["/on-point-polling/services", "48 to 72", "hours from the close of field to toplines"],
];
const COMPANY: [string, string][] = [["/about", "About"], ["/on-point-polling/services", "Services and pricing"], ["/accuracy", "2026 accuracy report"], ["/contact", "Contact"], ["/workshops", "Workshops"], ["/alerts", "Free alerts"]];
const SOCIAL: [string, string][] = [["X", "https://x.com/onpointpolitics"], ["YouTube", "https://www.youtube.com/@onpointpoliticsofficial"], ["Discord", "https://discord.gg/EKP4HaSH3"], ["Newsletter", "https://onpointpolitics.substack.com"]];

export default function SiteFooter() {
  const cols = MENU.filter((g) => !g.more && !g.direct).map((g) => ({ h: g.label, links: [[g.href, `All of ${g.label}`], ...g.cols.flatMap((c) => c.links.map((l) => [l.href, l.label]))].slice(0, 7) }));
  // VSENT AI is On Point Polling's own product, so it closes that column
  cols.find((c) => c.h === "On Point Polling")?.links.push([VSENT_URL, "VSENT AI: ask what voters think"]);
  const year = new Date().getFullYear();
  return (
    <footer className="op-foot">
      <div className="op-wrap">
        <section className="op-foot__pitch" aria-labelledby="op-foot-h">
          <div className="op-stack">
            <p className="op-eye op-eye--gold op-eye--sq">On Point Polling · Nonpartisan</p>
            <h2 id="op-foot-h" className="op-h2">Need to be right? <span className="op-grad">Get a quote today.</span></h2>
            <p className="op-lede">The desk behind these forecasts polls for campaigns, committees, causes and companies. Send the decision you are facing and a written proposal comes back the same business day.</p>
            <div className="op-row">
              <Link className="op-btn op-btn--gold op-btn--lg" href="/on-point-polling/services">See services</Link>
              <a className="op-btn op-btn--lg" href="mailto:pollster@onpointpolitics.us?subject=Polling%20proposal%20request">pollster@onpointpolitics.us</a>
            </div>
          </div>
          <div className="op-foot__proof">
            {PROOF.map(([h, b, s]) => <Link key={b} href={h}><b>{b}</b><span>{s}</span></Link>)}
          </div>
        </section>
        <div className="op-foot__cols">
          <div className="op-foot__brand">
            <Link href="/" aria-label="On Point Politics home" className="op-lock"><Lockup /></Link>
            <p>Polls, forecasts and results for every race in America. Every number leaned, every miss published.</p>
            <div className="op-foot__social">{SOCIAL.map(([l, h]) => <a key={l} className="op-btn op-btn--sm" href={h} target="_blank" rel="noopener noreferrer">{l}</a>)}</div>
          </div>
          {cols.map((c) => (
            <div key={c.h}><h4>{c.h}</h4><ul>{c.links.map(([h, l]) => <li key={h + l}><Link href={h}>{l}</Link></li>)}</ul></div>
          ))}
          <div><h4>Company</h4><ul>{COMPANY.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></div>
        </div>
        <div className="op-foot__fine">
          <span>© {year} On Point Politics LLC · onpointpolitics.us</span>
          <span><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/llms.txt">For language models</Link></span>
        </div>
      </div>
    </footer>
  );
}
