"use client";
import { usePathname } from "next/navigation";
import CrHero, { Hi, type CrStatT } from "@/app/components/cr/CrHero";
import { SandwichHero, ScrollFilm } from "@/app/onpoint/ui/Scroll";
import CrRail from "@/app/components/cr/CrRail";

// The 2028 desk band, December 2026: every 2028 page opens with the same film header and one rail of rooms, so the
// overview, both primaries, the general election, the Senate, the ticket builder, the map maker and all fifty state
// pages read as one desk. The numbers come from the layout on the server: the likeliest matchup in the live model.
export type Desk28 = { d: string; r: string; pD: number; evD: number; evR: number; nat: number; tip: string; tipName: string; dLead: string; rLead: string; dP: number; rP: number; margins: Record<string, number>; hrefs: Record<string, string> };
const ROOMS: [string, string][] = [["/2028", "Overview"], ["/2028/general", "General election"], ["/2028/primaries", "Primaries"], ["/2028/senate", "Senate"], ["/2028/ticket", "Pick a ticket"], ["/2028/map-maker", "Map maker"], ["/2028-presidential-candidates", "Candidates"], ["/polls/2028", "2028 polls"]];
const last = (n: string) => n.split(" ").slice(-1)[0];
const pct = (p: number) => (p > 0.99 ? ">99" : p < 0.01 ? "<1" : String(Math.round(p * 100)));
const mg = (m: number) => (Math.abs(m) < 0.05 ? "Even" : `${m < 0 ? "D" : "R"} +${Math.abs(m).toFixed(1)}`);

export default function Hero28({ desk }: { desk: Desk28 }) {
  const p = usePathname() || "/2028";
  const room = p === "/2028" ? "home" : p.startsWith("/2028/general") ? "general" : p.startsWith("/2028/primaries") ? "prim" : p.startsWith("/2028/senate") ? "senate" : p.startsWith("/2028/ticket") ? "ticket" : p.startsWith("/2028/map-maker") ? "map" : "state";
  const dWin = desk.pD >= 0.5;
  const base: CrStatT[] = [
    { k: "Likeliest matchup", v: `${last(desk.d)} v ${last(desk.r)}`, tone: "ink", sub: "by both nominations' odds", href: "/2028/general" },
    { k: `${dWin ? last(desk.d) : last(desk.r)} wins`, v: pct(dWin ? desk.pD : 1 - desk.pD), suffix: "%", tone: dWin ? "d" : "r", sub: `${dWin ? "Democrat" : "Republican"} favored`, href: "/2028" },
    { k: "Electoral votes", v: `${desk.evD} · ${desk.evR}`, tone: "gold", sub: "Democrat and Republican on the map · 270 to win" },
    { k: "Popular vote", v: mg(desk.nat), tone: desk.nat < 0 ? "d" : "r", sub: `tipping point: ${desk.tipName}`, href: `/2028/${desk.tip.toLowerCase()}` },
  ];
  const prim: CrStatT[] = [
    { k: "Democratic leader", v: last(desk.dLead), tone: "d", sub: `${pct(desk.dP)}% to win the nomination` },
    { k: "Republican leader", v: last(desk.rLead), tone: "r", sub: `${pct(desk.rP)}% to win the nomination` },
    base[0], base[1],
  ];
  const C: Record<string, { eye: string; title: React.ReactNode; lede: string; stats: CrStatT[]; acts: [string, string, boolean?][] }> = {
    general: { eye: "The 2028 desk · general election", title: <>Any matchup, <Hi>every state.</Hi></>, stats: base,
      lede: "Pick a Democrat and a Republican, add running mates, and the whole map reruns: electoral votes, the popular vote, the tipping point and every state's odds.",
      acts: [["/2028/ticket", "Build a full ticket", true], ["/2028", "Back to the overview"]] },
    prim: { eye: "The 2028 desk · the primaries", title: <>Two primaries, <Hi>every ballot.</Hi></>, stats: prim,
      lede: "Who wins each nomination with the whole field on every state's ballot. Take any candidate out and the race reruns in every state and county.",
      acts: [["/2028-presidential-candidates", "Meet the field", true], ["/polls/2028", "The 2028 polls"]] },
    senate: { eye: "The 2028 desk · the Senate", title: <>The 2028 <Hi>Senate map.</Hi></>, stats: base,
      lede: "Every Senate seat on the 2028 ballot, rated on the same model as the presidential race, with the top of the ticket pulling on each one.",
      acts: [["/2028", "The presidential forecast", true], ["/2028/general", "Change the matchup"]] },
    ticket: { eye: "The 2028 desk · the ticket builder", title: <>Build the <Hi>ticket.</Hi></>, stats: base,
      lede: "Choose a nominee and a running mate for each party and see what the pairing is worth, state by state.",
      acts: [["/2028/general", "Run it as a matchup", true], ["/play", "Play Campaign 2028"]] },
  };
  const c = C[room];
  if (room === "home") {
    return (
      <>
        <SandwichHero word="2028" kicker="On Point Politics · The 2028 desk" margins={desk.margins}
          lede={`One model for the whole cycle: both primaries, any matchup, every state down to the county. ${last(desk.d)} against ${last(desk.r)} is the likeliest race today.`}
          cta={{ href: "/2028/general", text: "Run any matchup" }} />
        <ScrollFilm title="Every state. Every rating." kicker={`The 2028 forecast · ${last(desk.d)} against ${last(desk.r)}`} margins={desk.margins} hrefs={desk.hrefs}
          names={{ D: last(desk.d), R: last(desk.r) }} win={{ name: dWin ? last(desk.d) : last(desk.r), p: dWin ? desk.pD : 1 - desk.pD, party: dWin ? "D" : "R" }}
          tally={{ D: desk.evD, R: desk.evR, note: "270 electoral votes to win" }}
          captions={["Start with every county.", "Roll them up to every state.", "Run it 20,000 times."]} />
        <CrRail label="The 2028 desk" items={ROOMS} />
      </>
    );
  }
  return (
    <>
      {c ? (
        <CrHero as="div"
          eyebrow={c.eye} title={c.title} lede={c.lede} stats={c.stats}
          actions={c.acts.map(([href, label, primary]) => ({ href, label, primary }))} />
      ) : null}
      <CrRail label="The 2028 desk" items={ROOMS} />
    </>
  );
}
