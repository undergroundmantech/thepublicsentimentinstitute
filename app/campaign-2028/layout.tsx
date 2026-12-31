// The game's own frame. The site's older header and footer are hidden on these pages (see c28.css) and the bar here
// matches the menu on the rest of On Point Politics.
import "./c28.css";

const LINKS: [string, string][] = [["2028 forecast", "/2028"], ["2027 races", "/2027"], ["Poll averages", "/averages"], ["Trump approval", "/approval"], ["Our record", "/record"], ["Pollster ratings", "/pollsters"]];

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="c28">
      <nav className="c28-bar" aria-label="On Point Politics">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a className="c28-home" href="/" aria-label="On Point Politics home"><img src="/img/lockup-white.svg" alt="On Point Politics" width={176} height={48} /></a>
        <span className="c28-links">
          {LINKS.map(([t, h]) => <a key={h} href={h}>{t}</a>)}
          <a className="cur" href="/campaign-2028" aria-current="page">Play the game</a>
          <a className="hire" href="/polling">Hire us</a>
        </span>
      </nav>
      {children}
      <footer className="c28-foot">
        <span>Campaign 2028 is a free game from On Point Politics, built on the On Point 2028 model. Polling by <a href="/polling">On Point Polling</a>.</span>
        <span><a href="/">Home</a><a href="/2028">2028 forecast</a><a href="/methods">How it works</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a></span>
      </footer>
    </div>
  );
}
