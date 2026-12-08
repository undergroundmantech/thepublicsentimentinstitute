import type { Metadata } from "next";
import Link from "@/app/components/Link";
import JsonLd from "@/app/components/JsonLd";
import { crumbsLd, graph, pageLd, seo } from "@/app/lib/seo";
import PollFilm from "@/app/components/film/PollFilm";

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
      <PollFilm />
      <p className="mt-foot" style={{ maxWidth: 900, margin: "26px auto 0", textAlign: "center" }}>
        The figures in this film are On Point Polling&apos;s real record: the December 2026 national poll&apos;s design, our final 2026 national poll against the certified count, and the <Link href="/accuracy">2026 accuracy report</Link>. See the <Link href="/on-point-polling/methodology">full methodology</Link>, <Link href="/on-point-polling/services">every service</Link> or <Link href="/contact#brief">request a proposal</Link>.
      </p>
    </div>
  );
}
