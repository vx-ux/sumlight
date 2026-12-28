/* Simulated pupils: node tools/evaluate.js. Each follows one rule and sometimes
 * slips. Topics run at the same time in separate processes. Writes results.json, and
 * src/dots-kids.json: a thousand of these children, for the dots on the evidence page. */
const { execFile } = require('child_process'), fs = require('fs'), path = require('path'), B = require('../src/engine.js');
const N = 1200, OUT = path.join(__dirname, '../results.json');
if (process.argv[2]) {
  const t = process.argv[2], T = B.TOPICS[t]; let s = 11 + B.ORDER.indexOf(t); const R = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const slip = x => { if (T.kind === 'choice') return 'ab='.replace(x, '')[R() * 2 | 0]; const d = x.split(''), on = d.map((c, i) => (c === '/' ? -1 : i)).filter(i => i >= 0), i = on[R() * on.length | 0]; d[i] = String((+d[i] + (R() < 0.7 ? (R() < 0.5 ? 1 : 9) : 1 + (R() * 9 | 0))) % 10); const y = d.join(''); return T.kind === 'column' ? String(+y) : /\/0/.test(y) ? x : y; };
  const fill = (rule, p, keep = 1, sheet = 'sheetA') => T[sheet].map(q => { let x = B.answer(t, R() < keep ? rule : 'correct', q); if (R() < p) x = slip(x); return { q, x }; });
  const kids = { named: [], unknown: [] }, name = v => (B.isRule(v) || v === 'correct' ? v : null), slips = (rule, it) => it.filter(o => !B.same(o.x, B.answer(t, rule, o.q))).length;
  const run = (p, keep, opt, list) => { const c = { n: 0, right: 0, wrong: 0, fine: 0 }; for (let i = 0; i < N; i++) { const rule = T.rules[i % T.rules.length].id, it = fill(rule, p, keep), v = B.verdict(t, it, opt && opt(rule)); c.n++; const was = [c.right, c.fine, c.wrong].join(); if (v === rule) c.right++; else if (v === 'correct') c.fine++; else if (B.isRule(v) && !v.split('+').includes(rule)) c.wrong++; if (list) list.push([rule, slips(rule, it), name(v), { right: 'ok', fine: 'fine', wrong: 'bad' }[was === [c.right, c.fine, c.wrong].join() ? '' : v === rule ? 'right' : v === 'correct' ? 'fine' : 'wrong'] || 'unsure']); } return c; };
  const o = { s0: run(0, 1), s10: run(0.1, 1, undefined, kids.named), s20: run(0.2, 1), h70: run(0.05, 0.7) };
  let ours = 0, near = 0, gone = 0, keptStill = 0, keptGone = 0;
  for (let i = 0; i < N; i++) { const rule = T.rules[i % T.rules.length].id, it = fill(rule, 0.1), v = B.verdict(t, it, { without: rule }); ours += B.isRule(v);
    const best = ['correct', ...T.rules.map(r => r.id).filter(r => r !== rule)].map(r => ({ r, k: it.filter(o => B.same(o.x, B.answer(t, r, o.q))).length })).sort((a, b) => b.k - a.k)[0]; near += best.r !== 'correct'; kids.unknown.push([rule, name(v), best.r, B.isRule(v) ? 'bad' : best.r !== 'correct' ? 'unsure' : 'ok']);
    gone += B.change(t, rule, fill('correct', 0.05, 1, 'sheetB')).status === 'gone'; const k = B.change(t, rule, fill(rule, 0.1, 1, 'sheetB')).status; keptStill += k === 'still'; keptGone += k === 'gone'; }
  Object.assign(o, { unknown: { n: N, ours, closest: near }, again: { n: N, gone, keptStill, keptGone } });
  o.kids = kids; let ok = 0; for (let i = 0; i < N; i++) ok += !B.isRule(B.verdict(t, fill('correct', 0.1))); o.fineOK = { n: N, ok }; console.log(JSON.stringify(o)); return;
}
Promise.all(B.ORDER.map(t => new Promise((ok, no) => execFile(process.execPath, [__filename, t], (e, out) => (e ? no(e) : ok([t, JSON.parse(out)])))))).then(all => {
  const pc = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'n' ? v : +(100 * v / o.n).toFixed(1)])), res = {}, tot = {};
  const kids = { named: [], unknown: [] }; all.forEach(([, o]) => { for (const k in kids) kids[k].push(...o.kids[k]); delete o.kids; });
  all.forEach(([t, o]) => { res[t] = {}; for (const k in o) { res[t][k] = pc(o[k]); tot[k] ||= {}; for (const j in o[k]) tot[k][j] = (tot[k][j] || 0) + o[k][j]; } });
  res.all = Object.fromEntries(Object.entries(tot).map(([k, o]) => [k, pc(o)])); res.rules = B.RULES.length; let old = {}; try { old = JSON.parse(fs.readFileSync(OUT)); } catch { /* first run */ } res.read = old.read; res.hard = old.hard; res.photos = old.photos; res.random = old.random; res.real = old.real; fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  // A thousand dots, in the same shares as the figures: evenly picked from each kind of result.
  const n10 = v => Math.round(v * 10), a = res.all, pick = (list, kind, n) => { const l = list.filter(k => k[3] === kind); return Array.from({ length: n }, (_, i) => l[Math.floor((i + 0.5) * l.length / n)].slice(0, 3)); }, [r, w, f, near, ours] = [a.s10.right, a.s10.wrong, a.s10.fine, a.unknown.closest, a.unknown.ours].map(n10);
  fs.writeFileSync(path.join(__dirname, '../src/dots-kids.json'), JSON.stringify({ named: [...pick(kids.named, 'ok', r), ...pick(kids.named, 'unsure', 1000 - r - w - f), ...pick(kids.named, 'bad', w), ...pick(kids.named, 'fine', f)], unknown: [...pick(kids.unknown, 'ok', 1000 - near), ...pick(kids.unknown, 'unsure', near - ours), ...pick(kids.unknown, 'bad', ours)] })); console.log(JSON.stringify(res.all), Object.entries(res).filter(([, v]) => v && v.s10).map(([k, v]) => k + ' ' + v.s10.right + '/' + v.unknown.ours).join(' '));
});
