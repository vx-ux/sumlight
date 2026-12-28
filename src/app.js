/* The page: views, the class map, the photo reader, lessons and practice. */
{
  const B = Sumlight, $ = id => document.getElementById(id), KEY = 'bug-finder-4' /* the first name, kept so saved classes still open */, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const VIEWS = ['print', 'scan', 'class', 'again', 'practice', 'evidence'], T = () => WORDS[S.lang], R = id => RULE_WORDS[id][S.lang], topicsOf = B.ORDER;
  Sheet.load(DIGITS);

  /* ---------- the sample class: made up, but each child follows real rules ---------- */
  let seed = 5; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const CAST = [
    ['Asha', { sub: 'smaller-from-larger', add: 'add-writes-both', mul: 'times-writes-both' }, { sub: 'correct', add: 'correct', mul: 'correct' }],
    ['Bilal', { dec: 'dec-longer', frac: 'frac-adds-across', cfrac: 'cf-bigger-numbers' }, { dec: 'correct', frac: 'frac-adds-across', cfrac: 'correct' }],
    ['Chitra', { sub: 'no-payback-at-zero', mul: 'times-zero-is-n' }, { sub: 'correct', mul: 'correct' }],
    ['Dev', { sub: 'smaller-from-larger', frac: 'frac-adds-across', dec: 'dec-longer' }, { sub: 'smaller-from-larger', frac: 'correct', dec: 'correct' }],
    ['Esther', { sub: 'skips-the-zero', dec: 'dec-zero-ignored' }, { sub: 'correct', dec: 'correct' }],
    ['Farhan', { sub: 'no-payback-at-zero', frac: 'frac-adds-across', cfrac: 'cf-bigger-numbers', dec: 'dec-longer' }, { sub: 'skips-the-zero', frac: 'frac-tops-only', cfrac: 'correct', dec: 'dec-longer' }],
    ['Gauri', { sub: 'smaller-from-larger', add: 'add-writes-both' }, { sub: 'correct', add: 'correct' }],
    ['Harpreet', { cfrac: 'cf-smaller-bottom', dec: 'dec-shorter' }, { cfrac: 'correct', dec: 'correct' }],
    ['Imran', { mul: 'times-no-carry', add: 'add-no-carry', frac: 'frac-tops-only' }, { mul: 'correct', add: 'correct', frac: 'correct' }],
    ['Jaya', { sub: 'smaller-from-larger', frac: 'frac-adds-across', cfrac: 'cf-bigger-numbers' }, null],
    ['Kabir', {}, {}],
    ['Lata', { cfrac: 'cf-gap', frac: 'frac-adds-across' }, { cfrac: 'correct', frac: 'correct' }],
    ['Mohit', { mul: 'times-carry-first', sub: 'no-decrement', dec: 'dec-two-places' }, { mul: 'correct', sub: 'correct', dec: 'dec-two-places' }],
    ['Nisha', { dec: 'dec-longer', cfrac: 'cf-bigger-top' }, { dec: 'correct', cfrac: 'correct' }],
  ];
  const CAST_HI = { Asha: 'आशा', Bilal: 'बिलाल', Chitra: 'चित्रा', Dev: 'देव', Esther: 'एस्तर', Farhan: 'फ़रहान', Gauri: 'गौरी', Harpreet: 'हरप्रीत', Imran: 'इमरान', Jaya: 'जया', Kabir: 'कबीर', Lata: 'लता', Mohit: 'मोहित', Nisha: 'निशा' };
  const slip = x => (/^\d+$/.test(x) ? String(+x + (rnd() < 0.5 ? 1 : 2)) : x);
  function sampleClass() {
    seed = 5; const fill = map => Object.fromEntries(topicsOf.map(t => [t, null]).map(([t]) => [t, sh => (map ? B.TOPICS[t][sh].map(q => { const x = B.answer(t, map[t] || 'correct', q); return rnd() < 0.04 ? slip(x) : x; }) : blank())]));
    return CAST.map(([name, a, b], i) => { const A = fill(a), Z = fill(b); return { roll: i + 1, name, a: Object.fromEntries(topicsOf.map(t => [t, A[t]('sheetA')])), b: Object.fromEntries(topicsOf.map(t => [t, Z[t]('sheetB')])) }; });
  }
  const blank = () => Array(10).fill(null), emptySets = () => Object.fromEntries(topicsOf.map(t => [t, blank()]));
  const child = (roll, name = '') => ({ roll, name, a: emptySets(), b: emptySets() }); // ask: { a: { frac: { 8: '4/18' } } } holds readings nobody has confirmed
  const asks = (p, set, t = S.topic) => p.ask?.[set]?.[t] || {}, setAsk = (p, set, t, m) => { ((p.ask ||= {})[set] ||= {})[t] = m; };

  /* ---------- what is kept on this device ---------- */
  const fresh = () => ({ lang: 'en', topic: 'sub', group: 'rule', friend: 'smaller-from-larger', gname: '', sample: true, touched: false, when: {}, pupils: sampleClass() });
  let lost = 0; // 1: some of what was saved could not be read, 2: none of it
  const keepOld = raw => { try { localStorage.setItem(KEY + '-backup', raw); } catch { /* storage is full */ } };
  function load(raw) { // mends what it can, so that one bad value never costs a teacher the class
    if (!raw) try { raw = localStorage.getItem(KEY); } catch { return fresh(); } if (!raw) return fresh();
    try {
      const d = JSON.parse(raw), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), row = (t, r) => Array.from({ length: 10 }, (_, i) => { const x = Array.isArray(r) ? r[i] : null; if (x === null || x === undefined || x === '') return null; const v = B.parse(t, String(x)); if (v === null) lost = 1; return v; });
      const sets = f => ['a', 'b'].map(k => [k, Object.fromEntries(topicsOf.map(t => [t, f(k, t)]))]), pupils = d.pupils.filter(p => p && typeof p === 'object' && !Array.isArray(p) && (typeof p.name === 'string' || ['a', 'b'].some(k => p[k] && typeof p[k] === 'object'))).slice(0, 199);
      if (pupils.length < d.pupils.length || pupils.some(p => !obj(p.a).sub)) lost = 1;
      if (!pupils.length) throw 0; let top = Math.max(0, ...pupils.map(p => (Number.isInteger(p.roll) ? p.roll : 0)));
      const mended = { ...fresh(), sample: d.sample === true, touched: !!d.touched, gname: typeof d.gname === 'string' ? d.gname : '', when: Object.fromEntries(['a', 'b'].map(k => [k, obj(obj(d.when)[k])])), lang: d.lang === 'hi' ? 'hi' : 'en', topic: topicsOf.includes(d.topic) ? d.topic : 'sub', group: ['rule', 'idea', 'type'].includes(d.group) ? d.group : 'rule', friend: Object.hasOwn(RULE_WORDS, d.friend) || Object.hasOwn(IDEAS, String(d.friend).replace(/^idea:/, '')) && /^idea:/.test(d.friend) ? d.friend : 'smaller-from-larger',
        pupils: pupils.map(p => ({ roll: Number.isInteger(p.roll) ? p.roll : ++top, name: String(p.name ?? '').slice(0, 60), ...Object.fromEntries(sets((k, t) => row(t, obj(p[k])[t]))), ask: Object.fromEntries(sets((k, t) => Object.fromEntries(Object.entries(obj(obj(obj(p.ask)[k])[t])).filter(([i, x]) => +i >= 0 && +i < 10 && typeof x === 'string' && B.parse(t, x) !== null)))) })) };
      if (lost) keepOld(raw); return mended;
    } catch { keepOld(raw); lost = 2; }
    return fresh();
  }
  let S = load(); let warnedFull = false; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); warnedFull = false; } catch { if (!warnedFull && !S.sample) { warnedFull = true; setTimeout(() => say(T().noKeep, 20000)); } } };

  /* ---------- small pieces ---------- */
  const sel = q => main.querySelector(q);
  const narrow = matchMedia('(max-width:860px)');
  /* A message at the foot of the screen. With an undo it waits while the pointer or the keyboard is on it. */
  let sayT, undoNow = null;
  const hush = () => { clearTimeout(sayT); const e = $('say'); if (e.contains(document.activeElement)) $('main').focus({ preventScroll: true }); undoNow = null; e.classList.remove('on', 'act'); e.replaceChildren(); };
  const say = (m, ms = 3200, undo) => { hush(); const e = $('say'); e.textContent = m; if (undo) { undoNow = () => { hush(); undo(); }; const b = document.createElement('button'); b.textContent = T().undo; b.setAttribute('aria-keyshortcuts', 'Control+Z'); b.addEventListener('click', () => undoNow()); e.append(b); e.classList.add('act'); } e.classList.add('on'); const wait = () => { clearTimeout(sayT); sayT = setTimeout(() => (e.matches(':hover,:focus-within') ? wait() : hush()), ms); }; wait(); };
  const tell = m => { $('live').textContent = ''; setTimeout(() => { $('live').textContent = m; }, 60); }; // for screen readers only
  /* A message right under the box it is about. */
  const unhint = () => { document.querySelectorAll('.tip').forEach(e => e.remove()); main.querySelectorAll('[aria-invalid]').forEach(e => { e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); }); };
  const hint = (el, m) => { unhint(); if (!el) return; const d = document.createElement('div'); d.className = 'tip'; d.id = 'tip'; d.setAttribute('role', 'alert'); d.textContent = m; document.body.append(d); const r = el.getBoundingClientRect(); d.style.top = r.bottom + scrollY + 8 + 'px'; d.style.left = Math.max(12, Math.min(r.left, document.documentElement.clientWidth - d.offsetWidth - 12)) + 'px'; el.setAttribute('aria-invalid', true); el.setAttribute('aria-describedby', 'tip'); };
  const items = (p, set, t) => B.TOPICS[t][set === 'a' ? 'sheetA' : 'sheetB'].map((q, i) => ({ q, x: p[set][t][i] }));
  const memo = new Map(), verdict = (p, set, t) => { const k = set + t + p[set][t].join(); if (!memo.has(k)) memo.set(k, B.verdict(t, items(p, set, t))); return memo.get(k); };
  const rootClass = v => (B.isRule(v) ? B.rootOf[v.split('+')[0]] : v === 'correct' ? 'correct' : 'none');
  const ruleName = v => (B.isRule(v) ? v.split('+').map(id => R(id)[0]).join(' + ') : v === 'correct' ? T().correct : v === 'few' ? T().few : v === 'blank' ? T().blank : T().none);
  const frac = (n, d, c = '') => `<span class="fr ${c}"><span class="vh">${esc(n)}/${esc(d)}</span><i aria-hidden="true">${esc(n)}</i><i aria-hidden="true">${esc(d)}</i></span>`;
  const flat = (t, q) => { const k = B.TOPICS[t].kind; return k === 'column' ? `${q.a} ${B.TOPICS[t].op} ${q.b}` : k === 'fraction' ? `${q.n}/${q.d} + ${q.m}/${q.e}` : q.x ? `${q.x} ${'/'} ${q.y}` : `${q.n}/${q.d} ${'/'} ${q.m}/${q.e}`; };
  const sayX = (t, q, x) => (B.TOPICS[t].kind !== 'choice' ? x : x === '=' ? T().same : `${x === 'a' ? q.x ?? q.n + '/' + q.d : q.y ?? q.m + '/' + q.e} ${T().bigger}`);
  /* One line: 1/2 + 1/3 = 2/5 */
  function line(t, q, x) {
    const k = B.TOPICS[t].kind, his = x === undefined ? '' : null, side = (v, n, d) => (v !== undefined ? `<span>${esc(v)}</span>` : frac(n, d));
    if (k === 'column') return `<span class="eq"><span>${q.a}</span><span>${B.TOPICS[t].op}</span><span>${q.b}</span>${his ?? `<span>=</span><span class="his">${esc(x)}</span>`}</span>`;
    if (k === 'fraction') { const [n, d] = (x || '/').split('/'); return `<span class="eq">${frac(q.n, q.d)}<span>+</span>${frac(q.m, q.e)}${his ?? `<span>=</span>${frac(n, d, 'his')}`}</span>`; }
    return `<span class="eq">${side(q.x, q.n, q.d)}<span class="${x ? 'his' : 'mute'}">${x === 'a' ? '&gt;' : x === 'b' ? '&lt;' : x === '=' ? '=' : S.lang === 'hi' ? 'या' : 'or'}</span>${side(q.y, q.m, q.e)}</span>`;
  }
  /* Set out in columns, with the wrong digits ringed. */
  function sum(t, q, x, mark = true) {
    if (B.TOPICS[t].kind !== 'column') return line(t, q, x);
    const right = B.TOPICS[t].right(q), w = Math.max(String(q.a).length, String(q.b).length + 1, x.length, right.length), pad = s => String(s).padStart(w, ' ').split('');
    const ln = (s, c = '') => `<span class="ln ${c}">${s.map(d => `<span>${d === ' ' ? '&nbsp;' : d}</span>`).join('')}</span>`, r = pad(right), b = pad(q.b); b[0] = B.TOPICS[t].op;
    return `<span class="sum">${ln(pad(q.a))}${ln(b)}<span class="bar"></span><span class="ln his">${pad(x).map((d, i) => `<span class="${mark && d !== r[i] && d !== ' ' ? 'x' : ''}">${d === ' ' ? '&nbsp;' : d}</span>`).join('')}</span></span>`;
  }
  const nameOf = p => (S.sample && S.lang === 'hi' && CAST_HI[p.name]) || p.name, who = p => nameOf(p) || T().rollN(p.roll);
  const topicTabs = () => `<div class="tabs" role="group" aria-label="${T().topic}">${topicsOf.map(t => `<button class="tab" data-topic="${t}" aria-pressed="${t === S.topic}">${T().topics[t]}</button>`).join('')}</div><label class="pickT">${T().topic}<select data-topics>${topicsOf.map(t => `<option value="${t}" ${t === S.topic ? 'selected' : ''}>${T().topics[t]}</option>`).join('')}</select></label>`;
  const main = $('main'), draw = {}; let after = () => {};

  /* ---------- the class map ---------- */
  const QUIET = new Set(['correct', 'gone', 'clear']), unfolded = new Set();
  function mapOf(el, groups, { labels = true, open = true } = {}) { // groups: [{ key, cls, name, note, kids }]
    const w = el.clientWidth, small = w < 560, crowd = groups.reduce((n, g) => n + (g.kids.length > 10 && QUIET.has(g.key) ? 0 : g.kids.length), 0) > 24, d = small ? (crowd ? 54 : 62) : Math.min(100, Math.max(78, w / 15)) * (crowd ? 0.78 : 1), shut = g => g.kids.length > 10 && QUIET.has(g.key) && !unfolded.has(g.key), gap = 5, inset = small ? 0 : w * 0.05, room = w - inset * 2, shown = groups.filter(g => g.kids.length), per = Math.max(1, Math.min(shown.length, Math.floor(room / (small ? 165 : 190))));
    const rows = []; for (let i = 0; i < shown.length; i += per) rows.push(shown.slice(i, i + per));
    let y = small ? 36 : 56; const pos = new Map(); el.querySelectorAll('.lab').forEach(e => e.remove());
    rows.forEach(row => { // equal columns, unless a group is too wide for one
      const labs = [], need = row.map(g => [g, shut(g) ? 1 : g.kids.length]).map(([, n]) => Math.max(small ? 0 : 175, (n < 2 ? 1 : n < 3 ? 1.7 : n < 8 ? 2.95 : 4.95) * (d + gap) + 12)), all = need.reduce((a, b) => a + b, 0), even = room / row.length, spare = (room - all) / row.length, cws = need.map(v => (Math.max(...need) <= even || spare < 0 ? even : v + spare)), lefts = cws.map((_, i) => inset + cws.slice(0, i).reduce((a, b) => a + b, 0));
      const spots = row.map((g, gi) => { const cell = cws[gi]; const l = [], many = shut(g) ? 1 : g.kids.length; for (let r = 0; l.length < many; r++) { if (!r) { l.push([0, 0]); continue; } const n = 6 * r; for (let i = 0; i < n && l.length < many; i++) { const a = i / n * 6.283 + r * 0.5 + 0.4, R1 = r * (d + gap) * 0.99; l.push([Math.cos(a) * R1, Math.sin(a) * R1]); } }
        const cx = l.reduce((s, p) => s + p[0], 0) / l.length, cy = l.reduce((s, p) => s + p[1], 0) / l.length; const fit = Math.max(...l.map(p => Math.abs(p[0] - cx))) * 2 + d <= cell - 8, cols = Math.max(1, Math.floor((cell - 8 + gap) / (d + gap))), n = Math.min(cols, l.length), rs = Math.ceil(l.length / cols); return fit ? l.map(([a, b]) => [a - cx, b - cy]) : l.map((p, i) => [(i % cols - (n - 1) / 2) * (d + gap), (Math.floor(i / cols) - (rs - 1) / 2) * (d + gap)]); });
      const half = Math.max(...spots.flat().map(p => Math.abs(p[1]))) + d / 2;
      row.forEach((g, i) => { const cw = cws[i], cx = lefts[i] + cw / 2, lw = Math.min(cw - 20, 240); if (shut(g)) labs.push(`<button class="lab more ${g.cls}" data-more="${g.key}" style="left:${cx - d / 2}px;top:${y + half - d / 2}px" aria-label="${esc(g.name)}, ${T().showAll(g.kids.length)}"><b>${g.kids.length}</b></button>`); else g.kids.forEach((p, k) => pos.set(p, [cx + spots[i][k][0] - d / 2, y + half + spots[i][k][1] - d / 2, g.tone ? g.tone.get(p) : g.cls])); if (labels) labs.push(`<div class="lab" data-g="${g.key}" style="left:${cx - lw / 2}px;width:${lw}px;top:${y + half * 2 + 14}px">${esc(g.name)}<small>${g.note ?? T().kids(g.kids.length)}${shut(g) ? '. ' + T().tapAll : ''}</small>${g.idea ? `<small class="of ${g.cls}">${g === shown[0] ? T().idea + ' ' : ''}${g.idea}</small>` : ''}</div>`); });
      el.insertAdjacentHTML('beforeend', labs.join('')); y += half * 2 + 14 + Math.max(16, ...[...el.querySelectorAll('.lab:not(.more)')].slice(-row.length).map(e => e.offsetHeight)) + (small ? 26 : 30);
    });
    Scenes.light(el); el.style.height = Math.max(y, 200) + 'px'; el.style.setProperty('--d', d + 'px');
    S.pupils.forEach((p, i) => {
      let b = el.querySelector(`[data-kid="${i}"]`); const at = pos.get(p);
      if (!at) { b && b.remove(); return; }
      if (!b) { b = document.createElement('button'); b.dataset.kid = i; b.innerHTML = '<span></span>'; if (!open) b.tabIndex = -1; b.className = 'kid ' + at[2]; el.append(b); b.style.transform = `translate(${at[0].toFixed(1)}px,${-d * 1.4}px) scale(.7)`; b.offsetWidth; }
      b.dataset.g = groups.find(g => g.kids.includes(p)).key; b.className = 'kid ' + at[2] + (p === just ? ' just' : ''); const nm = String(nameOf(p) || p.roll); b.firstChild.textContent = nm; b.classList.toggle('long', Math.max(...nm.split(/\s+/).map(v => v.length)) > 7 || nm.length > 14); b.setAttribute('aria-label', `${who(p)}, ${groups.find(g => g.kids.includes(p)).name}`); b.style.transitionDelay = still ? '0s' : (i % 7) * 0.035 + 's'; b.style.transform = `translate(${at[0].toFixed(1)}px,${at[1].toFixed(1)}px)`;
    });
  }
  let told = false, justT = null, just = null; // the child whose photo was saved a moment ago
  const bySize = (a, b) => b.kids.length - a.kids.length, tail = { correct: 1, clear: 1, none: 2, few: 3 };
  function byRule(t, set = 'a') {
    const m = new Map(); S.pupils.forEach(p => { const v = verdict(p, set, t); if (v === 'blank') return; const k = v.split('+')[0]; (m.get(k) || m.set(k, []).get(k)).push(p); });
    return [...m].map(([k, kids]) => ({ key: k, cls: rootClass(k), name: ruleName(k), idea: B.isRule(k) ? ROOTS[rootClass(k)][S.lang][0] : '', note: k === 'none' ? `${T().kids(kids.length)}. ${T().noneP}` : undefined, kids })).sort((a, b) => (tail[a.key] || 0) - (tail[b.key] || 0) || bySize(a, b)).reduce((l, g, _, all) => (l.includes(g) ? l : [...l, ...all.filter(o => o === g || (g.idea && o.idea === g.idea))]), []); // groups with the same idea stand together
  }
  /* The idea that explains most of a child's wrong rules, over all topics. Without one, "not sure" in any topic comes before "no wrong idea found". */
  function ideaOf(p) {
    const n = {}; topicsOf.forEach(t => B.rootsOf(verdict(p, 'a', t)).forEach(r => { n[r] = (n[r] || 0) + 1; }));
    const [root, count] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [null, 0]; const vs = topicsOf.map(t => verdict(p, 'a', t)); return { root, count, key: root || (vs.includes('none') ? 'none' : vs.includes('correct') ? 'clear' : vs.includes('few') ? 'few' : null) };
  }
  function byIdea() {
    const m = {}; S.pupils.forEach(p => { const { key } = ideaOf(p); if (key) (m[key] ||= []).push(p); });
    return Object.entries(m).map(([k, kids]) => ({ key: k, cls: k === 'clear' ? 'correct' : k, name: ROOTS[k] ? ROOTS[k][S.lang][0] : T()[k], note: k === 'none' ? `${T().kids(kids.length)}. ${T().noneP}` : undefined, kids })).sort((a, b) => (tail[a.key] || 0) - (tail[b.key] || 0) || bySize(a, b));
  }

  /* ---------- home ---------- */
  let openIdea = 'whole';
  draw.home = () => {
    const w = T();
    main.innerHTML = `<section class="hero" id="hero"><canvas id="stage" aria-hidden="true"></canvas><div class="copy"><h1>${w.h1}</h1><p>${w.lead}</p><div class="row"><a class="btn" href="#class">${w.open}</a><a class="btn quiet" href="#scan">${w.tryPhoto}</a></div></div>
      <div class="think"><div><b id="tName"></b><span id="tSay"></span></div><div class="dots" id="dots"></div></div></section>
    <section class="steps" aria-label="${w.howT}">${steps()}</section>
    <section class="need"><p>${w.need[0]} <a href="${SOURCES.find(s => /^ASER/.test(s[0]))[1]}">ASER 2024</a></p><div class="three" aria-hidden="true"><span class="eq"><span>52</span><span>−</span><span>38</span></span><i class="column">26</i><i class="step">24</i><i>14</i></div><p>${w.need[1]} <a href="${SOURCES.find(s => /90/.test(s[0]))[1]}">${S.lang === 'hi' ? 'अध्ययन' : 'the study'}</a></p><p>${w.need[2]}</p></section>
    <section class="band" style="padding-bottom:0"><div class="head"><h2>${w.ideasT}</h2><p>${w.ideasP}</p></div><div class="ideas">${Object.keys(ROOTS).map(k => `<article class="idea field ${k} ${k === openIdea ? 'on' : ''}" data-idea="${k}"><button class="fold" aria-expanded="${k === openIdea}" aria-label="${ROOTS[k][S.lang][0]}"></button><span class="side" aria-hidden="true">${ROOTS[k][S.lang][0]}</span><div class="in"><div><h3>${ROOTS[k][S.lang][0]}</h3><p>${ROOTS[k][S.lang][1]}</p></div><div class="exs" style="--z:clamp(32px,3.4vw,52px)">${ROOT_EX[k].map(([t, q, x]) => sum(t, q, x, false)).join('')}</div></div></article>`).join('')}</div></section>
    <section class="split"><div class="txt"><h2>${w.readT}</h2><p>${w.readP}</p><a class="btn" href="#scan">${w.tryPhoto}</a></div><div class="pic"><div class="shot" id="demoShot"><img src="${SAMPLE}" alt="${w.sampleNote}" width="1200" height="1600"></div></div></section>
    <section class="band" style="padding-bottom:0"><div class="head"><h2>${w.mapT}</h2><p>${w.mapP}</p></div><div class="map" id="homeMap"></div><div class="row" style="margin-top:28px;justify-content:space-between"><a class="btn" href="#class">${w.openMap}</a>${S.sample ? `<span class="mute">${w.made}</span>` : ''}</div></section>
    <section class="split" style="margin-top:clamp(80px,11vw,170px)"><div class="pic"><img class="paper" id="homeFriend" alt="${w.friendS}"></div><div class="txt"><h2>${w.golT}</h2><p>${w.golP}</p><button id="toFriend">${w.openGolu}</button></div></section>
    <section class="full field step"><strong>${w.relN}</strong><div><p>${w.relP}</p><a class="btn" href="#again">${w.openAgain}</a></div></section>
    <section class="ask3"><div><h2>${w.pracT}</h2><p>${w.pracP}</p><a class="btn" href="#practice">${w.openPrac}</a></div><div class="q">${line('mul', { a: 26, b: 3 }, '98')}${line('mul', { a: 47, b: 2 }, '104')}${line('mul', { a: 34, b: 6 }, '?')}</div></section>`;
    hero(); const showMap = () => $('homeMap') && mapOf($('homeMap'), byIdea()); showMap(); resize = showMap;
    main.querySelectorAll('.idea .fold').forEach(b => b.addEventListener('click', () => { openIdea = b.parentNode.dataset.idea; main.querySelectorAll('.idea').forEach(e => { const on = e.dataset.idea === openIdea; e.classList.toggle('on', on); e.firstChild.setAttribute('aria-expanded', on); }); }));
    $('toFriend').addEventListener('click', () => openFriend('frac', 'frac-adds-across'));
    friendImage('frac', 'frac-adds-across', 110).then(u => { if ($('homeFriend')) $('homeFriend').src = u; });
    const im = main.querySelector('#demoShot img'); im.decode().then(() => { const r = readImage(im); if (r && $('demoShot')) $('demoShot').insertAdjacentHTML('beforeend', overlay(r)); const o = $('demoShot'); if (r && o) new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); o.insertAdjacentHTML('beforeend', '<div class="beam"></div>'); } }, { threshold: 0.4 }).observe(o); }).catch(() => {});
  };

  /* ---------- the 3D numbers ---------- */
  const FLAT = [{ a: 52, b: 38 }, { n: 1, d: 2, m: 1, e: 3 }, { a: 56, b: 2 }, { x: '0.36', y: '0.5' }, { a: 40, b: 15 }, { n: 1, d: 2, m: 3, e: 4 }]; // the same six, for browsers without 3D
  let stage, scene = 0, thought = false, shown = false, playing = !still, timer;
  const thoughtOf = i => { const id = STAGE_IDS[i]; return { id, root: B.rootOf[id], say: THOUGHTS[id][S.lang], name: R(id)[0] }; };
  function step() { // the wrong sum, the thought acted out, the wrong sum again, then the next one
    clearTimeout(timer); if (!playing || !$('stage')) return;
    timer = setTimeout(() => { if (document.hidden) return step(); if (thought) { setThought(false); shown = true; } else if (shown) setScene((scene + 1) % STAGE_IDS.length); else setThought(true); step(); }, thought ? 3200 : 2600);
  }
  const setThought = v => { thought = v; stage && stage.think(v); };
  function setScene(i) { scene = i; thought = shown = false; const s = thoughtOf(i), h = $('hero'); if (!h) return; h.className = 'hero field ' + s.root; stage && stage.show(i); $('tName').textContent = s.name; $('tSay').textContent = s.say; head(); $('dots').querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === i)); if (!stage) { const t = B.topicOf[s.id]; $('flat')?.remove(); $('stage').insertAdjacentHTML('afterend', `<div id="flat">${sum(t, FLAT[i], B.answer(t, s.id, FLAT[i]), false)}</div>`); $('stage').hidden = true; } }
  function hero() {
    if (!window.bootStage) return; if (!window.STAGE_IDS) bootStage(); const w = T(); // the 3D code only runs once this page is opened
    $('dots').innerHTML = STAGE_IDS.map((id, i) => `<button data-s="${i}" aria-label="${esc(R(id)[0])}"><i></i></button>`).join('') + (still ? '' : `<button class="pl" id="pl">${playing ? w.pause : w.play}</button>`);
    $('dots').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'pl') { playing = !playing; b.textContent = playing ? w.pause : w.play; } else setScene(+b.dataset.s); step(); };
    stage = createStage($('stage'), GLYPHS, { still }); setScene(scene); step();
  }
  window.startStage = () => { if ($('hero')) hero(); };
  const head = () => { const h = $('hero') || sel('.table3'); $('top').className = !h ? '' : h.classList.contains('step') ? 'onlight' : 'ondark'; };

  /* ---------- printing ---------- */
  const fonts = Promise.all([['600 20px "Anek Latin"', '5'], ['700 20px "Anek Latin"', '5'], ['400 20px "Anek Latin"', '5'], ['600 20px "Anek Devanagari"', 'क'], ['400 20px "Anek Devanagari"', 'क'], ['700 20px Kalam', '5'], ['400 20px Kalam', 'G']].map(([f, s]) => document.fonts.load(f, s))).catch(() => {});
  const goluPic = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml,' + encodeURIComponent(GOLU); });
  const gname = () => S.gname || (S.lang === 'hi' ? 'गोलू' : 'Golu');
  async function sheetCanvas(topic, form, dpi) { await fonts; const t = B.TOPICS[topic], w = T().sheet(T().topics[topic]); if (t.kind === 'choice') w.how = w.howC; return Sheet.drawSheet(document.createElement('canvas'), { topic, form, kind: t.kind, op: t.op, items: form === 'a' ? t.sheetA : t.sheetB, words: w, dpi }); }
  async function friendCanvas(topic, rule, dpi) { await fonts; return Friend.drawFriend(document.createElement('canvas'), { topic, rule, words: T().friend, about: { pic: GOLU_RULES[rule].pic, words: GOLU_RULES[rule][S.lang] }, golu: await goluPic, name: gname(), dpi }); }
  async function ideaCanvas(root, dpi) { await fonts; return Friend.drawIdea(document.createElement('canvas'), { root, words: T().friend, idea: IDEAS[root][S.lang], plan: IDEAS[root], examples: ROOT_EX[root], golu: await goluPic, name: gname(), dpi }); }
  const ideaKey = v => (/^idea:/.test(v) && Object.hasOwn(IDEAS, v.slice(5)) ? v.slice(5) : null); // S.friend is a wrong rule, or 'idea:' and an idea
  const friendImage = async (t, r, dpi) => (await friendCanvas(t, r, dpi)).toDataURL('image/png');
  function pdf(list) { // one A4 page for each picture
    const enc = s => new TextEncoder().encode(s), parts = [], at = []; let n = 0; const pages = [].concat(list), ref = i => 3 + i * 3, size = 3 + pages.length * 3;
    const put = b => { b = typeof b === 'string' ? enc(b) : b; parts.push(b); n += b.length; }, obj = (i, ...b) => { at[i] = n; put(i + ' 0 obj\n'); b.forEach(put); put('\nendobj\n'); }, draw1 = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Kids[${pages.map((_, i) => ref(i) + ' 0 R').join(' ')}]/Count ${pages.length}>>`);
    pages.forEach((canvas, i) => {
      const k = ref(i), jpg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]), c => c.charCodeAt(0));
      obj(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`);
      obj(k + 1, `<</Type/XObject/Subtype/Image/Width ${canvas.width}/Height ${canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream'); obj(k + 2, `<</Length ${draw1.length}>>\nstream\n${draw1}\nendstream`);
    });
    const x = n; put(`xref\n0 ${size}\n0000000000 65535 f \n` + at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${size}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' });
  }
  const hosted = window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : undefined;
  async function saveFile(filename, data, done = T().saved) {
    const no = () => (/json$/.test(filename) ? T().copyNo : /html$/.test(filename) ? T().pageNo : T().saveNo);
    try { if (hosted) { const d = await Promise.race([hosted, new Promise(r => setTimeout(r, 4000, null))]); if (!d) return say(no(), 6000); await d.save({ filename, data }); return say(done, 5000); }
      const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); say(done, 5000); } catch (e) { say(e?.code === 'declined' ? T().notSaved : no(), 6000); }
  }
  /* This page as one file, as it was before anything was drawn or saved in it. */
  const pageFile = () => new Blob([SHELL.replace('</head>', () => `<style data-s>${document.querySelector('style[data-s]').textContent}</style></head>`).replace('</body>', () => [...document.querySelectorAll('script[data-s]')].map(s => `<script data-s>${s.textContent}<\/script>`).join('\n') + '\n</body>')], { type: 'text/html' });
  let kindP = 'a', flatP = false, movedP = false, lastP = null;
  const TILE = { add: { a: 47, b: 38 }, sub: { a: 52, b: 28 }, mul: { a: 26, b: 3 }, cfrac: { n: 2, d: 5, m: 3, e: 4 }, frac: { n: 1, d: 2, m: 1, e: 3 }, dec: { x: '0.36', y: '0.5' } }; // one sum to stand for each topic
  draw.print = () => {
    const w = T(), fr = kindP === 'friend', idea = fr && ideaKey(S.friend); if (fr && !idea && B.topicOf[S.friend] !== S.topic) S.friend = B.TOPICS[S.topic].rules[0].id; const ruleOpts = B.TOPICS[S.topic].rules.map(r => `<option value="${r.id}">${esc(R(r.id)[0])}</option>`).join(''), ideaOpts = Object.keys(IDEAS).map(k => `<option value="idea:${k}">${ROOTS[k][S.lang][0]}</option>`).join('');
    const about = idea ? `${w.golPrint[0]}. ${ROOTS[idea][S.lang][0]}. ${ROOT_EX[idea].map(([t, q, x]) => (B.TOPICS[t].kind === 'choice' ? sayX(t, q, x) : `${flat(t, q)} = ${x}`)).join('. ')}` : fr ? `${w.golPrint[0]}. ${R(S.friend)[0]}. ${R(S.friend)[1]}` : `${w.topics[S.topic]}. ${kindP === 'b' ? w.secondS : w.first}. ${B.TOPICS[S.topic][kindP === 'b' ? 'sheetB' : 'sheetA'].map(q => flat(S.topic, q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or ')).join('; ')}`; // the sheet is a picture, so say what is on it
    main.innerHTML = `<section class="page"><div class="bench"><div class="stack"><h1>${fr ? w.golPrint[0] : w.printT}</h1><p>${idea ? w.ideaPrint : fr ? w.golPrint[1] : w.printP}</p>
      <div class="tiles" role="group" aria-label="${w.topic}">${topicsOf.map(t => `<button data-pt="${t}" aria-pressed="${t === S.topic && !idea}"><span aria-hidden="true">${line(t, TILE[t])}</span><b>${w.topics[t]}</b></button>`).join('')}</div>
      <div class="seg three3" role="group" aria-label="${w.whichS}">${[['a', w.first], ['b', w.secondS], ['friend', w.friendS]].map(([k, n]) => `<button data-kind="${k}" aria-pressed="${k === kindP}">${n}</button>`).join('')}</div>${kindP === 'b' ? `<p class="mute small">${w.second}</p>` : ''}
      ${fr ? `<div class="opts"><label>${w.forRule}<select id="pRule"><optgroup label="${w.thisR}">${ruleOpts}</optgroup><optgroup label="${w.acrossR}">${ideaOpts}</optgroup></select></label><label>${w.friendN}<input id="pName" maxlength="12" value="${esc(gname())}"></label></div>` : ''}
      <div class="row"><button id="pSave">${w.save}</button>${fr ? `<a href="#class">${w.golPrint[2]}</a>` : ''}</div>${fr ? '' : `<p class="mute">${w.printTip}</p>`}</div>
      <div class="press field ${idea || (fr ? B.rootOf[S.friend] : 'column')}" id="press"><div class="pile ${flatP ? 'up' : ''}" id="pile">${'<i></i>'.repeat(14)}<img id="pImg" alt="${esc(about)}" width="1240" height="1754"></div><button id="closer" aria-pressed="${flatP}">${flatP ? w.layDown : w.closer}</button></div></div></section>`;
    if (fr) $('pRule').value = S.friend; const pile = $('pile'), press = $('press'); Scenes.tilt(press, pile); const fit = () => pile.style.setProperty('--fit', Math.min((press.clientHeight - 56) / pile.offsetHeight, (press.clientWidth - 48) / pile.offsetWidth).toFixed(3)); fit(); resize = fit;
    const make = dpi => (kindP === 'friend' ? (ideaKey(S.friend) ? ideaCanvas(ideaKey(S.friend), dpi) : friendCanvas(S.topic, S.friend, dpi)) : sheetCanvas(S.topic, kindP, dpi)), show = move => make(150).then(c => { const im = $('pImg'), next = () => { im.src = c.toDataURL('image/png'); }; if (!im) return; if (move && lastP) { const src = c.toDataURL('image/png'); im.src = lastP; Scenes.deal(pile, im, () => { im.src = src; }); } else next(); lastP = c.toDataURL('image/png'); }); show(movedP); movedP = false;
    const redo = (f, focus) => { movedP = true; f(); save(); const y = scrollY; draw.print(); scrollTo(0, y); sel(focus)?.focus({ preventScroll: true }); };
    main.querySelectorAll('[data-pt]').forEach(b => b.addEventListener('click', () => redo(() => { S.topic = b.dataset.pt; if (ideaKey(S.friend)) S.friend = B.TOPICS[S.topic].rules[0].id; }, `[data-pt="${b.dataset.pt}"]`))); main.querySelectorAll('[data-kind]').forEach(b => b.addEventListener('click', () => redo(() => { kindP = b.dataset.kind; }, `[data-kind="${b.dataset.kind}"]`)));
    const turn = () => { flatP = !flatP; pile.classList.toggle('up', flatP); $('closer').textContent = flatP ? T().layDown : T().closer; $('closer').setAttribute('aria-pressed', flatP); }; $('closer').addEventListener('click', turn); $('pImg').addEventListener('click', turn);
    $('pRule')?.addEventListener('change', e => redo(() => { S.friend = e.target.value; }, '#pRule')); $('pName')?.addEventListener('input', e => { S.gname = e.target.value.trim(); save(); show(); });
    $('pSave').addEventListener('click', async () => { await saveFile(`sumlight-${kindP === 'friend' ? S.friend.replace(':', '-') : S.topic + '-' + kindP}.pdf`, pdf(await make(200)), T().printed); if ($('pile')) Scenes.deal($('pile'), $('pImg'), () => {}); });
  };
  function openFriend(topic, rule) { if (topic) S.topic = topic; S.friend = rule; kindP = 'friend'; save(); go('print'); }

  /* ---------- reading photos ---------- */
  let queue = [], total = 0, reading = null, busy = 0, fail = null, now = null; const waiting = () => queue.length + (reading ? 1 : 0); // busy: the number of the photo being read. fail: what went wrong, shown until the next try
  function pixels(im) { const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, k = Math.min(1, 1600 / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return c; } // 1600: the size the reader was tested at
  function readImage(im) { const c = pixels(im), r = Sheet.read(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r) { const qs = B.TOPICS[r.topic][r.form === 'a' ? 'sheetA' : 'sheetB']; B.oneDigitOff(r.topic, r.items.map((it, i) => ({ q: qs[i], x: it.x }))).forEach((x, i) => { if (x) Object.assign(r.items[i], { sure: false, alt: x }); }); } return r && { ...r, w: c.width, h: c.height, canvas: c }; }
  function overlay(r) { // what was read, written next to where it was found
    const quads = r.items.map((it, i) => { const bs = Sheet.boxes(r.kind, i), a = bs[0], z = bs[bs.length - 1], p = [[a[0] - 1, a[1] - 1], [z[0] + z[2] + 1, a[1] - 1], [z[0] + z[2] + 1, z[1] + z[3] + 1], [a[0] - 1, z[1] + z[3] + 1]].map(([x, y]) => r.map(x, y)); const q = B.TOPICS[r.topic][r.form === 'a' ? 'sheetA' : 'sheetB'][i], ok = it.x !== null && B.isRight(r.topic, q, it.x), k = r.w / 1200;
      const lab = it.x === null ? '?' : r.kind === 'choice' ? (it.x === '=' ? '=' : it.x === 'a' ? '←' : '→')  : it.x + (it.sure ? '' : '?'), wd = (lab.length * 18 + 26) * k; const dbt = it.sure ? (ok ? ' class="okay"' : '') : ' class="unsure"'; return `<polygon points="${p.map(v => v.map(n => n.toFixed(1)).join()).join(' ')}" fill="none" stroke="${it.sure ? '#0d0e13' : '#ffb61a'}" stroke-width="${(it.sure ? 3 : 6) * k}" stroke-linejoin="round"/><g${dbt} transform="translate(${p[1][0] - wd} ${p[1][1] - 47 * k})"><rect width="${wd}" height="${44 * k}" rx="${22 * k}"/><text x="${wd / 2}" y="${33 * k}" text-anchor="middle" style="font-size:${31 * k}px">${esc(lab)}</text></g>`; }).join('');
    return `<svg class="tags" viewBox="0 0 ${r.w} ${r.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${quads}<polygon points="${r.corners.map(p => p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="${3 * r.w / 1200}" stroke-dasharray="14 12"/></svg>`;
  }
  /* The sample sheet with what was read hovering over each box. */
  const floatAnswers = () => { $('leaf').insertAdjacentHTML('beforeend', FLOAT.map(a => `<span class="bx ${a.sure ? '' : 'un'}" style="left:${a.l}%;top:${a.t}%;width:${a.w}%;height:${a.h}%;--t:${(0.35 + a.t / 100 * 2.6).toFixed(2)}s"><b>${esc(a.x)}${a.sure ? '' : '?'}</b></span>`).join('')); };
  draw.scan = () => {
    const w = T();
    if (!reading) {
      const pick = (label, c = '') => `<label class="btn ${c}">${label}<input type="file" id="file" accept="image/*" multiple></label>`;
      const tryS = `<div class="trialS"><button id="sampleB" class="quiet" ${busy ? 'disabled' : ''}>${w.sampleP}</button><p class="small">${w.sampleNote}</p></div>`;
      main.innerHTML = `<section class="dark table3" id="drop"><div class="ask1"><h1>${w.scanT}</h1>${busy ? `<p class="big1" role="status">${total > 1 ? w.readingN(busy, total) : w.reading}</p>` : fail ? `<div role="alert" id="fail"><h2>${fail.t}</h2><p>${fail.p}</p></div><div class="row">${pick(w.another)}${queue.length ? `<button class="quiet" id="carry">${w.carry}, ${w.waits(queue.length)}</button>` : lastForm ? `<button class="quiet" id="seeC">${w.seeC}</button>` : ''}</div>` : queue.length ? `<h2>${w.waits(queue.length)}</h2><div class="row"><button id="carry">${w.carry}</button><button class="text" id="forget">${w.forget}</button></div>` : `<p class="big1">${w.scanP}</p><div class="row">${pick(w.choose)}<button class="text" id="typeIn">${w.typeIn}</button></div><p class="mute dropword">${w.dropL}</p>`}${tryS}</div>
        <div class="view3" id="view3"><div class="leaf ${busy ? 'live' : ''}" ${busy ? 'id="mini"' : 'id="leaf"'}>${busy ? '' : `<img src="${SAMPLE}" alt="" width="1200" height="1600">`}<div class="beam"></div></div></div></section>`;
      head(); Scenes.tilt($('drop'), sel('.leaf'), 5); if (!busy) floatAnswers();
      const take = async fs => { if (view !== 'scan') return; queue = [...fs, ...queue]; total = queue.length; next(); }, d = $('drop');
      $('file')?.addEventListener('change', e => e.target.files.length && take(e.target.files)); $('typeIn')?.addEventListener('click', () => { S.group = 'type'; save(); go('class'); }); $('carry')?.addEventListener('click', () => next()); $('seeC')?.addEventListener('click', () => { fail = null; finish(); }); $('forget')?.addEventListener('click', () => { queue = []; lastForm = null; draw.scan(); $('file')?.focus({ preventScroll: true }); });
      $('sampleB').addEventListener('click', async () => take([await (async () => { const i = new Image(); i.src = SAMPLE; await i.decode(); return i; })()]));
      d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); }); d.addEventListener('dragleave', () => d.classList.remove('over')); d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); if (!busy && e.dataTransfer.files.length) take(e.dataTransfer.files); });
      return;
    }
    const r = reading, t = B.TOPICS[r.topic], qs = r.form === 'a' ? t.sheetA : t.sheetB, doubt = r.items.filter(i => !i.sure).length, list = S.sample && !r.demo ? [] : S.pupils, known = list.find(p => p.roll === r.roll), freeRoll = known || !r.roll ? Math.max(0, ...list.map(p => p.roll)) + 1 : r.roll, v = B.verdict(r.topic, r.items.map((it, i) => ({ q: qs[i], x: it.x }))), saveT = doubt ? w.saveN(doubt) : w.saveB, dim = !r.demo && (r.roll === null || !r.rollSure) && list.length > 0 && r.who === undefined;
    const num = t.kind === 'column' ? 'numeric' : 'text', eq = t.kind === 'choice' ? '' : '<span class="is" aria-hidden="true">=</span>', input = i => `<input placeholder=" " data-fix="${i}" id="fix${i}" aria-label="${esc(flat(r.topic, qs[i]).replace(' / ', S.lang === 'hi' ? ' या ' : ' or '))}" value="${esc(r.items[i].sure ? r.items[i].x ?? '' : '')}" inputmode="${num}" autocomplete="off">`, clear = qs.map((q, i) => i).filter(i => r.items[i].sure);
    // the child's own writing, cut out of the photo, next to what we made of it
    const crop = (i, bs = Sheet.boxes(r.kind, i)) => { const a = bs[0], z = bs[bs.length - 1], p = [[a[0] - 3, a[1] - 3], [z[0] + z[2] + 3, a[1] - 3], [z[0] + z[2] + 3, z[1] + z[3] + 3], [a[0] - 3, z[1] + z[3] + 3]].map(([x, y]) => r.map(x, y)), xs = p.map(v => v[0]), ys = p.map(v => v[1]), x = Math.min(...xs), y = Math.min(...ys), W = Math.max(...xs) - x, H = Math.max(...ys) - y, c = document.createElement('canvas'), k = 360 / W; c.width = 360; c.height = Math.round(H * k); c.getContext('2d').drawImage(r.canvas, x, y, W, H, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.85); };
    main.innerHTML = `<section class="page"><div class="two read"><div class="shot big"><img src="${r.url}" alt="" width="${r.w}" height="${r.h}">${overlay(r)}</div><div>
      ${doubt ? `<div class="checks"><h1>${w.fix(doubt)}</h1>${r.items.map((it, i) => (it.sure ? '' : `<div class="doubt ${t.kind}" role="group" aria-label="${esc(flat(r.topic, qs[i]).replace(' / ', S.lang === 'hi' ? ' या ' : ' or '))}"><img src="${crop(i)}" alt=""><div><p class="q">${line(r.topic, qs[i])}${eq}</p>${it.x === null ? '' : `<div class="row">${[...new Set([it.x, it.alt ?? it.x])].map(x => `<button data-yes="${i}" data-x="${esc(x)}">${esc(sayX(r.topic, qs[i], x))}</button>`).join('')}</div>`}<label><span>${w.other}</span>${input(i)}</label></div></div>`)).join('')}</div>` : ''}
      <div class="verdict field ${rootClass(v)}">${doubt ? `<h2>${B.isRule(v) ? w.looksLike + ' ' : ''}${esc(ruleName(v))}</h2>` : `<h1>${esc(ruleName(v))}</h1>`}<p>${B.isRule(v) ? esc(R(v.split('+')[0])[1]) : v === 'none' ? w.noneP : ''}</p></div>
      <details class="clear" ${narrow.matches && !r.open ? '' : 'open'}><summary><b>${w.topics[r.topic]}${S.lang === 'hi' ? '।' : '.'} ${r.form === 'a' ? w.first : w.second}${S.lang === 'hi' ? '।' : '.'}</b> ${doubt ? w.clearN(clear.length) : r.byHand ? w.allChecked : r.items.every(it => it.x === null) ? w.allEmpty : w.allSure}</summary><div class="found ${t.kind}">${clear.map(i => `<label><span>${line(r.topic, qs[i])}</span>${eq}${input(i)}</label>`).join('')}</div></details>${t.kind === 'choice' ? `<p class="mute small">${w.enterC}</p>` : ''}
      ${r.demo && !S.sample ? `<p style="margin-top:28px">${w.onlySample}</p><div class="row" style="margin-top:14px"><button id="skipP">${w.readOwn}</button></div>` : `${dim ? `<div class="whose"><img src="${crop(0, Sheet.ROLL)}" alt=""><p><b>${w.whoseT}</b> ${w.whoseP}</p></div>` : ''}<div class="row" style="margin-top:28px"><label class="row">${w.saveTo}<select id="who">${dim ? `<option value="">${w.pickKid}</option>` : ''}${list.map((p, i) => `<option value="${i}">${p.name ? p.roll + '. ' + esc(p.name) : w.rollN(p.roll)}</option>`).join('')}<option value="new">${w.newChild(freeRoll)}</option></select></label><button id="keep" class="${doubt ? 'quiet' : ''}">${saveT}</button><button class="text" id="skipP">${w.skipP}</button>${total > 1 ? `<span class="mute">${w.nextP(total - queue.length, total)}</span>` : ''}</div>`}</div></div></section>`;
    head(); const settle = () => { r.byHand = true; const y = scrollY; draw.scan(); scrollTo(0, y); const n = r.items.findIndex(it => !it.sure); (n < 0 ? $('keep') || $('skipP') : $('fix' + n)).focus({ preventScroll: n >= 0 }); };
    main.querySelector('.clear').addEventListener('toggle', e => { r.open = e.target.open; });
    main.querySelectorAll('[data-yes]').forEach(b => b.addEventListener('click', () => { r.items[b.dataset.yes] = { x: b.dataset.x, sure: true }; settle(); }));
    if ($('who')) $('who').value = r.who ?? (dim ? '' : known ? list.indexOf(known) : 'new'); let warned = false; $('who')?.addEventListener('change', e => { r.who = e.target.value; warned = false; $('keep').textContent = saveT; }); $('skipP').addEventListener('click', () => { reading = null; draw.scan(); $('file')?.focus({ preventScroll: true }); next(); });
    main.querySelectorAll('[data-fix]').forEach(e => e.addEventListener('change', () => { const i = +e.dataset.fix; const x = B.parse(r.topic, e.value, qs[i]), empty = !e.value.trim(); r.items[i] = { x, sure: x !== null || empty }; if (x === null && !empty) { r.items[i].sure = false; settle(); const f = $('fix' + i); f.focus({ preventScroll: true }); return hint(f, w.cantRead + ' ' + w.ansAs[t.kind]); } if (pressing && pressing.isConnected && pressing.matches('#keep,#skipP')) { r.byHand = true; return; } if (e.closest('.doubt')) return settle(); const y = scrollY; draw.scan(); scrollTo(0, y); $('fix' + Math.min(9, i + 1))?.focus({ preventScroll: true }); }));
    let pressing = null; main.onpointerdown = e => { pressing = e.target.closest('button'); }; main.onkeydown = () => { pressing = null; }; // the press that ends an edit also counts
    $('keep')?.addEventListener('click', () => {
      const pick = $('who').value; if (!pick) { $('who').focus(); return hint($('who'), w.pickKid); } let p = list[+pick]; if (pick === 'new' && list.length > 198) return say(w.full);
      if (S.sample && S.touched && !r.demo && !warned) { warned = true; $('keep').textContent = w.dropSample; return; }
      if (p && !r.demo && !warned && p[r.form][r.topic].some(x => x !== null)) { warned = true; $('keep').textContent = w.swap(who(p)); return; }
      $('keep').disabled = true; if (S.sample && !r.demo) { S.sample = S.touched = false; S.when = {}; S.pupils = []; } // real sheets never join the made-up class
      if (pick === 'new') { p = child(freeRoll); S.pupils.push(p); } just = p; told = false; justT = r.topic; stamp(r.form, r.topic); p[r.form][r.topic] = r.items.map(i => (i.sure ? i.x : null)); setAsk(p, r.form, r.topic, Object.fromEntries(r.items.map((it, i) => [i, it]).filter(([, it]) => !it.sure && it.x !== null).map(([i, it]) => [i, it.x]))); S.topic = r.topic; S.group = 'rule'; save(); if (queue.length || r.form === 'b') say(T().savedTo(who(p))); lastForm = r.form; reading = null; if (queue.length) { draw.scan(); next(); } else finish(); });
  };
  let lastForm = null, run = 0;
  const finish = () => { const f = lastForm; lastForm = null; if (f) go(f === 'a' ? 'class' : 'again'); };
  async function next() { // reads the next photo, unless the teacher has gone somewhere else meanwhile
    const f = now = queue.shift(), me = ++run, gone = () => view !== 'scan' || me !== run; if (!f) return finish();
    busy = total - queue.length; fail = null; draw.scan(); await new Promise(r => setTimeout(r, 60)); if (gone()) return;
    const bad = (t, p) => { // stays in the box until the next try; if the page is about to change, a message follows the teacher there
      busy = 0; now = null; fail = { t: (total > 1 ? T().failed(total - queue.length, total) : '') + t, p }; draw.scan(); $('file').focus({ preventScroll: true });
    };
    try {
      let im = f; if (f instanceof Blob) { im = new Image(); im.src = URL.createObjectURL(f); await im.decode(); if (gone()) return; }
      im.alt = ''; $('mini')?.prepend(im); await new Promise(r => setTimeout(r, 60)); if (gone()) return; // let the photo appear before the reader starts
      const r = readImage(im); if (f instanceof Blob) URL.revokeObjectURL(im.src);
      if (!r) return bad(...T().notFound); r.demo = !(f instanceof Blob);
      r.url = r.canvas.toDataURL('image/jpeg', 0.85); busy = 0; now = null; reading = r; hush(); draw.scan(); scrollTo(0, 0); const h = sel('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); // so that it is read aloud
    } catch { if (!gone()) bad(...T().badFile); }
  }

  /* ---------- typing answers ---------- */
  const copy = () => JSON.stringify({ pupils: S.pupils, sample: S.sample, touched: S.touched, when: S.when || {}, group: S.group });
  const undoTo = (c, focus) => { const row = openRow; return () => { Object.assign(S, JSON.parse(c)); just = null; openRow = row; save(); again(focus); }; };
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); }, stamp = (set, t) => { if (!S.sample) ((S.when ||= {})[set] ||= {})[t] ||= today(); };
  const newClass = () => { const c = copy(); S.sample = S.touched = false; S.when = {}; just = null; S.pupils = Array.from({ length: 5 }, (_, i) => child(i + 1)); const back = undoTo(c, 'own'); openRow = 0; if (view === 'class') S.group = 'type'; save(); again('c0_-1'); say(T().fresh, 8000, back); };
  let clearing = false, openRow = -1; // on a phone the table shows one child's answers at a time
  const gappy = (p, set) => p[set][S.topic].some((x, i) => x === null && !asks(p, set)[i]) && p[set][S.topic].some(x => x !== null);
  const score = (p, set) => { const a = p[set][S.topic], qs = B.TOPICS[S.topic][set === 'a' ? 'sheetA' : 'sheetB']; return a.every(x => x === null) ? T().blank : T().rightOf(a.filter((x, i) => x !== null && B.isRight(S.topic, qs[i], x)).length); };
  function table(set) {
    const w = T(), t = B.TOPICS[S.topic], qs = set === 'a' ? t.sheetA : t.sheetB;
    return `<div class="after">${set === 'b' ? `<h2 style="font-size:clamp(28px,3vw,46px)">${w.enterT}</h2>` : ''}<p class="mute" style="margin:12px 0 20px">${w.ansAs[t.kind]} ${w.enterP}</p><div class="grid"><table id="tab"><thead><tr><th scope="col">${w.child}</th>${qs.map(q => `<th scope="col">${esc(flat(S.topic, q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or '))}</th>`).join('')}<th></th></tr></thead><tbody>${S.pupils.map((p, r) => `<tr class="${r === openRow ? 'open' : ''}"><td><input class="nm" data-r="${r}" data-c="-1" id="c${r}_-1" value="${esc(nameOf(p))}" maxlength="60" placeholder="${w.rollN(p.roll)}" aria-label="${w.child} ${p.roll}" autocomplete="off"><button class="tog" data-open="${r}" aria-expanded="${r === openRow}" aria-label="${esc((who(p)) + ', ' + score(p, set))}"><span>${score(p, set)}</span></button></td>${qs.map((q, c) => { const x = p[set][S.topic][c]; return `<td data-q="${esc(flat(S.topic, q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or '))}"><input data-r="${r}" data-c="${c}" id="c${r}_${c}" value="${esc(x ?? '')}" placeholder="${x === null && asks(p, set)[c] ? esc(asks(p, set)[c]) + '?' : ' '}" class="${x !== null && !B.isRight(S.topic, q, x) ? 'bad' : x === null && asks(p, set)[c] ? 'ask' : ''}" aria-label="${esc(who(p) + ' ' + flat(S.topic, q) + (x !== null && !B.isRight(S.topic, q, x) ? ', ' + w.wrongA : x === null && asks(p, set)[c] ? ', ' + w.checkA(asks(p, set)[c]) : ''))}" autocomplete="off" enterkeyhint="next" inputmode="${t.kind === 'column' ? 'numeric' : 'text'}"></td>`; }).join('')}<td><button class="text" id="rest${r}" data-rest="${r}" ${gappy(p, set) ? '' : 'hidden'} aria-label="${esc(w.restRight + ', ' + who(p))}">${w.restRight}</button><button class="text" data-del="${r}" aria-label="${esc(w.remove + ', ' + who(p))}">${w.remove}</button></td></tr>`).join('')}</tbody></table></div>
      <div class="row" style="margin-top:16px">${clearing ? `<span>${w.sure}</span><button id="yes">${w.yes}</button><button class="quiet" id="no">${w.no}</button>` : `<button class="quiet" id="addK">${w.addChild}</button>${S.sample ? '' : `<button class="text" id="own">${w.clearC}</button><button class="text" id="samp">${w.sample}</button>`}`}</div>${clearing ? '' : `<div class="copies"><p class="mute">${w.copyP}</p><div class="row">${S.sample ? '' : `<button class="quiet" id="copyS">${w.copyS}</button>`}<label class="btn quiet">${w.copyO}<input type="file" id="copyF" accept=".json,application/json"></label>${oldCopy() ? `<button class="text" id="oldS">${w.oldS}</button>` : ''}</div></div>`}</div>`;
  }
  const oldCopy = () => { try { return localStorage.getItem(KEY + '-backup'); } catch { return null; } };
  async function openCopy(f) { // a file made by "Save a copy"
    const back = undoTo(copy(), 'copyF'), now2 = S, was = lost; let next = null; try { const txt = await f.text(), d = JSON.parse(txt); if (d && Array.isArray(d.pupils) && d.sample !== true) { lost = 0; next = load(txt); } } catch { /* not one of ours */ }
    const bad = !next || lost === 2 || next.sample; lost = was; if (bad) return say(T().copyBad, 7000); S = { ...next, lang: now2.lang, group: now2.group, topic: now2.topic, touched: false }; just = null; openRow = -1; save(); again('copyF'); say(T().copyDone(S.pupils.length), 12000, back);
  }
  let clearTo = 'own';
  function wireTable(set, redraw) {
    const t = B.TOPICS[S.topic], qs = set === 'a' ? t.sheetA : t.sheetB, el = $('tab');
    const put = (r, c, v) => { if (r > 198) return say(T().full); while (S.pupils.length <= r) S.pupils.push(child(Math.max(0, ...S.pupils.map(p => p.roll)) + 1)); if (c < 0) S.pupils[r].name = v.trim().slice(0, 60); else if (c < 10) { S.pupils[r][set][S.topic][c] = v.trim() ? B.parse(S.topic, v, qs[c]) : null; delete asks(S.pupils[r], set)[c]; } };
    el.addEventListener('input', e => { const { r, c } = e.target.dataset; if (r === undefined) return; unhint(); hush(); const top = e.target.getBoundingClientRect().top; put(+r, +c, e.target.value); e.target.classList.remove('ask'); if (S.sample) S.touched = true; if (+c >= 0) { const x = S.pupils[r][set][S.topic][c]; const off = x !== null && !B.isRight(S.topic, qs[c], x), l = e.target.getAttribute('aria-label').replace(', ' + T().wrongA, ''); e.target.classList.toggle('bad', off); e.target.classList.toggle('unread', x === null && e.target.value.trim() !== ''); if (x !== null) stamp(set, S.topic); else if (S.when?.[set] && S.pupils.every(p => p[set][S.topic].every(v => v === null))) delete S.when[set][S.topic]; $('rest' + r).hidden = !gappy(S.pupils[r], set); e.target.setAttribute('aria-label', l + (off ? ', ' + T().wrongA : '')); } const tog = e.target.closest('tr').querySelector('.tog'); tog.firstChild.textContent = score(S.pupils[r], set); save(); redraw(); scrollBy({ top: e.target.getBoundingClientRect().top - top, behavior: 'instant' }); }); // the row you type in stays where it is
    el.addEventListener('paste', e => {
      let { r, c } = e.target.dataset; const txt = e.clipboardData.getData('text'); if (r === undefined || !/[\t\n]/.test(txt.trim())) return; e.preventDefault(); r = +r; c = +c;
      const back = undoTo(copy(), e.target.id), digits = s => s.replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)), lines = txt.replace(/\r/g, '').replace(/\n+$/, '').split('\n'), tabs = txt.includes('\t');
      const commas = !tabs && (c >= 0 || lines.some(l => { const v = l.split(',').slice(1); return v.length > 2 || v.some(x => /[\d०-९]/.test(x) && B.parse(S.topic, x) !== null); })), rows = lines.map(l => (tabs ? l.split('\t') : commas ? l.split(',') : [l])); // "Sharma, Aarav" is one name
      if (rows.length > 1 && (/^(names?|child(ren)?|students?|pupils?|roll( no\.?)?|(child|student|pupil)('s)? name|नाम|बच्चा|छात्र)$/i.test(rows[0][0].trim()) || rows[0].slice(c < 0 ? 1 : 0).some(v => /\d\s*([−–+×x-]|or|या)\s*\d/i.test(v)) || /^(1|q1)$/i.test(digits(rows[0][1] || '').trim()) && /^(2|q2)$/i.test(digits(rows[0][2] || '').trim()))) rows.shift();
      const isRoll = c < 0 && rows.length > 1 && rows.every(l => /^\s*[\d०-९]{1,4}\s*$/.test(l[0])) && rows.filter(l => /[a-z\u0900-\u0965]{2}/i.test(l[1] || '')).length > rows.length / 2, rolls = isRoll ? rows.map(l => +digits(l.shift())) : [];
      if (S.sample && rows.length > 1) { S.sample = S.touched = false; S.when = {}; S.pupils = [child(1)]; just = null; r = 0; } else if (S.sample) S.touched = true; // a real list never joins the made-up children
      const wrong = []; let got = 0; const fit = rows.slice(0, 199 - r); fit.forEach((l, i) => l.forEach((v, j) => { put(r + i, c + j, v); if (c + j < 0 || c + j > 9 || !v.trim() || !S.pupils[r + i]) return; if (S.pupils[r + i][set][S.topic][c + j] === null) wrong.push([`c${r + i}_${c + j}`, v.trim()]); else got++; }));
      rolls.forEach((n, i) => { const p = S.pupils[r + i]; if (p && n && !S.pupils.some(o => o !== p && o.roll === n && S.pupils.indexOf(o) < r + i)) { const o = S.pupils.find(o => o !== p && o.roll === n); if (o) o.roll = p.roll; p.roll = n; } });
      if (got) stamp(set, S.topic); openRow = r; save(); again(`c${r}_${c}`); wrong.forEach(([id, v]) => { const e = $(id); if (!e) return; e.value = v; e.classList.add('unread'); e.setAttribute('aria-label', e.getAttribute('aria-label') + ', ' + T().cantRead); }); say(T().pasted(fit.length) + (rows.length > fit.length ? ' ' + T().leftOut(rows.length - fit.length) : '') + (wrong.length ? ' ' + T().unreadN(wrong.length) : ''), wrong.length ? 14000 : 8000, back);
    });
    el.addEventListener('keydown', e => { // Enter follows one child's sheet, the arrows go up and down the class
      const { r, c } = e.target.dataset; if (r === undefined || !['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) return; const phone = matchMedia('(max-width:560px)').matches;
      let to = e.key === 'Enter' ? (+c < 9 ? [+r, +c + 1] : [+r + 1, 0]) : [+r + (e.key === 'ArrowUp' ? -1 : 1), +c]; if (phone && e.key !== 'Enter') to = [+r, +c + (e.key === 'ArrowUp' ? -1 : 1)];
      if (e.key === 'Enter' && to[0] >= S.pupils.length && !S.sample) { e.preventDefault(); return $('addK').click(); }
      if (phone && $(`c${to[0]}_0`) && openRow !== to[0]) openTo(to[0]); const n = $(`c${to[0]}_${to[1]}`); if (n) { e.preventDefault(); n.focus(); n.select(); } });
    const openTo = k => { openRow = k; [...el.tBodies[0].rows].forEach((row, i) => { row.classList.toggle('open', i === openRow); row.querySelector('.tog').setAttribute('aria-expanded', i === openRow); }); };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.open) return openTo(openRow === +b.dataset.open ? -1 : +b.dataset.open); const before = copy(); if (b.dataset.rest) { const back = undoTo(before, `c${b.dataset.rest}_9`); const row = S.pupils[b.dataset.rest][set][S.topic]; row.forEach((x, i) => { if (x === null && !asks(S.pupils[b.dataset.rest], set)[i]) row[i] = t.right(qs[i]); }); stamp(set, S.topic); save(); again(`c${b.dataset.rest}_9`); return say(T().filled(who(S.pupils[b.dataset.rest])), 8000, back); } if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = T().delQ; b.setAttribute('aria-label', T().delQ); return; } const gone = who(S.pupils[b.dataset.del]), back = undoTo(before, `c${b.dataset.del}_-1`); if (S.pupils.length > 1) S.pupils.splice(+b.dataset.del, 1); else S.pupils[0] = child(1); openRow = -1; save(); again('addK'); say(T().removed(gone), 8000, back); });
    el.addEventListener('change', e => { const { c } = e.target.dataset; if (+c >= 0 && e.target.value.trim() && B.parse(S.topic, e.target.value, qs[c]) === null) hint(e.target, T().cantRead + ' ' + T().ansAs[t.kind]); });
    $('copyS')?.addEventListener('click', () => saveFile(`sumlight-class-${today()}.json`, new Blob([JSON.stringify({ pupils: S.pupils, when: S.when, sample: false })], { type: 'application/json' }), T().copied)); $('copyF')?.addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) openCopy(f); }); $('oldS')?.addEventListener('click', () => saveFile('sumlight-old-class.json', new Blob([oldCopy()], { type: 'application/json' }), T().copied));
    const reset = to => { clearing = true; clearTo = to; again('yes'); };
    $('addK')?.addEventListener('click', () => { if (S.pupils.length > 198) return say(T().full); S.pupils.push(child(Math.max(0, ...S.pupils.map(p => p.roll)) + 1)); openRow = S.pupils.length - 1; save(); again(`c${S.pupils.length - 1}_-1`); });
    $('own')?.addEventListener('click', () => (S.sample ? newClass() : reset('own'))); $('samp')?.addEventListener('click', () => reset('sample')); $('no')?.addEventListener('click', () => { clearing = false; again('own'); });
    $('yes')?.addEventListener('click', () => { clearing = false; if (clearTo === 'own') return newClass(); const back = undoTo(copy(), 'samp'); Object.assign(S, { sample: true, touched: false, when: {}, pupils: sampleClass() }); openRow = -1; save(); again('own'); say(T().sampleBack, 8000, back); });
  }
  const showTab = () => { const s = sel('.tabs'), a = s?.querySelector('[aria-pressed=true]'); if (a) s.scrollLeft = a.offsetLeft - (s.clientWidth - a.offsetWidth) / 2; };
  const again = focus => { unhint(); const y = scrollY; draw[view](); showTab(); scrollTo(0, y); if (focus) $(focus)?.focus({ preventScroll: true }); };

  /* ---------- the class ---------- */
  const names = g => esc(g.kids.map(p => who(p)).join(', ')), opened = new Set();
  /* What to ask, what to do tomorrow and why, for one wrong rule. */
  const plan = (id, main) => {
    const w = T(), t = B.topicOf[id], c = B.checkQuestion(t, id), ch = B.TOPICS[t].kind === 'choice', qt = ch ? `${w.which}, ${flat(t, c.q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or ')}` : flat(t, c.q);
    return `<p class="ask">${(ch ? w.askC : w.ask)(esc(qt), esc(sayX(t, c.q, c.x)))}</p><p class="mute">${w.askN}</p><dl><div><dt>${w.doT}</dt><dd>${esc(R(id)[3])}</dd></div><div><dt>${w.why}</dt><dd>${esc(R(id)[2])}</dd></div></dl><button data-friend="${id}" class="${main ? '' : 'quiet'}">${w.openGolu}</button>`;
  };
  /* Every lesson after the first folds into a strip of its colour. */
  const fold = (g, i, html) => (i ? `<details class="fold1" data-fold="${g.key}" ${opened.has(g.key) ? 'open' : ''}><summary class="field ${g.cls}"><span>${esc(g.name)}<small>${T().kids(g.kids.length)}</small></span><span class="far">${names(g)}</span></summary>${html}</details>` : html);
  const lessonHTML = (g, i, many) => {
    const id = g.key, t = B.topicOf[id], q = B.questionsFor(t, id)[0];
    return fold(g, i, `<article class="lesson"><div class="field ${g.cls}">${sum(t, q, B.answer(t, id, q))}<p><span>${T().idea}</span> ${g.idea}</p></div><div class="body"><h2>${esc(R(id)[0])}</h2><p class="who">${!i && many ? T().biggest + ': ' : ''}${names(g)}</p>${plan(id, !i)}</div></article>`);
  };
  /* A lesson for an idea, across topics, then the mistakes it shows up in here. */
  const ideaHTML = (g, i) => {
    const n = {}; g.kids.forEach(p => topicsOf.forEach(t => { const v = verdict(p, 'a', t); if (B.isRule(v)) v.split('+').filter(id => B.rootOf[id] === g.key).forEach(id => { n[id] = (n[id] || 0) + 1; }); })); const w = T(), I = IDEAS[g.key][S.lang], list = Object.keys(n).sort((a, b) => n[b] - n[a]), untried = [...new Set(ROOT_EX[g.key].map(e => e[0]))].filter(t => g.kids.every(p => ['blank', 'few'].includes(verdict(p, 'a', t)))), [name, what] = ROOTS[g.key][S.lang];
    return fold(g, i, `<article class="lesson"><div class="field ${g.cls}"><div class="exs">${ROOT_EX[g.key].map(([t, q, x]) => sum(t, q, x, false)).join('')}</div></div><div class="body"><h2>${name}</h2><p>${what}</p><p class="who" style="margin-top:14px">${names(g)}</p><p class="ask">${w.askFirst} ${I.ask}</p><p class="mute">${I.hear}</p>${untried.length ? `<p class="untried" style="margin-top:10px">${w.untried(untried.map(t => w.topics[t]))}</p>` : ''}<dl><div><dt>${w.doT}</dt><dd>${I.do}</dd></div><div><dt>${w.why}</dt><dd>${I.why}</dd></div></dl><button data-friend="idea:${g.key}" class="${i ? 'quiet' : ''}">${w.openIdea}</button>${list.length ? `<div class="behind"><h3>${w.behind}</h3><ul>${list.map(id => `<li><button class="text" data-friend="${id}">${esc(R(id)[0])}</button> <span class="mute">${w.topics[B.topicOf[id]]}, ${w.kids(n[id])}</span></li>`).join('')}</ul></div>` : ''}</div></article>`);
  };
  const waitLine = () => (waiting() ? `<div class="saved"><p>${T().waits(waiting())}</p><a class="btn" href="#scan">${T().carry}</a></div>` : '');
  const justLine = () => { if (!just || S.group !== 'rule' || S.topic !== justT || !S.pupils.includes(just)) return ''; const w = T(), v = verdict(just, 'a', S.topic); const left = Object.keys(asks(just, 'a')).length; return `<div class="saved" id="just"><p>${esc(w.just(who(just), B.isRule(v) && S.pupils.filter(p => verdict(p, 'a', S.topic) !== 'blank').length > 1 ? ruleName(v) : '', S.pupils.filter(p => p !== just && verdict(p, 'a', S.topic) === v).length))}${left ? ' ' + w.toCheck(left) : ''}</p><a class="btn quiet" href="#scan">${w.more}</a></div>`; };
  draw.class = () => {
    const w = T(), typing = S.group === 'type';
    main.innerHTML = `<section class="page"><div class="head"><h1 id="cT"></h1><p id="cP"></p></div><div class="bar2"><div class="seg" role="group" aria-label="${w.groupBy}"><button data-g="rule" aria-pressed="${S.group === 'rule'}">${w.byRule}</button><button data-g="idea" aria-pressed="${S.group === 'idea'}">${w.byIdea}</button><button data-g="type" aria-pressed="${typing}">${w.answers}</button></div><span class="row tools">${S.sample ? `<span class="mute">${w.made}</span><button class="text" id="own">${w.own}</button>` : ''}</span></div><div id="tt"></div>${waitLine()}${justLine()}${typing ? table('a') : '<div class="map" id="map" style="margin-top:10px"></div><div id="lessons"></div>'}</section>`;
    const redraw = () => {
      const w = T(), idea = S.group === 'idea', gs = idea ? byIdea() : byRule(S.topic), wrong = gs.filter(g => !tail[g.key]), n = gs.reduce((s, g) => s + g.kids.length, 0);
const top = wrong[0], tally = idea ? w.ideaT(S.pupils.filter(p => ideaOf(p).count > 1).length, n) : w.classT(wrong.reduce((s, g) => s + g.kids.length, 0), n, wrong.length), stop = S.lang === 'hi' ? '।' : '.', unsure = gs.find(g => g.key === 'none'), few = gs.length && gs.every(g => g.key === 'few');
      const lead = !n ? (idea ? w.blank : w.noData) : top ? w.startW(top.kids.length, who(top.kids[0])) : unsure ? w.unsureT(unsure.kids.length, who(unsure.kids[0])) : few ? w.fewT : tally;
      if (typing) { $('cT').textContent = w.enterT; $('cP').innerHTML = `<b>${esc(lead)}${stop}</b> ${top ? esc(top.name) + stop : n ? '' : w.typeP}`; return; }
      $('cT').textContent = lead; $('cP').innerHTML = !n ? `${w.noDataP}<br><a class="btn" href="#scan" style="margin-top:14px">${w.scanT}</a> <button class="text" id="toType">${w.enterT}</button>` : top ? `<b>${esc(top.name)}${stop}</b> ${n === 1 ? w.oneSoFar : tally + stop + ' ' + w.tapKid}` : unsure ? w.unsureP : few ? w.fewP : '';
      if ($('toType')) $('toType').onclick = () => { S.group = 'type'; save(); again(); sel('[data-g=type]').focus({ preventScroll: true }); };
      $('map').hidden = !n; if (n) mapOf($('map'), gs);
      $('lessons').innerHTML = wrong.map((g, i) => (idea ? ideaHTML(g, i) : lessonHTML(g, i, wrong.length > 1))).join('') + (!idea && wrong.length > 1 ? `<div class="allG"><button class="quiet" id="allG">${w.allGolu(wrong.length)}</button></div>` : '');
      $('allG')?.addEventListener('click', async e => { const b = e.target; const t = S.topic, pages = []; b.disabled = true; for (const g of wrong) pages.push(await friendCanvas(t, g.key, 170)); await saveFile(`sumlight-golu-${t}.pdf`, pdf(pages), w.printedAll(wrong.map(g => [g.name, g.kids.length]))); b.disabled = false; });
      main.querySelectorAll('[data-fold]').forEach(d => d.addEventListener('toggle', () => opened[d.open ? 'add' : 'delete'](d.dataset.fold)));
    };
    $('tt').innerHTML = S.group === 'idea' ? '' : topicTabs(); redraw(); if (typing) wireTable('a', redraw); else $('own')?.addEventListener('click', newClass);
    resize = () => $('map') && redraw(); if (just && justT === S.topic && !told) { told = true; tell(sel('#just p')?.textContent || ''); }
    main.querySelectorAll('.seg [data-g]').forEach(b => b.addEventListener('click', () => { S.group = b.dataset.g; save(); if ($('map') && S.group !== 'type') keepMap(`[data-g="${S.group}"]`); else { again(); sel(`[data-g="${S.group}"]`).focus({ preventScroll: true }); } }));
  };
  /* Redraw around the map so that the children glide to their new places. */
  function keepMap(focus) { unhint(); const old = $('map'), kids = [...old.querySelectorAll('.kid')].map(k => [k.dataset.kid, k.style.transform, k.className]), y = scrollY; draw[view](); showTab(); const m = $('map'); m.querySelectorAll('.kid').forEach(k => { const o = kids.find(v => v[0] === k.dataset.kid), to = k.style.transform, cls = k.className; if (!o || still) return; k.style.transition = 'none'; k.style.transform = o[1]; k.className = o[2]; k.offsetWidth; k.style.transition = ''; k.style.transform = to; k.className = cls; }); scrollTo(0, y); if (focus) main.querySelector(focus)?.focus({ preventScroll: true }); }

  /* ---------- four weeks later ---------- */
  const day = d => new Date(d + 'T12:00').toLocaleDateString(S.lang === 'hi' ? 'hi-IN-u-nu-latn' : 'en-IN', { day: 'numeric', month: 'long' });
  const whenLine = () => { const a = S.when?.a?.[S.topic]; if (!a || !Number.isFinite(Date.parse(a))) return ''; const due = new Date(Date.parse(a) + 28 * 864e5).toISOString().slice(0, 10); return T().dates(day(a), day(due)); };
  draw.again = () => {
    const w = T(), ST = ['still', 'changed', 'gone', 'notsure', 'wait'];
    main.innerHTML = `<section class="page"><div class="head"><h1>${w.againT}</h1><p>${w.againP}</p></div><div class="bar2">${topicTabs()}</div>${waitLine()}<div class="row dates"><p class="mute">${S.sample ? w.made : whenLine()}</p><button id="print2">${w.print2}</button><a class="btn quiet" href="#scan">${w.read2}</a></div><div id="flowBox"><div class="flow" id="flow"></div><div class="weeksbar"><span aria-hidden="true">${w.first}</span><input type="range" id="weeks" min="0" max="100" value="100" aria-label="${w.slideL}"><span aria-hidden="true">${w.later}</span><button class="text" id="replay">${w.replay}</button></div></div><p id="noA" style="margin-top:20px" hidden></p>${table('b')}</section>`;
    let flow = null; const redraw = play => {
      const m = {}, tone = new Map(), was = new Map(); S.pupils.forEach(p => { const v = verdict(p, 'a', S.topic); if (!B.isRule(v)) return; const c = B.change(S.topic, v, items(p, 'b', S.topic)); (m[c.status] ||= []).push(p); was.set(p, v.split('+')[0]); tone.set(p, B.isRule(c.now) ? rootClass(c.now) : c.status === 'gone' ? 'gone' : 'none'); });
      const from = byRule(S.topic).filter(g => B.isRule(g.key)).map(g => ({ html: `<b>${esc(g.name)}</b><small>${w.kids(g.kids.length)}</small>`, kids: g.kids })), seq = from.flatMap(g => g.kids), notes = { gone: w.goneP, still: w.stillP, changed: w.changedP, notsure: w.noneP, wait: w.waitP };
      const to = ST.filter(k => m[k]).map(k => ({ html: `<b>${w[k]}</b><small>${notes[k]}</small>`, half: k === 'wait', kids: m[k].sort((a, b) => seq.indexOf(a) - seq.indexOf(b)), k }));
      $('flowBox').hidden = !to.length; $('noA').hidden = !!to.length; $('noA').innerHTML = S.pupils.some(p => !['blank', 'few'].includes(verdict(p, 'a', S.topic))) ? w.noAgain : `<a href="#class">${S.pupils.some(p => verdict(p, 'a', S.topic) === 'few') ? w.fewFirst : w.noFirst}</a>`; if (!to.length) return;
      const status = p => to.find(g => g.kids.includes(p)).k, now = flow ? flow.t : 1, slide = $('weeks');
      flow = Scenes.river($('flow'), { from, to, start: play && !still ? 0 : now, onmove: t => { slide.value = Math.round(t * 100); slide.style.setProperty('--v', t * 100 + '%'); }, made: p => { const b = document.createElement('button'); b.className = 'kid'; b.dataset.kid = S.pupils.indexOf(p); b.innerHTML = '<span></span>'; b.firstChild.textContent = nameOf(p) || p.roll; b.classList.toggle('long', String(nameOf(p) || '').length > 7); b.setAttribute('aria-label', `${who(p)}. ${w.wasIs} ${ruleName(was.get(p))}. ${w[status(p)]}.`); return { el: b, a: B.rootOf[was.get(p)], b: tone.get(p) }; } });
      if (play && !still) Scenes.whenSeen($('flow'), () => flow.play());
    };
    $('weeks').addEventListener('input', e => flow?.set(e.target.value / 100)); $('replay').addEventListener('click', () => flow?.play());
    $('print2').addEventListener('click', () => { kindP = 'b'; go('print'); }); redraw(true); wireTable('b', () => redraw()); resize = () => $('flow') && redraw();
  };

  /* ---------- one child ---------- */
  function openKid(i, t = S.topic) {
    const w = T(), p = S.pupils[i], set = view === 'again' && verdict(p, 'b', t) !== 'blank' ? 'b' : 'a', v = verdict(p, set, t), id = v.split('+')[0], known = B.isRule(v), idea = ideaOf(p), k = B.TOPICS[t].kind, d = $('panel');
    const inputs = k === 'column' ? `<input id="qa" inputmode="numeric" value="${t === 'mul' ? 47 : t === 'add' ? 268 : 604}" aria-label="${w.num1}"><b>${B.TOPICS[t].op}</b><input id="qb" inputmode="numeric" value="${t === 'mul' ? 6 : t === 'add' ? 57 : 237}" aria-label="${w.num2}">` : t === 'dec' ? `<input id="qa" inputmode="decimal" value="0.8" aria-label="${w.num1}"><span>${S.lang === 'hi' ? 'या' : 'or'}</span><input id="qb" inputmode="decimal" value="0.35" aria-label="${w.num2}">` : `<input id="qa" value="${t === 'frac' ? '2/3' : '5/6'}" aria-label="${w.num1}"><span>${t === 'frac' ? '+' : S.lang === 'hi' ? 'या' : 'or'}</span><input id="qb" value="${t === 'frac' ? '1/5' : '7/12'}" aria-label="${w.num2}">`;
    d.innerHTML = `<div class="field ${rootClass(v)}"><button class="shut" id="shut">${w.close}</button><h2 id="pTitle">${esc(who(p))}</h2><p style="font-size:20px;margin-top:14px;font-weight:600;line-height:1.3">${set === 'b' ? w.nowIs + ' ' : ''}${esc(ruleName(v))}</p>${set === 'b' ? `<p style="margin-top:6px">${w.wasIs} ${esc(ruleName(verdict(p, 'a', t)))}</p>` : ''}${known ? `<p style="margin-top:6px">${esc(v.split('+').map(r => R(r)[1]).join(' '))}</p>` : ''}</div><div class="in">
      ${known ? `<h3>${w.pTry}</h3><p class="mute">${w.pTryP}</p><div class="machine"><div class="row">${inputs}</div><div id="mOut" aria-live="polite"></div></div><p style="margin-top:22px"><b>${w.why}${S.lang === 'hi' ? '।' : '.'}</b> ${esc(R(id)[2])}</p><div class="row" style="margin:18px 0 36px"><button id="kidFriend">${w.openGolu}</button></div>` : v === 'none' ? `<h3>${w.askThis}</h3><p style="margin:10px 0 34px">${w.aloud(esc(flat(t, (items(p, set, t).find(o => o.x !== null && !B.isRight(t, o.q, o.x)) || items(p, set, t)[0]).q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or ')))}</p>` : ''}
      <h3>${set === 'b' ? w.pAll1 : w.pAll}</h3>${idea.count > 1 ? `<p style="margin-top:8px">${w.pSame(idea.count, ROOTS[idea.root][S.lang][0])}</p>` : ''}<div class="tl">${topicsOf.map(x => { const u = verdict(p, 'a', x); return `<button data-t="${x}" aria-pressed="${x === t}"><i class="${rootClass(u)}"></i><span>${w.topics[x]}<small>${esc(ruleName(u))}</small></span></button>`; }).join('')}</div></div>`;
    if (!d.open) d.showModal(); $('shut').addEventListener('click', () => d.close()); $('kidFriend')?.addEventListener('click', () => { d.close(); openFriend(t, id); });
    d.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { openKid(i, b.dataset.t); d.querySelector(`[data-t="${b.dataset.t}"]`).focus(); d.scrollTo(0, 0); }));
    if (!known) return;
    const run = () => { const q = question(t, $('qa').value, $('qb').value), o = $('mOut'); if (!q) { o.innerHTML = `<p class="mute" style="margin-top:16px">${whyNot(t, $('qa').value, $('qb').value)}</p>`; return; } const x = B.answer(t, v, q), r = B.TOPICS[t].right(q); o.innerHTML = `<div class="pair"><div><small>${k === 'choice' ? w.theySay : w.theyWrite}</small>${sum(t, q, x)}</div><div class="mute"><small>${w.rightIs}</small>${sum(t, q, r)}</div></div>`; };
    $('qa').addEventListener('input', run); $('qb').addEventListener('input', run); run();
  }
  const whyNot = (t, a, b) => { const w = T(), k = B.TOPICS[t].kind; return t === 'sub' && [a, b].every(v => /^[\d०-९]{1,4}$/.test(v.trim())) ? w.bigIn : t === 'mul' ? w.typeAs.mulT : t === 'dec' ? w.typeAs.dec : k === 'column' ? w.typeAs.column : w.typeAs.fraction; };
  /* Two typed boxes into a question, or null. */
  function question(t, a, b) {
    const n = s => String(s).replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)).trim(), dc = v => (/^\d{1,2}$/.test(v) ? v + '.0' : v), A = t === 'dec' ? dc(n(a)) : n(a), Z = t === 'dec' ? dc(n(b)) : n(b), f = s => { const m = /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(s); return m && +m[1] > 0 && +m[2] > 0 ? [+m[1], +m[2]] : null; };
    if (t === 'dec') return /^\d{0,2}\.\d{1,4}$/.test(A) && /^\d{0,2}\.\d{1,4}$/.test(Z) ? { x: A.replace(/^\./, '0.'), y: Z.replace(/^\./, '0.') } : null;
    if (t === 'frac' || t === 'cfrac') { const p = f(A), q = f(Z); return p && q ? { n: p[0], d: p[1], m: q[0], e: q[1] } : null; }
    if (!/^\d{1,4}$/.test(A) || !/^\d{1,4}$/.test(Z)) return null; const q = { a: +A, b: +Z }; if (t === 'sub' && q.a < q.b) return null; if (t === 'mul' && q.b > 9) return q.a < 10 ? { a: q.b, b: q.a } : null; return q;
  }

  /* ---------- practice ---------- */
  let P = null;
  const NAMES = ['Ravi', 'Meena', 'Arjun', 'Zoya', 'Tara', 'Joseph', 'Simran', 'Vikram'];
  function newKid(t = S.topic) { const rs = B.TOPICS[t].rules, last = P && P.rule; let r; do { r = rs[Math.floor(Math.random() * rs.length)].id; } while (r === last && rs.length > 1); P = { topic: t, rule: r, asked: [], done: null, choosing: false, off: [], name: NAMES[Math.floor(Math.random() * NAMES.length)] }; const pool = [...rs.flatMap(x => B.questionsFor(t, x.id).slice(0, 3)), ...B.TOPICS[t].sheetB.slice(0, 5)]; P.pool = pool.filter((q, i) => pool.findIndex(o => B.key(o) === B.key(q)) === i); const left = q => rs.filter(o => B.same(B.answer(t, o.id, q), B.answer(t, r, q))).length, q0 = P.pool.filter(q => !B.isRight(t, q, B.answer(t, r, q))).sort((a, b) => left(b) - left(a))[0] || pool[0]; P.asked.push({ q: q0, x: B.answer(t, r, q0) }); offer(); } // the first answer is a wrong one that several rules could give
  const alive = () => B.TOPICS[P.topic].rules.filter(r => P.asked.every(o => B.same(B.answer(P.topic, r.id, o.q), o.x)));
  function offer() { // six questions, one of which would tell the most
    const live = alive(), used = new Set(P.asked.map(o => B.key(o.q))), split = q => { const m = {}; live.forEach(r => { const x = B.answer(P.topic, r.id, q); m[x] = (m[x] || 0) + 1; }); return -Object.values(m).reduce((s, n) => s + n * Math.log(n), 0); };
    const l = P.pool.filter(q => !used.has(B.key(q))).map(q => ({ q, s: split(q) })).sort((a, b) => b.s - a.s), pick = [l[0], ...l.slice(1).sort(() => Math.random() - 0.5).slice(0, 5)].filter(Boolean); P.best = pick[0] && B.key(pick[0].q); P.offer = pick.map(o => o.q).sort(() => Math.random() - 0.5);
  }
  /* One door for each rule in this topic. A door falls when an answer rules it out. */
  const standing = () => { const live = alive().map(r => r.id); return P.done ? [P.rule] : P.asked.length < 2 ? B.TOPICS[P.topic].rules.map(r => r.id) : live; };
  const wall = () => { const all = [...B.TOPICS[P.topic].rules].sort((a, b) => Object.keys(ROOTS).indexOf(B.rootOf[a.id]) - Object.keys(ROOTS).indexOf(B.rootOf[b.id])), up = P.up || all.map(r => r.id); return `<div class="wall" aria-hidden="true" style="--cols:${all.length > 12 ? Math.ceil(all.length / 2) : all.length}">${all.map((r, i) => `<i class="${B.rootOf[r.id]} ${up.includes(r.id) ? '' : 'down'}" data-door="${r.id}" style="--i:${i}"><b>?</b></i>`).join('')}</div>`; };
  draw.practice = () => {
    if (!P || P.topic !== S.topic) newKid(); const w = T(), live = alive(), all = B.TOPICS[P.topic].rules, n = P.asked.length, one = live.length === 1, root = B.rootOf[P.rule], k = B.TOPICS[P.topic].kind, note = `<p class="note" role="status">${esc(P.note ? P.note() : '')}</p>`;
    if (P.choosing && !P.choices) { const others = all.filter(r => r.id !== P.rule).map(r => ({ id: r.id, f: P.asked.filter(o => B.same(B.answer(P.topic, r.id, o.q), o.x)).length + Math.random() * 0.5 })).sort((a, b) => b.f - a.f).slice(0, 3); P.choices = [P.rule, ...others.map(o => o.id)].sort(() => Math.random() - 0.5); }
    main.innerHTML = `<section class="page"><div class="head"><h1>${w.pracH}</h1><p>${w.pracLead}</p></div><div class="bar2">${topicTabs()}</div><div class="quiz"><div class="said ${P.done ? root : ''}"><h2>${w.pracKid}</h2>${n ? `<div class="list few${n}" style="--n:${(k === 'column' ? Math.max(...P.asked.map(o => `${o.q.a}${o.q.b}${o.x}`.length)) * 0.62 + 2.7 : 6.2).toFixed(1)}">${P.asked.map(o => line(P.topic, o.q, o.x)).join('')}</div>` : `<p style="margin-top:14px;opacity:.8">${w.nothing}</p>`}${P.done ? `<div style="margin-top:44px"><h2 class="big">${esc(R(P.rule)[0])}</h2><p style="margin-top:12px">${esc(R(P.rule)[2])}</p></div>` : wall()}</div>
      <div>${P.done ? `<h2 class="big">${P.done === 'yes' ? w.yesR(n) : w.gave}</h2><p style="margin:16px 0 26px"><b>${w.doT}${S.lang === 'hi' ? '।' : '.'}</b> ${esc(R(P.rule)[3])}</p><button id="nextK">${w.next}</button>` : P.choosing ? `<h2>${w.guessH}</h2>${note}<div class="recap" aria-hidden="true">${P.asked.map(o => line(P.topic, o.q, o.x)).join('')}</div><div class="pickr">${P.choices.map(id => `<button data-pick="${id}" class="${P.off.includes(id) ? 'off' : ''}" ${P.off.includes(id) ? 'disabled' : ''}>${esc(R(id)[0])}</button>`).join('')}</div><button class="text" id="back">${w.askMore}</button>`
        : `<h2>${n < 2 ? w.firstQ : one ? w.oneLeft : w.left(live.length, all.length)}</h2>${note}<p class="mute" style="margin-top:8px">${n < 2 ? w.tip : one ? w.orMore : w.tip + ' ' + w.tell}</p><div class="chips">${P.offer.map((q, i) => `<button data-ask="${i}" class="${!one && n > 1 && B.key(q) === P.best ? 'best' : ''}">${line(P.topic, q)}</button>`).join('')}</div><form class="row" id="ownQ"><label class="row">${w.own2}<input id="oa" style="width:86px" autocomplete="off" aria-label="${w.num1}"></label><b>${k === 'choice' ? (S.lang === 'hi' ? 'या' : 'or') : B.TOPICS[P.topic].op}</b><input id="ob" style="width:86px" autocomplete="off" aria-label="${w.num2}"><button class="quiet">${w.askThem}</button></form><div class="row" style="margin-top:30px"><button id="guess" ${n < 2 ? 'disabled aria-describedby="wait1"' : ''}>${w.guess}</button><button class="text" id="give">${w.giveUp}</button></div>${n < 2 ? `<p class="mute small" id="wait1" style="margin-top:12px">${w.oneMore}</p>` : ''}`}</div></div></section>`;
    const up = standing(); requestAnimationFrame(() => requestAnimationFrame(() => main.querySelectorAll('[data-door]').forEach(d => d.classList.toggle('down', !up.includes(d.dataset.door))))); P.up = up;
    const reveal = () => { if (P.done && matchMedia('(max-width:860px)').matches) sel('.said').scrollIntoView({ block: 'start' }); }; // on a phone, go back up to the answer
    const askQ = q => { if (P.asked.some(o => B.key(o.q) === B.key(q))) return; P.asked.push({ q, x: B.answer(P.topic, P.rule, q) }); tell(`${flat(P.topic, q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or ')}: ${sayX(P.topic, q, B.answer(P.topic, P.rule, q))}`); P.choices = null; P.note = ''; offer(); again(); (sel('[data-ask]') || $('guess'))?.focus({ preventScroll: true }); };
    main.querySelectorAll('[data-ask]').forEach(b => b.addEventListener('click', () => askQ(P.offer[b.dataset.ask]))); $('ownQ')?.addEventListener('submit', e => { e.preventDefault(); const q = question(P.topic, $('oa').value, $('ob').value); if (q) askQ(q); else hint($('oa'), whyNot(P.topic, $('oa').value, $('ob').value)); });
    $('guess')?.addEventListener('click', () => { P.choosing = true; again(); main.querySelector('[data-pick]')?.focus({ preventScroll: true }); }); $('back')?.addEventListener('click', () => { P.choosing = false; again('guess'); }); $('give')?.addEventListener('click', () => { P.done = 'gave'; again('nextK'); reveal(); });
    main.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { if (b.dataset.pick === P.rule) P.done = 'yes'; else if (alive().some(r => r.id === b.dataset.pick)) { P.note = () => T().alsoFits; P.choosing = false; } else { P.off.push(b.dataset.pick); const o = P.asked.find(o => !B.same(B.answer(P.topic, b.dataset.pick, o.q), o.x)); P.note = () => `${T().noR} ${T().noWhy(flat(P.topic, o.q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or '), sayX(P.topic, o.q, B.answer(P.topic, b.dataset.pick, o.q)))}`; P.choosing = P.off.length < 3; } again(P.done ? 'nextK' : P.choosing ? 'back' : 'guess'); reveal(); })); $('nextK')?.addEventListener('click', () => { newKid(); again(); main.querySelector('[data-ask]')?.focus({ preventScroll: true }); });
  };

  /* ---------- evidence ---------- */
  const REAL = [95.9, 91.7, 92, 91.9]; // share of real pupils' wrong answers our rules give; worked out in test/engine.test.js
  draw.evidence = () => {
    const w = T().ev, r = RESULTS, bar = (l, v, c = '') => `<div class="${c}"><span>${l}</span><b style="--w:${v}%"></b><span>${v}%</span></div>`;
    main.innerHTML = `<section class="page"><div class="head"><h1>${w.t}</h1><p>${w.p}</p></div></section><section class="dark count"><div class="cnt"><div class="seg" role="group" aria-label="${w.t}">${[3, 0, 1, 2].map(i => `<button data-dot="${i}" aria-pressed="${i === 3}">${w.dots(r)[i].tab}</button>`).join('')}</div><div id="dotT" aria-live="polite"></div></div><div class="dotF"><canvas id="dotC" tabindex="0" role="img" aria-label="${w.dotAria}"></canvas><div class="dotK" id="dotK" role="status"></div></div></section><section class="page after1">
      <div class="ev"><div><h2>${w.realT}</h2><p>${w.realP}</p></div><div><div class="bars">${w.realB.map((t, i) => bar(t, REAL[i])).join('')}</div><ul>${w.realL.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></div></div>
      <div class="ev"><div><h2>${w.byT}</h2><p>${w.byP}</p></div><div class="bars">${topicsOf.map(t => bar(T().topics[t], r[t].s10.right)).join('')}</div></div>
      <div class="ev"><h2>${w.backT}</h2><ul>${w.back(r).map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></div>
      <div class="ev"><h2>${w.weakT}</h2><ul>${w.weak(r).map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></div>
      <div class="lede"><h2>${w.planT}</h2><p>${w.planP}</p></div><ol class="weeks">${w.plan.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol>
      <div class="ev"><h2>${w.nextT}</h2><ol>${w.next.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol></div>
      <div class="ev src" style="margin:0"><h2>${w.srcT}</h2><ul>${SOURCES.map(([n, u, en, hi]) => `<li><a href="${u}">${n}</a><br>${S.lang === 'hi' ? hi : en}</li>`).join('')}</ul></div></section>`;
    let tab = 3; const flatQ = (t, q) => flat(t, q).replace(' / ', S.lang === 'hi' ? ' या ' : ' or '), mark = q => $('dotT').querySelectorAll('li').forEach((l, i) => l.classList.toggle('off', q >= 0 && i !== q));
    const card = (i, kind) => {
      const said = (t, k) => `<p class="is ${k}">${t}</p>`, rule = id => `“${esc(R(id)[0])}”`;
      if (tab === 0) { const [t, f, n, want, x, sure] = DOTREAD.a[i], q = B.TOPICS[t][f === 'a' ? 'sheetA' : 'sheetB'][n], ok = kind === 'ok'; return `<i class="scrap" style="background-image:url(${DOTREAD.img});background-position:${-(i % 40) * 200}px ${-Math.floor(i / 40) * 100}px"></i><p class="q">${flatQ(t, q)}</p><p>${w.wrote} <b>${sayX(t, q, want)}</b></p><p>${w.readAs} <b>${x === null ? w.nothing : sayX(t, q, x)}</b></p>${said(ok ? (sure ? w.readOk : w.readAsk) : sure ? w.readBad : w.readCaught, ok ? 'ok' : 'bad')}`; }
      if (tab === 3) { const [id, n, x] = DOTREAL.a[i], q = DOTREAL.q[n]; return `<p class="q">${flatQ('cfrac', q)}</p><p>${w.weNamed} <b>${rule(id)}</b></p><p>${w.weSaid} <b>${sayX('cfrac', q, B.answer('cfrac', id, q))}</b></p><p>${w.chose} <b>${sayX('cfrac', q, x)}</b></p>${said(kind === 'ok' ? w.hitS : w.missS, kind)}`; }
      const [id, a, b] = DOTKIDS[tab === 1 ? 'named' : 'unknown'][i], said1 = v => (v === 'correct' ? w.sayFine : v ? w.sayRule(v.split('+').map(rule).join(' + ')) : w.sayUnsure);
      return tab === 1 ? `<p class="q">${T().topics[B.topicOf[id]]}</p><p>${w.follows} <b>${rule(id)}</b></p><p>${w.slipsN(a)}</p>${said(b && b.split('+').includes(id) && kind === 'ok' ? w.named : said1(b), kind)}` : `<p class="q">${T().topics[B.topicOf[id]]}</p><p>${w.offList} <b>${rule(id)}</b></p><p>${b === 'correct' ? w.nearFine : `${w.nearest} <b>${rule(b)}</b>`}</p>${said(said1(a), kind)}`;
    };
    const field = Scenes.dots($('dotC'), (i, q, at) => {
      const k = $('dotK'); mark(q); k.classList.toggle('on', i >= 0); if (i < 0) return; k.innerHTML = card(i, w.dots(r)[tab].l[q][1]); const kw = k.offsetWidth, kh = k.offsetHeight, side = at.x + at.r * 1.6 + at.gap + kw > at.w ? at.x - at.r * 1.6 - at.gap - kw : at.x + at.r * 1.6 + at.gap;
      const over = side < 0; k.style.left = Math.max(0, Math.min(at.w - kw, over ? at.x - kw / 2 : side)) + 'px'; k.style.top = Math.max(0, Math.min(at.h - kh, over ? (at.y > at.h / 2 ? at.y - at.r * 2 - 12 - kh : at.y + at.r * 2 + 12) : at.y - kh / 2)) + 'px';
    }), say1 = i => { tab = i; const d = w.dots(r)[i]; $('dotT').innerHTML = `<strong>${d.n}</strong><p>${d.p}</p><ul>${d.l.map(([n, k, t]) => `<li><i class="${k}"></i><b>${n}</b> ${t}</li>`).join('')}</ul><p class="small">${matchMedia('(hover:hover)').matches ? w.each : w.eachTap}</p>`; main.querySelectorAll('[data-dot]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.dot === i)); field.show(d.l.map(([n, k]) => [n, k])); $('dotT').querySelectorAll('li').forEach((l, q) => { l.addEventListener('pointerenter', () => { field.group(q); mark(q); }); l.addEventListener('pointerleave', () => { field.group(-1); mark(-1); }); }); };
    main.querySelectorAll('[data-dot]').forEach(b => b.addEventListener('click', () => say1(+b.dataset.dot))); say1(3);
  };

  /* ---------- moving around ---------- */
  let view = 'home', resize = () => {};
  const go = v => { if (location.hash === '#' + v) route(); else location.hash = v; };
  const steps = () => `<ol>${T().how4.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol>`;
  function frame() {
    const w = T(); document.documentElement.lang = S.lang; document.title = view === 'home' ? 'Sumlight' : w.nav[view] + ' | Sumlight'; $('menu').textContent = w.menu; $('lang').textContent = S.lang === 'en' ? 'हिंदी' : 'English'; $('lang').lang = S.lang === 'en' ? 'hi' : 'en';
    $('nav').innerHTML = VIEWS.map(v => `<a href="#${v}" ${v === view ? 'aria-current="page"' : ''}>${w.nav[v]}</a>`).join('');
    $('foot').innerHTML = `${view === 'home' ? '' : `<details class="how"><summary>${w.howT}</summary>${steps()}</details>`}<div class="end"><p>${w.foot}<br><button class="text" id="savePage">${w.savePage}</button></p>${view === 'evidence' ? '' : `<a href="#evidence">${w.footEv}</a>`}</div>${view === 'home' ? '<div class="huge" aria-hidden="true">Sumlight</div>' : ''}`;
    $('savePage').addEventListener('click', () => saveFile('sumlight.html', pageFile(), T().pageSaved));
  }
  /* Addresses that open one step already loaded. */
  const LINKS = { idea: ['class', () => { S.group = 'idea'; }], golu: ['print', () => { kindP = 'friend'; S.friend = 'idea:whole'; }], sample: ['scan', () => {}] };
  function route() {
    const link = location.hash.slice(1), to = Object.hasOwn(LINKS, link) ? LINKS[link] : null, v = to ? to[0] : link; if (to) to[1](); view = VIEWS.includes(v) ? v : 'home'; clearTimeout(timer); resize = () => {}; clearing = false; if ($('panel').open) $('panel').close(); $('nav').classList.remove('on'); $('menu').setAttribute('aria-expanded', false);
    run++; busy = 0; fail = null; if (view !== 'scan') { if (now instanceof Blob) queue.unshift(now); now = null; if (reading?.demo) reading = null; if (!waiting()) lastForm = null; } if (view !== 'class' && view !== 'again') just = null; if (!just || undoNow) hush(); unhint(); frame(); draw[view](); showTab(); head(); if (view !== 'home') stage = null; scrollTo(0, 0); if (link === 'sample' && !busy) $('sampleB')?.click();
  }
  main.addEventListener('click', e => {
    const k = e.target.closest('[data-kid]'), f = e.target.closest('[data-friend]'), t = e.target.closest('[data-topic]');
    if (k) { const p = S.pupils[k.dataset.kid], known = topicsOf.filter(x => B.isRule(verdict(p, 'a', x))); openKid(+k.dataset.kid, (view === 'home' || S.group === 'idea') && view !== 'again' ? known.find(x => B.rootsOf(verdict(p, 'a', x)).includes(ideaOf(p).root)) || topicsOf.find(x => verdict(p, 'a', x) === ideaOf(p).key) || S.topic : S.topic); }
    const all = e.target.closest('[data-more]'); if (all) { unfolded.add(all.dataset.more); resize(); }
    if (f) openFriend(B.topicOf[f.dataset.friend], f.dataset.friend);
    if (t) setTopic(t.dataset.topic, `[data-topic="${t.dataset.topic}"]`);
  });
  const setTopic = (t, focus) => { S.topic = t; save(); if ($('map')) keepMap(focus); else { again(); sel(focus)?.focus({ preventScroll: true }); } };
  main.addEventListener('change', e => { if (e.target.matches('[data-topics]')) setTopic(e.target.value, '[data-topics]'); });
  $('menu').addEventListener('click', () => { const on = $('nav').classList.toggle('on'); $('menu').setAttribute('aria-expanded', on); });
  $('lang').addEventListener('click', () => { S.lang = S.lang === 'en' ? 'hi' : 'en'; save(); const y = scrollY; frame(); draw[view](); showTab(); head(); scrollTo(0, y); });
  $('panel').addEventListener('click', e => { if (e.target === $('panel')) $('panel').close(); });
  let lastW = innerWidth, rz; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => resize(), 120); });
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); $('main').focus(); }); const shutMenu = () => { $('nav').classList.remove('on'); $('menu').setAttribute('aria-expanded', false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('nav').classList.contains('on')) { shutMenu(); $('menu').focus(); } }); addEventListener('click', e => { if (!e.target.closest('#nav, #menu')) shutMenu(); });
  $('nav').addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) { e.preventDefault(); route(); } });
  addEventListener('keydown', e => { if (undoNow && e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) { e.preventDefault(); undoNow(); } });
  addEventListener('beforeunload', e => { if (waiting() || (busy && now instanceof Blob)) e.preventDefault(); });
  addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; const { lang, topic, group } = S; S = { ...load(e.newValue), lang, topic, group }; just = null; hush(); if (view === 'class' || view === 'again') again(); }); // the same class open in two tabs
  main.addEventListener('input', unhint); let shutF = []; addEventListener('beforeprint', () => { shutF = [...main.querySelectorAll('details.fold1:not([open])')]; shutF.forEach(d => { d.open = true; }); }); addEventListener('afterprint', () => shutF.forEach(d => { d.open = false; }));
  $('nav').addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('#nav, #menu')) shutMenu(); });
  addEventListener('hashchange', () => { route(); $('main').focus({ preventScroll: true }); });
  route(); if (lost) say(lost === 2 ? T().lost : T().lostSome, 12000);
}
