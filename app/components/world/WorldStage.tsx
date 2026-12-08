"use client";

import { useEffect, useRef, useState } from "react";
import { WORLDS, phoneCopy, type WorldKey } from "./media";
import "./world.css";

// One world ground. Poster first, always. The loop is fetched only when the stage is near the screen, the reader
// has not asked for reduced motion or data saving, and it fades up from the poster once it is really playing.
// Blend mode screen lays it on the navy ground, so black in the footage is simply the page.
export default function WorldStage({ world, className = "", eager = false }: { world: WorldKey; className?: string; eager?: boolean }) {
  const W = WORLDS[world];
  const box = useRef<HTMLDivElement | null>(null);
  const vid = useRef<HTMLVideoElement | null>(null);
  const [on, setOn] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!W.video || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); vid.current?.play().catch(() => {}); }
      else vid.current?.pause();
    }, { rootMargin: "240px" });
    io.observe(el);
    return () => io.disconnect();
  }, [W.video]);

  return (
    <div ref={box} className={`ws ws-${world}${live ? " ws-live" : ""}${className ? ` ${className}` : ""}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ws-poster" src={W.poster} alt="" width={W.w} height={W.h} loading={eager ? "eager" : "lazy"} decoding="async" />
      {W.video && on ? (
        <video ref={vid} className="ws-video" muted loop playsInline autoPlay preload="auto" onPlaying={() => setLive(true)} onError={() => setLive(false)}>
          <source src={W.video} media="(min-width: 768px)" type="video/mp4" />
          <source src={phoneCopy(W.video)} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
