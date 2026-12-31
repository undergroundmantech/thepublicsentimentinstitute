// The game's own frame. The site's older header and footer are hidden on these pages (see c28.css) and a slim bar
// leads back to the rest of On Point Politics.
import "./c28.css";

const LINKS: [string, string][] = [["2028 forecast", "/2028"], ["Polling averages", "/averages"], ["Trump approval", "/approval"], ["Hire a pollster", "/polling"]];

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="c28">
      <nav className="c28-bar" aria-label="On Point Politics">
        <a className="c28-home" href="/">On Point Politics</a>
        <span className="c28-links">{LINKS.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</span>
      </nav>
      {children}
      <footer className="c28-foot">
        <span>Campaign 2028 is a free game from On Point Politics, built on the On Point 2028 model.</span>
        <span><a href="/">Home</a><a href="/methods">Methods</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a></span>
      </footer>
    </div>
  );
}
