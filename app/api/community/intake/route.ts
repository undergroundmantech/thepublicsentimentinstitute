// The consulting intake form. Every request is emailed to the research desk, and stored too when storage is set up.
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { putJson, storeReady } from "@/app/lib/community/store";
import { sendPlain } from "@/app/lib/community/mailer";

export const dynamic = "force-dynamic";
// every form on the site ends here, and this address is fixed so no setting can send a request anywhere else
const DESK = "pollster@onpointpolitics.us";
const F = ["name", "email", "org", "role", "need", "budget", "race", "when", "notes"] as const;
// the budget ranges the forms offer, and how the desk sorts each one. The label leads the subject line so the inbox can be filtered by it.
const TIER: Record<string, string> = { "Under $5,000": "Small", "$5,000 to $10,000": "Standard", "$10,000 to $15,000": "Priority", "$15,000 to $25,000": "Priority", "$25,000 or more": "Priority", "Not sure yet": "Budget open" };
export async function POST(req: Request) {
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true });
  const r = Object.fromEntries(F.map((k) => [k, String(b[k] ?? "").trim().slice(0, k === "notes" ? 5000 : 200)])) as Record<(typeof F)[number], string>;
  if (!r.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return NextResponse.json({ ok: false, error: "Add your name and a working email." }, { status: 400 });
  if (!r.need) return NextResponse.json({ ok: false, error: "Pick what you need." }, { status: 400 });
  const at = new Date().toISOString(); const id = at.slice(0, 10) + "-" + crypto.randomBytes(4).toString("hex");
  // the email is what counts; a copy is kept when storage is there, and a storage failure never blocks the email
  if (storeReady()) await putJson(`intake/${id}.json`, { ...r, at }).catch((e) => console.error(`intake ${id} not stored: ${e}`));
  const text = (TIER[r.budget] ? `lead: ${TIER[r.budget]}\n` : "") + F.map((k) => `${k}: ${r[k]}`).join("\n");
  const tag = TIER[r.budget] ? `[${TIER[r.budget]}, ${r.budget}] ` : r.budget ? `[${r.budget}] ` : "[No budget given] ";
  // internship applications, media requests and sample report readers come through the same form and get their own subject lines
  const kind = /^Internship application/.test(r.need) ? "[Internship] " : /^Media request/.test(r.need) ? "[Media] " : /^Sample report/.test(r.need) ? "[Sample report reader] " : "";
  const subject = kind ? `${kind}${r.need} from ${r.name}${r.org && kind !== "[Media] " ? `, ${r.org}` : ""}` : `${tag}Consulting request: ${r.need} from ${r.name}${r.org ? `, ${r.org}` : ""}`;
  const mailed = await sendPlain(DESK, subject, text, r.email).catch(() => "error");
  // a stored request nobody is told about is a lost request, so the visitor is asked to email instead
  if (mailed !== "sent") { console.error(`intake ${id} not emailed: ${mailed}`); return NextResponse.json({ ok: false, error: `We could not deliver your request to the desk. Email ${DESK} instead.` }, { status: 502 }); }
  return NextResponse.json({ ok: true, id });
}
