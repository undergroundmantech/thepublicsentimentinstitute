import type { Metadata } from "next";
import ScrollStory from "@/app/onpoint/ui/ScrollStory";

// The scroll story for site system v4: every scroll scene in page order. Not for search engines.
export const metadata: Metadata = { title: "Scroll story", robots: { index: false, follow: false } };

export default function ScrollStoryPage() {
  return <ScrollStory />;
}
