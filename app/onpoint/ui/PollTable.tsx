// The poll list under every average. Margins are leaned and colored by who leads. Gold Standard pollsters get the
// gold diamond, R leaning firms the lean tag, and excluded firms are struck through, per the site's average policy.
import { fmtMargin, partyOf } from "../lib/ratings";

export type PollRow = {
  dates: string; pollster: string; href?: string; sample?: string; pop?: "LV" | "RV" | "A";
  a: [string, number]; b: [string, number]; grade?: "gold" | "lean" | "out"; onPoint?: boolean;
};

export default function PollTable({ rows, caption }: { rows: PollRow[]; caption?: string }) {
  return (
    <div className="op-table-wrap">
      <table className="op-table">
        {caption ? <caption className="op-sr">{caption}</caption> : null}
        <thead><tr><th>Dates</th><th>Pollster</th><th className="n">Sample</th><th className="n">{rows[0]?.a[0] ?? "A"}</th><th className="n">{rows[0]?.b[0] ?? "B"}</th><th className="n">Margin</th></tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const aIsD = /dem|^d$/i.test(r.a[0]);
            const m = aIsD ? r.b[1] - r.a[1] : r.a[1] - r.b[1];
            return (
              <tr key={i} className={r.onPoint ? "is-op" : undefined}>
                <td className="op-mono" style={{ whiteSpace: "nowrap" }}>{r.dates}</td>
                <td>
                  <span className="who">{r.href ? <a href={r.href}>{r.pollster}</a> : r.pollster}</span>{" "}
                  {r.grade === "gold" ? <span className="op-grade op-grade--gold">Gold</span> : r.grade === "lean" ? <span className="op-grade op-grade--lean">R lean adj.</span> : r.grade === "out" ? <span className="op-grade op-grade--out">Excluded</span> : null}
                  {r.onPoint ? <> <span className="op-grade op-grade--gold">On Point</span></> : null}
                </td>
                <td className="n">{r.sample ?? ""} {r.pop ?? ""}</td>
                <td className="n">{r.a[1].toFixed(1)}</td>
                <td className="n">{r.b[1].toFixed(1)}</td>
                <td className="n"><span className="op-m" data-p={partyOf(m)}>{fmtMargin(m)}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
