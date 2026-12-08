import type { Metadata } from "next";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, graph, pageLd, seo } from "@/app/lib/seo";
import PollFilm from "@/app/components/film/PollFilm";
import CrHero, { Hi } from "@/app/components/cr/CrHero";
import CrRail from "@/app/components/cr/CrRail";
import { ScrollProgress } from "@/app/components/magicui/scroll-progress";
import "./story.css";

const SCENES: [string, string, string, string][] = [
  ["01", "The question", "One question, written to decide something", "3 minute instrument"],
  ["02", "The field", "Texted to registered voters on the L2 file", "1,009 completes"],
  ["03", "The weight", "Raked onto the electorate: age, education, race, 2024 vote", "4 targets"],
  ["04", "The crosstabs", "Every cut published, for clients and for everyone", "6 groups shown"],
  ["05", "The call", "Scored against the count, in public", "D +13.1 v D +14.0"],
];

// Dec 8 2026: the scroll film as its own page, linked from the nav and the services page. The scroll bar is the
// camera: five pinned scenes run the life of a poll from the question to the scored call.
const DESC = "The life of a poll, told as you scroll: the question gets written, the field fans out across the voter file, the weights rake onto the electorate, the crosstabs assemble, and the count grades the call. D +13.1 against a D +14.0 result. By On Point Polling.";

export const metadata: Metadata = seo({
  title: "The life of a poll: a scroll film by On Point Polling",
  description: DESC,
  path: "/story",
  keywords: ["how a poll is made", "how polling works", "On Point Polling", "poll methodology explained", "voter file polling", "weighting a poll", "crosstabs explained", "scroll story", "life of a poll"],
});

export default function StoryPage() {
  return (
    <div className="opp">
      <JsonLd data={graph(
        crumbsLd([["Home", "/"], ["On Point Polling", "/on-point-polling"], ["The life of a poll", "/story"]]),
        pageLd({ name: "The life of a poll", description: DESC, path: "/story", about: "Opinion polling methodology" }),
      )} />
      <ScrollProgress className="st-prog" />
      <CrHero world="signal" pose="book" crumbs={[["Home", "/"], ["On Point Polling", "/on-point-polling"], ["The life of a poll"]]}
        eyebrow="On Point Polling presents · a scroll film in five scenes"
        title={<>Every number <Hi>has a life.</Hi></>}
        lede="This is the one a poll lives between your question and our call. The scroll bar is the camera: keep scrolling and each scene plays under your thumb, from the first draft of the question to the night the count grades it."
        stats={[
          { k: "Scenes", v: 5, sub: "question, field, weight, crosstabs, call", tone: "gold" },
          { k: "Completes in the film", v: 1009, sub: "registered voters, text to web", tone: "ink" },
          { k: "Our final 2026 poll", v: 13.1, d: 1, prefix: "D +", sub: "the count: D +14.0", tone: "d" },
          { k: "Rank among final polls", v: 2, suffix: " of 28", sub: "by distance from the count", tone: "good" },
        ]}
        actions={[{ href: "#scene-1", label: "Start the film", primary: true }, { href: "/on-point-polling/methodology", label: "The full methodology" }, { href: "/contact#brief", label: "Request a proposal" }]} />
      <CrRail label="The film" items={[["#scene-1", "01 Question"], ["#scene-2", "02 Field"], ["#scene-3", "03 Weight"], ["#scene-4", "04 Crosstabs"], ["#scene-5", "05 Call"], ["#your-turn", "Your turn"]]} />
      <ol className="st-board" aria-label="The five scenes">
        {SCENES.map(([n, t, d, k], i) => (
          <li key={n}><a href={`#scene-${i + 1}`}><span className="n">{n}</span><b>{t}</b><span className="d">{d}</span><span className="k">{k}</span></a></li>
        ))}
      </ol>
      <PollFilm />
      <p className="mt-foot" style={{ maxWidth: 900, margin: "26px auto 0", textAlign: "center" }}>
        The figures in this film are On Point Polling&apos;s real record: the December 2026 national poll&apos;s design, our final 2026 national poll against the certified count, and the <Link href="/accuracy">2026 accuracy report</Link>. See the <Link href="/on-point-polling/methodology">full methodology</Link>, <Link href="/on-point-polling/services">every service</Link> or <Link href="/contact#brief">request a proposal</Link>.
      </p>
    </div>
  );
}
