import "./globals.css";
import "./opp.css";
import "./motion.css";
import "./chrome.css";
import "./lite.css";
import "./phone.css";
import "./refresh.css";
import "../onpoint-sketchbook/styles/sketchbook.css";
import "../onpoint-sketchbook/styles/site-skin.css";
import "./hybrid.css";
import "./pro.css";
import "./deck.css";
// Dec 8 2026: site system v4, built from the On Point Map Maker. Loaded last so it wins over every older layer.
import "./onpoint/onpoint.css";

import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Big_Shoulders, JetBrains_Mono } from "next/font/google";
import Masthead from "./onpoint/ui/Masthead";
import { OpMotion } from "./onpoint/ui/Motion";
import { OpScroll } from "./onpoint/ui/Scroll";
import { OpDefs } from "./onpoint/ui/Tooltip";
import SiteFooter from "./onpoint/ui/SiteFooter";
import DeckFx from "./components/DeckFx";
import RolloutGate from "./components/RolloutGate";
import { THEME_INIT_SCRIPT } from "./lib/theme";
import { LITE_INIT_SCRIPT } from "./lib/lite";
import LiteMotion from "./components/LiteMotion";
import MobileTabs from "./components/MobileTabs";
import JsonLd from "./components/JsonLd";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";

// Google Analytics 4. Loaded once the page is interactive so it never holds up the first paint on a phone; GA4's
// enhanced measurement counts each page change in the app from the browser history.
const GA_ID = "G-77X2X4JG8M";
import SiteEvents from "./components/SiteEvents";
import YouTubePromo from "./components/YouTubePromo";
import VideoPromo from "./components/VideoPromo";
import { FLAG_VALUES, flagJson } from "./lib/flagValues";
import { KEYWORDS, SITE, graph, orgLd } from "./lib/seo";
import AdSlot from "./components/AdSlot";
import SiteSignup from "./components/SiteSignup";
import SiteOpen from "./components/SiteOpen";
import { OPEN_INIT } from "./lib/openInit";
import ChartFx from "@/app/components/cr/ChartFx";

// Dec 8 2026: the On Point broadcast type system, sitewide. Big Shoulders for display, Barlow Semi Condensed for
// body, JetBrains Mono for data. globals.css maps --font-display, --font-body and --font-numeric to --font-d, --font-b, --font-m.
const display = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--font-display", display: "swap" });
const body = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });
const numeric = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-numeric", display: "swap" });

const verification: NonNullable<Metadata["verification"]> = {
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
  ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "On Point Politics: 2028 election forecast, polls and results", template: "%s | On Point Politics" },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: KEYWORDS,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.publisher,
  category: "politics",
  referrer: "origin-when-cross-origin",
  formatDetection: { telephone: false, address: false, email: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: { siteName: SITE.name, type: "website", locale: "en_US", title: SITE.name, description: SITE.description },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description },
  verification,
};

export const viewport: Viewport = { themeColor: "#06080f", colorScheme: "dark" };

const SK_INIT = `(function(){var d=document.documentElement;d.removeAttribute("data-sk");d.setAttribute("data-ui","pro");})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-mode="dark" data-ui="pro" className={`${display.variable} ${body.variable} ${numeric.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* Nov 23 2026: the sketchbook look is retired. The site runs the On Point UI, dark first, glass surfaces. */}
        <script dangerouslySetInnerHTML={{ __html: SK_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: LITE_INIT_SCRIPT }} />
        {/* Dec 8 2026: decides before first paint whether this visit gets the opening animation */}
        <script dangerouslySetInnerHTML={{ __html: OPEN_INIT }} />
        {/* Google AdSense: the account tag that verifies onpointpolitics.us. public/ads.txt carries the same publisher id.
            Nov 30 2026: the AdSense loader no longer sits in the head of every page. app/lib/adPolicy.ts loads it only
            when a page that is allowed ads places one, so ad free pages never run Auto ads, anchors or vignettes. */}
        <meta name="google-adsense-account" content="ca-pub-7542770820535344" />
        <link rel="alternate" type="text/plain" title="On Point Politics for language models" href="/llms.txt" />
        <JsonLd data={graph(orgLd())} />
      </head>
      <body suppressHydrationWarning>
        <SiteOpen />
        <RolloutGate />
        <DeckFx />
        <div className="dk-strip" aria-hidden="true" />
        <OpDefs />
        <Masthead />
        <ChartFx />
        <main className="opp-main">
          <div className="opp-page">{children}</div>
        </main>
        <SiteSignup />
        <AdSlot />
        <SiteFooter />
        <OpMotion />
        <OpScroll />
        <MobileTabs />
        <VideoPromo />
        <YouTubePromo />
        <LiteMotion />
        <script type="application/json" data-flag-values="" dangerouslySetInnerHTML={{ __html: flagJson(FLAG_VALUES) }} />
        <SiteEvents />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag("js",new Date());gtag("config","${GA_ID}");`}</Script>
        <Analytics />
      </body>
    </html>
  );
}
