import { $, $$, esc, data, date, MON, color, reveal } from './lib.js';
import { geo, ringed, shape, markMap } from './shapes.js';
import { reader } from './reader.js';

export const NAMES = { US: 'National', AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
let usaPath, uid = 0;
/* a national poll gets the whole country, a state poll gets its own state inside our rings */
const usa = G => { usaPath ||= Object.keys(G.s).filter(k => !['DC', 'NE-2'].includes(k)).map(shape).join(''); const id = 'us' + ++uid; return `<svg class="usa" viewBox="0 0 975 610" aria-hidden="true"><defs><linearGradient id="${id}"><stop stop-color="#e02d4b"/><stop offset=".5" stop-color="#9245c9"/><stop offset="1" stop-color="#1771dd"/></linearGradient></defs><path d="${usaPath}" fill="url(#${id})"/></svg>`; };
export const art = (G, a) => `<span class="art${a.p.length > 1 ? ' duo' : ''}">${/Report Card/.test(a.t) ? markMap() : a.p[0] === 'US' ? usa(G) : a.p.map(s => ringed(s, a.m == null ? '' : `<path d="${shape(s)}" fill="${a.m === 'I' ? '#d9c8ea' : color(a.m)}"/>`, { bg: '#1d0b2a' })).join('')}${a.l ? `<b>${esc(a.l)}</b>` : ''}</span>`;
export const card = (G, a, big) => `<a class="ac${big ? ' lead' : ''}" href="#articles-${a.s}">${art(G, a)}<span class="tx"><small>${date(a.d)}, ${a.p.map(s => NAMES[s]).join(' and ')}</small><strong>${esc(a.t)}</strong><span>${esc(a.x)}</span><em>${Math.max(1, Math.round(a.w / 230))} minute read${a.by ? `. ${esc(a.by)}` : ''}</em></span></a>`;

export async function homeArticles(root) {
  const [A, G] = await Promise.all([data('articles'), geo()]);
  root.innerHTML = `<div class="acs home">${A.slice(0, 5).map((a, i) => card(G, a, !i)).join('')}</div><p><a class="btn line" href="#articles">See all ${A.length} articles</a></p>`;
  $$('.ac', root).forEach(e => reveal(e));
}

export async function pArticles(el, head, next, sub) {
  if (sub) return reader(el, sub);
  const [A, G] = await Promise.all([data('articles'), geo()]), n = {}; A.forEach(a => a.p.forEach(p => n[p] = (n[p] || 0) + 1));
  const tabs = ['', ...Object.keys(n).sort((a, b) => (b === 'US') - (a === 'US') || n[b] - n[a] || NAMES[a].localeCompare(NAMES[b]))];
  el.innerHTML = head('Every article we publish', 'Our 2026 polls and reports, newest first. Read any of them in full right here.', 'TX') + `
  <section class="sec arts"><div class="wrap"><div class="pre" role="group" aria-label="Show articles about">${tabs.map(t => `<button class="btn line" data-p="${t}" aria-pressed="${!t}">${t ? NAMES[t] : 'All'} ${t ? n[t] : A.length}</button>`).join('')}</div><div id="alist" aria-live="polite"></div><p class="acts"><a class="btn go" href="https://onpointpolitics.substack.com/subscribe" target="_blank" rel="noopener">Get new ones by email</a></p></div></section>${next('averages', 'See the averages', 'record', 'Check our record')}`;
  const list = $('#alist', el), show = p => {
    const by = new Map; A.filter(a => !p || a.p.includes(p)).forEach(a => { const k = a.d.slice(0, 7); by.set(k, [...(by.get(k) || []), a]); });
    let first = true; list.innerHTML = [...by].map(([k, as]) => `<h2>${MON[+k.slice(5) - 1]} ${k.slice(0, 4)}</h2><div class="acs">${as.map(a => { const h = card(G, a, first); first = false; return h; }).join('')}</div>`).join('');
    $$('.ac', list).forEach(e => reveal(e));
  };
  $$('.pre button', el).forEach(b => b.onclick = () => { $$('.pre button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); show(b.dataset.p); });
  show('');
}
