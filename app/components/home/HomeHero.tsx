// The home page first screen, December 2026: the Higgsfield planet turning under the 3D Pointy, who walks the
// horizon from first paint. Video sets the stage, code tells the truth: every number here is live forecast data
// drawn in HTML over the footage. The film is a plain muted loop in the markup, so it starts with the page, with or
// without the opening film; reduced motion gets the same planet as a still and Pointy standing on it.
import Link from "@/app/components/Link";
import { Marquee } from "@/app/components/magicui/marquee";
import { StatRow } from "@/app/components/cr/CrHero";
import { Icon } from "@/app/onpoint/ui/Icons";
import { PointyWalk } from "./Mascot";
import "./homehero.css";

export type HeroOdd = { label: string; sub: string; p: number; href: string };
export type HeroRace = { st: string; name: string; m: number; href: string };

const fm = (m: number) => (Math.abs(m) < 0.05 ? "Even" : `${m < 0 ? "D" : "R"} +${Math.abs(m).toFixed(1)}`);
const FILM = `<video class="hh-film" autoplay muted loop playsinline preload="auto" poster="/media/world/hero.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture><source src="/media/world/hero.mp4" media="(min-width: 768px)" type="video/mp4"><source src="/media/world/hero-720.mp4" type="video/mp4"></video>`;

export default function HomeHero({ chip, odds, races }: { chip: { text: string; href: string }; odds: HeroOdd[]; races: HeroRace[] }) {
  return (
    <section className="hh" aria-label="On Point Politics: the forecast, the polls and the results">
      <div className="hh-stage" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hh-still" src="/media/world/hero.jpg" alt="" width={1920} height={1080} fetchPriority="high" />
        <div className="hh-filmwrap" dangerouslySetInnerHTML={{ __html: FILM }} />
      </div>
      <div className="hh-vig" aria-hidden="true" />

      <div className="hh-walker" aria-hidden="true">
        <span className="hh-shadow" />
        <PointyWalk size="var(--hh-pty)" className="hh-pty" />
      </div>

      <div className="hh-copy">
        <Link href={chip.href} className="op-kicker hh-kick">{chip.text}</Link>
        <h1 className="op-ph__h">On the ground in <span className="op-goldtext">every county.</span></h1>
        <p>Pointy walks the map so you do not have to. One model, 3,143 counties, every poll weighed the same way, from the 2027 governors to the 2028 White House.</p>
        <div className="hh-cta">
          <Link href="/2028" className="op-pillbtn">Open the 2028 forecast<Icon name="arrow" /></Link>
          <Link href="/polls" className="op-pillbtn op-pillbtn--line">Polling averages</Link>
        </div>
      </div>

      <div className="hh-odds">
        <StatRow stats={odds.slice(0, 4).map((o) => { const d = o.p >= 0.5, v = d ? o.p : 1 - o.p; return { k: o.label, v: v > 0.99 ? ">99" : v < 0.01 ? "<1" : Math.round(v * 100), suffix: "%", tone: (d ? "d" : "r") as "d" | "r", sub: `${d ? "Democrat" : "Republican"} favored · ${o.sub}`, href: o.href }; })} />
      </div>

      <div className="hh-tape">
        <span className="hh-tape-k">Closest right now</span>
        <Marquee pauseOnHover repeat={3} className="hh-marq">
          {races.map((r) => (
            <Link key={r.st + r.name} href={r.href} className="hh-tick"><span className="st">{r.st}</span>{r.name}<b className={r.m < 0 ? "d" : "r"}>{fm(r.m)}</b></Link>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
