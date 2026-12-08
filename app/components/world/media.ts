// The worlds: one generated ground per page family. Stills and loops are mood only; every number, map and
// label on the site is live code drawn above them. A world ships poster first, then its loop fades up. The loop
// files are pulled into public/media/world at build time by scripts/fetch-media.mjs; if one is ever missing the
// poster simply carries the stage.
export type WorldKey = "globe" | "earth" | "capitol" | "desk" | "signal" | "ribbon" | "county" | "ring";

/** Every film ships twice: 1920 by 1080 for screens 768 wide and up, and this 1280 by 720 copy for phones. */
export const phoneCopy = (src: string) => src.replace(/\.mp4$/, "-720.mp4");

export const WORLDS: Record<WorldKey, { poster: string; video: string | null; w: number; h: number }> = {
  globe: { poster: "/media/world/globe.jpg", video: "/media/world/globe.mp4", w: 1920, h: 1074 },
  earth: { poster: "/media/world/earth.jpg", video: "/media/world/earth.mp4", w: 1920, h: 1074 },
  capitol: { poster: "/media/world/capitol.jpg", video: "/media/world/capitol.mp4", w: 1920, h: 1074 },
  desk: { poster: "/media/world/desk.jpg", video: "/media/world/desk.mp4", w: 1920, h: 624 },
  signal: { poster: "/media/world/signal.jpg", video: "/media/world/signal.mp4", w: 1920, h: 1074 },
  ribbon: { poster: "/media/world/ribbon.jpg", video: "/media/world/ribbon.mp4", w: 1920, h: 1074 },
  county: { poster: "/media/world/county.jpg", video: "/media/world/county.mp4", w: 1920, h: 1074 },
  ring: { poster: "/media/world/ring.jpg", video: "/media/world/ring.mp4", w: 1920, h: 1074 },
};
