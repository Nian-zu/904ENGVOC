// 3D 立體書舞台（試玩版）。原始檔在 tools/stage3d/，用 build.sh 打包成 docs/stage3d.js，不要直接改 docs 那一份。
// 角色和 BOSS 沿用 avatar.js 的圖（SVG），做成有白邊、有厚度的紙片站在 3D 場景裡，所以造型、道具、心情全部照用，不用另外做模型。
// 只負責畫面：規則、血量、計分都在 index.html，這裡壞掉或載不到，就回到原本的 2D。
import {Sprite, SpriteMaterial, RingGeometry, Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, InstancedMesh, Object3D, Color, Fog, Vector3, CanvasTexture, SRGBColorSpace, RepeatWrapping, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, IcosahedronGeometry, CircleGeometry, TorusGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, HemisphereLight, DirectionalLight, PointLight, DoubleSide} from 'three';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const THEME = {
  forest: {sky: ['#7cc7ee', '#e6f6d8'], fog: '#cfeccb', g: '#7fc06a', g2: '#5f9f52'}, castle: {sky: ['#2a2150', '#8a5f9e'], fog: '#5a4580', g: '#8b83a0', g2: '#6a6284'}, cave: {sky: ['#141a2e', '#3f4a6e'], fog: '#2b3350', g: '#5b6480', g2: '#454d68'},
  grave: {sky: ['#161b45', '#5f5ab5'], fog: '#3c3d80', g: '#4f6a6a', g2: '#3c5353'}, library: {sky: ['#4a2f22', '#a8713f'], fog: '#7a4f30', g: '#a8743c', g2: '#8a5a2c'}, sea: {sky: ['#0b4f86', '#5fd0e0'], fog: '#2f93b8', g: '#ecd9a0', g2: '#d3bb7c'},
  lava: {sky: ['#2b0f18', '#d0552a'], fog: '#7a2c22', g: '#4a3034', g2: '#33202a'}, ice: {sky: ['#3a7fc4', '#e6f6ff'], fog: '#bfe3f7', g: '#eef8ff', g2: '#c6e2f4'}
};
const OF = {slime: 'forest', puffcap: 'forest', mindfox: 'forest', treant: 'forest', mimic: 'castle', tumbler: 'castle', wizard: 'castle', chaos: 'castle', golem: 'cave', echobat: 'cave', spider: 'cave', memghost: 'grave', shadow: 'grave', bookworm: 'library', puffer: 'sea', kraken: 'sea', rhino: 'lava', hydra: 'lava', icedragon: 'ice'};
const mat = (c, o) => new MeshLambertMaterial(Object.assign({color: c, flatShading: true}, o)), rnd = (a, b) => a + Math.random() * (b - a), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
let R = null, W = null, box = null, raf = 0, last = 0, T = 0, vis = true, io = null, ro = null, shake = 0;
let kick = 0, stopT = 0, slow = 1, slowT = 0, cine = null, veil = 0, snd = () => {};   // 打擊感：鏡頭推近、命中瞬間停格、慢動作、特寫、背景壓暗、音效
const tweens = [], CACHE = new Map();

// ---------- SVG → 有白邊的紙片
function cut(svg, key){
  if (CACHE.has(key)) return CACHE.get(key);
  const p = new Promise((ok, no) => {
    const d = new DOMParser().parseFromString(svg, 'text/html').querySelector('svg'); if (!d) { no(new Error('svg')); return; }
    d.querySelectorAll('.hfx').forEach(x => x.remove()); d.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const v = (d.getAttribute('viewBox') || '0 0 100 100').split(/[\s,]+/).map(Number), H = 460, w = Math.round(H * v[2] / v[3]), pad = 14; d.setAttribute('width', w); d.setAttribute('height', H);
    const im = new Image(); im.onerror = () => no(new Error('img'));
    im.onload = () => {
      const c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = e.width = w + pad * 2; c.height = e.height = H + pad * 2;
      const x = c.getContext('2d'), y = e.getContext('2d'); y.drawImage(im, pad, pad, w, H);
      let top = 0, bot = e.height; try { const a = y.getImageData(0, 0, e.width, e.height).data, on = r => { for (let i = 0; i < e.width; i += 3) if (a[(r * e.width + i) * 4 + 3] > 130) return true; return false; }; while (top < bot && !on(top)) top++; while (bot > top && !on(bot - 1)) bot--; } catch (er) {}
      for (let i = 0; i < 20; i++) x.drawImage(e, Math.cos(i * .314) * 8, Math.sin(i * .314) * 8);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; x.drawImage(e, 0, 0);
      const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
      ok({t, ar: c.width / c.height, foot: (c.height - bot) / c.height});
    };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(d));
  });
  CACHE.set(key, p); p.catch(() => CACHE.delete(key)); if (CACHE.size > 24) { const k = CACHE.keys().next().value; CACHE.delete(k); }
  return p;
}
function card(h){   // 一個站著的紙片：正面一張、後面疊幾層當厚度、腳下一圈影子
  const g = new Group(), flip = new Group(), geo = new PlaneGeometry(1, 1); geo.translate(0, .5, 0); g.add(flip);
  const U = {flash: {value: 0}, fcol: {value: new Color('#ffffff')}}, fm = new MeshBasicMaterial({transparent: true, alphaTest: .4, side: DoubleSide}); fm.onBeforeCompile = x => { Object.assign(x.uniforms, U); x.fragmentShader = 'uniform float flash;uniform vec3 fcol;\n' + x.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, fcol, flash);\n#include <opaque_fragment>'); };
  const front = new Mesh(geo, fm), side = new MeshBasicMaterial({color: '#d8c7a2', alphaTest: .5, side: DoubleSide}), L = [];
  for (let i = 1; i <= 5; i++) { const m = new Mesh(geo, side); m.position.z = -i * .016; flip.add(m); L.push(m); } flip.add(front); front.renderOrder = 2;
  const sh = new Mesh(new CircleGeometry(.5, 24), new MeshBasicMaterial({color: '#000', transparent: true, opacity: .28, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; sh.renderOrder = 1.5; g.add(sh); g.visible = false;
  g.userData = {flip, h, U, sh, key: '', flash(c, k){ U.fcol.value.set(c); U.flash.value = k == null ? 1 : k; }, set(c){ front.material.map = side.map = c.t; front.material.needsUpdate = side.needsUpdate = true; const H = this.h; [front, ...L].forEach(m => { m.scale.set(H * c.ar, H, 1); m.position.y = -c.foot * H; }); sh.scale.set(H * c.ar * .8, H * .28, 1); if (!this.gone) g.visible = true; }};
  return g;
}
async function dress(g, svg, key){ if (!svg || g.userData.key === key) return; g.userData.key = key; try { const c = await cut(svg, key); if (g.userData.key === key) { g.userData.set(c); if (W && g === W.boss && !W.inn) { W.inn = 1; enter(); } } } catch (e) { g.userData.key = ''; } }

// ---------- 動作
function tw(ms, fn, end, tag){ tweens.push({t: 0, ms, fn, end, tag: tag || 'act'}); }
const vec = (o) => o.position.clone();
// ---------- 場景零件
const tree = (c, k) => { const g = new Group(), t = new Mesh(new CylinderGeometry(.1, .15, .7, 6), mat('#8a5f3a')); t.position.y = .35; g.add(t); [[.8, .75, 1.1], [1.25, .6, .95], [1.65, .42, .75]].forEach(([y, r, h]) => { const m = new Mesh(new ConeGeometry(r, h, 7), mat(c)); m.position.y = y + .2; g.add(m); }); g.scale.setScalar(k); return g; };
const rock = (c, k) => { const m = new Mesh(new IcosahedronGeometry(.5, 0), mat(c)); m.scale.set(k * rnd(.8, 1.3), k * rnd(.6, 1), k); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.position.y = k * .2; return m; };
const crystal = (c, k) => { const g = new Group(); for (let i = 0; i < 4; i++) { const m = new Mesh(new ConeGeometry(.18, rnd(.7, 1.5), 5), mat(c, {emissive: c, emissiveIntensity: .35})); m.position.set(rnd(-.3, .3), .45, rnd(-.2, .2)); m.rotation.z = rnd(-.45, .45); g.add(m); } g.scale.setScalar(k); return g; };
const pillar = (c, h) => { const g = new Group(), a = new Mesh(new CylinderGeometry(.28, .32, h, 8), mat(c)); a.position.y = h / 2; g.add(a); [0.1, h].forEach(y => { const b = new Mesh(new BoxGeometry(.85, .2, .85), mat(c)); b.position.y = y; g.add(b); }); return g; };
const torch = () => { const g = new Group(), a = new Mesh(new CylinderGeometry(.05, .07, 1.1, 6), mat('#6b4526')); a.position.y = .55; const f = new Mesh(new ConeGeometry(.17, .5, 6), new MeshBasicMaterial({color: '#ffb03c'})); f.position.y = 1.32; f.userData.fire = 1; g.add(a, f); return g; };
const tomb = () => { const g = new Group(), a = new Mesh(new BoxGeometry(.6, .7, .16), mat('#8d93ad')), b = new Mesh(new CylinderGeometry(.3, .3, .16, 12), mat('#8d93ad')); a.position.y = .35; b.position.y = .7; b.rotation.x = Math.PI / 2; g.add(a, b); g.rotation.z = rnd(-.12, .12); return g; };
const shelf = () => { const g = new Group(), a = new Mesh(new BoxGeometry(2, 3, .4), mat('#6b4526')); a.position.y = 1.5; g.add(a); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const h = rnd(.42, .58), m = new Mesh(new BoxGeometry(.17, h, .3), mat(['#c8413c', '#3b78c4', '#3fa66b', '#e0a93f', '#7a5ac8'][(i * 3 + r) % 5])); m.position.set(-.84 + i * .21, .15 + r * .72 + h / 2, .16); g.add(m); } return g; };
const coral = c => { const g = new Group(); for (let i = 0; i < 5; i++) { const h = rnd(.5, 1.2), m = new Mesh(new CylinderGeometry(.05, .11, h, 6), mat(c)); m.position.set(rnd(-.25, .25), h / 2, rnd(-.2, .2)); m.rotation.z = rnd(-.4, .4); g.add(m); } return g; };
const cloud = k => { const g = new Group(), m = new MeshLambertMaterial({color: '#ffffff', transparent: true, opacity: .92}); [[0, 0, .6], [.6, -.1, .45], [-.6, -.1, .42], [.2, .25, .42]].forEach(([x, y, r]) => { const s = new Mesh(new SphereGeometry(r, 10, 8), m); s.position.set(x, y, 0); s.scale.z = .7; g.add(s); }); g.scale.setScalar(k); return g; };
function sky(a, b){ const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, a); g.addColorStop(.75, b); x.fillStyle = g; x.fillRect(0, 0, 4, 128); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
function motes(n, c, area, size){ const p = []; for (let i = 0; i < n; i++) p.push(rnd(-area[0], area[0]), rnd(0, area[1]), rnd(-area[2], 2)); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); const m = new Points(g, new PointsMaterial({color: c, size: size || .07, transparent: true, opacity: .8})); m.userData.motes = area[1]; return m; }

function base(fog, near, far){
  const s = new Scene(); s.fog = new Fog(fog, near, far); s.cam = new PerspectiveCamera(36, 1, .1, 120); s.anim = []; s.fxg = new Group(); s.add(s.fxg, s.cam);
  s.veil = new Mesh(new PlaneGeometry(60, 60), new MeshBasicMaterial({color: '#07051a', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false})); s.veil.position.z = -5; s.veil.renderOrder = 1; s.veil.visible = false; s.cam.add(s.veil);
  s.add(new HemisphereLight('#ffffff', '#8a7f9c', 2.1)); const d = new DirectionalLight('#fff3d6', 2); d.position.set(-4, 8, 6); s.add(d); return s;
}
// ---------- BOSS 競技場
function arena(id, tint){
  const k = OF[id] || 'castle', t = THEME[k], s = base(t.fog, 9, 24); s.kind = 'arena'; s.who = id; s.background = sky(t.sky[0], t.sky[1]);
  const g = new Mesh(new CircleGeometry(16, 40), mat(t.g)); g.rotation.x = -Math.PI / 2; s.add(g);
  const ring = new Mesh(new CylinderGeometry(3.5, 3.8, .24, 28), mat(t.g2)); ring.position.set(.1, -.1, .1); s.add(ring);
  const edge = new Mesh(new TorusGeometry(3.45, .07, 6, 48), mat(tint || '#ffd75e', {emissive: tint || '#ffd75e', emissiveIntensity: .5})); edge.rotation.x = Math.PI / 2; edge.position.set(.1, .04, .1); s.add(edge);
  const put = (o, x, z, y) => { o.position.x = x; o.position.z = z; if (y != null) o.position.y = y; s.add(o); return o; };
  const ringOf = (n, f) => { for (let i = 0; i < n; i++) { const a = Math.PI * (1.02 + .96 * (i + .5) / n), r = rnd(5.4, 8.5); put(f(i), Math.cos(a) * r * 1.15, Math.sin(a) * r * .8); } };
  if (k === 'forest') { ringOf(17, i => tree(['#4fa35a', '#6cbf5f', '#3f8f5a'][i % 3], rnd(1.1, 1.9))); [-3.9, 4.1].forEach(x => put(rock('#9aa8a0', 1), x, -1.4)); s.add(motes(40, '#fff6b0', [7, 4, 7])); }
  if (k === 'castle') { [-6, -3.6, -1.2, 1.2, 3.6, 6].forEach(x => put(pillar('#a59cc0', 4.6), x, -5)); const w = put(new Mesh(new BoxGeometry(18, 5.6, .4), mat('#5d5378')), 0, -6.4, 2.6); w.name = 'wall'; [-3.9, 4].forEach(x => put(torch(), x, -1.6)); [-2.4, 2.4].forEach(x => { const f = put(new Mesh(new PlaneGeometry(1.1, 2.5), mat(tint || '#c8413c', {side: DoubleSide})), x, -6.1, 3.2); f.userData.flag = 1; s.anim.push(f); }); }
  if (k === 'cave') { ringOf(13, i => i % 3 ? rock('#6f7a9a', rnd(1.4, 3)) : crystal(['#5fd0ff', '#b98aff'][i % 2], rnd(1, 1.6))); for (let i = 0; i < 11; i++) { const m = put(new Mesh(new ConeGeometry(rnd(.2, .45), rnd(1, 2.4), 6), mat('#4a5270')), rnd(-7, 7), rnd(-6, -2.6), rnd(4.4, 5)); m.rotation.x = Math.PI; } s.add(motes(30, '#9fe0ff', [6, 4, 6])); }
  if (k === 'grave') { ringOf(11, () => tomb()); [-5, 5.2].forEach(x => put(tree('#39465e', 1.7), x, -4)); const m = put(new Mesh(new SphereGeometry(1.1, 18, 14), new MeshBasicMaterial({color: '#fff3c0', fog: false})), 3.6, -13, 6.2); m.name = 'moon'; s.add(motes(45, '#a8b4ff', [6, 3, 6], .1)); }
  if (k === 'library') { [-6.6, -4.4, -2.2, 0, 2.2, 4.4, 6.6].forEach(x => put(shelf(), x, -5)); [-3.8, 4].forEach(x => put(torch(), x, -1.5)); }
  if (k === 'sea') { ringOf(13, i => i % 2 ? coral(['#ff7a8a', '#ffb03c', '#c98aff'][i % 3]) : rock('#6fa3b0', rnd(.8, 1.7))); const m = motes(60, '#e6fbff', [6, 5, 6], .1); m.userData.rise = 1; s.add(m); }
  if (k === 'lava') { ringOf(12, i => i % 3 ? rock('#5a3338', rnd(1.1, 2.4)) : crystal('#ff7a2c', 1.3)); [[-3, -3.6, 1.5], [3.4, -4.4, 2], [0, -6, 2.4]].forEach(([x, z, r]) => put(Object.assign(new Mesh(new CircleGeometry(r, 18), new MeshBasicMaterial({color: '#ff7a2c'})), {}), x, z, .02).rotation.x = -Math.PI / 2); const m = motes(60, '#ffb03c', [6, 5, 6], .09); m.userData.rise = 1; s.add(m); }
  if (k === 'ice') { ringOf(15, i => i % 2 ? crystal('#8fdcff', rnd(1.2, 2.2)) : tree('#dff3ff', rnd(1, 1.6))); s.add(motes(90, '#ffffff', [7, 5, 7], .09)); }
  s.hero = card(1.75); s.boss = card(2.7); s.hero.position.set(-1.65, .03, 1.15); s.boss.position.set(1.35, .03, -.35); s.hero.rotation.y = .32; s.boss.rotation.y = -.22; s.add(s.hero, s.boss); s.hh = {h: vec(s.hero), b: vec(s.boss)};
  s.look = new Vector3(0, 1.42, 0); s.camAt = asp => new Vector3(0, 2.15, asp > 2.1 ? 5.9 : 6.5); s.size = 1; return s;
}
// ---------- 試煉之塔：繞著塔往上爬
const FH = 1.9, TURN = Math.PI / 2, RAD = 1.75, OUT = 2.95, FL = 30;
const ang = n => n * TURN, spot = (n, side, r) => { const a = ang(n), x = Math.sin(a) * (r || OUT), z = Math.cos(a) * (r || OUT); return new Vector3(x + Math.cos(a) * side, n * FH + .12, z - Math.sin(a) * side); };
function brick(){ const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#8f86a8'; x.fillRect(0, 0, 256, 128); for (let r = 0; r < 4; r++) for (let i = -1; i < 5; i++) { x.fillStyle = ['#b9b0cc', '#aca2c2', '#c3bbd4', '#b1a7c6'][(i * 7 + r * 3 + 21) % 4]; x.fillRect(i * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(4, FL); return t; }
function tower(){
  const s = base('#bfe4f7', 14, 46); s.kind = 'tower'; s.who = 'tower'; s.background = new Color('#8fd0f0');
  const H = FL * FH + .6, body = new Mesh(new CylinderGeometry(RAD, RAD * 1.06, H, 24), new MeshLambertMaterial({map: brick()})); body.position.y = H / 2; s.add(body);
  const roof = new Mesh(new ConeGeometry(RAD * 1.5, 3, 20), mat('#c8413c')); roof.position.y = H + 1.5; s.add(roof);
  const gr = new Mesh(new CircleGeometry(40, 40), mat('#7fc06a')); gr.rotation.x = -Math.PI / 2; s.add(gr); for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), front = Math.sin(a) > -.2 || Math.cos(a) > .3, r = front ? rnd(13, 20) : rnd(5.5, 16), t = tree(['#4fa35a', '#6cbf5f'][i % 2], rnd(1.1, 2));   // 鏡頭前面不種樹，不然第一層會被擋住
    t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); s.add(t); }
  const N = 9, st = new InstancedMesh(new BoxGeometry(.42, .16, .85), mat('#d9c9a8'), FL * N), o = new Object3D(); let k = 0;
  for (let n = 0; n < FL; n++) for (let i = 0; i < N; i++) { const f = .24 + .52 * i / (N - 1), a = ang(n + f); o.position.set(Math.sin(a) * (RAD + .38), (n + (i + 1) / (N + 1)) * FH, Math.cos(a) * (RAD + .38)); o.rotation.y = a; o.updateMatrix(); st.setMatrixAt(k++, o.matrix); } s.add(st);
  const pl = new InstancedMesh(new BoxGeometry(3.7, .22, 2.2), mat('#e9d9b4'), FL + 1), ed = new InstancedMesh(new BoxGeometry(3.8, .1, 2.3), mat('#a8743c'), FL + 1);
  for (let n = 0; n <= FL; n++) { const p = spot(n, 0, OUT - .15); o.position.copy(p); o.position.y -= .11; o.rotation.y = ang(n); o.updateMatrix(); pl.setMatrixAt(n, o.matrix); o.position.y -= .15; o.updateMatrix(); ed.setMatrixAt(n, o.matrix); } s.add(pl, ed);
  const win = new InstancedMesh(new PlaneGeometry(.42, .72), new MeshBasicMaterial({color: '#ffe08a'}), FL); for (let n = 0; n < FL; n++) { const a = ang(n) + .02; o.position.set(Math.sin(a) * (RAD + .06), n * FH + 1.3, Math.cos(a) * (RAD + .06)); o.rotation.y = a; o.updateMatrix(); win.setMatrixAt(n, o.matrix); } s.add(win);
  for (let n = 4; n < FL; n += 5) [-1.65, 1.65].forEach(x => { const t = torch(), p = spot(n, x, OUT - .8); t.position.copy(p); t.scale.setScalar(.9); s.add(t); });
  for (let i = 0; i < 34; i++) { const c = cloud(rnd(.7, 1.8)), a = rnd(0, 6.28), r = rnd(6, 13); c.position.set(Math.cos(a) * r, rnd(9, 34), Math.sin(a) * r); c.lookAt(0, c.position.y, 0); c.userData.drift = rnd(.01, .03); s.add(c); s.anim.push(c); }
  const p = []; for (let i = 0; i < 420; i++) { const a = rnd(0, 6.28), r = rnd(22, 40); p.push(Math.cos(a) * r, rnd(26, 80), Math.sin(a) * r); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); s.stars = new Points(g, new PointsMaterial({color: '#ffffff', size: .22, transparent: true, opacity: 0, fog: false})); s.add(s.stars);
  s.hero = card(1.5); s.boss = card(1.75); s.add(s.hero, s.boss); s.hh = {h: new Vector3(), b: new Vector3()}; s.inn = 1; s.lv = -1; s.fl = 0; s.size = 1; return s;
}
const SKY = [[0, '#8fd0f0'], [8, '#ffd9a8'], [14, '#f2949a'], [20, '#4a3f8f'], [27, '#141a4a'], [31, '#0b0f30']];
function towerAt(f){   // f：現在在第幾層（可以是小數，爬樓梯的時候）
  const a = ang(f), y = f * FH, asp = W.cam.aspect, d = asp > 2.1 ? 7.6 : 8.6; W.look = new Vector3(Math.sin(a) * 1.6, y + 1.02, Math.cos(a) * 1.6); W.pos = new Vector3(Math.sin(a - .2) * d, y + 1.95, Math.cos(a - .2) * d);
  let i = 0; while (i < SKY.length - 2 && f > SKY[i + 1][0]) i++; const [x0, c0] = SKY[i], [x1, c1] = SKY[i + 1]; W.background.set(c0).lerp(new Color(c1), Math.max(0, Math.min(1, (f - x0) / (x1 - x0)))); W.fog.color.copy(W.background); W.stars.material.opacity = Math.max(0, Math.min(1, (f - 13) / 8));
}
function stand(o, n, side){ o.position.copy(spot(n, side)); W.hh[side < 0 ? 'h' : 'b'].copy(o.position); o.rotation.set(0, ang(n) + (side < 0 ? .22 : -.18), 0); o.userData.flip.rotation.set(0, 0, 0); }
function climb(n){   // 爬到第 n 層
  const from = W.lv; W.lv = n; if (from < 0 || RM || n < from) { W.fl = n; stand(W.hero, n, -.95); stand(W.boss, n, .85); W.boss.userData.gone = 0; towerAt(n); return; }
  const h = W.hero, b = W.boss, hops = 7 * (n - from), flown = b.userData.gone; b.userData.gone = 1; const by = b.position.y, f0 = W.fl;
  if (!flown) tw(500, t => { b.position.y = by - t * t * 3; b.userData.flip.rotation.z = -t * 2; }, () => { b.visible = false; }, 'climb');
  tw(1500 * Math.min(2, n - from), t => { const f = f0 + (n - f0) * ease(t); W.fl = f; const a = ang(f), k = Math.min(1, Math.min(t, 1 - t) * 6), side = -.95 * (1 - k); h.position.set(Math.sin(a) * (OUT - .7 * k) + Math.cos(a) * side, f * FH + .14 + Math.abs(Math.sin(t * Math.PI * hops)) * .3, Math.cos(a) * (OUT - .7 * k) - Math.sin(a) * side); h.rotation.y = a + .22; towerAt(f); },
    () => { stand(h, n, -.95); if (W.over === 'win') { b.visible = false; cheer(); return; } b.userData.gone = 0; b.visible = true; stand(b, n, .85); b.userData.flip.scale.set(1, 1, 1); const y = b.position.y; tw(300, t => { b.position.y = y + (1 - t * t) * 3; }, () => { b.position.y = y; land(b, .32); }, 'climb'); }, 'climb');
}
// ---------- 對外
function fit(){ if (!box || !W) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); if (W.kind === 'tower') towerAt(W.fl); else W.pos = W.camAt(w / h); }
function wipe(){ if (W) W.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map && !o.parent?.parent?.userData?.flip) o.material.map.dispose(); o.material.dispose(); } }); tweens.length = 0; W = null; shake = kick = stopT = slowT = veil = 0; slow = 1; cine = null; if (box) box.querySelectorAll('.s3n,.s3w,.s3v,.s3l,.s3cb').forEach(x => x.remove()); if (R) R.domElement.classList.remove('lose'); }
export function mount(el, o){
  snd = o.snd || snd;
  if (!R) { R = new WebGLRenderer({antialias: devicePixelRatio < 2, powerPreference: 'low-power'}); R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.domElement.className = 's3c'; R.domElement.setAttribute('aria-hidden', 'true'); R.domElement.addEventListener('webglcontextlost', () => { stop(); if (o.lost) o.lost(); }); }
  if (box !== el) { box = el; el.prepend(R.domElement); if (ro) ro.disconnect(); ro = new ResizeObserver(fit); ro.observe(el); if (io) io.disconnect(); io = new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; }); io.observe(el); }
  const id = o.tower ? 'tower' : o.id; if (!W || W.who !== id || W.run !== o.run) { wipe(); W = o.tower ? tower() : arena(o.id, o.tint); W.run = o.run; fit(); if (!o.tower) W.cam.position.copy(W.pos).add(new Vector3(RM ? 0 : -5, 2, 2)); }
  sync(o); if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
}
// ===== 特效 =====
// 時間都是「遊戲時間」的毫秒：命中停格、慢動作的時候會一起慢下來。每個動作都掛在 'act' 上，下一題來得太快就整組收掉、回到原位（settle），不會越打越歪。
// 閃光要克制：整個畫面的閃一次攻擊最多一下，不做每秒超過三下的閃爍（光敏感）；設定「減少動態」的人只看到數字。
const act = (ms, fn, end) => { tw(ms, fn, end); fn(0); }, wait = (ms, fn) => tw(ms, () => {}, fn), out = t => 1 - (1 - t) ** 3, V = (x, y, z) => new Vector3(x, y, z), up = (v, y) => v.clone().setY(v.y + y);
const PLAIN = (c, o) => new MeshBasicMaterial(Object.assign({color: c, transparent: true, depthWrite: false, depthTest: false, fog: false, side: DoubleSide}, o));
function put(m, at, ro){ m.position.copy(at); m.renderOrder = ro || 3; W.fxg.add(m); return m; }
function drop(m){ m.removeFromParent(); m.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
const TEX = new Map();
function tex(key, w, h, draw){ if (!TEX.has(key)) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; TEX.set(key, t); if (TEX.size > 90) { const k = TEX.keys().next().value; TEX.get(k).dispose(); TEX.delete(k); } } return TEX.get(key); }
const rgba = (c, a) => { const k = new Color(c); return `rgba(${[k.r, k.g, k.b].map(v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055))).join(',')},${a})`; };
const glowTex = c => tex('g' + c, 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffffff'); g.addColorStop(.22, 'rgba(255,255,255,.95)'); g.addColorStop(.45, rgba(c, .75)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const puffTex = c => tex('f' + c, 64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, rgba(c, .75)); g.addColorStop(.55, rgba(c, .5)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const charTex = (ch, c) => tex('c' + ch + c, 96, 96, x => { x.font = '900 72px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = rgba(c, 1); x.strokeText(ch, 48, 51); x.fillStyle = '#fff'; x.fillText(ch, 48, 51); });
const spr = (map, size, o) => { const m = new Sprite(new SpriteMaterial(Object.assign({map, transparent: true, depthTest: false, depthWrite: false, fog: false}, o))); m.scale.set(size, size, 1); return m; };
function glow(at, c, size, ms, hold){ const m = put(spr(glowTex(c), size), at); act(ms, t => { const k = size * (hold ? 1 : .35 + .65 * out(t)); m.scale.set(k, k, 1); m.material.opacity = hold ? Math.min(1, (1 - t) * 3) : 1 - t * t; }, () => drop(m)); return m; }
function smoke(at, n, c, sp){ for (let i = 0; i < n; i++) { const m = put(spr(puffTex(c || '#cfc6b8'), .5, {opacity: .7}), at), a = rnd(0, 6.28), r = rnd(.5, 1.3) * (sp || 1), y = rnd(.05, .6); act(rnd(380, 620), t => { const k = out(t); m.position.set(at.x + Math.cos(a) * r * k, at.y + y * k, at.z + Math.sin(a) * r * k * .6); const z = .4 + k * .9; m.scale.set(z, z, 1); m.material.opacity = .7 * (1 - t); }, () => drop(m)); } }
function ring(at, c, r, ms, flat, w){ const m = put(new Mesh(new RingGeometry(1 - (w || .16), 1, 44), PLAIN(c, flat ? {depthTest: true} : {})), at); if (flat) { m.rotation.x = -Math.PI / 2; m.position.y += .05; } else m.quaternion.copy(W.cam.quaternion); act(ms, t => { m.scale.setScalar(.15 + r * out(t)); m.material.opacity = 1 - t; }, () => drop(m)); }
function slash(at, c, rot, size, ms, w){   // 月牙形的刀光
  const N = 26, p = [], q = []; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, a = u * 1.35, k = 1 - (w || .2) * Math.cos(u * Math.PI / 2); p.push(Math.sin(a), Math.cos(a), 0, Math.sin(a) * k, Math.cos(a) * k, 0); if (i < N) { const j = i * 2; q.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
  const g = new Group(); [[c, 1.07, 3], ['#ffffff', 1, 3.1]].forEach(([k, z, o]) => { const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.setIndex(q); const m = new Mesh(b, PLAIN(k)); m.scale.setScalar(z); m.renderOrder = o; g.add(m); });
  put(g, at); g.quaternion.copy(W.cam.quaternion); g.rotateZ(rot); g.translateY(-size * .55); g.scale.setScalar(size); act(ms, t => { const a = Math.floor(Math.min(1, t * 2.4) * N) * 6, z = Math.floor(Math.max(0, t * 1.8 - .8) * N) * 6; g.children.forEach(m => { m.geometry.setDrawRange(z, Math.max(0, a - z)); m.material.opacity = Math.min(1, (1 - t) * 2.2); }); }, () => drop(g));
}
function chips(at, colors, n, o){   // 碎片：沿著飛的方向拉長，碰到地會彈
  o = o || {}; const m = put(new InstancedMesh(o.box ? new BoxGeometry(1, 1, 1) : new CylinderGeometry(.5, .5, 1, 4), new MeshBasicMaterial({color: '#ffffff', fog: false, transparent: true}), n), V(0, 0, 0)), P = [], d = new Object3D(), col = new Color(), Y = V(0, 1, 0), fl = o.floor == null ? W.hh.b.y : o.floor, sz = o.sz || .055; m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), e = rnd(-.35, 1.2), s = rnd(.5, 1) * (o.sp || 4.2); P.push({p: at.clone(), v: V(Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s * (o.up || 1), Math.sin(a) * Math.cos(e) * s * (o.box ? .3 : .6)), k: rnd(.6, 1.5), r: rnd(0, 6)}); m.setColorAt(i, col.set(colors[i % colors.length])); }
  let pt = 0; const S = (o.ms || 620) / 1000; act(o.ms || 620, t => { const dt = (t - pt) * S; pt = t; P.forEach((q, i) => { q.v.y -= (o.g == null ? 9 : o.g) * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < fl + .04 && q.v.y < 0) { q.p.y = fl + .04; q.v.y *= -.45; q.v.x *= .7; q.v.z *= .7; } d.position.copy(q.p); if (o.box) d.rotation.set(q.r + t * 9, q.r + t * 7, 0); else d.quaternion.setFromUnitVectors(Y, q.v.clone().normalize()); const z = sz * q.k * (1 - t * t); d.scale.set(z, o.box ? z : z * 5, z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.instanceMatrix.needsUpdate = true; }, () => { drop(m); m.dispose(); });
}
function gather(at, c, ms){ for (let i = 0; i < 16; i++) { const a = rnd(0, 6.28), e = rnd(-.6, 1.4), r = rnd(1.4, 2.6), f = V(at.x + Math.cos(a) * r, at.y + e, at.z + Math.sin(a) * r * .5), m = put(spr(glowTex(c), .3, {opacity: 0}), f), o = rnd(0, .45); act(ms, t => { const k = Math.max(0, Math.min(1, (t - o) / .5)); m.position.lerpVectors(f, at, k * k); m.material.opacity = k > 0 && k < 1 ? 1 : 0; }, () => drop(m)); } }
function pillar3(at, c, r, ms, h, back){ const map = tex('p' + c, 4, 128, x => { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, rgba(c, 0)); g.addColorStop(.6, rgba(c, .75)); g.addColorStop(1, 'rgba(255,255,255,.95)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); }), m = put(new Mesh(new CylinderGeometry(r, r, h || 6, 20, 1, true), PLAIN('#ffffff', {map})), up(at, (h || 6) / 2), back ? 1.55 : 3); act(ms, t => { const k = t < .25 ? out(t * 4) : 1; m.scale.set(k, 1, k); m.material.opacity = t < .6 ? .9 : .9 * (1 - (t - .6) / .4); }, () => drop(m)); }
function circle3(at, c, r, ms){ const map = tex('m' + c, 256, 256, x => { x.translate(128, 128); x.strokeStyle = rgba(c, 1); x.fillStyle = '#fff'; x.lineWidth = 7; [120, 92].forEach(k => { x.beginPath(); x.arc(0, 0, k, 0, 7); x.stroke(); }); x.lineWidth = 4; x.strokeStyle = '#fff'; [0, Math.PI].forEach(o => { x.beginPath(); for (let i = 0; i < 4; i++) x.lineTo(Math.cos(o + i * 2.0944) * 90, Math.sin(o + i * 2.0944) * 90); x.stroke(); }); x.font = '900 22px system-ui'; x.textAlign = 'center'; 'ABCDEFGHIJKL'.split('').forEach((k, i) => { x.save(); x.rotate(i * .5236); x.fillText(k, 0, -99); x.restore(); }); }), m = put(new Mesh(new PlaneGeometry(2, 2), PLAIN('#ffffff', {map, depthTest: true})), up(at, .06), 1.6); m.rotation.x = -Math.PI / 2; act(ms, t => { m.scale.setScalar(r * out(Math.min(1, t * 3))); m.rotation.z = t * 3; m.material.opacity = Math.min(1, (1 - t) * 4); }, () => drop(m)); }
function ribbon(pts, w, c, ms){   // 光束、閃電：面向鏡頭的帶子
  const f = V(0, 0, 1).applyQuaternion(W.cam.quaternion), g = new Group(); [[c, 2.4, 3], ['#ffffff', 1, 3.1]].forEach(([k, z, o]) => { const p = [], q = []; pts.forEach((a, i) => { const d = (pts[i + 1] || a).clone().sub(pts[i - 1] || a).cross(f).normalize().multiplyScalar(w * z); p.push(a.x + d.x, a.y + d.y, a.z + d.z, a.x - d.x, a.y - d.y, a.z - d.z); if (i < pts.length - 1) { const j = i * 2; q.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }); const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.setIndex(q); const m = new Mesh(b, PLAIN(k, {opacity: z > 1 ? .65 : 1})); m.renderOrder = o; m.frustumCulled = false; g.add(m); });
  put(g, V(0, 0, 0)); act(ms, t => { g.children.forEach((m, i) => { m.material.opacity = (i ? 1 : .65) * (1 - t * t); }); }, () => drop(g));
}
function bolt(at, c, ms){ const top = V(at.x + rnd(-1, 1), at.y + 5.5, at.z), p = []; for (let i = 0; i <= 9; i++) { const q = top.clone().lerp(at, i / 9); if (i && i < 9) { q.x += rnd(-.38, .38); q.y += rnd(-.12, .12); } p.push(q); } ribbon(p, .05, c, ms || 300); glow(at, c, 2, 260); }
function spikes(at, c, n, r, ms, o){ o = o || {}; const g = put(new Group(), V(0, 0, 0)), L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(-.3, .3), d = r * rnd(.25, 1), h = rnd(.7, 1.45) * (o.h || 1), m = new Mesh(new ConeGeometry(rnd(.1, .2), h, 5), mat(c, {emissive: c, emissiveIntensity: .4, transparent: true})); m.position.set(at.x + Math.cos(a) * d, at.y, at.z + Math.sin(a) * d * .55); m.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); m.scale.setScalar(.001); m.renderOrder = 2.5; g.add(m); L.push([m, h, rnd(0, .16)]); } act(ms || 620, t => L.forEach(([m, h, d]) => { const k = Math.max(.001, Math.min(1, (t - d) * 7)) * (t > .72 ? Math.max(.001, 1 - (t - .72) / .28) : 1); m.scale.set(1, k, 1); m.position.y = at.y + h * k / 2 - .05; }), () => drop(g)); }
function shot(from, to, m, ms, arc, end, o){   // 飛出去的東西，後面拖一條光
  o = o || {}; put(m, from); m.traverse(x => { x.renderOrder = 3; if (x.material) x.material.transparent = true; }); let q = 0; const p0 = V(0, 0, 0), Y = V(0, 1, 0); act(ms, t => { p0.copy(m.position); m.position.lerpVectors(from, to, o.ease ? t * t : t); m.position.y += Math.sin(t * Math.PI) * (arc || 0); if (o.wave) m.position.y += Math.sin(t * 12 + o.wave) * .22; if (o.point) m.quaternion.setFromUnitVectors(Y, m.position.clone().sub(p0).normalize()); if (o.spin) m.rotation.z += o.spin; if (o.trail && t * ms - q > 34) { q = t * ms; glow(m.position.clone(), o.trail, o.ts || .42, 230); } }, () => { drop(m); if (end) end(); });
}
function rockfall(at, c, kind, cb){ const m = new Mesh(new IcosahedronGeometry(kind === 'big' ? .5 : .3, 0), kind === 'rock' ? mat(c, {transparent: true}) : new MeshBasicMaterial({color: c, fog: false, transparent: true})), f = V(at.x + rnd(1.2, 2.4), at.y + 5.2, at.z - .4); if (kind !== 'rock') m.add(spr(glowTex('#ff7a2c'), kind === 'big' ? 2.6 : 1.7)); shot(f, at, m, 300, 0, () => { ring(V(at.x, W.hh.h.y, at.z), kind === 'rock' ? '#e8dcc8' : '#ffd08a', 1.3, 340, true); chips(at, kind === 'rock' ? [c, '#8a8fa8'] : ['#ffd23f', '#ff7a2c', '#ffffff'], 14, {sz: .08, box: kind === 'rock'}); smoke(V(at.x, W.hh.h.y, at.z), 4, kind === 'rock' ? '#a7a3b5' : '#ff9a4c'); if (cb) cb(); }, {ease: 1, trail: kind === 'rock' ? 0 : '#ff8a2c', ts: kind === 'big' ? .9 : .6, spin: .3}); }

// ---------- 畫面上的字（HTML，比較清楚）
function html(cls, text, ms, at){ if (!box) return null; if (/^s3w/.test(cls)) box.querySelectorAll('.s3w').forEach(x => x.remove()); const s = document.createElement('span'); s.className = cls; s.textContent = text || ''; if (at) { const v = at.clone().project(W.cam); s.style.left = Math.max(12, Math.min(88, (v.x + 1) / 2 * 100)).toFixed(1) + '%'; s.style.top = Math.max(34, Math.min(80, (1 - v.y) / 2 * 100)).toFixed(1) + '%'; } box.appendChild(s); if (ms) setTimeout(() => s.remove(), ms); return s; }
const label = (text, at, cls) => html('s3n ' + (cls || ''), text, 1100, at);
const PRAISE = [[20, 'LEGENDARY!'], [15, 'UNSTOPPABLE!'], [10, 'AMAZING!'], [8, 'AWESOME!'], [5, 'GREAT!'], [3, 'NICE!'], [2, '']];
function combo(n){ const o = box && box.querySelector('.s3cb'); if (n < 2) { if (o) { o.className = 's3cb off'; setTimeout(() => o.remove(), 400); } return; } if (o) o.remove(); const e = html('s3cb k' + (n >= 10 ? 3 : n >= 5 ? 2 : 1)); if (!e) return; e.innerHTML = `<b>${n}</b><i>COMBO</i><em>${PRAISE.find(p => n >= p[0])[1]}</em>`; }

// ---------- 鏡頭、時間
function focus(who, k, ms){ if (RM) return; const m = W.hh[who].clone(); m.y += (who === 'b' ? W.boss : W.hero).userData.h * .5; cine = {p: W.pos.clone().lerp(m, k), l: W.look.clone().lerp(m, Math.min(1, k * 2)), t: ms}; }
const hold = ms => { stopT = Math.max(stopT, ms); }, slowmo = (k, ms) => { slow = k; slowT = ms; };
function home(){ const h = W.hero, b = W.boss; h.position.copy(W.hh.h); h.userData.flip.rotation.set(0, 0, 0); h.userData.flip.scale.set(1, 1, 1); h.userData.sh.visible = true; if (!b.userData.gone) { b.visible = true; b.position.copy(W.hh.b); b.userData.flip.rotation.set(0, 0, 0); b.userData.flip.scale.set(1, 1, 1); } }
function kill(tag){ for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].tag === tag) tweens.splice(i, 1); }
function settle(){   // 上一招還沒演完就答下一題：馬上收乾淨
  kill('act'); W.fxg.children.slice().forEach(drop); stopT = slowT = 0; slow = 1; cine = null; veil = 0; if (W.nx) goUp();
  for (let n = 0; n < 12; n++) { const c = tweens.filter(t => t.tag === 'climb'); if (!c.length) break; c.forEach(t => { const i = tweens.indexOf(t); if (i < 0) return; tweens.splice(i, 1); t.fn(1); if (t.end) t.end(); }); }
  home();
}
function goUp(){ const x = W.nx; if (!x) return; W.nx = null; kill('nx'); climb(Math.min(FL, x.lv)); if (W.over !== 'win') { if (RM) dress(W.boss, x.boss, x.bossKey); else tw(520, () => {}, () => dress(W.boss, x.boss, x.bossKey), 'climb'); } }
function land(o, s){ const p = vec(o); shake = Math.max(shake, s); ring(p, '#fff3d6', 2.2, 420, true); smoke(p, 9, '#e2d8c4', 1.3); o.userData.flip.scale.set(1.25, .72, 1); act(260, t => { const j = Math.sin(t * 9) * (1 - t); o.userData.flip.scale.set(1 + .2 * j, 1 - .25 * j, 1); }, () => o.userData.flip.scale.set(1, 1, 1)); snd('boom', 1); }
function enter(){ if (RM) return; const b = W.boss, y = W.hh.b.y; b.position.y = y + 7; b.userData.flip.rotation.z = .5; tw(520, t => { b.position.y = y + 7 * (1 - t * t); b.userData.flip.rotation.z = .5 * (1 - t); }, () => { b.position.y = y; b.userData.flip.rotation.z = 0; land(b, .55); chips(up(W.hh.b, .1), [W.tint || '#ffd75e', '#ffffff'], 22, {up: 1.5}); }, 'act'); }

// ---------- 命中
function impact(c, p, i, n, text){
  const b = W.boss, u = b.userData, m = up(W.hh.b, u.h * .52).add(V(rnd(-.3, .3), rnd(-.35, .35), .1)), end = i === n - 1, big = p === 2 && end, D = dirs().d;
  hold(big ? 130 : end ? 55 + p * 20 : 28); shake = Math.max(shake, big ? .75 : end ? .26 + p * .14 : .14); kick = Math.max(kick, big ? 1 : end ? .4 + p * .2 : .22); u.flash('#ffffff', big ? 1 : end ? .85 : .28);   // 連續技只有最後一下整張閃白
 
  glow(m, c, big ? 3.9 : end ? 1.7 + p * .6 : 1.1, big ? 420 : 240); ring(m, '#ffffff', big ? 3.4 : 1.1 + p * .4, big ? 520 : 300); chips(m, [c, '#ffffff', '#ffd23f'], big ? 46 : end ? 18 + p * 8 : 8, {sp: big ? 7 : 4.4 + p, sz: big ? .08 : .055});
  if (end && p) { ring(W.hh.b, c, 2.4 + p, 480, true, .1); chips(up(W.hh.b, .1), [W.tint || c, '#d8c7a2'], 10 + p * 8, {box: 1, sz: .13, up: 1.7, ms: 820}); } if (big) { smoke(W.hh.b, 12, '#fff0d8', 1.9); html('s3l', '', 420); }
  const q = b.position.clone().sub(W.hh.b); act(end ? 420 : 110, t => { const k = 1 - t, j = Math.sin(t * Math.PI * 5) * k; if (b.userData.gone) return; b.position.copy(W.hh.b).addScaledVector(q, k).addScaledVector(D, (end ? .3 + p * .22 : .14) * Math.sin(Math.min(1, t * 1.6) * Math.PI) * k); if (big) b.position.y += Math.sin(t * Math.PI) * .9; u.flip.rotation.z = j * (.18 + p * .09); u.flip.scale.set(1 + j * .1, 1 - Math.abs(j) * .18, 1); }, () => { if (!u.gone && end) { u.flip.rotation.z = 0; u.flip.scale.set(1, 1, 1); b.position.copy(W.hh.b); } });
  if (end) { label(text, m, big ? 'crit' : p ? 'hit big' : 'hit'); if (big && W.word) { const w = html('s3w', W.word, 1150); if (w && W.word.length > 8) w.style.fontSize = (18.5 / W.word.length).toFixed(2) + 'rem'; } } snd(big ? 'boom' : 'hit', p);
}
function dirs(){ const d = W.hh.b.clone().sub(W.hh.h).setY(0).normalize(); return {d, side: V(0, 0, 1).applyQuaternion(W.cam.quaternion).setY(0).normalize()}; }
function dash(o, to, ms, arc, end){ const f = vec(o); act(ms, t => { const k = out(t); o.position.lerpVectors(f, to, k); o.position.y += Math.sin(t * Math.PI) * (arc || 0); }, end); }
// 每個職業自己的招式。p＝0 普通、1 連對 3 題以上、2 必殺技。回傳最後一下打中的時間
const MOVES = {
  sword(p, c, hit){ const n = [1, 2, 5][p], h = W.hero, {d} = dirs(), m = up(W.hh.b, .95), t0 = 150, g = p === 2 ? 80 : 105; h.userData.flip.rotation.z = -.2; dash(h, W.hh.b.clone().addScaledVector(d, -1.15).add(V(0, 0, 0)), t0, .3); smoke(W.hh.h, 4, '#e8dcc8', .7); for (let i = 0; i < n; i++) wait(t0 + i * g, () => { slash(m, i % 2 ? '#ffd23f' : c, [-.9, 2.1, .3, 3.4, 0][i], 1.35 + p * .4, 260); hit(i, n); }); const z = t0 + (n - 1) * g; wait(z + 130, () => { h.userData.flip.rotation.z = 0; dash(h, W.hh.h, 230, .5); }); return z; },
  ninja(p, c, hit){ const n = [2, 3, 7][p], h = W.hero, m = up(W.hh.b, .95), g = p === 2 ? 62 : 85; smoke(up(W.hh.h, .5), 8, '#6d6a86', .8); h.userData.flip.scale.set(.001, .001, 1); h.userData.sh.visible = false; for (let i = 0; i < n; i++) wait(150 + i * g, () => { const a = rnd(0, 6.28); slash(m, i % 2 ? '#e2445f' : '#8f97c4', a, 1.4 + p * .25, 210); hit(i, n); }); const z = 150 + (n - 1) * g; wait(z + 140, () => { smoke(up(W.hh.h, .5), 8, '#6d6a86', .8); h.userData.flip.scale.set(1, 1, 1); h.userData.sh.visible = true; }); return z; },
  archer(p, c, hit){ const n = [1, 3, 8][p], g = p === 2 ? 58 : 80; lean(-.16, 180); for (let i = 0; i < n; i++) wait(90 + i * g, () => { const a = new Group(), s = new Mesh(new CylinderGeometry(.045, .045, 1, 5), new MeshBasicMaterial({color: '#ffe9b8', fog: false})), k = new Mesh(new ConeGeometry(.15, .34, 5), new MeshBasicMaterial({color: '#fff3b0', fog: false})); k.position.y = .6; a.add(s, k); const to = up(W.hh.b, rnd(.6, 1.4)); shot(p === 2 ? V(to.x - 2.4 + rnd(-.8, .8), to.y + 4.4, to.z + .3) : up(W.hh.h, .85), to, a, 210, p === 2 ? 0 : .45, () => hit(i, n), {point: 1, trail: c, ts: .34}); snd('whoosh'); }); return 300 + (n - 1) * g; },
  mage(p, c, hit){ const n = [1, 2, 4][p]; circle3(W.hh.b, c, 1.5 + p * .35, 620 + p * 260); lean(-.12, 200); if (!p) { shot(up(W.hh.h, 1.2), up(W.hh.b, 1), spr(glowTex(c), .8), 300, .8, () => hit(0, 1), {trail: c}); return 300; } for (let i = 0; i < n; i++) wait(200 + i * 135, () => { bolt(up(W.hh.b, .3), '#7fe3f2', 280); if (p === 2 && i === n - 1) pillar3(W.hh.b, c, 1.1, 620, 6, 1); snd('zap'); hit(i, n); }); return 200 + (n - 1) * 135; },
  sage(p, c, hit){ return letters(p, c, hit, [3, 5, 9][p]); },
  free(p, c, hit){ return letters(p, '#ffb03c', hit, [2, 4, 9][p]); },
  tamer(p, c, hit){ const n = [1, 2, 4][p], h = W.hero, m = up(W.hh.b, .95); dash(h, W.hh.h.clone().addScaledVector(dirs().d, .7), 140, .35, () => dash(h, W.hh.h, 260, .2)); for (let i = 0; i < n; i++) wait(150 + i * 125, () => { const r = i % 2 ? 2.4 : -.75; [-.5, 0, .5].forEach(k => slash(m.clone().add(V(k, k * .4, 0)), c, r, 1.2 + p * .2, 270, .11)); hit(i, n); }); const z = 150 + (n - 1) * 125; wait(z, () => { const k = put(spr(charTex('🐾', c), .5), up(m, .1)); act(460, t => { const s = .6 + 1.7 * out(t); k.scale.set(s, s, 1); k.material.opacity = 1 - t * t; }, () => drop(k)); }); return z; },
  guardian(p, c, hit){ const h = W.hero, {d} = dirs(), to = W.hh.b.clone().addScaledVector(d, -.95), n = [1, 1, 3][p], sh = put(spr(glowTex('#5fb8e8'), 1.8, {opacity: .8}), up(W.hh.h, .8)); act(300, () => sh.position.copy(up(h.position, .8).addScaledVector(d, .4)), () => drop(sh)); dash(h, to, 210, p === 2 ? 2.2 : .15); for (let i = 0; i < n; i++) wait(210 + i * 190, () => { ring(W.hh.b, '#5fb8e8', 2.4 + p + i * .6, 460, true, .22); if (p) spikes(W.hh.b, '#b9a98c', 7, 1.5, 520, {h: .7}); hit(i, n); if (i < n - 1) dash(h, to, 185, 1.3); }); const z = 210 + (n - 1) * 190; wait(z + 130, () => dash(h, W.hh.h, 260, .5)); return z; },
  detective(p, c, hit){ const n = [1, 2, 4][p], a = up(W.hh.h, 1.1); pillar3(W.hh.b, '#fff3b0', .95 + p * .15, 520 + p * 200, 6, 1); for (let i = 0; i < n; i++) wait(170 + i * 120, () => { const m = up(W.hh.b, rnd(.6, 1.3)); ribbon([a, a.clone().lerp(m, .5), m], .035 + p * .012, '#f2a93c', 240); snd('zap'); hit(i, n); }); return 170 + (n - 1) * 120; },
  bard(p, c, hit){ const n = [2, 4, 9][p], g = p === 2 ? 62 : 80, a = up(W.hh.h, 1); [0, 1, 2].slice(0, p + 1).forEach(i => wait(i * 110, () => ring(a, c, 1.6 + i * .5, 420))); for (let i = 0; i < n; i++) wait(40 + i * g, () => { shot(a, up(W.hh.b, rnd(.6, 1.4)), spr(charTex('♪♫♬'[i % 3], [c, '#7a5ac8', '#e0852f'][i % 3]), .62), 290, .5, () => hit(i, n), {wave: i + 1}); snd('note', i); }); return 330 + (n - 1) * g; },
  alchemist(p, c, hit){ const n = [1, 2, 4][p]; lean(-.2, 200); for (let i = 0; i < n; i++) wait(60 + i * 130, () => { const to = up(W.hh.b, rnd(.4, 1.1)), g = new Group(), k = ['#9be34a', '#5fd0ff', '#ff8adf', '#ffd23f'][i % 4]; g.add(new Mesh(new SphereGeometry(.17, 10, 8), new MeshBasicMaterial({color: k, fog: false})), new Mesh(new CylinderGeometry(.06, .06, .22, 8), new MeshBasicMaterial({color: '#fff', fog: false}))); g.children[1].position.y = .2; shot(up(W.hh.h, 1), to, g, 300, 1.3, () => { glow(to, k, 2.4 + p * .5, 380); smoke(to, 6, k, 1.1); hit(i, n); }, {spin: .35}); }); return 360 + (n - 1) * 130; },
  dragoon(p, c, hit){ const h = W.hero, m = W.hh.b.clone(), n = [1, 1, 3][p]; const f = vec(h); smoke(W.hh.h, 7, '#e8dcc8', 1); act(190, t => { h.position.y = f.y + 6 * out(t); }, () => { h.position.set(m.x - .5, m.y + 6, m.z + .5); }); for (let i = 0; i < n; i++) wait(200 + i * 210, () => { h.position.set(m.x - .5, m.y + 6, m.z + .5); h.userData.flip.rotation.z = -.5; act(130, t => { h.position.y = m.y + 6 * (1 - t * t) + .1; }, () => { pillar3(m, '#ff9d3c', .5 + p * .25, 380, 6, 1); ring(m, '#ff9d3c', 2.5 + p, 460, true, .2); if (p) spikes(m, '#ff7a2c', 8, 1.5, 560); hit(i, n); }); }); const z = 330 + (n - 1) * 210; wait(z + 150, () => { h.userData.flip.rotation.z = 0; dash(h, W.hh.h, 300, 1); }); return z; }
};
function lean(a, ms){ const f = W.hero.userData.flip; act(ms, t => { f.rotation.z = a * Math.sin(t * Math.PI); f.scale.set(1 + .06 * Math.sin(t * Math.PI), 1, 1); }, () => { f.rotation.z = 0; f.scale.set(1, 1, 1); }); }
function letters(p, c, hit, max){   // 用剛剛答對的單字當子彈：字母一個一個飛出去
  const w = ((W.word || '').replace(/[^A-Za-z]/g, '') || 'ABC').slice(0, max).split(''), n = w.length, a = up(W.hh.h, 1.25), g = Math.min(80, 420 / n), r = p === 2 ? .85 : .4; lean(-.14, 220);
  w.forEach((ch, i) => { const s = spr(charTex(ch, c), .01), q = a.clone().add(V((i - (n - 1) / 2) * Math.min(.34, 2.2 / n), .35 + Math.sin(i / Math.max(1, n - 1) * Math.PI) * r * .4, .2)); put(s, q); act(120 + i * g, t => { const k = .62 * out(Math.min(1, t * 3)); s.scale.set(k, k, 1); }, () => { drop(s); shot(q, up(W.hh.b, rnd(.6, 1.4)), spr(charTex(ch, c), .62), 210, .35, () => hit(i, n), {trail: n < 6 || i % 2 ? c : 0, ts: .36}); }); });
  return 330 + (n - 1) * g;
}
// 牠的反擊：每種場景不一樣
const BITE = {
  forest(c){ spikes(W.hh.h, '#4fa35a', 11, .8, 640); chips(up(W.hh.h, .4), ['#6cbf5f', '#b6e37a'], 20, {sp: 3.4}); }, castle(c){ [0, 1, 2].forEach(i => wait(i * 70, () => shot(up(W.hh.b, 1 + i * .3), up(W.hh.h, .5 + i * .35), spr(glowTex('#9a5cff'), .75), 210, .5 - i * .4, null, {trail: '#7a3fd0'}))); wait(200, () => bolt(W.hh.h.clone(), '#c79bff', 260)); },
  cave(){ [[0, 0], [-.6, 90], [.55, 150]].forEach(([x, t]) => wait(t, () => rockfall(up(W.hh.h, .3).add(V(x, 0, .1)), '#6f7a9a', 'rock'))); }, grave(){ [0, 1, 2, 3].forEach(i => wait(i * 55, () => shot(up(W.hh.b, 1.3).add(V(rnd(-1, 1), rnd(-.2, .8), 0)), up(W.hh.h, .5 + i * .2), spr(charTex('👻', '#5f5ab5'), .62), 250, .9 - i * .5, null, {trail: '#a8b4ff'}))); },
  sea(){ [0, 1, 2].forEach(i => wait(i * 80, () => { const q = W.hh.b.clone().lerp(W.hh.h, .4 + i * .3); spikes(q, '#5fd0ff', 7, .5 + i * .1, 520, {h: 1.1}); chips(up(q, .4), ['#e6fbff', '#5fd0ff'], 14, {up: 1.6, sz: .07}); })); }, lava(){ [[-.5, 0], [.5, 80], [0, 170]].forEach(([x, t], i) => wait(t, () => rockfall(up(W.hh.h, .3).add(V(x, 0, .1)), '#ffd23f', i === 2 ? 'big' : 'fire'))); },
  ice(){ [0, 1, 2, 3].forEach(i => wait(i * 60, () => spikes(W.hh.b.clone().lerp(W.hh.h, .28 + i * .24), '#a9e6ff', 5 + i, .35 + i * .13, 640 - i * 60, {h: .8 + i * .16}))); }, library(){ [0, 1, 2, 3].forEach(i => wait(i * 55, () => shot(up(W.hh.b, 1.2), up(W.hh.h, .5 + i * .2), spr(charTex('XYZ?'[i], '#c8413c'), .6), 240, .8 - i * .4))); }
};
function strike(o, text){
  const b = W.boss, h = W.hero, {d} = dirs(), p = o.lose ? 2 : 1, k0 = OF[o.boss || W.who] || 'castle', z = k0 === 'cave' || k0 === 'lava' ? 480 : 380, th = BITE[k0]; veil = .3 + p * .16;   // 從天上掉下來的要多等一下才砸到
  snd('roar', p); b.userData.flash('#ff3b30', .55);
  act(180, t => { b.userData.flip.scale.set(1 + .16 * t, 1 + .12 * t, 1); b.position.copy(W.hh.b); b.position.y += .55 * Math.sin(t * Math.PI / 2); }, () => { th(); const f = vec(b); act(200, t => { b.position.lerpVectors(f, W.hh.b, t * t).addScaledVector(d, -.5 * Math.sin(t * Math.PI)); b.userData.flip.scale.set(1.16 - .16 * t, 1.12 - .12 * t, 1); }, () => { b.position.copy(W.hh.b); b.userData.flip.scale.set(1, 1, 1); ring(W.hh.b, W.tint || '#ff8a5c', 1.8, 320, true); }); });
  wait(z, () => { const m = up(W.hh.h, .85); if (o.block) { dome(); hold(60); shake = .3; ring(m, '#8fd3f4', 1.9, 420); chips(m, ['#8fd3f4', '#ffffff'], 24); label(text, m, ''); snd('block'); return; }
    hold(o.lose ? 130 : 70); shake = o.lose ? .9 : .6; kick = .5; h.userData.flash('#ff3b30', 1); glow(m, '#ff5a4c', 2.4 + p * .5, 320); chips(m, ['#ff5a6e', '#ffffff', '#ffb03c'], 26, {sp: 5}); html('s3v', '', 620); label(text, m, 'no'); snd('hit', 1);
    if (o.lose) return; act(520, t => { const k = 1 - t; h.position.copy(W.hh.h).addScaledVector(d, -.55 * Math.sin(Math.min(1, t * 1.5) * Math.PI) * k); h.position.y += Math.max(0, Math.sin(t * Math.PI * 1.4)) * .55 * k; h.userData.flip.rotation.z = Math.sin(t * Math.PI * 3) * .42 * k; }, () => { h.position.copy(W.hh.h); h.userData.flip.rotation.z = 0; }); });
  wait(z + 260, () => { veil = 0; }); return z;
}
function dome(){ const m = put(spr(glowTex('#7fd4ff'), 2.4, {opacity: .7}), up(W.hh.h, .8)); act(420, t => { const k = 2.4 + .5 * out(t); m.scale.set(k, k, 1); m.material.opacity = .75 * (1 - t); }, () => drop(m)); ring(up(W.hh.h, .8), '#c9f0ff', 1.35, 420, false, .08); }
function ko(){   // 最後一擊：慢動作 → 連環爆 → 飛走
  const b = W.boss, u = b.userData, twr = W.kind === 'tower'; slowmo(.22, 520); u.gone = 1; const at = vec(b), m = up(at, u.h * .5), r = dirs(); [0, 130, 260].forEach((t, i) => wait(t, () => { const q = m.clone().add(V(rnd(-.7, .7), rnd(-.6, .6), .2)); glow(q, ['#ffb03c', '#ff7a5c', '#ffd23f'][i], 2.6, 360); chips(q, ['#ffd23f', '#ff7a2c', '#ffffff'], 18, {sp: 5.5}); smoke(q, 4, '#ffd9a8', 1); shake = Math.max(shake, .4); snd('boom', 1); }));
  act(300, t => { u.flip.rotation.z = Math.sin(t * 22) * .13; b.position.copy(at); }, () => { snd('ko'); html('s3w ko', twr ? 'CLEAR!' : 'K.O.!', 1500); ring(at, '#ffd23f', 4, 560, true, .12); const to = at.clone().addScaledVector(r.side, twr ? -1 : -13).addScaledVector(r.d, twr ? 7 : 6).setY(at.y + (twr ? 1.5 : 7)); act(620, t => { b.position.lerpVectors(at, to, t); if (twr) b.position.y += Math.sin(t * Math.PI) * 1.6 - t * t * 5; u.flip.rotation.z = -t * 14; const k = 1 - t * (twr ? .3 : .85); u.flip.scale.set(k, k, 1); u.sh.visible = false; }, () => { b.visible = false; u.sh.visible = true; if (!twr) { glow(vec(b), '#ffffff', 2.2, 420); } veil = 0; if (twr && W.nx) goUp(); else cheer(); }); });
  return 1250;
}
function cheer(){ const h = W.hero; [0, 1, 2].forEach(i => tw(i * 420 + 10, () => {}, () => { const y = h.position.y; chips(up(h.position, 1).add(V(rnd(-1.4, 1.8), rnd(.3, 1.1), 0)), ['#ff5a7a', '#ffd23f', '#5fb8e8', '#6fd38f', '#b98aff'], 34, {box: 1, sz: .1, up: 1.5, g: 5, ms: 1300}); tw(380, t => { h.position.y = y + Math.sin(t * Math.PI) * .8; h.userData.flip.rotation.y = i === 2 ? t * 6.283 : 0; }, () => { h.position.y = y; h.userData.flip.rotation.y = 0; }, 'end'); }, 'end')); }
function finish(){ if (!W.over || W.ended) return; W.ended = 1; kill('end'); if (W.over === 'win') { if (RM) W.boss.visible = false; else if (!W.boss.userData.gone) ko(); return; } if (W.over !== 'lose') return;
  const f = W.hero.userData.flip; slowmo(.4, 300); tw(700, t => { f.rotation.x = -Math.PI / 2 * .96 * t * t; }, () => { if (RM) return; smoke(W.hh.h, 8, '#cfc6b8', 1); shake = .3; }, 'end'); if (R) R.domElement.classList.add('lose'); snd('lose'); }
export function sync(o){
  if (!W) return; dress(W.hero, o.hero, o.heroKey); W.tint = o.tint; W.size = o.size || 1; const rage = !!o.rage && !o.over; if (rage && !W.rage && !RM && W.kind === 'arena') W.roar = 1; W.rage = rage;
  if (o.over && !W.over) { W.over = o.over; tw(420, () => {}, finish, 'end'); }   // 平常由 fx() 接手，這只是保險
  if (o.tower && W.lv < 0) { climb(Math.min(FL, o.lv)); if (!RM) W.cam.position.copy(W.pos).add(new Vector3(0, 12, 6)); dress(W.boss, o.boss, o.bossKey); }
  else if (o.tower && W.lv !== o.lv) { W.nx = {lv: o.lv, boss: o.boss, bossKey: o.bossKey}; tw(90, () => {}, goUp, 'nx'); }   // 等最後一擊演完再往上爬
  else if (!W.nx && !W.boss.userData.gone) dress(W.boss, o.boss, o.bossKey);
}
// k：hit 打中、tap 答對但沒傷害、guard 舉盾、bite 被打、block 擋住。o：{job, run 連對, big 這一下有特別效果, boss, word 剛答的字}。回傳大概要演多久（毫秒）
export function fx(k, text, o){
  if (!W || !W.hero.visible) return 0; o = o || {}; const kl = !!W.nx || W.over === 'win', lose = W.over === 'lose', nx = W.nx; W.nx = null; kill('nx'); settle(); W.nx = nx; if (nx) tw(9000, () => {}, goUp, 'nx'); kill('end');
  W.word = /^[A-Za-z][A-Za-z' -]{1,13}$/.test(o.word || '') ? o.word : ''; const good = k === 'hit' || k === 'tap'; combo(good || k === 'guard' ? o.run || 0 : 0);
  if (RM) { label(text, up(good ? W.hh.b : W.hh.h, 1), good ? 'hit' : 'no'); if (nx) goUp(); finish(); return 0; }
  if (k === 'guard') { dome(); label(text, up(W.hh.h, .9), ''); snd('block'); return 500; }
  if (!good) { const z = strike({lose, block: k === 'block', boss: o.boss}, text); if (lose) wait(z + 90, finish); return z + 500; }
  if (o.back) dome();
  const p = kl || o.big || (o.run && o.run % 5 === 0) ? 2 : o.run >= 3 ? 1 : 0, C = {sword: '#ff6a4c', archer: '#6fd38f', mage: '#a86bff', sage: '#4f9cf0', tamer: '#ff9d3c', guardian: '#5fb8e8', ninja: '#8f97c4', detective: '#f2c94c', bard: '#ff7ac0', alchemist: '#7fe06a', dragoon: '#ff9d3c'}, job = MOVES[o.job] ? o.job : 'free', c = C[job] || '#ffb03c';
  const go = () => { const last = MOVES[job](p, c, (i, n) => { impact(c, p, i, n, text); if (i === n - 1 && kl) { if (W.over === 'win') W.ended = 1; ko(); } }); if (lose) wait(last + 500, finish); if (!kl) wait(last + 240, () => { veil = 0; cine = null; if (W.roar) { W.roar = 0; roar(); } }); return last; };
  if (p < 2) { veil = .22 + p * .16; snd('whoosh'); return go() + 520; }   // 連對還少的時候動作短，不擋下一題
  veil = .74; snd('charge'); const a = W.hh.h, h = W.hero; focus('h', .42, 430); circle3(a, c, 1.15, 560); pillar3(a, c, .62, 520, 4, 1); gather(up(a, .8), c, 430); html('s3l soft', '', 430); act(430, t => { h.position.y = a.y + .35 * out(t); h.userData.flip.rotation.z = Math.sin(t * 40) * .02; }, () => { h.position.copy(a); h.userData.flip.rotation.z = 0; h.userData.flash('#ffffff', .8); focus('b', .15, 1300); go(); }); return 1080 + (kl ? 1500 : 420);
}
function roar(){ const b = W.boss, u = b.userData; if (u.gone) return; snd('roar', 2); label('RAGE!', up(W.hh.b, u.h * .8), 'no'); u.flash('#ff3b30', .8); shake = .55; [0, 120, 240].forEach(t => wait(t, () => ring(up(W.hh.b, u.h * .5), '#ff5a3c', 2.4 + t / 200, 420))); act(520, t => { const j = 1 + .2 * Math.sin(t * Math.PI); u.flip.scale.set(j, j, 1); u.flip.rotation.z = Math.sin(t * 40) * .05 * (1 - t); }, () => { u.flip.scale.set(1, 1, 1); u.flip.rotation.z = 0; }); }
export function stop(){ cancelAnimationFrame(raf); raf = 0; wipe(); if (R) R.domElement.remove(); if (io) io.disconnect(); if (ro) ro.disconnect(); io = ro = box = null; }
export const stat = () => W && {kind: W.kind, id: W.who, lv: W.lv, rage: !!W.rage, gone: !!W.boss.userData.gone, tw: tweens.length, fx: W.fxg.children.length, veil, slow, over: W.over || '', hp: W.hero.position.toArray().map(v => +v.toFixed(2)), bp: W.boss.position.toArray().map(v => +v.toFixed(2)), calls: R.info.render.calls, tris: R.info.render.triangles, frames: T, hero: W.hero.visible, boss: W.boss.visible, size: [R.domElement.width, R.domElement.height]};

function loop(now){
  raf = requestAnimationFrame(loop); if (!W || !box || document.hidden || !vis) { last = now; return; }
  const busy = tweens.length || shake > .01 || kick > .01 || cine || stopT > 0 || Math.abs(W.veil.material.opacity - veil) > .01, dt = last ? Math.min(.05, (now - last) / 1000) : .016; if (!busy && now - last < 30) return;   // 沒動作的時候一秒 30 張就好，省電
  last = now; T++;
  let g = dt * slow; if (stopT > 0) { stopT -= dt * 1000; g = dt * .04; } if (slowT > 0) { slowT -= dt * 1000; if (slowT <= 0) slow = 1; }
  for (const w of tweens.slice()) { if (!tweens.includes(w)) continue; w.t = Math.min(1, w.t + g * 1000 / w.ms); w.fn(w.t); if (w.t >= 1) { const i = tweens.indexOf(w); if (i >= 0) tweens.splice(i, 1); if (w.end) w.end(); if (!W) return; } }
  const s = now / 1000, H = W.hero.userData, B = W.boss.userData, c = W.cam, fast = 1 - Math.exp(-dt * 11);
  [H, B].forEach(u => { const f = u.U.flash; if (f.value > .01) f.value *= Math.exp(-g * 11); else f.value = 0; });
  if (!RM && !W.over && !busy) { H.flip.scale.y = 1 + Math.sin(s * 2.4) * .014; B.flip.scale.y = 1 + Math.sin(s * (W.rage ? 5 : 2) + 1) * (W.rage ? .035 : .022); B.flip.rotation.y = Math.sin(s * .9) * .1; }
  const z = W.boss.scale.x + (W.size - W.boss.scale.x) * .1; W.boss.scale.setScalar(z);
  if (W.rage && !RM && !W.aura) { W.aura = new Group(); const a = spr(glowTex('#ff3b20'), 4.4, {opacity: .5}); a.position.set(0, B.h * .5, -.3); a.renderOrder = 1.4; const e = motes(22, '#ff8a3c', [1.1, 2.6, .6], .1); e.userData.rise = 1; e.renderOrder = 1.7; W.aura.add(a, e); W.boss.add(W.aura); }   // 剩不到三成五的血：身上冒火
  if (W.aura) { W.aura.visible = !!W.rage && !B.gone; const a = W.aura.children[0]; a.material.opacity = .42 + Math.sin(s * 5) * .16; a.scale.setScalar(4.3 + Math.sin(s * 5) * .35); }
  if (!RM) W.traverse(o => { const u = o.userData; if (u.fire) o.scale.set(1 + Math.sin(s * 13 + o.id) * .12, 1 + Math.sin(s * 9 + o.id) * .2, 1); if (u.flag) o.rotation.y = Math.sin(s * 1.6 + o.id) * .16; if (u.drift) { const p = o.position, a = u.drift * dt, x = p.x; p.x = x * Math.cos(a) - p.z * Math.sin(a); p.z = x * Math.sin(a) + p.z * Math.cos(a); } if (u.motes) { const a = o.geometry.attributes.position; for (let i = 1; i < a.array.length; i += 3) { a.array[i] += dt * (u.rise ? .7 : -.35); if (a.array[i] < 0) a.array[i] = u.motes; if (a.array[i] > u.motes) a.array[i] = 0; } a.needsUpdate = true; } });
  const vm = W.veil.material; vm.opacity += ((RM ? 0 : veil) - vm.opacity) * fast; W.veil.visible = vm.opacity > .015;
  if (cine) { cine.t -= dt * 1000 * slow; if (cine.t <= 0) cine = null; }
  const to = (cine ? cine.p : W.pos).clone(), lk = cine ? cine.l : W.look; if (!W.lk) W.lk = W.look.clone(); W.lk.lerp(lk, RM || (W.kind === 'tower' && !cine) ? 1 : fast); if (!RM && W.kind === 'arena') { to.x += Math.sin(s * .35) * .5; to.y += Math.sin(s * .5) * .08; }
  if (!W.cp) W.cp = c.position.clone(); W.cp.lerp(to, RM ? 1 : 1 - Math.exp(-dt * (cine ? 9 : W.kind === 'tower' ? 5 : 3.2))); c.position.copy(W.cp); if (shake > .01 && !RM) { c.position.x += rnd(-1, 1) * shake * .2; c.position.y += rnd(-1, 1) * shake * .2; shake *= Math.exp(-dt * 6.5); } else shake = 0;
  const fov = 36 - (RM ? 0 : kick * 7); kick = kick > .01 ? kick * Math.exp(-dt * 7) : 0; if (Math.abs(c.fov - fov) > .02) { c.fov = fov; c.updateProjectionMatrix(); }
  c.lookAt(W.lk); R.render(W, c);
}
