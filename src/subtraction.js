/* Column subtraction and its wrong rules.
 * Each rule is a small procedure that does column subtraction the way a child
 * who holds that misunderstanding would. Diagnosis runs every procedure on the
 * questions the child answered and keeps the ones that reproduce the answers.
 * No model, no network, no dependencies. Runs in a browser and in Node. */
(function (root) {
  'use strict';

  const digits = n => String(n).split('').reverse().map(Number); // ones first
  const toNumber = ds => Number(ds.slice().reverse().join(''));

  /* Take one from the columns to the left of i, the taught way.
   * Leaves the digits alone if there is nothing to take from. */
  function regroup(T, i) {
    let j = i + 1;
    while (j < T.length && T[j] === 0) j++;
    if (j >= T.length) return false;
    T[j]--;
    for (let k = i + 1; k < j; k++) T[k] = 9;
    return true;
  }

  /* Runs the column method. `rule` may override three moments:
   *   column(t, b, ctx) -> a digit, or undefined to carry on as taught
   *   borrow(T, i)      -> changes the top digits when a column needs ten
   *   blank(t)          -> what is written when the bottom digit is missing */
  function columns(a, b, rule) {
    const T = digits(a), B = digits(b), out = [], steps = [];
    for (let i = 0; i < T.length; i++) {
      const missing = i >= B.length;
      const bottom = missing ? 0 : B[i];
      let t = T[i], d, how = 'plain';
      if (missing && t >= 0 && rule.blank) {
        d = rule.blank(t);
        how = 'rule';
      } else {
        d = rule.column ? rule.column(t, bottom, { i, missing, original: digits(a)[i] }) : undefined;
        if (d !== undefined) how = 'rule';
      }
      if (d === undefined) {
        if (t < bottom) {
          how = 'borrow';
          if (i === T.length - 1) { d = bottom - t; how = 'rule'; } // nothing left to borrow from
          else { (rule.borrow || regroup)(T, i); d = t + 10 - bottom; if (rule.borrow) how = 'rule'; }
        } else d = t - bottom;
      }
      steps.push({ top: digits(a)[i], now: t, bottom: missing ? null : bottom, wrote: d, how });
      out.push(d);
    }
    return { answer: toNumber(out.map(d => (d === null ? '' : d))), steps };
  }

  const taught = {};
  /* `prior` is the starting weight. Where VanLehn (1985) lists the bug, it is
   * the number of pupils, out of 1,147 US pupils in grades 2 to 5, who had it
   * on its own, with a floor of 2. The others are not in his table and get a
   * small weight chosen by hand. */
  const RULES = [
    { id: 'smaller-from-larger', prior: 103,
      column: (t, b) => (t < b ? b - t : undefined) },
    { id: 'no-decrement', prior: 10,
      borrow: () => {} },
    { id: 'zero-if-too-small', prior: 3,
      column: (t, b, c) => (t < b && !c.missing ? 0 : undefined) },
    { id: 'stops-at-zero', prior: 10,
      // turns the 0 into 9 but never takes one from the column beyond it
      borrow: (T, i) => { if (T[i + 1] === 0) T[i + 1] = 9; else T[i + 1]--; } },
    { id: 'no-payback-at-zero', prior: 34,
      // adds ten, but when the next digit is 0 there is "nothing to take", so takes nothing
      borrow: (T, i) => { if (T[i + 1] !== 0) T[i + 1]--; } },
    { id: 'skips-the-zero', prior: 13,
      // takes one from beyond the zero and leaves the zero as it was
      borrow: (T, i) => { let j = i + 1; while (j < T.length && T[j] === 0) j++; if (j < T.length) T[j]--; } },
    { id: 'pays-back-only-first', prior: 4,
      // only ever takes one from the first digit, and only when it is next door
      borrow: (T, i) => { if (i + 1 === T.length - 1) T[i + 1]--; } },
    { id: 'zero-becomes-ten', prior: 3,
      // takes one from beyond the zero, then leaves the zero worth a full ten
      borrow: (T, i) => { let j = i + 1; while (j < T.length && T[j] === 0) j++;
        if (j < T.length) { T[j]--; for (let k = i + 1; k < j; k++) T[k] = 10; } },
      column: (t, b) => (t === 10 && b === 0 ? 10 : undefined) },
    { id: 'zero-minus-n-is-n', prior: 3,
      column: (t, b) => (t === 0 && b > 0 ? b : undefined) },
    { id: 'zero-minus-n-is-zero', prior: 2,
      column: (t, b) => (t === 0 && b > 0 ? 0 : undefined) },
    { id: 'n-minus-zero-is-zero', prior: 2,
      column: (t, b, c) => (b === 0 && !c.missing ? 0 : undefined) },
    { id: 'n-minus-n-is-n', prior: 2,
      column: (t, b, c) => (t === b && !c.missing ? t : undefined) },
    { id: 'borrow-from-leftmost', prior: 6,
      borrow: T => { T[T.length - 1]--; } },
    { id: 'adds-the-ten', prior: 2,
      borrow: (T, i) => { T[i + 1]++; } },
    { id: 'forgets-the-ones', prior: 2,
      // borrows a ten but then forgets the digit that was already there
      ten: true },
    { id: 'drops-top-digits', prior: 2,
      blank: () => null },
    { id: 'lines-up-left', prior: 2, whole: true },
    { id: 'counts-the-start', prior: 2,
      column: (t, b, c) => (b > 0 && t >= b ? Math.min(9, t - b + 1) : undefined) },
    { id: 'adds-instead', prior: 5, whole: true },
  ];

  function runRule(rule, a, b) {
    if (rule.id === 'adds-instead') {
      const T = digits(a), B = digits(b), steps = [], s = digits(a + b);
      T.forEach((t, i) => steps.push({ top: t, now: t, bottom: i < B.length ? B[i] : null, wrote: s[i], how: 'rule' }));
      if (s.length > T.length) steps.push({ top: null, now: null, bottom: null, wrote: s[T.length], how: 'rule' });
      return { answer: a + b, steps };
    }
    if (rule.id === 'lines-up-left') {
      const shift = String(a).length - String(b).length;
      const moved = b * 10 ** shift;
      if (shift <= 0 || moved > a) return columns(a, b, taught);
      const r = columns(a, moved, taught);
      r.steps.forEach((s, i) => { if (i < shift) s.bottom = null; s.how = 'rule'; });
      return r;
    }
    if (rule.ten) {
      const r = columns(a, b, taught);
      r.steps.forEach(s => { if (s.how === 'borrow') { s.wrote = 10 - s.bottom; s.how = 'rule'; } });
      r.answer = toNumber(r.steps.map(s => s.wrote));
      return r;
    }
    return columns(a, b, rule);
  }

  /* Real pupils often have two bugs at once, so rules that act at different
   * moments are also tried in pairs. */
  const by = id => RULES.find(r => r.id === id);
  const BORROWING = ['no-decrement', 'stops-at-zero', 'no-payback-at-zero', 'skips-the-zero', 'pays-back-only-first', 'zero-becomes-ten', 'borrow-from-leftmost'];
  const ZEROS = ['zero-minus-n-is-n', 'zero-minus-n-is-zero', 'n-minus-zero-is-zero', 'n-minus-n-is-n'];
  const join = (x, y) => ({ id: x + '+' + y, parts: [x, y], prior: [x, y].includes('zero-minus-n-is-n') ? 4 : 1,
    column: (t, b, c) => { for (const r of [by(y), by(x)]) { const d = r.column && r.column(t, b, c); if (d !== undefined) return d; } },
    borrow: by(x).borrow || by(y).borrow, blank: by(x).blank || by(y).blank });
  const PAIRS = [];
  for (const x of BORROWING) for (const y of ZEROS) PAIRS.push(join(x, y));
  for (const [x, y] of [[0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]) PAIRS.push(join(ZEROS[x], ZEROS[y]));
  for (const y of ['n-minus-zero-is-zero', 'n-minus-n-is-n', 'drops-top-digits']) PAIRS.push(join('smaller-from-larger', y));

  const CORRECT = { id: 'correct', prior: 300 };
  const NONE = { id: 'none', prior: 120 };
  const ALL = [CORRECT, ...RULES, ...PAIRS];
  const partsOf = id => (byId[id] && byId[id].parts) || [id];
  const byId = Object.fromEntries([...ALL, NONE].map(r => [r.id, r]));

  const memo = new Map(); // the same few questions are asked of every rule, again and again
  function answer(id, a, b) {
    if (id === 'correct') return a - b;
    const key = id + a + '-' + b;
    let x = memo.get(key);
    if (x === undefined) memo.set(key, x = runRule(byId[id], a, b).answer);
    return x;
  }
  const trace = (id, a, b) => (id === 'correct' ? columns(a, b, taught) : runRule(byId[id], a, b));

  const FIT = 0.65; // share of answers a rule must explain; set by simulation, see README
  const SLIP = 0.08; // assumed chance that a child following a rule slips on one question
  // Relative weights, not exact probabilities: slips land near the true answer
  // more often than anywhere at random, hence the factor of 4.
  function likelihood(id, item) {
    const right = item.a - item.b;
    const spread = 1 / (10 ** String(item.a).length); // a slip could land on any answer
    if (id === 'none') return item.x === right ? 0.5 : 0.5 * spread * 4;
    return item.x === answer(id, item.a, item.b) ? 1 - SLIP : SLIP * spread * 4;
  }

  /* items: [{a, b, x}] with x the child's answer.
   * Returns every explanation with its share of belief, and a careful verdict. */
  function diagnose(items, { without, fit = FIT } = {}) { // the options are for testing
    // The same question with the same answer twice is one piece of evidence.
    const done = items.filter((q, i) => Number.isInteger(q.a) && Number.isInteger(q.b) && Number.isInteger(q.x) && q.a >= q.b
      && items.findIndex(o => o.a === q.a && o.b === q.b && o.x === q.x) === i);
    const ranked = [...ALL, NONE].filter(r => !partsOf(r.id).includes(without)).map(r => {
      const w = done.reduce((s, q) => s + Math.log(likelihood(r.id, q)), Math.log(r.prior));
      const fits = r.id === 'none' ? 0 : done.filter(q => answer(r.id, q.a, q.b) === q.x).length;
      const told = r.id === 'none' || r.id === 'correct' ? 0
        : done.filter(q => answer(r.id, q.a, q.b) === q.x && q.x !== q.a - q.b).length;
      return { id: r.id, w, fits, told };
    });
    const top = Math.max(...ranked.map(r => r.w));
    const sum = ranked.reduce((s, r) => s + Math.exp(r.w - top), 0);
    ranked.forEach(r => { r.p = Math.exp(r.w - top) / sum; });
    ranked.sort((x, y) => y.p - x.p);
    const wrong = done.filter(q => q.x !== q.a - q.b).length;
    const best = ranked[0];
    // Several pairs can share a part. Then the part is known even if its partner is not.
    const share = id => ranked.reduce((t, r) => t + (partsOf(r.id).includes(id) ? r.p : 0), 0);
    let named = partsOf(best.id).filter(id => id !== 'none').map(id => ({ id, p: share(id) }));
    const firm = named.filter(r => r.p >= 0.6);
    const p = firm.length ? Math.min(...firm.map(r => r.p)) : best.p;
    // A favourite that leaves too many answers unexplained is not an answer:
    // the child may be using a rule that is not on this list.
    const covers = best.fits >= fit * done.length && best.told >= fit * wrong;
    let state;
    if (!done.length) state = 'empty';
    else if (best.id === 'correct') state = best.p >= 0.9 && done.length >= 4 ? 'sure' : best.p >= 0.6 ? 'likely' : 'unsure';
    else if (best.id === 'none') state = done.length >= 4 && best.p >= 0.8 ? 'none' : 'unsure';
    else if (!covers && done.length >= 4) state = 'none';
    else if (p >= 0.95 && firm.length && best.told >= 3) state = 'sure';
    else if (p >= 0.6 && firm.length && best.told >= 2) state = 'likely';
    else state = 'unsure';
    named = (state === 'sure' || state === 'likely') ? firm.map(r => r.id) : [];
    return { ranked, best, named, state, n: done.length, wrong };
  }

  /* Pool of short questions that a child could be asked next. */
  const POOL = (() => {
    const out = [];
    for (const a of [40, 50, 52, 58, 61, 63, 70, 74, 82, 85, 91, 95]) for (const b of [6, 8, 15, 17, 24, 27, 28, 36, 38, 47, 49])
      if (a - b > 9) out.push({ a, b });
    for (const a of [140, 203, 302, 305, 346, 352, 400, 407, 425, 500, 524, 603, 634, 702, 853])
      for (const b of [11, 21, 28, 46, 104, 127, 138, 158, 165, 204, 236, 278, 304]) if (a - b > 9) out.push({ a, b });
    return out;
  })();

  const entropy = groups => -groups.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);

  /* The question whose answer would best separate the explanations still alive.
   * Beliefs are flattened so that a favourite still has to survive a real test. */
  function nextQuestion(items, opt) {
    const { ranked } = diagnose(items, opt);
    const alive = ranked.filter(r => r.id !== 'none').map(r => ({ id: r.id, p: Math.sqrt(r.p) + 0.002 }));
    const total = alive.reduce((s, r) => s + r.p, 0);
    const used = new Set(items.map(q => q.a + '-' + q.b));
    const seenTop = new Set(items.map(q => q.a));
    const lead = ranked.find(r => r.id !== 'none').id;
    // Stay with two-digit questions if that is all the child has been given.
    const small = lead !== 'correct' && items.every(q => q.a < 100);
    let best = null;
    for (const q of POOL) {
      if (small && q.a > 99) continue;
      if (used.has(q.a + '-' + q.b)) continue;
      const groups = {};
      alive.forEach(r => { const x = answer(r.id, q.a, q.b); groups[x] = (groups[x] || 0) + r.p / total; });
      let score = entropy(Object.values(groups));
      if (seenTop.has(q.a)) score -= 0.3; // a fresh question looks less like a repeat
      if (q.b < 10) score -= 1; // two digits taken away show more of the method
      if (q.a > 99) score -= 0.12; // prefer a shorter question when it is nearly as good
      if (lead !== 'correct' && answer(lead, q.a, q.b) === q.a - q.b) score -= 2;
      if (!best || score > best.score + 1e-9) best = { ...q, score };
    }
    const outcomes = {};
    ranked.filter(r => r.id !== 'none').forEach(r => {
      const x = answer(r.id, best.a, best.b);
      (outcomes[x] = outcomes[x] || { x, p: 0, ids: [] }).ids.push(r.id);
      outcomes[x].p += r.p;
    });
    return { a: best.a, b: best.b, predicted: answer(lead, best.a, best.b), lead,
      outcomes: Object.values(outcomes).sort((m, n) => n.p - m.p) };
  }

  /* Two matching ten-question sheets chosen by tools/pick-sheet.js: A for the
   * first check, B for the re-check. */
  const list = qs => qs.map(([a, b]) => ({ a, b }));
  const SHEET = list([[50, 11], [41, 12], [60, 13], [201, 14], [301, 103], [200, 15], [120, 104], [220, 16], [121, 106], [300, 108]]);
  const SHEET_B = list([[70, 17], [42, 18], [80, 19], [302, 23], [303, 105], [400, 22], [122, 107], [230, 21], [123, 109], [401, 205]]);

  /* What to tell a teacher about one child's sheet. Stricter than diagnose():
   * a wrong rule is only named when at least three wrong answers show it. */
  function verdict(items, opt) {
    const d = diagnose(items, opt);
    if (!d.n) return 'blank';
    if (d.n < 4) return 'few';
    if (d.best.id === 'correct' && d.named.length) return 'correct';
    return d.named.length && d.best.told >= 3 ? d.named.join('+') : 'none';
  }

  /* One question to ask a group before teaching it, with what the named rule
   * would write. It is always a question the rule gets wrong. */
  function checkQuestion(v, items) {
    const used = q => items.some(o => o.a === q.a && o.b === q.b), wrong = q => answer(v, q.a, q.b) !== q.a - q.b;
    let q = nextQuestion(items);
    if (!wrong(q)) q = POOL.find(o => o.b > 9 && !used(o) && wrong(o));
    return { a: q.a, b: q.b, x: answer(v, q.a, q.b) };
  }

  /* Did the rule go away? "Gone" needs right answers on at least two questions
   * that the old rule would have got wrong. */
  function change(before, items) {
    const now = verdict(items), was = isRule(before) ? before.split('+') : [];
    if (now === 'blank') return { now, status: 'wait' };
    if (isRule(now)) return { now, status: now.split('+').some(r => was.includes(r)) ? 'still' : 'changed' };
    const tested = was.every(r => items.filter(q => q.x === q.a - q.b && answer(r, q.a, q.b) !== q.x).length >= 2);
    return { now, status: now === 'correct' && tested ? 'gone' : 'notsure' };
  }
  const isRule = v => !['blank', 'few', 'correct', 'none'].includes(v);

  /* Six questions for the mistaken-friend sheet. None is on either sheet, the
   * rule gets them wrong (except sometimes the third, see below), and no other
   * single rule on the list explains the first three. Shorter questions are preferred. */
  const friendMemo = {};
  function friendQuestions(id) {
    if (friendMemo[id]) return friendMemo[id];
    const taken = new Set([...SHEET, ...SHEET_B].map(q => q.a + '-' + q.b));
    const list = POOL.filter(q => { const x = answer(id, q.a, q.b); return !taken.has(q.a + '-' + q.b) && x !== q.a - q.b && x > 9 && x < 1000; });
    let rivals = RULES.map(r => r.id).filter(r => r !== id);
    const out = [];
    while (out.length < 6 && out.length < list.length) {
      let best = null;
      list.forEach((q, i) => {
        if (out.includes(q)) return;
        const left = rivals.filter(r => answer(r, q.a, q.b) === answer(id, q.a, q.b)).length;
        const score = -10 * left - (q.a > 99 ? 4 : 0) - (out.some(o => o.a === q.a) ? 6 : 0) - (out.some(o => o.b === q.b) ? 5 : 0) - (q.b < 10 ? 2 : 0) - ((i * 7) % 11) / 11;
        if (!best || score > best.score) best = { q, score };
      });
      out.push(best.q);
      rivals = rivals.filter(r => answer(r, best.q.a, best.q.b) === answer(id, best.q.a, best.q.b));
    }
    // If another rule still fits the first three, swap the third for a question
    // that this rule gets right and the other rule gets wrong.
    const same = qs => RULES.filter(r => r.id !== id && qs.every(q => answer(r.id, q.a, q.b) === answer(id, q.a, q.b)));
    const left = same(out.slice(0, 3));
    if (left.length) {
      const two = same(out.slice(0, 2));
      const fair = POOL.filter(q => !taken.has(q.a + '-' + q.b) && q.b > 9 && answer(id, q.a, q.b) === q.a - q.b);
      const split = q => two.filter(r => answer(r.id, q.a, q.b) === q.a - q.b).length;
      out[2] = fair.reduce((m, q) => (split(q) < split(m) ? q : m));
    }
    return (friendMemo[id] = out);
  }

  root.Subtraction = { friendQuestions, checkQuestion, verdict, change, isRule, SHEET, SHEET_B, PAIRS, partsOf, RULES, ALL, byId, answer, trace, diagnose, nextQuestion, POOL, SLIP };
  if (typeof module !== 'undefined') module.exports = root.Subtraction;
})(typeof globalThis !== 'undefined' ? globalThis : this);
