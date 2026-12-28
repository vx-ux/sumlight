/* The 3D numbers on the front page. Each scene shows a wrong answer, then
 * moves the digits to act out what the child was thinking. Bundled with three.js
 * by build.js, because the page has to work offline. */
import { Scene, PerspectiveCamera, WebGLRenderer, PMREMGenerator, Group, Mesh, MeshPhysicalMaterial, ShadowMaterial, PlaneGeometry, ExtrudeGeometry, Shape, Path, ShapePath, DirectionalLight, VSMShadowMap, ACESFilmicToneMapping, Vector3 } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const X = 1.3, Y = 1.95; // digit and line spacing; a digit is 1.5 tall
/* Tokens: [character, x, y, role, where it goes when the child thinks {x, y, z, s, r}] */
const bar = (x, y, w, to) => ['bar', x, y, 'q', to, w];
const SCENES = [
  { id: 'smaller-from-larger', t: [['5', -X, Y, 'q'], ['2', 0, Y, 'q', { y: 0, z: 0.5 }], ['−', -2 * X - 0.1, 0, 'q'], ['3', -X, 0, 'q'], ['8', 0, 0, 'q', { y: Y, z: 0.9 }], bar(-1.05, -1.02, 4.4), ['2', -X, -2.05, 'a'], ['6', 0, -2.05, 'a', { z: 0.6, s: 1.04 }]] },
  { id: 'frac-adds-across', shift: 0.2, reach: 4.15, t: [['1', -2.9, 1, 'q', { x: -2.2, y: 1.25, z: 0.6 }], bar(-2.9, 0, 1.15, { s: 0 }), ['2', -2.9, -1, 'q', { x: -2.2, y: -1.25, z: 0.6 }], ['+', -1.55, 0, 'q', { x: -1.15, y: 1.25, s: 0.8, z: 0.6 }], ['+', -1.55, 0, 'q', { x: -1.15, y: -1.25, s: 0.8, z: 0.6 }], ['1', -0.25, 1, 'q', { x: -0.15, y: 1.25, z: 0.6 }], bar(-0.25, 0, 1.15, { s: 0 }), ['3', -0.25, -1, 'q', { x: -0.15, y: -1.25, z: 0.6 }], ['=', 1.15, 0, 'q'], ['2', 2.5, 1, 'a', { y: 1.25, z: 0.6 }], bar(2.5, 0, 1.15), ['5', 2.5, -1, 'a', { y: -1.25, z: 0.6 }]] },
  { id: 'times-no-carry', k: 0.87, t: [['1', -X, 3.3, 'c', { x: -3.6, y: 3.4, z: 0.4, r: 0.5, s: 0.45 }, 0, 0.5], ['5', -X, Y, 'q'], ['6', 0, Y, 'q'], ['×', -X - 0.1, 0, 'q'], ['2', 0, 0, 'q'], bar(-1.05, -1.02, 4.4), ['1', -2 * X, -2.05, 'a'], ['0', -X, -2.05, 'a', { z: 0.6, s: 1.04 }], ['2', 0, -2.05, 'a']] },
  { id: 'dec-longer', shift: 0.3, reach: 5.1, t: [['0', -4.15, 0, 'q', { x: -4.3, z: -1.2, s: 0.5 }], ['.', -3.24, 0, 'q', { x: -3.85, z: -1.2, s: 0.5 }], ['3', -2.3, 0, 'q', { z: 0.8, s: 1.3, x: -2.75 }], ['6', -1.02, 0, 'q', { z: 0.8, s: 1.3, x: -1.1 }], ['>', 0.35, 0, 'a', 0, 0, 1.2], ['0', 1.72, 0, 'q', { x: 1.5, z: -1.2, s: 0.5 }], ['.', 2.62, 0, 'q', { x: 2.0, z: -1.2, s: 0.5 }], ['5', 3.52, 0, 'q', { z: 0.3, x: 2.9 }]] },
  { id: 'zero-minus-n-is-n', t: [['4', -X, Y, 'q'], ['0', 0, Y, 'q', { z: -0.9, s: 0.4 }], ['−', -2 * X - 0.1, 0, 'q'], ['1', -X, 0, 'q'], ['5', 0, 0, 'q', { y: -0.05, z: 1.2 }], bar(-1.05, -1.02, 4.4), ['3', -X, -2.05, 'a'], ['5', 0, -2.05, 'a', { z: 0.8, s: 1.04 }]] },
  { id: 'cf-smaller-bottom', shift: 0, reach: 3.35, t: [['1', -2, 1.02, 'q', { z: -0.9, s: 0.6, y: 1.25 }], bar(-2, 0, 1.3), ['2', -2, -1.02, 'q', { z: 0.9, s: 1.4, y: -1.35 }], ['>', 0, 0, 'a', 0, 0, 1.3], ['3', 2, 1.02, 'q', { z: -0.9, s: 0.6, y: 1.25 }], bar(2, 0, 1.3), ['4', 2, -1.02, 'q', { z: -0.3, s: 0.9 }]] },
];

export function createStage(canvas, glyphs, { still = false } = {}) {
  let gl;
  try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = VSMShadowMap; gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.08;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, 1, 80), root = new Group(); scene.add(root);
  scene.environment = new PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.85;
  const sun = new DirectionalLight('#fff', 1.7); sun.position.set(-3.5, 6.5, 13); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 9; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 32 }); root.add(sun, sun.target);
  const wall = new Mesh(new PlaneGeometry(90, 60), new ShadowMaterial({ opacity: 0.34 })); wall.position.z = -0.75; wall.receiveShadow = true; root.add(wall);

  const paint = o => new MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06, ...o });
  const MAT = { q: paint({ color: '#f7f6f2' }), a: paint({ color: '#0b0c12', roughness: 0.16, envMapIntensity: 0.6 }), c: paint({ color: '#f7f6f2' }) };
  const geo = {}, K = 1.5 / 1278;
  function glyph(ch) {
    if (geo[ch]) return geo[ch];
    const p = new ShapePath();
    glyphs[ch].p.forEach(([c, ...v]) => { v = v.map(n => n * K); if (c === 'M') p.moveTo(...v); else if (c === 'L') p.lineTo(...v); else if (c === 'Q') p.quadraticCurveTo(...v); else if (c === 'C') p.bezierCurveTo(...v); });
    // points that sit almost on top of each other leave nicks in the bevel
    const tidy = l => { const o = []; l.forEach(v => { if (!o.length || v.distanceTo(o[o.length - 1]) > 0.02) o.push(v); }); while (o.length > 3 && o[0].distanceTo(o[o.length - 1]) < 0.02) o.pop(); return o; };
    const shapes = p.toShapes(false).map(s => { const { shape, holes } = s.extractPoints(12), n = new Shape(tidy(shape)); n.holes = holes.map(h => new Path(tidy(h))); return n; });
    let g = new ExtrudeGeometry(shapes, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.07, bevelOffset: -0.05, bevelSegments: 8, curveSegments: 14 });
    g = toCreasedNormals(g, 0.55); g.computeBoundingBox(); const m = g.boundingBox.getCenter(new Vector3()); g.translate(-m.x, ch === '.' ? -0.75 : /\d/.test(ch) ? -0.75 : -m.y, -0.2);
    return (geo[ch] = g);
  }
  const rod = w => geo['bar' + w] || (geo['bar' + w] = new RoundedBoxGeometry(w, 0.17, 0.3, 4, 0.08));

  let live = [], old = [], thinking = false, now = 0, seen = true, raf = 0, last = 0, shift = 0, sx = 0, base = 0, half = 3, reach = 3, big = 1, room = 1, px = 0, py = 0, tx = 0, ty = 0;
  function show(i) {
    ({ shift = 0.6, reach = 2.9, k: room = 1 } = SCENES[i]);
    old.forEach(o => root.remove(o.m)); old = live; old.forEach((o, k) => { o.go = { ...o.go, y: o.go.y - 1.2, s: 0, z: -0.5 }; o.wait = k * 0.012; if (still) o.p.s = 0; });
    live = SCENES[i].t.map(([ch, x, y, role, to, w, size = 1], k) => {
      const m = new Mesh(ch === 'bar' ? rod(w) : glyph(ch), MAT[role]); m.castShadow = m.receiveShadow = true;
      const home = { x, y, z: 0, s: size, r: 0 }, o = { m, home, to: to ? { ...home, ...to } : home, go: home, p: { x, y: y + 1.1, z: 2.2, s: still ? size : 0.001, r: 0 }, v: { x: 0, y: 0, z: 0, s: 0, r: 0 }, wait: 0.12 + k * 0.045, k };
      if (still) o.p = { ...home }; root.add(m); return o;
    });
    thinking = false; wake();
  }
  function think(on) { thinking = on; live.forEach((o, k) => { o.go = on ? o.to : o.home; o.wait = o.to === o.home ? 0 : k * 0.03; if (still) o.p = { ...o.go }; }); wake(); }

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h;
    const wide = w > 860, fit = 7.9; // world height on screen
    cam.position.set(0, 0, fit / 2 / Math.tan(13 * Math.PI / 180)); cam.updateProjectionMatrix();
    half = fit * cam.aspect * (wide ? 0.275 : 0.48); base = wide ? fit * cam.aspect * 0.215 : 0; root.position.set(base + sx, wide ? 0.1 : -0.15, 0); wake();
  }
  function frame(t) {
    raf = 0; const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t; now += dt; let busy = false;
    for (const l of [live, old]) for (const o of l) {
      if (o.wait > 0) { o.wait -= dt; busy = true; } else for (const k in o.p) { const f = (o.go[k] - o.p[k]) * 95 - o.v[k] * 15.5; o.v[k] += f * dt; o.p[k] += o.v[k] * dt; if (Math.abs(o.v[k]) + Math.abs(o.go[k] - o.p[k]) > 0.002) busy = true; }
      const bob = still ? 0 : Math.sin(now * 0.9 + o.k * 0.7) * 0.035; o.m.position.set(o.p.x, o.p.y + bob, o.p.z + 0.1); o.m.scale.setScalar(Math.max(0.001, o.p.s)); o.m.rotation.set(0, 0, o.p.r); o.m.visible = o.p.s > 0.01;
    }
    px += (tx - px) * 0.06; py += (ty - py) * 0.06; root.rotation.set(0.07 + py * 0.09, -0.2 + px * 0.2, 0);
    sx += still ? shift - sx : (shift - sx) * 0.08; const fitTo = Math.min(1, half / reach) * room; big += still ? fitTo - big : (fitTo - big) * 0.08; root.scale.setScalar(big); root.position.y = (canvas.clientWidth > 860 ? 0.1 : -0.15) - (1 - room) * 2.6; root.position.x = base + sx * big; gl.render(scene, cam); if (seen && !(still && !busy)) wake();
  }
  const wake = () => { if (!raf && seen) raf = requestAnimationFrame(frame); };
  new ResizeObserver(size).observe(canvas); new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(canvas);
  if (!still && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  size();
  return { show, think, ids: SCENES.map(s => s.id) };
}
window.createStage = createStage; window.STAGE_IDS = SCENES.map(s => s.id);
