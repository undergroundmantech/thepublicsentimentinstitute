import type { ReactNode } from "react";
import WorldGround from "@/app/components/world/WorldGround";

// Dec 8 2026: the map pages share the county field world behind their top. The registration consoles keep their own canvas.
export default function MapsLayout({ children }: { children: ReactNode }) {
  return <WorldGround world="county" only={["/maps", "/maps/electoral", "/maps/ballot-measures"]}>{children}</WorldGround>;
}
