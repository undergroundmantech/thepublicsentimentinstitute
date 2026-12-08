"use client";
// The polls home: the whole page is the analyst's whiteboard. Pick a tab, tap a state or a race, and the
// race opens on its own average page, drawn on the same board.
import { useState } from "react";
import PollRoom from "@/app/_polling/lib/PollRoom";
import { BOARD_GROUPS, type Board, type BoardGroup } from "@/app/_polling/lib/boardData";
import CrHero from "@/app/components/cr/CrHero";

export default function PollBoard({ board, initial, title, lede, sub = false }: { board: Board; initial: BoardGroup; title: React.ReactNode; lede: string; sub?: boolean }) {
  const [group, setGroup] = useState<BoardGroup>(initial);
  const groups = BOARD_GROUPS.map((g) => ({ id: g.id, label: g.label, count: board.items[g.id].length }));
  const office = group === "senate" ? "U.S. Senate" : group === "governor" ? "Governor" : group === "house" ? "U.S. House" : null;
  return (
    <div className={`opp pa wbpage${sub ? " op-anchor" : ""}`} id={sub ? "ph-board" : undefined}>
      {sub ? null : (
        <CrHero pose="magnifier" crumbs={[["Home", "/"], ["Polls", "/polls"], ["2028"]]} eyebrow="The Polling Desk · the 2028 board" title={title} lede={lede}
          stats={[
            { k: "2028 averages", v: board.items["2028"].length, tone: "gold", sub: "primaries and matchups" },
            { k: "National averages", v: board.items.national.length, tone: "ink", sub: "approval, generic ballot, mood" },
            { k: "Archive", v: board.items.archive.length, tone: "ink", sub: "primaries and past races" },
            { k: "Averages on the board", v: board.all.length, tone: "vio", sub: "one method for every race" },
          ]}
          actions={[{ href: "/polls/2028/democratic-primary", label: "Democratic primary", primary: true }, { href: "/polls/2028/republican-primary", label: "Republican primary" }, { href: "/2028", label: "The 2028 forecast" }]} />
      )}
      <PollRoom groups={groups} group={group} onGroup={(g) => setGroup(g as BoardGroup)} items={board.items[group]} allItems={board.all}
        activeId="" mapRows={office ? board.maps[group as "senate" | "governor" | "house"] : []} office={office}
        onMapPick={group === "house" ? () => {} : undefined} notes={group !== "house"}
        listTitle={group === "house" ? "Every polled district" : group === "national" ? "National averages" : group === "archive" ? "Primaries and past races" : "Every race"}
        active={null} intro={sub ? <><h2 className="wb-h2">{title}</h2><p>{lede}</p></> : undefined} />
    </div>
  );
}
