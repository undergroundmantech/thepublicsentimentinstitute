import type { Metadata } from "next";
import ReplayDock from "./2026/ReplayDock";
import ResultsNotice from "./ResultsNotice";
import { NpFooter, NpHeader } from "./NewSkin";
import "./newskin.css";

// No canonical here: each results page names its own, so none of them points at another.
export const metadata: Metadata = {
  title: { default: "2026 election results", template: "%s | On Point Politics" },
  description: "Live election night results and county maps for 2026 primaries, runoffs and the November 3 general election, from On Point Politics.",
  openGraph: { title: "2026 election results | On Point Politics", description: "Live election night results and county maps for 2026 primaries, runoffs and the November 3 general election.", siteName: "On Point Politics", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: "2026 election results | On Point Politics", description: "Live election night results and county maps for 2026 primaries, runoffs and the November 3 general election." },
};

export default function ResultsLayout({ children }: { children: React.ReactNode }) {
  // Dec 28 2026: the results pages wear the new site's header, footer, type and colors. newskin.css hides the old
  // masthead, ticker, tab bar and footer wherever .np-skin is on the page, so nothing outside results changes.
  return <div className="np-skin"><NpHeader />{children}<ResultsNotice /><NpFooter /><ReplayDock /></div>;
}
