import { NextResponse } from "next/server";
import { upsertSub } from "@/app/lib/community/alerts";
import { storeReady } from "@/app/lib/community/store";
import { sendPlain } from "@/app/lib/community/mailer";

const DESK = "pollster@onpointpolitics.us";

export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  let b: { email?: string; phone?: string; topics?: string[]; smsConsent?: boolean; from?: string; website?: string; form?: string; name?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true });              // a bot filled the hidden field
  // Without storage the signup is emailed to the desk, so the consent record is never lost.
  if (!storeReady()) {
    const email = String(b.email ?? "").trim().slice(0, 200), phone = String(b.phone ?? "").trim().slice(0, 30), name = String(b.name ?? "").trim().slice(0, 80);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, error: "Add a working email address." }, { status: 400 });
    if (b.form === "sms" && (phone.replace(/\D/g, "").length < 10 || !b.smsConsent)) return NextResponse.json({ ok: false, error: "Add your mobile number and tick the consent box." }, { status: 400 });
    const text = [`email: ${email}`, `phone: ${phone}`, `name: ${name}`, `sms consent: ${b.smsConsent ? "yes, box ticked" : "no"}`, `form: ${String(b.form ?? "").slice(0, 40)}`, `page: ${String(b.from ?? "site").slice(0, 80)}`, `topics: ${(Array.isArray(b.topics) ? b.topics : []).map(String).join(", ").slice(0, 200)}`, `at: ${new Date().toISOString()}`].join("\n");
    const mailed = await sendPlain(DESK, `${b.smsConsent ? "Text sign up" : "Sign up"}: ${email}`, text, email).catch(() => "error");
    if (mailed !== "sent") return NextResponse.json({ ok: false, error: "Signups are not switched on yet. Please try again soon." }, { status: 503 });
    return NextResponse.json({ ok: true });
  }
  const r = await upsertSub({ email: b.email, phone: b.phone, topics: Array.isArray(b.topics) ? b.topics.map(String) : [], smsConsent: !!b.smsConsent, from: String(b.from ?? "site"), form: b.form, name: b.name });
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
