import type { Metadata } from "next";
import Average from "../../Average";
import { avgById, avgMeta } from "../../seo";

// The 2028 House generic ballot: /polls/2028/generic-ballot
export const metadata: Metadata = avgMeta(avgById("generic-ballot-2028")!, "2028 generic congressional ballot polling average");
export default function Page() { return <Average id="generic-ballot-2028" />; }
