import type { ReactNode } from "react";
import Hero28 from "./Hero28";
import { featured, nomination } from "./data28";
import { STATE_NAME } from "@/app/lib/opp";
import "./x28.css";

// The 2028 model has its own home: the overview map, both primaries, the general election and the ticket builder.
export default function Layout28({ children }: { children: ReactNode }) {
  const pair = featured(1)[0], nom = nomination();
  const evD = pair.evMap;
  const desk = { d: pair.d, r: pair.r, pD: pair.pD, evD, evR: 538 - evD, nat: pair.nat, tip: pair.tip, tipName: STATE_NAME[pair.tip] ?? pair.tip, dLead: nom.D[0]?.name ?? "", rLead: nom.R[0]?.name ?? "", dP: nom.D[0]?.p ?? 0, rP: nom.R[0]?.p ?? 0,
    margins: Object.fromEntries(Object.entries(pair.st).map(([k, v]) => [k, v[0]])),
    hrefs: Object.fromEntries(Object.keys(pair.st).filter((k) => !k.includes("-")).map((k) => [k, `/2028/${k.toLowerCase()}`])) };
  return (
    <div className="opp x28 fx-dark">
      <Hero28 desk={desk} />
      {children}
    </div>
  );
}
