// One article, read on the site, with its numbers drawn as charts.
import { $, $$, esc, data, date, reveal, calm } from './lib.js';
import { geo } from './shapes.js';
import { NAMES, art, card } from './articles.js';

const INK = { d: '#1771dd', r: '#d92644', i: '#7d43c9', y: '#a87a00', u: '#8d7f9c', g: '#12835a', k: '#40304d', v: '#7d43c9' };
/* text from a post is escaped first, then its own links are put back */
const LINK = new RegExp('\\[([^\\]]+)\\]\\((https?://[^)\\s]+)\\)', 'g');
const rich = s => esc(s).replace(LINK, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
const n1 = v => Number.isInteger(v) ? String(v) : v.toFixed(1);
const minutes = a => Math.max(1, Math.round(a.w / 230));
const APPROVE = /^(approve|disapprove|support|to support|to oppose|right track|wrong track|favorable)/i;

const bars = (x, tag) => {
  const mx = Math.max(...x.map(r => r[2])), views = x.some(r => APPROVE.test(r[1])), many = x.length > 5, one = x.every(r => r[0] === x[0][0]) && !'dr'.includes(x[0][0]);
  const ink = r => one ? INK.v : views && r[0] === 'r' ? '#b9500f' : INK[r[0]];
  return `<figure class="fg bars${many ? ' many' : ''}">${x.map((r, i) => `<div style="--w:${(r[2] / mx * 100).toFixed(1)}%;--c:${ink(r)};--i:${i}"><span>${esc(r[1])}${r[3] ? `<small>${esc(r[3])}</small>` : ''}</span><i></i><b class="n">${n1(r[2])}%</b></div>`).join('')}${tag ? `<figcaption>${esc(tag)}</figcaption>` : ''}</figure>`;
};
const net = x => {
  const mx = Math.max(...x.map(r => Math.abs(r[2]))) || 1;
  return `<figure class="fg net">${x.map((r, i) => `<div class="${r[2] < 0 ? 'neg' : 'pos'}" style="--w:${(Math.abs(r[2]) / mx * 100).toFixed(1)}%;--i:${i}"><span>${esc(r[1])}${r[3] ? `<small>${esc(r[3])}</small>` : ''}</span><i></i><b class="n">${r[2] > 0 ? '+' : r[2] < 0 ? '\u2212' : ''}${n1(Math.abs(r[2]))}</b></div>`).join('')}</figure>`;
};
const duel = x => `<figure class="fg duels">${x.map((r, j) => {
  const T = Math.max(100, r[1].reduce((a, v) => a + v[2], 0)), z = r[1].length - 1;
  return `<div class="du">${r[0] ? `<strong>${rich(r[0])}</strong>` : ''}<div class="dl2">${r[1].map(v => `<span><u style="background:${INK[v[0]]}"></u>${esc(v[1])} <b class="n">${n1(v[2])}</b></span>`).join('')}${r[2] ? `<em>${esc(r[2])}</em>` : ''}</div><div class="db" style="--i:${j}">${r[1].map((v, i) => `<i style="width:${(v[2] / T * 100).toFixed(1)}%;background:${INK[v[0]]}"${i === z ? ' class="end"' : ''}></i>`).join('')}</div></div>`;
}).join('')}</figure>`;
const list = (t, x) => `<${t}>${x.map(i => `<li${i[0] ? ` class="dot" style="--c:${INK[i[0]]}"` : ''}>${rich(i[1])}</li>`).join('')}</${t}>`;
export const block = ([t, x, tag]) => ({
  h2: () => `<h2>${rich(x)}</h2>`, h3: () => `<h3>${rich(x)}</h3>`, p: () => `<p>${rich(x)}</p>`, k: () => `<blockquote class="key2">${rich(x)}</blockquote>`, q: () => `<blockquote>${rich(x)}</blockquote>`,
  a: () => `<p><a class="btn go" href="${esc(tag)}" target="_blank" rel="noopener">${esc(x)}</a></p>`, ul: () => list('ul', x), ol: () => list('ol', x), bars: () => bars(x, tag), net: () => net(x), duel: () => duel(x)
})[t]?.() || '';

export async function reader(el, slug) {
  const [A, G] = await Promise.all([data('articles'), geo()]), i = A.findIndex(a => a.s === slug), a = A[i]; if (!a) throw Error('No article called ' + slug);
  const T = await data('art/' + slug), newer = A[i - 1], older = A[i + 1], m0 = T.b.findIndex(b => b[0] === 'h2' && /^methodology/i.test(b[1])), main = m0 > 0 ? T.b.slice(0, m0) : T.b, end = m0 > 0 ? T.b.slice(m0 + 1) : [];
  const toc = main.map((b, k) => [b, k]).filter(x => x[0][0] === 'h2'), out = main.map((b, k) => b[0] === 'h2' ? `<h2 id="sec-${k}">${rich(b[1])}</h2>` : block(b)).join(''), sts = a.p.filter(p => p !== 'US');
  const more = [older, newer, ...A.filter(x => x !== a && x !== newer && x !== older)].filter(Boolean).slice(0, 3);
  el.innerHTML = `<article class="rd"><header class="rdh"><div class="wrap"><div><p class="rdm"><a href="#articles">All articles</a><span>${date(a.d)}, ${a.p.map(s => NAMES[s]).join(' and ')}, ${minutes(a)} minute read</span></p><h1>${esc(a.t)}</h1><p class="dek">${esc(T.sub || a.x)}</p>${T.tag ? `<p class="rdt">${esc(T.tag)}</p>` : ''}</div>${art(G, a)}</div></header><div class="rdp" aria-hidden="true"><i></i></div>
   <div class="rdb lt"><div class="wrap">${toc.length > 3 ? `<nav class="toc" aria-label="In this article"><strong>In this article</strong>${toc.map(x => `<a href="#articles-${slug}" data-s="${x[1]}">${esc(x[0][1])}</a>`).join('')}</nav>` : '<div class="toc"></div>'}<div class="tx2">${out}${end.length ? `<details class="meth"><summary>Methodology${end.some(b => b[1] === 'Sources') ? ' and sources' : ''}</summary>${end.map(block).join('')}</details>` : ''}<p class="rdx">${sts.map(s => `<a class="btn line" href="#state-${s.toLowerCase()}">${NAMES[s]} in 2028, by county</a>`).join(' ')}${a.p.includes('US') ? '<a class="btn line" href="#averages">See the polling averages</a>' : ''} <a class="btn line" href="${esc(a.u)}" target="_blank" rel="noopener">Comment on Substack</a></p></div></div></div>
   <div class="sec"><div class="wrap"><h2>Read next</h2><div class="acs nxt">${more.map(x => card(G, x)).join('')}</div></div></div></article>`;
  $$('.fg', el).forEach(f => reveal(f));
  const links = $$('.toc a', el), heads = toc.map(x => $('#sec-' + x[1], el)), bar = $('.rdp i', el), body = $('.rdb', el); let seen = false;
  links.forEach((l, j) => l.onclick = e => { e.preventDefault(); e.stopPropagation(); heads[j].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
  const track = () => {
    if (!el.isConnected) { if (seen) removeEventListener('scroll', track); return; } seen = true;
    const r = body.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / r.height))})`;
    let c = 0; heads.forEach((h, j) => { if (h.getBoundingClientRect().top < 190) c = j; }); links.forEach((l, j) => j === c ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  };
  addEventListener('scroll', track, { passive: true });
}
