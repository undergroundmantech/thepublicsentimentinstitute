"use client";

import { useEffect } from "react";
import "./siteopen.css";

// The opening animation. The head script (app/lib/openInit.ts) sets html[data-open] before first paint, so the
// curtain is already down when the page appears and there is no flash of the site first. The film is a generated
// Higgsfield animation of Pointy in front of the planet, with the real name set in type above it and a CSS
// curtain lift at the end. Its poster is the film's first frame, so a slow connection still opens on Pointy.
// The inline script after the markup starts the film at once, before React loads, and only on a visit that opens.
const OPEN_FILM = `(function(){try{if(!document.documentElement.hasAttribute("data-open"))return;var v=document.querySelector(".so-film");if(!v)return;v.addEventListener("playing",function(){v.classList.add("on")});var q=v.querySelectorAll("source");for(var i=0;i<q.length;i++){q[i].src=q[i].getAttribute("data-src")}v.load();var p=v.play();if(p&&p.catch)p.catch(function(){});}catch(e){}})();`;

export default function SiteOpen() {
  useEffect(() => {
    const d = document.documentElement;
    if (!d.hasAttribute("data-open")) return;
    const end = () => d.removeAttribute("data-open");
    // the film runs about 5.5 seconds from first paint; if hydration lands after that, clean up at once
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? performance.now();
    const t = window.setTimeout(end, Math.max(0, 5650 - (performance.now() - fcp)));
    const skip = () => { d.setAttribute("data-open", "skip"); window.setTimeout(end, 360); };
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });
    return () => { window.clearTimeout(t); window.removeEventListener("pointerdown", skip); window.removeEventListener("keydown", skip); };
  }, []);

  return (
    <div className="so" aria-hidden="true">
      <div className="so-grid" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="so-poster" src="/media/open.jpg" width={1920} height={1080} alt="" loading="lazy" decoding="async" />
      <video className="so-film" muted playsInline preload="none" suppressHydrationWarning>
        <source data-src="/media/open.mp4" media="(min-width: 768px)" type="video/mp4" suppressHydrationWarning />
        <source data-src="/media/open-720.mp4" type="video/mp4" suppressHydrationWarning />
      </video>
      <div className="so-scrim" />
      <div className="so-strip" />
      <div className="so-stage">
        <div className="so-word">
          <span><b>On Point</b></span>
          <span><b className="g">Politics</b></span>
        </div>
        <div className="so-tag">Every race. Every county.</div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: OPEN_FILM }} />
    </div>
  );
}
