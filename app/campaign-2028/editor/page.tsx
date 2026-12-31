import type { Metadata } from "next";
import { seo } from "@/app/lib/seo";
import Editor from "./Editor";
import "../play.css";
import "../y28/play28.css";


export const metadata: Metadata = seo({
  title: "Campaign 2028 scenario editor: build your own candidate",
  description: "Build your own presidential candidate for Campaign 2028: party, home state, overall strength and fifteen issue positions from the On Point voter model. Save it, share the file, and play it in the game.",
  path: "/campaign-2028/editor",
  keywords: ["Campaign 2028 editor", "custom candidate", "election game scenario editor", "presidential election game"],
});

export default function Page() {
  return <div className={`opp pg`}><Editor /></div>;
}
