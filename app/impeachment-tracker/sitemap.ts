// The Impeachment Tracker's own sitemap, served at /impeachment-tracker/sitemap.xml. lastModified follows UPDATED in
// data.ts for the Trump page and CAB_UPDATED for the cabinet pages.
import type { MetadataRoute } from "next";
import { SITE } from "@/app/lib/seo";
import { UPDATED } from "./data";
import { CAB_UPDATED, OFFICIALS } from "./cabinet/cab";

export default function sitemap(): MetadataRoute.Sitemap {
  const at = (d: string) => new Date(d + "T12:00:00-05:00");
  return [
    { url: `${SITE.url}/impeachment-tracker`, lastModified: at(UPDATED), changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/impeachment-tracker/cabinet`, lastModified: at(CAB_UPDATED), changeFrequency: "daily", priority: 0.9 },
    ...OFFICIALS.map((o) => ({ url: `${SITE.url}/impeachment-tracker/cabinet/${o.slug}`, lastModified: at(CAB_UPDATED), changeFrequency: "weekly" as const, priority: o.status === "none" ? 0.5 : 0.7 })),
  ];
}
