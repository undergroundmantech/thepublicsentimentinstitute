import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, graph, isoDay, pageLd, seo } from "@/app/lib/seo";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import { NEED, tally } from "../../data";
import { CAB_UPDATED, HEG, OFFICIALS, STATUS } from "../cab";
import HireBand from "@/app/components/HireBand";
import "@/app/majority-tracker/tracker.css";
import "../../impeach.css";

// Dec 8 2026: one dossier page per cabinet official, generated from cab.ts.
export const dynamicParams = false;
export function generateStaticParams() {
  return OFFICIALS.map((o) => ({ slug: o.slug }));
}

const day = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const T = tally(HEG);
const descOf = (o: (typeof OFFICIALS)[number]) =>
  o.slug === "pete-hegseth"
    ? `Would Congress remove Pete Hegseth? Three sets of articles, a 211 to 204 House vote, and our Senate projection: ${T.C} to convict, ${T.short} short of ${NEED}. The full case, dated and sourced.`
    : `Would Congress remove ${o.name}, ${o.office}? ${STATUS[o.status].label}: every impeachment resolution, cosigner count and removal call against ${o.name.split(" ").slice(-1)[0]}, with our call on what happens in 2027.`;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const o = OFFICIALS.find((x) => x.slug === slug);
  if (!o) return {};
  return seo({
    title: `${o.name} impeachment tracker: would Congress remove the ${o.office.toLowerCase()}?`,
    description: descOf(o),
    path: `/impeachment-tracker/cabinet/${o.slug}`,
    type: "article",
    modified: isoDay(CAB_UPDATED),
    keywords: [`${o.name} impeachment`, `${o.name} impeached`, `${o.name} removed from office`, `${o.name} articles of impeachment`, `impeach ${o.name.split(" ").slice(-1)[0]}`, "cabinet impeachment tracker", o.office],
  });
}

export default async function OfficialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const o = OFFICIALS.find((x) => x.slug === slug);
  if (!o) notFound();
  const others = OFFICIALS.filter((x) => x.slug !== o.slug && x.status !== "none").slice(0, 4);
  return (
    <div className="opp mt it">
      <JsonLd data={graph(
        crumbsLd([["Home", "/"], ["Impeachment Tracker", "/impeachment-tracker"], ["Cabinet", "/impeachment-tracker/cabinet"], [o.name, `/impeachment-tracker/cabinet/${o.slug}`]]),
        pageLd({ name: `${o.name} impeachment tracker`, description: descOf(o), path: `/impeachment-tracker/cabinet/${o.slug}`, modified: isoDay(CAB_UPDATED), about: `Impeachment of ${o.name}` }),
      )} />
      <CrHero world="capitol" pose="magnifier" crumbs={[["Home", "/"], ["Trackers", "/trackers"], ["Cabinet Tracker", "/impeachment-tracker/cabinet"], [o.name]]}
        eyebrow={`${STATUS[o.status].label} · updated ${day(CAB_UPDATED)}`}
        title={<>Would Congress remove <Hi>{o.name}?</Hi></>}
        lede={o.blurb}
        meta={<><span><b>{o.office}</b></span>{o.rank ? <span>{o.rank}</span> : null}<span>In office since <b>{o.since}</b></span></>}
        stats={o.slug === "pete-hegseth" ? [
          { k: "Senate to convict", v: T.C, sub: `${NEED} needed`, tone: "vio" },
          { k: "Senate to acquit", v: T.A, sub: `${T.short} short of removal`, tone: "gold" },
          { k: "Republicans to convict", v: T.rC, sub: "in our count", tone: "ink" },
        ] : undefined}
        actions={[{ href: "/impeachment-tracker/cabinet", label: "The whole cabinet", primary: true }, { href: "/impeachment-tracker", label: "The Trump tracker" }]} />
      <span className={`it-st st-${STATUS[o.status].cls}`} style={{ display: "inline-flex", margin: "0 0 14px" }}>{STATUS[o.status].label}</span>

      <div className="it-dcall"><span className="k">The On Point call</span><p>{o.call}</p></div>

      {o.slug === "pete-hegseth" ? (
        <div className="it-dcall" style={{ boxShadow: "inset 3px 0 0 var(--sch)" }}>
          <span className="k" style={{ color: "var(--sch)" }}>The Senate, seat by seat</span>
          <p>We project every one of the 100 senators who sit in January on convicting Hegseth: <b>{T.C} to convict, {T.A} to acquit</b>, {T.short} short of the {NEED} needed, with {T.rC} Republicans in the convict column. <Link href="/impeachment-tracker/cabinet#hegseth">Open the full chamber projection</Link> to see every seat, every scenario and the abstention math.</p>
        </div>
      ) : null}

      {o.timeline ? (
        <section aria-labelledby="it-dtl-h" style={{ margin: "0 0 30px" }}>
          <div className="mt-sec-h"><p className="eye">The record</p><h2 id="it-dtl-h">Every move, dated and sourced</h2></div>
          <ol className="it-tl">{o.timeline.map(([d, what, src, href], i) => (
            <li key={i}><time dateTime={d}>{day(d)}</time><p>{what}</p><a href={href} target="_blank" rel="noopener noreferrer">{src}</a></li>
          ))}</ol>
        </section>
      ) : null}

      <section aria-labelledby="it-doth-h" style={{ margin: "0 0 30px" }}>
        <div className="mt-sec-h"><p className="eye">The rest of the cabinet</p><h2 id="it-doth-h">Officials with active efforts</h2></div>
        <div className="it-cab">
          {others.map((x) => (
            <Link key={x.slug} href={`/impeachment-tracker/cabinet/${x.slug}`} className={`it-oc st-${STATUS[x.status].cls}`}>
              <div className="hd"><div><b>{x.name}</b><span className="off">{x.office}</span></div><span className={`it-st st-${STATUS[x.status].cls}`}>{STATUS[x.status].label}</span></div>
              <span className="go">The full case →</span>
            </Link>
          ))}
        </div>
      </section>

      <HireBand title="Put the desk behind this tracker on your question" stats={[["476 of 506", "2026 races called"], ["1 vote", "off on the Schumer count"], ["D +13.1", "final national poll, result D +14.0"], ["48 to 72 hrs", "to field a custom poll"]]} />

      <p className="mt-foot">Resolution and cosigner counts follow the House record as compiled by the sources above. Our calls are On Point Politics&apos; estimates, not predictions of what House or Senate leaders will choose to schedule. See the <Link href="/impeachment-tracker/cabinet">full Cabinet Tracker</Link> and the <Link href="/impeachment-tracker">Trump Impeachment Tracker</Link>.</p>
    </div>
  );
}
