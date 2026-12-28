/* Sumlight engine.
 * Every wrong rule is a small procedure that answers a question the way a child
 * who holds that idea would. Diagnosis runs all of them on the questions the
 * child answered and keeps the ones that reproduce the answers.
 * Answers are strings: '26', '2/5', or 'a', 'b', '=' for "which is bigger?".
 * No network, no dependencies. Runs in a browser and in Node. */
(function (root) {
  'use strict';
  const S = root.Subtraction || require('./subtraction.js');

  const col = n => String(n).split('').reverse().map(Number); // ones first
  const num = ds => String(Number(ds.slice().reverse().join('')));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a * b / gcd(a, b);

  /* ---------- adding in columns ---------- */
  function add(q, r = {}) {
    const A = col(q.a), B = col(q.b), out = [], n = Math.max(A.length, B.length);
    let carry = 0;
    for (let i = 0; i < n; i++) {
      const lone = i >= A.length || i >= B.length, s = lone && r.lone ? r.lone(A[i] ?? B[i], carry) : (A[i] || 0) + (B[i] || 0) + carry;
      const z = !lone && r.zero && (A[i] === 0 || B[i] === 0) ? r.zero(carry) : null;
      if (z !== null) { out.push(z); carry = 0; continue; }
      if (s === null) continue;
      if (r.whole && s > 9) { out.push(...col(s)); carry = 0; continue; }
      if (s > 9 && r.swap && i < n - 1) { out.push(Math.floor(s / 10)); carry = s % 10; continue; }
      if (s > 9 && i === n - 1) { out.push(s % 10); if (!r.noLast) out.push(Math.floor(s / 10)); carry = 0; continue; }
      out.push(s % 10); carry = s > 9 && !r.noCarry ? Math.floor(s / 10) : r.always ? 1 : 0;
    }
    return num(out);
  }
  const ADD = [
    { id: 'add-writes-both', root: 'column', prior: 30, f: q => add(q, { whole: true }) },
    { id: 'add-no-carry', root: 'step', prior: 60, f: q => add(q, { noCarry: true }) },
    { id: 'add-carries-ones', root: 'step', prior: 8, f: q => add(q, { swap: true }) },
    { id: 'add-drops-last', root: 'step', prior: 6, f: q => add(q, { noLast: true }) },
    { id: 'add-always-carries', root: 'step', prior: 4, f: q => add(q, { always: true }) },
    { id: 'add-lines-up-left', root: 'column', prior: 12, f: q => { const d = String(q.a).length - String(q.b).length; return String(d > 0 ? q.a + q.b * 10 ** d : q.a * 10 ** -d + q.b); } },
    { id: 'add-every-digit', root: 'column', prior: 4, f: q => String([...String(q.a) + String(q.b)].reduce((s, d) => s + +d, 0)) },
    { id: 'add-drops-lone', root: 'zero', prior: 5, f: q => add(q, { lone: () => null }) },
    { id: 'add-zero-is-zero', root: 'zero', prior: 4, f: q => add(q, { zero: () => 0 }) },
  ];

  /* ---------- multiplying by one digit ---------- */
  function times(q, r = {}) {
    const A = col(q.a), out = [];
    let carry = 0;
    A.forEach((d, i) => {
      const last = i === A.length - 1;
      let p = r.first ? (d + carry) * q.b : d * q.b + carry;
      if (d === 0 && r.zero) p = q.b + carry;
      if (r.onlyOnes && i) p = d + carry;
      if (last) { out.push(...col(p)); return; }
      if (r.whole) { out.push(...col(p)); return; }
      if (r.swap && p > 9) { out.push(Math.floor(p / 10)); carry = p % 10; return; }
      out.push(p % 10); carry = r.noCarry ? 0 : Math.floor(p / 10);
    });
    return num(out);
  }
  const TIMES = [
    { id: 'times-no-carry', root: 'step', prior: 40, f: q => times(q, { noCarry: true }) },
    { id: 'times-carry-first', root: 'step', prior: 30, f: q => times(q, { first: true }) },
    { id: 'times-carries-ones', root: 'step', prior: 6, f: q => times(q, { swap: true }) },
    { id: 'times-writes-both', root: 'column', prior: 25, f: q => times(q, { whole: true }) },
    { id: 'times-only-ones', root: 'column', prior: 12, f: q => times(q, { onlyOnes: true }) },
    { id: 'times-zero-is-n', root: 'zero', prior: 20, f: q => times(q, { zero: true }) },
    { id: 'times-adds', root: 'step', prior: 8, f: q => String(q.a + q.b) },
  ];

  /* ---------- adding fractions: q = {n, d, m, e} for n/d + m/e ---------- */
  const F = (n, d) => n + '/' + d;
  const FRAC = [
    { id: 'frac-adds-across', root: 'whole', prior: 100, f: q => F(q.n + q.m, q.d + q.e) },
    { id: 'frac-tops-only', root: 'step', prior: 25, f: q => { const l = lcm(q.d, q.e); return F(q.n + q.m, l); } },
    { id: 'frac-bigger-bottom', root: 'whole', prior: 20, f: q => F(q.n + q.m, Math.max(q.d, q.e)) },
    { id: 'frac-multiplies', root: 'step', prior: 12, f: q => F(q.n * q.m, q.d * q.e) },
    { id: 'frac-adds-bottoms-multiplies-tops', root: 'step', prior: 3, f: q => F(q.n * q.m, q.d + q.e) },
  ];

  /* ---------- which is bigger? 'a', 'b' or '=' ---------- */
  const pick = (x, y) => (x > y ? 'a' : x < y ? 'b' : '=');
  const CFRAC = [
    { id: 'cf-bigger-numbers', root: 'whole', prior: 100, f: q => (q.d === q.e ? pick(q.n, q.m) : pick(q.d, q.e)) },
    { id: 'cf-bigger-top', root: 'whole', prior: 25, f: q => (q.n === q.m ? pick(q.d, q.e) : pick(q.n, q.m)) },
    { id: 'cf-smaller-bottom', root: 'stretch', prior: 35, f: q => (q.d === q.e ? pick(q.n, q.m) : pick(q.e, q.d)) },
    { id: 'cf-smaller-numbers', root: 'stretch', prior: 6, f: q => (q.d === q.e ? pick(q.m, q.n) : pick(q.e, q.d)) },
    { id: 'cf-gap', root: 'stretch', prior: 35, f: q => pick(q.e - q.m, q.d - q.n) },
  ];
  /* decimals are strings so that 0.50 keeps its last zero: q = {x, y} */
  const frac = s => String(s).split('.')[1], whole = s => +String(s).split('.')[0];
  const dec = inner => q => (whole(q.x) !== whole(q.y) ? pick(whole(q.x), whole(q.y)) : inner(frac(q.x), frac(q.y)));
  const DEC = [
    { id: 'dec-longer', root: 'whole', prior: 100, f: dec((p, r) => pick(+p, +r)) },
    { id: 'dec-shorter', root: 'stretch', prior: 45, f: dec((p, r) => (p.length !== r.length ? pick(r.length, p.length) : pick(+p, +r))) },
    { id: 'dec-reverse', root: 'stretch', prior: 25, f: dec((p, r) => pick(+r, +p)) },
    { id: 'dec-zero-ignored', root: 'zero', prior: 15, f: dec((p, r) => { const u = p.replace(/0/g, ''), v = r.replace(/0/g, ''); return pick(+('0.' + u), +('0.' + v)); }) },
    { id: 'dec-two-places', root: 'step', prior: 20, f: dec((p, r) => pick(+('0.' + p.slice(0, 2)), +('0.' + r.slice(0, 2)))) },
  ];

  /* ---------- subtraction keeps its own richer procedures ---------- */
  const ROOTS = { 'smaller-from-larger': 'column', 'zero-if-too-small': 'column', 'lines-up-left': 'column',
    'stops-at-zero': 'zero', 'no-payback-at-zero': 'zero', 'skips-the-zero': 'zero', 'zero-becomes-ten': 'zero', 'zero-minus-n-is-n': 'zero', 'zero-minus-n-is-zero': 'zero', 'n-minus-zero-is-zero': 'zero', 'drops-top-digits': 'zero' };
  const subRule = r => ({ id: r.id, prior: r.prior, parts: r.parts, root: ROOTS[r.id] || 'step', f: q => String(S.answer(r.id, q.a, q.b)) });
  const SUB = S.RULES.map(subRule), SUBPAIRS = S.PAIRS.map(subRule);

  const two = l => l.map(([a, b]) => ({ a, b })), fr = l => l.map(([n, d, m, e]) => ({ n, d, m, e })), de = l => l.map(([x, y]) => ({ x, y }));
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* Each topic: its rules, the true answer, two matching sheets of ten (chosen
   * by tools/pick-sheets.js) and a pool of other questions. */
  const SHEETS = /*SHEETS*/{"add":{"a":[{"a":24,"b":8},{"a":58,"b":45},{"a":67,"b":54},{"a":68,"b":38},{"a":75,"b":27},{"a":86,"b":80},{"a":140,"b":26},{"a":305,"b":59},{"a":328,"b":80},{"a":407,"b":76}],"b":[{"a":58,"b":54},{"a":67,"b":45},{"a":68,"b":59},{"a":75,"b":54},{"a":86,"b":76},{"a":140,"b":27},{"a":140,"b":8},{"a":305,"b":38},{"a":407,"b":13},{"a":458,"b":80}]},"sub":{"a":[{"a":50,"b":11},{"a":41,"b":12},{"a":60,"b":13},{"a":201,"b":14},{"a":301,"b":103},{"a":200,"b":15},{"a":120,"b":104},{"a":220,"b":16},{"a":121,"b":106},{"a":300,"b":108}],"b":[{"a":70,"b":17},{"a":42,"b":18},{"a":80,"b":19},{"a":302,"b":23},{"a":303,"b":105},{"a":400,"b":22},{"a":122,"b":107},{"a":230,"b":21},{"a":123,"b":109},{"a":401,"b":205}]},"mul":{"a":[{"a":104,"b":4},{"a":104,"b":6},{"a":205,"b":7},{"a":207,"b":7},{"a":207,"b":6},{"a":304,"b":6},{"a":304,"b":3},{"a":304,"b":4},{"a":306,"b":6},{"a":308,"b":2}],"b":[{"a":104,"b":7},{"a":205,"b":4},{"a":205,"b":2},{"a":205,"b":6},{"a":207,"b":2},{"a":207,"b":3},{"a":304,"b":7},{"a":306,"b":3},{"a":308,"b":6},{"a":308,"b":4}]},"cfrac":{"a":[{"n":1,"d":2,"m":2,"e":4},{"n":2,"d":3,"m":10,"e":11},{"n":3,"d":6,"m":4,"e":8},{"n":5,"d":7,"m":2,"e":7},{"n":7,"d":8,"m":3,"e":6},{"n":4,"d":9,"m":1,"e":2},{"n":8,"d":10,"m":5,"e":7},{"n":9,"d":10,"m":7,"e":11},{"n":6,"d":11,"m":8,"e":10},{"n":10,"d":12,"m":6,"e":12}],"b":[{"n":1,"d":2,"m":2,"e":3},{"n":2,"d":3,"m":4,"e":6},{"n":4,"d":5,"m":4,"e":6},{"n":3,"d":6,"m":1,"e":2},{"n":6,"d":8,"m":5,"e":7},{"n":5,"d":9,"m":3,"e":10},{"n":9,"d":10,"m":8,"e":9},{"n":8,"d":11,"m":9,"e":11},{"n":10,"d":11,"m":7,"e":12},{"n":5,"d":12,"m":10,"e":12}]},"frac":{"a":[{"n":1,"d":2,"m":1,"e":3},{"n":1,"d":2,"m":2,"e":5},{"n":2,"d":3,"m":1,"e":4},{"n":1,"d":3,"m":1,"e":4},{"n":1,"d":4,"m":1,"e":3},{"n":1,"d":5,"m":1,"e":6},{"n":1,"d":6,"m":2,"e":7},{"n":2,"d":7,"m":3,"e":8},{"n":3,"d":8,"m":1,"e":10},{"n":3,"d":10,"m":2,"e":9}],"b":[{"n":1,"d":2,"m":1,"e":5},{"n":1,"d":3,"m":1,"e":5},{"n":1,"d":4,"m":2,"e":7},{"n":1,"d":4,"m":2,"e":5},{"n":3,"d":5,"m":1,"e":4},{"n":3,"d":5,"m":1,"e":3},{"n":1,"d":6,"m":1,"e":10},{"n":2,"d":7,"m":1,"e":6},{"n":3,"d":8,"m":2,"e":9},{"n":3,"d":10,"m":3,"e":8}]},"dec":{"a":[{"x":"0.04","y":"0.4"},{"x":"0.625","y":"0.62"},{"x":"0.217","y":"0.21"},{"x":"0.5","y":"0.50"},{"x":"0.345","y":"0.34"},{"x":"0.4","y":"0.04"},{"x":"0.73","y":"0.731"},{"x":"0.05","y":"0.12"},{"x":"0.562","y":"0.91"},{"x":"0.62","y":"0.09"}],"b":[{"x":"0.21","y":"0.07"},{"x":"0.12","y":"0.125"},{"x":"0.7","y":"0.625"},{"x":"0.731","y":"0.73"},{"x":"0.09","y":"0.9"},{"x":"0.05","y":"0.5"},{"x":"0.915","y":"0.91"},{"x":"0.40","y":"0.4"},{"x":"0.87","y":"0.09"},{"x":"0.125","y":"0.128"}]}}/*END*/;
  const TOPICS = {
    add: { op: '+', kind: 'column', rules: ADD, right: q => String(q.a + q.b), priorOK: 300, spread: q => 4 / 10 ** String(q.a + q.b).length,
      pool: () => { const o = []; for (const a of [24, 36, 45, 47, 58, 67, 68, 75, 86, 140, 156, 234, 245, 267, 305, 328, 346, 407, 458, 536, 627]) for (const b of [5, 8, 13, 26, 27, 38, 45, 54, 59, 76, 80, 97, 127, 165, 208, 275]) if (a > b && a + b < 1000) o.push({ a, b }); return o; } },
    sub: { op: '−', kind: 'column', rules: SUB, pairs: SUBPAIRS, right: q => String(q.a - q.b), priorOK: 300, spread: q => 4 / 10 ** String(q.a).length, pool: () => S.POOL.filter(q => q.b > 9) },
    mul: { op: '×', kind: 'column', rules: TIMES, right: q => String(q.a * q.b), priorOK: 200, spread: q => 4 / 10 ** String(q.a * q.b).length,
      pool: () => { const o = []; for (const a of [14, 16, 23, 24, 26, 27, 34, 36, 37, 43, 46, 48, 53, 56, 64, 67, 104, 205, 207, 304, 306, 308, 124, 136, 243, 326]) for (const b of [2, 3, 4, 6, 7]) o.push({ a, b }); return o; } },
    frac: { op: '+', kind: 'fraction', rules: FRAC, right: q => { const l = lcm(q.d, q.e); return F(q.n * l / q.d + q.m * l / q.e, l); }, priorOK: 120, spread: () => 0.02,
      pool: () => { const o = []; for (const [n, d] of [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6], [3, 8], [2, 7], [3, 10]]) for (const [m, e] of [[1, 3], [1, 4], [1, 5], [1, 6], [2, 5], [2, 7], [1, 8], [3, 8], [1, 10], [2, 9]]) if (d !== e && n / d + m / e < 1) o.push({ n, d, m, e }); return o; } },
    cfrac: { op: '?', kind: 'choice', rules: CFRAC, right: q => pick(q.n * q.e, q.m * q.d), priorOK: 120, spread: () => 0.5,
      pool: () => { const o = []; for (const d of range(2, 12)) for (const n of range(1, d - 1)) for (const e of range(2, 12)) for (const m of range(1, e - 1)) if ((n !== m || d !== e) && Math.abs(n / d - m / e) < 0.45) o.push({ n, d, m, e }); return o; } },
    dec: { op: '?', kind: 'choice', rules: DEC, right: q => pick(+q.x, +q.y), priorOK: 120, spread: () => 0.5,
      pool: () => { const v = ['0.5', '0.36', '0.8', '0.75', '0.4', '0.125', '0.07', '0.7', '0.65', '0.3', '0.45', '0.453', '0.09', '0.6', '0.217', '0.21', '0.50', '0.05', '0.62', '0.625', '0.9', '0.34', '0.345', '0.40', '0.04', '0.18', '0.2', '0.73', '0.731', '0.12', '0.128', '0.56', '0.562', '0.87', '0.874', '0.915', '0.91', '0.3', '0.38'].filter((x, i, l) => l.indexOf(x) === i), o = []; for (const x of v) for (const y of v) if (x !== y) o.push({ x, y }); return o; } },
  };
  const ORDER = ['add', 'sub', 'mul', 'cfrac', 'frac', 'dec'];
  const cache = {};
  for (const [id, t] of Object.entries(TOPICS)) {
    t.id = id; t.all = [...t.rules, ...(t.pairs || [])]; t.by = Object.fromEntries(t.all.map(r => [r.id, r]));
    t.sheetA = (SHEETS[id] || {}).a || []; t.sheetB = (SHEETS[id] || {}).b || [];
  }
  const RULES = ORDER.flatMap(id => TOPICS[id].rules.map(r => ({ ...r, topic: id })));
  const topicOf = Object.fromEntries(RULES.map(r => [r.id, r.topic])), rootOf = Object.fromEntries(RULES.map(r => [r.id, r.root]));

  const key = q => Object.values(q).join('_');
  /* What the child who follows `rule` writes. */
  function answer(topic, rule, q) {
    const t = TOPICS[topic];
    if (rule === 'correct') return t.right(q);
    const k = topic + rule + key(q);
    return cache[k] ?? (cache[k] = t.by[rule].f(q));
  }
  /* 5/6 and 10/12 are the same answer; 2/5 and 4/10 are too. */
  function same(x, y) {
    if (x === y) return true;
    if (typeof x !== 'string' || typeof y !== 'string' || !x.includes('/') || !y.includes('/')) return false;
    const [a, b] = x.split('/').map(Number), [c, d] = y.split('/').map(Number);
    return b > 0 && d > 0 && a * d === b * c;
  }
  const isRight = (topic, q, x) => same(x, TOPICS[topic].right(q));

  const FIT = 0.65; // share of answers a rule must explain before it is named
  const SLIP = 0.08; // assumed chance that a child following a rule slips on one question
  const NONE = 'none';
  const partsOf = (t, id) => (t.by[id] && t.by[id].parts) || [id];

  /* items: [{q, x}], x being the child's answer or null.
   * Returns every explanation with its share of belief, and a careful verdict. */
  function diagnose(topic, items, { without, fit = FIT } = {}) {
    const t = TOPICS[topic], done = items.filter(o => o.x !== null && o.x !== undefined && o.x !== '');
    const right = done.map(o => isRight(topic, o.q, o.x)), wrong = right.filter(r => !r).length;
    const list = [{ id: 'correct', prior: t.priorOK }, ...t.all.filter(r => !partsOf(t, r.id).includes(without)), { id: NONE, prior: t.id === 'sub' ? 120 : 60 }];
    const ranked = list.map(r => {
      let w = Math.log(r.prior), fits = 0, told = 0;
      done.forEach((o, i) => {
        const sp = t.spread(o.q);
        if (r.id === NONE) { w += Math.log(right[i] ? 0.5 : 0.5 * sp); return; }
        const hit = same(o.x, answer(topic, r.id, o.q));
        w += Math.log(hit ? 1 - SLIP : SLIP * sp);
        if (hit) { fits++; if (!right[i] && r.id !== 'correct') told++; }
      });
      return { id: r.id, w, fits, told };
    });
    const top = Math.max(...ranked.map(r => r.w)), sum = ranked.reduce((s, r) => s + Math.exp(r.w - top), 0);
    ranked.forEach(r => { r.p = Math.exp(r.w - top) / sum; });
    ranked.sort((x, y) => y.p - x.p);
    const best = ranked[0];
    const share = id => ranked.reduce((s, r) => s + (partsOf(t, r.id).includes(id) ? r.p : 0), 0);
    const firm = partsOf(t, best.id).filter(id => id !== NONE).map(id => ({ id, p: share(id) })).filter(r => r.p >= 0.6);
    const p = firm.length ? Math.min(...firm.map(r => r.p)) : best.p;
    // A favourite that leaves too many answers unexplained is not an answer:
    // the child may hold an idea that is not on this list.
    const covers = best.fits >= fit * done.length && best.told >= fit * wrong;
    let state = 'unsure';
    if (!done.length) state = 'empty';
    else if (best.id === 'correct') state = best.p >= 0.9 && done.length >= 4 ? 'sure' : best.p >= 0.6 ? 'likely' : 'unsure';
    else if (best.id === NONE) state = done.length >= 4 && best.p >= 0.8 ? 'none' : 'unsure';
    else if (!covers && done.length >= 4) state = 'none';
    else if (p >= 0.95 && firm.length && best.told >= 3) state = 'sure';
    else if (p >= 0.6 && firm.length && best.told >= 2) state = 'likely';
    return { ranked, best, named: state === 'sure' || state === 'likely' ? firm.map(r => r.id) : [], state, n: done.length, wrong };
  }

  /* What to tell a teacher about one child's sheet: 'blank', 'few', 'correct',
   * 'none' (not sure) or a rule. Stricter than diagnose(): a wrong rule needs
   * three wrong answers that show it. */
  function verdict(topic, items, opt) {
    const d = diagnose(topic, items, opt);
    if (!d.n) return 'blank';
    if (d.n < 4) return 'few';
    if (d.best.id === 'correct' && d.named.length) return 'correct';
    return d.named.length && d.best.told >= 3 ? d.named.join('+') : 'none';
  }
  const isRule = v => !['blank', 'few', 'correct', 'none'].includes(v);
  const rootsOf = v => (isRule(v) ? [...new Set(v.split('+').map(id => rootOf[id]))] : []);

  /* One digit away from the rule every other answer follows: a slip, or a
   * misread digit. Returns the rule's answer for those questions, so the teacher
   * can be asked to look at the paper. */
  function oneDigitOff(topic, items) {
    const id = diagnose(topic, items).best.id, v = verdict(topic, items);
    return items.map(o => {
      const want = v === 'correct' || isRule(v) ? answer(topic, id, o.q) : null, x = o.x;
      if (!want || !x || !/\d/.test(x) || same(x, want) || x.length !== want.length) return null;
      return [...x].filter((c, i) => c !== want[i]).length === 1 && x.indexOf('/') === want.indexOf('/') ? want : null;
    });
  }

  /* Did the rule go away? "Gone" needs right answers on at least two questions
   * that the old rule would have got wrong. */
  function change(topic, before, items) {
    const now = verdict(topic, items), was = isRule(before) ? before.split('+') : [];
    if (now === 'blank') return { now, status: 'wait' };
    if (isRule(now)) return { now, status: now.split('+').some(r => was.includes(r)) ? 'still' : 'changed' };
    const tested = was.every(r => items.filter(o => o.x !== null && isRight(topic, o.q, o.x) && !isRight(topic, o.q, answer(topic, r, o.q))).length >= 2);
    return { now, status: now === 'correct' && tested ? 'gone' : 'notsure' };
  }

  /* Questions a rule gets wrong that no sheet uses. The first three also rule
   * out as many other explanations as they can. */
  const memoQ = {};
  function questionsFor(topic, rule, n = 7) {
    const k = topic + rule; if (memoQ[k]) return memoQ[k];
    const t = TOPICS[topic], used = new Set([...t.sheetA, ...t.sheetB].map(key));
    const size = q => (q.a > 99 ? 4 : 0) + (q.b > 99 ? 2 : 0) + (q.d ? Math.max(q.d, q.e) / 3 : 0) + (q.x ? (q.x + q.y).length / 3 : 0);
    const list = t.pool().filter(q => { const x = answer(topic, rule, q); return !used.has(key(q)) && !same(x, t.right(q)) && !/^\D?0$|^-/.test(x); });
    let rivals = t.rules.map(r => r.id).filter(r => r !== rule);
    const out = [];
    while (out.length < n && out.length < list.length) {
      let best = null;
      list.forEach((q, i) => {
        if (out.includes(q)) return;
        const left = rivals.filter(r => same(answer(topic, r, q), answer(topic, rule, q))).length;
        const vals = Object.values(q), rep = out.reduce((s, o) => s + Object.values(o).filter((v, j) => v === vals[j]).length, 0);
        const flip = t.kind === 'choice' ? 3 * out.filter(o => answer(topic, rule, o) === answer(topic, rule, q)).length : 0;
        const score = -10 * left - size(q) - 4 * rep - flip - ((i * 7) % 11) / 11;
        if (!best || score > best.score) best = { q, score };
      });
      out.push(best.q);
      rivals = rivals.filter(r => same(answer(topic, r, best.q), answer(topic, rule, best.q)));
    }
    return (memoQ[k] = out);
  }
  /* One question to ask a group before teaching it, with what the rule predicts. */
  function checkQuestion(topic, v) {
    const q = questionsFor(topic, v)[6] || questionsFor(topic, v)[0];
    return { q, x: answer(topic, v, q) };
  }

  /* Reads what somebody typed. Returns null if it isn't an answer. With the
   * question, a comparison can also be answered with the number itself. */
  function parse(topic, s, q) {
    s = String(s).replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)).trim();
    const k = TOPICS[topic].kind;
    if (k === 'column') return /^\d{1,6}$/.test(s) ? String(+s) : null;
    if (k === 'fraction') { const m = /^(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(s); return m && +m[2] ? +m[1] + '/' + +m[2] : null; }
    s = s.toLowerCase(); if (q) { const t = s.replace(/\s/g, '').replace(/^\./, '0.'), [l, r] = topic === 'dec' ? [q.x, q.y] : [q.n + '/' + q.d, q.m + '/' + q.e]; if (t === l) return 'a'; if (t === r) return 'b'; }
    return s === 'same' ? '=' : ['a', 'b', '='].includes(s) ? s : null;
  }

  root.Sumlight = { TOPICS, ORDER, RULES, topicOf, rootOf, rootsOf, answer, isRight, same, diagnose, verdict, oneDigitOff, isRule, change, questionsFor, checkQuestion, parse, trace: S.trace, key };
  if (typeof module !== 'undefined') module.exports = root.Sumlight;
})(typeof globalThis !== 'undefined' ? globalThis : this);
