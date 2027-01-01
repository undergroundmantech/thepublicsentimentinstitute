import { watchMaps } from './gloss.js';
import './count.js';
import { duel, results, n0, $, $$, esc, data, calm, lead, last, prow, tip, spark, rating, color, reveal, roll, dial } from './lib.js';
import { mountScene } from './scene.js';
import { newYear } from './ny.js';
import { geo, shape, countyPath, box, ringed, wipe, assemble, click, markMap } from './shapes.js';
import { mountSwing, stateTip } from './swing.js';
import { homeArticles } from './articles.js';
import * as PG from './pages.js';
import { pAverages } from './averages.js';
import { apRows } from './approval.js';
import { doc } from './docs.js';
import { p2027 } from './gov.js';
import { pPrimary, navPrimary, doors } from './primary.js';

const home = $('#home'), page = $('#page'), strip = $('.strip'), track = $('.track'), rider = $('.rider'), scene = $('.scene'), nav = $('#nav'), menu = $('.menu');
const ROUTES = { 2028: PG.p2028, 2027: p2027, averages: pAverages, senate: async (...a) => (await import('./senate.js')).pSenate(...a), play: async (...a) => (await import('./play.js')).pPlay(...a), approval: async (...a) => (await import('./approval.js')).pApproval(...a), pollsters: async (el, sub) => (await import('./pollsters.js')).pPollsters(el, PG.head, PG.next, sub), candidate: async (el, sub) => (await import('./extra.js')).pCandidate(el, PG.head, PG.next, sub), county: async (el, sub) => (await import('./extra.js')).pCounty(el, PG.head, PG.next, sub), impeachment: async (...a) => (await import('./impeach.js')).pImpeach(...a), search: async (...a) => (await import('./search.js')).pSearch(...a), embeds: async (...a) => (await import('./embed.js')).pEmbeds(...a), embed: async (...a) => (await import('./embed.js')).pEmbed(...a), record: PG.pRecord, articles: PG.pArticles, polling: PG.pPolling, 'democratic-primary': pPrimary('D'), 'republican-primary': pPrimary('R'), ...Object.fromEntries(['about', 'methods', 'contact', 'jobs', 'media', 'sample', 'texts', 'privacy', 'terms'].map(r => [r, doc(r)])), missing: el => { el.innerHTML = '<div class="load nohere"><img class="still2" src="img/pointy-think.webp" alt="" width="481" height="680"><h1>That page is not here</h1><p style="margin:auto">The address may have changed. Here is where most people are headed.</p><p class="acts" style="justify-content:center;margin:20px auto"><a class="btn go" href="#home">Go to the home page</a><a class="btn ink" href="#averages">Polling averages</a></p></div>'; } };
const TITLES = { missing: 'Page not found', 'democratic-primary': 'Democratic primary 2028', 'republican-primary': 'Republican primary 2028', 2028: '2028 model', 2027: '2027 governors', averages: 'Polling averages', senate: '2028 Senate', play: 'Play election night', approval: 'Trump approval by state', impeachment: 'Impeachment tracker', search: 'Search', embeds: 'Embeds', embed: 'Chart', record: 'Accuracy record', pollsters: 'Pollster ratings', candidate: '2028 candidates', county: 'County forecasts', articles: 'Articles', polling: 'Hire us', about: 'About us', methods: 'How the numbers are made', contact: 'Contact', jobs: 'Internships', media: 'For producers and reporters', sample: 'Sample poll report', texts: 'Text messages', privacy: 'Privacy policy', terms: 'Privacy and terms' };
const PTY = { 'democratic-primary': 'D', 'republican-primary': 'R' };
const parse = () => { let h = decodeURIComponent(location.hash.slice(1)); h = h.replace(/^averages-map$/, 'approval').replace(/^(?:2028|state)-([a-z]{2})-(dem|gop)$/, (_, s, p) => (p === 'dem' ? 'democratic' : 'republican') + '-primary-' + s); const m = h.match(/^(democratic-primary|republican-primary|2028|2027|averages|senate|play|approval|impeachment|search|embeds|embed|record|pollsters|candidate|county|articles|polling|about|methods|contact|jobs|media|sample|texts|privacy|terms|states|state)(?:-(.+))?$/); if (m && m[1].startsWith('state')) return { r: '2028', sub: m[1] === 'state' ? m[2] : m[2] ? 'primaries' : '' }; return m ? { r: m[1], sub: m[2] } : !h || h === 'home' || document.getElementById(h) ? { r: '', sub: '' } : { r: 'missing' }; };

/* menu */
const shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
{ const hm = $('.hm'); if (hm) { hm.addEventListener('click', e => { if (e.target.closest('a')) { hm.classList.add('shut'); document.activeElement?.blur(); } }); hm.addEventListener('mouseleave', () => hm.classList.remove('shut')); } }
addEventListener('keydown', e => { if (e.key === '/' && here !== 'search' && !e.target.closest?.('input,textarea,select')) { e.preventDefault(); location.hash = 'search'; } if (e.key === 'Escape') { shut(); tip(); } });
document.addEventListener('click', e => { if (!e.target.closest('.top')) shut(); if (e.target.closest('.skip')) { e.preventDefault(); $('#main-content').focus(); } });

/* each page opens through a state */
const DOOR = { 'democratic-primary': 'SC', 'republican-primary': 'IA', '': 'TX', 2028: 'PA', 2027: 'KY', averages: 'WI', senate: 'NC', play: 'AZ', approval: 'OH', impeachment: 'VA', search: 'ID', embeds: 'WA', embed: 'TX', record: 'MI', pollsters: 'MI', candidate: 'IA', county: 'AZ', articles: 'OH', polling: 'CO', about: 'FL', methods: 'IA', contact: 'NY', jobs: 'KY', media: 'NY', sample: 'PA', texts: 'GA', privacy: 'CA', terms: 'IL' }, SUBS = { mississippi: 'MS', louisiana: 'LA', kentucky: 'KY' };
const name = (r, sub) => r === 'play' && sub === '2027' ? 'Play the 2027 governors' : r === 'play' && sub ? `Play the ${sub.startsWith('dem') ? 'Democratic' : 'Republican'} primary` : r === '2027' && SUBS[sub] ? `${sub[0].toUpperCase() + sub.slice(1)} governor 2027` : r === 'articles' && sub ? document.querySelector('.rd h1')?.textContent : TITLES[r];
const go = swap => { const { r, sub } = parse(); wipe(SUBS[sub] || (r === '2028' && PG.isState(sub) ? sub.slice(0, 2).toUpperCase() : PTY[r] && PG.isState(sub) ? sub.toUpperCase() : DOOR[r]), swap, PTY[r]); };

/* router */
let here = null, was = '', seq = 0, card = null; const tops = {};
async function render() {
  const { r, sub } = parse(), my = ++seq; tip(); shut(); here = r; was = sub || ''; document.documentElement.classList.toggle('embedded', r === 'embed'); if (PTY[r]) document.documentElement.dataset.party = PTY[r]; else delete document.documentElement.dataset.party;
  $$('#nav a').forEach(a => a.getAttribute('href') === '#' + (PTY[r] || r === 'senate' ? '2028' : r) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = r ? `${TITLES[r]} | On Point Politics` : 'On Point Politics 2027';
  home.hidden = !!r; page.hidden = !r; page.innerHTML = ''; card?.run(!r); if (!r) { scrollTo({ top: tops[''] || 0, behavior: 'instant' }); measure(); onScroll(); return; }
  strip.classList.add('off'); document.documentElement.style.setProperty('--strip', '0px'); scrollTo({ top: 0, behavior: 'instant' });
  const el = document.createElement('div'); page.innerHTML = '<div class="load"><img src="img/pointy-run.webp" alt="" width="708" height="680"><p>Loading the numbers</p></div>';
  document.body.append(el); el.style.cssText = 'position:absolute;visibility:hidden;width:100%;top:0;left:0;height:0;overflow:hidden';
  try { await ROUTES[r](el, sub); if (my !== seq) { el.remove(); return; } el.style.cssText = ''; page.replaceChildren(el); if (!((r === '2028' || PTY[r]) && PG.isState(sub))) document.title = `${name(r, sub)} | On Point Politics`; }
  catch (e) { console.error(e); el.remove(); if (my === seq) page.innerHTML = '<div class="load"><img class="still2" src="img/pointy-think.webp" alt="" width="481" height="680"><p style="margin:auto">The numbers did not load. Check your connection.</p><p style="margin:20px auto"><button class="btn ink">Try again</button></p></div>', $('button', page).onclick = render; return; }
  if ((r === '2028' || PTY[r]) && PG.isState(sub)) $('#t-map', page)?.scrollIntoView(); else if (sub && r !== 'articles') $('#t-' + CSS.escape(sub), page)?.scrollIntoView();
}
addEventListener('hashchange', () => { const { r, sub } = parse(); if (r !== '2028') PG.generic(); if (r === here) { if (r === '2028') { was = sub || ''; PG.nav2028(sub); } else if (PTY[r]) { was = sub || ''; navPrimary(sub); } else if (r === 'articles' && (sub || was) || r === '2027' && (sub || '') !== was || r === 'play' && (sub || '') !== was || ['pollsters', 'candidate', 'county', 'polling'].includes(r) && (sub || '') !== was || r === 'approval' && /^[a-z]{2}$/.test(sub || was) && (sub || '') !== was) go(render); else if (r === 'embed' || r === 'search') render(); else if (sub && r === 'averages') render(); else if (sub) $('#t-' + CSS.escape(sub), page)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); shut(); return; } if (!here) tops[''] = keep; go(render); });
let keep = 0;
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; if (a.getAttribute('href') === location.hash && !a.dataset.pair) { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); shut(); } if (a.getAttribute('href') === '#home') tops[''] = keep = 0; }, true);
document.addEventListener('pointerover', e => { const h = e.target.closest?.('a[href^="#20"],a[href^="#av"],a[href^="#2028-"]')?.getAttribute('href'); if (PG.isState(h?.slice(6)) && h.startsWith('#2028-')) data('st/' + h.slice(6, 8).toUpperCase()).catch(() => 0); else if (h?.startsWith('#2028')) { data('model28').catch(() => 0); data('pairs').catch(() => 0); } else if (h?.startsWith('#2027')) data('gov27').catch(() => 0); else if (h) data('averages').catch(() => 0); });

/* home */
let stops = [];
const STOPS = [['Map', .0], ['270', 1], ['Simulations', 2], ['Approval', 3], ['2027', 4], ['Averages', '#s-averages'], ['Use', '#s-use'], ['Hire', '#s-hire'], ['Swing', '#s-swing'], ['Play', '#s-play'], ['Governors', '#s-2027'], ['Primaries', '#s-noms'], ['Record', '#s-record'], ['Articles', '#s-articles']];
const top0 = () => $('.top').offsetHeight;
function measure() {
  if (home.hidden) return; const H = scene.offsetHeight - (innerHeight - top0()), s0 = scene.offsetTop - top0();
  stops = STOPS.map(([n, t]) => typeof t === 'number' ? s0 + H * t / 4 * .985 : $(t).offsetTop - top0());
}
function onScroll() {
  if (home.hidden) return; keep = scrollY; const s0 = scene.offsetTop - top0(), H = scene.offsetHeight - (innerHeight - top0()), raw = Math.max(0, Math.min(4, (scrollY - s0) / H * 4 / .985)), k = Math.min(3, Math.floor(raw)), f = Math.max(0, Math.min(1, (raw - k - .22) / .56)), p = k + f;
  card?.set(p); const hero = $('.hero'), o = Math.max(0, 1 - p * 4.5); hero.style.opacity = o; hero.style.visibility = $('.again').style.visibility = o ? 'visible' : 'hidden';
  const on = Math.round(p); $$('.panel').forEach((x, i) => x.classList.toggle('on', i + 1 === on && p > .5 && Math.abs(p - on) < .42));
  const show = scrollY > innerHeight * .45; if (strip.classList.contains('off') === show) { strip.classList.toggle('off', !show); document.documentElement.style.setProperty('--strip', show ? '62px' : '0px'); }
  if (show && stops.length) { let i = 0; while (i < stops.length - 2 && scrollY >= stops[i + 1]) i++; const t = Math.max(0, Math.min(1, (scrollY - stops[i]) / (stops[i + 1] - stops[i] || 1))), a = track.querySelectorAll('a'), w = track.offsetWidth / a.length; const near = Math.round(i + t); a.forEach((x, j) => x.classList.toggle('cur', j === near)); const X = Math.min((i + t + .5) * w, track.offsetWidth - 17); rider.style.transform = `translateX(${X}px) rotate(${X / 16}rad)`; }
}
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { measure(); onScroll(); });

const openGeneric = k => { PG.generic(); location.hash = '2028-' + k.toLowerCase(); };
async function buildHome() {
  const [H, G] = await Promise.all([data('home'), geo()]), t = H.top, ap = H.ap.latest, d = 'Democrat', r = 'Republican', small = innerWidth < 820 || innerHeight <= 500, g = H.g27;
  $('#heroText').textContent = small ? `Our 2028 forecast has a generic Democrat ahead of a generic Republican by ${Math.abs(t.nat).toFixed(1)} points, leading in states worth ${t.evMap} of 538 electoral votes.` : `Put a generic Democrat against a generic Republican and our 2028 forecast has the Democrat ahead by ${Math.abs(t.nat).toFixed(1)} points, leading in states worth ${t.evMap} of 538 electoral votes. Pick any two candidates and the whole map moves.`;
  $('.panels').innerHTML = [
    [`${t.evMap} to ${538 - t.evMap}`, `The map pulls apart into the states each side leads. The bar in front counts their electoral votes, and Pointy sits at the 270 needed to win.`, '2028', 'Try another matchup'],
    [`The Democrat wins ${t.pD > .99 ? 'over 99' : Math.round(t.pD * 100)}% of simulations`, `States slide across the middle as the scene draws example elections with the model's own error sizes. In the full 20,000 runs the Democrat averages ${Math.round(t.evD)} votes, and four in five land between ${t.ev10} and ${t.ev90}.${small ? '' : ' The model expects polls this far out to miss, and it can be wrong.'}`, '2028', 'See how the runs spread'],
    [`Trump approval is ${ap.a.toFixed(1)}%`, `${ap.b.toFixed(1)}% disapprove, a net of minus ${Math.abs(ap.net).toFixed(1)}. The two ribbons run from his inauguration to December 21, 2026.${small ? '' : ' The map under them shows approval in each state, estimated from our own polls and set to the national average. Green approves, orange disapproves.'}`, 'approval', 'See it by state and county'],
    ['Three states vote first', `Kentucky, Mississippi and Louisiana elect governors in 2027. Republicans are favored in all three, by the least in Kentucky.${small ? '' : ' Here they break into their real counties.'}`, '2027', 'See the 2027 forecasts']
  ].map(x => `<div class="panel"><h2>${esc(x[0])}</h2><p>${esc(x[1])}</p><p><a class="btn go" href="#${x[2]}">${x[3]}</a></p></div>`).join('');
  track.insertAdjacentHTML('beforeend', STOPS.map(([n], i) => `<a href="#home" data-i="${i}">${n}</a>`).join(''));
  track.onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); e.stopPropagation(); measure(); scrollTo({ top: stops[a.dataset.i] + 2, behavior: calm ? 'auto' : 'smooth' }); };
  const usa = fill => `<svg class="map" viewBox="0 0 975 610" aria-hidden="true">${Object.keys(G.s).filter(k => k !== 'DC' && k !== 'NE-2').map(k => `<path data-k="${k}" d="${shape(k)}" fill="${fill(G.s[k], k)}"/>`).join('')}</svg>`;
  const still = () => { $('.still').innerHTML = usa(s => color(s.m)); scene.classList.add('nogl'); };
  try { card = await mountScene($('canvas', scene), G, H, { calm, skip: !!parse().r || scrollY > 300 || !document.documentElement.classList.contains('intro'), room: k => { const e = k ? $$('.panel')[k - 1] : $('.hero'); return e && [k ? 10 : $('.again').offsetTop + $('.again').offsetHeight, e.offsetTop - 12]; }, ready: () => document.documentElement.classList.remove('intro'), marks: $('.marks'), tip: (x, X, Y) => { const more = x?.touch ? '<p>Tap again to open it.</p>' : ''; if (x?.ap) return tip(`<b>${esc(x.n)}<i>Trump approval</i></b>${apRows(x.ap)}${more}`, X, Y); if (x?.s) return tip(stateTip(x.s, x.m) + more, X, Y); const s3 = x?.st && g.find(z => z.code === x.st);
    tip(s3 && `<b>${esc(x.n)}${x.st === 'LA' ? '' : ' County'}<i>${s3.name} governor</i></b>${results(duel(x.m, x.v, 0, s3.d, s3.r).slice(0, 2))}<p>${rating(x.m)}, by ${n0(Math.abs(x.m) / 100 * x.v)} votes. Forecast, ${n0(x.v)} votes expected</p>${more}`, X, Y); }, open: x => { if (x.ap) { PG.SEL.ap = x.k.slice(0, 2); location.hash = 'approval'; } else if (x.st) location.hash = '2027-' + g.find(z => z.code === x.st).name.toLowerCase(); else openGeneric(x.k.slice(0, 2)); } }); clearTimeout(window.__intro); if (parse().r) card.run(false); }
  catch (e) { console.warn('3D is off:', e.message); still(); document.documentElement.classList.remove('intro'); }
  $('.again').onclick = () => { if (!card) return; document.documentElement.classList.add('intro'); scrollTo(0, 0); card.replay(); };
  mountSwing($('#swing'), G, t, openGeneric);

  $('#states3').innerHTML = g.map((s, i) => `<a class="sp${i ? '' : ' on'}" href="#2027-${s.name.toLowerCase()}">${PG.photo(G, s.code, { fill: true, g: 3, fit: [176, 154] })}<div class="in"><h3>${s.name}</h3><span class="n">Republican ${Math.round(s.pR * 100)}%, Democrat ${100 - Math.round(s.pR * 100)}%</span><div class="more"><div><p>Likeliest matchup: ${esc(s.r)} v. ${esc(s.d)}, ${lead(s.pm, last(s.d), last(s.r))}. ${esc(s.inc)}. ${s.code === 'LA' ? 'The all party primary is October 9, 2027, with a runoff on November 20 if needed.' : 'The general election is November 2, 2027.'}</p><span class="btn go">Open ${s.name}</span></div></div></div></a>`).join('');
  const sp = $$('.sp'), open = x => sp.forEach(y => y.classList.toggle('on', y === x));
  sp.forEach(x => { x.onpointerenter = e => e.pointerType === 'mouse' && open(x); x.onfocus = () => x.matches(':focus-visible') && open(x); x.addEventListener('click', e => { if (!x.classList.contains('on')) { e.preventDefault(); e.stopPropagation(); open(x); } }); });
  reveal($('#states3'));

  doors($('#noms'), H.nom).catch(e => console.warn('Primaries:', e.message));
  $$('.nom').forEach(n => reveal(n, () => assemble($('svg', n))));
  measure(); onScroll();

  const [A, R] = await Promise.all([data('averages'), data('record')]), get = id => A.find(a => a.id === id);
  $('#prints').innerHTML = ['sen-MI', 'sen-OH', 'sen-SC', 'gov-TX'].map(id => PG.print(R.polling.races.find(x => x.id === id))).join(''); $$('#prints .pt').forEach(p => reveal(p));
  $('#boardSub').textContent = `Averages through December 21, 2026.`;
  $('#board').innerHTML = [['trump-approval', 'Trump job approval'], ['generic-ballot-2028', '2028 generic ballot'], ['2028-vance-harris', 'Vance v. Harris'], ['2028-vance-newsom', 'Vance v. Newsom'], ['vance-favorability', 'Vance favorability'], ['right-wrong-track', 'Direction of the country']].map(([id, n]) => {
    const a = get(id), c = PG.lineCols(a), L = [[a.latest.a, c[0], a.a.label], [a.latest.b, c[1], a.b.label]].sort((x, y) => y[0] - x[0]);
    return `<a class="row" href="#averages-${id}"><h3>${n}</h3>${dial(L, (L[0][0] - L[1][0]).toFixed(1), 'point gap')}<div class="vals">${L.map(([x, k, l]) => `<div><span class="n" data-roll="${x.toFixed(1)}">${x.toFixed(1)}</span><span class="l"><i class="key" style="background:${k}"></i>${esc(l)}</span></div>`).join('')}</div><small><span class="gp1">${(L[0][0] - L[1][0]).toFixed(1)} point gap, </span>${a.n} polls</small>${spark(a.line, c[0], c[1])}</a>`; }).join('');
  $$('#board .row').forEach(x => reveal(x, () => roll(x)));
  await homeArticles($('#arts'));
  const foot = $('#footmark'); foot.innerHTML = markMap(); reveal(foot);
  measure(); onScroll();
}
function boot(saved) {
  if (saved && typeof saved === 'object') { Object.assign(PG.SEL, saved); PG.generic(); }
  newYear($('.scene'), calm);
  buildHome().catch(e => { console.error(e); $('#heroText').textContent = 'The numbers did not load. Reload the page to try again.'; });
  render();
}
watchMaps();
/* a republish reloads open pages: keep the chosen state and chart, but start again from generic against generic */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ...PG.SEL }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
document.fonts?.ready.then(() => { card?.fit(); measure(); onScroll(); });
