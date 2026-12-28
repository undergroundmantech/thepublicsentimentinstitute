// The consulting intake form. Every request is emailed to the research desk, and stored too when storage is set up.
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { putJson, storeReady } from "@/app/lib/community/store";
import { sendPlain } from "@/app/lib/community/mailer";

export const dynamic = "force-dynamic";
// every form on the site ends here, and this address is fixed so no setting can send a request anywhere else
const DESK = "pollster@onpointpolitics.us";
const F = ["name", "email", "org", "role", "race", "need", "budget", "when", "notes"] as const;
export async function POST(req: Request) {
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true });
  const r = Object.fromEntries(F.map((k) => [k, String(b[k] ?? "").trim().slice(0, k === "notes" ? 5000 : 200)])) as Record<(typeof F)[number], string>;
  if (!r.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return NextResponse.json({ ok: false, error: "Add your name and a working email." }, { status: 400 });
  if (!r.need) return NextResponse.json({ ok: false, error: "Pick what you need." }, { status: 400 });
  const at = new Date().toISOString(); const id = at.slice(0, 10) + "-" + crypto.randomBytes(4).toString("hex");
  // the email is what counts; a copy is kept when storage is there, and a storage failure never blocks the email
  if (storeReady()) await putJson(`intake/${id}.json`, { ...r, at }).catch((e) => console.error(`intake ${id} not stored: ${e}`));
  const text = F.map((k) => `${k}: ${r[k]}`).join("\n");
  const mailed = await sendPlain(DESK, `New consulting request: ${r.need} from ${r.name}${r.org ? `, ${r.org}` : ""}`, text, r.email).catch(() => "error");
  // a stored request nobody is told about is a lost request, so the visitor is asked to email instead
  if (mailed !== "sent") { console.error(`intake ${id} not emailed: ${mailed}`); return NextResponse.json({ ok: false, error: `We could not deliver your request to the desk. Email ${DESK} instead.` }, { status: 502 }); }
  return NextResponse.json({ ok: true, id });
}
