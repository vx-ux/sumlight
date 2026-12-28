const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const B = require('../src/engine.js'), P = require('./published.js');
const topics = B.ORDER, sheets = t => [B.TOPICS[t].sheetA, B.TOPICS[t].sheetB], fill = (t, r, sheet) => sheet.map(q => ({ q, x: r === 'correct' ? B.TOPICS[t].right(q) : B.answer(t, r, q) }));
const eachRule = f => topics.forEach(t => B.TOPICS[t].rules.forEach(r => f(t, r.id)));
const ctx = { Sumlight: B }; ctx.globalThis = ctx; vm.createContext(ctx);
const W = vm.runInContext(['rules.js', 'words.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n') + '\n;({RULE_WORDS,WORDS,ROOTS,THOUGHTS,ROOT_EX})', ctx);

test('subtraction answers match the published examples and the hand-worked ones', () => { for (const [id, a, b, x] of [...P.examples, ...P.byHand]) assert.equal(B.answer('sub', id, { a, b }), String(x), `${id}: ${a} - ${b}`); });
test('other topics match published examples', () => {
  const has = (t, q, x) => assert.ok(B.TOPICS[t].rules.some(r => B.same(B.answer(t, r.id, q), x)), JSON.stringify(q) + ' ' + x);
  has('add', { a: 77, b: 54 }, '121'); has('add', { a: 47, b: 38 }, '715'); has('add', { a: 67, b: 4 }, '17'); has('mul', { a: 56, b: 2 }, '102'); has('mul', { a: 302, b: 4 }, '1248'); has('frac', { n: 3, d: 4, m: 1, e: 3 }, '4/7');
});
test('fifty rules, each with one of five ideas and words in both languages', () => {
  let n = 0; eachRule((t, r) => { n++; assert.ok(W.ROOTS[B.rootOf[r]], r); assert.equal(B.topicOf[r], t); for (const l of ['en', 'hi']) { const w = W.RULE_WORDS[r][l]; assert.equal(w.length, 4, r + l); w.forEach(s => assert.ok(s.trim(), r + l)); } }); assert.equal(n, 50);
});
test('without slips, both sheets of every topic name every rule, and the right method', () => {
  topics.forEach(t => sheets(t).forEach(s => assert.equal(B.verdict(t, fill(t, 'correct', s)), 'correct')));
  eachRule((t, r) => sheets(t).forEach(s => assert.equal(B.verdict(t, fill(t, r, s)), r)));
});
test('the right answers are right', () => {
  for (const t of topics) for (const s of sheets(t)) { assert.equal(s.length, 10); for (const q of s) {
    const x = B.TOPICS[t].right(q), v = t === 'frac' ? q.n / q.d + q.m / q.e : { add: q.a + q.b, sub: q.a - q.b, mul: q.a * q.b }[t];
    if (t === 'frac') { const [n, d] = x.split('/').map(Number); assert.ok(Math.abs(n / d - v) < 1e-9); } else if (v !== undefined && B.TOPICS[t].kind === 'column') assert.equal(+x, v);
    else { const a = q.x !== undefined ? +q.x : q.n / q.d, b = q.y !== undefined ? +q.y : q.m / q.e; assert.equal(x, a === b ? '=' : a > b ? 'a' : 'b'); } } }
});
test('an empty or short sheet is never named', () => { for (const t of topics) { const s = B.TOPICS[t].sheetA; assert.equal(B.verdict(t, s.map(q => ({ q, x: null }))), 'blank'); eachRule((u, r) => { if (u === t) assert.ok(!B.isRule(B.verdict(t, fill(t, r, s).map((o, i) => (i < 2 ? o : { ...o, x: null }))))); }); } });
test('a rule is gone only after the second sheet shows it', () => {
  eachRule((t, r) => { const s = B.TOPICS[t].sheetB; assert.equal(B.change(t, r, fill(t, 'correct', s)).status, 'gone', r); assert.equal(B.change(t, r, fill(t, r, s)).status, 'still', r); assert.equal(B.change(t, r, s.map(q => ({ q, x: null }))).status, 'wait');
    assert.notEqual(B.change(t, r, fill(t, 'correct', s).map(o => (B.isRight(t, o.q, B.answer(t, r, o.q)) ? o : { ...o, x: null }))).status, 'gone', r); });
});
test('Golu’s questions show the mistake and are on no worksheet', () => eachRule((t, r) => { const used = new Set(sheets(t).flat().map(B.key)), qs = B.questionsFor(t, r); assert.ok(qs.length >= 6, r); qs.forEach(q => { assert.ok(!used.has(B.key(q)), r); assert.ok(!B.isRight(t, q, B.answer(t, r, q)), r); }); }));
test('the check Golu’s sheet asks for really shows that adding fractions went wrong', () => {
  const val = s => { const [n, d] = s.split('/').map(Number); return n / d; };
  B.TOPICS.frac.rules.forEach(({ id }) => { const q = B.questionsFor('frac', id)[0], x = B.answer('frac', id, q), [, a, b] = W.WORDS.en.friend.check('frac', q, x, 'Golu'); const f = (a + ' ' + b).match(/\d+\/\d+/g);
    if (a.startsWith('Take')) assert.ok(Math.abs(val(f[1]) - val(f[0]) - val(f[2])) > 1e-9, id); else assert.ok(val(x) <= val(f[f.length - 1]), id); });
});
test('typed answers are read safely', () => { assert.equal(B.parse('sub', ' ०४६ '), '46'); assert.equal(B.parse('sub', '4x'), null); assert.equal(B.parse('frac', '2 / 5'), '2/5'); assert.equal(B.parse('frac', '2/0'), null); assert.equal(B.parse('dec', 'Same'), '='); assert.equal(B.parse('dec', 'c'), null); });
test('every rule and idea has its own Golu words, and each idea sheet shows mistakes its rules really make', () => {
  const { GOLU_RULES, IDEAS } = require('../src/golu.js');
  eachRule((t, r) => { for (const l of ['en', 'hi']) { const w = GOLU_RULES[r] && GOLU_RULES[r][l]; assert.ok(w && w[0] && w[1], r + ' ' + l); } });
  for (const root of Object.keys(W.ROOTS)) {
    const i = IDEAS[root]; assert.ok(i, root); for (const l of ['en', 'hi']) for (const k of ['ask', 'hear', 'do', 'why', 'see', 'right']) assert.ok(i[l][k], root + l + k);
    for (const [t, q, r] of [i.guess, ...i.you]) { assert.equal(B.rootOf[r], root, r); assert.ok(!B.same(B.answer(t, r, q), B.TOPICS[t].right(q)), r); }
  }
});
test('our rules give the wrong answers real pupils gave in two studies', () => {
  const { adding: a, comparing } = require('./real-pupils.js');
  for (const [r, [x]] of Object.entries(a.ours)) assert.ok(B.same(B.answer('frac', r, a.sum), x), r);
  const share = a.right.map((r, i) => Math.round(1000 * Object.values(a.ours).reduce((s, o) => s + o[1][i], 0) / (100 - r - a.blank[i])) / 10);
  assert.deepEqual(share, [95.9, 91.7, 92, 91.9]);
  for (const [n, d, m, e, right] of comparing) { const q = { n, d, m, e }; assert.equal(B.same(B.answer('cfrac', 'cf-bigger-numbers', q), B.TOPICS.cfrac.right(q)), right > 50, `${n}/${d} ${m}/${e}`); }
});

test('an answer one digit away from the rule the rest follow is pointed out, and nothing else is', () => {
  const qs = B.TOPICS.frac.sheetA, xs = '2/5 3/7 3/7 2/7 2/7 2/61 3/13 5/15 4/18 5/19'.split(' '), off = (t, l, x) => B.oneDigitOff(t, l.map((q, i) => ({ q, x: x[i] })));
  assert.equal(off('frac', qs, xs)[5], '2/11'); assert.equal(off('frac', qs, xs).filter(Boolean).length, 1);
  xs[5] = '9/99'; assert.deepEqual(off('frac', qs, xs).filter(Boolean), []);
  assert.deepEqual(off('dec', B.TOPICS.dec.sheetA, [...'aabbaabbaa']).filter(Boolean), []);
});
