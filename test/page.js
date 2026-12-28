/* Uses the finished page the way a teacher would: node test/page.js
 * Set PLAYWRIGHT if playwright is installed somewhere else. */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), path = require('path'), fs = require('fs'), assert = require('assert');
const PAGE = 'file://' + path.join(__dirname, '../index.html'), B = require('../src/engine.js');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  const only = process.argv[2], run = async (name, f, opt = {}, init) => {
    if (only && !name.includes(only)) return;
    const c = await b.newContext({ viewport: { width: 1200, height: 850 }, acceptDownloads: true, reducedMotion: 'reduce', ...opt }), p = await c.newPage(), errs = []; p.setDefaultTimeout(9000);
    p.on('pageerror', e => errs.push(e.message)); p.on('request', r => /^https?:/.test(r.url()) && errs.push('asked the network for ' + r.url())); if (init) await p.addInitScript(init);
    try { await f(p, async v => { await p.goto(PAGE + '#' + v); await p.waitForSelector('main h1'); }); assert.deepEqual(errs, []); console.log('ok  ', name); } catch (e) { bad++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 6).join('\n     ')); } await c.close();
  };
  const no3d = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; }; // drawing 3D without a graphics card is slow
  const own = async p => { await p.click('#own'); await p.waitForSelector('#c0_-1:focus'); }, h1 = p => p.textContent('main h1'), sheet = (t, r, f = 'sheetA') => B.TOPICS[t][f].map(q => B.answer(t, r, q));
  const map = async p => { if (await p.locator('[data-g=type][aria-pressed=true]').count()) await p.click('[data-g=rule]'); return p.locator('.map .kid').count(); }, type = p => p.click('[data-g=type]');
  const paste = (p, txt, id = 'c0_-1') => p.evaluate(([t, id]) => { const d = new DataTransfer(); d.setData('text', t); document.getElementById(id).dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, [txt, id]), kept = p => p.evaluate(() => JSON.parse(localStorage['bug-finder-4']));
  await Promise.all([
    run('sample photo is read, fixed and saved', async (p, open) => {
      await open('scan'); await p.click('#sampleB'); await p.waitForSelector('#keep'); assert.equal(await p.locator('.doubt').count(), 1);
      const box = p.locator('.doubt input'); await box.fill('4/18'); await box.press('Tab'); assert.equal(await p.locator('.doubt').count(), 0); assert.equal(await p.locator('.found input').count(), 10); assert.match(await p.textContent('.verdict h1'), /Adds the tops/);
      await p.click('#keep'); await p.waitForSelector('#map'); assert.equal(await p.evaluate(() => JSON.parse(localStorage['bug-finder-4']).pupils[3].a.frac[8]), '4/18'); assert.equal(await p.textContent('.tab[aria-pressed=true], .tab[aria-selected=true]'), 'Adding fractions');
    }),
    run('photos: the chosen child sticks, no photo is lost, bad ones are named', async (p, open) => {
      const good = fs.readFileSync(path.join(__dirname, '../src/sample.jpg')), f = (n, b) => ({ name: n, mimeType: 'image/jpeg', buffer: b }), kids = () => p.evaluate(() => JSON.parse(localStorage['bug-finder-4']));
      await open('scan'); await p.click('#sampleB'); await p.waitForSelector('#keep'); await p.selectOption('#who', '6'); await p.fill('#fix0', '3/5'); await p.press('#fix0', 'Tab'); assert.equal(await p.inputValue('#who'), '6'); await p.click('#lang'); assert.equal(await p.inputValue('#who'), '6'); await p.click('#lang'); await p.click('#skipP');
      await p.setInputFiles('#file', [f('1.jpg', good), f('2.jpg', good), f('3.jpg', Buffer.from('no'))]); await p.waitForSelector('#keep'); await p.dblclick('#keep'); await p.waitForFunction(() => /2 of 3/.test(document.querySelector('main').textContent)); let d = await kids(); assert.equal(d.sample, false); assert.equal(d.pupils.length, 1);
      await p.click('#keep'); assert.match(await p.textContent('#keep'), /Replace/); await p.selectOption('#who', 'new'); await p.click('#keep'); await p.waitForSelector('#fail'); assert.match(await p.textContent('#fail'), /Photo 3 of 3/); await p.click('#seeC'); await p.waitForSelector('.saved'); d = await kids(); assert.equal(d.pupils.length, 2);
    }),
    run('a bent sheet on a patterned cloth, with its top corners cut off, is still read', async (p, open) => {
      await open('scan'); await p.setInputFiles('#file', path.join(__dirname, 'hard-photo.jpg')); await p.waitForSelector('#keep');
      const r = await p.evaluate(async src => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const r = Sheet.read(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r.topic + r.form + ' ' + r.items.map(i => i.x).join(''); }, 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'hard-photo.jpg')).toString('base64'));
      assert.equal(r, 'cfracb b=a=aaabab');
    }),
    run('a picture that is not a worksheet is refused, and a doubt can be confirmed', async (p, open) => {
      await open('class'); await p.waitForTimeout(300); const shot = await p.screenshot(); await open('practice'); const other = await p.screenshot();
      for (const buffer of [shot, other]) { await open('scan'); await p.setInputFiles('#file', { name: 's.png', mimeType: 'image/png', buffer }); await p.waitForSelector('#fail'); assert.match(await p.textContent('#fail'), /find the page/); await open('class'); }
      await open('scan'); await p.click('#sampleB'); await p.waitForSelector('#keep'); assert.match(await p.textContent('#keep'), /check 1 later/); assert.match(await p.textContent('.verdict'), /Looks like/); await p.click('[data-yes]'); assert.equal(await p.locator('.doubt').count(), 0); assert.match(await p.textContent('#keep'), /Save to the class/);
    }),
    run('leaving while a photo is read keeps the new page', async (p, open) => { await open('scan'); await p.evaluate(() => { document.getElementById('sampleB').click(); location.hash = 'class'; }); await p.waitForTimeout(1500); assert.ok(await p.isVisible('#map')); }),
    run('an empty class gets no all-clear, and forty children fit on a phone', async (p, open) => {
      await open('class'); await own(p); await p.click('#menu'); await p.click('#nav a[href="#again"]'); assert.match(await p.textContent('#noA'), /no first-sheet/);
      await open('class'); const xs = sheet('sub', 'no-decrement'), txt = Array.from({ length: 40 }, (_, i) => ['Kid ' + i, ...xs].join('\t')).join('\n'); await paste(p, txt); await map(p); await p.waitForTimeout(1200);
      assert.equal(await p.evaluate(() => [...document.querySelectorAll('.kid')].filter(k => { const r = k.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).length), 0); assert.equal(await p.locator('.kid').count(), 40);
    }, { viewport: { width: 320, height: 700 } }),
    run('a wrong file gets a message', async (p, open) => { await open('scan'); await p.setInputFiles('#file', { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('no') }); await p.waitForSelector('#fail'); assert.match(await p.textContent('#fail'), /can’t open/); assert.ok(await p.isVisible('#drop')); }),
    run('own class: typing names a rule, and it survives a reload', async (p, open) => {
      await open('class'); await own(p); assert.match(await h1(p), /./); await p.fill('#c0_-1', 'Mina'); const xs = sheet('sub', 'smaller-from-larger'); for (let i = 0; i < 10; i++) await p.fill('#c0_' + i, xs[i]);
      assert.match(await p.textContent('#cP'), /Mina.+smaller digit/); await p.reload(); assert.equal(await p.inputValue('#c0_-1'), 'Mina'); assert.equal(await map(p), 1); assert.match(await p.textContent('.lesson h2'), /smaller digit/); await type(p);
      assert.ok(!await p.isVisible('[data-rest="1"]')); await p.fill('#c1_0', '41'); await p.click('[data-rest="1"]'); assert.equal(await p.inputValue('#c1_5'), B.answer('sub', 'correct', B.TOPICS.sub.sheetA[5])); await p.click('#say button'); assert.equal(await p.inputValue('#c1_5'), ''); await p.click('[data-rest="1"]'); await p.click('[data-del="0"]'); assert.equal(await p.inputValue('#c0_-1'), 'Mina'); await p.click('[data-del="0"]'); assert.notEqual(await p.inputValue('#c0_-1'), 'Mina');
    }),
    run('Enter follows one child, clearing asks first, and undo brings the class back', async (p, open) => {
      await open('class'); await own(p); await p.click('#say button'); assert.equal(await map(p), 14); await own(p);
      await p.fill('#c0_0', '39'); await p.press('#c0_0', 'Enter'); assert.equal(await p.evaluate(() => document.activeElement.id), 'c0_1'); await p.press('#c0_9', 'Enter'); assert.equal(await p.evaluate(() => document.activeElement.id), 'c1_0');
      await p.fill('#c0_-1', 'Mina'); await p.click('#own'); await p.click('#yes'); assert.equal(await p.inputValue('#c0_-1'), ''); await p.keyboard.press('Control+z'); assert.equal(await p.inputValue('#c0_-1'), 'Mina');
      await p.click('#nav a[href="#again"]'); await p.waitForSelector('#noA', { state: 'attached' }); assert.match(await p.textContent('main'), /First sheet: .+ Give the second sheet from/);
    }),
    run('typing in the sample class is not lost without a warning', async (p, open) => {
      await open('class'); await type(p); await p.fill('#c0_0', '40'); const good = fs.readFileSync(path.join(__dirname, '../src/sample.jpg')); await open('scan'); await p.setInputFiles('#file', { name: '1.jpg', mimeType: 'image/jpeg', buffer: good }); await p.waitForSelector('#keep'); await p.click('[data-yes]'); await p.click('#keep'); assert.match(await p.textContent('#keep'), /replaces the sample/); await p.click('#keep'); await p.waitForSelector('.saved'); assert.equal(await map(p), 1);
    }),
    run('photos left behind wait, and an unconfirmed answer stays a doubt', async (p, open) => {
      const good = fs.readFileSync(path.join(__dirname, '../src/sample.jpg')), f = n => ({ name: n, mimeType: 'image/jpeg', buffer: good });
      await open('scan'); await p.setInputFiles('#file', [f('1.jpg'), f('2.jpg'), f('3.jpg')]); await p.waitForSelector('#keep'); await p.click('#keep'); await p.waitForFunction(() => /2 of 3/.test(document.querySelector('main').textContent)); await p.evaluate(() => { location.hash = 'class'; });
      await p.waitForSelector('.map'); assert.match(await p.textContent('.saved'), /photos? (is|are) waiting/); const d = await kept(p); assert.equal(d.pupils[0].a.frac[8], null); assert.equal(d.pupils[0].ask.a.frac[8], '4/18'); await type(p); assert.equal(await p.getAttribute('#c0_8', 'placeholder'), '4/18?');
      await p.fill('#c0_8', '4/18'); assert.equal((await kept(p)).pupils[0].ask.a.frac[8], undefined); await p.click('.saved a'); await p.waitForSelector('#keep, #carry'); if (await p.isVisible('#carry')) await p.click('#carry'); await p.waitForSelector('#keep');
    }),
    run('the sample sheet never joins a real class, and an old undo is gone', async (p, open) => {
      await open('class'); await own(p); await p.fill('#c0_-1', 'Mina'); await p.waitForTimeout(8600); assert.equal(await p.locator('#say button').count(), 0); await open('scan'); await p.click('#sampleB'); await p.waitForSelector('.doubt'); assert.equal(await p.locator('#keep').count(), 0); assert.match(await p.textContent('main'), /isn’t saved/);
    }),
    run('a pasted list replaces the sample, keeps commas in names and reports what it can’t read', async (p, open) => {
      await open('class'); await type(p); await paste(p, 'Sharma, Aarav\nKhan, Zoya\nPatel, Diya'); let d = await kept(p); assert.deepEqual(d.pupils.map(k => k.name), ['Sharma, Aarav', 'Khan, Zoya', 'Patel, Diya']); assert.equal(d.sample, false); assert.ok(d.pupils.every(k => k.a.sub.every(x => x === null))); assert.ok(!d.when.a?.sub);
      await paste(p, '39\tblah\t47\n41\t31\t5 6 z', 'c0_0'); assert.match(await p.textContent('#say'), /2 answers couldn’t be read/); assert.equal(await p.locator('.unread').count(), 2); d = await kept(p); assert.equal(d.pupils[1].a.sub[0], '41'); assert.ok(d.when.a.sub);
    }),
    run('a child we are not sure about gets a next step', async (p, open) => {
      await open('class'); await own(p); await p.fill('#c0_-1', 'Mina'); const odd = ['7', '99', '3', '888', '12', '640', '5', '71', '333', '4']; for (let i = 0; i < 10; i++) await p.fill('#c0_' + i, odd[i]); assert.match(await p.textContent('#cP'), /Not sure about Mina/); await map(p); assert.match(await h1(p), /Not sure about Mina/); await p.click('.map .kid'); assert.match(await p.textContent('#panel'), /Ask them to do .+ aloud/);
    }),
    run('one bad value never costs the class', async (p, open) => {
      await open('class'); await own(p); await p.fill('#c0_-1', 'Mina'); await p.fill('#c0_0', '41'); await p.evaluate(() => { const d = JSON.parse(localStorage['bug-finder-4']); d.pupils[0].a.sub[1] = 'zz'; d.pupils[0].a.sub[2] = 53; delete d.pupils[0].a.dec; d.friend = 'gone'; localStorage['bug-finder-4'] = JSON.stringify(d); }); await p.reload();
      assert.equal(await p.inputValue('#c0_-1'), 'Mina'); assert.equal(await p.inputValue('#c0_0'), '41'); assert.equal(await p.inputValue('#c0_2'), '53');
    }),
    run('a copy of the class can be saved and opened again', async (p, open) => {
      await open('class'); await own(p); await p.fill('#c0_-1', 'Mina'); await p.fill('#c0_0', '41'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#copyS')]), file = await d.path(); assert.match(d.suggestedFilename(), /\.json$/);
      await p.click('#own'); await p.click('#yes'); assert.equal(await p.inputValue('#c0_-1'), ''); await p.setInputFiles('#copyF', { name: 'x.json', mimeType: 'application/json', buffer: fs.readFileSync(file) }); await p.waitForFunction(() => document.getElementById('c0_-1').value === 'Mina'); assert.equal(await p.inputValue('#c0_0'), '41');
      await p.setInputFiles('#copyF', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') }); await p.waitForFunction(() => /isn’t a class/.test(document.getElementById('say').textContent)); assert.equal(await p.inputValue('#c0_-1'), 'Mina');
    }),
    run('a register with roll numbers pastes the right way round', async (p, open) => {
      await open('class'); await own(p); await paste(p, 'Roll no\tName\tQ1\tQ2\n12\tAsha Rao\t41\t29\n15\tRavi\t39\t4O'); const d = await kept(p); assert.deepEqual(d.pupils.slice(0, 2).map(k => [k.roll, k.name, k.a.sub[0], k.a.sub[1]]), [[12, 'Asha Rao', '41', '29'], [15, 'Ravi', '39', null]]); assert.equal(new Set(d.pupils.map(k => k.roll)).size, 5); assert.equal(await p.inputValue('#c1_1'), '4O');
      for (const k of ['c4_9']) { await p.focus('#' + k); await p.keyboard.press('Enter'); } assert.equal((await kept(p)).pupils.length, 6); assert.equal(await p.evaluate(() => document.activeElement.id), 'c5_-1');
    }),
    run('undo never takes later typing with it, and one press saves after an edit', async (p, open) => {
      await open('class'); await own(p); await p.fill('#c0_0', '41'); await p.click('[data-rest="0"]'); await p.fill('#c1_0', '39'); await p.keyboard.press('Control+z'); assert.equal(await p.locator('#say button').count(), 0); assert.equal((await kept(p)).pupils[0].a.sub[5], B.answer('sub', 'correct', B.TOPICS.sub.sheetA[5]));
      await open('scan'); await p.setInputFiles('#file', { name: '1.jpg', mimeType: 'image/jpeg', buffer: fs.readFileSync(path.join(__dirname, '../src/sample.jpg')) }); await p.waitForSelector('#keep'); await p.click('[data-yes]'); await p.fill('#fix0', '3/5'); await p.click('#keep'); await p.waitForSelector('.saved'); assert.ok((await kept(p)).pupils.some(k => k.a.frac[0] === '3/5'));
    }),
    run('the second sheet is one press away', async (p, open) => { await open('again'); await p.click('#print2'); await p.waitForSelector('[data-kind=b][aria-pressed=true]'); }),
    run('four weeks can be moved by hand, and every child is on it', async (p, open) => {
      await open('again'); assert.equal(await p.locator('#flow .kid').count(), 8); const x = () => p.evaluate(() => +/translate\(([-\d.]+)/.exec(document.querySelector('#flow [data-kid="0"]').style.transform)[1]); const end = await x(); await p.fill('#weeks', '0'); assert.ok(await x() < end - 200); assert.match(await p.getAttribute('#flow [data-kid="0"]', 'aria-label'), /First sheet: .+ Gone/); await p.click('#flow [data-kid="0"]'); await p.waitForSelector('dialog[open]');
    }),
    run('the worksheet pile follows the topic, and the evidence dots add up', async (p, open) => {
      await open('print'); await p.waitForFunction(() => document.getElementById('pImg').src); const a = await p.getAttribute('#pImg', 'src'); await p.click('[data-pt=frac]'); await p.waitForFunction(a => document.getElementById('pImg').src && document.getElementById('pImg').src !== a, a); await p.click('#closer'); assert.equal(await p.getAttribute('#closer', 'aria-pressed'), 'true');
      await open('evidence'); for (const i of [0, 1, 2, 3]) { await p.click(`[data-dot="${i}"]`); assert.equal((await p.locator('#dotT li b').allTextContents()).reduce((s, n) => s + +n, 0), 1000); }
    }),
    run('the dot card can be read in light and dark mode', async (p, open) => {
      for (const colorScheme of ['light', 'dark']) {
        await p.emulateMedia({ colorScheme }); await open('evidence');
        for (const i of [0, 1, 2, 3]) { await p.click(`[data-dot="${i}"]`); await p.locator('#dotC').focus(); await p.keyboard.press('ArrowUp'); assert.deepEqual(await p.evaluate(() => [...new Set([...document.querySelectorAll('#dotK, #dotK *')].map(e => getComputedStyle(e).color))]), ['rgb(13, 14, 19)']); assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('dotK')).backgroundColor), 'rgb(255, 255, 255)'); }
      }
    }),
    run('tapping a child keeps the chosen view', async (p, open) => {
      await open('class'); for (const g of ['rule', 'idea']) { await p.click(`.seg [data-g=${g}]`); await p.waitForTimeout(150); const title = await p.textContent('#cT'), n = await p.locator('#map .kid').count(); assert.ok(n > 5); for (const i of [0, 3, n - 1]) { await p.locator('#map .kid').nth(i).click(); assert.equal(await p.locator('#panel[open]').count(), 1); await p.keyboard.press('Escape'); assert.equal(await p.getAttribute(`.seg [data-g=${g}]`, 'aria-pressed'), 'true'); assert.equal(await p.textContent('#cT'), title); } }
    }),
    run('the page saves itself as one file that works offline', async (p, open) => {
      await open('class'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#savePage')]); assert.equal(d.suggestedFilename(), 'sumlight.html');
      assert.equal(fs.readFileSync(await d.path(), 'utf8').replace(/\s+/g, ''), fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').replace(/\s+/g, ''));
    }),
    run('each evidence dot opens the test result it stands for', async (p, open) => {
      await open('evidence'); await p.click('[data-dot="0"]'); const c = p.locator('#dotC'), k = p.locator('#dotK'), at = async (x, y) => { await c.scrollIntoViewIfNeeded(); const r = await c.boundingBox(); await p.mouse.move(r.x + r.width * x, r.y + r.height * y); await p.waitForTimeout(60); };
      const pair = async () => (await k.innerText()).split('\n').filter(l => /^(Written|Read as)/.test(l)).map(l => l.split(': ')[1]);
      await at(0.3, 0.4); let [w, r] = await pair(); assert.equal(w, r); assert.match(await k.innerText(), /Read correctly/); assert.equal(await p.locator('#dotT li.off').count(), 1);
      await at(0.97, 0.9); [w, r] = await pair(); assert.notEqual(w, r); assert.match(await k.innerText(), /Misread/);
      await c.focus(); await p.keyboard.press('ArrowLeft'); assert.equal(await p.locator('#dotK.on').count(), 1); await p.keyboard.press('Escape'); assert.equal(await p.locator('#dotK.on').count(), 0);
      const { read, kids, res } = await p.evaluate(() => ({ read: DOTREAD.a, kids: DOTKIDS, res: RESULTS })); assert.equal(read.length, 1000); assert.equal(read.filter(a => a[3] === a[4]).length, Math.round(res.read.answers * 10)); assert.equal(kids.named.filter(d => d[0] === d[2]).length, Math.round(res.all.s10.right * 10));
    }),
    run('the answers shown over the sample photo are what the reader reads', async (p, open) => { await open('scan'); assert.deepEqual(await require('../tools/float-sample.js')(p), JSON.parse(fs.readFileSync(path.join(__dirname, '../src/sample-read.json')))); }),
    run('one PDF holds Golu’s sheets for every group', async (p, open) => { await open('class'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#allG')]); const f = fs.readFileSync(await d.path(), 'latin1'); assert.match(f, /Count 4>>/); fs.copyFileSync(await d.path(), '/tmp/golu-all.pdf'); }),
    run('pasting from a spreadsheet, with a heading row', async (p, open) => {
      await open('class'); await own(p); const row = (n, r) => [n, ...sheet('sub', r)].join('\t'), txt = ['Name\t' + B.TOPICS.sub.sheetA.map(q => q.a + '-' + q.b).join('\t'), row('Ravi', 'no-decrement'), row('Sana', 'skips-the-zero'), row('<b>x</b>', 'smaller-from-larger')].join('\n');
      await paste(p, txt);
      assert.equal(await p.inputValue('#c0_-1'), 'Ravi'); await map(p); assert.equal(await p.locator('.lesson').count(), 3); assert.equal(await p.locator('.map b').count(), await p.locator('.map b:not(:has-text("x"))').count());
    }),
    run('child panel answers any question by the child’s rule', async (p, open) => {
      await open('class'); await p.click('[data-kid="3"]'); await p.waitForSelector('dialog[open]'); const i = p.locator('dialog input'); await i.nth(0).fill('52'); await i.nth(1).fill('38'); await p.waitForTimeout(100); assert.match((await p.textContent('dialog')).replace(/\s/g, ''), /26/);
      await p.keyboard.press('Escape'); assert.equal(await p.locator('dialog[open]').count(), 0);
    }),
    run('by idea keeps "not sure" and too few answers apart from right, and names only tested topics', async (p, open) => {
      await open('class'); await own(p); const T = t => p.click(`[data-topic="${t}"]`); await T('frac');
      await paste(p, ['A\t' + Array(10).fill('9/9').join('\t'), 'B\t9/9\t9/9', 'C\t' + sheet('frac', 'correct').join('\t'), 'D\t' + sheet('frac', 'frac-adds-across').join('\t')].join('\n')); await p.click('[data-g=idea]');
      const at = async i => p.locator(`.map [data-kid="${i}"]`).getAttribute('class'), labs = await p.innerText('#map'); assert.match(await at(0), /none/); assert.match(await at(1), /few/); assert.match(await at(2), /correct/); assert.match(await at(3), /whole/); for (const l of ['Not sure', 'Too few answers', 'No wrong idea found']) assert.ok(labs.includes(l), l);
      assert.match(await p.textContent('.lesson .untried'), /decimals or comparing fractions/); assert.match(await p.textContent('.lesson'), /might say 2\/5/); await p.click('[data-kid="0"]'); assert.match(await p.textContent('dialog'), /Not sure/);
    }),
    run('a comparison can be answered with the number itself', async (p, open) => {
      await open('class'); await own(p); await p.click('[data-topic="dec"]'); const q = B.TOPICS.dec.sheetA[0]; await p.fill('#c0_0', q.y); await p.fill('#c0_1', '9.99'); assert.ok(!await p.locator('#c0_0.unread').count()); assert.ok(await p.locator('#c0_1.unread').count()); assert.equal((await kept(p)).pupils[0].a.dec[0], 'b');
    }),
    run('each step has an address that opens it loaded, and the printed sheet says what is on it', async (p, open) => {
      await open('idea'); assert.equal(await p.getAttribute('[data-g=idea]', 'aria-pressed'), 'true'); assert.equal(await p.locator('.map .kid').count(), 14); await open('golu'); assert.equal(await p.inputValue('#pRule'), 'idea:whole'); assert.match(await p.getAttribute('#pImg', 'alt'), /1\/2 \+ 1\/3 = 2\/5/);
      await p.goto(PAGE + '#sample'); await p.waitForSelector('#keep'); assert.equal(await p.locator('.doubt').count(), 1); await p.click('nav a[href="#print"]'); await p.click('[data-kind=a]'); assert.match(await p.getAttribute('#pImg', 'alt'), /\d+ − \d+/);
    }),
    run('without JavaScript the page still says what it is', async p => { await p.goto(PAGE); const t = await p.innerText('body'); for (const s of ['Golu', 'No child has used Sumlight yet', 'Everything is a whole number', '95.8%']) assert.ok(t.includes(s), s); assert.ok(!t.includes('/*')); }, { javaScriptEnabled: false }),
    run('grouping by idea, every topic and every page in both languages', async (p, open) => {
      await open('class'); await p.click('[data-g=idea]'); assert.equal(await p.locator('.map .kid').count(), 14);
      for (let l = 0; l < 2; l++) { for (const v of ['home', 'print', 'scan', 'class', 'again', 'practice', 'evidence']) { await open(v); const t = await p.innerText('body'); assert.ok(!/undefined|NaN|\[object|\$\{/.test(t), v); } await p.click('#lang'); }
    }, {}, no3d),
    run('phones and tablets never scroll sideways', async (p, open) => { for (const width of [320, 390, 720, 1024]) for (const v of ['home', 'print', 'scan', 'class', 'again', 'practice', 'evidence']) { await p.setViewportSize({ width, height: 800 }); await open(v); await p.waitForTimeout(120); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(o <= 0, `${v} at ${width}: ${o}`); } }, {}, no3d),
    run('each idea has a Golu sheet that opens from the class map and prints', async (p, open) => {
      await open('class'); await p.click('[data-g=idea]'); const b = p.locator('[data-friend^="idea:"]').first(), id = await b.getAttribute('data-friend'); await b.click(); await p.waitForSelector('#pRule');
      assert.equal(await p.inputValue('#pRule'), id); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#pSave')]); assert.equal(fs.readFileSync(await d.path()).slice(0, 5).toString(), '%PDF-');
    }),
    run('a blank sheet never says every answer was clear', async (p, open) => {
      await open('scan'); await p.click('#sampleB'); await p.waitForSelector('#keep'); const n = await p.locator('.found input').count(); assert.ok(n);
      for (let i = 0; i < 10; i++) { const x = p.locator('#fix' + i); if (await x.count()) { await x.fill(''); await x.press('Tab'); } }
      assert.doesNotMatch(await p.textContent('main'), /Every answer was clear/);
    }),
    run('the practice note follows the language', async (p, open) => {
      await open('practice'); await p.locator('[data-ask], [data-q]').first().click(); await p.click('#know, #guess, button:has-text("I know")'); await p.locator('[data-pick]:not([disabled])').first().click(); await p.click('#lang');
      assert.doesNotMatch(await p.innerText('main'), /[a-z]{3,} [a-z]{3,} [a-z]{3,}/);
    }),
    run('worksheets save as a real PDF', async (p, open) => { await open('print'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#pSave')]); const f = fs.readFileSync(await d.path()); assert.equal(f.slice(0, 5).toString(), '%PDF-'); assert.match(d.suggestedFilename(), /\.pdf$/); fs.writeFileSync('/tmp/sumlight-test.pdf', f); }),
    run('practice can be won and lost', async (p, open) => {
      await open('practice'); for (let k = 0; k < 6 && await p.locator('[data-ask], [data-q]').count(); k++) await p.locator('[data-ask], [data-q]').first().click(); await p.click('#know, #guess, button:has-text("I know")');
      assert.equal(await p.locator('[data-pick]').count(), 4);
      for (let i = 0; i < 20 && !(await p.locator('#nextK').count()); i++) { if (await p.locator('[data-pick]').count()) { const c = p.locator('[data-pick]:not([disabled])'); await c.nth(i % await c.count()).click(); } else { await p.locator('[data-ask]').first().click(); await p.click('#guess'); } }
      assert.ok(await p.locator('#nextK').count()); await p.click('#nextK'); await p.click('#give'); assert.ok(await p.locator('#nextK').count());
    }),
    run('broken saved data starts afresh', async (p, open) => { await open('class'); assert.equal(await p.locator('.map .kid').count(), 14); assert.match(await p.textContent('#say'), /sample/); assert.ok(await p.evaluate(() => localStorage['bug-finder-4-backup'])); }, {}, () => { localStorage['bug-finder-4'] = '{"pupils":[{"a":3}],"topic":"zz"}'; }),
    run('no 3D: the page still works and shows a sum', async (p, open) => { await open('home'); await p.waitForTimeout(500); assert.match((await p.textContent('#flat')).replace(/\s/g, ''), /52−3826/); for (let i = 0; i < 6; i++) { await p.click('[data-s="' + i + '"]'); assert.ok((await p.textContent('#flat')).length > 3); } await p.screenshot({ path: '/tmp/no3d.png' }); }, {}, no3d),
  ]);
  await run('moving picture can be paused, and stops by itself for people who ask', async (p, open) => { await open('home'); await p.waitForTimeout(1500); await p.click('.dots .pl'); const t = await p.textContent('#tName'); await p.waitForTimeout(6000); assert.equal(await p.textContent('#tName'), t); }, { reducedMotion: 'no-preference' }); // by itself: drawing 3D without a graphics card is slow
  await b.close(); process.exit(bad ? 1 : 0);
})();
