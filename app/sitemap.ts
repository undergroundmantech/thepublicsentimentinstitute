import { getAx } from "./accountability/data";
// Every public page on the site, built from the same data the pages are built from, so a new
// race, chamber, measure or polling average is listed the moment it has a page.
import type { MetadataRoute } from "next";
const ledgerReady = () => { try { return fs.readdirSync(path.join(process.cwd(), "public/watchdog/ledger-data")).length > 0; } catch { return false; } };
import { getModel } from "@/app/lib/forecastData";
import { raceHref } from "@/app/lib/opp";
import { SITE } from "@/app/lib/seo";
import fs from "node:fs";
import path from "node:path";
import { AGGREGATES } from "@/app/_polling/lib/aggregates";
import { pollHref, stateRaceParams } from "@/app/polls/registry";
import { dbHref, getDownballot } from "@/app/forecast/statewide/data";
import { getStatehouse, slHref } from "@/app/forecast/legislatures/data";
import { bmHref, getMeasures } from "@/app/forecast/measures/data";
import { ELECTION_DATES, RACE_REGISTRY } from "@/app/results/_data/raceRegistry";
import { DEDICATED_BOARDS, RACE_PAGES } from "@/app/results/archive/nightBoards";
import { STN as STATE_NAMES } from "@/app/results/2026/live";
import { ARTICLES } from "@/app/analysis/lib";
import { SERVICES, svcHref } from "@/app/on-point-polling/home/services";
import { AUDIENCES, audHref } from "@/app/on-point-polling/home/audiences";

type Entry = MetadataRoute.Sitemap[number];
const u = (path: string, lastModified: string | Date, changeFrequency: Entry["changeFrequency"], priority: number): Entry => ({
  url: `${SITE.url}${path}`, lastModified, changeFrequency, priority,
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const model = getModel();
  const fc = model.meta.updated;
  const sl = getStatehouse();
  const ms = getMeasures();
  const db = getDownballot();
  const today = new Date();
  const out: Entry[] = [];

  // section fronts
  out.push(
    u("/", today, "hourly", 1),
    u("/forecast", fc, "daily", 1),
    u("/accuracy", today, "daily", 1),
    u("/most-accurate-pollster", today, "weekly", 1),
    u("/on-point-polling", today, "weekly", 1),
    u("/nvidia-inception", "2026-11-30", "monthly", 0.7),
    u("/forecast/2026", "2026-11-03", "yearly", 0.9),
    u("/swingometer", fc, "daily", 0.9),
    u("/what-if", fc, "daily", 0.9),
    u("/play", fc, "daily", 0.9),
    u("/watchdog/war-room", fc, "daily", 0.9),
    u("/watchdog/people/web", fc, "weekly", 0.7),
    u("/watchdog", fc, "daily", 0.8),
    u("/watchdog/trail", fc, "daily", 0.8),
    u("/watchdog/endorsements", fc, "daily", 0.8),
    u("/watchdog/media", fc, "daily", 0.8),
    u("/watchdog/money", fc, "daily", 0.8),
    u("/watchdog/connections", fc, "daily", 0.8),
    u("/watchdog/paid", fc, "daily", 0.8),
    u("/watchdog/counties", fc, "daily", 0.8),
    u("/accountability", today, "weekly", 0.9),
    u("/accountability/methodology", today, "monthly", 0.5),
    // the Ledger pages are listed only once a Ledger snapshot is exported into public/watchdog/ledger-data
    ...(ledgerReady() ? ["", "/tape", "/races", "/candidates", "/committees", "/donors", "/vendors", "/groups", "/signals", "/scores", "/foreign", "/lobbying", "/ads", "/events", "/states", "/web"].map((x) => u(`/watchdog/ledger${x}`, fc, "daily", 0.6)) : []),
    u("/forecast/statewide", db.meta.updated, "daily", 0.8),
    u("/forecast/legislatures", sl.meta.updated, "daily", 0.9),
    u("/forecast/measures", ms.meta.updated, "daily", 0.9),
    u("/forecast/other", ms.meta.updated, "daily", 0.7),
    u("/forecast/methodology", fc, "weekly", 0.6),
    u("/forecast/changelog", fc, "daily", 0.4),
    u("/polls", today, "daily", 0.9),
    u("/majority-tracker", today, "hourly", 1),
    u("/impeachment-tracker", today, "daily", 1),
    u("/polls/national-dec-2026/crosstabs.html", today, "monthly", 0.7),
    u("/2028-presidential-candidates", today, "daily", 1),
    u("/2028", fc, "daily", 1),
    u("/polls/approval", today, "daily", 1),
    u("/polls/generic-ballot", today, "daily", 1),
    u("/polls/2028", today, "daily", 0.95),
    u("/polls/right-track", today, "daily", 0.7),
    u("/polls/archive/2026", today, "monthly", 0.7),
    u("/results/monitor", today, "weekly", 0.8),
    u("/polls/senate", today, "daily", 0.8),
    u("/polls/governor", today, "daily", 0.8),
    u("/maps", today, "weekly", 0.7),
    u("/maps/ballot-measures", ms.meta.updated, "daily", 0.85),
    u("/maps/electoral", fc, "weekly", 0.7),
    u("/maps/party-registration", today, "monthly", 0.5),
    u("/maps/voter-registration", today, "monthly", 0.5),
    u("/results/2026", today, "daily", 0.8),
    u("/results/2026/calls", today, "daily", 0.6),
    u("/results/archive", today, "weekly", 0.5),
    u("/on-point-polling/methodology", today, "monthly", 0.5),
    u("/on-point-polling/polls", today, "weekly", 0.6),
    u("/on-point-polling/polls/texas-2026", "2026-10-18", "weekly", 0.8),
    u("/on-point-polling/polls/ohio-2026", "2026-10-17", "weekly", 0.8),
    u("/on-point-polling/polls/national-2026", today, "monthly", 0.6),
    u("/on-point-polling/polls/la-mayor-2026", today, "monthly", 0.5),
    u("/on-point-polling/services", today, "monthly", 0.9),
    u("/on-point-polling/for", today, "monthly", 0.8),
    ...SERVICES.map((x) => u(svcHref(x), today, "monthly", 0.8)),
    ...AUDIENCES.map((x) => u(audHref(x), today, "monthly", 0.8)),
    u("/on-point-polling/weighting-room", today, "monthly", 0.5),
    u("/community", today, "weekly", 0.6),
    u("/alerts", today, "monthly", 0.5),
    u("/workshops", today, "weekly", 0.5),
    u("/work-with-on-point", today, "monthly", 0.6),
    u("/2028/map-maker", today, "weekly", 0.7),
    u("/what-moved", today, "weekly", 0.6),
    u("/play/leaderboard", today, "daily", 0.6),
    u("/on-point-polling/sms", today, "yearly", 0.2),
    u("/contact", today, "monthly", 0.6),
    u("/terms", today, "yearly", 0.1),
    u("/about", "2026-11-10", "monthly", 0.5),
    u("/privacy", "2026-11-10", "yearly", 0.2),
    u("/analysis", today, "weekly", 0.9),
    ...ARTICLES.map((a) => u(`/analysis/${a.slug}`, a.modified, "monthly", 0.8)),
  );


  // forecast pages: marquee races first, so the sitemap reads in order of interest
  const quiet = (r: (typeof model.races)[number]) => r.office === "house" && !r.marquee && Math.abs((r as unknown as { est?: { margin?: number } }).est?.margin ?? 100) >= 15;
  for (const r of model.races) if (!quiet(r)) out.push(u(raceHref(r.id), fc, "daily", r.office === "house" ? (r.marquee ? 0.8 : 0.6) : 0.9));
  for (const r of db.races) out.push(u(dbHref(r), db.meta.updated, "daily", 0.6));
  for (const c of sl.chambers) out.push(u(slHref(c), sl.meta.updated, "daily", 0.7));
  for (const m of ms.measures) out.push(u(bmHref(m), ms.meta.updated, "daily", 0.7));

  // polling averages, every one at its canonical route
  const seen = new Set(out.map((e) => e.url));
  const add = (e: Entry) => { if (!seen.has(e.url)) { seen.add(e.url); out.push(e); } };
  for (const d of AGGREGATES) {
    const href = pollHref(d.id);
    if (href.includes("?")) continue;
    const old = /^\/polls\/archive\//.test(href) || /governor-2025$/.test(href);
    add(u(href, today, old ? "yearly" : "daily", old ? 0.3 : href.split("/").length === 3 ? 0.9 : 0.7));
  }
  for (const p of stateRaceParams()) add(u(`/polls/${p.state}/${p.race}`, today, "weekly", 0.5));

  // election nights already counted, and the two races with pages of their own
  for (const date of ELECTION_DATES) add(u(DEDICATED_BOARDS[date] ?? `/results/archive/${date}`, date, "yearly", 0.4));
  for (const r of RACE_REGISTRY) if (RACE_PAGES.has(r.slug)) add(u(`/results/${r.date}/${r.slug}`, r.date, "yearly", 0.5));

  // November 3, 2026: a results page for every state and every federal, statewide and ballot race, listed now so
  // search engines have them before election night
  try {
    const nov = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public/results/2026/index.json"), "utf8")).races as { id: string; k: string; st: string }[];
    for (const st of [...new Set(nov.map((r) => r.st))]) { const n = STATE_NAMES[st]; if (n) add(u(`/results/2026/${n.toLowerCase().replace(/[^a-z]+/g, "-")}`, today, "hourly", 0.9)); }
    for (const r of nov) if (["sen", "gov", "house", "state", "measure"].includes(r.k)) add(u(`/results/2026/${encodeURIComponent(r.id)}`, today, "daily", r.k === "sen" || r.k === "gov" ? 0.8 : 0.6));
  } catch { /* no results index on this build */ }

  return out;
}
