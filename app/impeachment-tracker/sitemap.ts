// The Impeachment Tracker's own sitemap, served at /impeachment-tracker/sitemap.xml. lastModified follows UPDATED in data.ts.
import type { MetadataRoute } from "next";
import { SITE } from "@/app/lib/seo";
import { UPDATED } from "./data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE.url}/impeachment-tracker`, lastModified: new Date(UPDATED + "T12:00:00-05:00"), changeFrequency: "daily", priority: 0.9 }];
}
