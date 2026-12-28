/* Sumlight on real children's answers: node tools/real-children.js <answers.json>
 * Data: Fraction Misconceptions Across Grade 4 and Grade 5, Di Lonardo Burr and others,
 * https://osf.io/hce9v/ (not included here). answers.json: for each child, four visits of
 * [24 comparisons as C, X or blank, answer to 5/8 + 2/8, answer to 1/2 + 2/3].
 * Nothing in Sumlight was tuned on this data. Adds the figures to results.json, and a thousand of
 * the predicted answers, without any child's number, to src/dots-real.json for the evidence page. */
const fs = require('fs'), path = require('path'), B = require('../src/engine.js'), kids = JSON.parse(fs.readFileSync(process.argv[2]));
const Q = '5/8 2/3,5/7 1/3,1/8 3/8,3/5 5/7,7/9 1/9,2/3 2/7,6/7 5/7,7/9 7/8,6/7 1/7,4/9 4/5,4/9 3/7,1/8 5/8,5/6 3/4,7/8 2/5,5/9 8/9,2/5 1/5,1/4 5/9,4/7 5/6,1/4 1/5,2/5 2/7,3/5 3/8,2/9 8/9,4/7 4/5,3/7 3/4'.split(',').map(p => { const [a, b] = p.split(' ').map(f => f.split('/').map(Number)); return { n: a[0], d: a[1], m: b[0], e: b[1] }; });
const right = q => B.TOPICS.cfrac.right(q), x = (q, c) => (c === 'C' ? right(q) : c === 'X' ? (right(q) === 'a' ? 'b' : 'a') : null), pc = (a, b) => +(100 * a / b).toFixed(1);
const s = { halves: 0, wrongRule: 0, correct: 0, unsure: 0 }, hit = { rule: [0, 0, 0, 0], correct: [0, 0, 0, 0], unsure: [0, 0, 0, 0] }, names = {}, single = {}, dots = { ok: [], bad: [] }; let children = new Set(), visits = 0;
kids.forEach((k, c) => k.forEach(([f], t) => {
  if (f.filter(v => v === 'C' || v === 'X').length < 20) return; visits++; children.add(c); const items = Q.map((q, i) => ({ q, x: x(q, f[i]) }));
  for (const half of [0, 1]) {
    const seen = items.filter((_, i) => i % 2 === half), rest = items.filter((o, i) => i % 2 !== half && o.x), v = B.verdict('cfrac', seen), d = B.diagnose('cfrac', seen), near = d.ranked.find(r => r.id !== 'none').id; s.halves++;
    const kind = B.isRule(v) ? 'rule' : v === 'correct' ? 'correct' : 'unsure'; s[{ rule: 'wrongRule' }[kind] || kind]++; if (kind === 'rule') names[v] = (names[v] || 0) + 1;
    const score = seen.filter(o => o.x === right(o.q)).length / seen.filter(o => o.x).length, id = kind === 'rule' ? v : kind === 'correct' ? 'correct' : near;
    rest.forEach(o => { const h = hit[kind]; h[0]++; const said = o.x === B.answer('cfrac', id, o.q); h[1] += said; if (kind === 'rule') B.TOPICS.cfrac.rules.forEach(r => { single[r.id] = (single[r.id] || 0) + (o.x === B.answer('cfrac', r.id, o.q)); }); if (kind === 'rule') dots[said ? 'ok' : 'bad'].push([v, Q.indexOf(o.q), o.x]); h[2] += o.x === right(o.q); h[3] += (score >= 0.5) === (o.x === right(o.q)); });
  }
}));
console.log('children', children.size, 'tests', visits, s, names);
for (const k in hit) console.log(k, 'answers', hit[k][0], '| Sumlight or closest rule', pc(hit[k][1], hit[k][0]), '| assume right', pc(hit[k][2], hit[k][0]), '| from score', pc(hit[k][3], hit[k][0]));
// One idea in two topics
const whole = k => B.isRule(k) && k.split('+').some(r => B.rootOf[r] === 'whole'), T = [];
kids.forEach((k, c) => k.forEach(([f, , sum], t) => { if (f.filter(v => v === 'C' || v === 'X').length < 20 || !/^\d+\/\d+$/.test(sum)) return; T.push({ c, t, across: sum === '3/5', ok: B.same(sum, '7/6'), v: B.verdict('cfrac', Q.map((q, i) => ({ q, x: x(q, f[i]) }))) }); }));
const share = l => `${l.filter(o => whole(o.v)).length} of ${l.length} (${pc(l.filter(o => whole(o.v)).length, l.length)}%)`;
for (const t of [0, 1, 2, 3, null]) { const l = T.filter(o => t === null || o.t === t); console.log('visit', t === null ? 'all' : t + 1, 'whole-number rule in comparing: adds across', share(l.filter(o => o.across)), '| any other answer', share(l.filter(o => !o.across)), '| other WRONG answer', share(l.filter(o => !o.across && !o.ok))); }
// Next visit
let same = 0, other = 0, ok = 0, un = 0; kids.forEach((k, c) => { for (let t = 0; t < 3; t++) { const a = T.find(o => o.c === c && o.t === t), b = T.find(o => o.c === c && o.t === t + 1); if (!a || !b || !B.isRule(a.v)) continue; if (b.v === a.v) same++; else if (B.isRule(b.v)) other++; else if (b.v === 'correct') ok++; else un++; } });
console.log('next visit after a named rule: same', same, 'another rule', other, 'correct', ok, 'not sure', un);

const at = (t, across) => { const l = T.filter(o => o.t === t && o.across === across); return pc(l.filter(o => whole(o.v)).length, l.length); }, n = same + other + ok + un, OUT = path.join(__dirname, '../results.json'), r = JSON.parse(fs.readFileSync(OUT));
r.real = { children: children.size, tests: visits, named: pc(s.wrongRule, s.halves), correct: pc(s.correct, s.halves), answers: hit.rule[0], hit: pc(hit.rule[1], hit.rule[0]), score: pc(hit.rule[3], hit.rule[0]), common: pc(single[Object.keys(names).sort((a, b) => names[b] - names[a])[0]], hit.rule[0]), bestSingle: pc(Math.max(...Object.values(single)), hit.rule[0]), closest: pc(hit.unsure[1], hit.unsure[0]), across: [0, 1, 2, 3].map(t => at(t, true)), others: [0, 1, 2, 3].map(t => at(t, false)), next: { same: pc(same, n), other: pc(other, n), correct: pc(ok, n), unsure: pc(un, n) } };
fs.writeFileSync(OUT, JSON.stringify(r, null, 1)); console.log(r.real);
const pick = (l, k) => Array.from({ length: k }, (_, i) => l[Math.floor((i + 0.5) * l.length / k)]), good = Math.round(r.real.hit * 10);
fs.writeFileSync(path.join(__dirname, '../src/dots-real.json'), JSON.stringify({ q: Q, a: [...pick(dots.ok, good), ...pick(dots.bad, 1000 - good)] }));
