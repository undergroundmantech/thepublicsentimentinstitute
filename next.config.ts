import type { NextConfig } from "next";
import { redirects } from "./next.redirects";
import siteRoutes from "./site-routes.json";

// Site-v2 gate, the same check as SITE_V2 in app/lib/flags.ts (next.config
// can't import app code). The site defaults to v2 unless the env var says off.
const SITE_V2 = (process.env.NEXT_PUBLIC_SITE_V2 ?? "on") === "on";

const nextConfig: NextConfig = {
  // Oct 23 2026: two static page workers on small build machines, so no single worker holds every page in memory.
  // Vercel's build machines already run several.
  ...(process.env.VERCEL ? {} : { experimental: { cpus: 3, staticGenerationMaxConcurrency: 4 } }),
  // The early vote tracker falls back to the saved civicAPI snapshots when the live feed is down, so ship
  // them with the routes that read them.
  outputFileTracingIncludes: {
    // The recorder reads the tracked-race list and the forecast index from the deployment's files.
    "/api/intelligence/capture": ["./data/intelligence/states/priority15-2026-10-26.json", "./public/results/2026/index.json"],
    "/portal/intelligence": ["./data/intelligence/states/priority15-2026-10-26.json", "./public/results/2026/index.json"],
    "/portal/intelligence/history": ["./data/intelligence/history/frozen-forecasts.json.gz", "./data/intelligence/states/priority15-2026-10-26.json", "./public/results/2026/index.json"],
    "/api/race-history/[id]": ["./data/intelligence/history/frozen-forecasts.json.gz"],
  },
  // Force the flag into the bundler's define map even when the env var is
  // unset — an undefined NEXT_PUBLIC_* is not statically replaced, which
  // would keep both site versions in every client bundle.
  env: {
    // On Point Politics launches on the v2 site. Set NEXT_PUBLIC_SITE_V2=off to preview v1.
    NEXT_PUBLIC_SITE_V2: process.env.NEXT_PUBLIC_SITE_V2 ?? "on",
  },
  async rewrites() {
    // Race slug URLs: /results/2026-06-09/south-carolina-us-senate-republican-primary
    // and the /results/archive/<date>/<slug> form. The first segment is
    // constrained to an ISO date so these can NEVER swallow real routes such as
    // /results/race/<id> (which 404'd in production when the segment was
    // unconstrained) or /results/archive itself. Slugs that own a page win
    // anyway: rewrites are checked after the filesystem.
    //
    // v1 reads the slug off the pathname and renders the race, so it wants
    // /results. v2 has no per-race surface — the night board for that date is
    // where the race is read.
    const destination = SITE_V2 ? "/results/archive/:date" : "/results";
    return {
      // Dec 27 2026: the new site is static files in public. The home page is public/index.html and each page
      // address listed in site-routes.json is served from public/_p.
      beforeFiles: [
        { source: "/", destination: "/index.html" },
        ...(siteRoutes as string[]).map((r) => ({ source: `/${r}`, destination: `/_p/${r}.html` })),
      ],
      afterFiles: [
        { source: "/results/:date(\\d{4}-\\d{2}-\\d{2})/:slug", destination },
        { source: "/results/archive/:date(\\d{4}-\\d{2}-\\d{2})/:slug", destination },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return redirects;
  },
  // Nov 5 2026 cost cut: the forecast, results and early vote data files were served with max-age=0, so every page view
  // went back to the CDN for every file. Browsers now keep them five minutes and the CDN a day, refreshed in the background.
  async headers() {
    const data = [{ key: "Cache-Control", value: "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800" }];
    return [
      { source: "/forecast/:path(.*\\.json)", headers: data },
      { source: "/data/:path*", headers: data },
      { source: "/js/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" }] },
      { source: "/css/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" }] },
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/_p/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/results/:path(.*\\.json)", headers: data },
      { source: "/:file(earlyvote.*\\.json)", headers: data },
      { source: "/polls/:path(.*\\.json)", headers: data },
      // Nov 24 2026: the compressed data folders, cached the same way
      { source: "/forecast/:path(.*\\.json\\.gz)", headers: data },
    ];
  },
};

export default nextConfig;
