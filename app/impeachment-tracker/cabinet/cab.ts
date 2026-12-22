// The Cabinet Tracker: every impeachment effort against a sitting member of Trump's cabinet, with a full Senate
// projection for Pete Hegseth, the one official the House has already voted on. Built the same way as the Trump
// tracker: stated positions from the record, everything else an On Point estimate labeled with our confidence.
import { SENATORS, type Pick, type Senator, type Tier } from "../data";

export const CAB_UPDATED = "2026-12-22";

export type Status = "voted" | "filed" | "calls" | "none";
export const STATUS: Record<Status, { label: string; cls: string }> = {
  voted: { label: "House has voted", cls: "voted" },
  filed: { label: "Articles filed", cls: "filed" },
  calls: { label: "Removal calls", cls: "calls" },
  none: { label: "No effort", cls: "none" },
};

export type Official = {
  slug: string; name: string; office: string; since: string; rank?: string;
  status: Status; resolutions: number; signed?: number;
  blurb: string; call: string;
  timeline?: [string, string, string, string][];
};

export const OFFICIALS: Official[] = [
  {
    slug: "pete-hegseth", name: "Pete Hegseth", office: "Secretary of Defense", since: "January 24, 2025",
    status: "voted", resolutions: 3, signed: 24,
    blurb: "The only cabinet official the House has already voted on. Three sets of articles have been filed, the last by Republican Thomas Massie: eight articles covering the unauthorized Iran war, civilian casualties, 243 boat strike killings, retaliation against Senator Mark Kelly, the Maduro operation and Yemen. On November 10 the Republican House voted 211 to 204 to bury the articles in committee, with Massie the only Republican voting no. Hakeem Jeffries, in line for speaker, is a hard yes.",
    call: "We project the Democratic House impeaches Hegseth in 2027. In the Senate our count reaches 65 of the 67 needed to convict and remove him, 2 short, closer than any Trump count has come. The full seat by seat projection is below.",
    timeline: [
      ["2027-01-03", "Democrats take both chambers. Jeffries, in line for speaker, says Hegseth has got to go.", "ABC News", "https://abcnews.com/Politics/im-hard-hakeem-jeffries-announces-support-hegseth-impeachment/story?id=137952235"],
      ["2026-12-20", "Republican senators say Trump may be stuck with Hegseth, since a Democratic Senate would make a replacement hard to confirm.", "The Hill", "https://thehill.com/homenews/senate/6292217-gop-fear-democrat-senate-control"],
      ["2026-11-10", "The Republican House votes 211 to 204 to send the articles to the Judiciary Committee, shelving them for the rest of this Congress. Massie is the only Republican to vote no.", "ABC News", "https://abcnews.com/US/hegseth-dismisses-impeachment-effort-political-spectacle/story?id=138002466"],
      ["2026-11-09", "Massie reintroduces his eight articles as a privileged resolution, forcing a vote within two legislative days.", "Roll Call", "https://rollcall.com/2026/11/09/massie-moves-to-force-hegseth-impeachment-vote/"],
      ["2026-11-08", "Hakeem Jeffries on ABC: I am a hard yes. Pete Hegseth has got to go.", "ABC News", "https://abcnews.com/Politics/im-hard-hakeem-jeffries-announces-support-hegseth-impeachment/story?id=137952235"],
      ["2026-09-21", "The Economist and YouGov find voters back impeaching Hegseth over the Iran war, 51 to 34.", "Truthout, citing YouGov", "https://truthout.org/articles/most-voters-support-impeaching-hegseth-over-iran-war-poll-finds/"],
      ["2026-09-15", "Massie files eight articles, from three War Powers Resolution violations to the strikes on drug boats. Speaker Johnson sends the House home a day early to avoid the vote.", "Truthout", "https://truthout.org/articles/most-voters-support-impeaching-hegseth-over-iran-war-poll-finds/"],
      ["2026-04-15", "Yassamin Ansari introduces six articles with 13 cosponsors, from the unauthorized war on Iran to obstruction of oversight. Referred to Judiciary.", "GovInfo", "https://www.govinfo.gov/content/pkg/BILLS-119hres1177ih/html/BILLS-119hres1177ih.htm"],
      ["2025-12-09", "Shri Thanedar files the first articles, over the Signal leak and a boat strike he calls murder.", "Public Trust Tracker", "https://publictrusttracker.org/case/mil-005-articles-of-impeachment-against-defense-secretary-pete/"],
      ["2025-11-25", "Hegseth orders the Navy to review Senator Mark Kelly's video reminding troops they must refuse unlawful orders, after the Pentagon warns Kelly could be recalled to active duty and prosecuted.", "Caliber, citing the Department of War", "https://caliber.az/en/post/us-defense-secretary-orders-probe-into-senator-for-potentially-unlawful-comments"],
    ],
  },
  {
    slug: "robert-f-kennedy-jr", name: "Robert F. Kennedy Jr.", office: "Secretary of Health and Human Services", since: "February 13, 2025",
    status: "filed", resolutions: 1, signed: 1,
    blurb: "Haley Stevens filed an impeachment resolution in December 2025, with Eric Swalwell as an original cosponsor. It dies with this Congress, and Stevens is leaving the House, so the articles would need a new sponsor in 2027. Robert Garcia, in line to chair House Oversight, has named Kennedy a target: what he has done to vaccinations in this country is horrific as far as impeachment goes. Bernie Sanders and Jim Clyburn are open to it.",
    call: "An Oversight investigation in 2027 is near certain and articles are plausible, but no Senate math exists today. Conviction would need 11 Republicans against a secretary most of them voted to confirm 52 to 48.",
    timeline: [
      ["2026-11-12", "With Democrats taking Congress, Garcia, Sanders and Clyburn renew the calls for Kennedy's removal. Kennedy says nothing will get in his way now.", "FoodNavigator", "https://www.foodnavigator.com/Article/2026/11/12/will-rfk-jr-face-impeachment-in-2027/"],
      ["2025-12-10", "Haley Stevens introduces House Resolution 944 to impeach Kennedy, one article on abuse of authority and undermining the public health, with Eric Swalwell as an original cosponsor. Ten Nobel laureates endorse it.", "Congress.gov", "https://www.congress.gov/bill/119th-congress/house-resolution/944"],
    ],
  },
  {
    slug: "linda-mcmahon", name: "Linda McMahon", office: "Secretary of Education", since: "March 2025",
    status: "filed", resolutions: 1, signed: 22,
    blurb: "Suzanne Bonamici filed House Resolution 1391 in June 2026 over the dismantling of the Department of Education: deep staff cuts and 140 programs and offices moved to other departments. Bonamici on the floor: McMahon has made it her mission to close down the department, something she does not have the right to do. 22 members have signed on, the most against any sitting official after Hegseth.",
    call: "The resolution dies with this Congress. A refiling in 2027 is likely, but Democratic leaders have signaled oversight first, and no Republican senator has criticized McMahon on the record.",
    timeline: [
      ["2026-06-25", "Bonamici and 16 House Democrats introduce House Resolution 1391: unlawful transfers of more than 140 programs out of the department and false statements to Congress.", "Congress.gov", "https://www.congress.gov/bill/119th-congress/house-resolution/1391"],
    ],
  },
  {
    slug: "russell-vought", name: "Russell Vought", office: "Director of the Office of Management and Budget", since: "February 2025", rank: "Cabinet rank",
    status: "filed", resolutions: 1, signed: 3,
    blurb: "Sydney Kamlager-Dove filed two articles in August 2026 after the administration admitted it canceled federal funding to states based solely on how they voted in 2024. Article one charges abuse of power through impoundment of appropriated funds; article two, failure to faithfully execute the law, citing open defiance of the Impoundment Control Act and the Government Accountability Office.",
    call: "Vought sits at the center of the spending fights Democrats ran on, so hearings are certain. But the impoundment cases are also in court, and members who want the money restored may prefer rulings to a trial the Senate would not convict in.",
    timeline: [
      ["2026-08-06", "Kamlager-Dove introduces two articles: abuse of power through impoundment and failure to faithfully execute the law.", "Rep. Kamlager-Dove", "https://kamlager-dove.house.gov/media/press-releases/kamlager-dove-introduces-articles-impeachment-against-omb-director-russell"],
    ],
  },
  {
    slug: "todd-blanche", name: "Todd Blanche", office: "Attorney General", since: "April 2026",
    status: "calls", resolutions: 0,
    blurb: "Trump's former defense lawyer took over the Justice Department after Pam Bondi was fired in April 2026 over her handling of the Epstein files. No articles have been filed, but Hank Johnson and Deborah Ross began pushing for his impeachment the week after the midterms, arguing Democrats could find Republican votes in the Senate.",
    call: "Watch the Judiciary Committee in 2027. Bondi drew two impeachment resolutions before she was fired, and the Epstein files fight that ended her has not ended.",
    timeline: [
      ["2026-11-05", "Hank Johnson and Deborah Ross push for Blanche's impeachment after the Democratic sweep.", "The Hill", "https://thehill.com/homenews/house/6203031-house-democrats-push-blanche-impeachment"],
    ],
  },
  {
    slug: "jd-vance", name: "JD Vance", office: "Vice President", since: "January 20, 2025",
    status: "none", resolutions: 0,
    blurb: "The vice president is impeachable like any civil officer, and his tie breaking vote is the only reason Pete Hegseth was confirmed. No member of Congress has filed articles against him or publicly called for his removal.",
    call: "No path and no effort. His exposure is political, through the officials he cast deciding votes for, not constitutional.",
  },
  {
    slug: "marco-rubio", name: "Marco Rubio", office: "Secretary of State", since: "January 21, 2025",
    status: "none", resolutions: 0,
    blurb: "Confirmed 99 to 0, the only unanimous confirmation in the cabinet. No articles and no removal calls. His statements that Trump alone dictates foreign policy are quoted in Al Green's articles against the president, as evidence against Trump rather than against Rubio.",
    call: "No effort against him, and the only cabinet official whose confirmation vote every Democrat joined.",
  },
  {
    slug: "scott-bessent", name: "Scott Bessent", office: "Secretary of the Treasury", since: "January 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress. Democrats aim their spending fight at OMB and Russell Vought, not Treasury.",
    call: "No effort. Expect subpoenas on tariff revenue and the spending pauses, not articles.",
  },
  {
    slug: "markwayne-mullin", name: "Markwayne Mullin", office: "Secretary of Homeland Security", since: "March 2026",
    status: "none", resolutions: 0,
    blurb: "Left the Senate to take over DHS after Kristi Noem was fired over misuse of funds, and was confirmed 54 to 45. No articles against him, though he runs the one department whose last two secretaries drew impeachment efforts: Alejandro Mayorkas was impeached in 2024 and Noem's single resolution drew 187 cosigners, the most against any official in this administration.",
    call: "None yet, and his Senate relationships cut both ways: easier confirmation, and 45 colleagues who voted no. Immigration enforcement keeps DHS the likeliest department to draw the next articles.",
  },
  {
    slug: "doug-burgum", name: "Doug Burgum", office: "Secretary of the Interior", since: "January 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
  {
    slug: "brooke-rollins", name: "Brooke Rollins", office: "Secretary of Agriculture", since: "February 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress, though the foreign beef imports fight put her department crosswise with Republican senators in 2026.",
    call: "No effort.",
  },
  {
    slug: "howard-lutnick", name: "Howard Lutnick", office: "Secretary of Commerce", since: "February 2025",
    status: "calls", resolutions: 0,
    blurb: "No articles have been filed, but the calls have started. After Nvidia's advanced chips were diverted to China, Lutnick took a bipartisan grilling at the Senate Banking Committee on December 17. Andy Kim called on him to resign, Yassamin Ansari says he absolutely should be impeached, and Republicans including John Kennedy and Tim Scott criticized him in public.",
    call: "Watch the House in January. Democrats say impeachment is not off the table, and Republican senators are already on the record against him.",
    timeline: [
      ["2026-12-20", "Republican senators worry Trump will keep Lutnick because a Democratic Senate would make a replacement hard to confirm. Some Democrats are floating articles of impeachment.", "The Hill", "https://thehill.com/homenews/senate/6292217-gop-fear-democrat-senate-control"],
      ["2026-12-17", "Lutnick testifies to Senate Banking for more than three hours on Nvidia chips diverted to China. Andy Kim calls on him to resign and Lisa Blunt Rochester says he is not fit for the job.", "NPR", "https://www.npr.org/2026/12/17/nx-s1-6078568/takeaways-lutnick-commerce-senate-nvidia"],
      ["2026-12-14", "Yassamin Ansari, who led a push to impeach Hegseth, says Lutnick absolutely should be impeached.", "Semafor", "https://www.semafor.com/article/12/14/2026/some-democrats-float-impeaching-lutnick"],
      ["2026-12-04", "Senate Banking votes unanimously to authorize a subpoena for Lutnick's Dec 17 testimony.", "Axios", "https://www.axios.com/2026/12/04/senate-republicans-lutnick-nvidia-remove"],
    ],
  },
  {
    slug: "keith-sonderling", name: "Keith Sonderling", office: "Secretary of Labor", since: "April 2026",
    status: "none", resolutions: 0,
    blurb: "Took over after Lori Chavez-DeRemer resigned in April 2026. No articles of impeachment and no removal calls.",
    call: "No effort.",
  },
  {
    slug: "scott-turner", name: "Scott Turner", office: "Secretary of Housing and Urban Development", since: "February 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
  {
    slug: "sean-duffy", name: "Sean Duffy", office: "Secretary of Transportation", since: "January 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
  {
    slug: "chris-wright", name: "Chris Wright", office: "Secretary of Energy", since: "February 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls, though the canceled Energy grants are an exhibit in the Vought articles.",
    call: "No effort against Wright himself. The grant cancellations are charged to Vought.",
  },
  {
    slug: "doug-collins", name: "Doug Collins", office: "Secretary of Veterans Affairs", since: "February 2025",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
  {
    slug: "stephen-miller", name: "Stephen Miller", office: "White House Chief of Staff", since: "November 2026", rank: "Cabinet rank",
    status: "none", resolutions: 0,
    blurb: "Replaced Susie Wiles days after the midterms. Jeffries called the promotion a toxic brand of politics, but no articles have been filed. White House staff are not Senate confirmed, and whether a chief of staff is a civil officer subject to impeachment has never been tested.",
    call: "No effort, and the untested constitutional question makes him the least likely target even among critics.",
  },
  {
    slug: "lee-zeldin", name: "Lee Zeldin", office: "EPA Administrator", since: "January 2025", rank: "Cabinet rank",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
  {
    slug: "john-ratcliffe", name: "John Ratcliffe", office: "CIA Director", since: "January 2025", rank: "Cabinet rank",
    status: "none", resolutions: 0,
    blurb: "A participant in the March 2025 Signal chat, but the impeachment articles that grew out of it name Hegseth, not Ratcliffe. No articles and no removal calls.",
    call: "No effort.",
  },
  {
    slug: "jamieson-greer", name: "Jamieson Greer", office: "U.S. Trade Representative", since: "February 2025", rank: "Cabinet rank",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
  {
    slug: "mike-waltz", name: "Mike Waltz", office: "Ambassador to the United Nations", since: "September 2025", rank: "Cabinet rank",
    status: "none", resolutions: 0,
    blurb: "Set up the Signal chat that produced the first Hegseth articles, lost the national security adviser job over it, and was moved to the UN. No articles have ever named him.",
    call: "No effort. The accountability for the Signal leak has attached to Hegseth.",
  },
  {
    slug: "kelly-loeffler", name: "Kelly Loeffler", office: "SBA Administrator", since: "February 2025", rank: "Cabinet rank",
    status: "none", resolutions: 0,
    blurb: "No articles of impeachment and no removal calls from members of Congress.",
    call: "No effort.",
  },
];

/** Officials who already left, and what the House had against them when they went. */
export const GONE: { name: string; office: string; out: string; note: string }[] = [
  { name: "Kristi Noem", office: "Homeland Security", out: "Fired March 2026", note: "One impeachment resolution drew 187 cosigners, the most against any official in this administration, before Trump fired her over misuse of funds." },
  { name: "Pam Bondi", office: "Attorney General", out: "Fired April 2026", note: "Two impeachment resolutions with 9 cosigners, including Summer Lee's articles over the Epstein files, before Trump fired her over the same files." },
  { name: "Lori Chavez-DeRemer", office: "Labor", out: "Resigned April 2026", note: "No impeachment effort. Left on her own terms, the only one of the three who did." },
];

// ------------------------------------------------ the Hegseth Senate projection
// Same chamber as the Trump tracker, different defendant. Defaults: Democrats voted against confirming Hegseth and
// convict; Republicans voted to confirm him and acquit. The overrides below are where the two cases differ.
type Over = { pick?: Pick; tier?: Tier; note: string };
const OV: Record<string, Over> = {
  "Chuck Schumer": { tier: "stated", note: "Called for Hegseth to be fired after the Signal leak in March 2025, and has repeated the demand through the Iran war. As majority leader he would set the trial's rules." },
  "Tammy Duckworth": { tier: "stated", note: "A combat veteran who called Hegseth unqualified at his confirmation and demanded his resignation over the Signal leak." },
  "Mark Kelly": { tier: "stated", note: "The target of Article VI. After Kelly reminded troops they must refuse unlawful orders, the Pentagon threatened to recall him to active duty for prosecution and Hegseth ordered a Navy review of his remarks. Kelly had already called on Hegseth to resign over the Signal leak." },
  "Jack Reed": { tier: "high", note: "Top Democrat on Armed Services and the caucus lead on the war's civilian toll and the boat strikes. Joined Roger Wicker's call for an inspector general investigation of the Signal leak." },
  "Elissa Slotkin": { tier: "high", note: "Appeared alongside Mark Kelly in the refuse unlawful orders video that Hegseth answered with an investigation of Kelly." },
  "John Fetterman": { pick: "A", tier: "low", note: "Has backed the strikes and stood with the administration on Iran, and dismissed the impeachment push. Voted against confirming Hegseth, and his vote in a trial is the hardest Democratic call on this page." },
  "Lisa Murkowski": { pick: "C", tier: "high", note: "One of three Republicans who voted against confirming Hegseth, said she stood by that vote after the Signal leak, and voted to end the Iran war. The other two no votes, Collins and McConnell, are gone in January." },
  "Rand Paul": { pick: "C", tier: "low", note: "Our call. Voted for the Iran war powers resolution and has condemned strikes on boats whose crews got no due process. The closest Senate ally of Thomas Massie, who wrote the articles." },
  "John Thune": { pick: "C", tier: "low", note: "Our call. Convicting a secretary spares the president, and it would let Thune close the Iran chapter that cost him his majority without touching Trump. Voted to confirm Hegseth." },
  "John Curtis": { pick: "C", tier: "low", note: "Our call. Spent the fall of 2026 calling out the administration, and convicting a secretary is a far smaller step for a Republican than convicting the president. Voted to confirm Hegseth." },
  "Jerry Moran": { pick: "C", tier: "low", note: "Our call. A veterans advocate who acquitted Trump in 2021 only on jurisdiction, a reason that offers no cover for a sitting secretary. Voted to confirm Hegseth." },
  "Shelley Moore Capito": { pick: "C", tier: "low", note: "Our call. Acquitted Trump in 2021 only because he had left office. A secretary in office raises no such bar. Voted to confirm Hegseth." },
  "Mike Rounds": { pick: "C", tier: "low", note: "Our call. Sits on Armed Services and broke with Trump three times in 2026. Acquitted Trump in 2021 on jurisdiction alone. Voted to confirm Hegseth." },
  "Todd Young": { pick: "C", tier: "low", note: "Our call. A Marine veteran and institutionalist who acquitted Trump in 2021 on process grounds. War Powers Resolution counts are the kind of case he weighs on the merits. Voted to confirm Hegseth." },
  "John Boozman": { pick: "C", tier: "low", note: "Our call. Acquitted Trump in 2021 only on constitutional doubts about trying a former president, a reason that gives him no cover here. Voted to confirm Hegseth." },
  "John Hoeven": { pick: "C", tier: "low", note: "Our call. His 2021 acquittal rested on impeachment being for sitting officers. Hegseth is one. Voted to confirm Hegseth." },
  "Roger Wicker": { tier: "low", note: "Chairman of Armed Services. Demanded an inspector general investigation of the Signal leak within days and has pressed the Pentagon for answers on the strikes, but has not broken with Hegseth in public. The acquit vote most likely to move." },
  "Chuck Grassley": { tier: "low", note: "The Senate's longest serving institutionalist and its fiercest defender of inspectors general, which is where the Hegseth cases keep landing. Found the 2021 case against Trump wanting on the merits." },
  "Kevin Cramer": { tier: "low", note: "Sits on Armed Services. Called Trump's January 6 remarks reckless in 2021 and questioned the Nvidia intervention, but defends the Pentagon's mission." },
  "Minnesota appointee": { tier: "high", note: "A Democrat appointed to Amy Klobuchar's seat until a 2027 special election. Joins a caucus whose every member voted against confirming Hegseth." },
  "Tennessee appointee": { tier: "high", note: "A Republican appointed to Marsha Blackburn's seat." },
};

export const HEG: Senator[] = SENATORS.map((x) => {
  const o = OV[x.name];
  const base: Senator = x.party === "R"
    ? { ...x, pick: "A", tier: "high", note: x.isNew ? "Senator elect. A Trump ally." : "Voted to confirm Hegseth in January 2025." }
    : { ...x, pick: "C", tier: "high", note: x.isNew ? "Senator elect. Joins a caucus whose every member voted against confirming Hegseth in January 2025." : "Voted against confirming Hegseth in January 2025, as every Democrat did." };
  return o ? { ...base, ...o } : base;
});

/** The senators most likely to move the Hegseth count, in order. */
export const HEG_SWING = ["Lisa Murkowski", "Rand Paul", "Roger Wicker", "John Thune", "John Curtis", "Jerry Moran", "Shelley Moore Capito", "Mike Rounds", "Todd Young", "John Boozman", "John Hoeven", "Chuck Grassley", "Kevin Cramer", "John Fetterman"];
