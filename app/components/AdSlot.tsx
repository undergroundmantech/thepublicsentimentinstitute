"use client";
// The sponsored stories grid above the footer. Nov 30 2026: it is now the page's one ad only when the page is allowed
// an ad and has not placed one of its own, so it never stacks on top of the ads in the page.
// It also keeps every link on the site from triggering a vignette, the full screen ad Google can show on a click,
// with the data-google-vignette="false" attribute AdSense documents for links.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AdUnit from "./AdUnit";
import { adCap, adsPlaced } from "@/app/lib/adPolicy";

function noVignettes() {
  const tag = () => document.querySelectorAll("a[href]:not([data-google-vignette])").forEach((a) => a.setAttribute("data-google-vignette", "false"));
  tag();
  let t = 0;
  const mo = new MutationObserver(() => { if (!t) t = window.setTimeout(() => { t = 0; tag(); }, 300); });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { mo.disconnect(); window.clearTimeout(t); };
}

export default function AdSlot() {
  const path = usePathname() || "/";
  const [show, setShow] = useState(false);
  useEffect(noVignettes, []);
  useEffect(() => {
    setShow(false); if (!adCap(path)) return;
    // wait for the page to place its own ads first
    const id = setTimeout(() => setShow(adsPlaced(path) === 0), 600);
    return () => clearTimeout(id);
  }, [path]);
  return show ? <AdUnit key={path} kind="multiplex" className="opp-ad-foot" /> : null;
}
