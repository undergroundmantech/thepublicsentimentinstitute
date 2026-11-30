// Nov 30 2026: the ad diet. One place decides where ads may run and how many a page may hold, so no page has to be
// edited to turn its ads down. Every AdUnit on the site asks here before it renders.
//
//   Ad free     the home page, every forecast, the 2028 and 2027 desks, the game, the polling firm's own pages, the
//               accuracy record, and the private desks. These are the pages that sell On Point, so they stay clean.
//   One ad      results, early vote maps, poll averages, candidate profiles and other reference pages.
//   Two ads     long reads: analysis pieces and news stories.
//
// The AdSense script itself only loads on a page that is allowed an ad (see loadAdsense below), so the ad free pages
// never load Google's ad code at all, and Auto ads, anchors and vignettes have nothing to run on there.

const FREE = [
  /^\/$/, /^\/forecast(\/|$)/, /^\/2028(\/|$)/, /^\/2027(\/|$)/, /^\/play(\/|$)/, /^\/on-point-polling(\/|$)/,
  /^\/accuracy(\/|$)/, /^\/most-accurate-pollster(\/|$)/, /^\/what-if(\/|$)/, /^\/swingometer(\/|$)/, /^\/majority-tracker(\/|$)/,
  /^\/contact(\/|$)/, /^\/search(\/|$)/, /^\/embed(\/|$)/, /^\/portal(\/|$)/, /^\/backroom(\/|$)/, /^\/desk(\/|$)/, /^\/admin(\/|$)/,
  /^\/results\/monitor(\/|$)/, /^\/results\/tonight(\/|$)/, /^\/maps\/electoral(\/|$)/, /^\/brasil(\/|$)/,
];
const LONG = [/^\/analysis\/./, /^\/news\/story\/./];

/** How many ads this page may show: 0, 1 or 2. */
export function adCap(path: string): number {
  if (!path || FREE.some((r) => r.test(path))) return 0;
  return LONG.some((r) => r.test(path)) ? 2 : 1;
}

// the ads a page has already placed; the count starts over on every page change
let cur = "", used = 0;
/** Claims one of the page's ad spaces. Returns a release function, or null when the page is full or ad free. */
export function claimAd(path: string): (() => void) | null {
  if (path !== cur) { cur = path; used = 0; }
  if (used >= adCap(path)) return null;
  used++;
  return () => { if (cur === path && used > 0) used--; };
}
/** How many ads this page has placed so far. */
export const adsPlaced = (path: string) => (path === cur ? used : 0);

export const AD_CLIENT = "ca-pub-7542770820535344";
let loaded = false;
/** Loads the AdSense script once, the first time a page that is allowed ads actually places one. */
export function loadAdsense() {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
  const s = document.createElement("script");
  s.async = true; s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`;
  s.setAttribute("data-ad-frequency-hint", "60s");
  document.head.appendChild(s);
}
