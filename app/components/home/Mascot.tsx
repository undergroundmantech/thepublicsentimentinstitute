"use client";
// Pointy, the On Point mascot, December 2026: the 3D character from the opening film. Every pose is one of the
// matching renders in /media/pointy (same model, same light, same scale), and the walk is a 15 frame cycle played
// as a sprite. The component keeps the old API so every page that placed the drawn Pointy now gets the 3D one.
// The P on the disc reads left to right, so the figure is never mirrored: a left facing point is its own render.
import React from "react";
import { useSiteMode } from "@/app/lib/useSiteTheme";
import "./pointy.css";

export type Pose = "walk" | "idle" | "wave" | "point" | "cheer" | "think" | "sit";
export type Prop = "clipboard" | "megaphone" | "ballot" | "magnifier" | "chart" | "flag" | "pointer" | "none";
export type Render = "idle" | "wave" | "pointr" | "pointl" | "cheer" | "think" | "sit" | "clipboard" | "megaphone" | "magnifier" | "trophy" | "gavel" | "book" | "ballot" | "telescope";

export const POINTY_SRC = (r: Render) => `/media/pointy/${r}.webp`;
export const POINTY_WALK = "/media/pointy/walk.webp";
/** walk sprite: 15 cells of 290 by 260 */
export const WALK_FRAMES = 15;
export const WALK_RATIO = 290 / 260;

/** which render stands in for a pose and prop pair from the old drawn mascot */
export function renderFor(pose: Pose, prop: Prop, left?: boolean): Render {
  if (pose === "cheer") return "cheer";
  if (pose === "sit") return "sit";
  if (pose === "think") return prop === "magnifier" ? "magnifier" : "think";
  if (pose === "wave") return "wave";
  if (pose === "point") return prop === "megaphone" ? "megaphone" : left ? "pointl" : "pointr";
  if (prop === "megaphone") return "megaphone";
  if (prop === "magnifier") return "magnifier";
  if (prop === "clipboard" || prop === "chart") return "clipboard";
  return "idle";
}

/** the walking Pointy as a pure CSS sprite: no script, so it moves from first paint */
export function PointyWalk({ size = 96, className, still }: { size?: number | string; className?: string; still?: boolean }) {
  const h = typeof size === "number" ? `${size}px` : size;
  return <span className={`pty3-walk${still ? " still" : ""}${className ? ` ${className}` : ""}`} style={{ height: h, width: `calc(${h} * ${WALK_RATIO.toFixed(4)})` }} role="img" aria-label="Pointy, the On Point mascot, walking" />;
}

export default function Mascot({ size = 96, walking, pose, prop = "clipboard", look = 1, left, free, render, className, title }: { size?: number; free?: boolean; render?: Render; walking?: boolean; pose?: Pose; prop?: Prop; look?: number; left?: boolean; cap?: boolean; detective?: boolean; className?: string; title?: string }) {
  const p: Pose = render ? "idle" : pose ?? (walking ? "walk" : "idle");
  if (p === "walk") return <span className={`${free ? "" : "pty "}pty3 pose-walk${className ? ` ${className}` : ""}`} style={{ height: size }}><PointyWalk size={size} /></span>;
  const r = render ?? renderFor(p, prop, left ?? look < 0);
  return (
    <span className={`${free ? "" : "pty "}pty3 pose-${p}${className ? ` ${className}` : ""}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={POINTY_SRC(r)} width={size} height={size} alt={title ?? ""} aria-hidden={title ? undefined : true} loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

// kept for callers that inject the styles inline; the rules ship in pointy.css
export const MASCOT_CSS = "";

// Pointy as a page cameo: the mascot plus an optional speech bubble, placed by the parent with a class.
// Theme only: in Pro Dark and Pro Light the figure is never rendered, and a line that is not a .quip stays as a plain
// note (styled in modes.css). The server and first client render use Pro Dark, so a Pro page never flashes the figure.
export function Pointy({ pose = "wave", prop = "clipboard", size = 120, say, look = -1, className, flip }: { pose?: Pose; prop?: Prop; size?: number; say?: React.ReactNode; look?: number; cap?: boolean; detective?: boolean; className?: string; flip?: boolean }) {
  // the sketchbook look always has Pointy on the page, like the Theme mode
  const [sk, setSk] = React.useState(false);
  React.useEffect(() => { setSk(document.documentElement.hasAttribute("data-sk")); }, []);
  const themed = useSiteMode() === "themed" || sk;
  if (!themed && (!say || className?.split(/\s+/).includes("quip"))) return null;
  return (
    <div className={`pty-cameo${flip ? " flip" : ""}${className ? ` ${className}` : ""}`} data-say={say ? "" : undefined} aria-hidden={say ? undefined : true}>
      {say ? <div className="pty-say">{say}</div> : null}
      {themed ? <div className="pty-fig"><Mascot size={size} pose={pose} prop={prop} left={!!flip} look={look} /></div> : null}
    </div>
  );
}
