// The model files carry 2028 candidates by last name. This gives every page the full name.
export const FULL = Object.fromEntries(`Abbott:Greg Abbott|Bacon:Don Bacon|Bannon:Steve Bannon|Beshear:Andy Beshear|Booker:Cory Booker|Bovino:Gregory Bovino|Brown:Sherrod Brown|Burgum:Doug Burgum|Buttigieg:Pete Buttigieg|Carlson:Tucker Carlson|Christie:Chris Christie|Cooper:Roy Cooper|Cotton:Tom Cotton|Crockett:Jasmine Crockett|Cruz:Ted Cruz|Cuban:Mark Cuban|DeSantis:Ron DeSantis|Donalds:Byron Donalds|El-Sayed:Abdul El-Sayed|Emanuel:Rahm Emanuel|Fetterman:John Fetterman|Gabbard:Tulsi Gabbard|Gallego:Ruben Gallego|Greaney:Dan Greaney|Greene:Marjorie Taylor Greene|Haley:Nikki Haley|Harris:Kamala Harris|Hawley:Josh Hawley|Hinojosa:Gina Hinojosa|Huckabee Sanders:Sarah Huckabee Sanders|Kelly:Mark Kelly|Kemp:Brian Kemp|Kennedy:Robert F. Kennedy Jr.|Kennedy Jr.:Robert F. Kennedy Jr.|Khanna:Ro Khanna|Klobuchar:Amy Klobuchar|Massie:Thomas Massie|McEntee:John McEntee|Moore:Wes Moore|Murphy:Chris Murphy|Newsom:Gavin Newsom|Noem:Kristi Noem|Ocasio-Cortez:Alexandria Ocasio-Cortez|Ossoff:Jon Ossoff|Pence:Mike Pence|Polis:Jared Polis|Pritzker:JB Pritzker|Ramaswamy:Vivek Ramaswamy|Raskin:Jamie Raskin|Rubio:Marco Rubio|Shapiro:Josh Shapiro|Slotkin:Elissa Slotkin|Stefanik:Elise Stefanik|Stewart:Jon Stewart|Talarico:James Talarico|Trump Jr.:Donald Trump Jr.|Van Hollen:Chris Van Hollen|Vance:JD Vance|Walz:Tim Walz|Warnock:Raphael Warnock|Warren:Elizabeth Warren|Whitmer:Gretchen Whitmer|Youngkin:Glenn Youngkin`.split('|').map(x => x.split(':')));
export const SHORT = Object.fromEntries(Object.entries(FULL).map(([a, b]) => [b, a]));
const f = s => Object.hasOwn(FULL, s) ? FULL[s] : s;
const walk = o => typeof o === 'string' ? f(o) : Array.isArray(o) ? (o.length && typeof o[0] === 'number' && typeof o.at(-1) === 'number' ? o : o.map(walk)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [f(k), walk(v)])) : o;
/* only the parts of each file that hold candidates, so Warren County stays Warren County */
const PART = { pairs: 1, prim28: 1, primx: 1, 'play-d': ['n'], 'play-r': ['n'], home: ['nom'], model28: ['nom', 'prim', 'featured'] };
export const named = (n, d) => {
  if (n.startsWith('st/')) d.p = walk(d.p);
  else if (n === 'primaries-avg') d.forEach(a => a.names = a.names.map(f));
  else if (n === 'averages') d.forEach(a => { for (const s of [a.a, a.b]) s.label = f(s.label); });
  else if (PART[n] === 1) return walk(d);
  else PART[n]?.forEach(k => { if (d[k]) d[k] = walk(d[k]); });
  return d;
};
/* menus sort by last name */
export const byLast = (a, b) => (SHORT[a] || a.split(' ').pop()).localeCompare(SHORT[b] || b.split(' ').pop());
