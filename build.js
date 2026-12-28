/* Joins the source files into one page that works offline: node build.js
 * src/stage.min.js is src/stage.js bundled with three.js: npm run stage */
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), read = f => fs.readFileSync(at(f), 'utf8'), b64 = f => fs.readFileSync(at(f)).toString('base64');
const LATIN = 'U+0000-00FF,U+2000-206F,U+20AC,U+2190-2193,U+2212,U+2116', DEVA = 'U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF';
const face = (n, f, w, r, x = '') => `@font-face{font-family:"${n}";font-weight:${w};${x}font-display:swap;unicode-range:${r};src:url(data:font/woff2;base64,${b64('fonts/' + f)}) format('woff2')}`;
const safe = s => s.replace(/<\/script/g, '<\\/script').replace(/<!--/g, '<\\!--');
const parts = {
  FONTS: [face('Anek Latin', 'anek-latin.woff2', '100 800', LATIN, 'font-stretch:75% 125%;'), face('Anek Devanagari', 'anek-devanagari.woff2', '100 800', DEVA), face('Kalam', 'kalam-400.woff2', 400, LATIN), face('Kalam', 'kalam-700.woff2', 700, LATIN)].join('\n'),
  CSS: read('src/style.css'), SUB: read('src/subtraction.js'), ENGINE: read('src/engine.js'), SHEET: read('src/sheet.js'), FRIEND: read('src/friend.js'), RULES: read('src/rules.js'), GOLUWORDS: read('src/golu.js'), WORDS: read('src/words.js'), SCENES: read('src/scenes.js'), APP: read('src/app.js'), STAGE: 'window.bootStage = () => {\n' + read('src/stage.min.js') + '\n};',
  RESULTS: read('results.json').trim(), DOTREAD: read('src/dots-read.json').trim(), DOTKIDS: read('src/dots-kids.json').trim(), DOTREAL: read('src/dots-real.json').trim(), DIGITS: read('src/digits.json'), GLYPHS: read('src/glyphs.json'), GOLU: JSON.stringify(read('src/golu.svg')), FLOAT: read('src/sample-read.json').trim(), SAMPLE: JSON.stringify('data:image/jpeg;base64,' + b64('src/sample.jpg')),
};
const real = JSON.parse(read('results.json')).real, page = read('src/page.html').replace('/*CHILDREN*/', real.children.toLocaleString('en-IN')).replace('/*HIT*/', real.hit).replace('/*COMMON*/', real.common);
parts.SHELL = JSON.stringify(page.replace(/<(style|script) data-s>[^]*?<\/\1>\n?/g, '')); // the page without its style and scripts, for "Save this page"
const html = page.replace(/\/\*([A-Z]+)\*\//g, (m, k) => (k in parts ? (k === 'FONTS' || k === 'CSS' ? parts[k] : safe(parts[k])) : m));
fs.writeFileSync(at('index.html'), html); console.log('index.html', Math.round(html.length / 1024) + ' KB');
