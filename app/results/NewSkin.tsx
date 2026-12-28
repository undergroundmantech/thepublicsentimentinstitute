"use client";
// The header and footer of the new On Point Politics site, for the results pages that still run in this app.
// The rest of the site is static pages, so every link here is a plain link.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const NAV: [string, string][] = [["/2028", "2028"], ["/2027", "2027"], ["/averages", "Averages"], ["/approval", "Approval"], ["/impeachment", "Impeachment"], ["/play", "Play"], ["/results/2026", "Results"], ["/record", "Record"], ["/articles", "Articles"]];
const SITE: [string, string][] = [["/2028", "2028 model"], ["/senate", "2028 Senate"], ["/democratic-primary", "Democratic primary"], ["/republican-primary", "Republican primary"], ["/2027", "2027 governors"], ["/averages", "Polling averages"], ["/approval", "Trump approval by state"], ["/impeachment", "Impeachment tracker"], ["/play", "Play election night"], ["/record", "Accuracy record"], ["/articles", "Articles"], ["/search", "Search"], ["/polling", "Hire us"], ["/jobs", "Jobs"]];
const RES: [string, string][] = [["/results/2026", "2026 election results"], ["/results/monitor", "The globe, full screen"], ["/results/2026/calls", "Calls desk"], ["/results", "Every election night"]];
const FOLLOW: [string, string][] = [["https://onpointpolitics.substack.com", "Substack"], ["https://www.youtube.com/@onpointpoliticsofficial", "YouTube"], ["https://x.com/onpointpolitics", "X"], ["https://discord.gg/EKP4HaSH3", "Discord"]];
const LEGAL: [string, string][] = [["/about", "About us"], ["/methods", "How it works"], ["/contact", "Contact"], ["/texts", "Text messages"], ["/privacy", "Privacy"], ["/terms", "Terms"]];

export function NpHeader() {
  const [open, setOpen] = useState(false); const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="np-top">
      <a className="np-logo" href="/" aria-label="On Point Politics home"><img src="/img/lockup-white.svg" alt="On Point Politics" width={176} height={48} /></a>
      <button type="button" className="np-menu" aria-expanded={open} aria-controls="np-nav" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="np-nav" className={open ? "open" : undefined} aria-label="Main">
        {NAV.map(([h, l]) => <a key={h} href={h} aria-current={h === "/results/2026" ? "page" : undefined}>{l}</a>)}
        <a className="np-sic" href="/search" aria-label="Search"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg><span>Search</span></a>
        <a className="np-hire" href="/polling">Hire us</a>
      </nav>
    </header>
  );
}

const Col = ({ h, links, ext }: { h: string; links: [string, string][]; ext?: boolean }) => (
  <div><h3>{h}</h3>{links.map(([u, l]) => <a key={u} href={u} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>{l}</a>)}</div>
);

export function NpFooter() {
  return (
    <footer className="np-foot">
      <div className="np-wrap">
        <div className="np-big">
          <img src="/img/pointy-sit.webp" alt="Pointy, the On Point mascot, waving" width={749} height={680} loading="lazy" />
          <div><h2>Need numbers of your own?</h2><p>On Point Polling fields text to web surveys from the L2 voter file and reports in 48 to 72 hours. We work for both parties and keep client work confidential.</p><p><a className="np-btn" href="/polling">See polling services</a></p></div>
        </div>
        <div className="np-cols"><Col h="This site" links={SITE} /><Col h="Results" links={RES} /><Col h="Follow" links={FOLLOW} ext /></div>
        <nav className="np-legal" aria-label="Company and legal">{LEGAL.map(([u, l]) => <a key={u} href={u}>{l}</a>)}</nav>
        <p className="np-fine">© 2026 On Point Politics LLC. On Point is independent and nonpartisan. Models are estimates and will be wrong sometimes. Contact: <a href="mailto:pollster@onpointpolitics.us">pollster@onpointpolitics.us</a></p>
      </div>
    </footer>
  );
}
