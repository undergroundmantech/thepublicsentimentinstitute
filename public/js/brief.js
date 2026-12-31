/* Sends a request to the desk. The receiving end stores it, emails the desk and answers with a reference. */
import { $, esc } from './lib.js';
export const MAIL = 'pollster@onpointpolitics.us', LIVE_HOST = /(^|\.)onpointpolitics\.(us|com)$/.test(location.hostname);
const API = window.__opIntake || '/api/community/intake';
const lines = d => [['Name', d.name], ['Email', d.email], ['Organization', d.org], ['Who we are', d.role], ['What we need', d.need], ['Estimated budget', d.budget], ['Place', d.race], ['Deadline', d.when], ['Details', d.notes]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join('\n');
export const mailto = d => `mailto:${MAIL}?subject=${encodeURIComponent('Polling request' + (d.need ? ': ' + d.need : ''))}&body=${encodeURIComponent(lines(d))}`;
/* the same ranges the desk sorts requests by */
export const BUDGETS = ['Under $5,000', '$5,000 to $10,000', '$10,000 to $15,000', '$15,000 to $25,000', '$25,000 or more', 'Not sure yet'];
export const BUDGET = ['budget', 'Estimated budget', { opts: BUDGETS, req: 1, w: 1, hint: 'A range is enough. It tells us which design to quote, and Not sure yet is a fine answer.' }];
const check = (d, f) => !d.name ? ['name', 'Add your name.'] : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) ? ['email', 'Add an email address we can reply to.'] : !d.need ? ['need', 'Tell us what you need to learn.'] : f?.elements.budget && !d.budget ? ['budget', 'Pick an estimated budget. Not sure yet is a fine answer.'] : null;
const field = ([k, t, o = {}]) => `<label${o.w ? ' class="w"' : ''}>${t}${o.opts ? `<select name="${k}"${o.req ? ' required' : ''}><option value="">${o.ph || 'Choose a range'}</option>${o.opts.map(x => `<option>${x}</option>`).join('')}</select>${o.hint ? `<small>${o.hint}</small>` : ''}` : o.area ? `<textarea name="${k}" rows="5" maxlength="${o.max || 2000}"></textarea>` : `<input name="${k}" type="${o.type || 'text'}" maxlength="200"${o.auto ? ` autocomplete="${o.auto}"` : ''}${o.ph ? ` placeholder="${o.ph}"` : ''}${o.req ? ' required' : ''}>`}</label>`;
export const WHO = [['name', 'Name', { auto: 'name', req: 1 }], ['email', 'Email', { type: 'email', auto: 'email', req: 1 }], ['org', 'Organization, if any', { auto: 'organization', w: 1 }]];
export const form = (F, go) => `<form class="brief" novalidate>${F.map(field).join('')}<label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label><p class="w ferr" role="alert"></p><p class="acts w"><button class="btn go" type="submit">${go}</button><a class="btn line fmail" href="mailto:${MAIL}">Use my email app</a></p></form>`;
export function wireForm(f, extra = () => ({}), o = {}) {
  const get = () => { const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()])); return { ...d, ...extra(d) }; }, err = $('.ferr', f), btn = $('button[type=submit]', f), label = btn.textContent, em = $('.fmail', f);
  em.onclick = () => { em.href = mailto(get()); };
  const say = (t, k) => { err.textContent = t; f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); if (k && f.elements[k]) { f.elements[k].setAttribute('aria-invalid', 'true'); f.elements[k].focus(); } };
  f.addEventListener('input', () => { if (err.textContent) say(''); });
  f.onsubmit = async e => {
    e.preventDefault(); const d = get(), bad = check(d, f); if (bad) return say(bad[1], bad[0]);
    say(''); btn.disabled = true; btn.textContent = 'Sending'; const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: c.signal }), j = await r.json().catch(() => null);
      // only a reference from the desk counts as sent
      if (!r.ok || !j?.ok || !j.id) throw Object.assign(new Error('refused'), { say: j?.error, bad: r.status === 400 });
      window.opMark?.(o.mark || 'generate_lead', { need: String(d.need || d.topic || '').slice(0, 60) }); const box = document.createElement('div'); box.className = 'brief sent'; box.tabIndex = -1; box.innerHTML = `<img src="img/pointy-cheer.webp" alt="" width="741" height="680"><div class="sx">${o.sent ? o.sent(d) : `<h3>We have your request</h3><p>A researcher replies to <b>${esc(d.email)}</b> with a written proposal and quote, usually the same business day.</p>`}<p>Reference <b>${esc(j.id)}</b></p></div>`; o.done?.(d); f.replaceWith(box); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center' });
    } catch (x) { btn.disabled = false; btn.textContent = label; if (x.bad && x.say) return say(x.say); if (!LIVE_HOST && o.done) { o.done(d); return say('This is the private preview, so nothing was sent. The rest of the page is open so you can review it.'); } if (LIVE_HOST) { em.href = mailto(d); try { location.href = em.href; } catch { } } say(LIVE_HOST ? 'The form could not reach our desk, so we opened your email app with your answers filled in, addressed to ' + MAIL + '. Press send there and it reaches us.' : (x.say || 'This is the private preview, so nothing was sent. The form sends once the site is on onpointpolitics.us. Your email app works now.')); }
    finally { clearTimeout(t); }
  };
}
