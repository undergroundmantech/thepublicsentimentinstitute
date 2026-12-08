import type { ReactNode } from "react";
import CrRail from "@/app/components/cr/CrRail";
import { STATES } from "./data27";

// The 2027 desk: one rail over all three races. The pages sit on the plain navy grid, with no film behind them.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="opp g27-shell">
        <CrRail label="The 2027 desk" items={[["/2027", "All three races"], ...STATES.map((s) => [`/2027/${s.slug}`, s.name] as [string, string]), ["/2028", "On to 2028"]]} />
      </div>
      {children}
    </>
  );
}
