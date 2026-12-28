/* The printed worksheet and the reader that turns a photo of it back into
 * answers. Both use the same millimetre plan, so they can't drift apart.
 * Everything runs on the device. */
(function (root) {
  'use strict';
  const W = 210, H = 297, MARK = 7, MARKS = [[12, 12], [198, 12], [198, 285], [12, 285]]; // centres of the corner squares
  const CODE = { x: 81, y: 9.5, s: 5, step: 6 };
  const TOPICS = ['add', 'sub', 'mul', 'cfrac', 'frac', 'dec'];
  const ROLL = [[172, 33, 9, 11], [182, 33, 9, 11]];
  const cell = i => ({ x: 14 + 94 * (i % 2), y: 56 + 44.5 * Math.floor(i / 2) });

  /* Boxes for question i: [x, y, w, h] in mm. */
  function boxes(kind, i) {
    const c = cell(i), out = [];
    if (kind === 'column') for (let k = 0; k < 5; k++) out.push([c.x + 24 + k * 10, c.y + 25, 9, 11]);
    else if (kind === 'fraction') for (const y of [4, 19]) for (let k = 0; k < 2; k++) out.push([c.x + 58 + k * 10, c.y + y, 9, 11]);
    else for (const x of [16, 41, 68]) out.push([c.x + x, c.y + 24, 9, 9]);
    return out;
  }
  const codeBits = (topic, form) => { const t = TOPICS.indexOf(topic), b = [1, 0, t >> 2 & 1, t >> 1 & 1, t & 1, form === 'b' ? 1 : 0]; return [...b, b.reduce((s, v) => s ^ v, 0), 1]; };
  const readBits = b => { if (b[0] !== 1 || b[1] !== 0 || b[7] !== 1 || b.slice(0, 6).reduce((s, v) => s ^ v, 0) !== b[6]) return null; const t = TOPICS[b[2] * 4 + b[3] * 2 + b[4]]; return t ? { topic: t, form: b[5] ? 'b' : 'a' } : null; };

  const INK = '#14161f', PALE = '#b9bfcc';
  /* A canvas whose unit is a millimetre. */
  function page(canvas, dpi) {
    const k = dpi / 25.4; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    const g = canvas.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
    return g;
  }
  const FACE = '"Anek Latin","Anek Devanagari",sans-serif';
  function text(g, s, x, y, size, { w = 500, align = 'left', color = INK, face = FACE, max = 0 } = {}) { g.font = `${w} ${size}px ${face}`; if (max) { const m = g.measureText(s).width; if (m > max) g.font = `${w} ${size * max / m}px ${face}`; } g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.fillText(s, x, y); }
  function line(g, x, y, x2, y2, w = 0.5, color = INK) { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
  function box(g, [x, y, w, h], r = 1.4) { g.strokeStyle = PALE; g.lineWidth = 0.35; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); }
  function fraction(g, n, d, x, y, size = 8, opt = {}) { text(g, n, x, y - size * 0.28, size, { w: 600, align: 'center', ...opt }); line(g, x - size * 0.5, y, x + size * 0.5, y, 0.5, opt.color); text(g, d, x, y + size * 0.86, size, { w: 600, align: 'center', ...opt }); }
  /* A column question whose digits sit over the answer boxes. */
  function column(g, a, op, b, right, y, step = 10, size = 9.5) {
    const put = (n, yy) => String(n).split('').reverse().forEach((d, k) => text(g, d, right - step / 2 - k * step, yy, size, { w: 600, align: 'center' }));
    put(a, y); put(b, y + size * 1.02); text(g, op, right - step * 4.35, y + size * 1.02, size, { w: 500, align: 'center' }); line(g, right - step * 5 + 1, y + size * 1.32, right, y + size * 1.32);
  }

  function drawSheet(canvas, { topic, form, kind, op, items, words, dpi = 150 }) {
    const g = page(canvas, dpi);
    MARKS.forEach(([x, y]) => g.fillRect(x - MARK / 2, y - MARK / 2, MARK, MARK));
    codeBits(topic, form).forEach((b, i) => { if (b) g.fillRect(CODE.x + i * CODE.step, CODE.y, CODE.s, CODE.s); });
    text(g, words.title, 14, 32, 8.5, { w: 700 }); text(g, words.how, 14, 40, 4.4, { color: '#4a4f60' });
    text(g, words.name, 14, 50.5, 4.4); line(g, 30, 51, 100, 51, 0.3); text(g, words.roll, 168, 41, 4.4, { align: 'right' }); ROLL.forEach(b => box(g, b));
    items.forEach((q, i) => {
      const c = cell(i), bs = boxes(kind, i);
      text(g, String(i + 1), c.x, c.y + 6, 4.6, { color: '#6a7082' });
      if (kind === 'column') column(g, q.a, op, q.b, c.x + 73.5, c.y + 9);
      else if (kind === 'fraction') { fraction(g, q.n, q.d, c.x + 17, c.y + 17); text(g, '+', c.x + 29, c.y + 20, 8, { align: 'center' }); fraction(g, q.m, q.e, c.x + 41, c.y + 17); text(g, '=', c.x + 51, c.y + 20, 7, { align: 'center' }); line(g, c.x + 58, c.y + 17, c.x + 77, c.y + 17); }
      else {
        const xs = bs.map(b => b[0] + b[2] / 2);
        if (q.x !== undefined) { text(g, q.x, xs[0], c.y + 16, 9, { w: 600, align: 'center' }); text(g, q.y, xs[1], c.y + 16, 9, { w: 600, align: 'center' }); }
        else { fraction(g, q.n, q.d, xs[0], c.y + 11); fraction(g, q.m, q.e, xs[1], c.y + 11); }
        text(g, words.same, xs[2], c.y + 14.5, 4.6, { align: 'center' });
      }
      bs.forEach(b => box(g, b));
    });
    text(g, words.foot, W / 2, 286.5, 3.6, { align: 'center', color: '#6a7082' });
    return canvas;
  }

  /* ---------- reading a photo ---------- */
  function homography(from, to) { // four points to four points
    const A = [];
    from.forEach(([x, y], i) => { const [u, v] = to[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
    for (let i = 0; i < 8; i++) {
      let p = i; for (let r = i; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; if (Math.abs(A[i][i]) < 1e-9) return null;
      for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 9; c++) A[r][c] -= f * A[i][c]; }
    }
    const h = A.map((r, i) => r[8] / r[i]);
    return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
  }

  /* Dark, solid squares with plain paper all round. The corner squares are among them;
   * leaves, letters and patterned cloth behind the page mostly are not. */
  function squares(gray, w, h) {
    const sum = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += gray[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + r; } }
    const R = Math.round(Math.min(w, h) / 14), ink = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
      const m = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      ink[y * w + x] = gray[y * w + x] < m * 0.72 ? 1 : 0;
    }
    const out = [], stack = new Int32Array(w * h), min = (w * h) * 0.00012, max = (w * h) * 0.006;
    for (let s = 0; s < w * h; s++) {
      if (ink[s] !== 1) continue;
      let n = 0, top = 0, a = w, b = 0, c = h, d = 0, sx = 0, sy = 0, ss = 0; stack[top++] = s; ink[s] = 2;
      while (top) { const p = stack[--top], x = p % w, y = (p - x) / w; n++; sx += x; sy += y; ss += x * x + y * y; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
        if (x && ink[p - 1] === 1) { ink[p - 1] = 2; stack[top++] = p - 1; } if (x < w - 1 && ink[p + 1] === 1) { ink[p + 1] = 2; stack[top++] = p + 1; }
        if (y && ink[p - w] === 1) { ink[p - w] = 2; stack[top++] = p - w; } if (y < h - 1 && ink[p + w] === 1) { ink[p + w] = 2; stack[top++] = p + w; } }
      const bw = b - a + 1, bh = d - c + 1;
      if (n < min || n > max || bw / bh > 1.9 || bh / bw > 1.9 || n / (bw * bh) < 0.55) continue;
      const X = sx / n, Y = sy / n, spread = 6 * (ss / n - X * X - Y * Y) / n; // 1 for a solid square at any angle
      if (spread < 0.9 || spread > 1.35) continue;
      const r = Math.sqrt(n), ring = Array.from({ length: 12 }, (_, i) => { const u = Math.round(X + r * 1.05 * Math.cos(i * Math.PI / 6)), v = Math.round(Y + r * 1.05 * Math.sin(i * Math.PI / 6)); return u < 0 || v < 0 || u >= w || v >= h ? 0 : gray[v * w + u]; }).sort((p, q) => p - q);
      const own = gray[Math.round(Y) * w + Math.round(X)]; if (ring[2] < own + 25 || ring[2] < ring[9] * 0.72) continue; // two of the twelve may fall on a crease or the page's edge
      out.push({ x: X, y: Y, n });
    }
    return out;
  }

  const sampler = (gray, w, h) => (x, y) => { // smooth look-up between pixels
    x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, p = j * w + i;
    return (gray[p] * (1 - u) + gray[p + 1] * u) * (1 - v) + (gray[p + w] * (1 - u) + gray[p + w + 1] * u) * v;
  };

  /* Finds the page: tries likely corner squares, any way up, until the code
   * strip along the top reads properly. */
  /* Four dark blobs are not enough: a screenshot or a book page has those too.
   * The outline must be a tilted A4 page, every corner mark a solid square on
   * paper, and the code strip separate squares with paper all round. */
  function looksPrinted(pts, shade, dark, light, [ox, oy], topToo) {
    const side = i => Math.hypot(pts[i][0] - pts[(i + 1) % 4][0], pts[i][1] - pts[(i + 1) % 4][1]), [t, r, b, l] = [0, 1, 2, 3].map(side), tall = (r + l) / (t + b);
    const turns = pts.map((p, i) => { const q = pts[(i + 1) % 4], s = pts[(i + 2) % 4]; return Math.sign((q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0])); });
    if (new Set(turns).size > 1 || Math.max(t / b, b / t, r / l, l / r) > 1.8 || tall < 0.95 || tall > 2.4) return false;
    const isPaper = (v, ink) => v - ink > (light - dark) * 0.4, half = MARK / 2;
    for (const [x, y] of topToo ? MARKS : MARKS.slice(2)) { const ink = shade(x, y); if ([[-1, -1], [1, -1], [1, 1], [-1, 1]].some(([u, v]) => isPaper(shade(x + u * 1.9, y + v * 1.9), ink)) || [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([u, v]) => !isPaper(shade(x + u * (half + 2.6), y + v * (half + 2.6)), ink)).length > 1) return false; }
    let gaps = 0; for (let i = 0; i < 8; i++) for (const y of [CODE.y - 2.6, CODE.y + CODE.s + 2.6]) gaps += isPaper(shade(CODE.x + i * CODE.step + CODE.s / 2 + ox, y + oy), dark);
    const blank = [[60, 12], [70, 12], [150, 12], [170, 12], [185, 12], [60, 285], [170, 285]].filter(([x, y]) => isPaper(shade(x, y), dark)).length;
    return gaps >= 15 && blank >= 6;
  }
  function findPage(gray, w, h) {
    const at = sampler(gray, w, h), all = squares(gray, w, h).sort((a, b) => b.n - a.n).slice(0, 40);
    const near = (f) => all.slice().sort((a, b) => f(a) - f(b)).slice(0, 4);
    const corners = [near(p => p.x + p.y), near(p => -p.x + p.y), near(p => -p.x - p.y), near(p => p.x - p.y)];
    const tries = [];
    for (const a of corners[0]) for (const b of corners[1]) for (const c of corners[2]) for (const d of corners[3]) {
      const l = [a, b, c, d]; if (new Set(l).size < 4) continue;
      const n = l.map(p => p.n), area = Math.abs((a.x * b.y - b.x * a.y) + (b.x * c.y - c.x * b.y) + (c.x * d.y - d.x * c.y) + (d.x * a.y - a.x * d.y)) / 2;
      if (Math.max(...n) / Math.min(...n) > 4) continue; tries.push({ l, area });
    }
    tries.sort((a, b) => b.area - a.area);
    let best = null; const better = pg => { if (pg && (!best || pg.fit > best.fit)) best = pg; return best && best.fit > 0.045; }; // how well the printed boxes line up decides between look-alikes
    for (const { l } of tries) for (let turn = 0; turn < 4; turn++) {
      const pts = MARKS.map((_, i) => { const p = l[(i + turn) % 4]; return [p.x, p.y]; }), map = homography(MARKS, pts), pg = map && tryPage(at, map, pts);
      if (pg && better(settle(pg))) return best;
    }
    if (!best || best.fit < 0.015) better(cutOff(gray, w, h));
    return best && best.fit > 0.004 ? best : null;
  }
  function tryPage(at, map, pts, topToo = true) {
    const shade = (x, y) => { let s = 0; for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) s += at(...map(x + u, y + v)); return s / 5; };
    const dark = shade(...MARKS[topToo ? 0 : 3]), light = shade(74, 14), cut = (dark + light) / 2; if (light - dark < 25) return null;
    // A sheet held in the hand bends, so the strip can sit a few millimetres off the straight line between the corners.
    let best = null;
    for (let oy = -6; oy <= 6; oy += 0.5) for (let ox = -2; ox <= 2; ox++) {
      const v = Array.from({ length: 8 }, (_, i) => shade(CODE.x + i * CODE.step + CODE.s / 2 + ox, CODE.y + CODE.s / 2 + oy)), code = readBits(v.map(t => (t < cut ? 1 : 0)));
      const clear = Math.min(...v.map(t => Math.abs(t - cut))) - Math.abs(ox) - Math.abs(oy); if (code && (!best || clear > best.clear)) best = { ...code, clear, off: [ox, oy] };
    }
    return best && looksPrinted(pts, shade, dark, light, best.off, topToo) ? { map, at, topic: best.topic, form: best.form, corners: pts, off: best.off } : null;
  }
  /* One or both top corners are cut by the edge of the photo, or missing. The first and last squares of the code
   * strip are always printed, so they and the two bottom corners place the page. */
  function cutOff(gray, w, h) {
    const P = Math.round(Math.max(w, h) * 0.12), W2 = w + 2 * P, H2 = h + 2 * P, wide = new Float32Array(W2 * H2), light = Float32Array.from(gray).sort()[Math.floor(w * h * 0.7)];
    wide.fill(light); for (let y = 0; y < h; y++) wide.set(gray.subarray(y * w, (y + 1) * w), (y + P) * W2 + P); // plain paper all round, so that a square cut by the edge still has an outline
    const at = sampler(wide, W2, H2), all = squares(wide, W2, H2).sort((a, b) => b.n - a.n).slice(0, 40);
    let best = null;
    for (const [ux, uy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { // which way the top edge runs
      const along = p => p.x * ux + p.y * uy, down = p => -p.x * uy + p.y * ux, low = f => all.slice().sort((a, b) => f(a) - f(b)).slice(0, 4);
      for (const d of low(p => along(p) - down(p))) for (const c of low(p => -along(p) - down(p))) {
        const len = Math.hypot(c.x - d.x, c.y - d.y); if (c === d || Math.max(c.n / d.n, d.n / c.n) > 2 || along(c) - along(d) < len * 0.9) continue;
        for (const a of all) for (const b of all) {
          const s = along(b) - along(a); const both = s > len * 0.7; if (s < len * 0.12 || s > len * 1.25 || (!both && s > len * 0.34) || Math.abs(down(b) - down(a)) > s * 0.3 || down(d) - down(a) < len * 0.8 || a.n > d.n * 1.4 || b.n > d.n * 1.4 || Math.max(a.n / b.n, b.n / a.n) > 2.2) continue;
          const y = CODE.y + CODE.s / 2, strip = [[CODE.x + 2.5, y], [CODE.x + 7 * CODE.step + 2.5, y]], fitTo = (ms, ps) => homography([...ms, MARKS[2], MARKS[3]], [...ps, c, d].map(p => [p.x, p.y])); let map = fitTo(both ? [MARKS[0], MARKS[1]] : strip, [a, b]); if (!map) continue;
          // If one top corner is at least partly in the photo, it is a better guide than two squares close together.
          const mm = len / 186, seen = both ? [] : [0, 1].map(k => { const [X, Y] = map(...MARKS[k]); return all.find(p => p !== a && p !== b && Math.hypot(p.x - X, p.y - Y) < 7 * mm); });
          if (seen[0] && seen[1]) map = fitTo([MARKS[0], MARKS[1]], seen); else if (seen[0]) map = fitTo([MARKS[0], strip[1]], [seen[0], b]); else if (seen[1]) map = fitTo([strip[0], MARKS[1]], [a, seen[1]]); if (!map) continue;
          const pts = MARKS.map(m => map(...m)), pg = tryPage(at, map, pts, false), got = pg && settle(pg);
          if (got && got.fit > 0.015 && (!best || got.fit > best.fit)) best = { ...got, map: (x, y) => got.map(x, y).map(v => v - P), at: (x, y) => at(x + P, y + P), corners: pts.map(p => p.map(v => v - P)), cut: true };
        }
      }
    }
    return best;
  }

  /* Paper curls. Slide each question's boxes over the photo until they sit on the
   * printed ones, so that every box is read from where it really is. */
  const KIND = { add: 'column', sub: 'column', mul: 'column', frac: 'fraction', cfrac: 'choice', dec: 'choice' };
  function settle(pg) {
    const flat = pg.map, [cx, cy] = pg.off, bow = (x, y) => { const u = (x - 12) / 186, k = Math.max(0, 4 * u * (1 - u)) * Math.max(0, 1 - y / 285); return [cx * k, cy * k]; };
    const find = (bs, from) => {
      const mid = bs.reduce((m, b) => [m[0] + (b[0] + b[2] / 2) / bs.length, m[1] + (b[1] + b[3] / 2) / bs.length], [0, 0]), [bx, by] = bow(...mid), spots = [];
      for (const [x, y, w, h] of bs) for (let t = 0.2; t < 0.85; t += 0.12) spots.push([x + w * t, y, 0, 1], [x + w * t, y + h, 0, 1], [x, y + h * t, 1, 0], [x + w, y + h * t, 1, 0]);
      const fit = (ox, oy) => { let sum = 0; for (const [x, y, u, v] of spots) { const X = x + ox, Y = y + oy, k = pg.at(...flat(X, Y)), side = Math.min(pg.at(...flat(X - u * 1.1, Y - v * 1.1)), pg.at(...flat(X + u * 1.1, Y + v * 1.1))); sum += Math.max(-0.05, Math.min(0.12, 1 - k / side)); } return sum / spots.length; };
      const [sx, sy] = from || [bx, by]; let top = { ox: sx, oy: sy, f: fit(sx, sy) + 0.004 }; const look = (r, step) => { const { ox, oy } = top; for (let a = -r; a <= r; a += step) for (let b = -r; b <= r; b += step) { const f = fit(ox + a, oy + b); if (f > top.f) top = { ox: ox + a, oy: oy + b, f }; } };
      look(from ? 2 : 4, 0.4); look(0.3, 0.1); return [top.ox, top.oy, top.f];
    };
    const moves = Array.from({ length: 10 }, (_, i) => find(boxes(KIND[pg.topic], i))), roll = find(ROLL);
    for (const i of [...moves.keys()].sort((a, b) => moves[b][2] - moves[a][2])) for (const j of [i ^ 1, i - 2, i + 2]) if (moves[j] && moves[j][2] < moves[i][2]) { const m = find(boxes(KIND[pg.topic], j), moves[i]); if (m[2] > moves[j][2]) moves[j] = m; } // paper bends smoothly, so a neighbour that lined up well shows where to look
    const map = (x, y) => { const c = cell(0), i = y < c.y - 6 ? -1 : Math.max(0, Math.min(4, Math.floor((y - c.y + 6) / 44.5))) * 2 + (x < 108 - 3 ? 0 : 1), [ox, oy] = i >= 0 ? moves[i] : x > 160 ? roll : [0, 0]; return flat(x + ox, y + oy); };
    return { ...pg, map, fit: moves.reduce((s, m) => s + m[2], 0) / 10 };
  }

  /* One box as a small picture of ink (0 paper, 1 darkest). */
  const PX = 44;
  function patch(pg, [x, y, w, h], inset = 0.9) {
    const o = new Float32Array(PX * PX);
    for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) { let s = 0; for (const [u, v] of [[0.25, 0.25], [0.75, 0.75]]) s += pg.at(...pg.map(x + inset + (w - 2 * inset) * (i + u) / PX, y + inset + (h - 2 * inset) * (j + v) / PX)); o[j * PX + i] = s / 2; }
    const paper = slide(slide(o, 7, Math.max), 7, Math.min); // what the paper looks like without the strokes, shadows included
    for (let i = 0; i < o.length; i++) o[i] = Math.max(0, 1 - o[i] / paper[i]);
    return clean(o);
  }
  function slide(o, r, f) { // running max or min, across then down
    const one = (src, dx, dy) => { const z = new Float32Array(PX * PX); for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) { let m = src[y * PX + x]; for (let k = -r; k <= r; k++) { const X = x + k * dx, Y = y + k * dy; if (X >= 0 && Y >= 0 && X < PX && Y < PX) m = f(m, src[Y * PX + X]); } z[y * PX + x] = m; } return z; };
    return one(one(o, 1, 0), 0, 1);
  }
  /* The printed box can peek in at the edges, and so can the next digit. Drop
   * any piece of ink that never comes in from the edge. */
  function clean(o) {
    const seen = new Uint8Array(PX * PX), e = 7;
    for (let s = 0; s < o.length; s++) {
      if (seen[s] || o[s] <= 0.12) continue;
      const part = [s]; let a = PX, b = 0, c = PX, d = 0; seen[s] = 1;
      for (let k = 0; k < part.length; k++) { const p = part[k], x = p % PX, y = (p - x) / PX; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y);
        for (const [q, ok] of [[p - 1, x > 0], [p + 1, x < PX - 1], [p - PX, y > 0], [p + PX, y < PX - 1]]) if (ok && !seen[q] && o[q] > 0.12) { seen[q] = 1; part.push(q); } }
      if (b < e || a >= PX - e || d < e || c >= PX - e || part.length < 12 || (a < 2 && b < 13) || (b > PX - 3 && a > PX - 14)) part.forEach(p => { o[p] = 0; });
    }
    return o;
  }
  const inkOf = p => { let s = 0; for (const v of p) if (v > 0.22) s++; return s / p.length; };

  /* Centres and scales a digit the way the training digits were. */
  function normalise(p, aspect) {
    let a = PX, b = -1, c = PX, d = -1, mx = 0; for (const v of p) if (v > mx) mx = v; const cut = Math.max(0.16, mx * 0.35);
    for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) if (p[j * PX + i] > cut) { if (i < a) a = i; if (i > b) b = i; if (j < c) c = j; if (j > d) d = j; }
    if (b < 0) return null;
    const bw = (b - a + 1) * aspect, bh = d - c + 1, k = 20 / Math.max(bw, bh), out = new Float32Array(784), n = 3;
    const nw = Math.max(2, bw * k), nh = Math.max(2, bh * k), tmp = new Float32Array(400); let mass = 0, mxx = 0, myy = 0;
    const ox = (20 - nw) / 2, oy = (20 - nh) / 2;
    for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { let s = 0; for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) { const fx = (i + (u + 0.5) / n - ox) / nw, fy = (j + (v + 0.5) / n - oy) / nh; if (fx < 0 || fy < 0 || fx >= 1 || fy >= 1) continue; const px = Math.min(PX - 1, a + fx * (b - a + 1) | 0), py = Math.min(PX - 1, c + fy * (d - c + 1) | 0); s += p[py * PX + px]; } s = Math.min(1, s / (n * n) / mx * 1.25); if (s < 0.12) s = 0; tmp[j * 20 + i] = s; mass += s; mxx += s * i; myy += s * j; }
    const dx = Math.round(13.5 - mxx / mass), dy = Math.round(13.5 - myy / mass);
    for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { const x = i + dx, y = j + dy; if (x >= 0 && y >= 0 && x < 28 && y < 28) out[y * 28 + x] = tmp[j * 20 + i]; }
    return out;
  }

  /* The digit reader: a small network trained on MNIST (tools/train.py),
   * stored as one signed byte per weight. */
  let net = null;
  function load(d) {
    const raw = typeof Buffer !== 'undefined' ? new Int8Array(Buffer.from(d.w, 'base64')) : Int8Array.from(atob(d.w), c => c.charCodeAt(0) << 24 >> 24);
    let at = 0; net = {}; d.parts.forEach(([name, size, scale]) => { net[name] = Float32Array.from(raw.subarray(at, at + size), v => v * scale); at += size; });
  }
  function conv(x, n, ci, co, w, b) { // 3×3, same size, ReLU, then 2×2 max
    const y = new Float32Array(n * n * co), m = n >> 1, z = new Float32Array(m * m * co);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * co; for (let c = 0; c < co; c++) y[o + c] = b[c];
      for (let v = 0; v < 3; v++) { const J = j + v - 1; if (J < 0 || J >= n) continue; for (let u = 0; u < 3; u++) { const I = i + u - 1; if (I < 0 || I >= n) continue; const p = (J * n + I) * ci; for (let k = 0; k < ci; k++) { const t = x[p + k]; if (!t) continue; const q = ((v * 3 + u) * ci + k) * co; for (let c = 0; c < co; c++) y[o + c] += t * w[q + c]; } } } }
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) for (let c = 0; c < co; c++) z[(j * m + i) * co + c] = Math.max(0, y[((2 * j) * n + 2 * i) * co + c], y[((2 * j) * n + 2 * i + 1) * co + c], y[((2 * j + 1) * n + 2 * i) * co + c], y[((2 * j + 1) * n + 2 * i + 1) * co + c]);
    return z;
  }
  function dense(x, no, w, b, relu) { const y = Float32Array.from(b); x.forEach((t, i) => { if (t) for (let o = 0; o < no; o++) y[o] += t * w[i * no + o]; }); return relu ? y.map(v => Math.max(0, v)) : y; }
  function digit(img) {
    let x = conv(img, 28, 1, 16, net.a, net.A); x = conv(x, 14, 16, 32, net.b, net.B); x = conv(x, 7, 32, 32, net.c, net.C);
    const y = dense(dense(x, 64, net.d, net.D, true), 10, net.e, net.E), m = Math.max(...y), e = y.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0);
    let k = 0; e.forEach((v, i) => { if (v > e[k]) k = i; }); let next = k ? 0 : 1; e.forEach((v, i) => { if (i !== k && v > e[next]) next = i; }); return { d: k, p: e[k] / s, next };
  }

  const BLANK = 0.012, SURE = 0.9;
  function readBox(pg, b) { const p = patch(pg, b); if (inkOf(p) < BLANK) return null; const n = normalise(p, b[2] / b[3]); const d = n && digit(n), z = d && d.p < SURE && afterZero(p, b[2] / b[3]); return z ? { ...z, p: SURE - 0.01, next: d.d } : d; }
  /* "03" squeezed into one box: a closed loop on the left, and a clear digit
   * right of it. Returns that digit or null. The teacher is still asked to check. */
  function afterZero(p, aspect) {
    const ink = i => p[i] > 0.2, seen = new Uint8Array(PX * PX), holes = [];
    for (let s = 0; s < p.length; s++) {
      if (seen[s] || ink(s)) continue; const part = [s]; let open = false, l = PX, r = 0, t = PX, u = 0; seen[s] = 1;
      for (let k = 0; k < part.length; k++) { const q = part[k], x = q % PX, y = (q - x) / PX; if (!x || !y || x === PX - 1 || y === PX - 1) open = true; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); u = Math.max(u, y);
        for (const [n, ok] of [[q - 1, x > 0], [q + 1, x < PX - 1], [q - PX, y > 0], [q + PX, y < PX - 1]]) if (ok && !seen[n] && !ink(n)) { seen[n] = 1; part.push(n); } }
      if (!open && part.length > 5) holes.push({ l, r, t, u });
    }
    if (holes.length !== 1) return null;
    const { l, r, t, u } = holes[0], mid = (l + r) / 2; let left = PX, right = 0, top = PX, low = 0;
    p.forEach((v, i) => { if (!ink(i)) return; const x = i % PX, y = (i - x) / PX; left = Math.min(left, x); right = Math.max(right, x); if (x <= mid) { top = Math.min(top, y); low = Math.max(low, y); } });
    if (left < l - 7 || top < t - 7 || low > u + 7 || right - r < (r - left) * 0.7) return null; // more than a loop, or nothing after it
    const n = normalise(p.map((v, i) => (i % PX > r ? v : 0)), aspect), d = n && digit(n);
    return d && d.p >= SURE ? d : null;
  }
  /* rgba pixels in, answers out: { topic, form, roll, items: [{ x, sure }] } */
  function read(rgba, w, h) {
    const gray = new Float32Array(w * h); for (let i = 0; i < w * h; i++) gray[i] = rgba[4 * i] * 0.45 + rgba[4 * i + 1] * 0.45 + rgba[4 * i + 2] * 0.1;
    const pg = findPage(gray, w, h); if (!pg) return null;
    const kind = KIND[pg.topic];
    const joinUp = ds => { const s = ds.map(d => (d ? d.d : '')).join(''), on = ds.map((d, i) => (d ? i : -1)).filter(i => i >= 0); const low = ds.reduce((m, d, i) => (d && (m < 0 || d.p < ds[m].p) ? i : m), -1), alt = ds.map((d, i) => (d ? (i === low ? d.next : d.d) : '')).join(''); // alt: the same digits with the shakiest one swapped for its runner-up
      return { s, alt, p: low < 0 ? 1 : ds[low].p, sure: on.length > 0 && on[on.length - 1] - on[0] === on.length - 1 && ds.every(d => !d || d.p >= SURE) }; };
    const items = Array.from({ length: 10 }, (_, i) => {
      const bs = boxes(kind, i);
      if (kind === 'choice') { const k = bs.map(b => inkOf(patch(pg, b))), m = Math.max(...k), j = k.indexOf(m), next = k.slice().sort((a, b) => b - a)[1]; return m < 0.02 ? { x: null, sure: true } : { x: 'ab='[j], alt: next < 0.02 ? undefined : 'ab='[k.indexOf(next)], sure: next < 0.02 || next < m * 0.35 }; }
      const ds = bs.map(b => readBox(pg, b)); if (ds.every(d => !d)) return { x: null, sure: true };
      if (kind === 'fraction') { const n = joinUp(ds.slice(0, 2)), d = joinUp(ds.slice(2)); const alt = n.p < d.p ? [n.alt, d.s] : [n.s, d.alt]; return { x: n.s && +d.s ? +n.s + '/' + +d.s : null, alt: alt[0] && +alt[1] ? +alt[0] + '/' + +alt[1] : undefined, sure: n.sure && d.sure && +d.s > 0 }; }
      const r = joinUp(ds); return { x: String(+r.s), alt: String(+r.alt), sure: r.sure };
    });
    const r = ROLL.map(b => readBox(pg, b)), roll = r.some(Boolean) ? +r.map(d => (d ? d.d : '')).join('') : null, rollSure = r.every(d => !d || d.p >= SURE);
    return { topic: pg.topic, form: pg.form, kind, cut: !!pg.cut, fit: pg.fit, roll, rollSure, items, corners: pg.corners, map: pg.map };
  }

  root.Sheet = { W, H, page, text, line, box, fraction, column, boxes, cell, ROLL, drawSheet, read, load, digit, homography, MARKS, FACE, INK, PALE };
  if (typeof module !== 'undefined') module.exports = root.Sheet;
})(typeof globalThis !== 'undefined' ? globalThis : this);
