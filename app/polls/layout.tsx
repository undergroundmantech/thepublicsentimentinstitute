import type { ReactNode } from "react";
import WorldGround from "@/app/components/world/WorldGround";
import PollsRail from "@/app/components/world/PollsRail";

// Dec 8 2026: the Polling Desk. Every polling page shares the Capitol world behind its top and one rail of rooms.
export default function PollsLayout({ children }: { children: ReactNode }) {
  return (
    <WorldGround world="capitol">
      <PollsRail />
      {children}
    </WorldGround>
  );
}
