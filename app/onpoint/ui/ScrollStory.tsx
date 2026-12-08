"use client";
// The scroll story, v4: a home page told in six scenes, built only from the scroll layer and the v3 renders.
// Lives at /design-system/scroll (noindex). Each scene is its own block so the real pages can lock them one at a time.
import { Icon } from "./Icons";
import { ChromeWave, Sphere, Torus } from "./Renders";
import { CardStack, DaysTo, GiantType, MiniCounty, MiniPlanet, Papers, Ridges, RiseFan, SandwichHero, ScrollFilm } from "./Scroll";
import UsMap from "./UsMap";

export default function ScrollStory() {
  return (
    <div className="op-root op-story">
      <SandwichHero word="2028" lede="Polls, forecasts and results for every race in America. Every number leaned." />

      <GiantType left="On" right="Point" art={<MiniPlanet st="TX" size={520} />} corners={{
        tl: <><b>Election Day</b><span>11.07.2028</span></>,
        tr: <><b>2028 desk</b><span><DaysTo date="2028-11-07" fallback="Nov 7 2028" /></span></>,
        bl: <p className="op-giant__tag">Every race.<br />Every county.<br />Nonpartisan.</p>,
        br: <a className="op-ringbtn" href="/on-point-polling/services">Get a quote</a>,
      }} />

      <ScrollFilm />

      <section className="op-section op-wrap" data-op-chapter="What we do">
        <div className="op-stack" style={{ gap: 12, marginBottom: 28 }}>
          <p className="op-kicker">What we do</p>
          <h2 className="op-display">Four ways to work with <em>On Point</em>.</h2>
        </div>
        <CardStack cards={[
          { title: "Custom polling", text: "Voter file samples, leaned results and full crosstabs, back in 48 to 72 hours.", href: "/on-point-polling/services",
            art: <Papers items={[
              { kicker: "Final national poll · Oct 28 2026", lines: [["Democrats", "55.0", "var(--op-d2)"], ["Republicans", "41.9", "var(--op-r2)"]] },
              { kicker: "Generic ballot, leaned", lines: [["Final poll", "D+13.1"], ["Result", "D+14.0"]] },
              { kicker: "Accuracy", lines: [["Rank", "2nd of 28"], ["Miss", "0.9 pts"]] },
            ]} /> },
          { title: "Forecasts", text: "Every race, county by county, on 20,000 simulations.", href: "/2028", art: <MiniCounty st="OH" /> },
          { title: "Election night desk", text: "The count, the calls and the map on one screen.", href: "/2026", art: <div className="op-stackcard__wave"><ChromeWave tone="gold" /><span className="op-pill op-pill--live">Live</span></div> },
          { title: "The Weighting Room", text: "Workshops and a members community on how polls are really built.", href: "/on-point-polling", art: <div className="op-row" style={{ justifyContent: "center", gap: 28 }}><Sphere size={170} tone="brand" /><Torus size={150} thick={24} /></div> },
        ]} />
      </section>

      <RiseFan kicker="On every screen" title={<><span className="op-chrome">The desk</span> <span className="op-goldtext">in your pocket</span></>}
        text="Every map, average and race page is built to work on your phone."
        screens={[
          { label: "Senate 2026", title: "Texas", art: <MiniCounty st="TX" /> },
          { label: "2028 forecast", title: "Road to 270", art: <div className="op-minimap"><UsMap source="model" labels={false} /></div> },
          { label: "Senate 2026", title: "Michigan", art: <MiniCounty st="MI" /> },
        ]} />

      <Ridges>
        <p className="op-kicker op-kicker--spaced">Nonpartisan · Leaned · Every miss published</p>
        <h2 className="op-mega op-ridges__h"><span className="op-chrome">Call it</span> <span className="op-goldtext">right.</span></h2>
        <div className="op-ctas" style={{ justifyContent: "center" }}>
          <a className="op-pillbtn" href="/on-point-polling/services">Get a quote<Icon name="arrow" /></a>
          <a className="op-pillbtn op-pillbtn--line" href="/accuracy">See every miss</a>
        </div>
      </Ridges>
    </div>
  );
}
