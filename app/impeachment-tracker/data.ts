// Impeachment Tracker: how every senator in the Senate that sits in January 2027 would vote if the House impeaches
// President Trump and the Senate holds a trial. Conviction takes two thirds of senators present, 67 of 100.
// Stated positions come from public statements; every other call is an On Point estimate and moves as senators speak.
// To update: edit the rows below and the UPDATED date. Totals, the gap and the best cases all recompute.

export type Pick = "C" | "A";
export type Party = "D" | "R" | "I";
export type Tier = "stated" | "high" | "med" | "low";
export type Senator = { name: string; last: string; st: string; party: Party; pick: Pick; tier: Tier; note: string; toon?: string; isNew?: boolean };

export const UPDATED = "2026-12-22";
/** The day the new Congress, and its Democratic House and Senate, is sworn in. */
export const SWORN_IN = "2027-01-03";
export const NEED = 67;
export const CAND: Record<Pick, { name: string; verb: string }> = {
  C: { name: "Convict", verb: "convict and remove" },
  A: { name: "Acquit", verb: "acquit" },
};
export const PARTY: Record<Party, string> = { D: "Democrat", R: "Republican", I: "Independent" };
export const TIER: Record<Tier, { label: string; short: string; estimate: boolean }> = {
  stated: { label: "Stated", short: "Stated", estimate: false },
  high: { label: "Estimate, high confidence", short: "High", estimate: true },
  med: { label: "Estimate, medium confidence", short: "Medium", estimate: true },
  low: { label: "Estimate, low confidence", short: "Low", estimate: true },
};
export const TIERS: Tier[] = ["stated", "high", "med", "low"];

const s = (name: string, st: string, party: Party, pick: Pick, tier: Tier, note: string, x: Partial<Senator> = {}): Senator => ({
  name, last: name.split(" ").slice(1).join(" "), st, party, pick, tier, note, ...x,
});
const V20 = "Voted to convict in both Trump trials, 2020 and 2021.";
const V21 = "Voted to convict in the 2021 trial.";
const A20 = "Voted to acquit in both Trump trials, 2020 and 2021.";
const A21 = "Voted to acquit in the 2021 trial.";
const H19 = "Voted to impeach Trump in the House in 2019 and 2021.";

export const SENATORS: Senator[] = [
  // ------------------------------------------------ the Democratic caucus, 56
  s("Ed Markey", "MA", "D", "C", "stated", "The House must pass articles of impeachment and the Senate must convict and remove the president, on X, April 2026. " + V20),
  s("Chris Murphy", "CT", "D", "C", "stated", "Called for Trump's removal over his threats against Iran, April 2026: no president in full command of their faculties would promise to eradicate an entire civilization. " + V20),
  s("Ron Wyden", "OR", "D", "C", "stated", "Called for impeachment or the 25th Amendment, April 2026. " + V20),
  s("Andy Kim", "NJ", "D", "C", "stated", "I certainly think the president should be removed. He's unfit for office, Fox News Digital, April 9 2026. " + H19),
  s("Jon Ossoff", "GA", "D", "C", "high", "His misconduct has already exceeded any prior standard for impeachment, CNN Oct 26 2026, and he would weigh articles as a juror. Said in 2025 he strongly supported impeachment. " + V21),
  s("Chuck Schumer", "NY", "D", "C", "high", "Reelected leader Dec 1 and said Dec 6 he will not run again in 2028. Has not endorsed the calls for impeachment, preferring war powers votes and investigations. " + V20),
  s("Sheldon Whitehouse", "RI", "D", "C", "high", "Called the push for removal not realistic in April 2026, a judgment on the votes, not the merits. " + V20),
  s("Bernie Sanders", "VT", "I", "C", "high", V20),
  s("Elizabeth Warren", "MA", "D", "C", "high", "Incoming Banking chair, leading the Nvidia and export control probe. " + V20),
  s("Chris Van Hollen", "MD", "D", "C", "high", "Ran against Schumer for leader as the voice of a harder line on Trump. " + V20),
  s("Jeff Merkley", "OR", "D", "C", "high", V20),
  s("Martin Heinrich", "NM", "D", "C", "high", V20),
  s("Cory Booker", "NJ", "D", "C", "high", V20),
  s("Richard Blumenthal", "CT", "D", "C", "high", V20),
  s("Kirsten Gillibrand", "NY", "D", "C", "high", V20),
  s("Mazie Hirono", "HI", "D", "C", "high", V20),
  s("Brian Schatz", "HI", "D", "C", "high", V20),
  s("Tammy Duckworth", "IL", "D", "C", "high", V20),
  s("Tammy Baldwin", "WI", "D", "C", "high", V20),
  s("Patty Murray", "WA", "D", "C", "high", V20),
  s("Maria Cantwell", "WA", "D", "C", "high", V20),
  s("Jack Reed", "RI", "D", "C", "high", V20),
  s("Chris Coons", "DE", "D", "C", "high", V20),
  s("Tim Kaine", "VA", "D", "C", "high", V20),
  s("Mark Warner", "VA", "D", "C", "high", V20),
  s("Michael Bennet", "CO", "D", "C", "high", V20),
  s("Alex Padilla", "CA", "D", "C", "high", V21),
  s("Raphael Warnock", "GA", "D", "C", "high", V21),
  s("John Hickenlooper", "CO", "D", "C", "high", V21),
  s("Ben Ray Luján", "NM", "D", "C", "high", "Voted to impeach Trump in the House in 2019, then to convict in the Senate in 2021."),
  s("Adam Schiff", "CA", "D", "C", "high", "Lead House manager in the first impeachment trial, 2020. Voted to impeach Trump in 2019 and 2021."),
  s("Sherrod Brown", "OH", "D", "C", "high", "Back in the Senate in January after beating Jon Husted. " + V20, { isNew: true }),
  s("Peter Welch", "VT", "D", "C", "high", H19),
  s("Elissa Slotkin", "MI", "D", "C", "high", "A national security moderate. " + H19),
  s("Ruben Gallego", "AZ", "D", "C", "high", H19),
  s("Lisa Blunt Rochester", "DE", "D", "C", "high", H19),
  s("Abdul El-Sayed", "MI", "D", "C", "high", "Senator elect. Ran as a progressive against the Trump agenda and backed Van Hollen for leader.", { isNew: true }),
  s("Peggy Flanagan", "MN", "D", "C", "high", "Senator elect. Ran as a progressive and backed Van Hollen for leader.", { isNew: true }),
  s("Juliana Stratton", "IL", "D", "C", "high", "Senator elect from a safe Democratic state who wanted new leadership.", { isNew: true }),
  s("Catherine Cortez Masto", "NV", "D", "C", "med", "Swing state senator who has kept away from the impeachment talk. " + V20),
  s("Jacky Rosen", "NV", "D", "C", "med", "Swing state senator who has kept away from the impeachment talk. " + V20),
  s("Maggie Hassan", "NH", "D", "C", "med", "A moderate. " + V20),
  s("Mark Kelly", "AZ", "D", "C", "med", "A moderate who has clashed with the Pentagon under Hegseth. " + V21),
  s("Angus King", "ME", "I", "C", "med", "Weighs each case on its own. " + V20),
  s("Angela Alsobrooks", "MD", "D", "C", "med", "No public position. Votes with leadership."),
  s("Chris Pappas", "NH", "D", "C", "med", "Senator elect. " + H19 + " Voted present with Democratic leaders on the forced House votes in 2025 and 2026.", { isNew: true }),
  s("Troy Jackson", "ME", "D", "C", "med", "Senator elect who beat Susan Collins. A populist from a split state who wanted new leadership.", { isNew: true }),
  s("James Talarico", "TX", "D", "C", "med", "Senator elect who beat Ken Paxton in Texas, a state Trump carried by 14.", { isNew: true }),
  s("Roy Cooper", "NC", "D", "C", "med", "Senator elect and former governor from a Trump state. A cautious moderate recruited by Schumer.", { isNew: true }),
  s("Annie Andrews", "SC", "D", "C", "med", "Senator elect who won South Carolina, a deep Trump state.", { isNew: true }),
  s("Mary Peltola", "AK", "D", "C", "med", "Senator elect who beat Dan Sullivan. Works across the aisle in a Trump state.", { isNew: true }),
  s("Josh Turek", "IA", "D", "C", "med", "Senator elect from Iowa, a Trump state.", { isNew: true }),
  s("Kelly Morrison", "MN", "D", "C", "high", "Named Dec 21 by Amy Klobuchar to fill her seat once Klobuchar is sworn in as governor on Jan 4, and serves until a special election on Nov 2 2027. In the House she voted against killing impeachment in December 2025 and September 2026.", { toon: "Generic appointee", isNew: true }),
  s("Adam Hamilton", "KS", "D", "C", "low", "Senator elect and a moderate from Kansas, a deep Trump state. Said in the campaign he would not back Schumer.", { isNew: true }),
  s("Scott Colom", "MS", "D", "C", "low", "Senator elect from Mississippi, the reddest state a Democrat flipped, after a race decided by a sliver.", { isNew: true }),
  s("John Fetterman", "PA", "D", "A", "low", "Said calls to impeach Trump over the Iran strikes were not going anywhere, June 2025, and warned Van Hollen's bid could push him out of the party. The likeliest Democrat to break."),

  // ------------------------------------------------ the Republican conference, 44
  // Republicans we project to convict. In 2021 most Republicans who acquitted said the Senate could not try a president who had
  // already left office. A trial of a sitting president removes that reason, so senators who criticized Trump on the merits then,
  // and who have broken with him in 2026, are the ones we move. Every one of these is our estimate, not a stated position.
  s("Lisa Murkowski", "AK", "R", "C", "med", "The only Republican left who voted to convict in 2021. Called for an end to the Iran war and has voted with Democrats to limit Trump's war powers; Trump said she should never be elected again."),
  s("John Thune", "SD", "R", "C", "low", "Our call. After the 2021 trial he said what Trump did to disrupt the peaceful transfer of power was inexcusable, and that he acquitted only because Trump had left office and impeachment exists to remove a president. In 2026 he faulted Trump's taxpayer funded ads, and Trump blamed the Thune led Senate for stalling his agenda. " + A20),
  s("John Curtis", "UT", "R", "C", "low", "Our call. Called a Russian oligarch paying for Donald Trump Jr.'s wedding party corruption and asked Judiciary to investigate, demanded to know who in government vouched for Jensen Huang's return at Nvidia, and faulted Trump's rescissions and taxpayer funded ads, all in fall 2026. Voted against impeaching Trump in the House in 2019 and 2021."),
  s("Jerry Moran", "KS", "R", "C", "low", "Our call. Said in 2021 that Trump was wrong to keep spreading claims of widespread fraud, and acquitted on the ground that impeachment is for a sitting president. " + A20),
  s("Shelley Moore Capito", "WV", "R", "C", "low", "Our call. Acquitted in 2021 only because Trump had left office: impeachment is meant to remove an officeholder, not a private citizen. A pragmatic dealmaker Democrats see as a partner. " + A20),
  s("Mike Rounds", "SD", "R", "C", "low", "Our call. Broke with Trump in 2026 on taxpayer funded ads, a clawback of nearly $1 billion Congress approved and foreign beef imports. Acquitted in 2021 only on jurisdiction, and Trump attacked him in 2022 for saying the 2020 election was fair. " + A20),
  s("Todd Young", "IN", "R", "C", "low", "Our call. Acquitted in 2021 on jurisdiction and process, calling the trial improper under the present circumstances. A CHIPS Act architect who works with Democrats, though he faces a red state primary in 2028. " + A20),
  s("John Boozman", "AR", "R", "C", "low", "Our call. Said in 2021 that Trump bears some responsibility for January 6, and acquitted only because he found the trial of a former president lacking constitutional legitimacy. " + A20),
  s("John Hoeven", "ND", "R", "C", "low", "Our call. Said in 2021 Trump should not have encouraged the January 6 protest, and acquitted only because impeachment exists to remove a sitting president. " + A20),
  // the rest of the conference
  s("Chuck Grassley", "IA", "R", "A", "low", "Said in 2021 that the verdict does not excuse Trump's conduct and that presidents bear responsibility for what they inspire, but also faulted the House case on the merits. " + A20),
  s("Kevin Cramer", "ND", "R", "A", "low", "Called Trump's January 6 remarks reckless in 2021 but found no impeachable offense. Sharply criticized Huang's Trump brokered return at Nvidia as a national security risk, Nov 2026. " + A20),
  s("Rand Paul", "KY", "R", "A", "med", "Has voted with Democrats on Iran war powers and against Trump's tariffs, but forced the 2021 vote calling the trial unconstitutional. " + A20),
  s("Pete Ricketts", "NE", "R", "A", "med", "Said Huang's behavior does not support reinstatement after Trump intervened at Nvidia, Nov 2026. Beat Dan Osborn in November."),
  s("John Kennedy", "LA", "R", "A", "med", "Tells voters the Iran war is the main reason inflation came back, fall 2026. Called the 2021 case not even close on the merits. " + A20),
  s("James Lankford", "OK", "R", "A", "med", "A dealmaker whose 2024 border bill Trump sank. Acquitted in 2021 on jurisdiction alone. Rarely breaks party lines. " + A20),
  s("Mike Lee", "UT", "R", "A", "high", "Said in 2021 no one can condone Trump's words and actions on January 6, but that they fell short of incitement. A close ally since. " + A20),
  s("Jim Justice", "WV", "R", "A", "high", "Faulted Republican messaging on the economy and the Iran war in 2026. A Trump ally."),
  s("Tim Scott", "SC", "R", "A", "high", "As Banking chair he called Huang to testify Dec 3. No public criticism of Trump. " + A20),
  s("John Barrasso", "WY", "R", "A", "high", "The Republican whip. Defended the Iran war, April 2026. " + A20),
  s("Roger Wicker", "MS", "R", "A", "high", "Top Republican on Armed Services. Acquitted in 2021 on jurisdiction alone. " + A20),
  s("Mike Crapo", "ID", "R", "A", "high", "Acquitted in 2021 on jurisdiction and due process. " + A20),
  s("Jim Risch", "ID", "R", "A", "high", "Reelected in November. Acquitted in 2021 on jurisdiction alone. " + A20),
  s("Deb Fischer", "NE", "R", "A", "high", "Acquitted in 2021 on jurisdiction and due process. " + A20),
  s("Rick Scott", "FL", "R", "A", "high", "Called the 2021 trial unconstitutional. " + A20),
  s("Tom Cotton", "AR", "R", "A", "high", "Reelected in November. No statement on his 2021 vote. " + A20),
  s("Josh Hawley", "MO", "R", "A", "high", "A populist who works with Democrats on health care and AI, but a firm Trump ally on impeachment. " + A20),
  s("Ted Cruz", "TX", "R", "A", "high", "Argued in 2021 that Trump did not urge anyone to violence. " + A20),
  s("Ron Johnson", "WI", "R", "A", "high", A20),
  s("Katie Britt", "AL", "R", "A", "high", "A close Trump ally."),
  s("Barry Moore", "AL", "R", "A", "high", "Senator elect. Voted against impeaching Trump in the House in 2021 and to kill all three forced votes in 2025 and 2026.", { isNew: true }),
  s("Ashley Moody", "FL", "R", "A", "high", "Won the special election in November. A Trump ally appointed to Marco Rubio's seat."),
  s("Jim Banks", "IN", "R", "A", "high", "Voted against impeaching Trump in the House in 2019 and 2021."),
  s("Andy Barr", "KY", "R", "A", "high", "Senator elect for Mitch McConnell's seat. Voted against impeaching Trump in 2019 and 2021, and to kill the forced votes in 2025 and 2026.", { isNew: true }),
  s("Julia Letlow", "LA", "R", "A", "high", "Senator elect. Beat Bill Cassidy, who voted to convict in 2021, in the May primary with Trump's backing.", { isNew: true }),
  s("Eric Schmitt", "MO", "R", "A", "high", "A Trump ally."),
  s("Tim Sheehy", "MT", "R", "A", "high", "A Trump ally."),
  s("Kurt Alme", "MT", "R", "A", "high", "Senator elect for Steve Daines's seat. Trump's U.S. attorney for Montana in his first term.", { isNew: true }),
  s("Ted Budd", "NC", "R", "A", "high", "Voted against impeaching Trump in the House in 2019 and 2021."),
  s("Bernie Moreno", "OH", "R", "A", "high", "A Trump ally."),
  s("Kevin Hern", "OK", "R", "A", "high", "Senator elect. Voted against impeaching Trump in the House in 2019 and 2021, and to kill the forced votes in 2025 and 2026.", { isNew: true }),
  s("Dave McCormick", "PA", "R", "A", "high", "A Trump ally."),
  s("Bill Hagerty", "TN", "R", "A", "high", "Reelected in November. A close Trump ally and his former ambassador to Japan. " + A21),
  s("Tennessee appointee", "TN", "R", "A", "high", "Marsha Blackburn, who voted to acquit in 2020 and 2021, becomes governor in January. A Republican is appointed to her seat.", { toon: "Generic appointee", isNew: true }),
  s("Harriet Hageman", "WY", "R", "A", "high", "Senator elect for Cynthia Lummis's seat. Beat Liz Cheney with Trump's backing in 2022.", { isNew: true }),
];

/** Where an impeachment stands in the House. Newest first: date, what happened, the source and its link. */
export const HOUSE: [string, string, string, string][] = [
  ["2027-01-03", "Democrats take over the House. Jamie Raskin is in line to chair the Judiciary Committee, where articles would start.", "Politico via Yahoo", "https://www.yahoo.com/news/politics/articles/house-democrats-wary-ways-impeaching-094500375.html"],
  ["2026-12-10", "Steve Cohen reads 26 articles of impeachment on the House floor as a privileged notice. The House has not voted on them.", "Rep. Steve Cohen", "https://cohen.house.gov/media-center/press-releases/congressman-cohen-reads-his-articles-impeachment-against-trump-house"],
  ["2026-12-09", "The Republican House tables Al Green's fourth set of articles, 232 to 149, with 44 voting present. Eighteen Democrats vote to table.", "Congress.gov", "https://www.congress.gov/bill/119th-congress/house-resolution/1690/all-info"],
  ["2026-09-24", "Steve Cohen introduces comprehensive articles of impeachment.", "Impeach Trump Again tracker", "https://www.impeachtrumpagain.org/tracker"],
  ["2026-09-15", "The Republican House tables Al Green's third set of articles, 232 to 147.", "House Clerk via Impeach Trump Again", "https://www.impeachtrumpagain.org/tracker"],
  ["2025-12-11", "The House tables Green's second set, 237 to 140, with Democratic leaders voting present.", "The Hill", "https://thehill.com/homenews/house/5644815-al-green-trump-impeachment-articles/"],
  ["2025-06-24", "The House tables Green's first articles, 344 to 79.", "Impeach Trump Again tracker", "https://www.impeachtrumpagain.org/tracker"],
];

/** The latest, newest first: date, what happened, the source and its link. */
export const NEWS: [string, string, string, string][] = [
  ["2026-12-21", "Amy Klobuchar names Rep. Kelly Morrison to her Senate seat. Morrison voted against killing impeachment in the House in December 2025 and September 2026.", "AP", "https://apnews.com/4b46baf00e89d047188cf4fd82796270"],
  ["2026-12-17", "Congress overrides Trump's veto of the second Epstein files bill, 415 to 5 in the House and 98 to 1 in the Senate. It is the first override of his second term, and Tommy Tuberville is the only senator to side with him.", "NPR", "https://www.npr.org/2026/12/17/nx-s1-6083878/donald-trump-jeffrey-epstein"],
  ["2026-12-10", "Steve Cohen reads 26 articles of impeachment on the House floor, a speech of one hour and 46 minutes.", "Rep. Steve Cohen", "https://cohen.house.gov/media-center/press-releases/congressman-cohen-reads-his-articles-impeachment-against-trump-house"],
  ["2026-12-09", "The House tables Al Green's fourth impeachment resolution, 232 to 149 with 44 voting present. Democratic leaders vote present.", "CBS News", "https://www.cbsnews.com/news/house-trump-impeachment-al-green/"],
  ["2026-12-06", "Chuck Schumer says he will not seek reelection in 2028 and will serve the next two years as majority leader.", "Reuters", "https://www.reuters.com/world/us/senator-chuck-schumer-retire-2028-nyt-reports-2026-12-06"],
  ["2026-12-03", "Al Green gives notice of a fourth privileged impeachment resolution against Trump, built on the Iran war and quoting Hegseth and Rubio. It would force another floor vote in the lame duck Republican House.", "Congressional Record", "https://www.govinfo.gov/content/pkg/CREC-2026-12-03/html/CREC-2026-12-03-pt1-PgH6530.htm"],
  ["2026-12-01", "Senate Democrats reelect Chuck Schumer as leader, 38 to 12. The caucus that would sit as jurors holds 56 seats.", "The Hill", "https://thehill.com/homenews/senate/6251171-schumer-wins-senate-democrat-leader-van-hollen/"],
  ["2026-11-23", "Trump says he convinced Nvidia's board to reinstate Jensen Huang. Republican senators John Curtis, Pete Ricketts and Kevin Cramer publicly question the move.", "ABC News", "https://abcnews.com/Politics/republicans-condemn-jensen-huangs-reinstatement-nvidia-after-trump/story?id=138384161"],
  ["2026-11-30", "Top Democrats say impeaching Trump is not the move right now. The call will likely fall to Hakeem Jeffries as speaker.", "The New Republic", "https://newrepublic.com/post/218419/top-democrats-impeaching-trump-not-priority"],
  ["2026-11-24", "Bill Kristol predicts Trump is impeached and removed in 2027. That takes 11 Republican senators, and only Murkowski and Curtis are open critics.", "Mediaite", "https://www.mediaite.com/media/news/the-bulwarks-bill-kristol-predicts-11-gop-senators-will-flip-on-trump-and-vote-to-remove-him-from-office-next-year/"],
  ["2026-11-16", "House Democrats are open to impeachment but wary of a rush job. Jeffries says nothing is ruled in or out. Gregory Meeks says no: you don't indict if you can't convict.", "Politico via Yahoo", "https://www.yahoo.com/news/politics/articles/house-democrats-wary-ways-impeaching-094500375.html"],
  ["2026-11-03", "Democrats flip nine Senate seats, beating Susan Collins among others, for a 56 to 44 majority. Conviction would need 11 Republicans.", "On Point Politics results", "/results/2026"],
  ["2026-10-26", "Jon Ossoff says Trump's misconduct has exceeded any prior standard for impeachment and he would weigh articles as a juror.", "Katie Couric Media, citing CNN", "https://katiecouric.com/news/politics-and-policy/could-democrats-impeach-trump-again/"],
  ["2026-10-05", "Republicans in safe seats start breaking with Trump: Kennedy blames the Iran war for inflation, Thune and Rounds fault taxpayer funded ads, and Curtis calls a Russian oligarch's payment for Trump Jr.'s wedding party corruption.", "The Washington Sun", "https://www.washingtonsun.com/congress/republicans-red-states-break-with-trump"],
  ["2026-06-24", "The Senate passes the Iran war powers resolution as Murkowski, Collins, Cassidy and Rand Paul break with Trump.", "The Washington Post", "https://www.washingtonpost.com/politics/2026/06/24/4-republican-senators-who-voted-war-powers-resolution-breaking-with-trump/"],
  ["2026-05-26", "Ken Paxton ousts John Cornyn in the Texas runoff, then loses to James Talarico in November, so Cornyn leaves the Senate in January.", "Texas Tribune", "https://www.texastribune.org/2026/05/26/john-cornyn-texas-senator-paxton-maga-loss-legacy/"],
  ["2026-05-16", "Bill Cassidy, who voted to convict in 2021, loses his Louisiana primary to Trump backed Julia Letlow.", "NPR", "https://www.npr.org/2026/05/16/nx-s1-5824533/bill-cassidy-lost-louisiana-primary-letlow-trump"],
  ["2026-04-09", "Andy Kim calls Trump unfit and backs removal, joining Chris Murphy, Ed Markey and Ron Wyden.", "Fox News Digital", "https://www.foxnews.com/politics/senate-dem-accuses-trump-being-unfit-office-joins-growing-call-impeach-oust-president"],
];

/** Senators most likely to move the count, in order. */
export const SWING = ["Lisa Murkowski", "John Thune", "John Curtis", "Jerry Moran", "Shelley Moore Capito", "Mike Rounds", "Todd Young", "John Boozman", "John Hoeven", "Chuck Grassley", "Kevin Cramer", "John Fetterman", "Scott Colom", "Adam Hamilton"];

export function tally(list: Senator[] = SENATORS) {
  const n = (p: Pick, f: (x: Senator) => boolean = () => true) => list.filter((x) => x.pick === p && f(x)).length;
  const C = n("C"), A = n("A");
  const lowC = n("C", (x) => x.tier === "low"), lowA = n("A", (x) => x.tier === "low");
  const rC = n("C", (x) => x.party === "R"), dA = n("A", (x) => x.party !== "R");
  const firm = (p: Pick) => n(p, (x) => !TIER[x.tier].estimate);
  const dems = list.filter((x) => x.party !== "R").length, reps = list.length - dems;
  return { total: list.length, C, A, lowC, lowA, bestC: C + lowA, bestA: A + lowC, short: Math.max(0, NEED - C), rC, dA, firmC: firm("C"), firmA: firm("A"), dems, reps, rNeed: NEED - dems };
}
