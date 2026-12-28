import { $, $$, esc, calm, reveal } from './lib.js';
import { form, wireForm, WHO as WHOF } from './brief.js';
import { services, process, buy, wireServices } from './services.js';

const MAIL = 'pollster@onpointpolitics.us', N = 60;
/* The film: one voter, then the crowd, then the mark. Scrolling moves the camera. */
const SCENES = [
  [0, .15, `<h1>Hire the pollster that shows you its misses</h1><p>We run private polls for candidates, parties, PACs, newsrooms and companies, on both sides.</p><p class="acts"><a class="btn go" href="#polling" data-to="plan">Plan your poll</a><a class="btn line" href="#polling" data-to="services">See every service</a></p>`],
  [.2, .4, `<h2>It starts with one voter</h2><p>Every text goes to a registered voter on the L2 voter file, and every answer is matched back to that record.</p>`],
  [.45, .64, `<h2>Then a few hundred more</h2><p>Most polls run 400 to 1,500 interviews and spend 48 to 72 hours in the field.</p>`],
  [.69, .84, `<h2>Weighted to look like the electorate</h2><p>Age, education, race and 2024 vote. Undecided voters are leaned on how they answer the survey.</p>`],
  [.9, 2, `<h2>Then it is yours alone</h2><p>You get toplines, crosstabs, the weighted data and a memo in plain language. Client work stays confidential.</p><p class="acts"><a class="btn go" href="#polling" data-to="plan">Plan your poll</a></p>`]];
function film(root) {
  const sec = $('.film', root), cv = $('canvas', sec), g = cv.getContext('2d'), steps = $$('.fstep', sec), im = Array(N), bar = $('.fbar i', sec);
  const src = i => `img/film/${String(i).padStart(2, '0')}.webp`;
  if (calm) { sec.classList.add('flat'); sec.style.setProperty('--shot', `url(../${src(N - 1)})`); return; }
  let W, H, cur = 0, tgt = 0, raf = 0, drawn = -1;
  const near = i => { for (let d = 0; d < N; d++) { if (im[i - d]?.ok) return i - d; if (im[i + d]?.ok) return i + d; } return -1; };
  const put = (i, a) => { const e = im[i]; if (!e?.ok) return; const r = e.naturalWidth / e.naturalHeight, tall = W / H < .9, k = i / (N - 1), h = tall ? Math.max(H * .62, W / r) : Math.max(H, W / r), w = h * r;
    const fx = tall ? (k < .5 ? .625 + (.47 - .625) * k * 2 : .47 + (.64 - .47) * (k - .5) * 2) : .5, x = Math.min(0, Math.max(W - w, W / 2 - w * fx)); g.globalAlpha = a; g.drawImage(e, x, tall ? 0 : (H - h) / 2, w, h); };
  const draw = () => { const f = cur * (N - 1), i = Math.floor(f), a = near(i); if (a < 0) return; g.globalAlpha = 1; g.fillStyle = '#110019'; g.fillRect(0, 0, W, H); put(a, 1); if (a === i && im[i + 1]?.ok && f - i > .02) put(i + 1, f - i);
    if (W / H < .9) { const h = Math.max(H * .62, W / (16 / 9)), s = g.createLinearGradient(0, h * .7, 0, h); s.addColorStop(0, 'rgba(17,0,25,0)'); s.addColorStop(1, '#110019'); g.globalAlpha = 1; g.fillStyle = s; g.fillRect(0, h * .7, W, h * .3 + 2); } };
  const text = p => { bar.style.transform = `scaleX(${p})`; steps.forEach((e, i) => { const [a, b] = SCENES[i], o = Math.min(i ? (p - a + .045) / .045 : 1, (b + .045 - p) / .045); e.style.opacity = Math.max(0, Math.min(1, o)); e.style.visibility = o > .02 ? '' : 'hidden'; e.style.transform = `translateY(${p < a ? 26 * Math.min(1, (a - p) / .045) : p > b ? -26 * Math.min(1, (p - b) / .045) : 0}px)`; }); };
  const tick = () => { raf = 0; if (!sec.isConnected) return stop(); const d = tgt - cur; cur = Math.abs(d) < .0006 ? tgt : cur + d * .14; if (cur !== drawn) { draw(); text(cur); drawn = cur; } if (cur !== tgt) go(); };
  const go = () => raf ||= requestAnimationFrame(tick);
  const size = () => { const b = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 1.75); W = cv.width = Math.round(b.width * q); H = cv.height = Math.round(b.height * q); drawn = -1; scroll(); };
  const scroll = () => { if (!sec.isConnected) return stop(); tgt = Math.max(0, Math.min(1, (scrollY - sec.offsetTop + 68) / (sec.offsetHeight - (innerHeight - 68)))); go(); };
  const stop = () => { removeEventListener('scroll', scroll); removeEventListener('resize', size); };
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', size);
  const order = [...new Set([0, ...[8, 4, 2, 1].flatMap(s => Array.from({ length: Math.ceil(N / s) }, (_, i) => i * s)), N - 1])]; let k = 0;
  const load = () => { if (k >= order.length || !sec.isConnected) return; const i = order[k++], e = new Image; e.onload = () => { e.ok = 1; drawn = -1; go(); load(); }; e.onerror = load; e.src = src(i); im[i] = e; };
  size(); text(0); for (let i = 0; i < 6; i++) load();
}

/* Plan a poll: pick what you need to know and see the study, its size and its clock */
const WHO = ['Candidate', 'Party committee', 'PAC', 'Ballot measure', 'Newsroom', 'Company or nonprofit', 'Consultant or pollster'];
const ASK = [
  ['Where the race stands', 'Benchmark poll', 'Your race and your questions, with leaned likely voter results and full crosstabs.', [400, 1500], '48 to 72 hours in field'],
  ['Whether to run', 'Viability study', 'Name recognition, image, the field and a path to win, tested on the voters who will decide.', [400, 800], 'Primary and general electorates'],
  ['What to say', 'Message and ad testing', 'Randomized experiments that show which arguments move which voters, and which backfire.', null, 'Up to 8 messages per test'],
  ['How it is moving', 'Tracking program', 'The same core questions on your schedule, weighted to locked targets so the movement is real.', [500, 1200], 'Weekly, monthly or quarterly'],
  ['If a measure passes', 'Issue and ballot measure poll', 'The exact ballot language voters will read, and the arguments they will hear.', [600, 1200], 'Up to 4 wordings per poll'],
  ['Which voters to reach', 'Modeled voter universes', 'Your poll scored onto the voter file, for mail, doors and digital.', null, 'A score for every record'],
  ['What just happened', 'Post election autopsy', 'Who turned out, who switched and why, from the voters who just decided the race.', [800, 1500], 'Days to weeks after the vote'],
  ['One quick question', 'Omnibus question', 'Your question on our national poll of registered voters, with crosstabs and weighted data.', null, 'One question or a short battery'],
  ['I only need fieldwork', 'White label fieldwork', 'Voter file samples, text to web collection and tabulation under your firm\'s name.', null, '48 to 72 hours in field']];
function plan(root) {
  const S = { w: 0, a: 0 }, out = $('#pout', root), place = $('#pplace', root), when = $('#pwhen', root);
  const draw = () => { const [, t, d, n, k] = ASK[S.a], hi = n ? n[1] / 10 : 0, lo = n ? n[0] / 10 : 0, c = 25;
    out.innerHTML = `<h3>${t}</h3><p>${d}</p>${n ? `<svg class="crowd" viewBox="0 0 ${c * 20} ${Math.ceil(hi / c) * 30 + 2}" role="img" aria-label="${n[0].toLocaleString()} to ${n[1].toLocaleString()} interviews">${Array.from({ length: hi }, (_, i) => `<use href="#pg" width="20" height="30" x="${i % c * 20}" y="${Math.floor(i / c) * 30}" class="${i < lo ? 'a' : 'b'}" style="--i:${i % c + Math.floor(i / c) * 3}"/>`).join('')}</svg><p class="fine2">One figure is 10 interviews. The bright ones are the small end of a typical sample.</p>` : ''}<dl>${n ? `<div><dt>Typical sample</dt><dd>${n[0].toLocaleString()} to ${n[1].toLocaleString()}</dd></div>` : ''}<div><dt>${/hours|Days|Weekly/.test(k) ? 'Timing' : 'Scope'}</dt><dd>${k}</dd></div><div><dt>Quote</dt><dd>In writing, the same business day</dd></div></dl>`; };
  [['#pwho', WHO, 'w'], ['#pask', ASK.map(a => a[0]), 'a']].forEach(([q, L, k]) => { const h = $(q, root); h.innerHTML = L.map((t, i) => `<button class="btn" aria-pressed="${!i}">${t}</button>`).join(''); $$('button', h).forEach((b, i) => b.onclick = () => { S[k] = i; $$('button', h).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }); });
  wireForm($('.brief', root), () => ({ role: WHO[S.w], need: ASK[S.a][1], race: place.value.trim(), when: when.value.trim() }));
  draw();
  return t => { const i = ASK.findIndex(a => a[1] === t); if (i >= 0) $$('#pask button', root)[i].click(); };
}

const WORK = [
  ['campaigns', 'Campaigns and party committees', 'Benchmark, viability, message and tracking polls for candidates, county and state parties and PACs.'],
  ['advocacy', 'Advocacy groups and ballot committees', 'Message tests and ballot language tests on the exact words voters will read.'],
  ['associations', 'Trade and policy associations', 'Issue polls before a legislative session, so you walk in knowing where voters stand.'],
  ['companies', 'Companies and consumer brands', 'Public opinion and consumer research before a launch, a policy fight or a reputation decision.'],
  ['law-firms', 'Law firms', 'Community attitude surveys for jury selection and venue questions.'],
  ['site-selection', 'Data center developers and site selection firms', 'Local support and the top local concerns before a public hearing or a site decision.'],
  ['health', 'Hospitals and health centers', 'How often people put off care because of cost, and which communities need a closer look.'],
  ['local-government', 'Local governments and school districts', 'Resident surveys before a levy, bond or tax vote.'],
  ['chambers', 'Chambers, foundations and workforce boards', 'What keeps residents from jobs that cover the basics, which bills squeeze households most and what training workers would take.'],
  ['newsrooms', 'Newsrooms and trade publications', 'A poll your outlet commissions and releases first, with our national numbers to compare against.']];
export async function pHire(el, next, sub) {
  const MORE = [['Likely voter and MRP models', 'Estimates for counties, districts and cities.'], ['County Desk', 'Your poll inside a county model of any state, simulated 10,000 times.'], ['Weighting Dashboard', 'Rake, score likely voters and lean undecideds with every diagnostic on screen.'], ['Election night desk', 'Live county results with expected vote and race calls.'], ['Media partner polls', 'A poll your newsroom commissions and releases first.'], ['Corporate research', 'Reputation, policy and consumer studies for companies and associations.']];
  el.innerHTML = `<section class="film" aria-label="How a poll comes together"><div class="fstage"><canvas aria-hidden="true"></canvas><div class="fshade"></div>${SCENES.map(s => `<div class="fstep">${s[2]}</div>`).join('')}<div class="fbar" aria-hidden="true"><i></i></div></div></section>
  <section class="sec judged"><div class="wrap"><h2>Then the voters grade us</h2><p class="lede">Our last national poll of 2026 against the House vote.</p><div class="gap"><div class="ln" style="--v:13.1"><b>13.1</b><i></i><span>Our poll, Democrats ahead</span></div><div class="ln real" style="--v:14"><b>14.0</b><i></i><span>The count</span></div></div>
   <div class="facts"><div><b class="n">0.9 points</b><span>off, second closest of 28 final national polls</span></div><div><b class="n">14 of 18</b><span>final state polls had the right leader</span></div><div><b class="n">476 of 506</b><span>federal and governor races called</span></div></div><p class="missed">We also missed. Our polls had the wrong leader for Texas governor, Kansas governor, Nebraska senator and Nebraska's 1st District. <a href="#record">Read every hit and miss</a>.</p></div></section>
  ${services()}${process()}
  <section class="sec"><div class="wrap"><h2>Both parties hire us</h2><div class="both"><a class="bc r" href="#articles-we-polled-the-presidents-home-county"><h3>Republican Party of Palm Beach County</h3><p>A post election study of 1,207 registered voters, by text and online panel. It had the right leader in all five statewide contests and missed the margins by 0.71 points on average.</p><span>Read the study</span></a><a class="bc d" href="#articles-new-nebraska-poll-osborn-and-ricketts"><h3>Nebraska Democratic Party</h3><p>Polls for Senate, governor and two House seats. They overstated Democrats by 6.5 points on average, our least accurate work of the year, and we published that too.</p><span>Read the poll</span></a></div></div></section>
  <section class="sec" id="t-who"><div class="wrap"><h2>Who we work with</h2><p class="lede">One method for every client. Tell us the decision and we design the study around it.</p><ul class="svc">${WORK.map(w => `<li id="w-${w[0]}"><h3>${w[1]}</h3><p>${w[2]}</p></li>`).join('')}</ul><p class="acts"><a class="btn go" href="#polling" data-to="plan">Plan your poll</a><a class="btn line" href="#contact">Send a brief</a></p></div></section>
  ${buy()}
  <section class="sec plan" id="t-plan"><svg width="0" height="0" aria-hidden="true"><symbol id="pg" viewBox="0 0 20 30"><path d="M4 28c0-6 1-9 1-13 0-3 2-4 5-4s5 1 5 4c0 4 1 7 1 13Z"/><circle cx="10" cy="6" r="4.600"/></symbol></svg><div class="wrap"><h2>Plan your poll</h2><div class="pgrid"><div><h3>Who is asking?</h3><div id="pwho" class="chips" role="group" aria-label="Who is asking"></div><h3>What do you need to know?</h3><div id="pask" class="chips" role="group" aria-label="What you need to know"></div><div class="pf"><label>Where<input id="pplace" autocomplete="off" placeholder="State, district, county or city"></label><label>By when<input id="pwhen" autocomplete="off" placeholder="A date or a week"></label></div></div><div class="pcard"><div id="pout" aria-live="polite"></div></div></div><div class="psend"><h3>Where should we send the quote?</h3>${form([...WHOF, ['notes', 'Anything else, such as budget or sample size', { w: 1, area: 1 }]], 'Get my quote')}</div></div></section>
  <section class="sec bar"><div class="wrap"><h2>We also build the tools</h2><ul class="svc">${MORE.map(s => `<li><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ul></div></section>
  <section class="sec contact" id="t-ask"><div class="wrap"><h2>Tell us what you need to decide</h2><p style="font-size:19px">Send the race or topic, the place, the timeline and a budget or sample size.</p><p style="max-width:none"><a class="n" href="mailto:${MAIL}">${MAIL}</a></p><p>Or <a href="#contact">send a brief</a> and get a written quote, usually the same business day.</p></div></section>${next('record', 'Check our record', 'articles', 'Read our polls')}`;
  film(el); wireServices(el, plan(el)); $$('.ln,.bc', el).forEach(e => reveal(e));
  const at = sub && (el.querySelector('#w-' + CSS.escape(sub)) || el.querySelector('#t-' + CSS.escape(sub))); if (at) { at.classList.add('at'); setTimeout(() => at.scrollIntoView({ block: 'center' }), 60); }
  $$('[data-to]', el).forEach(a => a.onclick = e => { e.preventDefault(); $('#t-' + a.dataset.to, el).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
}
