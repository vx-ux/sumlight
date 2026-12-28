/* Golu's sheet: one printed page about a friend who makes the group's own
 * mistake. Drawn on a canvas in millimetres, like the worksheet. */
(function (root) {
  'use strict';
  const S = root.Sheet, B = root.Sumlight, HAND = 'Kalam,"Anek Devanagari",cursive', BLUE = '#1f3fd6';
  const { text, line, box, fraction, column } = S;
  const val = (n, d) => n / d;

  /* A question with (or without) an answer in Golu's handwriting. */
  function sum(g, topic, q, x, y, ans, wide = 39) {
    const t = B.TOPICS[topic], hand = { face: HAND, color: BLUE, w: 700, align: 'center' };
    if (t.kind === 'column') {
      const r = x + 44; column(g, q.a, t.op, q.b, r, y + 9, 8, 8.5);
      if (ans) ans.split('').reverse().forEach((d, k) => text(g, d, r - 4 - k * 8, y + 31, 9.5, hand)); else line(g, r - wide, y + 33, r, y + 33, 0.3, S.PALE);
    } else if (t.kind === 'fraction') {
      fraction(g, q.n, q.d, x + 7, y + 15, 7); text(g, '+', x + 15, y + 17.5, 7, { align: 'center' }); fraction(g, q.m, q.e, x + 23, y + 15, 7); text(g, '=', x + 31, y + 17, 6, { align: 'center' });
      if (ans) { const [n, d] = ans.split('/'); fraction(g, n, d, x + 41, y + 15, 7.6, hand); } else line(g, x + 36, y + 15, x + 46, y + 15, 0.4);
    } else {
      const far = (q.x + q.y).length > 7 ? 2 : 0, a = x + 11 - far, b = x + 35 + far, ring = cx => { g.strokeStyle = BLUE; g.lineWidth = 0.7; g.beginPath(); g.ellipse(cx, y + 15, 10.2, 11.5, -0.12, 0.2, 6.6); g.stroke(); };
      if (q.x !== undefined) { text(g, q.x, a, y + 18, 7.5, { w: 600, align: 'center' }); text(g, q.y, b, y + 18, 7.5, { w: 600, align: 'center' }); }
      else { fraction(g, q.n, q.d, a, y + 15, 7); fraction(g, q.m, q.e, b, y + 15, 7); }
      if (ans === 'a') ring(a); else if (ans === 'b') ring(b); else if (ans === '=') text(g, '=', x + 23, y + 18.5, 9, hand);
    }
  }
  const strip = (g, x, y, w, h, parts, fill = 0) => { for (let i = 0; i < parts; i++) { if (i < fill) { g.fillStyle = '#cfd6ea'; g.fillRect(x + i * w / parts, y, w / parts, h); } g.strokeStyle = S.INK; g.lineWidth = 0.35; g.strokeRect(x + i * w / parts, y, w / parts, h); } };
  function blocks(g, n, x, y) { // hundreds, tens and ones to scale
    const u = 2.1; g.strokeStyle = S.INK; g.lineWidth = 0.25;
    const grid = (w, h) => { for (let i = 0; i <= w; i++) { g.beginPath(); g.moveTo(x + i * u, y); g.lineTo(x + i * u, y + h * u); g.stroke(); } for (let j = 0; j <= h; j++) { g.beginPath(); g.moveTo(x, y + j * u); g.lineTo(x + w * u, y + j * u); g.stroke(); } };
    for (let i = 0; i < Math.floor(n / 100); i++) { grid(10, 10); x += 10 * u + 2; }
    for (let i = 0; i < Math.floor(n / 10) % 10; i++) { grid(1, 10); x += u + 1.6; }
    x += 1; for (let i = 0; i < n % 10; i++) { g.strokeRect(x + (i % 3) * 3.2, y + Math.floor(i / 3) * 3.2, u, u); }
    return x + 10;
  }
  /* Words that may take two or three lines. Returns how many it took. */
  function wrap(g, s, x, y, size, max, o = {}) {
    text(g, '', x, y, size, o); const lines = ['']; s.split(' ').forEach(w => { const l = lines[lines.length - 1]; if (l && g.measureText(l + ' ' + w).width > max) lines.push(w); else lines[lines.length - 1] = l ? l + ' ' + w : w; });
    lines.forEach((l, i) => text(g, l, x, y + i * size * 1.38, size, o)); return lines.length;
  }
  /* A number line in ten steps, with some of its points named. */
  function numberLine(g, x, y, w, marks) { line(g, x, y, x + w, y, 0.5); for (let i = 0; i <= 10; i++) { line(g, x + i * w / 10, y - (i % 10 ? 1.8 : 3), x + i * w / 10, y + (i % 10 ? 1.8 : 3), i % 10 ? 0.3 : 0.5); if (marks[i] !== undefined) text(g, marks[i], x + i * w / 10, y + 9, 5, { align: 'center', w: 600 }); } }
  /* Empty place-value boxes with a number to write in each row. */
  function places(g, heads, rows, x, y, cw = 15, rh = 8) { heads.forEach((h, i) => text(g, h, x + 26 + (i + 0.5) * cw, y, 4.4, { align: 'center', w: 600, color: '#4a4f60' })); rows.forEach((r, k) => { text(g, r, x + 20, y + 7.4 + k * rh, 5.6, { align: 'right', w: 600 }); heads.forEach((h, i) => { g.strokeStyle = S.INK; g.lineWidth = 0.35; g.strokeRect(x + 26 + i * cw, y + 1.6 + k * rh, cw, rh); }); }); }
  const cut2 = v => (Math.floor(+v * 100 + 1e-6) / 100); // 0.125 lies between 0.12 and 0.13
  /* The question again as something to see and touch. */
  function picture(g, topic, q, x, y, w, pic, words) {
    if (pic === 'places') places(g, words.hto, [q.a, q.b], x, y + 2);
    else if (pic === 'jumps') numberLine(g, x + 6, y + 8, w - 20, Array.from({ length: 11 }, (_, i) => i));
    else if (pic === 'line') { const long = Math.max(q.x.length, q.y.length) > 4, lo = long ? Math.min(cut2(q.x), cut2(q.y)) : 0; numberLine(g, x + 6, y + 8, w - 20, { 0: long ? lo.toFixed(2) : 0, 10: long ? (lo + 0.01).toFixed(2) : 1 }); [q.x, q.y].forEach((v, k) => text(g, v, x + w / 2 - 20 + k * 40, y + 22, 7, { align: 'center', w: 600 })); }
    else if (pic === 'groups') for (let i = 0; i < q.b; i++) { const gw = Math.min(56, (w - 4) / q.b - 4); g.strokeStyle = S.PALE; g.lineWidth = 0.5; g.beginPath(); g.roundRect(x + i * (gw + 4), y - 2, gw, 27, 4); g.stroke(); blocks(g, q.a, x + 5 + i * (gw + 4), y + 1); }
    else if (topic === 'sub') blocks(g, q.a, x, y);
    else if (topic === 'add') { const e = blocks(g, q.a, x, y); text(g, '+', e + 5, y + 13, 8, { align: 'center' }); blocks(g, q.b, e + 12, y); }
    else if (topic === 'mul') { // a box split into hundreds, tens and ones
      const ps = String(q.a).split('').map((d, i, l) => +d * 10 ** (l.length - 1 - i)), ws = ps.map((p, i) => (i === ps.length - 1 ? 34 : 60)), tot = ws.reduce((a, b) => a + b, 0); let cx = x + 14; const k = Math.min(1, (w - 14) / tot);
      text(g, '× ' + q.b, x + 9, y + 15, 6, { align: 'right', w: 600 }); ps.forEach((p, i) => { const cw = ws[i] * k; g.strokeStyle = S.INK; g.lineWidth = 0.45; g.strokeRect(cx, y + 3, cw, 19); text(g, p, cx + cw / 2, y, 5.5, { align: 'center', w: 600 }); cx += cw; });
    } else if (topic === 'dec') [q.x, q.y].forEach((v, k) => { const cx = x + 20 + k * 82, u = 2.35; for (let i = 0; i <= 10; i++) { line(g, cx + i * u, y, cx + i * u, y + 10 * u, i % 10 ? 0.2 : 0.45); line(g, cx, y + i * u, cx + 10 * u, y + i * u, i % 10 ? 0.2 : 0.45); } text(g, v, cx - 4, y + 14, 6.5, { align: 'right', w: 600 }); });
    else [[q.n, q.d], [q.m, q.e]].forEach(([n, d], k) => { fraction(g, n, d, x + 6, y + 5 + k * 14, 5); strip(g, x + 16, y + k * 14, w - 18, 10, d); });
  }

  const cap = (g, n, s, x, y, max = 82) => { g.fillStyle = S.INK; g.beginPath(); g.arc(x + 3, y - 1.6, 3.2, 0, 7); g.fill(); text(g, n, x + 3, y + 0.1, 4.6, { w: 700, align: 'center', color: '#fff' }); text(g, s, x + 8.5, y, 5, { w: 600, max }); };
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
  function top(g, words, golu, name) {
    if (golu) g.drawImage(golu, 14, 9, 36, 31.8);
    text(g, words.title(name), 55, 23, 11, { w: 750, max: 88 }); text(g, words.sub(name), 55, 32, 4.8, { color: '#4a4f60', max: 88 });
    text(g, words.name, 148, 18, 4.2); line(g, 148, 25, 196, 25, 0.3); text(g, words.roll, 148, 33, 4.2); line(g, 168, 34, 196, 34, 0.3);
  }
  const card = (g, x, y, w, h) => { g.strokeStyle = S.PALE; g.lineWidth = 0.4; g.beginPath(); g.roundRect(x, y, w, h, 3); g.stroke(); };
  const choice = topic => B.TOPICS[topic].kind === 'choice', which = (g, words, x, y) => text(g, words.which, x, y, 3.9, { color: '#4a4f60', align: 'center' });
  function foot(g, words) { g.setLineDash([2, 1.6]); line(g, 10, 249, 200, 249, 0.35); g.setLineDash([]); text(g, words.fold, 105, 254.5, 4, { align: 'center', color: '#4a4f60' }); text(g, words.right, 14, 264, 5, { w: 600 }); }
  const tellHim = (g, words, name, w) => { cap(g, 5, words.tell(name), 14, 205, w - 8.5); text(g, words.dear(name), 18, 215, 6, { face: HAND, color: BLUE, w: 400 }); [217, 227, 237].forEach(y => line(g, 18, y, 14 + w, y, 0.3)); };

  /* One wrong rule: Golu follows it on three questions, and the child finds it, checks it, sees it and puts it right. */
  function drawFriend(canvas, { topic, rule, words, about, golu, name, dpi = 150 }) {
    const g = S.page(canvas, dpi), t = B.TOPICS[topic], qs = B.questionsFor(topic, rule), ans = q => B.answer(topic, rule, q), at = i => qs[i % qs.length], q = at(0), pair = choice(topic);
    const lo = q.x ? Math.min(cut2(q.x), cut2(q.y)) : 0, v = { n: name, a: q.a, b: q.b, a1: q.a % 10, b1: q.b % 10, l: topic === 'frac' ? t.right(q).split('/')[1] : '', lo: lo.toFixed(2), hi: (lo + 0.01).toFixed(2) }, [look, right, title] = about.words.map(s => fill(s, v));
    top(g, words, golu, name);
    cap(g, 1, pair ? words.rings(name) : words.look(name), 14, 52, 170);
    [0, 1, 2].forEach(i => { const x = 14 + i * 62; card(g, x, 56, 58, 41); sum(g, topic, at(i), x + 5, 58 + (t.kind === 'column' ? 0 : 4), ans(at(i))); });
    cap(g, 2, words.guess(name), 14, 108); sum(g, topic, at(3), 18, 111);
    const T = words.check(topic, q, ans(q), name); cap(g, 3, T[0], 104, 108); T.slice(1).forEach((s, i) => text(g, s, 112.5, 118 + i * 8, 5, { max: 83 })); line(g, 112.5, 141, 196, 141, 0.3);
    cap(g, 4, title || words.see(topic, q), 14, 156, 170); text(g, look, 22.5, 162.5, 4.4, { color: '#4a4f60', max: 173 }); picture(g, topic, q, 18, 169, 176, about.pic, words);
    tellHim(g, words, name, 84);
    cap(g, 6, pair ? words.youRing : words.you, 104, 205); if (pair) { card(g, 104, 210, 44, 27); card(g, 152, 210, 44, 27); } sum(g, topic, at(4), pair ? 103 : 104, 208); sum(g, topic, at(5), pair ? 151 : 150, 208);
    foot(g, words); const worked = words.why(topic, q);
    if (t.kind === 'column') { column(g, q.a, t.op, q.b, 194, 264, 7, 7); t.right(q).split('').reverse().forEach((d, k) => text(g, d, 194 - 3.5 - k * 7, 280, 7, { w: 700, align: 'center' })); wrap(g, right, 14, 272, 5, 136); }
    else { text(g, worked, 14, 272, 5, { w: 600, max: 182 }); wrap(g, right, 14, 279, 5, 182); }
    return canvas;
  }

  /* One idea: Golu makes the same kind of mistake in three questions, usually from different topics. */
  const PICS = {
    column(g, x, y, words) { blocks(g, 52, x, y); [['47 + 38', [10, 90, 700]], ['56 × 2', [20, 100, 1000]]].forEach(([s, l], k) => { text(g, s, x + 88, y + 7 + k * 14, 6.4, { w: 600, align: 'right' }); l.forEach((n, i) => text(g, n, x + 108 + i * 28, y + 7 + k * 14, 6.4, { align: 'center' })); }); },
    zero(g, x, y, words) { places(g, [...words.hto, '1/10', '1/100'], ['302', '40', '0.07'], x, y + 1, 22, 7.6); line(g, x + 92, y - 3, x + 92, y + 26, 0.9); },
    whole(g, x, y) { [[1, 2], [2, 5]].forEach(([n, d], k) => { fraction(g, n, d, x + 6, y + 5 + k * 14, 5); strip(g, x + 14, y + k * 14, 70, 10, d); }); ['0.5', '0.36'].forEach((v, k) => { const cx = x + 108 + k * 42, u = 2.35; for (let i = 0; i <= 10; i++) { line(g, cx + i * u, y, cx + i * u, y + 10 * u, i % 10 ? 0.2 : 0.45); line(g, cx, y + i * u, cx + 10 * u, y + i * u, i % 10 ? 0.2 : 0.45); } text(g, v, cx - 3, y + 14, 6, { align: 'right', w: 600 }); }); },
    step(g, x, y, words, idea) { ['77 + 54', '56 × 2'].forEach((s, k) => { const cx = x + k * 92; text(g, s, cx, y + 4, 6, { w: 700 }); idea.steps[k].forEach((l, i) => { g.strokeStyle = S.INK; g.lineWidth = 0.4; g.strokeRect(cx + 27, y + i * 6.8 - 1, 4.6, 4.6); text(g, l, cx + 34, y + 3 + i * 6.8, 4.7, { max: 52 }); }); }); },
    stretch(g, x, y) { [[1, 2], [1, 4], [3, 4]].forEach(([n, d], k) => { text(g, n + '/' + d, x + 9, y + 5.4 + k * 9.4, 5, { align: 'right', w: 600 }); strip(g, x + 13, y + k * 9.4, 70, 7.4, d); }); numberLine(g, x + 100, y + 9, 70, { 0: 0, 10: 1 }); },
  };
  function drawIdea(canvas, { root: id, words, idea, plan, examples, golu, name, dpi = 150 }) {
    const g = S.page(canvas, dpi); top(g, words, golu, name);
    cap(g, 1, words.look(name), 14, 52, 170);
    examples.forEach(([t, q, x], i) => { const cx = 14 + i * 62, p = choice(t); card(g, cx, 56, 58, 41); if (p) which(g, words, cx + 29, 63); sum(g, t, q, cx + 5, 58 + (B.TOPICS[t].kind === 'column' ? 0 : p ? 6 : 4), x); });
    const [gt, gq] = plan.guess; cap(g, 2, words.guess(name), 14, 108); if (choice(gt)) which(g, words, 41, 115); sum(g, gt, gq, 18, choice(gt) ? 114 : 111);
    cap(g, 3, words.same3, 104, 108); [120, 130.5, 141].forEach(y => line(g, 112.5, y, 196, y, 0.3));
    cap(g, 4, fill(idea.see[0], { n: name }), 14, 156, 170); text(g, idea.see[1], 22.5, 162.5, 4.4, { color: '#4a4f60', max: 173 }); PICS[id](g, 18, 169, words, idea);
    tellHim(g, words, name, 60); cap(g, 6, words.you, 82, 205, 104);
    plan.you.forEach(([t, q], i) => { const x = 82 + i * 39, p = choice(t), col = B.TOPICS[t].kind === 'column'; card(g, x, 210, 36, 35); if (p) which(g, words, x + 18, 216); g.save(); const k = t === 'frac' ? 0.7 : 0.75; g.translate(x + 1, col ? 210.5 : 215); g.scale(k, k); sum(g, t, q, 0, p ? 4 : 0); g.restore(); });
    foot(g, words); text(g, examples.map(([t, q]) => words.truth(t, q)).join('      '), 14, 272, 5, { w: 600, max: 182 }); wrap(g, idea.right, 14, 279, 5, 182);
    return canvas;
  }
  root.Friend = { drawFriend, drawIdea, picture };
})(typeof globalThis !== 'undefined' ? globalThis : this);
