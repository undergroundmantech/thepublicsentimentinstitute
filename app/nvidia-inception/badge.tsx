import fs from "node:fs";
import path from "node:path";

// The NVIDIA Inception member badge, NVIDIA's own full color screen file, never redrawn. It renders only once the file from
// NVIDIA's badge pack sits at public/brand/nvidia/nvidia-inception-program-badge-rgb-for-screen.svg. The pack has no dark
// background version, so the badge always sits on a white panel, with clear space around it and smaller than the On Point logo.
export const BADGE = "/brand/nvidia/nvidia-inception-program-badge-rgb-for-screen.svg";
export const hasBadge = () => fs.existsSync(path.join(process.cwd(), "public", BADGE));

export default function InceptionBadge({ height = 56 }: { height?: number }) {
  if (!hasBadge()) return null;
  return (
    <span className="nvi-badge" style={{ padding: Math.round(height * 0.5) }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BADGE} alt="NVIDIA Inception Program member badge" height={height} style={{ height, width: "auto" }} />
    </span>
  );
}
