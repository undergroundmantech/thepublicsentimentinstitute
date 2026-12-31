"use client";
// 2.5D war room presentation layer. Pure CSS transforms driven by a body
// class and two CSS variables. No game logic is touched: when the class is
// off, or on any reduced motion setting, the game renders exactly as before.
import { useEffect, useState } from "react";

const KEY = "c28wr";

export default function Wr25d() {
  const [on, setOn] = useState(true);

  useEffect(() => {
    let want = true;
    try { want = (localStorage.getItem(KEY) ?? "1") === "1"; } catch {}
    setOn(want);
  }, []);

  useEffect(() => {
    const b = document.body;
    b.classList.toggle("c28wr", on);
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch {}
    if (!on) { b.style.removeProperty("--wrx"); b.style.removeProperty("--wry"); return; }
    let raf = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX / window.innerWidth - 0.5;
      y = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        b.style.setProperty("--wrx", x.toFixed(3));
        b.style.setProperty("--wry", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); if (raf) cancelAnimationFrame(raf); };
  }, [on]);

  return (
    <button type="button" className="px-btn c28wr-toggle" onClick={() => setOn(!on)}
      title="Switch between the flat board and the 3D war room">
      <small>view</small>{on ? "War room: on" : "War room: off"}
    </button>
  );
}
