import type { ReactNode } from "react";
import WorldGround from "@/app/components/world/WorldGround";

// Dec 8 2026: the forecast pages share the Election Earth world behind their top.
export default function Layout({ children }: { children: ReactNode }) {
  return <WorldGround world="earth">{children}</WorldGround>;
}
