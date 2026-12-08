import type { CSSProperties, ReactNode } from "react";
import Link from "@/app/components/Link";
import WorldStage from "@/app/components/world/WorldStage";
import type { WorldKey } from "@/app/components/world/media";
import { Roll } from "@/app/onpoint/ui/Motion";
import { Icon } from "@/app/onpoint/ui/Icons";

// The page header every page opens with, on the site system: a gold kicker with a line, a huge chrome headline
// with the key words in gold metal, and one lede. Under it, at most one row of actions and one stat strip.
// Numbers in the strip roll in with Roll and roll again when they change.
export type CrStatT = { k: string; v: number | string; d?: number; suffix?: string; prefix?: string; signed?: boolean; sub?: ReactNode; tone?: "d" | "r" | "gold" | "good" | "bad" | "vio" | "ink"; href?: string; color?: string };
export type CrAct = { href: string; label: ReactNode; primary?: boolean; ext?: boolean };
const TONE: Record<string, string | undefined> = { d: "var(--op-d2)", r: "var(--op-r2)", good: "var(--op-approve)", bad: "var(--op-disapprove)", gold: "var(--op-gold)" };
const fmt = (s: CrStatT) => (typeof s.v === "number" ? `${s.signed && s.v > 0 ? "+" : ""}${s.v.toFixed(s.d ?? 0)}` : s.v);

function Cell({ s }: { s: CrStatT }) {
  const color = s.color ?? TONE[s.tone ?? ""];
  const body = (
    <>
      <b className={typeof s.v === "string" && s.v.length > 9 ? "is-long" : undefined} style={color ? { color } : undefined}>{s.prefix}{typeof s.v === "string" && /[a-z]{3}/i.test(s.v) ? s.v : <Roll value={fmt(s)} />}{s.suffix ? <i>{s.suffix}</i> : null}</b>
      <span>{s.k}</span>
      {s.sub ? <small>{s.sub}</small> : null}
    </>
  );
  return s.href ? <Link href={s.href}>{body}</Link> : <div>{body}</div>;
}

/** One strip of two to four numbers. More than four are cut to four: a page gets one strip, not a wall of tiles. */
export function StatRow({ stats }: { stats: CrStatT[] }) {
  const list = stats.slice(0, 4);
  return <div className="op-statstrip op-statstrip--n" style={{ "--n": list.length } as CSSProperties}>{list.map((s) => <Cell key={s.k} s={s} />)}</div>;
}
/** kept for older callers: one cell on its own renders as a one column strip */
export function CrStat({ s }: { s: CrStatT; i?: number }) { return <StatRow stats={[s]} />; }

/** the key words of a headline, in gold metal */
export function Hi({ children }: { children: ReactNode }) { return <span className="op-goldtext">{children}</span>; }

export default function CrHero({ eyebrow, title, lede, meta, stats, actions, world, side, children, id, as = "h1" }: {
  eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; meta?: ReactNode; stats?: CrStatT[]; actions?: CrAct[]; pose?: string; world?: WorldKey;
  crumbs?: [string, string?][]; side?: ReactNode; children?: ReactNode; id?: string; as?: "h1" | "h2" | "div";
}) {
  const H = as;
  return (
    <header className="op-ph" id={id}>
      {world ? <WorldStage world={world} className="op-ph__world" eager /> : null}
      {eyebrow ? <p className="op-kicker op-ph__k">{eyebrow}</p> : null}
      <H className="op-ph__h">{title}</H>
      {lede ? <p className="op-ph__lede">{lede}</p> : null}
      {meta ? <p className="op-ph__meta">{meta}</p> : null}
      {actions?.length ? (
        <div className="op-ph__acts">
          {actions.slice(0, 3).map((a) => {
            const cls = a.primary ? "op-pillbtn" : "op-pillbtn op-pillbtn--line";
            const inner = <>{a.label}{a.primary ? <Icon name="arrow" /> : null}</>;
            return a.ext ? <a key={a.href} href={a.href} className={cls}>{inner}</a> : <Link key={a.href} href={a.href} className={cls}>{inner}</Link>;
          })}
        </div>
      ) : null}
      {children}
      {side ? <div className="op-ph__art">{side}</div> : null}
      {stats?.length ? <div className="op-ph__stats"><StatRow stats={stats} /></div> : null}
    </header>
  );
}
