import { permanentRedirect } from "next/navigation";

// Dec 8 2026: the old consulting page folds into the services catalog, so the site has one sales funnel.
// next.redirects.ts carries the same redirect at the edge; this covers any path that reaches the page itself.
export default function Page() {
  permanentRedirect("/on-point-polling/services");
}
