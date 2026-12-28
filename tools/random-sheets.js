/* Do the chosen questions help? node tools/random-sheets.js
 * The same simulated children (slipping on 1 answer in 10) do our ten questions, and then
 * ten questions drawn at random from the same pool. Adds how often the right rule is named to results.json. */
const { execFile } = require('child_process'), fs = require('fs'), OUT = require('path').join(__dirname, '../results.json'), B = require('../src/engine.js');
const N = 1200;
if (process.argv[2]) {
  const t = process.argv[2], T = B.TOPICS[t]; let s = 5 + B.ORDER.indexOf(t); const R = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pool = T.pool(), draw = () => pool[Math.floor(R() * pool.length)];
  const slip = x => { if (T.kind === 'choice') return 'ab='.replace(x, '')[Math.floor(R() * 2)]; const d = x.split(''), on = d.map((c, i) => (c === '/' ? -1 : i)).filter(i => i >= 0), i = on[Math.floor(R() * on.length)]; d[i] = String((+d[i] + 1 + Math.floor(R() * 9)) % 10); const y = d.join(''); return T.kind === 'column' ? String(+y) : /\/0/.test(y) ? x : y; };
  const c = { ours: 0, random: 0, oursWrong: 0, randomWrong: 0 };
  for (let i = 0; i < N; i++) { const rule = T.rules[i % T.rules.length].id;
    for (const [k, qs] of [['ours', T.sheetA], ['random', (() => { const l = new Map(); while (l.size < 10) { const q = draw(); l.set(JSON.stringify(q), q); } return [...l.values()]; })()]]) {
      const v = B.verdict(t, qs.map(q => { const x = B.answer(t, rule, q); return { q, x: R() < 0.1 ? slip(x) : x }; })); c[k] += v === rule; c[k + 'Wrong'] += v === 'correct' || (B.isRule(v) && !v.split('+').includes(rule)); } }
  console.log(JSON.stringify(c)); return;
}
Promise.all(B.ORDER.map(t => new Promise((ok, no) => execFile(process.execPath, [__filename, t], (e, out) => (e ? no(e) : ok([t, JSON.parse(out)])))))).then(all => {
  const sum = {}; all.forEach(([t, c]) => { console.log(t, Object.entries(c).map(([k, v]) => `${k} ${(100 * v / N).toFixed(1)}`).join('  ')); for (const k in c) sum[k] = (sum[k] || 0) + c[k]; });
  const pc = k => +(100 * sum[k] / N / all.length).toFixed(1), r = JSON.parse(fs.readFileSync(OUT)); r.random = { n: N * all.length, ours: pc('ours'), random: pc('random'), oursWrong: pc('oursWrong'), randomWrong: pc('randomWrong') };
  fs.writeFileSync(OUT, JSON.stringify(r, null, 1)); console.log('all', r.random);
});
