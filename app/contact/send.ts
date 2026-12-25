// The contact form posts to the consulting intake, which stores the request and emails the desk.
export const CONTACT_EMAIL = "pollster@onpointpolitics.us";
export const BRIEF_MAX = 4500;

export type Brief = { name: string; email: string; org: string; topic: string; kind?: string; geography: string; audience: string; timeline: string; message: string };

const FAILED = "Your request was not sent. Try again, or send it from your email app.";

/** the same request as an email the visitor can send themselves */
export function briefMailto(f: Brief) {
  const subject = `Proposal request: ${f.topic || "General inquiry"}`;
  const body = [`Name: ${f.name}`, `Email: ${f.email}`, `Organization: ${f.org || "N/A"}`, `Client type: ${f.kind || "N/A"}`, `Service: ${f.topic || "N/A"}`,
    `Geography: ${f.geography || "N/A"}`, `Audience: ${f.audience || "N/A"}`, `Timeline: ${f.timeline || "N/A"}`, "", f.message].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** null when the desk has the request, otherwise the message to show; only a reference from the intake counts as sent */
export async function sendBrief(f: Brief): Promise<string | null> {
  try {
    const res = await fetch("/api/community/intake", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ name: f.name, email: f.email, org: f.org, role: f.kind ?? "", race: f.geography, need: f.topic || "General inquiry", when: f.timeline,
        notes: (f.audience.trim() ? `Audience: ${f.audience.trim()}\n\n` : "") + f.message }),
    });
    const j = (await res.json().catch(() => null)) as { ok?: boolean; id?: string; error?: string } | null;
    return res.ok && j?.ok && j.id ? null : j?.error || FAILED;
  } catch { return FAILED; }
}
