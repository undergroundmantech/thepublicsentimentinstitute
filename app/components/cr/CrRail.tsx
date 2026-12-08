"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/app/components/Link";

// The in page rail on the site system: plain tabs on a hairline, sticky under the masthead. Items that start
// with # follow the scroll; items that are routes mark the current page.
export default function CrRail({ label = "On this page", items }: { label?: string; items: [string, string][] }) {
  const path = usePathname() ?? "";
  const [cur, setCur] = useState<string>("");
  useEffect(() => {
    const ids = items.map(([h]) => h).filter((h) => h.startsWith("#")).map((h) => h.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const on = () => {
      const y = window.scrollY + 170;
      let best = "";
      for (const el of els) if (el.getBoundingClientRect().top + window.scrollY <= y) best = el.id;
      setCur(best ? `#${best}` : "");
    };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [items]);
  const routeCur = items.map(([h]) => h).filter((h) => !h.startsWith("#")).sort((a, b) => b.length - a.length).find((h) => path === h || (h !== "/" && path.startsWith(`${h}/`)));
  return (
    <nav className="op-prail" aria-label={label}>
      <span className="op-prail__k">{label}</span>
      <div className="op-tabs">
        {items.map(([href, text]) => href.startsWith("#")
          ? <a key={href} href={href} aria-current={cur === href ? "page" : undefined}>{text}</a>
          : <Link key={href} href={href} aria-current={routeCur === href ? "page" : undefined}>{text}</Link>)}
      </div>
    </nav>
  );
}
