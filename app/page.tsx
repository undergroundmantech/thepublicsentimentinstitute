import type { Metadata } from "next";
import PromoHub from "./components/PromoHub";
import Link from "@/app/components/Link";
import { getHomeStats } from "@/app/_polling/lib/homeStats";
import { aggPolls } from "@/app/_polling/lib/aggregates";
import { getModel, miniRaces, isInd } from "@/app/lib/forecastData";
import { raceHref } from "@/app/lib/opp";
import type { GRace } from "@/app/components/home/HomeGlobe";
import HomeHero from "@/app/components/home/HomeHero";
import CrRail from "@/app/components/cr/CrRail";
import { StatRow } from "@/app/components/cr/CrHero";
import { STATE_POLLS } from "@/app/on-point-polling/polls/pollMapData";
import HomeWhatIf from "@/app/components/home/HomeWhatIf";
import "@/app/components/home/home2.css";
import AveragePanel, { type TableRow } from "@/app/components/home/AveragePanel";
import MiniMap from "@/app/components/home/MiniMap";
import { Icon } from "@/app/components/opp/Logo";
import { Pointy } from "@/app/components/home/Mascot";
import { seo } from "@/app/lib/seo";
import HomeDeck from "@/app/components/home/HomeDeck";
import FlyThrough from "@/app/components/world/FlyThrough";
import ResultsBand from "@/app/components/home/ResultsBand";
import HomeNext from "@/app/components/home/HomeNext";
import { featured } from "@/app/2028/data28";
import { STATE_NAME } from "@/app/2028/lib";
import { STATES as ST27, stateModel } from "@/app/2027/data27";
import StayConnected from "@/app/components/StayConnected";
import HomeInception from "@/app/nvidia-inception/HomeInception";
import VsentCard from "@/app/components/home/VsentCard";
import { articleBySlug } from "@/app/analysis/lib";
const APPROVAL_POLLS = aggPolls("trump-approval");
const GENERIC_POLLS = aggPolls("generic-ballot");

export const metadata: Metadata = seo({"title": "On Point Politics: 2028 election forecast, polls and results from On Point Polling", "description": "The 2028 presidential forecast and electoral map, every 2028 candidate, the Trump approval and generic ballot averages and the Senate leader race, from On Point Polling, whose final 2026 national poll was D +13.1 against a D +14.0 count.", "path": "/", "absoluteTitle": true});

type RawPoll = { pollster: string; startDate?: string; endDate: string; sampleSize?: number; sampleType?: string; results: Record<string, number> };

const md = (iso: string) => { const d = new Date(iso + "T00:00:00"); return `${d.getMonth() + 1}/${d.getDate()}`; };
const r1 = (n: number) => Math.round(n * 10) / 10;
const pts = (a: { t: number; net: number }[]) => a.map((p) => ({ t: p.t, v: p.net }));

function latestRows(polls: RawPoll[], ka: string, kb: string, gb: boolean): TableRow[] {
  return polls.slice().filter((p) => Number.isFinite(p.results?.[ka]) && Number.isFinite(p.results?.[kb]))
    .sort((a, b) => b.endDate.localeCompare(a.endDate)).slice(0, 4).map((p) => {
      const a = p.results[ka], b = p.results[kb], net = r1(a - b);
      return {
        pollster: p.pollster.replace(/\*+$/, ""), dates: p.startDate ? `${md(p.startDate)} to ${md(p.endDate)}` : md(p.endDate),
        sample: p.sampleSize ? `${p.sampleSize.toLocaleString()} ${p.sampleType ?? ""}`.trim() : p.sampleType ?? "",
        a: String(a), b: String(b),
        net: gb ? (net === 0 ? "Even" : net > 0 ? `D +${net}` : `R +${-net}`) : (net > 0 ? `+${net}` : `${net}`),
        cls: gb ? (net > 0 ? "d" : net < 0 ? "r" : "") : (net < 0 ? "r" : ""),
      };
    });
}

export default function Home() {
  const stats = getHomeStats();
  const model = getModel();
  const { chambers } = model;
  const races = { senate: miniRaces("senate"), governor: miniRaces("governor") };

  // county simulation picks: the four closest Senate races and the closest governor's race
  const byClose = (o: "senate" | "governor") => Object.values(races[o]).sort((a, b) => Math.abs(a.m) - Math.abs(b.m));
  const picks = [...byClose("senate").slice(0, 4), ...byClose("governor").slice(0, 1)]
    .map((r) => ({ raceId: r.id, label: `${r.st} ${r.id.startsWith("gov") ? "Governor" : "Senate"}` }));

  const toG = (r: (typeof model.races)[number]): GRace => ({ id: r.id, st: r.st, name: r.name, dem: r.dem, gop: r.gop, m: r.est.margin, p: r.est.prob, ind: isInd(r), href: raceHref(r.id),
    pl: (r.polls ?? []).slice(0, 30).map((x) => [x.age, Math.round(x.margin * 10) / 10, x.n || 600] as [number, number, number]) });
  // the globe now shows what is next: the likeliest 2028 matchup state by state, and the three 2027 governor races
  const pair = featured(1)[0];
  const last28 = (n: string) => n.split(" ").slice(-1)[0];
  const g27 = ST27.map((s) => stateModel(s.code));
  const nextRaces: Record<string, GRace[]> = {
    p28: Object.entries(pair.st).filter(([k]) => !k.includes("-") && STATE_NAME[k]).map(([st, v]) => ({ id: `p28-${st}`, st, name: STATE_NAME[st], dem: pair.d, gop: pair.r, m: v[0], p: 1 - v[1], ind: false, href: `/2028/${st.toLowerCase()}`, label: STATE_NAME[st] })),
    g27: g27.map((S) => { const t = S.pairs[0]; return { id: `g27-${S.code}`, st: S.code, name: `${S.name} governor`, dem: t?.d ?? "Democrat", gop: t?.r ?? "Republican", m: t?.margin ?? S.margin, p: t?.pR ?? S.pR, ind: false, href: `/2027/${S.slug}` }; }),
  };
  const globeRaces: Record<"senate" | "governor", GRace[]> = {
    senate: model.races.filter((r) => r.office === "senate").map(toG),
    governor: model.races.filter((r) => r.office === "governor").map(toG),
  };
  const latestOp = STATE_POLLS.filter((s) => s.status === "released").slice(-2).map((s) => s.name).join(" and ");
  const ap = stats.approval, gb = stats.generic;
  const gbD = r1(50 + gb.net / 2), gbR = r1(100 - gbD);
  void globeRaces; // the 2026 globe data, kept for the forecast cards below


  const oh = model.races.find((r) => r.id === picks[0].raceId)!;
  const govPick = model.races.find((r) => r.id === picks[4].raceId)!;


  return (
    <div className="opp">
      <HomeHero chip={{ text: `Live model · ${last28(pair.d)} v ${last28(pair.r)} is the likeliest 2028 matchup`, href: "/2028" }}
        odds={[{ label: "White House 2028", sub: `${last28(pair.d)} v ${last28(pair.r)}`, p: pair.pD, href: "/2028" }, ...g27.map((S) => ({ label: `${S.name} governor`, sub: "2027", p: 1 - S.pR, href: `/2027/${S.slug}` }))]}
        races={[...nextRaces.p28].sort((x, y) => Math.abs(x.m) - Math.abs(y.m)).slice(0, 12).map((r) => ({ st: r.st, name: r.name, m: r.m, href: r.href }))} />
      <CrRail label="Home" items={[["#start", "Start here"], ["#flight", "The flight"], ["#next", "What is next"], ["#results", "2026 results"], ["#mood", "The mood"], ["#averages", "Averages"], ["#desk", "From the desk"]]} />
      <section className="op-sec op-anchor" id="start">
        <div className="op-sec-h"><div><p className="op-kicker">Start here</p><h2 className="op-display">Six desks, <em>one model</em></h2></div><p>Everything on the site runs on the same numbers. Pick a desk.</p></div>
        <ol className="op-rows">
          <li><Link href="/2028"><small>01</small><b>The road to 270</b><span>Both primaries, any matchup, every state and county. {last28(pair.d)} against {last28(pair.r)} is the likeliest race today.</span><em style={{ color: pair.pD >= 0.5 ? "var(--op-d1)" : "var(--op-r1)" }}>{Math.round((pair.pD >= 0.5 ? pair.pD : 1 - pair.pD) * 100)}%</em></Link></li>
          <li><Link href="/polls"><small>02</small><b>The national mood</b><span>Trump approval and the generic ballot, one weighted line through every public poll, with the whole term on a timeline.</span><em style={{ color: ap.net >= 0 ? "var(--op-approve)" : "var(--op-disapprove)" }}>{ap.net > 0 ? "+" : ""}{ap.net.toFixed(1)}</em></Link></li>
          <li><Link href="/2027"><small>03</small><b>Three governors</b><span>Kentucky, Mississippi and Louisiana in 2027, modeled from the primaries to the counties.</span><em>2027</em></Link></li>
          <li><Link href="/trackers"><small>04</small><b>Every seat, counted</b><span>Impeachment, the cabinet and the Senate leader race: one call for each of 535 members.</span><em>535</em></Link></li>
          <li><Link href="/accuracy"><small>05</small><b>Within a point</b><span>The 2026 record: 476 of 506 races called, and a final national poll nine tenths of a point from the count.</span><em>476</em></Link></li>
          <li><Link href="/story"><small>06</small><b>Every number has a life</b><span>A scroll film in five scenes, from the first draft of a question to the night the count grades it.</span><em>05</em></Link></li>
        </ol>
      </section>
      <div id="flight" className="op-anchor"><FlyThrough /></div>
      <div id="next" className="op-anchor"><HomeNext /></div>
      <HomeInception />
      <div id="results" className="op-anchor"><ResultsBand /></div>
      <HomeDeck />
      <HomeWhatIf />
      <div className="wrap"><PromoHub title="Play it, watch it, join it" note="The free Campaign 2028 game, the YouTube channel, the Discord, the weekly reader poll, and the pollster behind it all for campaigns and causes." /></div>

      <section className="op-sec op-anchor" id="mood">
        <div className="op-sec-h"><div><p className="op-kicker">The mood</p><h2 className="op-display">Two numbers <em>every race moves with</em></h2></div><Link className="op-more" href="/polls">The Polling Desk</Link></div>
        <StatRow stats={[
          { k: "Trump approve", v: r1(ap.approve), d: 1, suffix: "%", tone: "good", sub: `daily average, ${ap.count} polls`, href: "/polls/approval" },
          { k: "Trump disapprove", v: r1(ap.disapprove), d: 1, suffix: "%", tone: "bad", sub: "the same average", href: "/polls/approval" },
          { k: "Net approval", v: r1(ap.net), d: 1, signed: true, tone: ap.net >= 0 ? "good" : "bad", sub: "approve minus disapprove", href: "/polls/approval/timeline" },
          { k: "Generic ballot", v: r1(Math.abs(gb.net)), d: 1, prefix: gb.net >= 0 ? "D +" : "R +", tone: gb.net >= 0 ? "d" : "r", sub: `${gbD} D · ${gbR} R two party · ${gb.count} polls`, href: "/polls/generic-ballot" },
        ]} />
      </section>

      <section className="sec op-anchor" id="averages">
        <div className="sec-h home-ph">
          <Pointy className="home-pty pa pty-side" pose="point" prop="chart" size={112} look={-1} flip say={<>Generic ballot: <span className={gb.net >= 0 ? "d" : "r"}><b>{gb.net >= 0 ? "D" : "R"} +{Math.abs(gb.net).toFixed(1)}</b></span> across {gb.count} polls.</>} />
          <div><div className="eye g">Polling averages</div><h2>Trends that see past the noise</h2>
            <p>One line per race: a robust local trend fit through every public poll, weighted by recency with a 16 day half life, sample, voter screen and pollster grade. Hover any day to read it.</p></div>
          <Link className="btn more" href="/polls">All averages</Link>
        </div>
        <div className="grid2">
          <AveragePanel title="Trump job approval" href="/polls/approval" pill={`net ${ap.net.toFixed(1)}`} pillCls="r" color="#ff3b5c" fmt="net"
            series={pts(ap.daily)} polls={(APPROVAL_POLLS as RawPoll[]).filter((p) => Number.isFinite(p.results?.Approve)).map((p) => ({ t: new Date(p.endDate + "T00:00:00").getTime(), v: p.results.Approve - p.results.Disapprove }))}
            cols={["App", "Dis", "Net"]}
            avgRow={{ pollster: "On Point average", dates: "", sample: "", a: ap.approve.toFixed(1), b: ap.disapprove.toFixed(1), net: ap.net.toFixed(1), cls: "r" }}
            rows={latestRows(APPROVAL_POLLS as RawPoll[], "Approve", "Disapprove", false)} />
          <AveragePanel title="Generic congressional ballot" href="/polls/generic-ballot" pill={`${gb.net >= 0 ? "D" : "R"} +${Math.abs(gb.net).toFixed(1)}`} pillCls={gb.net >= 0 ? "d" : "r"} color="#3d7bff" fmt="gb"
            series={pts(gb.daily)} polls={gb.polls.map((p) => ({ t: p.t, v: p.net }))}
            cols={["Dem", "GOP", "Margin"]}
            avgRow={{ pollster: "On Point average", dates: "", sample: "", a: (gb.daily.at(-1)?.a ?? 0).toFixed(1), b: (gb.daily.at(-1)?.b ?? 0).toFixed(1), net: `${gb.net >= 0 ? "D" : "R"} +${Math.abs(gb.net).toFixed(1)}`, cls: gb.net >= 0 ? "d" : "r" }}
            rows={latestRows(GENERIC_POLLS as RawPoll[], "Democrats", "Republicans", true)} />
        </div>
      </section>

      <VsentCard />

      <section className="sec op-anchor" id="desk">
        <div className="sec-h home-ph"><Pointy className="home-pty op pty-side" pose="idle" prop="clipboard" size={104} look={-1} flip cap say={<>Fresh from the field: <b>{latestOp}</b>.</>} /><div><div className="eye g">From On Point Polling</div><h2>Latest releases and analysis</h2></div><Link className="btn more" href="/on-point-polling/polls">All releases</Link></div>
        <div className="grid4">
          <Link href="/on-point-polling/polls/texas-2026" className="card story">
            <div className="thumb"><svg viewBox="0 0 320 180" aria-hidden="true"><rect className="thb-bg" width="320" height="180" /><g className="thb-tx" fontFamily="var(--font-m)" fontSize="11"><text x="20" y="44">SENATE</text><text x="20" y="104">GOVERNOR</text></g><rect x="20" y="54" width="280" height="14" rx="7" className="thb-tr" /><rect x="20" y="54" width="137" height="14" rx="7" fill="#3d7bff" /><rect x="180" y="54" width="120" height="14" rx="7" fill="#ff3b5c" /><rect x="20" y="114" width="280" height="14" rx="7" className="thb-tr" /><rect x="20" y="114" width="127" height="14" rx="7" fill="#3d7bff" /><rect x="166" y="114" width="134" height="14" rx="7" fill="#ff3b5c" /></svg><span className="lab">On Point Polling · Texas</span></div>
            <div className="card-b"><h3>Texas poll: Talarico +5.8 over Paxton as Abbott holds on, +2.5</h3><p>661 Texas voters, October 17 to 18, with crossover, age, regions and how Texans plan to vote.</p><div className="meta">Oct 18 · Poll release</div></div>
          </Link>
          <Link href="/analysis/2028-first-look" className="card story">
            <div className="thumb"><svg viewBox="0 0 320 180" aria-hidden="true"><rect className="thb-bg" width="320" height="180" /><MiniMap raceId={oh.id} /></svg><span className="lab">Analysis · 2028</span></div>
            <div className="card-b"><h3>{articleBySlug("2028-first-look").title}</h3><p>{articleBySlug("2028-first-look").dek}</p><div className="meta">{md(articleBySlug("2028-first-look").published)} · Analysis</div></div>
          </Link>
          <Link href="/analysis/2026-forecast-review" className="card story">
            <div className="thumb"><svg viewBox="0 0 320 180" aria-hidden="true"><rect className="thb-bg" width="320" height="180" /><MiniMap raceId={govPick.id} /></svg><span className="lab">Analysis · 2026 review</span></div>
            <div className="card-b"><h3>{articleBySlug("2026-forecast-review").title}</h3><p>{articleBySlug("2026-forecast-review").dek}</p><div className="meta">{md(articleBySlug("2026-forecast-review").published)} · Analysis</div></div>
          </Link>
          <Link href="/forecast/methodology" className="card story">
            <div className="thumb"><svg viewBox="0 0 320 180" aria-hidden="true"><rect className="thb-bg" width="320" height="180" /><g fill="none" stroke="#e7b341" strokeWidth="2" opacity=".9"><path d="M20,120 Q80,40 160,90 T300,70" /></g><g fill="#e7b341" opacity=".5"><circle cx="40" cy="110" r="3" /><circle cx="90" cy="70" r="3" /><circle cx="130" cy="95" r="3" /><circle cx="200" cy="80" r="3" /><circle cx="250" cy="60" r="3" /><circle cx="285" cy="75" r="3" /></g></svg><span className="lab">Methods</span></div>
            <div className="card-b"><h3>How On Point averages polls: one robust LOWESS line, weighted</h3><p>The trend fit is now the average itself, with a 16 day recency half life.</p><div className="meta">Oct 22 · Methodology</div></div>
          </Link>
        </div>
      </section>

      <StayConnected from="home" />

      <section className="sec">
        <div className="band">
          <div>
            <div className="eye" style={{ color: "var(--gold)" }}>Commission fieldwork</div>
            <h2 style={{ marginTop: 8 }}>Statewide, district or national polling with full crosstabs.</h2>
            <p>On Point Polling runs dual panel surveys weighted with the DSMeridian likely voter model. Campaigns, PACs and newsrooms get a topline in days, not weeks.</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <Link className="btn white" href="/on-point-polling/services">Partner with On Point Polling</Link>
            <Link className="btn" href="/contact">Contact the desk</Link>
          </div>
          <Icon className="icon" size={260} gradient />
          <Pointy className="home-pty band" pose="cheer" prop="megaphone" size={120} look={-1} flip />
        </div>
      </section>
    </div>
  );
}
