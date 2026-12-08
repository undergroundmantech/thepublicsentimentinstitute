"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import WorldStage from "./WorldStage";
import type { WorldKey } from "./media";

// A family ground: the world sits behind the top of every page in the family, full bleed, and fades into the
// drafting grid before the fold. `skip` lists path prefixes inside the family that keep their own look, and
// `only` names the exact pages that get the world when the rest of the family stays bare.
export default function WorldGround({ world, children, skip = [], only }: { world: WorldKey; children: ReactNode; skip?: string[]; only?: string[] }) {
  const path = usePathname() ?? "";
  const at = path.length > 1 ? path.replace(/\/$/, "") : path;
  const off = skip.some((p) => at.startsWith(p)) || (only ? !only.includes(at) : false);
  return (
    <div className={`wg wg-${world}`}>
      {off ? null : <WorldStage world={world} className="wg-stage" eager />}
      {children}
    </div>
  );
}
