import Link from "@/app/components/Link";
import InceptionBadge, { hasBadge } from "./badge";
import "./nvi.css";

// The home page strip for On Point Polling's NVIDIA Inception membership. The badge shows on its white panel once NVIDIA's
// file is in public/brand/nvidia; until then the strip carries the program name in words. NVIDIA's legal line rides along.
export default function HomeInception() {
  return (
    <section className="wrap sec" aria-label="NVIDIA Inception program membership">
      <Link href="/nvidia-inception" className="nvi-home" data-ev="Home tile" data-ev-d='{"tile":"nvidia-inception"}'>
        {hasBadge() ? <InceptionBadge height={40} /> : <span className="nvi-mark">Member</span>}
        <span>
          <span className="t">On Point Polling is a member of the NVIDIA Inception program.</span>
          <span className="s" style={{ display: "block" }}>The forecast, the county models, Campaign 2028 and Political AI, built by an independent, nonpartisan pollster.</span>
          <small>© 2025 NVIDIA and the NVIDIA logo are trademarks and/or registered trademarks of NVIDIA Corporation in the U.S. and other countries.</small>
        </span>
        <span className="go">Read the announcement</span>
      </Link>
    </section>
  );
}
