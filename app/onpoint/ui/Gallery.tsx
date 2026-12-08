"use client";
// The living style guide, v3: a full home page built from every piece, in the order a real page uses them.
// Lives at /design-system (noindex). The site chat builds each real page from these blocks.
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { loadCountyIndex, type RaceRes } from "../lib/data";
import { CATS, CAT_NAME, fmtMargin, fmtInt } from "../lib/ratings";
import { CtaBand, Flow, Kicker, ObjCard, ProjectCard, SlideIndex, StatBox, StatStrip, Steps } from "./Blocks";
import CountyMap, { MarginRamp, RaceResult, type Office } from "./CountyMap";
import { Bars3D, Pedestal, Timeline3D } from "./Depth";
import { Icon } from "./Icons";
import { Reveal, Words } from "./Motion";
import PollingAverage from "./PollingAverage";
import PollTable from "./PollTable";
import { ChromeWave, Planet, Ribbons, Sphere, Spark, Torus } from "./Renders";
import { UsBoard } from "./Scoreboard";
import UsMap from "./UsMap";
import { SAMPLE_APPROVAL, SAMPLE_BALLOT, SAMPLE_BALLOT_POLLS, SAMPLE_ROWS } from "./sample";

type V = CSSProperties & Record<`--${string}`, string | number>;
const OFF: Record<Office, string> = { pres: "President", sen: "Senate", gov: "Governor" };
const STATE_NAME: Record<string, string> = { TX: "The Lone Star State", OH: "The Buckeye State", MI: "The Great Lakes State", IA: "The Hawkeye State", GA: "The Peach State", NC: "The Tar Heel State" };

function race2(r: RaceRes | null) {
  if (!r) return null;
  const [a, b, t] = r.t;
  const d = r.a[1] === "D" ? a : b, rep = r.a[1] === "R" ? a : b;
  return { a: r.a[0], b: r.b[0], ap: (a / t) * 100, bp: (b / t) * 100, m: ((rep - d) / t) * 100, n: r.u.length, votes: t };
}

function Spotlight() {
  const [idx, setIdx] = useState<Record<string, Partial<Record<Office, string[]>>> | null>(null);
  const [st, setSt] = useState("TX");
  const [off, setOff] = useState<Office>("sen");
  const [yr, setYr] = useState("2026");
  const [race, setRace] = useState<RaceRes | null>(null);
  const onRace = useCallback((r: RaceRes | null) => setRace(r), []);
  useEffect(() => { loadCountyIndex().then(setIdx).catch(() => {}); }, []);
  const offices: Office[] = idx?.[st] ? (Object.keys(idx[st]) as Office[]) : ["sen"];
  const years = idx?.[st]?.[off] ?? [];
  useEffect(() => { if (idx && years.length && !years.includes(yr)) setYr(years[years.length - 1]); }, [idx, years, yr]);
  useEffect(() => { if (idx?.[st] && !idx[st][off]) setOff(Object.keys(idx[st])[0] as Office); }, [idx, st, off]);
  const x = race2(race);
  return (
    <section className="op-section op-wrap" style={{ position: "relative" }}>
      <div className="op-stack" style={{ alignItems: "center", textAlign: "center", gap: 6, marginBottom: 22 }}>
        <Kicker spaced>Discover</Kicker>
        <h2 className="op-h2">Every state, <span className="op-goldtext">up close</span></h2>
      </div>
      <div className="op-tabs" style={{ justifyContent: "center", marginBottom: 26 }}>
        {Object.keys(STATE_NAME).map((s) => <button key={s} type="button" aria-selected={st === s} onClick={() => setSt(s)}>{s}</button>)}
      </div>
      <div className="op-query" style={{ "--n": 3, marginBottom: 34 } as V}>
        <label><small>State</small><select value={st} onChange={(e) => setSt(e.target.value)}>{Object.keys(idx ?? { TX: {} }).sort().map((s) => <option key={s}>{s}</option>)}</select></label>
        <label><small>Office</small><select value={off} onChange={(e) => setOff(e.target.value as Office)}>{offices.map((o) => <option key={o} value={o}>{OFF[o]}</option>)}</select></label>
        <label><small>Year</small><select value={yr} onChange={(e) => setYr(e.target.value)}>{years.map((y) => <option key={y}>{y}</option>)}</select></label>
        <button type="button" onClick={() => document.getElementById("countydesk")?.scrollIntoView({ behavior: "smooth" })}>Open desk</button>
      </div>
      <div className="op-hero3" style={{ paddingBlock: 0 }}>
        <div className="op-stack" style={{ gap: 16 }}>
          <div className="op-row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
            <h3 className="op-h3" style={{ fontSize: 34 }}>{STATE_NAME[st] ?? st}</h3>
            <span className="op-kicker op-kicker--spaced">{OFF[off]} {yr}</span>
          </div>
          {x ? <p className="op-lede">{x.ap > x.bp ? x.a : x.b} carried {st} by {Math.abs(x.m).toFixed(1)} points across {x.n} counties and {fmtInt(x.votes)} votes. Hover the desk below for every county.</p> : null}
          {x ? (
            <StatBox items={[{ value: `${x.ap.toFixed(1)}`, label: x.a.split(" ").slice(-1)[0] }, { value: `${x.bp.toFixed(1)}`, label: x.b.split(" ").slice(-1)[0] }, { value: fmtMargin(x.m), label: "Margin" }]}
              foot={<><a className="op-btn op-btn--ghost op-btn--sm" href="#countydesk">See every county</a><span className="op-row" style={{ gap: 0 }}><span className="op-roundbtn" style={{ borderRadius: 0, border: 0, borderLeft: "1px solid var(--op-line2)" }}><Icon name="arrowL" /></span><span className="op-roundbtn" style={{ borderRadius: 0, border: 0, borderLeft: "1px solid var(--op-line2)" }}><Icon name="arrow" /></span></span></>} />
          ) : null}
        </div>
        <div className="op-hero3__art"><Planet key={`${st}${off}${yr}`} st={st} office={off} year={yr} focus={st === "TX" ? "48085" : undefined} /></div>
      </div>
      <div id="countydesk" style={{ marginTop: 40 }} className="op-board op-side">
        <aside className="op-stack" style={{ padding: "20px 18px", background: "var(--op-panel)", borderRight: "1px solid var(--op-line)" }}>
          <span className="op-eye">County results desk</span>
          <h3 className="op-h2" style={{ fontSize: "clamp(28px,2.4vw,38px)" }}>{st} {OFF[off]} {yr}</h3>
          <RaceResult race={race} />
        </aside>
        <div className="op-mapfield op-stack">
          <div className="op-row" style={{ justifyContent: "flex-end" }}><MarginRamp /></div>
          <CountyMap key={`${st}${off}${yr}`} st={st} office={off} year={yr} tilt onRace={onRace} />
        </div>
      </div>
    </section>
  );
}

function Featured({ st, office, year }: { st: string; office: Office; year: string }) {
  const [r, setR] = useState<RaceRes | null>(null);
  const onRace = useCallback((x: RaceRes | null) => setR(x), []);
  const x = race2(r);
  return (
    <ProjectCard title={`${st} ${OFF[office]} ${year}`} meta={x ? `${x.ap > x.bp ? x.a : x.b} · ${fmtMargin(x.m)} · ${x.n} counties` : "County results"}
      art={<div style={{ position: "absolute", inset: "6% 8% 30%" }}><CountyMap st={st} office={office} year={year} sweep={false} onRace={onRace} /></div>} />
  );
}

export default function Gallery() {
  return (
    <div className="op-root">
      {/* HERO: giant type left, the tilted map on a lit pedestal right, gold light trails swirling around it */}
      <section className="op-wrap op-hero3" style={{ position: "relative" }}>
        <div className="op-hero3__copy">
          <Kicker>On Point Politics · Nonpartisan</Kicker>
          <h1 className="op-mega">
            <span className="op-chrome"><Words text="Every race." /></span><br />
            <span className="op-chrome"><Words text="Every county." /></span><br />
            <span className="op-goldtext"><Words text="On Point" /></span><span className="op-dot">.</span>
          </h1>
          <p className="op-lede">Polls, forecasts and results for every race in America. Every number leaned, every miss published.</p>
          <div className="op-ctas">
            <a className="op-pillbtn" href="#board">Open the 2028 forecast<Icon name="arrow" /></a>
            <a className="op-pillbtn op-pillbtn--line" href="/design-system/scroll">See the scroll story</a>
            <a className="op-playbtn" href="https://www.youtube.com/@onpointpoliticsofficial"><i />Watch the desk</a>
          </div>
        </div>
        <div className="op-hero3__art">
          <span className="op-orbit" />
          <span className="op-orbit" style={{ inset: "8% 6%", transform: "rotate(150deg)" }} />
          <Ribbons />
          <div style={{ position: "relative", width: "min(640px,100%)", zIndex: 2 }}><Pedestal><UsMap source="model" labels={false} /></Pedestal></div>
          <div style={{ position: "absolute", right: "4%", top: "6%", zIndex: 3 }}><Sphere size={86} tone="navy" /></div>
          <Spark size={18} style={{ position: "absolute", left: "8%", top: "12%" }} />
          <Spark size={12} style={{ position: "absolute", right: "18%", bottom: "8%" }} />
        </div>
        <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)" }} className="op-hide-m"><SlideIndex at={1} of={3} /></div>
      </section>

      <section className="op-wrap"><Reveal><StatStrip items={[
        { icon: "trophy", value: "476 of 506", label: "Races called by the 2026 forecast" },
        { icon: "chart", value: "2nd of 28", label: "Closest final national poll of 2026" },
        { icon: "target", value: "315 of 315", label: "Races rated safe went as called" },
        { icon: "clock", value: "48 to 72", label: "Hours from field close to toplines" },
      ]} /></Reveal></section>

      {/* SERVICES: three cards with renders breaking out of them */}
      <section className="op-section op-wrap">
        <div className="op-sec-h">
          <div className="op-stack" style={{ gap: 14 }}>
            <Kicker>What we do</Kicker>
            <h2 className="op-display">From the first poll to the final call, <em>we do it all</em>.</h2>
          </div>
          <a className="op-pillbtn op-pillbtn--line" href="/on-point-polling/services">View all services<Icon name="arrow" /></a>
        </div>
        <div className="op-grid op-g3 op-objgrid">
          <ObjCard icon="poll" title="Custom polling" text="Voter file samples, leaned results, crosstabs on every poll." ry={8} ty={30} art={<Sphere size={150} />} />
          <ObjCard icon="map" title="Forecasts" text="Every race, county by county, on 20,000 simulations." top art={<Torus size={170} />} />
          <ObjCard icon="vote" title="Election night desk" text="The count, the calls and the map on one screen." ry={-8} ty={30} art={<ChromeWave tone="gold" />} />
        </div>
      </section>

      {/* FEATURED: real 2026 races as project cards */}
      <section className="op-section op-wrap">
        <div className="op-split op-split--lead" style={{ alignItems: "center" }}>
          <div className="op-stack" style={{ gap: 18 }}>
            <Kicker>Selected races</Kicker>
            <h2 className="op-display">Races we&apos;ve called, <em>county by county</em>.</h2>
            <div className="op-row"><button className="op-roundbtn" aria-label="Previous"><Icon name="arrowL" /></button><button className="op-roundbtn" aria-label="Next"><Icon name="arrow" /></button></div>
          </div>
          <div className="op-grid op-g3">
            <Featured st="TX" office="sen" year="2026" />
            <Featured st="OH" office="sen" year="2026" />
            <Featured st="MI" office="sen" year="2026" />
          </div>
        </div>
      </section>

      <Spotlight />

      <section className="op-section op-wrap" id="board">
        <div className="op-sec-h"><div className="op-stack" style={{ gap: 10 }}><Kicker>The forecast board</Kicker><h2 className="op-display">The map maker, <em>on every page</em>.</h2></div><a className="op-more" href="/2028">Full forecast</a></div>
        <UsBoard />
      </section>

      <section className="op-section op-wrap" id="averages">
        <div className="op-sec-h"><div className="op-stack" style={{ gap: 10 }}><Kicker>Polling averages</Kicker><h2 className="op-display">The average, <em>in three dimensions</em>.</h2></div><span className="op-pill op-pill--gold">Sample data</span></div>
        <div className="op-grid op-g2">
          <Reveal><PollingAverage eyebrow="Depth version" title="Generic ballot" series={SAMPLE_BALLOT} polls={SAMPLE_BALLOT_POLLS} events={[{ t: "2026-11-03", label: "Election" }]} depth note="Sample data for the design system. Real pages pass the live series." /></Reveal>
          <Reveal delay={120}><PollingAverage eyebrow="Flat version" title="Presidential approval" series={SAMPLE_APPROVAL} note="Approve is always green and disapprove always red." /></Reveal>
        </div>
        <div style={{ marginTop: 14 }}><PollTable rows={SAMPLE_ROWS} caption="Sample polls" /></div>
      </section>

      {/* PROCESS: a chrome ring beside the numbered steps, then the five step flow */}
      <section className="op-section op-wrap">
        <div className="op-split op-split--3" style={{ alignItems: "center" }}>
          <div style={{ display: "grid", placeItems: "center", minHeight: 240, position: "relative" }}><Ribbons seed={2} tone="chrome" /><Torus size={200} thick={34} /><Spark size={16} style={{ position: "absolute", left: "10%", top: "20%" }} /></div>
          <div className="op-stack" style={{ gap: 12 }}><Kicker>Our process</Kicker><h2 className="op-display">A simple process. A big <em>impact</em>.</h2></div>
          <Steps steps={[{ title: "Ask", text: "We build the questions with you." }, { title: "Field", text: "Real voters, checked against the rolls." }, { title: "Deliver", text: "Leaned results in 48 to 72 hours." }]} />
        </div>
        <div style={{ marginTop: 28 }}><Flow steps={[
          { title: "Discover", text: "The decision you face and the voters who decide it.", icon: "search" },
          { title: "Design", text: "A four minute questionnaire, built with you.", icon: "pen" },
          { title: "Field", text: "Texts in English and Spanish plus an online panel.", icon: "users" },
          { title: "Weight", text: "Balanced to the voter rolls, undecideds leaned.", icon: "layers" },
          { title: "Deliver", text: "Toplines, full crosstabs and a briefing.", icon: "rocket" },
        ]} /></div>
      </section>

      <section className="op-section op-wrap">
        <div className="op-grid op-g2" style={{ alignItems: "start" }}>
          <div className="op-stack"><Kicker>3D timeline</Kicker><h2 className="op-display">The life of <em>a poll</em>.</h2>
            <Timeline3D height={420} stops={[
              { when: "Day 1", title: "The questionnaire", text: "Built with the client, about four minutes." },
              { when: "Day 1", title: "The sample", text: "Voter file and an online panel." },
              { when: "Day 2", title: "In the field", text: "Most answers the first night." },
              { when: "Day 3", title: "Quality screens", text: "Fakes and speeders removed." },
              { when: "Day 4", title: "Release", text: "Toplines and full crosstabs." },
            ]} /></div>
          <div className="op-stack"><Kicker>3D bars</Kicker><h2 className="op-display">2026 races <em>called right</em>.</h2>
            <div className="op-card"><Bars3D bars={[
              { label: "Senate", v: 91.4, shown: "32 of 35", color: "var(--op-violet)" },
              { label: "Governor", v: 97.2, shown: "35 of 36", color: "var(--op-gold)" },
              { label: "House", v: 94.0, shown: "409 of 435", color: "var(--op-blue)" },
            ]} /><p className="op-note">From the On Point 2026 accuracy record. Full tables at onpointpolitics.us/accuracy.</p></div></div>
        </div>
      </section>

      <section className="op-section op-wrap">
        <div className="op-sec-h"><div className="op-stack" style={{ gap: 10 }}><Kicker>Components</Kicker><h2 className="op-display">The parts list.</h2></div></div>
        <div className="op-grid op-g3">
          <div className="op-card op-card--edge"><h3 className="op-card__t">Buttons</h3><div className="op-row"><span className="op-pillbtn">Pill gold<Icon name="arrow" /></span><span className="op-pillbtn op-pillbtn--line">Pill line</span></div>
            <div className="op-row"><button className="op-btn op-btn--gold">Gold</button><button className="op-btn op-btn--ink">Ink</button><button className="op-btn">Default</button><span className="op-roundbtn"><Icon name="arrowUR" /></span><a className="op-playbtn" href="#p"><i />Play</a></div></div>
          <div className="op-card op-card--edge"><h3 className="op-card__t">Pills and tags</h3><div className="op-row"><span className="op-pill">Default</span><span className="op-pill op-pill--gold">Gold</span><span className="op-pill op-pill--solid">Solid</span><span className="op-pill op-pill--live">Live</span><span className="op-tag">07</span></div>
            <div className="op-row"><span className="op-grade op-grade--gold">Gold</span><span className="op-grade op-grade--lean">R lean adj.</span><span className="op-grade op-grade--out">Excluded</span></div></div>
          <div className="op-card op-card--edge"><h3 className="op-card__t">Ratings</h3><div className="op-row">{CATS.map((c) => <span key={c} className="op-rate" data-r={c}>{CAT_NAME[c]}</span>)}</div></div>
          <div className="op-card op-card--edge"><h3 className="op-card__t">Renders</h3><div className="op-row" style={{ justifyContent: "space-around", minHeight: 110 }}><Sphere size={70} /><Sphere size={70} tone="chrome" /><Sphere size={70} tone="navy" /><Sphere size={70} tone="brand" /></div></div>
          <div className="op-card op-card--edge"><h3 className="op-card__t">Type</h3><p className="op-mega" style={{ fontSize: 54 }}><span className="op-chrome">Chrome</span> <span className="op-goldtext">Gold</span><span className="op-dot">.</span></p></div>
          <div className="op-card op-card--edge"><h3 className="op-card__t">Icons</h3><div className="op-row" style={{ color: "var(--op-ink)" }}>{(["map", "poll", "chart", "target", "search", "pen", "layers", "rocket", "trophy", "users", "globe", "clock", "vote", "ai"] as const).map((n) => <Icon key={n} name={n} />)}</div></div>
        </div>
      </section>

      <section className="op-section op-wrap">
        <CtaBand title="Have a race to call?" accent="Start a poll today." text="Send the decision you are facing. A written proposal comes back the same business day." href="/on-point-polling/services" cta="Get a quote" />
      </section>
      <div className="op-horizon3" aria-hidden="true" />
    </div>
  );
}
