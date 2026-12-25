// The consulting intake form. Each request is stored and, when Resend is set up, emailed to the desk.
import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { putJson, storeReady } from "@/app/lib/community/store";
import { sendPlain } from "@/app/lib/community/mailer";

export const dynamic = "force-dynamic";
const F = ["name", "email", "org", "role", "race", "need", "budget", "when", "notes"] as const;
export async function POST(req: Request) {
  if (!storeReady()) return NextResponse.json({ ok: false, error: "The form is not switched on yet. Email pollster@onpointpolitics.us instead." }, { status: 503 });
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true });
  const r = Object.fromEntries(F.map((k) => [k, String(b[k] ?? "").trim().slice(0, k === "notes" ? 5000 : 200)])) as Record<(typeof F)[number], string>;
  if (!r.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return NextResponse.json({ ok: false, error: "Add your name and a working email." }, { status: 400 });
  if (!r.need) return NextResponse.json({ ok: false, error: "Pick what you need." }, { status: 400 });
  const at = new Date().toISOString(); const id = at.slice(0, 10) + "-" + crypto.randomBytes(4).toString("hex");
  await putJson(`intake/${id}.json`, { ...r, at });
  const text = F.map((k) => `${k}: ${r[k]}`).join("\n");
  const mailed = await sendPlain(process.env.INTAKE_TO || "pollster@onpointpolitics.us", `New consulting request: ${r.need} from ${r.name}${r.org ? `, ${r.org}` : ""}`, text, r.email).catch(() => "error");
  // a stored request nobody is told about is a lost request, so the visitor is asked to email instead
  if (mailed !== "sent") { console.error(`intake ${id} stored but not emailed: ${mailed}`); return NextResponse.json({ ok: false, error: "We could not deliver your request to the desk." }, { status: 502 }); }
  return NextResponse.json({ ok: true, id });
}
