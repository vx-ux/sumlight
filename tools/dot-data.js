/* Picks a thousand answers from the photo test, in the same shares as the figures, and packs
 * their pictures into one image: node tools/dot-data.js <crops.json> [more crops.json ...]
 * The files come from CROPS=<file> node tools/read-test.js. Writes src/dots-read.json. */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs'), path = require('path'), S = require('../src/sheet.js'), B = require('../src/engine.js');
const frame = ([t, , i]) => { const bs = S.boxes(B.TOPICS[t].kind, i), at = (k, f) => f(...bs.map(k)), x0 = at(b => b[0], Math.min) - 1.5, x1 = at(b => b[0] + b[2], Math.max) + 1.5, y0 = at(b => b[1], Math.min) - 1.5, y1 = at(b => b[1] + b[3], Math.max) + 1.5, k = Math.max((x1 - x0) / 72, (y1 - y0) / 36), w = (x1 - x0 - 1.4) / k / 2, h = (y1 - y0 - 1.4) / k / 2; return [36 - w, 36 + w, 18 - h, 18 + h]; }; // only the answer boxes, not the print around them
const all = process.argv.slice(2).flatMap(f => JSON.parse(fs.readFileSync(f))), bad = 1000 - Math.round(JSON.parse(fs.readFileSync(path.join(__dirname, '../results.json'))).read.answers * 10);
const pick = (list, n) => { if (list.length < n) throw Error('too few crops'); return Array.from({ length: n }, (_, i) => list[Math.floor((i + 0.5) * list.length / n)]); };
const set = [...pick(all.filter(c => c[6]), 1000 - bad), ...pick(all.filter(c => !c[6]), bad)];
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const img = await p.evaluate(crops => {
    const c = document.createElement('canvas'); c.width = 40 * 72; c.height = 25 * 36; const g = c.getContext('2d');
    crops.forEach(([s, f], n) => { const raw = atob(s), im = new ImageData(72, 36); let top = 1; const v = Array.from(raw, ch => ch.charCodeAt(0)); top = v.slice().sort((a, b) => a - b)[Math.floor(v.length * 0.8)] || 1; v.forEach((t, i) => { const x = i % 72, y = Math.floor(i / 72), k = x < f[0] || x > f[1] || y < f[2] || y > f[3] ? 244 : Math.min(255, t / top * 244); im.data.set([k, k, k, 255], 4 * i); }); g.putImageData(im, n % 40 * 72, Math.floor(n / 40) * 36); }); // every scrap of paper to the same white
    return c.toDataURL('image/webp', 0.5);
  }, set.map(c => [c[7], frame(c)]));
  await b.close(); fs.writeFileSync(path.join(__dirname, '../src/dots-read.json'), JSON.stringify({ img, a: set.map(([t, f, i, want, x, sure]) => [t, f, i, want, x, sure]) })); console.log(set.length, 'answers,', Math.round(img.length / 1024), 'KB of pictures');
})();
