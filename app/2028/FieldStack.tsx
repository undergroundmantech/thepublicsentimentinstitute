import Toon from "@/app/majority-tracker/Toon";
import { CardStack } from "@/app/onpoint/ui/Scroll";
import { CANDS } from "@/app/2028-presidential-candidates/data";
import { slugOf } from "@/app/2028-presidential-candidates/slug";
import { nomination } from "./data28";

// The front of the 2028 field as a card stack: the two likeliest nominees in each party by the model's nomination
// odds, each with the face the forecast pages use and a link to the candidate's page. Five or fewer cards, per the
// site system, and the full field stays below as a plain list.
const pct = (p: number) => (p > 0.99 ? "more than 99" : p < 0.01 ? "under 1" : String(Math.round(p * 100)));

export default function FieldStack({ per = 2 }: { per?: number }) {
  const nom = nomination();
  const pick = (["D", "R"] as const).flatMap((side) => nom[side].slice(0, per).map((x) => ({ ...x, side })));
  const cards = pick.map((x) => {
    const c = CANDS.find((q) => q.name === x.name);
    return {
      title: x.name,
      text: `${x.side === "D" ? "Democratic" : "Republican"} primary: ${pct(x.p)} in 100 to win the nomination in the On Point model.${c ? ` ${c.role}. ${c.note}` : ""}`,
      href: c ? `/2028-presidential-candidates/${slugOf(c.name)}` : undefined,
      art: <Toon name={x.name} side={x.side} size={280} uid={`fs${x.side}`} />,
    };
  });
  return <CardStack cards={cards} />;
}
