import type { Metadata } from "next";
import Gallery from "@/app/onpoint/ui/Gallery";

// The living style guide for site system v2. Not for search engines.
export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

export default function DesignSystemPage() {
  return <Gallery />;
}
