/* Picks two matching ten-question sheets for each topic so that every pair of
 * rules (and the right method) gives different answers on as many questions as
 * possible. Prints them, and writes them into src/engine.js. */
const fs = require('fs'), path = require('path');
const B = require('../src/engine.js'), S = require('../src/subtraction.js');
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const out = {};
for (const id of B.ORDER) {
  const t = B.TOPICS[id];
  if (id === 'sub') { out.sub = { a: S.SHEET, b: S.SHEET_B }; continue; }
  const pool = t.pool(), ids = ['correct', ...t.rules.map(r => r.id)];
  const A = pool.map(q => ids.map(r => B.answer(id, r, q)));
  const pairs = []; ids.forEach((_, i) => ids.forEach((_, j) => { if (i < j) pairs.push([i, j]); }));
  const cost = q => (q.a > 99 ? 0.05 : 0) + (q.b > 99 ? 0.05 : 0) + (q.d ? Math.max(q.d, q.e) / 150 : 0);
  const score = set => {
    const d = pairs.map(([i, j]) => set.reduce((s, k) => s + !B.same(A[k][i], A[k][j]), 0));
    const m = Math.min(...d), rep = set.length * 4 - new Set(set.flatMap(k => Object.entries(pool[k]).map(e => e.join()))).size;
    const bal = t.kind === 'choice' ? Math.abs(set.filter(k => A[k][0] === 'a').length - 5) : 0;
    return m * 10 + d.reduce((s, x) => s + Math.min(x, 5), 0) / d.length - set.reduce((s, k) => s + cost(pool[k]), 0) - rep * 0.06 - bal * 0.8;
  };
  const search = banned => { let best = null;
    for (let run = 0; run < 14; run++) {
      const ok = pool.map((_, i) => i).filter(i => !banned.has(i)); let set = []; while (set.length < 10) { const k = ok[Math.floor(rnd() * ok.length)]; if (!set.includes(k)) set.push(k); }
      let s = score(set);
      for (let n = 0; n < 2500; n++) { const c = set.slice(); const k = ok[Math.floor(rnd() * ok.length)]; if (c.includes(k)) continue; c[Math.floor(rnd() * 10)] = k; const v = score(c); if (v >= s) { set = c; s = v; } }
      if (!best || s > best.s) best = { s, set };
    } return best; };
  const a = search(new Set()), b = search(new Set(a.set));
  const nice = r => r.set.map(k => pool[k]).sort((p, q) => (p.a || 0) - (q.a || 0) || (p.d || 0) - (q.d || 0));
  out[id] = { a: nice(a), b: nice(b) };
  console.log(id, a.s.toFixed(1), b.s.toFixed(1), out[id].a.map(q => Object.values(q).join(' ')).join(' | '));
}
const f = path.join(__dirname, '../src/engine.js');
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*SHEETS\*\/.*?\/\*END\*\//s, () => '/*SHEETS*/' + JSON.stringify(out) + '/*END*/'));
