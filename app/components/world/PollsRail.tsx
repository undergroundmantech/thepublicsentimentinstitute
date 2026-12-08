"use client";

import { usePathname } from "next/navigation";
import Link from "@/app/components/Link";

// The Polling Desk rail: every polling room on one chip row, so the averages read as one show.
const ROOMS: [string, string][] = [
  ["/polls", "Overview"],
  ["/polls/approval", "Trump approval"],
  ["/polls/approval/vance", "Vance approval"],
  ["/polls/generic-ballot", "Generic ballot"],
  ["/polls/right-track", "Right track"],
  ["/polls/2028", "2028"],
  ["/polls/senate", "Senate"],
  ["/polls/house", "House"],
  ["/polls/governor", "Governor"],
  ["/polls/ratings", "Pollster ratings"],
  ["/polls/archive/2026", "2026 archive"],
];

export default function PollsRail() {
  const path = usePathname() ?? "";
  const cur = ROOMS.slice().sort((a, b) => b[0].length - a[0].length).find(([h]) => path === h || path.startsWith(`${h}/`))?.[0];
  return (
    <nav className="wr-rail" aria-label="Polling rooms">
      <span className="wr-k">Polling Desk</span>
      <div className="wr-chips">
        {ROOMS.map(([href, label]) => (
          <Link key={href} href={href} className={`wr-chip${cur === href ? " on" : ""}`} aria-current={cur === href ? "page" : undefined}>{label}</Link>
        ))}
      </div>
    </nav>
  );
}
