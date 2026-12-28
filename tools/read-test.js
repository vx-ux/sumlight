/* How well is a photo read? Real handwritten digits (MNIST test set, writers the
 * network never saw) are placed in the boxes of our sheets, and the page is then
 * "photographed": tilted, bent light, blur, noise, JPEG. The result goes through
 * the same reader the page uses. Usage: node tools/read-test.js <mnist dir> [n] [seed]
 * With SAMPLE=1 it makes the page's sample photo instead (src/sample.jpg, seed 13).
 * With CROPS=file it also keeps small pictures of what was read, for the dots on the evidence page.
 * With HARD=1 the paper also bends, lies on a patterned cloth, and one photo in four has its top corners cut off.
 */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs'), path = require('path'), z = require('zlib');
const [dir, N = 60, seed0 = 1] = process.argv.slice(2), root = path.join(__dirname, '..');
const gz = f => z.gunzipSync(fs.readFileSync(path.join(dir, f)));
const SAMPLE = !!process.env.SAMPLE, HARD = !!process.env.HARD;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); const page = path.join(root, `tools/.read-test-${process.pid}.html`);
  const face = (n, f) => `@font-face{font-family:"${n}";src:url(../fonts/${f});font-weight:100 800}`;
  fs.writeFileSync(page, `<!doctype html><meta charset=utf-8><style>${face('Anek Latin', 'anek-latin.woff2')}${face('Anek Devanagari', 'anek-devanagari.woff2')}</style>x` + ['subtraction', 'engine', 'sheet'].map(f => `<script src="../src/${f}.js"></script>`).join(''));
  await p.goto('file://' + page);
  const X = gz('t10k-images-idx3-ubyte.gz').subarray(16).toString('base64'), Y = [...gz('t10k-labels-idx1-ubyte.gz').subarray(8)];
  const net = JSON.parse(fs.readFileSync(path.join(root, 'src/digits.json')));
  const res = await p.evaluate(async ({ X, Y, net, N, seed0, SAMPLE, HARD, CROPS }) => {
    await document.fonts.load('600 20px "Anek Latin"'); await document.fonts.load('600 20px "Anek Devanagari"', 'क');
    const B = Sumlight, S = Sheet; S.load(net); const raw = Uint8Array.from(atob(X), c => c.charCodeAt(0)); let seed = seed0 * 7919; const R = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), G = () => R() + R() + R() - 1.5;
    const byD = Array.from({ length: 10 }, () => []); Y.forEach((d, i) => byD[d].push(i));
    const words = { title: SAMPLE ? 'Adding fractions' : 'Adding', how: 'Write one digit in each box.', name: 'Name', roll: 'Roll no.', same: 'same', foot: 'Sumlight. Keep all four corner squares in the photo.' };
    const out = { pages: 0, found: 0, answers: 0, right: 0, sure: 0, sureWrong: 0, roll: 0, verdict: 0, ms: 0, bad: [], crops: [] }; let sample = null;
    for (let n = 0; n < N; n++) {
      const topic = SAMPLE ? 'frac' : B.ORDER[n % 6], t = B.TOPICS[topic], form = SAMPLE || R() < 0.5 ? 'a' : 'b', items = form === 'a' ? t.sheetA : t.sheetB, rule = SAMPLE ? 'frac-adds-across' : R() < 0.25 ? 'correct' : t.rules[Math.floor(R() * t.rules.length)].id;
      const c = S.drawSheet(document.createElement('canvas'), { topic, form, kind: t.kind, op: t.op, items, words, dpi: 150 }), g = c.getContext('2d');
      const ink = [[28, 40, 120], [20, 20, 28], [40, 70, 170], [70, 70, 78]][Math.floor(R() * 4)], size = 0.78 + R() * 0.2, wt = 0.8 + R() * 0.5; // one pen and one hand size per child
      const put = (d, [x, y, w, h]) => { const k = byD[d][Math.floor(R() * byD[d].length)], im = new ImageData(28, 28); for (let i = 0; i < 784; i++) { im.data[4 * i] = ink[0]; im.data[4 * i + 1] = ink[1]; im.data[4 * i + 2] = ink[2]; im.data[4 * i + 3] = Math.min(255, raw[k * 784 + i] * wt); } const s = document.createElement('canvas'); s.width = s.height = 28; s.getContext('2d').putImageData(im, 0, 0); g.save(); g.imageSmoothingQuality = 'high'; g.translate(x + w / 2 + G() * 0.7, y + h / 2 + G() * 0.7); g.rotate(G() * 0.1); const m = h * size * 1.25; g.drawImage(s, -m / 2, -m / 2, m, m); g.restore(); };
      const roll = SAMPLE ? 4 : 1 + Math.floor(R() * 60), want = items.map(q => B.answer(topic, rule, q)); String(roll).padStart(2, '0').split('').forEach((d, i) => put(+d, S.ROLL[i]));
      want.forEach((x, i) => { const bs = S.boxes(t.kind, i); if (t.kind === 'column') [...x].forEach((d, k) => put(+d, bs[5 - x.length + k])); else if (t.kind === 'fraction') x.split('/').forEach((v, r) => [...v].forEach((d, k) => { const q = bs[r * 2 + (v.length === 1 ? 1 : k)]; if (q) put(+d, q); }));
        else { const [bx, by, bw, bh] = bs['ab='.indexOf(x)]; g.strokeStyle = `rgb(${ink})`; g.lineWidth = 0.7; g.beginPath(); if (R() < 0.6) { g.moveTo(bx + 1.8 + R(), by + 4.5); g.lineTo(bx + 4, by + 7); g.lineTo(bx + 8 + R() * 2, by + 1.5 - R()); } else { g.moveTo(bx + 2, by + 2); g.lineTo(bx + 7, by + 7.2); g.moveTo(bx + 7, by + 2); g.lineTo(bx + 2, by + 7); } g.stroke(); } });
      // the photo
      const w = 1200, h = 1600, src = g.getImageData(0, 0, c.width, c.height).data, cw = c.width, ch = c.height, o = new ImageData(w, h);
      const j = () => (SAMPLE ? 0.035 + R() * 0.055 : 0.03 + R() * 0.09), quad = [[w * j(), h * j()], [w * (1 - j()), h * j()], [w * (1 - j()), h * (1 - j())], [w * j(), h * (1 - j())]]; let bow = 0, bend = 0; const cloth = []; if (HARD) { bow = (R() * 6 - 1) * cw / 210; bend = 0.25 + R() * 0.5; for (let k = 0; k < 90; k++) cloth.push([R() * w, R() * h, 6 + R() * 26, 6 + R() * 26, R() * 3, R() < 0.5 ? [30, 40, 110] : R() < 0.5 ? [170, 30, 80] : [25, 25, 30]]); if (n % 4 === 3) { const cut = (6.5 + R() * 3) * h * 0.9 / 297, tip = (R() - 0.5) * 8; quad[0][1] = -cut + tip; quad[1][1] = -cut - tip; } }
      const under = HARD ? new Uint8Array(w * h) : null; cloth.forEach(([X0, Y0, a, b, t], k) => { const m = Math.max(a, b), c = Math.cos(t), s = Math.sin(t); for (let y = Math.max(0, Y0 - m | 0); y < Math.min(h, Y0 + m); y++) for (let x = Math.max(0, X0 - m | 0); x < Math.min(w, X0 + m); x++) { const p = ((x - X0) * c + (y - Y0) * s) / a, q = ((y - Y0) * c - (x - X0) * s) / b; if (p * p + q * q < 1) under[y * w + x] = k + 1; } });
      const inv0 = S.homography(quad, [[0, 0], [cw, 0], [cw, ch], [0, ch]]);
      const lx = G() * 0.35, ly = G() * 0.35, base = SAMPLE ? 0.97 : 0.62 + R() * 0.33, sx = R() * w, sy = R() * h, shade = R() < 0.5 ? 0.25 : 0, desk = SAMPLE ? [190, 142, 96] : [90 + R() * 90, 70 + R() * 70, 50 + R() * 60], noise = SAMPLE ? 3 : 4 + R() * 12;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let [u, v] = inv0(x, y); const i = 4 * (y * w + x); if (bow) { const U = Math.max(0, Math.min(1, u / cw)), V = Math.max(0, Math.min(1, v / ch)); v -= bow * (U < bend ? 1 - ((bend - U) / bend) ** 2 : 1 - ((U - bend) / (1 - bend)) ** 2) * (1 - V); } const f = under && under[y * w + x], base0 = f ? cloth[f - 1][5] : desk; let r = base0[0], gg = base0[1], bb = base0[2]; if (u >= 0 && v >= 0 && u < cw - 1 && v < ch - 1) { const a = u | 0, e = v | 0, fu = u - a, fv = v - e, k = 4 * (e * cw + a); const m = q => (src[k + q] * (1 - fu) + src[k + 4 + q] * fu) * (1 - fv) + (src[k + 4 * cw + q] * (1 - fu) + src[k + 4 * cw + 4 + q] * fu) * fv; r = m(0); gg = m(1); bb = m(2) * 0.94; }
        const l = base * (1 + lx * (x / w - 0.5) + ly * (y / h - 0.5)) * (x + y * 0.6 > sx + sy * 0.6 ? 1 - shade : 1), q = (R() - 0.5) * noise * 2; o.data[i] = r * l + q; o.data[i + 1] = gg * l + q; o.data[i + 2] = bb * l + q; o.data[i + 3] = 255; }
      const pc = document.createElement('canvas'); pc.width = w; pc.height = h; const pg = pc.getContext('2d', { willReadFrequently: true }); pg.putImageData(o, 0, 0); pg.filter = `blur(${(0.3 + R() * 1.0).toFixed(2)}px)`; pg.drawImage(pc, 0, 0); pg.filter = 'none';
      const url = pc.toDataURL('image/jpeg', SAMPLE ? 0.8 : 0.72), im = new Image(); im.src = url; await im.decode(); pg.drawImage(im, 0, 0); if (SAMPLE || n === (HARD ? 3 : 1)) sample = url;
      const t0 = performance.now(), r = S.read(pg.getImageData(0, 0, w, h).data, w, h); out.ms += performance.now() - t0; out.pages++;
      if (!r || r.topic !== topic || r.form !== form) { out.bad.push((HARD && n % 4 === 3 ? 'cut-off page ' : 'page ') + topic); continue; } out.found++; out.roll += r.roll === roll;
      const crop = i => { // the answer boxes, straightened, as 72 by 36 grey pixels
        const bs = S.boxes(t.kind, i), x0 = Math.min(...bs.map(b => b[0])) - 1.5, x1 = Math.max(...bs.map(b => b[0] + b[2])) + 1.5, y0 = Math.min(...bs.map(b => b[1])) - 1.5, y1 = Math.max(...bs.map(b => b[1] + b[3])) + 1.5, k = Math.max((x1 - x0) / 72, (y1 - y0) / 36), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, im = pg.getImageData(0, 0, w, h).data; let s = '';
        for (let y = 0; y < 36; y++) for (let x = 0; x < 72; x++) { let v = 0; for (const [a, b] of [[0.25, 0.25], [0.75, 0.75]]) { const [X, Y] = r.map(cx + (x + a - 36) * k, cy + (y + b - 18) * k), p = 4 * (Math.max(0, Math.min(h - 1, Math.round(Y))) * w + Math.max(0, Math.min(w - 1, Math.round(X)))); v += im[p] * 0.45 + im[p + 1] * 0.45 + im[p + 2] * 0.1; } s += String.fromCharCode(v / 2); }
        return btoa(s); };
      r.items.forEach((it, i) => { out.answers++; const ok = B.same(it.x, want[i]) || it.x === want[i]; out.right += ok; if (CROPS && (!ok || (i + n) % 5 === 0)) out.crops.push([topic, form, i, want[i], it.x, +it.sure, +ok, crop(i)]); if (it.sure) { out.sure++; if (!ok) { out.sureWrong++; } } if (!ok) out.bad.push(topic + ' ' + want[i] + '→' + it.x + (it.sure ? ' SURE' : '')); });
      const v = B.verdict(topic, r.items.map((it, i) => ({ q: items[i], x: it.x }))); out.verdict += v === rule;
    }
    return { out, sample };
  }, { X, Y, net, N: SAMPLE ? 1 : +N, seed0: +seed0, SAMPLE, HARD, CROPS: !!process.env.CROPS });
  await b.close(); fs.unlinkSync(page);
  if (SAMPLE) { fs.writeFileSync(path.join(root, 'src/sample.jpg'), Buffer.from(res.sample.split(',')[1], 'base64')); return console.log(res.out); }
  if (process.env.CROPS) fs.writeFileSync(process.env.CROPS, JSON.stringify(res.out.crops)); delete res.out.crops;
  if (process.env.SHOT) fs.writeFileSync(process.env.SHOT, Buffer.from(res.sample.split(',')[1], 'base64'));
  console.log(JSON.stringify(res.out));
})();
