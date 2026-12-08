import type { ReactNode } from "react";
import WorldGround from "@/app/components/world/WorldGround";

// Dec 8 2026: the desk world sits behind the top of this page. The services page mounts the same world in its own hero.
export default function Layout({ children }: { children: ReactNode }) {
  return <WorldGround world="desk">{children}</WorldGround>;
}
