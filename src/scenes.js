/* The moving picture on each inner page. Every one shows something true about
 * the work: copies of a sheet, a photo being read, children changing over four
 * weeks, test results counted out in dots. All of them stand still for people
 * who ask for less motion. */
(function () {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const whenSeen = (el, f, threshold = 0.35) => new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); f(); } }, { threshold }).observe(el);

  /* Turns a sheet of paper a little towards the pointer. */
  function tilt(area, el, amount = 7) {
    if (still || !matchMedia('(hover:hover)').matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const step = () => { x += (tx - x) * 0.09; y += (ty - y) * 0.09; el.style.setProperty('--tx', (x * amount).toFixed(2) + 'deg'); el.style.setProperty('--ty', (y * amount).toFixed(2) + 'deg'); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.004 && el.isConnected ? requestAnimationFrame(step) : 0; };
    const to = (a, b) => { tx = a; ty = b; if (!raf) raf = requestAnimationFrame(step); };
    area.addEventListener('pointermove', e => { const r = area.getBoundingClientRect(); to((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }); area.addEventListener('pointerleave', () => to(0, 0));
  }

  /* The top sheet leaves the pile and the next one lands. */
  function deal(pile, top, next) {
    if (still || !top.src) { next(); return; }
    const old = top.cloneNode(); old.removeAttribute('id'); old.alt = ''; pile.append(old);
    old.animate([{ transform: 'translateZ(46px)' }, { transform: 'translate3d(20%,-14%,190px) rotateZ(5deg)', offset: 0.35 }, { transform: 'translate3d(170%,-70%,240px) rotateZ(22deg)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => old.remove(), () => old.remove());
    next(); top.animate([{ transform: 'translate3d(0,0,300px)', opacity: 0 }, { transform: 'translateZ(46px)', opacity: 1 }], { duration: 560, delay: 120, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }

  /* Children moving from their first sheet to their second. One lane for each child.
   * from, to: [{ html, kids, half }], made: child => { el, a, b } with the colour before and after. */
  function river(el, { from, to, made, start = 1, onmove }) {
    const w = el.clientWidth, small = w < 620, n = from.reduce((s, g) => s + g.kids.length, 0), pill = n > 10, dh = pill ? 34 : small ? 56 : 68, dw = pill ? (small ? 84 : 104) : dh, row = dh + (pill ? 8 : 14), gap = small ? 20 : 30, thick = small ? 16 : dh * 0.5;
    el.textContent = ''; const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); el.append(svg);
    const xa = small ? dw / 2 + 18 : w * 0.31, xb = small ? w - dw / 2 - 18 : w * 0.69, sides = [from, to].map((gs, side) => {
      let y = small ? 14 : 48; const at = new Map();
      gs.forEach(g => {
        const lab = document.createElement('div'); lab.className = 'rlab ' + (side ? 'to' : ''); lab.innerHTML = g.html; el.append(lab);
        if (small) { lab.style.cssText = `width:${w * 0.35 - 14}px;top:${y}px;${side ? 'right:18px' : 'left:18px'}`; y += lab.offsetHeight + 10; g.kids.forEach(k => { at.set(k, y + dh / 2); y += row; }); y += gap; }
        else { lab.style.width = Math.min(w * 0.22, 290) + 'px'; const h = Math.max(lab.offsetHeight, g.kids.length * row), top = y + (h - g.kids.length * row) / 2; g.kids.forEach((k, i) => at.set(k, top + row * i + row / 2)); lab.style.top = y + (h - lab.offsetHeight) / 2 + 'px'; lab.style[side ? 'left' : 'right'] = (side ? xb + dw / 2 + 24 : w - xa + dw / 2 + 24) + 'px'; y += h + gap; }
      });
      return { at, h: y - gap + (small ? 18 : 48) };
    });
    const H = Math.max(sides[0].h, sides[1].h), off = small ? [0, 0] : sides.map(s => (H - s.h) / 2); el.style.height = H + 'px'; svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
    if (!small) el.querySelectorAll('.rlab').forEach(l => { l.style.top = parseFloat(l.style.top) + off[l.classList.contains('to') ? 1 : 0] + 'px'; });
    const kids = from.flatMap(g => g.kids), balls = kids.map((k, i) => {
      const ya = sides[0].at.get(k) + off[0], yb = sides[1].at.get(k) + off[1], half = to.find(g => g.kids.includes(k)).half, m = made(k), id = 'rv' + i, xl = small ? Math.max(xa, w * 0.33) : xa, xr = w - xl, d = `M${xa} ${ya}L${xl} ${ya}C${(xl + xr) / 2} ${ya} ${(xl + xr) / 2} ${yb} ${xr} ${yb}L${xb} ${yb}`; // on a phone, lanes only cross in the middle, clear of the words
      svg.insertAdjacentHTML('beforeend', `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${xa}" x2="${xb}" y1="0" y2="0"><stop offset=".25" class="${m.a}" style="stop-color:var(--c)"/><stop offset=".8" class="${m.b}" style="stop-color:var(--c)"/></linearGradient><path class="bed" d="${d}" ${half ? 'stroke-dasharray="2 14" stroke-linecap="round" style="stroke-width:5px"' : `style="stroke-width:${thick}px"`}/><path class="run" d="${d}" pathLength="1" stroke="url(#${id})" style="stroke-width:${thick}px"/>`);
      m.el.classList.add('lane'); m.el.classList.toggle('pill', pill); m.el.style.width = dw + 'px'; m.el.style.height = dh + 'px'; m.el.style.setProperty('--d', dh + 'px'); el.append(m.el); return { ...m, ya, yb, half, run: svg.lastElementChild, len: svg.lastElementChild.getTotalLength() };
    });
    const place = t => balls.forEach((b, i) => {
      const lag = 0.35, raw = clamp(t * (1 + lag) - lag * (i / Math.max(1, balls.length - 1))), p = ease(raw) * (b.half ? 0.5 : 1), { x, y } = b.run.getPointAtLength(b.len * p);
      b.el.style.transform = `translate(${(x - dw / 2).toFixed(1)}px,${(y - dh / 2).toFixed(1)}px)`; b.run.style.strokeDasharray = `${b.half ? 0 : p} 2`; const c = p > 0.55 || (b.half && p > 0.45) ? b.b : b.a; if (b.now !== c) { b.now && b.el.classList.remove(b.now); b.el.classList.add(c); b.now = c; }
    });
    let raf = 0, t = start; const set = v => { t = v; place(v); onmove && onmove(v); };
    set(start);
    return { set: v => { cancelAnimationFrame(raf); set(v); }, play(ms = 2600) { cancelAnimationFrame(raf); if (still) return set(1); const t0 = performance.now(); const step = now => { const v = clamp((now - t0) / ms); set(v); if (v < 1 && el.isConnected) raf = requestAnimationFrame(step); }; set(0); raf = requestAnimationFrame(step); }, get t() { return t; } };
  }

  /* A thousand dots that count out a result. show([[how many, 'ok' | 'unsure' | 'bad'], ...])
   * Each dot is one answer or one child. Pointing at a dot, tapping it or using the arrow keys
   * picks it out: onpick(number of the dot, number of its group, place) or onpick(-1). Dots swell softly
   * around a mouse pointer. Without one, the picked dot gets a ring and the other groups fade. */
  function dots(canvas, onpick = () => {}) {
    const g = canvas.getContext('2d'), N = 1000, order = Array.from({ length: N }, (_, i) => i); let seed = 7; const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const D = order.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, s: 0, wait: 0, k: 'ok', tx: 0, ty: 0 })); let W = 0, H = 0, cell = 10, raf = 0, last = 0, groups = null, first = true, hot = null, set = -1, rows = 1, mx = -999, my = -999, swell = false; const mouse = !still && matchMedia('(hover:hover)').matches;
    const glow = [1, 1, 1, 1], css = getComputedStyle(canvas), col = k => css.getPropertyValue('--' + k).trim() || '#fff';
    function layout() {
      W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !groups) return; const r = Math.min(devicePixelRatio || 1, 2); canvas.width = W * r; canvas.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
      let best = null; for (let rows = 10; rows <= 60; rows++) { const cols = groups.reduce((s, [n]) => s + Math.ceil(n / rows), 0) + (groups.length - 1) * 2, c = Math.min((W - 24) / cols, (H - 24) / rows); if (!best || c > best.c) best = { c, rows, cols }; }
      cell = best.c; rows = best.rows; let x = (W - best.cols * cell) / 2, i = 0; const y0 = (H - best.rows * cell) / 2;
      groups.forEach(([n, k], q) => { const cols = Math.ceil(n / best.rows); for (let j = 0; j < n; j++) { const d = D[order[i]]; d.k = k; d.i = i++; d.q = q; d.tx = x + (Math.floor(j / best.rows) + 0.5) * cell; d.ty = y0 + (best.rows - 1 - j % best.rows + 0.5) * cell; } x += (cols + 2) * cell; });
    }
    function paint(t) {
      raf = 0; const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t; let busy = false; g.clearRect(0, 0, W, H); const C = { ok: col('ok'), unsure: col('unsure'), bad: col('bad') };
      for (let q = 0; q < groups.length; q++) {
        const k = groups[q][1], to = set < 0 || set === q ? 1 : 0.22; if (still) glow[q] = to; else { glow[q] += (to - glow[q]) * Math.min(1, dt * 12); if (Math.abs(to - glow[q]) > 0.01) busy = true; }
        g.globalAlpha = glow[q]; g.beginPath(); for (const d of D) { if (d.q !== q) continue;
          if (d.wait > 0) { d.wait -= dt; busy = true; } else { d.vx += ((d.tx - d.x) * 60 - d.vx * 13) * dt; d.vy += ((d.ty - d.y) * 60 - d.vy * 13) * dt; d.x += d.vx * dt; d.y += d.vy * dt; const big = d === hot && !swell ? 1.9 : 1; d.s += (big - d.s) * Math.min(1, dt * (hot && !swell ? 16 : 7)); if (Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(d.tx - d.x) > 0.4 || Math.abs(big - d.s) > 0.02) busy = true; }
          const near = clamp(1 - Math.hypot(d.x - mx, d.y - my) / 90), r = cell * (k === 'bad' ? 0.46 : 0.33) * d.s * (1 + near * 0.55); g.moveTo(d.x + r, d.y); g.arc(d.x, d.y, r, 0, 6.2832); }
        if (k === 'unsure') { g.strokeStyle = C[k]; g.lineWidth = Math.max(1.2, cell * 0.13); g.stroke(); } else { g.fillStyle = C[k]; g.fill(); }
      }
      g.globalAlpha = 1; if (hot && !swell) { g.beginPath(); g.arc(hot.x, hot.y, cell * (hot.k === 'bad' ? 0.46 : 0.33) * hot.s + 5, 0, 6.2832); g.strokeStyle = C[hot.k]; g.lineWidth = 2; g.stroke(); }
      if (busy) wake();
    }
    const wake = () => { if (!raf && canvas.isConnected) raf = requestAnimationFrame(paint); }, settle = () => D.forEach(d => { Object.assign(d, { x: d.tx, y: d.ty, vx: 0, vy: 0, s: 1, wait: 0 }); });
    new ResizeObserver(() => { layout(); if (!first) settle(); wake(); }).observe(canvas);
    const pick = (d, soft = false) => { if (d === hot && soft === swell) return; hot = d || null; swell = soft; set = d && !soft ? d.q : -1; if (still) D.forEach(e => { e.s = e === hot ? 1.9 : 1; }); onpick(d ? d.i : -1, d ? d.q : -1, d && { x: d.tx, y: d.ty, w: W, h: H, r: cell, gap: soft ? 48 : 14 }); wake(); };
    const at = e => { const soft = mouse && e.pointerType === 'mouse'; const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, far = cell * 1.6; for (const d of D) { const l = Math.hypot(d.tx - x, d.ty - y); if (l < far) { far = l; best = d; } } if (soft) { mx = x; my = y; wake(); } pick(best, soft); };
    canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') at(e); }); canvas.addEventListener('click', at); canvas.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { mx = my = -999; pick(); wake(); } }); canvas.addEventListener('blur', () => pick());
    canvas.addEventListener('keydown', e => { mx = my = -999; if (e.key === 'Escape') return pick(); const step = { ArrowUp: 1, ArrowDown: -1, ArrowRight: rows, ArrowLeft: -rows }[e.key]; if (!step) return; e.preventDefault(); const i = clamp(hot ? hot.i + step : 0, 0, N - 1); pick(D[order[i]]); });
    return { group(q) { set = q; wake(); }, show(gs) { pick(); groups = gs; layout(); if (still) settle(); else D.forEach(d => { if (first) { d.x = d.tx + (rnd() - 0.5) * 60; d.y = d.ty - H * (0.5 + rnd() * 0.5); } d.wait = first ? d.tx / W * 0.7 + rnd() * 0.15 : rnd() * 0.22; }); first = false; wake(); } };
  }

  /* One light for all the children on the map. It follows the pointer. */
  function light(map) {
    if (still || !matchMedia('(hover:hover)').matches || map.dataset.lit) return; map.dataset.lit = 1; let raf = 0, x = 0, y = 0;
    const step = () => { raf = 0; map.querySelectorAll('.kid').forEach(k => { const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\)/.exec(k.style.transform); if (!m) return; const s = k.offsetWidth / 2, dx = x - (+m[1] + s), dy = y - (+m[2] + s), l = Math.hypot(dx, dy) || 1, r = clamp(l / s * 24, 30, 38); k.style.setProperty('--lx', (50 + dx / l * r).toFixed(1) + '%'); k.style.setProperty('--ly', (50 + dy / l * r).toFixed(1) + '%'); }); };
    map.addEventListener('pointermove', e => { const r = map.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; if (!raf) raf = requestAnimationFrame(step); });
    map.addEventListener('pointerleave', () => map.querySelectorAll('.kid').forEach(k => { k.style.removeProperty('--lx'); k.style.removeProperty('--ly'); }));
    /* pointing at one child, or at a group's name, picks out the whole group */
    const hot = g => map.querySelectorAll('[data-g]').forEach(k => k.classList.toggle('dim', g !== undefined && k.dataset.g !== g));
    map.addEventListener('pointerover', e => hot(e.target.closest('[data-g]')?.dataset.g)); map.addEventListener('pointerleave', () => hot());
  }
  window.Scenes = { still, tilt, deal, river, dots, light, whenSeen };
})();
