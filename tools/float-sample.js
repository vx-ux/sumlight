/* Notes where each answer on the sample photo is and what the reader makes of it, so that
 * the "Read a photo" page can show it without reading the photo every time: node tools/float-sample.js */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), path = require('path'), fs = require('fs');
module.exports = p => p.evaluate(async () => {
  const im = new Image(); im.src = SAMPLE; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const r = Sheet.read(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height), n = v => +v.toFixed(2);
  return r.items.map((it, i) => { const bs = Sheet.boxes(r.kind, i), a = bs[0], z = bs[bs.length - 1], [p, q] = [[a[0] - 1, a[1] - 1], [z[0] + z[2] + 1, z[1] + z[3] + 1]].map(([x, y]) => r.map(x, y)); return { x: it.x, sure: it.sure, l: n(p[0] / c.width * 100), t: n(p[1] / c.height * 100), w: n((q[0] - p[0]) / c.width * 100), h: n((q[1] - p[1]) / c.height * 100) }; });
});
if (require.main === module) (async () => { const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '../index.html#evidence')); fs.writeFileSync(path.join(__dirname, '../src/sample-read.json'), JSON.stringify(await module.exports(p)) + '\n'); await b.close(); })();
