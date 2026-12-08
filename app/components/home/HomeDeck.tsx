// The home page's front door under the globe: one tile per section people come for, each with a live number
// from that section so the tile answers something before it is clicked. The accuracy report leads, then the
// Polling Desk, the forecasts, What If, On Point Polling, the news desk and the trackers.
import Link from "@/app/components/Link";
import { getModel } from "@/app/lib/forecastData";
import { getBench, getPolling } from "@/app/accuracy/bench";
import { getDesk } from "@/app/news/data";
import "./home-deck.css";

const pc = (p: number) => `${Math.round(100 * p)}%`;

export default function HomeDeck() {
  const { chambers, meta } = getModel();
  const B = getBench(), P = getPolling();
  const desk = getDesk();
  const ctl: [string, number, string][] = [
    ["Senate", chambers.senate.demControl, "control"],
    ["House", chambers.house.demControl, "control"],
    ["Governors", chambers.governor.demControl, "a majority"],
  ];
  return (
    <section className="sec hd" aria-label="Start here">
      <div className="hd-h">
        <div className="eye g">Start here</div>
        <h2>After the midterms. Everything on the desk.</h2>
      </div>
      <div className="hd-grid">
        <Link href="/accuracy" className="hd-t hd-acc glass" data-ev="Home tile" data-ev-d='{"tile":"accuracy"}'>
          <span className="hd-k">The 2026 accuracy report</span>
          <b className="hd-title">Within a point of the count</b>
          <span className="hd-p">Our final national poll had Democrats up {B.generic.us.margin.toFixed(1)}. The count: D +{B.generic.result.margin.toFixed(1)}, second closest of {B.national.polls.length} final national polls. Then every race, county and district against the count.</span>
          <span className="hd-links"><span>The poll</span><span>Every pollster</span><span>Our polls</span><span>The forecast</span></span>
        </Link>

        <Link href="/polls" className="hd-t hd-half glass" data-ev="Home tile" data-ev-d='{"tile":"polling desk"}'>
          <span className="hd-k">New · Polling Desk</span>
          <b className="hd-title">Every average, one desk</b>
          <span className="hd-p">Trump approval, the generic ballot, right track and both 2028 primaries, each a single trend line through every public poll, with the polls behind it.</span>
          <span className="hd-links"><span>Approval</span><span>Generic ballot</span><span>2028</span><span>Pollster ratings</span></span>
        </Link>

        <Link href="/forecast" className="hd-t glass" data-ev="Home tile" data-ev-d='{"tile":"forecast"}'>
          <span className="hd-k">Final forecast</span>
          <b className="hd-title">Who was favored</b>
          <span className="hd-ctl">
            {ctl.map(([l, p, w]) => (
              <span key={l}><span className="l">{l}</span><span className="bar"><i style={{ width: `${100 * p}%` }} /></span><span className="v"><b className="d">D {pc(p)}</b> <small>{w}</small></span></span>
            ))}
          </span>
          <span className="hd-p sm">{meta.sims.toLocaleString()} simulated elections, frozen November 3.</span>
        </Link>

        <Link href="/what-if" className="hd-t glass" data-ev="Home tile" data-ev-d='{"tile":"what if"}'>
          <span className="hd-k">What If</span>
          <b className="hd-title">Call the races yourself</b>
          <span className="hd-p">Flip any Senate, House or governor race and the model reruns the rest around your calls, with the correlations between states kept.</span>
          <span className="hd-links"><span>What If</span><span>Swingometer</span><span>Scenarios</span></span>
        </Link>

        <Link href="/on-point-polling" className="hd-t glass" data-ev="Home tile" data-ev-d='{"tile":"on point polling"}'>
          <span className="hd-k">On Point Polling</span>
          <b className="hd-title hd-num">{P.summary.all.right} of {P.summary.all.n}</b>
          <span className="hd-p">race winners called by our final state and district polls, with a {P.summary.senate.mae.toFixed(1)} point average miss in Senate races. Commission a poll.</span>
        </Link>

        <Link href="/news" className="hd-t hd-news glass" data-ev="Home tile" data-ev-d='{"tile":"news"}'>
          <span className="hd-k">News desk</span>
          <b className="hd-title">What happened today</b>
          <span className="hd-list">{desk.stories.slice(0, 3).map((s) => <span key={s.id}>{s.title}</span>)}</span>
        </Link>

        <Link href="/play" className="hd-t hd-play glass" data-ev="Home tile" data-ev-d='{"tile":"play"}'>
          <span className="hd-k">New · Play</span>
          <b className="hd-title">Campaign 2026: run the race yourself</b>
          <span className="hd-p">Take over a real Senate or governor campaign on Labor Day: raise the money, work the counties, hire your pollster, fight the air war and answer the news. Voters react the way our data says they would. Then watch your election night.</span>
          <span className="hd-links"><span>Real campaigns</span><span>Four levels</span><span>Election night</span></span>
        </Link>

        <Link href="/impeachment-tracker" className="hd-t hd-full glass" data-ev="Home tile" data-ev-d='{"tile":"trackers"}'>
          <span className="hd-k">Senate trackers</span>
          <b className="hd-title">Where every senator stands</b>
          <span className="hd-p">The Impeachment Tracker and the Cabinet Tracker, senator by senator, each position sourced and dated.</span>
          <span className="hd-links"><span>Impeachment</span><span>Cabinet</span><span>Senate leader</span></span>
        </Link>
      </div>
      <p className="hd-foot"><Link href="/results">Election night results desk</Link> · <Link href="/polls">Polling averages</Link> · <Link href="/forecast/changelog">What changed in the forecast</Link></p>
    </section>
  );
}
