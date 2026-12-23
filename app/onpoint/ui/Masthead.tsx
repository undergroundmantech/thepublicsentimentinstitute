"use client";
// The v2 masthead. Same menu as before (app/components/navMenu.ts), new frame: a 3px gradient strip, the lockup,
// six tabs that open a panel on hover, click or keyboard, and a phone drawer with one accordion per tab.
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/app/components/Link";
import ThemeToggle from "@/app/components/ThemeToggle";
import { MENU } from "@/app/components/navMenu";
import { Lockup } from "./Brand";
import { Ticker } from "./Ticker";

const Caret = () => <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;
const Search = () => <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M13 13l5 5" stroke="currentColor" strokeWidth="2" /></svg>;
const Burger = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="2" /></svg>;

export default function Masthead({ ticker = true }: { ticker?: boolean }) {
  const path = usePathname() || "/";
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const shut = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setOpen(null); setDrawer(false); }, [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setDrawer(false); } };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, []);
  useEffect(() => { document.documentElement.style.overflow = drawer ? "hidden" : ""; }, [drawer]);

  const enter = (k: string) => { if (shut.current) clearTimeout(shut.current); setOpen(k); };
  const leave = () => { shut.current = setTimeout(() => setOpen(null), 140); };
  const polling = path.startsWith("/on-point-polling");
  const current = (href: string) => (href !== "/" && path.startsWith(href.split("#")[0]) ? "page" : undefined);

  return (
    <>
      <header className="op-mast">
        <div className="op-wrap op-mast__in">
          <Link href={polling ? "/on-point-polling" : "/"} aria-label={polling ? "On Point Polling" : "On Point Politics home"} className="op-lock"><Lockup house={polling ? "Polling" : "Politics"} /></Link>
          <nav className="op-nav" aria-label="Main">
            {MENU.map((g) => g.direct ? (
              // a plain link to another On Point site: same tab, no panel
              <div key={g.key} className="op-nav__item"><a href={g.href} className="op-nav__tab">{g.label}</a></div>
            ) : (
              <div key={g.key} className="op-nav__item" data-open={open === g.key} onMouseEnter={() => enter(g.key)} onMouseLeave={leave}>
                {g.more ? (
                  <button type="button" className="op-nav__tab" aria-expanded={open === g.key} onClick={() => setOpen(open === g.key ? null : g.key)}>{g.label}<Caret /></button>
                ) : (
                  <Link href={g.href} className="op-nav__tab" aria-current={current(g.href)} onFocus={() => enter(g.key)}>
                    {g.label}{g.chip ? <span className="op-chip">{g.chip}</span> : null}<Caret />
                  </Link>
                )}
                <div className="op-panelmenu" role="group" aria-label={g.label}>
                  {g.feature ? (
                    <Link className="op-panelmenu__feat" href={g.feature.href}>
                      <span className="op-eye op-eye--gold">{g.feature.eyebrow}</span>
                      <b>{g.feature.title}</b>
                      <span>{g.feature.note}</span>
                      <em>{g.feature.cta}</em>
                    </Link>
                  ) : null}
                  {g.cols.slice(0, g.feature ? 2 : 3).map((c) => (
                    <div key={c.h}>
                      <h4>{c.h}</h4>
                      <ul>{c.links.map((l) => (
                        <li key={l.href + l.label}><Link href={l.href} aria-current={current(l.href)}>{l.label}{l.note ? <span>{l.note}</span> : null}</Link></li>
                      ))}</ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="op-mast__tools">
            <Link className="op-btn op-btn--ghost op-btn--icon" href="/search" aria-label="Search"><Search /></Link>
            <span className="op-hide-m"><ThemeToggle /></span>
            <Link className="op-btn op-btn--gold op-btn--sm op-hide-m" href="/on-point-polling/services">Hire On Point</Link>
            <button type="button" className="op-btn op-btn--icon op-burger" aria-label="Open the menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><Burger /></button>
          </div>
        </div>
        {ticker ? <Ticker /> : null}
      </header>

      <div className="op-drawer" data-open={drawer} role="dialog" aria-modal="true" aria-label="Site menu">
        <div className="op-drawer__top">
          <Link href="/" className="op-lock" aria-label="On Point Politics home"><Lockup house={polling ? "Polling" : "Politics"} /></Link>
          <button type="button" className="op-btn op-btn--icon" aria-label="Close the menu" onClick={() => setDrawer(false)}>✕</button>
        </div>
        <Link href="/search" className="op-btn" style={{ width: "100%", justifyContent: "flex-start" }}><Search />Search the site</Link>
        {MENU.map((g) => g.direct ? <a key={g.key} href={g.href} className="op-drawer__direct">{g.label}</a> : (
          <details key={g.key}>
            <summary>{g.label}</summary>
            {!g.more ? <Link href={g.href} style={{ color: "var(--op-gold)" }}>Open {g.label}</Link> : null}
            {g.cols.flatMap((c) => c.links).map((l) => <Link key={l.href + l.label} href={l.href}>{l.label}</Link>)}
          </details>
        ))}
        <div className="op-drawer__cta">
          <Link className="op-btn op-btn--gold op-btn--lg" href="/on-point-polling/services">Hire On Point Polling</Link>
          <Link className="op-btn op-btn--lg" href="/contact">Contact</Link>
          <ThemeToggle className="op-btn op-btn--lg" variant="inline" />
        </div>
      </div>
    </>
  );
}
