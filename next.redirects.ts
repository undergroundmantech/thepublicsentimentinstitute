// Dec 27 2026: the new site. Every address the old site used goes to the page that replaced it, so search engines
// and old links land in the right place. The 2026 results pages keep their own addresses.

type Redirect = { source: string; destination: string; permanent: boolean };
// Domain redirects live in Vercel, Settings, Domains, not here: a host rule here fought the www redirect there and looped.
const p = (source: string, destination: string, permanent = true): Redirect => ({ source, destination, permanent });
// a page and everything under it
const all = (source: string, destination: string): Redirect[] => [p(source, destination), p(`${source}/:path*`, destination)];

export const redirects: Redirect[] = [
  // results: unchanged from the old site
  p("/maps/early-vote", "/results/2026"),
  p("/maps/early-vote/:state", "/results/2026/:state"),
  p("/maps/early-vote/:state/:path*", "/results/2026/:state"),
  p("/early-vote/:state", "/results/2026/:state"),
  p("/results", "/results/2026"),
  ...all("/results/tonight", "/results/2026"),
  ...all("/results/live", "/results/2026"),
  p("/results/onpoint", "/results/2026"),
  p("/results/onpoint/:path*", "/results/:path*"),
  p("/results/2026/comp-IN", "/results/2026/aud-IN"),
  p("/results/forecast", "/record"),
  p("/results/timeline-qa", "/results/2026"),
  p("/situationroom", "/results/2026"),
  p("/tpsi/situation-room", "/results/2026"),

  // polling averages
  p("/polls", "/averages"),
  p("/polls/approval", "/averages-trump-approval"),
  p("/polls/approval/vance", "/averages-vance-favorability"),
  p("/polls/generic-ballot", "/averages-generic-ballot"),
  p("/polls/right-track", "/averages-right-wrong-track"),
  p("/polls/2028", "/averages"),
  p("/polls/2028/generic-ballot", "/averages-generic-ballot-2028"),
  p("/polls/2028/:a(vance|rubio|desantis)-vs-:b(newsom|harris|ocasio-cortez|buttigieg|ossoff)", "/averages-2028-:a-:b"),
  p("/polls/2028/republican-primary", "/averages-2028-gop-primary"),
  p("/polls/2028/democratic-primary", "/averages-2028-dem-primary"),
  p("/polls/:path*", "/averages"),
  p("/polling/donaldtrumpapproval", "/averages-trump-approval"),
  p("/polling/jdvanceapproval", "/averages-vance-favorability"),
  p("/polling/genericballot", "/averages-generic-ballot"),
  p("/polling/rightorwrongtrack", "/averages-right-wrong-track"),
  // /polling itself is the new Hire us page; only the old pages under it move
  p("/polling/:path+", "/averages"),

  // 2028 and 2027
  p("/2028/:path+", "/2028"),
  p("/2028-presidential-candidates", "/2028"),
  p("/2027/:st(kentucky|mississippi|louisiana)", "/2027-:st"),
  p("/2027/:st(kentucky|mississippi|louisiana)/:path*", "/2027-:st"),
  p("/2027/:path+", "/2027"),
  p("/electoralmap", "/2028"),
  ...all("/maps", "/approval"),
  p("/partymap", "/approval"),
  p("/voterregistration", "/approval"),

  // the 2026 forecast is over: its pages go to the record of how it did
  ...all("/forecast", "/record"),
  p("/forecastratings", "/record"),
  ...all("/accuracy", "/record"),
  ...all("/accountability", "/record"),
  p("/most-accurate-pollster", "/record"),
  p("/most-accurate-pollster-2026", "/record"),
  p("/most-accurate-poll", "/record"),
  p("/pollster-rankings", "/record"),
  p("/pollster-ratings", "/record"),
  p("/accuracy-report", "/record"),
  p("/2026-accuracy", "/record"),
  p("/majority-tracker", "/record"),
  p("/what-moved", "/record"),
  p("/early-vote", "/record"),
  p("/early-voting", "/record"),
  p("/early-vote-tracker", "/record"),
  ...all("/earlyvote", "/record"),

  // play
  ...all("/swingometer", "/play"),
  ...all("/what-if", "/play"),
  p("/whatif", "/play"),
  p("/play/:path+", "/play"),

  // impeachment
  p("/impeachment-tracker", "/impeachment"),
  p("/impeachment-tracker/:path*", "/impeachment"),
  p("/trump-impeachment", "/impeachment"),
  p("/impeach", "/impeachment"),
  p("/impeachment-whip-count", "/impeachment"),
  ...all("/trackers", "/impeachment"),

  // polling services
  p("/on-point-polling/sms", "/texts"),
  p("/on-point-polling/methodology", "/methods"),
  ...all("/on-point-polling", "/polling"),
  p("/SMSOptIn", "/texts"),
  p("/tpsipoll", "/articles"),
  p("/latestpoll", "/articles"),
  p("/goldstandard", "/methods"),
  ...all("/tpsi", "/polling"),
  p("/work-with-on-point", "/polling"),
  p("/careers", "/jobs"),
  p("/faq", "/polling-faq"),
  p("/internships", "/jobs"),
  p("/services", "/polling"),
  p("/hire", "/polling"),
  ...all("/workshops", "/polling"),
  ...all("/nvidia-inception", "/about"),
  p("/nvidia", "/about"),
  p("/inception", "/about"),

  // articles and the rest
  ...all("/analysis", "/articles"),
  ...all("/news", "/articles"),
  ...all("/story", "/articles"),
  ...all("/community", "/"),
  ...all("/alerts", "/"),
  ...all("/brasil", "/"),
  ...all("/watchdog", "/"),
  ...all("/backroom", "/"),
  p("/TermsAndConditions", "/terms"),
];
