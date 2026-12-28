// 3D 立體書舞台（試玩版）。原始檔在 tools/stage3d/，用 build.sh 打包成 docs/stage3d.js，不要直接改 docs 那一份。
// 角色和 BOSS 沿用 avatar.js 的圖（SVG），做成有白邊、有厚度的紙片站在 3D 場景裡，所以造型、道具、心情全部照用，不用另外做模型。
// 只負責畫面：規則、血量、計分都在 index.html，這裡壞掉或載不到，就回到原本的 2D。
import {Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, InstancedMesh, Object3D, Color, Fog, Vector3, CanvasTexture, SRGBColorSpace, RepeatWrapping, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, IcosahedronGeometry, CircleGeometry, TorusGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, HemisphereLight, DirectionalLight, PointLight, DoubleSide} from 'three';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const THEME = {
  forest: {sky: ['#7cc7ee', '#e6f6d8'], fog: '#cfeccb', g: '#7fc06a', g2: '#5f9f52'}, castle: {sky: ['#2a2150', '#8a5f9e'], fog: '#5a4580', g: '#8b83a0', g2: '#6a6284'}, cave: {sky: ['#141a2e', '#3f4a6e'], fog: '#2b3350', g: '#5b6480', g2: '#454d68'},
  grave: {sky: ['#161b45', '#5f5ab5'], fog: '#3c3d80', g: '#4f6a6a', g2: '#3c5353'}, library: {sky: ['#4a2f22', '#a8713f'], fog: '#7a4f30', g: '#a8743c', g2: '#8a5a2c'}, sea: {sky: ['#0b4f86', '#5fd0e0'], fog: '#2f93b8', g: '#ecd9a0', g2: '#d3bb7c'},
  lava: {sky: ['#2b0f18', '#d0552a'], fog: '#7a2c22', g: '#4a3034', g2: '#33202a'}, ice: {sky: ['#3a7fc4', '#e6f6ff'], fog: '#bfe3f7', g: '#eef8ff', g2: '#c6e2f4'}
};
const OF = {slime: 'forest', puffcap: 'forest', mindfox: 'forest', treant: 'forest', mimic: 'castle', tumbler: 'castle', wizard: 'castle', chaos: 'castle', golem: 'cave', echobat: 'cave', spider: 'cave', memghost: 'grave', shadow: 'grave', bookworm: 'library', puffer: 'sea', kraken: 'sea', rhino: 'lava', hydra: 'lava', icedragon: 'ice'};
const mat = (c, o) => new MeshLambertMaterial(Object.assign({color: c, flatShading: true}, o)), rnd = (a, b) => a + Math.random() * (b - a), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
let R = null, W = null, box = null, raf = 0, last = 0, T = 0, vis = true, io = null, ro = null, shake = 0;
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
  const front = new Mesh(geo, new MeshBasicMaterial({transparent: true, alphaTest: .4, side: DoubleSide})), side = new MeshBasicMaterial({color: '#d8c7a2', alphaTest: .5, side: DoubleSide}), L = [];
  for (let i = 1; i <= 5; i++) { const m = new Mesh(geo, side); m.position.z = -i * .016; flip.add(m); L.push(m); } flip.add(front);
  const sh = new Mesh(new CircleGeometry(.5, 24), new MeshBasicMaterial({color: '#000', transparent: true, opacity: .28, depthWrite: false})); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; g.add(sh); g.visible = false;
  g.userData = {flip, h, key: '', set(c){ front.material.map = side.map = c.t; front.material.needsUpdate = side.needsUpdate = true; const H = this.h; [front, ...L].forEach(m => { m.scale.set(H * c.ar, H, 1); m.position.y = -c.foot * H; }); sh.scale.set(H * c.ar * .8, H * .28, 1); g.visible = true; }};
  return g;
}
async function dress(g, svg, key){ if (!svg || g.userData.key === key) return; g.userData.key = key; try { const c = await cut(svg, key); if (g.userData.key === key) g.userData.set(c); } catch (e) { g.userData.key = ''; } }

// ---------- 動作
function tw(ms, fn, end){ tweens.push({t: 0, ms, fn, end}); }
const vec = (o) => o.position.clone();
function pop(at, colors, n, up){   // 碎片
  const p = [], c = [], v = [], col = new Color(); for (let i = 0; i < n; i++) { p.push(at.x, at.y, at.z); col.set(colors[i % colors.length]); c.push(col.r, col.g, col.b); const a = Math.random() * 6.28, s = rnd(.8, 3); v.push(Math.cos(a) * s, rnd(.5, 3) * (up || 1), Math.sin(a) * s * .6); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3));
  const m = new Points(g, new PointsMaterial({size: .13, vertexColors: true, transparent: true})), a = g.attributes.position; W.add(m); let pt = 0;
  tw(900, t => { const dt = (t - pt) * .9; pt = t; for (let i = 0; i < n; i++) { v[i * 3 + 1] -= 5 * dt; a.array[i * 3] += v[i * 3] * dt; a.array[i * 3 + 1] += v[i * 3 + 1] * dt; a.array[i * 3 + 2] += v[i * 3 + 2] * dt; } a.needsUpdate = true; m.material.opacity = 1 - t; }, () => { m.removeFromParent(); g.dispose(); m.material.dispose(); });
}
function label(text, at, cls){   // 傷害數字：畫在 HTML 上，字才清楚
  const v = at.clone().project(W.cam), s = document.createElement('span'); s.className = 's3n ' + (cls || ''); s.textContent = text; s.style.left = ((v.x + 1) / 2 * 100).toFixed(1) + '%'; s.style.top = ((1 - v.y) / 2 * 100).toFixed(1) + '%'; box.appendChild(s); setTimeout(() => s.remove(), 1100);
}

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
  const s = new Scene(); s.fog = new Fog(fog, near, far); s.cam = new PerspectiveCamera(36, 1, .1, 120); s.fires = []; s.anim = [];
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
  s.hero = card(1.75); s.boss = card(2.7); s.hero.position.set(-1.65, .03, 1.15); s.boss.position.set(1.35, .03, -.35); s.hero.rotation.y = .32; s.boss.rotation.y = -.22; s.add(s.hero, s.boss); s.home = [vec(s.hero), vec(s.boss)];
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
  s.hero = card(1.5); s.boss = card(1.75); s.add(s.hero, s.boss); s.lv = -1; s.fl = 0; s.size = 1; return s;
}
const SKY = [[0, '#8fd0f0'], [8, '#ffd9a8'], [14, '#f2949a'], [20, '#4a3f8f'], [27, '#141a4a'], [31, '#0b0f30']];
function towerAt(f){   // f：現在在第幾層（可以是小數，爬樓梯的時候）
  const a = ang(f), y = f * FH, asp = W.cam.aspect, d = asp > 2.1 ? 7.6 : 8.6; W.look = new Vector3(Math.sin(a) * 1.6, y + 1.02, Math.cos(a) * 1.6); W.pos = new Vector3(Math.sin(a - .2) * d, y + 1.95, Math.cos(a - .2) * d);
  let i = 0; while (i < SKY.length - 2 && f > SKY[i + 1][0]) i++; const [x0, c0] = SKY[i], [x1, c1] = SKY[i + 1]; W.background.set(c0).lerp(new Color(c1), Math.max(0, Math.min(1, (f - x0) / (x1 - x0)))); W.fog.color.copy(W.background); W.stars.material.opacity = Math.max(0, Math.min(1, (f - 13) / 8));
}
function stand(o, n, side){ o.position.copy(spot(n, side)); o.rotation.set(0, ang(n) + (side < 0 ? .22 : -.18), 0); o.userData.flip.rotation.set(0, 0, 0); }
function climb(n){   // 爬到第 n 層
  const from = W.lv; W.lv = n; if (from < 0 || RM || n < from) { W.fl = n; stand(W.hero, n, -.95); stand(W.boss, n, .85); towerAt(n); return; }
  const h = W.hero, b = W.boss, hops = 7 * (n - from); b.userData.gone = 1; const by = b.position.y, f0 = W.fl;
  tw(500, t => { b.position.y = by - t * t * 3; b.userData.flip.rotation.z = -t * 2; });
  tw(1700 * Math.min(2, n - from), t => { const f = f0 + (n - f0) * ease(t); W.fl = f; const a = ang(f), k = Math.min(1, Math.min(t, 1 - t) * 6), side = -.95 * (1 - k); h.position.set(Math.sin(a) * (OUT - .7 * k) + Math.cos(a) * side, f * FH + .14 + Math.abs(Math.sin(t * Math.PI * hops)) * .3, Math.cos(a) * (OUT - .7 * k) - Math.sin(a) * side); h.rotation.y = a + .22; towerAt(f); },
    () => { stand(h, n, -.95); b.userData.gone = 0; stand(b, n, .85); const y = b.position.y; tw(420, t => { b.position.y = y + (1 - t) * (1 - t) * 2.4; }, () => { b.position.y = y; shake = .25; }); });
}

// ---------- 對外
function fit(){ if (!box || !W) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); W.cam.aspect = w / h; W.cam.updateProjectionMatrix(); if (W.kind === 'tower') towerAt(W.fl); else W.pos = W.camAt(w / h); }
function wipe(){ if (W) W.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map && !o.parent?.parent?.userData?.flip) o.material.map.dispose(); o.material.dispose(); } }); tweens.length = 0; W = null; }
export function mount(el, o){
  if (!R) { R = new WebGLRenderer({antialias: devicePixelRatio < 2, powerPreference: 'low-power'}); R.setPixelRatio(Math.min(devicePixelRatio, 1.75)); R.domElement.className = 's3c'; R.domElement.setAttribute('aria-hidden', 'true'); R.domElement.addEventListener('webglcontextlost', () => { stop(); if (o.lost) o.lost(); }); }
  if (box !== el) { box = el; el.prepend(R.domElement); if (ro) ro.disconnect(); ro = new ResizeObserver(fit); ro.observe(el); if (io) io.disconnect(); io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(el); }
  const id = o.tower ? 'tower' : o.id; if (!W || W.who !== id || W.run !== o.run) { wipe(); W = o.tower ? tower() : arena(o.id, o.tint); W.run = o.run; fit(); if (!o.tower) W.cam.position.copy(W.pos).add(new Vector3(RM ? 0 : -5, 2, 2)); }
  sync(o); if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
}
export function sync(o){
  if (!W) return; dress(W.hero, o.hero, o.heroKey); if (!W.boss.userData.gone || !W.boss.userData.key) dress(W.boss, o.boss, o.bossKey); else setTimeout(() => W && dress(W.boss, o.boss, o.bossKey), 520);
  if (o.tower && W.lv !== o.lv) { const first = W.lv < 0; climb(Math.min(FL, o.lv)); if (first && !RM) { W.cam.position.copy(W.pos).add(new Vector3(0, 12, 6)); } }
  W.size = o.size || 1; W.over = o.over || '';
  if (W.over && !W.ended) { W.ended = 1; const L = W.over === 'lose' ? W.hero : W.boss, f = L.userData.flip; if (!(W.kind === 'tower' && W.over === 'win')) setTimeout(() => tw(650, t => { f.rotation.x = -Math.PI / 2 * .96 * t * t; }, () => { shake = .35; }), 450); if (W.over === 'win') { const at = vec(W.hero); at.y += 1.2; for (let i = 0; i < 4; i++) setTimeout(() => W && pop(at.clone().add(new Vector3(rnd(-1.5, 1.5), rnd(0, 1), 0)), ['#ff5a7a', '#ffd23f', '#5fb8e8', '#6fd38f'], 40, 1.6), 500 + i * 260); } }
}
export function fx(k, text){   // hit 打中、bite 被打、block 擋住
  if (!W || !W.hero.visible) return; const h = W.hero, b = W.boss, hp = vec(h), bp = vec(b), mid = bp.clone(); mid.y += b.userData.h * .5; const me = hp.clone(); me.y += .8;
  if (b.userData.gone) return;
  if (k === 'hit') {
    const dir = bp.clone().sub(hp), ball = new Mesh(new SphereGeometry(.16, 12, 10), new MeshBasicMaterial({color: '#fff3b0'})), halo = new Mesh(new SphereGeometry(.3, 12, 10), new MeshBasicMaterial({color: '#ffb03c', transparent: true, opacity: .45})); ball.add(halo); W.add(ball);
    tw(320, t => { const j = Math.sin(t * Math.PI); h.position.set(hp.x + dir.x * .16 * j, hp.y + j * .35, hp.z + dir.z * .16 * j); h.userData.flip.rotation.z = -.22 * j; }, () => { h.position.copy(hp); h.userData.flip.rotation.z = 0; });
    tw(300, t => { ball.position.copy(me).lerp(mid, t); ball.position.y += Math.sin(t * Math.PI) * .7; }, () => { ball.removeFromParent(); shake = .22; pop(mid, ['#fff3b0', '#ffb03c', '#ff5a6e'], 34); label(text, mid, 'hit'); tw(420, t => { const j = Math.sin(t * Math.PI * 5) * (1 - t); b.userData.flip.rotation.z = j * .2; b.userData.flip.scale.set(1 + j * .08, 1 - Math.abs(j) * .14, 1); }, () => { b.userData.flip.rotation.z = 0; b.userData.flip.scale.set(1, 1, 1); }); });
  } else if (k === 'bite') {
    const dir = hp.clone().sub(bp); tw(460, t => { const j = Math.sin(t * Math.PI); b.position.set(bp.x + dir.x * .62 * j, bp.y + j * .55, bp.z + dir.z * .62 * j); b.userData.flip.rotation.z = .25 * j; }, () => { b.position.copy(bp); b.userData.flip.rotation.z = 0; });
    setTimeout(() => { if (!W) return; shake = .5; pop(me, ['#ff5a6e', '#c8102e', '#ffffff'], 26); label(text, me, 'no'); tw(480, t => { h.userData.flip.rotation.z = Math.sin(t * Math.PI * 4) * .3 * (1 - t); }, () => { h.userData.flip.rotation.z = 0; }); }, 230);
  } else { pop(me, ['#8fd3f4', '#ffffff'], 24); label(text, me, ''); }
}
export function stop(){ cancelAnimationFrame(raf); raf = 0; wipe(); if (R) R.domElement.remove(); if (io) io.disconnect(); if (ro) ro.disconnect(); io = ro = box = null; }
export const stat = () => W && {kind: W.kind, id: W.who, lv: W.lv, calls: R.info.render.calls, tris: R.info.render.triangles, frames: T, hero: W.hero.visible, boss: W.boss.visible, size: [R.domElement.width, R.domElement.height]};

function loop(now){
  raf = requestAnimationFrame(loop); if (!W || !box || document.hidden || !vis) { last = now; return; }
  const busy = tweens.length || shake > .01, dt = last ? Math.min(.05, (now - last) / 1000) : .016; if (!busy && now - last < 30) return;   // 沒動作的時候一秒 30 張就好，省電
  last = now; T++;
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t = Math.min(1, w.t + dt * 1000 / w.ms); w.fn(w.t); if (w.t >= 1) { tweens.splice(i, 1); if (w.end) w.end(); if (!W) return; } }
  const s = now / 1000;
  if (!RM && !W.over) { W.hero.userData.flip.scale.y = 1 + Math.sin(s * 2.4) * .014; if (!busy) { W.boss.userData.flip.scale.y = 1 + Math.sin(s * 2 + 1) * .022; W.boss.userData.flip.rotation.y = Math.sin(s * .9) * .1; } }
  const z = W.boss.scale.x + (W.size - W.boss.scale.x) * .1; W.boss.scale.setScalar(z);
  if (!RM) W.traverse(o => { const u = o.userData; if (u.fire) o.scale.set(1 + Math.sin(s * 13 + o.id) * .12, 1 + Math.sin(s * 9 + o.id) * .2, 1); if (u.flag) o.rotation.y = Math.sin(s * 1.6 + o.id) * .16; if (u.drift) { const p = o.position, a = u.drift * dt, x = p.x; p.x = x * Math.cos(a) - p.z * Math.sin(a); p.z = x * Math.sin(a) + p.z * Math.cos(a); } if (u.motes) { const a = o.geometry.attributes.position; for (let i = 1; i < a.array.length; i += 3) { a.array[i] += dt * (u.rise ? .7 : -.35); if (a.array[i] < 0) a.array[i] = u.motes; if (a.array[i] > u.motes) a.array[i] = 0; } a.needsUpdate = true; } });
  const c = W.cam, to = W.pos.clone(); if (!RM && W.kind === 'arena') { to.x += Math.sin(s * .35) * .5; to.y += Math.sin(s * .5) * .08; }
  c.position.lerp(to, RM ? 1 : 1 - Math.exp(-dt * (W.kind === 'tower' ? 5 : 2.6))); if (shake > .01 && !RM) { c.position.x += rnd(-1, 1) * shake * .16; c.position.y += rnd(-1, 1) * shake * .16; shake *= Math.exp(-dt * 7); } else shake = 0;
  c.lookAt(W.look); R.render(W, c);
}
