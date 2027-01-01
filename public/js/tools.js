/* Two tools on the polling pages: a sample size and margin of error calculator, and the list of our national polls with an email signup. */
import { $, $$, esc, data, date } from './lib.js';
import { form, wireForm, WHO, BUDGET } from './brief.js';

const moe = (n, N) => n > 0 ? 98 / Math.sqrt(n) * (N > n ? Math.sqrt((N - n) / (N - 1)) : N && N <= n ? 0 : 1) : 0;
const f1 = v => v.toFixed(1), n0 = v => Math.round(v).toLocaleString('en-US');
const RATE = 20, money = v => '$' + (Math.round(v / 500) * 500).toLocaleString('en-US');
const fit = n => n < 400 ? 'Below the 400 interviews most of our polls start at. It can work for one topline number in a small place.' : n <= 1500 ? 'Inside the 400 to 1,500 interviews most of our polls run.' : 'Above the 1,500 interviews most of our polls run. Samples this size are for reading small groups or several regions.';

const calc = {
  h1: 'Poll cost and sample size calculator',
  lede: 'Move the sliders to see how precise a poll of a given size is, for everyone and for the smallest group you need to read. The price estimate moves with the sample. Then send the plan and get the exact price in writing.',
  html: `<h2>Plan the sample</h2><div class="calc"><div class="cin">
   <label>Interviews <b class="n" id="cnv">800</b><input id="cn" type="range" min="200" max="3000" step="50" value="800"></label>
   <label>Smallest group you need to read, as a share of everyone <b class="n" id="cgv">20%</b><input id="cg" type="range" min="5" max="50" step="1" value="20"></label>
   <label>Size of the whole audience, if it is small<input id="cN" type="number" inputmode="numeric" min="0" step="1" placeholder="Leave empty for a state, a district or the country"></label></div>
   <div class="facts" id="cout" aria-live="polite"></div></div><p id="cfit"></p>
   <h2>How to read it</h2><ul class="hh-pts"><li>The margin of error is for a result near 50 percent at 95 percent confidence, before weighting. Weighting widens it a little, and we report the weighted figure with every poll.</li><li>The margin on a lead between two candidates is about twice the margin on one number.</li><li>A group is only as precise as the number of its own interviews. Reading a group that is one in five of the sample takes five times the interviews.</li><li>The size of the audience matters only when it is small. A poll of 800 is as precise for a state as for the country.</li><li>Cutting the margin in half takes four times the interviews, which is why most polls stop between 400 and 1,500.</li></ul>
   <h2>Common questions</h2><ul class="svc"><li><h3>How many people do you need to survey?</h3><p>Most polls run 400 to 1,500 interviews. A poll of 400 has a margin of error of about 4.9 points, 800 about 3.5, 1,000 about 3.1 and 1,500 about 2.5, before weighting.</p></li><li><h3>Does a bigger population need a bigger sample?</h3><p>No, unless the population is small. A poll of 800 is as precise for a state as for the country. The size of the audience only matters when the sample is a large share of it.</p></li><li><h3>How much does a poll cost?</h3><p>A poll of 1,250 interviews is $25,000, or $20 an interview. A longer survey or an audience that is hard to reach costs more, and a short one of an easy audience can cost less.</p></li><li><h3>How many interviews do I need to read a subgroup?</h3><p>A group is only as precise as the number of its own interviews. A group that is one in five of an 800 interview poll has 160 interviews and a margin of error near 7.7 points.</p></li><li><h3>What is the margin of error on a lead?</h3><p>About twice the margin of error on a single number, because both candidates move when one does.</p></li></ul>
   <h2>What it costs</h2><p>A poll of 1,250 interviews is $25,000, which is $20 an interview. The estimate above uses that rate for any sample size. The exact price also depends on the length of the survey and how hard the audience is to reach, so a short survey of an easy audience can come in under it and a long one of a rare audience over it. Send this plan and you get the exact price in writing, usually the same business day.</p><p>That price buys the method behind our 2026 record. Our final national poll had Democrats ahead by 13.1 points against a result of 14.0, a miss of 0.9 and second closest of 28 final national polls. Fourteen of our 18 final state polls had the right leader. We also missed, and <a href="#record">every hit and miss is published</a>.</p>${form([...WHO, BUDGET, ['notes', 'The place, the audience and the deadline', { w: 1, area: 1 }]], 'Send my plan for a quote')}
   <h2>Related research</h2><ul class="who"><li><a href="#polling-one-time-poll"><h3>Benchmark and horse race polls</h3><p>One survey on your race and your questions.</p></a></li><li><a href="#polling-market-research"><h3>Market research</h3><p>The same method for customers, members and the public.</p></a></li><li><a href="#polling-how-much-does-a-poll-cost"><h3>How much does a poll cost?</h3><p>What sets the price, and how to check a pollster before you pay.</p></a></li></ul>`,
  wire(el) {
    const n = $('#cn', el), g = $('#cg', el), N = $('#cN', el), out = $('#cout', el);
    const draw = () => { const v = +n.value, s = +g.value / 100, P = +N.value || 0, gn = v * s, gm = moe(gn, P * s);
      $('#cnv', el).textContent = n0(v); $('#cgv', el).textContent = g.value + '%';
      out.innerHTML = `<div><b class="n">±${f1(moe(v, P))}</b><span>points, margin of error for everyone</span></div><div><b class="n">${n0(gn)}</b><span>interviews in your smallest group</span></div><div><b class="n">±${f1(gm)}</b><span>points, margin of error for that group</span></div><div><b class="n">${money(v * RATE)}</b><span>estimated price, at the rate of a 1,250 interview poll for $25,000</span></div>`;
      $('#cfit', el).textContent = (P && P <= v ? 'That is every member of the audience, so there is no sampling error left. ' : '') + fit(v) + (gn < 100 ? ' A group under 100 interviews is too small to report on its own.' : ''); };
    [n, g, N].forEach(x => x.addEventListener('input', draw)); draw();
    wireForm($('.brief', el), () => ({ need: `Sample plan: ${n0(+n.value)} interviews, smallest group ${g.value}%` + (+N.value ? `, audience of ${n0(+N.value)}` : '') }));
  }
};

const SKIP = ['our-2026-report-card-every-poll-every'];
const track = {
  h1: 'On Point national poll tracker',
  lede: 'Every national poll we have published, newest first, with the headline number and the full release. Leave your email and we send you each new one.',
  html: `<h2>Every national release</h2><div id="twaves"><p>Loading the polls</p></div>
   <h2>Get each national poll by email</h2><p>One email when a national poll is released, with the topline and the link. Nothing else.</p>${form(WHO, 'Email me each release')}
   <h2>Put your own question on the next one</h2><p>Omnibus clients add a question or a short battery to our national poll and share the cost of fieldwork. Your results are private unless you choose to release them.</p><p class="acts"><a class="btn go" href="#polling-omnibus-questions">How omnibus questions work</a><a class="btn line" href="#averages">See the polling averages</a></p>
   <h2>How these polls are done</h2><ul class="hh-pts"><li>Each poll is a sample of registered voters, weighted and reported among registered and likely voters.</li><li>Undecided voters are leaned, and each release shows the leaned and the as asked numbers.</li><li>Our final national poll of 2026 had Democrats ahead by 13.1 points against a result of 14.0, a miss of 0.9 and second closest of 28 final national polls.</li><li>We publish the misses too. <a href="#record">Read every hit and miss</a>.</li></ul>`,
  async wire(el) {
    wireForm($('.brief', el), () => ({ need: 'National poll emails' }), { mark: 'tracker_signup', sent: d => `<h3>You are on the list</h3><p>We email <b>${esc(d.email)}</b> when the next national poll is released.</p>` });
    const A = (await data('articles')).filter(a => (a.p || []).includes('US') && !SKIP.includes(a.s));
    $('#twaves', el).innerHTML = `<ul class="svc">${A.map(a => `<li><a href="#articles-${a.s}"><h3>${esc(a.t)}</h3></a><p>${date(a.d)}. ${esc(a.l || '')}. ${esc(a.x || '')}</p></li>`).join('')}</ul>`;
  }
};
export const TOOLS = { 'sample-size-calculator': calc, 'national-tracker': track };
