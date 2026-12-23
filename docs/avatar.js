/* 永中904 人物造型：依 avatar-items.json 的部件 id 畫出 SVG 頭像（全部是原創的簡單扁平造型）。
   用法：AV.load().then(() => el.innerHTML = AV.svg(cfg, {size: 96}))
   cfg = {skin, hair, hc, eyes, mouth, top, tc, acc, pet, bg}（缺的部位用預設） */
(function () {
  const AV = {items: null, map: {}};
  // index.html 用 avatar.js?v=… 載入這支；清單跟著用同一個 v，才不會新圖配到瀏覽器裡的舊清單
  const VER = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src.split('?')[1]) || '';
  AV.load = function (base) {
    if (AV._p) return AV._p;
    AV._p = fetch((base || '') + 'avatar-items.json' + (VER && '?' + VER)).then(r => r.json()).then(j => {
      AV.items = j;
      j.cats.forEach(c => { AV.map[c.key] = {}; c.items.forEach(it => { AV.map[c.key][it.id] = it; }); });
      return j;
    });
    return AV._p;
  };
  const col = (k, id, fb) => (AV.map[k] && AV.map[k][id] && AV.map[k][id].c) || fb;
  AV.norm = function (cfg) {
    const d = (AV.items && AV.items.default) || {};
    const o = {};
    Object.keys(d).forEach(k => { o[k] = cfg && AV.map[k] && AV.map[k][cfg[k]] ? cfg[k] : d[k]; });
    return o;
  };
  // 等級
  AV.need = n => (AV.items ? AV.items.levels.base : 15) * n * (n - 1);   // 升到第 n 級需要的累計經驗
  AV.level = xp => { let n = 1; while (n < 50 && xp >= AV.need(n + 1)) n++; return n; };
  AV.title = lv => { let t = ''; ((AV.items && AV.items.levels.titles) || []).forEach(([l, name]) => { if (lv >= l) t = name; }); return t; };

  const shade = (hex, f) => {   // f<0 變暗，f>0 變亮
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
  };

  // ---------- 頭髮（back：畫在頭後面；front：畫在臉上面）
  const HAIR = {
    short: {front: 'M35 54 Q33 26 60 24 Q87 26 85 54 Q82 40 71 37 Q61 43 48 37 Q39 41 35 54Z'},
    buzz: {front: 'M37 47 Q39 28 60 27 Q81 28 83 47 Q73 37 60 37 Q47 37 37 47Z'},
    side: {front: 'M35 56 Q31 24 62 23 Q89 26 85 52 Q83 35 66 34 Q54 41 41 41 Q37 47 35 56Z'},
    spiky: {front: 'M35 53 L33 34 L42 36 L43 21 L52 31 L58 16 L64 30 L73 19 L75 32 L85 28 L85 53 Q79 39 60 39 Q43 39 35 53Z'},
    bob: {back: 'M31 58 Q29 22 60 22 Q91 22 89 58 L89 76 Q81 81 77 72 L77 52 L43 52 L43 72 Q39 81 31 76Z',
      front: 'M36 50 Q36 27 60 26 Q84 27 84 50 Q75 40 60 42 Q45 40 36 50Z'},
    long: {back: 'M31 56 Q29 21 60 21 Q91 21 89 56 L93 106 L74 102 L77 60 L43 60 L46 102 L27 106Z',
      front: 'M35 55 Q33 25 60 24 Q87 25 85 55 Q80 37 64 35 Q55 44 40 44 Q37 48 35 55Z'},
    ponytail: {back: 'M78 34 Q104 34 100 66 Q98 82 90 88 Q94 66 84 52Z',
      front: 'M35 53 Q33 25 60 24 Q87 25 85 53 Q80 38 60 37 Q42 38 35 53Z', tie: true},
    buns: {back: 'M39 24 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M81 24 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0',
      front: 'M35 52 Q34 26 60 25 Q86 26 85 52 Q79 38 60 38 Q41 38 35 52Z'},
    curly: {back: 'M30 60 a9 9 0 0 1 0 -16 a10 10 0 0 1 6 -16 a10 10 0 0 1 14 -10 a11 11 0 0 1 20 0 a10 10 0 0 1 14 10 a10 10 0 0 1 6 16 a9 9 0 0 1 0 16Z',
      front: 'M36 46 a7 7 0 0 1 8 -10 a8 8 0 0 1 12 -4 a8 8 0 0 1 12 2 a8 8 0 0 1 10 6 a7 7 0 0 1 6 8 Q72 38 60 38 Q46 38 36 46Z'},
    wavy: {back: 'M31 56 Q29 21 60 21 Q91 21 89 56 Q95 66 90 76 Q96 86 90 98 Q84 104 76 100 Q80 90 76 82 L77 60 L43 60 L44 82 Q40 90 44 100 Q36 104 30 98 Q24 86 30 76 Q25 66 31 56Z',
      front: 'M35 55 Q33 25 60 24 Q87 25 85 55 Q78 40 70 37 Q60 46 50 38 Q41 42 35 55Z'},
    mohawk: {front: 'M52 40 L50 14 Q60 8 70 14 L68 40 Q60 36 52 40Z M37 50 Q40 40 50 38 L52 40 Q44 42 37 50Z M83 50 Q80 40 70 38 L68 40 Q76 42 83 50Z'},
    twintail: {back: 'M37 38 Q16 46 18 72 Q20 92 30 100 Q27 76 41 56Z M83 38 Q104 46 102 72 Q100 92 90 100 Q93 76 79 56Z',
      front: 'M35 52 Q34 26 60 25 Q86 26 85 52 Q79 38 60 38 Q41 38 35 52Z', ties: [[37, 41], [83, 41]]},
    braid: {back: 'M31 56 Q29 22 60 22 Q91 22 89 56 L86 62 L34 62Z M75 62 a6 6.5 0 1 0 12 0 a6 6.5 0 1 0 -12 0Z M77 73 a6 6.5 0 1 0 12 0 a6 6.5 0 1 0 -12 0Z M78 84 a5.5 6 0 1 0 11 0 a5.5 6 0 1 0 -11 0Z M79 95 a5 5.5 0 1 0 10 0 a5 5.5 0 1 0 -10 0Z',
      front: 'M35 54 Q33 25 62 24 Q87 26 85 54 Q80 38 70 36 Q56 38 46 44 Q38 46 35 54Z', ties: [[84, 102]]},
    messy: {front: 'M34 54 L36 36 L29 31 L42 30 L43 19 L52 28 L57 13 L64 26 L73 15 L74 28 L87 25 L82 36 L88 46 L84 54 Q78 40 66 40 L62 46 L56 40 Q42 40 34 54Z'},
    undercut: {front: 'M37 49 Q34 30 50 23 Q67 15 84 25 Q91 34 85 47 Q78 34 65 34 Q51 35 44 42 Q40 44 37 49Z'},
    afro: {back: 'M60 6 a37 35 0 1 0 0.1 0Z', front: 'M34 50 Q31 40 37 34 Q37 26 46 26 Q50 20 60 22 Q70 20 74 26 Q83 26 83 34 Q89 40 86 50 Q80 38 60 37 Q40 38 34 50Z'},
    none: {}
  };

  // ---------- 眼睛
  const EYES = {
    dot: '<ellipse cx="51" cy="56" rx="2.8" ry="3.4" fill="#2b2523"/><ellipse cx="69" cy="56" rx="2.8" ry="3.4" fill="#2b2523"/>',
    happy: '<path d="M47 57 Q51 52 55 57 M65 57 Q69 52 73 57" stroke="#2b2523" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    big: '<ellipse cx="51" cy="56" rx="4.2" ry="5" fill="#2b2523"/><ellipse cx="69" cy="56" rx="4.2" ry="5" fill="#2b2523"/><circle cx="52.6" cy="54.2" r="1.6" fill="#fff"/><circle cx="70.6" cy="54.2" r="1.6" fill="#fff"/>',
    wink: '<ellipse cx="51" cy="56" rx="2.8" ry="3.4" fill="#2b2523"/><path d="M65 56 Q69 52 73 56" stroke="#2b2523" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    cool: '<path d="M46 55 L56 55 M64 55 L74 55" stroke="#2b2523" stroke-width="2.6" stroke-linecap="round"/><path d="M47 50 L55 52 M73 50 L65 52" stroke="#2b2523" stroke-width="1.8" stroke-linecap="round"/>',
    lash: '<ellipse cx="51" cy="56" rx="2.9" ry="3.5" fill="#2b2523"/><ellipse cx="69" cy="56" rx="2.9" ry="3.5" fill="#2b2523"/><path d="M47.5 53.5 L45.5 51.5 M49.5 52.6 L48.6 50 M72.5 53.5 L74.5 51.5 M70.5 52.6 L71.4 50" stroke="#2b2523" stroke-width="1.4" stroke-linecap="round"/>',
    sleepy: '<path d="M47 56 Q51 60 55 56 M65 56 Q69 60 73 56" stroke="#2b2523" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M46.5 55 L55.5 55 M64.5 55 L73.5 55" stroke="#2b2523" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>',
    round: '<circle cx="51" cy="56.5" r="2" fill="#2b2523"/><circle cx="69" cy="56.5" r="2" fill="#2b2523"/>',
    heart: '<path d="M51 60 L46.6 55.6 A2.6 2.6 0 0 1 51 52.6 A2.6 2.6 0 0 1 55.4 55.6Z M69 60 L64.6 55.6 A2.6 2.6 0 0 1 69 52.6 A2.6 2.6 0 0 1 73.4 55.6Z" fill="#e2445f"/>',
    galaxy: '<circle cx="51" cy="56" r="4.6" fill="#3a2a7a"/><circle cx="69" cy="56" r="4.6" fill="#3a2a7a"/><circle cx="51" cy="56" r="2.6" fill="#7b5ce0"/><circle cx="69" cy="56" r="2.6" fill="#7b5ce0"/><circle cx="52.6" cy="54.2" r="1.3" fill="#fff"/><circle cx="70.6" cy="54.2" r="1.3" fill="#fff"/><circle cx="49.6" cy="57.6" r=".7" fill="#fff"/><circle cx="67.6" cy="57.6" r=".7" fill="#fff"/>',
    star: '<path d="M51 51 l1.6 3.4 3.6.4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4Z M69 51 l1.6 3.4 3.6.4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4Z" fill="#f2b705" stroke="#2b2523" stroke-width=".8"/>'
  };
  const MOUTH = {
    smile: '<path d="M53 66 Q60 72 67 66" stroke="#7a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    grin: '<path d="M52 65 Q60 75 68 65Z" fill="#7a3b2e"/><path d="M53.5 65.6 L66.5 65.6 L65.5 67.4 L54.5 67.4Z" fill="#fff"/>',
    o: '<ellipse cx="60" cy="68" rx="3.2" ry="3.8" fill="#7a3b2e"/>',
    tongue: '<path d="M53 66 Q60 72 67 66" stroke="#7a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M58 69 Q60 74 63 69Z" fill="#e26d7d"/>',
    cat: '<path d="M54 66 Q57 69 60 66 Q63 69 66 66" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>',
    flat: '<path d="M54 67.5 L66 67.5" stroke="#7a3b2e" stroke-width="2.2" stroke-linecap="round"/>',
    teeth: '<path d="M50 64 Q60 64 70 64 Q68 77 60 77 Q52 77 50 64Z" fill="#7a3b2e"/><path d="M51.5 64.6 L68.5 64.6 L67.8 67.4 L52.2 67.4Z" fill="#fff"/><path d="M55 74 Q60 71 65 74 Q60 77 55 74Z" fill="#e26d7d"/>',
    pout: '<path d="M56.5 67.5 Q58 64.5 60 66 Q62 64.5 63.5 67.5 Q60 70.5 56.5 67.5Z" fill="#d9657a"/>'
  };
  // 臉型：輪廓與耳朵位置
  const FACE = {
    round: {d: 'M35 57 a25 25 0 1 0 50 0 a25 25 0 1 0 -50 0Z', ear: [35, 85]},
    oval: {d: 'M60 28 Q81 28 81 54 Q81 84 60 85 Q39 84 39 54 Q39 28 60 28Z', ear: [39, 81]},
    long: {d: 'M60 26 Q80 26 80 50 L80 66 Q79 88 60 89 Q41 88 40 66 L40 50 Q40 26 60 26Z', ear: [40, 80]},
    square: {d: 'M35 48 Q35 31 52 30 L68 30 Q85 31 85 48 L85 70 Q85 81 74 82 L46 82 Q35 81 35 70Z', ear: [35, 85]},
    heart: {d: 'M34 48 Q34 28 60 28 Q86 28 86 48 Q86 64 74 76 Q66 84 60 87 Q54 84 46 76 Q34 64 34 48Z', ear: [34, 86]},
    diamond: {d: 'M60 28 Q72 28 78 40 Q86 54 82 64 Q76 80 60 87 Q44 80 38 64 Q34 54 42 40 Q48 28 60 28Z', ear: [37, 83]},
    pear: {d: 'M60 30 Q76 30 80 42 Q86 54 87 66 Q87 83 60 83 Q33 83 33 66 Q34 54 40 42 Q44 30 60 30Z', ear: [36, 84]},
    chubby: {d: 'M60 31 Q84 31 87 52 Q90 70 78 79 Q70 84 60 84 Q50 84 42 79 Q30 70 33 52 Q36 31 60 31Z', ear: [33, 87]}
  };
  const BROW = {
    soft: ['M46 48 Q51 45 56 47 M64 47 Q69 45 74 48', 2], thick: ['M46 48 Q51 44.5 56 47 M64 47 Q69 44.5 74 48', 3.8],
    thin: ['M46.5 48 Q51 46 55.5 47.5 M64.5 47.5 Q69 46 73.5 48', 1.2], arch: ['M46 49 Q51 42.5 56 46 M64 46 Q69 42.5 74 49', 2.2],
    worry: ['M46 46 Q51 46 56 49.5 M64 49.5 Q69 46 74 46', 2.2], angry: ['M46 45 L56 49 M64 49 L74 45', 2.8]
  };
  function nose(id, skin) {
    const d = shade(skin, -0.28);
    switch (id) {
      case 'button': return `<circle cx="60" cy="61.5" r="2.7" fill="${shade(skin, -0.14)}"/>`;
      case 'line': return `<path d="M60.5 57 Q58 62 61.5 63.2" stroke="${d}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
      case 'pointy': return `<path d="M60.5 55.5 L57.5 63 L62 63" stroke="${d}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      case 'none': return '';
      default: return `<ellipse cx="60" cy="62" rx="1.7" ry="1.2" fill="${d}"/>`;
    }
  }
  function cheek(id, skin) {
    switch (id) {
      case 'none': return '';
      case 'whisker': return '<path d="M38 61 L47 62.5 M37.5 65 L47 64.8 M39 69 L47.5 67 M82 61 L73 62.5 M82.5 65 L73 64.8 M81 69 L72.5 67" stroke="#5a4636" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".3"/><ellipse cx="75" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".3"/>';
      case 'freckle': return [[44, 62], [47, 64], [43, 65.5], [76, 62], [73, 64], [77, 65.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".95" fill="${shade(skin, -0.38)}"/>`).join('');
      case 'dimple': return `<path d="M51 65.5 Q52 67.5 51.2 69 M69 65.5 Q68 67.5 68.8 69" stroke="${shade(skin, -0.3)}" stroke-width="1.2" fill="none" stroke-linecap="round"/><ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".25"/><ellipse cx="75" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".25"/>`;
      case 'sticker': return '<path d="M76 59.5 l1.4 2.9 3.2.4 -2.4 2.2 .6 3.1 -2.8 -1.6 -2.8 1.6 .6 -3.1 -2.4 -2.2 3.2 -.4Z" fill="#f2c94c" stroke="#d9a21a" stroke-width=".6"/><ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".3"/>';
      case 'band': return '<g transform="rotate(-25 76 63)"><rect x="70" y="60.5" width="12" height="5" rx="2.4" fill="#f3d2a8" stroke="#d9b07a" stroke-width=".6"/><rect x="74.3" y="61.3" width="3.4" height="3.4" rx=".6" fill="#e7bd8c"/></g><ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".3"/>';
      default: return '<ellipse cx="45" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".35"/><ellipse cx="75" cy="64" rx="4" ry="2.4" fill="#f08a8a" opacity=".35"/>';
    }
  }

  // ---------- 衣服（c = 衣服顏色）
  const BODY = 'M18 122 Q20 93 44 87 L76 87 Q100 93 102 122Z';
  function top(id, c, skin) {
    const d = shade(c, -0.25), l = shade(c, 0.35);
    const base = `<path d="${BODY}" fill="${c}"/>`;
    const neck = `<path d="M53 76 L67 76 L67 89 Q60 93 53 89Z" fill="${skin}"/>`;
    switch (id) {
      case 'uniform': return neck + `<path d="${BODY}" fill="${c}"/><path d="M48 87 L60 100 L72 87 L76 87 L62 104 L58 104 L44 87Z" fill="${shade(c, -0.12)}"/><path d="M60 100 L57 122 L63 122Z" fill="#2c4a7a"/><circle cx="60" cy="110" r="0" />`;
      case 'hoodie': return `<path d="M38 92 Q36 74 60 74 Q84 74 82 92Z" fill="${d}"/>` + neck + base + `<path d="M46 88 Q60 100 74 88" stroke="${d}" stroke-width="3" fill="none"/><path d="M54 96 L53 108 M66 96 L67 108" stroke="${l}" stroke-width="1.6" stroke-linecap="round"/><path d="M48 112 L72 112 L70 122 L50 122Z" fill="${d}" opacity=".5"/>`;
      case 'jersey': return neck + base + `<path d="M44 87 Q36 96 32 108 L22 104 Q26 92 44 87Z M76 87 Q84 96 88 108 L98 104 Q94 92 76 87Z" fill="${l}"/><path d="M50 87 Q60 96 70 87" stroke="${l}" stroke-width="3" fill="none"/><text x="60" y="116" font-size="16" font-weight="900" text-anchor="middle" fill="${l}" font-family="Arial,sans-serif">9</text>`;
      case 'sweater': return neck + base + `<path d="M48 87 L60 101 L72 87" stroke="${d}" stroke-width="3" fill="none"/><path d="M24 106 L96 106 M22 114 L98 114" stroke="${l}" stroke-width="2.6"/>`;
      case 'jacket': return neck + `<path d="${BODY}" fill="${c}"/><path d="M50 87 L60 122 L70 87Z" fill="#f4f4f2"/><path d="M50 87 L58 104 L54 122 L44 122 Z M70 87 L62 104 L66 122 L76 122Z" fill="${d}" opacity=".55"/><circle cx="64" cy="112" r="1.4" fill="${d}"/>`;
      case 'suit': return neck + `<path d="${BODY}" fill="${c === '#f1f1ee' ? '#2a2a2e' : c}"/><path d="M48 87 L60 106 L72 87Z" fill="#fff"/><path d="M58 92 L62 92 L64 112 L60 117 L56 112Z" fill="#c8473a"/><path d="M48 87 L56 108 L46 100 Z M72 87 L64 108 L74 100Z" fill="#1a1a1d" opacity=".55"/>`;
      case 'robe': return `<path d="M14 122 Q14 86 40 82 L80 82 Q106 86 106 122Z" fill="${c}"/>` + neck + `<path d="M44 84 L60 120 L76 84" stroke="#f2c94c" stroke-width="3" fill="none"/><path d="M30 108 l2 4 4 .5 -3 2.5 1 4 -4 -2 -4 2 1 -4 -3 -2.5 4 -.5Z M88 100 l1.6 3 3 .4 -2.3 2 .7 3 -3 -1.6 -3 1.6 .7 -3 -2.3 -2 3 -.4Z" fill="#f2c94c"/>`;
      case 'armor': return neck + `<path d="${BODY}" fill="#aeb4ba"/><path d="M24 104 Q60 96 96 104" stroke="#7d848b" stroke-width="2" fill="none"/><path d="M44 87 Q32 88 26 100 Q36 96 46 96Z M76 87 Q88 88 94 100 Q84 96 74 96Z" fill="#d4d8dc"/><path d="M60 92 L66 100 L60 114 L54 100Z" fill="${c}"/>`;
      case 'cape': return `<path d="M30 88 Q8 104 10 122 L110 122 Q112 104 90 88Z" fill="#c8473a"/>` + neck + base + `<path d="M60 96 l3.2 6.6 7.2.9 -5.3 4.9 1.4 7.1 -6.5 -3.6 -6.5 3.6 1.4 -7.1 -5.3 -4.9 7.2 -.9Z" fill="#f2c94c" stroke="${d}" stroke-width=".8"/>`;
      case 'champion': return neck + `<path d="${BODY}" fill="${c}"/><path d="M50 87 L60 122 L70 87Z" fill="#f4f4f2"/><path d="M44 87 L52 122 M76 87 L68 122" stroke="#f2c94c" stroke-width="3"/><path d="M30 104 l2.2 4.4 4.8.6 -3.5 3.3 .9 4.7 -4.4 -2.4 -4.4 2.4 .9 -4.7 -3.5 -3.3 4.8 -.6Z" fill="#f2c94c"/><path d="M18 122 Q20 100 30 94" stroke="#f2c94c" stroke-width="2.5" fill="none"/>`;
      case 'space': return neck + `<path d="${BODY}" fill="#eef1f4"/><path d="M42 84 Q60 94 78 84 L80 90 Q60 100 40 90Z" fill="#9aa4ae"/><rect x="66" y="100" width="18" height="11" rx="2" fill="#3b6fd1"/><circle cx="71" cy="105.5" r="1.6" fill="#f2c94c"/><circle cx="77" cy="105.5" r="1.6" fill="#e2445f"/><path d="M30 110 L44 110" stroke="#c8473a" stroke-width="3" stroke-linecap="round"/>`;
      case 'detective': return neck + `<path d="${BODY}" fill="#b98f5e"/><path d="M48 87 L58 104 L52 122 L44 122Z M72 87 L62 104 L68 122 L76 122Z" fill="#9c7647"/><path d="M50 87 L60 104 L70 87Z" fill="#f4f4f2"/><path d="M22 112 L98 112" stroke="#6b4f2e" stroke-width="4"/><rect x="56" y="109" width="8" height="6" rx="1" fill="none" stroke="#d9b45a" stroke-width="1.6"/>`;
      case 'tank': return `<path d="${BODY}" fill="${skin}"/>` + neck + `<path d="M40 122 Q41 100 44 90 L50 87 Q60 99 70 87 L76 90 Q79 100 80 122Z" fill="${c}"/><path d="M36 100 Q39 110 40 122 M84 100 Q81 110 80 122" stroke="${shade(skin, -0.18)}" stroke-width="1.4" fill="none"/>`;
      case 'lab': return neck + `<path d="${BODY}" fill="#f7f7f5"/><path d="M50 87 L60 110 L70 87Z" fill="${c}"/><path d="M48 87 L58 106 L52 122 L45 122Z M72 87 L62 106 L68 122 L75 122Z" fill="#e3e6e8"/><rect x="73" y="105" width="12" height="10" rx="1" fill="none" stroke="#cfd3d6" stroke-width="1.2"/><path d="M76 105 L76 98 M80 105 L80 99.5" stroke="#3b6fd1" stroke-width="2" stroke-linecap="round"/>`;
      case 'chef': return neck + `<path d="${BODY}" fill="#fbfbfa"/><path d="M48 87 L60 98 L72 87" stroke="#e3e3df" stroke-width="2" fill="none"/>` + [[53, 100], [53, 110], [67, 100], [67, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#b9bdc1"/>`).join('') + `<path d="M50 86 Q60 93 70 86 L69 91 Q60 97 51 91Z" fill="#c8473a"/>`;
      case 'pajama': return neck + base + [[30, 104], [44, 112], [62, 108], [80, 102], [90, 114], [52, 99], [72, 118]].map(([x, y], i) => i % 2 ? `<circle cx="${x}" cy="${y}" r="1.8" fill="${l}"/>` : `<path d="M${x} ${y - 3} l1 2.2 2.4.3 -1.8 1.6.5 2.4 -2.1 -1.2 -2.1 1.2.5 -2.4 -1.8 -1.6 2.4 -.3Z" fill="${l}"/>`).join('') + `<path d="M48 87 L56 95 L60 89 L64 95 L72 87" stroke="${d}" stroke-width="2" fill="none"/>`;
      case 'general': return neck + base + `<path d="M50 87 L60 99 L70 87" stroke="${d}" stroke-width="3" fill="none"/><path d="M60 99 L60 122" stroke="${d}" stroke-width="1.5"/>` + [104, 112, 120].map(y => `<circle cx="64" cy="${y - 2}" r="1.6" fill="#f2c94c"/>`).join('') +
        `<rect x="22" y="91" width="15" height="5" rx="2.5" fill="#f2c94c"/><rect x="83" y="91" width="15" height="5" rx="2.5" fill="#f2c94c"/>` +
        [[36, '#e2445f', '#f2c94c'], [43, '#3b6fd1', '#e6e8ea'], [50, '#3fa66b', '#f29d4c']].map(([x, r, m]) => `<rect x="${x - 2.5}" y="98" width="5" height="6" fill="${r}"/><circle cx="${x}" cy="107" r="3" fill="${m}" stroke="#b98a12" stroke-width=".6"/>`).join('');
      case 'hero': return neck + base + `<path d="M50 87 Q60 95 70 87" stroke="${d}" stroke-width="3" fill="none"/><path d="M49 97 L71 97 L69 109 Q60 118 51 109Z" fill="#f2c94c" stroke="${d}" stroke-width="1"/><path d="M62 99 L55 107.5 L59.5 107.5 L56.5 115 L65 104.5 L60.5 104.5 L63.5 99Z" fill="${d}"/>`;
      default: return neck + base + `<path d="M50 87 Q60 96 70 87" stroke="${d}" stroke-width="3" fill="none"/>`;   // tee
    }
  }

  // ---------- 配件
  function acc(id, hc) {
    switch (id) {
      case 'glasses': return '<g fill="none" stroke="#2b2523" stroke-width="2"><circle cx="51" cy="56" r="6.5"/><circle cx="69" cy="56" r="6.5"/><path d="M57.5 56 L62.5 56 M44.5 55 L37 52 M75.5 55 L83 52"/></g>';
      case 'sunglasses': return '<path d="M42 51 L58 51 Q58 61 50 61 Q42 61 42 51Z M62 51 L78 51 Q78 61 70 61 Q62 61 62 51Z" fill="#1c1c22"/><path d="M58 53 L62 53 M42 52 L36 50 M78 52 L84 50" stroke="#1c1c22" stroke-width="2"/><path d="M45 53 L49 53" stroke="#fff" stroke-width="1.2" opacity=".6"/>';
      case 'bow': return '<path d="M78 28 L90 20 L92 34Z M78 28 L66 22 L68 36Z" fill="#e65a7f"/><circle cx="79" cy="28" r="3.4" fill="#c43c62"/>';
      case 'flower': return '<g transform="translate(80 30)"><circle r="3.6" cx="0" cy="-5" fill="#fff"/><circle r="3.6" cx="4.8" cy="-1.5" fill="#fff"/><circle r="3.6" cx="3" cy="4" fill="#fff"/><circle r="3.6" cx="-3" cy="4" fill="#fff"/><circle r="3.6" cx="-4.8" cy="-1.5" fill="#fff"/><circle r="2.8" fill="#f2c94c"/></g>';
      case 'cap': return '<path d="M34 44 Q34 20 60 20 Q86 20 86 44Z" fill="#c8473a"/><path d="M60 40 Q90 38 102 46 Q88 48 60 46Z" fill="#a8382d"/><circle cx="60" cy="21" r="2.4" fill="#a8382d"/>';
      case 'headphones': return '<path d="M32 56 Q30 18 60 18 Q90 18 88 56" stroke="#2a2a2e" stroke-width="4.5" fill="none"/><rect x="27" y="48" width="10" height="17" rx="4" fill="#3b6fd1"/><rect x="83" y="48" width="10" height="17" rx="4" fill="#3b6fd1"/>';
      case 'beanie': return '<path d="M33 46 Q33 16 60 16 Q87 16 87 46Z" fill="#2a6b52"/><rect x="31" y="40" width="58" height="9" rx="4" fill="#1f5240"/><circle cx="60" cy="14" r="5" fill="#f1f1ee"/>';
      case 'wizard': return '<path d="M30 42 Q60 34 90 42 L66 0 Q62 -2 60 4Z" fill="#4a3a8c"/><path d="M26 42 Q60 32 94 42 Q60 50 26 42Z" fill="#372b6b"/><path d="M58 22 l1.6 3.2 3.4.4 -2.5 2.3.7 3.4 -3.2 -1.8 -3.2 1.8.7 -3.4 -2.5 -2.3 3.4 -.4Z" fill="#f2c94c"/>';
      case 'starcrown': return '<path d="M37 35 L40 12 L50 25 L60 6 L70 25 L80 12 L83 35Z" fill="#f7d35c" stroke="#b98a12" stroke-width="1.4"/><path d="M38 33 L82 33" stroke="#fff6c9" stroke-width="2"/><path d="M60 19 l2 4 4.4.6 -3.2 3 .8 4.4 -4 -2.2 -4 2.2 .8 -4.4 -3.2 -3 4.4 -.6Z" fill="#7fc8f2" stroke="#fff" stroke-width=".8"/><circle cx="47" cy="29" r="2" fill="#e2445f"/><circle cx="73" cy="29" r="2" fill="#c9a6f2"/>' + [[28, 14, .7], [94, 18, .6], [86, 4, .45], [33, 2, .45]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#f7d35c"/>`).join('');
      case 'crown': return '<path d="M38 34 L42 14 L51 26 L60 10 L69 26 L78 14 L82 34Z" fill="#f2c94c" stroke="#b98a12" stroke-width="1.4"/><circle cx="60" cy="27" r="2.6" fill="#c8473a"/><circle cx="47" cy="29" r="2" fill="#3b6fd1"/><circle cx="73" cy="29" r="2" fill="#3fa66b"/>';
      case 'runeband': return '<path d="M33 38 Q60 30 87 38 L87 44 Q60 36 33 44Z" fill="#5d6b78"/><path d="M33 38 Q60 30 87 38" stroke="#8a98a6" stroke-width="1.2" fill="none"/><circle cx="60" cy="36.5" r="5" fill="#2b3440" stroke="#7fd8ff" stroke-width="1.4"/><path d="M58 33.5 L62 36.5 L58 39.5 M61 33.5 L61 39.5" stroke="#7fd8ff" stroke-width="1.2" fill="none"/><circle cx="60" cy="36.5" r="8" fill="#7fd8ff" opacity=".18"/>';
      case 'demonhorns': return '<path d="M42 30 Q30 22 30 4 Q36 16 47 24Z M78 30 Q90 22 90 4 Q84 16 73 24Z" fill="#3a1f2e" stroke="#7a2a3e" stroke-width="1.2"/><path d="M33 14 Q36 20 41 23 M87 14 Q84 20 79 23" stroke="#c43c62" stroke-width="1.2" fill="none"/><circle cx="30" cy="4" r="2" fill="#ff5a5a"/><circle cx="90" cy="4" r="2" fill="#ff5a5a"/>';
      case 'warhelm': return '<path d="M60 17 C61 5 72 2 80 8 C74 8 72 12 75 16 C68 14 64 17 63 23Z" fill="#e2445f" stroke="#8a2320" stroke-width="1.2" stroke-linejoin="round"/><path d="M33 46 Q28 52 30 64 Q37 62 40 54Z M87 46 Q92 52 90 64 Q83 62 80 54Z" fill="#33406b" stroke="#1c2440" stroke-width="1.4"/><path d="M32 46 Q31 16 60 16 Q89 16 88 46 Q60 33 32 46Z" fill="#33406b" stroke="#1c2440" stroke-width="1.6"/><path d="M60 16 L60 36" stroke="#1c2440" stroke-width="1.4"/><path d="M30 46 Q60 32 90 46 L88 51 Q60 38 32 51Z" fill="#f2c230" stroke="#b98a12" stroke-width="1.2"/><path d="M60 36 C50 36 42 29 39 15 C46 24 53 28 60 28 C67 28 74 24 81 15 C78 29 70 36 60 36Z" fill="#f7d35c" stroke="#b98a12" stroke-width="1.2" stroke-linejoin="round"/>';
      case 'leafcrown': return '<path d="M30 42 Q60 24 90 42" stroke="#7c5230" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 42 Q60 24 90 42" stroke="#9a6a3e" stroke-width="2.4" fill="none" stroke-linecap="round"/>' + [[33, 40, -70], [42, 35, -40], [51, 31, -20], [69, 31, 20], [78, 35, 40], [87, 40, 70], [38, 41, -120], [82, 41, 120]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 1 C-5 -3 -5 -10 0 -14 C5 -10 5 -3 0 1Z" fill="#7cc062" stroke="#3d7436" stroke-width="1.1"/>`).join('') + [[60, 28, 5, '#f7a6c8'], [46, 33, 3.6, '#fff'], [74, 33, 3.6, '#fff']].map(([x, y, r, c]) => [0, 72, 144, 216, 288].map(q => `<circle cx="${(x + Math.sin(q / 57.3) * r).toFixed(1)}" cy="${(y - Math.cos(q / 57.3) * r).toFixed(1)}" r="${(r * .72).toFixed(1)}" fill="${c}" stroke="#d98aa8" stroke-width=".7"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${(r * .55).toFixed(1)}" fill="#f7d35c" stroke="#c98a12" stroke-width=".6"/>`).join('') + '<circle cx="88" cy="46" r="2.6" fill="#e2445f"/><circle cx="32" cy="46" r="2.6" fill="#e2445f"/>';
      case 'goggles': return '<path d="M29 42 Q60 26 91 42 L91 49 Q60 34 29 49Z" fill="#7c5230" stroke="#4f3018" stroke-width="1.2"/>' + [46, 74].map(x => `<circle cx="${x}" cy="37" r="12.500" fill="#e0a93f" stroke="#7d5210" stroke-width="1.8"/><circle cx="${x}" cy="37" r="8.600" fill="#7fe0ff" stroke="#7d5210" stroke-width="1.5"/><path d="M${x - 5} 36 Q${x - 4} 31 ${x + 1} 30.500" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>` + [0, 60, 120, 180, 240, 300].map(q => `<circle cx="${(x + Math.sin(q / 57.3) * 10.500).toFixed(1)}" cy="${(37 - Math.cos(q / 57.3) * 10.500).toFixed(1)}" r="1" fill="#7d5210"/>`).join('')).join('') + '<path d="M57 36 Q60 33 63 36" stroke="#7d5210" stroke-width="3" fill="none"/>';
      case 'batphones': return '<path d="M39 27 L31 2 L55 19Z M81 27 L89 2 L65 19Z" fill="#6a559e" stroke="#2e2350" stroke-width="1.4" stroke-linejoin="round"/><path d="M41 23 L36 10 L49 19Z M79 23 L84 10 L71 19Z" fill="#f2a6c4"/><path d="M32 56 Q30 18 60 18 Q90 18 88 56" stroke="#443470" stroke-width="4.6" fill="none"/><rect x="26" y="47" width="11" height="19" rx="5" fill="#6a559e" stroke="#2e2350" stroke-width="1.4"/><rect x="83" y="47" width="11" height="19" rx="5" fill="#6a559e" stroke="#2e2350" stroke-width="1.4"/><path d="M21 50 Q17 56 21 62 M99 50 Q103 56 99 62 M16 47 Q10 56 16 65 M104 47 Q110 56 104 65" stroke="#58b8e0" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      case 'halo': return '<ellipse cx="60" cy="14" rx="20" ry="5.5" fill="none" stroke="#f7d35c" stroke-width="3.5"/><ellipse cx="60" cy="14" rx="20" ry="5.5" fill="none" stroke="#fff6c9" stroke-width="1.2"/>';
      case 'gradcap': return '<path d="M30 26 L60 14 L90 26 L60 38Z" fill="#23232b"/><path d="M42 31 L42 40 Q60 47 78 40 L78 31 L60 38Z" fill="#33333d"/><path d="M84 28 L86 44" stroke="#f2c94c" stroke-width="2"/><circle cx="86" cy="46" r="2.6" fill="#f2c94c"/>';
      case 'laurel': return '<g fill="#5fae5a">' + [0, 1, 2, 3, 4].map(i => `<ellipse cx="${38 + i * 3}" cy="${40 - i * 5}" rx="5" ry="2.4" transform="rotate(${-50 + i * 12} ${38 + i * 3} ${40 - i * 5})"/><ellipse cx="${82 - i * 3}" cy="${40 - i * 5}" rx="5" ry="2.4" transform="rotate(${50 - i * 12} ${82 - i * 3} ${40 - i * 5})"/>`).join('') + '</g><circle cx="60" cy="19" r="2.6" fill="#f2c94c"/>';
      case 'pencil': return '<g transform="rotate(-35 86 46)"><rect x="80" y="43" width="22" height="5" rx="1" fill="#f2c94c"/><path d="M102 43 L108 45.5 L102 48Z" fill="#f3d2a8"/><path d="M106 44.6 L108 45.5 L106 46.4Z" fill="#2b2523"/><rect x="77" y="43" width="4" height="5" fill="#e26d7d"/></g>';
      case 'medal': return '<path d="M50 86 L56 100 M70 86 L64 100" stroke="#3b6fd1" stroke-width="4"/><circle cx="60" cy="104" r="7" fill="#f2c94c" stroke="#c9971a" stroke-width="1.5"/><path d="M60 100 l1.2 2.4 2.6.3 -1.9 1.8.5 2.6 -2.4 -1.3 -2.4 1.3.5 -2.6 -1.9 -1.8 2.6 -.3Z" fill="#fff6c9"/>';
      case 'bandana': return '<path d="M35 44 Q36 26 60 25 Q84 26 85 44 Q60 36 35 44Z" fill="#c8473a"/><circle cx="48" cy="33" r="1.4" fill="#fff"/><circle cx="62" cy="30" r="1.4" fill="#fff"/><circle cx="74" cy="35" r="1.4" fill="#fff"/><path d="M84 40 Q94 42 98 50 Q90 48 86 46Z M84 42 Q92 50 92 58 Q86 52 84 46Z" fill="#a8382d"/>';
      case 'starclip': return '<path d="M80 30 l2.4 4.9 5.4.7 -3.9 3.7 1 5.3 -4.9 -2.6 -4.9 2.6 1 -5.3 -3.9 -3.7 5.4 -.7Z" fill="#f7d35c" stroke="#d9a21a" stroke-width="1"/><circle cx="70" cy="33" r="2" fill="#f29dc4"/>';
      case 'catears': return `<path d="M35 38 L35 12 L55 28Z M85 38 L85 12 L65 28Z" fill="${hc}"/><path d="M38.5 32 L38.5 19 L49 28Z M81.5 32 L81.5 19 L71 28Z" fill="#f3b7c6"/>`;
      case 'bunnyears': return '<path d="M36 38 Q60 26 84 38" stroke="#e65a7f" stroke-width="3" fill="none"/><g stroke="#ddd" stroke-width="1"><ellipse cx="47" cy="12" rx="6.5" ry="18" fill="#fbfbfb" transform="rotate(-14 47 30)"/><ellipse cx="73" cy="12" rx="6.5" ry="18" fill="#fbfbfb" transform="rotate(14 73 30)"/></g><ellipse cx="47" cy="13" rx="3" ry="12" fill="#f3b7c6" transform="rotate(-14 47 30)"/><ellipse cx="73" cy="13" rx="3" ry="12" fill="#f3b7c6" transform="rotate(14 73 30)"/>';
      case 'devil': return '<path d="M41 34 Q35 22 41 12 Q43 24 51 29Z M79 34 Q85 22 79 12 Q77 24 69 29Z" fill="#d93b3b" stroke="#a82626" stroke-width="1"/>';
      default: return '';
    }
  }

  // ---------- 小物（layer：neck 脖子、face 臉上、top 最上層）
  function deco(id, layer, o) {
    const L = {necklace: 'neck', scarf: 'neck', bowtie: 'neck', sweat: 'top', sweatband: 'top', sparkle: 'top'}[id] || 'face';
    if (L !== layer) return '';
    switch (id) {
      case 'necklace': return '<path d="M51 87 Q60 98 69 87" stroke="#e6c15a" stroke-width="1.6" fill="none"/><circle cx="60" cy="95.5" r="2.8" fill="#7fc8f2" stroke="#e6c15a" stroke-width="1"/>';
      case 'scarf': return '<path d="M43 83 Q60 94 77 83 L79 92 Q60 103 41 92Z" fill="#c8473a"/><path d="M65 94 L70 113 L61 113 L59 96Z" fill="#a8382d"/><path d="M45 88 Q60 97 75 88" stroke="#fff" stroke-width="1.3" fill="none" opacity=".45"/>';
      case 'bowtie': return '<path d="M60 90 L50.5 84.5 L50.5 95.5Z M60 90 L69.5 84.5 L69.5 95.5Z" fill="#c8473a"/><circle cx="60" cy="90" r="2.5" fill="#a8382d"/>';
      case 'mole': return '<circle cx="70" cy="70" r="1.3" fill="#3a2a22"/>';
      case 'mask': return '<path d="M45 59 Q60 56 75 59 L74 74 Q60 80 46 74Z" fill="#f4f6f8" stroke="#d5dadf" stroke-width="1"/><path d="M48 64 L72 64 M48 69 L72 69" stroke="#dde2e6" stroke-width="1"/><path d="M45 60 L37 56 M75 60 L83 56" stroke="#d5dadf" stroke-width="1.2"/>';
      case 'mustache': return `<path d="M60 64.6 Q55 60.5 49.5 63.8 Q52.5 68 60 65.8 Q67.5 68 70.5 63.8 Q65 60.5 60 64.6Z" fill="${o.hair}"/>`;
      case 'beard': return `<path d="M44 66 Q45 86 60 88 Q75 86 76 66 Q72 76 66 76 Q60 73 54 76 Q48 76 44 66Z" fill="${o.hair}"/>`;
      case 'gum': return '<circle cx="64" cy="70" r="6.2" fill="#f7a6c8" stroke="#e57aa8" stroke-width=".8"/><ellipse cx="61.8" cy="67.8" rx="2" ry="1.2" fill="#fff" opacity=".7"/>';
      case 'lollipop': return '<path d="M64 68 L78 76" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="82" cy="78" r="6.5" fill="#f29dc4" stroke="#e57aa8" stroke-width=".8"/><path d="M82 78 m-3 0 a3 3 0 1 1 3 3 a5 5 0 0 1 -4.6 -5" stroke="#fff" stroke-width="1.3" fill="none"/>';
      case 'earring': return `<circle cx="${o.earL}" cy="63.5" r="2.2" fill="#f2c94c" stroke="#c9971a" stroke-width=".6"/><circle cx="${o.earR}" cy="63.5" r="2.2" fill="#f2c94c" stroke="#c9971a" stroke-width=".6"/>`;
      case 'headset': return `<rect x="${o.earR - 3.5}" y="51" width="7" height="12" rx="3.5" fill="#2a2a2e"/><path d="M${o.earR - 1} 61 Q80 72 67 70" stroke="#2a2a2e" stroke-width="1.6" fill="none"/><circle cx="66.5" cy="70" r="2.1" fill="#2a2a2e"/>`;
      case 'sweat': return '<path d="M83 38 Q78.5 46 83 49.5 Q87.5 46 83 38Z" fill="#9fd6f7" stroke="#4f9fd6" stroke-width=".8"/>';
      case 'sweatband': return '<rect x="34" y="37" width="52" height="7.5" rx="3.5" fill="#e2445f"/><path d="M37 40.8 L83 40.8" stroke="#fff" stroke-width="1.3"/>';
      case 'sparkle': return [[22, 30, 1], [98, 22, .8], [102, 60, .6], [18, 66, .55]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#f7d35c"/>`).join('');
      default: return '';
    }
  }
  // ---------- 手持（左下角）
  function hold(id, skin) {
    const hand = `<ellipse cx="33" cy="106" rx="5.5" ry="5" fill="${skin}" stroke="${shade(skin, -0.2)}" stroke-width=".8"/>`;
    let x = '';
    switch (id) {
      case 'book': x = '<g transform="rotate(-12 30 98)"><rect x="18" y="83" width="24" height="31" rx="2" fill="#2f5fb3"/><rect x="20" y="85" width="20" height="27" rx="1" fill="#4f86e6"/><text x="30" y="102" font-size="8.5" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">ABC</text></g>'; break;
      case 'boba': x = '<path d="M33 85 L37 70" stroke="#e2445f" stroke-width="3" stroke-linecap="round"/><path d="M20 84 L40 84 L37 116 L23 116Z" fill="#f5ead6" stroke="#c9a77a" stroke-width="1"/><path d="M21.6 97 L38.4 97 L37 116 L23 116Z" fill="#c8915a"/>' + [[25, 112], [29, 110], [33, 112], [27, 106], [31, 105], [35, 107]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#3a2418"/>`).join('') + '<path d="M19 84 L41 84" stroke="#c9a77a" stroke-width="2"/>'; break;
      case 'icecream': x = '<path d="M23 96 L37 96 L30 116Z" fill="#e0a868"/><path d="M25 100 L35 100 M27 105 L33 105" stroke="#c48a4a" stroke-width="1"/><circle cx="26.5" cy="92" r="6" fill="#f7c6d9"/><circle cx="33.5" cy="91" r="6" fill="#fff3c4"/><circle cx="30" cy="85" r="5.6" fill="#8a5a3a"/><circle cx="30.5" cy="79.5" r="2" fill="#e2445f"/>'; break;
      case 'balloon': x = '<path d="M33 104 Q27 92 25 72" stroke="#888" stroke-width="1" fill="none"/><ellipse cx="23" cy="61" rx="10" ry="12" fill="#e2445f"/><path d="M23 73 L21 76 L25 76Z" fill="#c43c52"/><ellipse cx="19.5" cy="56" rx="2.5" ry="4" fill="#fff" opacity=".45"/>'; break;
      case 'basketball': x = '<circle cx="27" cy="98" r="11.5" fill="#e8742c"/><path d="M15.5 98 L38.5 98 M27 86.5 L27 109.5 M19 90 Q24 98 19 106 M35 90 Q30 98 35 106" stroke="#7a3410" stroke-width="1.2" fill="none"/>'; break;
      case 'mic': x = '<rect x="29.5" y="92" width="6" height="22" rx="2" fill="#2a2a2e"/><circle cx="32.5" cy="87" r="7.5" fill="#9aa4ae"/><path d="M27 84 L38 84 M26 88 L39 88 M27.5 92 L37.5 92" stroke="#6f7880" stroke-width=".9"/>'; break;
      case 'wand': x = '<path d="M33 110 L22 79" stroke="#4a3a2a" stroke-width="3" stroke-linecap="round"/><path d="M21 66 l2.6 5.3 5.8.8 -4.2 4 1 5.8 -5.2 -2.8 -5.2 2.8 1 -5.8 -4.2 -4 5.8 -.8Z" fill="#f7d35c" stroke="#d9a21a" stroke-width=".8"/><circle cx="34" cy="70" r="1.3" fill="#f7d35c"/><circle cx="12" cy="80" r="1" fill="#f7d35c"/>'; break;
      case 'trophy': x = '<path d="M20 80 L40 80 Q40 97 30 99 Q20 97 20 80Z" fill="#f2c230" stroke="#c9971a" stroke-width=".8"/><path d="M20 84 Q13 84 14 90 Q16 94 21 93 M40 84 Q47 84 46 90 Q44 94 39 93" stroke="#f2c230" stroke-width="2.2" fill="none"/><rect x="28" y="99" width="4" height="6" fill="#d9a21a"/><rect x="22" y="105" width="16" height="6" rx="1" fill="#8a5a2a"/><path d="M30 84 l1.2 2.4 2.6.4 -1.9 1.8.5 2.6 -2.4 -1.3 -2.4 1.3.5 -2.6 -1.9 -1.8 2.6 -.4Z" fill="#fff6c9"/>'; break;
      case 'slimewand': x = '<path d="M33 112 L25 80" stroke="#7a5233" stroke-width="3" stroke-linecap="round"/><path d="M14 76 Q14 60 24 60 Q34 60 34 76 Q24 80 14 76Z" fill="#6fd38f" stroke="#3fa66b" stroke-width="1.2"/><path d="M15 76 Q16 82 18 78 M28 78 Q29 84 31 78" stroke="#6fd38f" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="69" r="1.8" fill="#2b2523"/><circle cx="28" cy="69" r="1.8" fill="#2b2523"/><ellipse cx="19" cy="64" rx="2.5" ry="1.4" fill="#fff" opacity=".7"/><path d="M18 60 L20 54 L23 58 L26 53 L28 59Z" fill="#f7d35c"/>'; break;
      case 'shadowstaff': x = '<path d="M34 116 L22 70" stroke="#2b2033" stroke-width="3.4" stroke-linecap="round"/><path d="M15 66 Q22 52 30 66" stroke="#4a3a6c" stroke-width="2.4" fill="none"/><circle cx="22" cy="62" r="13" fill="#9b6bff" opacity=".22"/><circle cx="22" cy="62" r="7" fill="#6b3fd1" stroke="#c9a6f2" stroke-width="1.4"/><circle cx="20" cy="60" r="2" fill="#fff" opacity=".8"/><circle cx="9" cy="54" r="1.3" fill="#c9a6f2"/><circle cx="36" cy="52" r="1.1" fill="#c9a6f2"/><circle cx="34" cy="74" r="1" fill="#c9a6f2"/>'; break;
      case 'coinbag': x = '<path d="M22 84 C10 92 8 116 16 118 L42 118 C52 116 50 92 38 84Z" fill="#b98a5a" stroke="#6b4a2c" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 84 L18 75 L25 78 L30 73 L35 78 L42 75 L39 84Z" fill="#c9a06a" stroke="#6b4a2c" stroke-width="1.6" stroke-linejoin="round"/><path d="M20 85 L40 85" stroke="#e2445f" stroke-width="3.2" stroke-linecap="round"/><circle cx="30" cy="100" r="8" fill="#f7d35c" stroke="#c98a12" stroke-width="1.5"/><path d="M30 95.5 L30 104.5" stroke="#c98a12" stroke-width="1.7" stroke-linecap="round"/><circle cx="14" cy="80" r="4.4" fill="#f7d35c" stroke="#c98a12" stroke-width="1.2"/><circle cx="46" cy="76" r="3.6" fill="#f7d35c" stroke="#c98a12" stroke-width="1.1"/>'; break;
      case 'lantern': x = '<circle cx="25" cy="87" r="21" fill="#ffe680" opacity=".4"/><path d="M34 108 Q38 78 25 69" stroke="#6b5230" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M25 69 L25 73" stroke="#6b5230" stroke-width="1.6"/><path d="M15 78 L35 78 L31 72 L19 72Z" fill="#8a6d4a" stroke="#5a4320" stroke-width="1.2"/><rect x="16" y="78" width="18" height="21" rx="3" fill="#fff3c4" stroke="#8a6d4a" stroke-width="2"/><path d="M25 95 C20 93.500 21 88 25 82.500 C29 88 30 93.500 25 95Z" fill="#f29d4c"/><rect x="14.500" y="98" width="21" height="4" rx="1.600" fill="#8a6d4a"/><path d="M8 66 l1.400 3 3 1.400 -3 1.400 -1.400 3 -1.400 -3 -3 -1.400 3 -1.400Z" fill="#8d8be0"/><circle cx="43" cy="66" r="1.600" fill="#8d8be0"/>'; break;
      case 'spyglass': x = '<g transform="translate(25 84) rotate(24)"><path d="M-5.500 34 H5.500 V14 H-5.500Z" fill="#f7d35c" stroke="#b98a12" stroke-width="1.6"/><path d="M-7.500 15 H7.500 V-7 H-7.500Z" fill="#8a5a2c" stroke="#5a3418" stroke-width="1.6"/><path d="M-9.500 -6 H9.500 V-30 H-9.500Z" fill="#a8693a" stroke="#5a3418" stroke-width="1.6"/><path d="M-11 -27 H11 V-34 H-11Z M-8.500 13 H8.500 V17 H-8.500Z M-10.500 -8 H10.500 V-4 H-10.500Z" fill="#f7d35c" stroke="#b98a12" stroke-width="1.5"/><ellipse cx="0" cy="-34" rx="9.500" ry="3.200" fill="#bfe7ff" stroke="#b98a12" stroke-width="1.4"/><path d="M-5 -24 V-11" stroke="#d9a878" stroke-width="2" stroke-linecap="round"/></g><path d="M44 50 l1.600 3.600 3.600 1.600 -3.600 1.600 -1.600 3.600 -1.600 -3.600 -3.600 -1.600 3.600 -1.600Z" fill="#fff" stroke="#8fd0f5" stroke-width=".8"/>'; break;
      case 'quill': x = '<path d="M35 113 C28 98 22 84 17 58" stroke="#8a6d4a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M30 100 C22 100 14 94 11 86 L17 86 C10 80 6 72 6 64 L12 67 C9 60 10 52 14 44 C19 48 21 53 22 58 L26 53 C29 62 30 68 29 73 L33 70 C36 82 35 92 30 100Z" fill="#fffaf0" stroke="#8a6d4a" stroke-width="1.5" stroke-linejoin="round"/><path d="M30 100 C25 86 19 70 15 48 M26 88 L18 84 M27 90 L32 80 M22 76 L12 71 M23 78 L28 68 M19 64 L13 58 M20 66 L24 59" stroke="#c9b48c" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M14 44 C19 48 21 53 22 58 L17 60 L12 55 C12 51 12 48 14 44Z" fill="#a5d46a"/><path d="M35 113 L38 119" stroke="#2b2523" stroke-width="2" stroke-linecap="round"/><path d="M42 74 l1.600 3.400 3.400 1.600 -3.400 1.600 -1.600 3.400 -1.600 -3.400 -3.400 -1.600 3.400 -1.600Z" fill="#f7d35c"/><circle cx="4" cy="96" r="1.500" fill="#f7d35c"/><circle cx="38" cy="58" r="1.300" fill="#f7d35c"/>'; break;
      case 'jtbook': x = '<circle cx="30" cy="97" r="17" fill="#9fd6f7" opacity=".35"/><g transform="rotate(-10 30 98)"><path d="M15 88 Q22.5 84 30 88 L30 112 Q22.5 108 15 112Z" fill="#fff" stroke="#2f5fb3" stroke-width="1.6"/><path d="M45 88 Q37.5 84 30 88 L30 112 Q37.5 108 45 112Z" fill="#fff" stroke="#2f5fb3" stroke-width="1.6"/><path d="M18 93 L27 94.5 M18 98 L27 99.5 M18 103 L27 104.5 M33 94.5 L42 93 M33 99.5 L42 98" stroke="#7fa6e6" stroke-width="1.1"/></g><path d="M30 71 l1.6 3.3 3.6.5 -2.6 2.5.6 3.6 -3.2 -1.7 -3.2 1.7.6 -3.6 -2.6 -2.5 3.6 -.5Z" fill="#f7d35c"/><circle cx="16" cy="80" r="1.4" fill="#f7d35c"/><circle cx="44" cy="78" r="1.2" fill="#f7d35c"/>'; break;
      case 'sign': x = '<path d="M30 117 L30 96" stroke="#a07a4f" stroke-width="3"/><rect x="14" y="75" width="32" height="22" rx="3" fill="#fff" stroke="#e2445f" stroke-width="2"/><text x="30" y="91" font-size="12.5" font-weight="900" text-anchor="middle" fill="#e2445f" font-family="Arial,sans-serif">A+</text>'; break;
      default: return '';
    }
    return x + hand;
  }

  // ---------- 寵物（在 0–100 的格子裡畫，之後縮小放在右下角）
  function pet(id) {
    const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 4}" fill="#2b2523"/><circle cx="${x + 1.3}" cy="${y - 1.3}" r="1.3" fill="#fff"/>`;
    switch (id) {
      case 'cat': return `<path d="M22 40 L28 10 L46 30 Z M78 40 L72 10 L54 30Z" fill="#f2a65a"/><circle cx="50" cy="56" r="34" fill="#f2a65a"/><path d="M26 18 L30 34 L38 30Z M74 18 L70 34 L62 30Z" fill="#f7c9a0"/>${eye(38, 52)}${eye(62, 52)}<path d="M46 64 L54 64 L50 68Z" fill="#e26d7d"/><path d="M20 62 L36 64 M20 70 L36 68 M80 62 L64 64 M80 70 L64 68" stroke="#7a4b2a" stroke-width="1.6"/>`;
      case 'dog': return `<circle cx="50" cy="56" r="33" fill="#c8a27a"/><path d="M18 30 Q8 60 22 72 Q30 52 30 36Z M82 30 Q92 60 78 72 Q70 52 70 36Z" fill="#7a5233"/>${eye(38, 50)}${eye(62, 50)}<ellipse cx="50" cy="66" rx="13" ry="10" fill="#efe1cf"/><ellipse cx="50" cy="61" rx="5" ry="3.6" fill="#2b2523"/><path d="M50 65 L50 70 Q46 74 43 71 M50 70 Q54 74 57 71" stroke="#2b2523" stroke-width="1.6" fill="none"/>`;
      case 'rabbit': return `<ellipse cx="36" cy="20" rx="9" ry="24" fill="#f4f1ee"/><ellipse cx="64" cy="20" rx="9" ry="24" fill="#f4f1ee"/><ellipse cx="36" cy="20" rx="4" ry="17" fill="#f3b7c6"/><ellipse cx="64" cy="20" rx="4" ry="17" fill="#f3b7c6"/><circle cx="50" cy="62" r="30" fill="#f4f1ee" stroke="#ddd6cf" stroke-width="1.5"/>${eye(39, 58)}${eye(61, 58)}<path d="M47 68 L53 68 L50 71Z" fill="#e26d7d"/><circle cx="32" cy="70" r="4" fill="#f3b7c6" opacity=".7"/><circle cx="68" cy="70" r="4" fill="#f3b7c6" opacity=".7"/>`;
      case 'shiba': return `<path d="M20 40 L26 10 L44 28Z M80 40 L74 10 L56 28Z" fill="#d9822b"/><circle cx="50" cy="56" r="34" fill="#d9822b"/><path d="M24 62 Q30 92 50 92 Q70 92 76 62 Q64 56 50 70 Q36 56 24 62Z" fill="#f8efe2"/>${eye(38, 50)}${eye(62, 50)}<ellipse cx="50" cy="66" rx="5" ry="3.6" fill="#2b2523"/><circle cx="34" cy="44" r="3" fill="#f8efe2"/><circle cx="66" cy="44" r="3" fill="#f8efe2"/>`;
      case 'hamster': return `<circle cx="26" cy="28" r="10" fill="#e8b77d"/><circle cx="74" cy="28" r="10" fill="#e8b77d"/><ellipse cx="50" cy="60" rx="38" ry="34" fill="#e8b77d"/><ellipse cx="50" cy="70" rx="26" ry="22" fill="#fbeedd"/>${eye(36, 52, 3.6)}${eye(64, 52, 3.6)}<path d="M47 62 L53 62 L50 65Z" fill="#e26d7d"/><circle cx="26" cy="64" r="6" fill="#f3b7c6" opacity=".6"/><circle cx="74" cy="64" r="6" fill="#f3b7c6" opacity=".6"/>`;
      case 'owl': return `<path d="M20 26 L32 34 M80 26 L68 34" stroke="#7a5233" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="58" rx="34" ry="36" fill="#9b6b43"/><ellipse cx="50" cy="70" rx="20" ry="22" fill="#e4c9a5"/><circle cx="36" cy="46" r="12" fill="#fff"/><circle cx="64" cy="46" r="12" fill="#fff"/>${eye(36, 46, 6)}${eye(64, 46, 6)}<path d="M46 56 L54 56 L50 64Z" fill="#f2b705"/>`;
      case 'panda': return `<circle cx="22" cy="28" r="12" fill="#2b2523"/><circle cx="78" cy="28" r="12" fill="#2b2523"/><circle cx="50" cy="56" r="34" fill="#fbfbfb" stroke="#ddd" stroke-width="1.5"/><ellipse cx="37" cy="52" rx="9" ry="11" fill="#2b2523" transform="rotate(-20 37 52)"/><ellipse cx="63" cy="52" rx="9" ry="11" fill="#2b2523" transform="rotate(20 63 52)"/><circle cx="38" cy="51" r="3" fill="#fff"/><circle cx="62" cy="51" r="3" fill="#fff"/><ellipse cx="50" cy="66" rx="5" ry="3.6" fill="#2b2523"/>`;
      case 'dino': return `<path d="M30 30 L36 16 L42 28 L48 12 L54 26 L62 12 L66 28 L72 18 L74 32Z" fill="#2f8f5b"/><ellipse cx="50" cy="58" rx="34" ry="32" fill="#56c08a"/><ellipse cx="50" cy="72" rx="22" ry="16" fill="#c8f0d8"/>${eye(38, 50)}${eye(62, 50)}<path d="M40 70 Q50 78 60 70" stroke="#2b2523" stroke-width="2" fill="none"/><circle cx="44" cy="64" r="1.6" fill="#2f8f5b"/><circle cx="56" cy="64" r="1.6" fill="#2f8f5b"/>`;
      case 'dragon': return `<path d="M10 54 Q0 30 20 22 Q18 40 30 46Z M90 54 Q100 30 80 22 Q82 40 70 46Z" fill="#f2c94c"/><path d="M34 26 L28 6 L42 22Z M66 26 L72 6 L58 22Z" fill="#f6e7b0"/><ellipse cx="50" cy="58" rx="33" ry="32" fill="#d94a3a"/><ellipse cx="50" cy="72" rx="20" ry="14" fill="#f5b38f"/>${eye(38, 50)}${eye(62, 50)}<circle cx="45" cy="68" r="2" fill="#7a2a20"/><circle cx="55" cy="68" r="2" fill="#7a2a20"/><path d="M40 80 Q50 84 60 80" stroke="#7a2a20" stroke-width="2" fill="none"/>`;
      case 'phoenix': return `<path d="M50 90 Q30 96 18 80 Q34 84 42 76Z M50 90 Q70 96 82 80 Q66 84 58 76Z" fill="#f29d4c"/><path d="M14 52 Q2 30 20 18 Q22 40 34 46Z M86 52 Q98 30 80 18 Q78 40 66 46Z" fill="#f2c94c"/><ellipse cx="50" cy="56" rx="28" ry="30" fill="#e8553b"/><path d="M42 26 Q44 6 50 2 Q56 6 58 26Z" fill="#f2c94c"/>${eye(40, 52)}${eye(60, 52)}<path d="M45 62 L55 62 L50 70Z" fill="#f2c94c"/>`;
      case 'whale': return `<path d="M84 52 Q98 40 96 30 Q90 40 82 44Z M84 56 Q98 66 96 76 Q90 66 82 62Z" fill="#3b78c4"/><ellipse cx="46" cy="58" rx="40" ry="30" fill="#4f93dd"/><path d="M10 62 Q46 92 84 62 Q46 78 10 62Z" fill="#cfe6fb"/>${eye(30, 52)}<path d="M40 20 Q40 10 34 6 M40 20 Q42 10 48 8" stroke="#7fb8e6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="62" r="3" fill="#f3b7c6" opacity=".6"/>`;
      case 'penguin': return `<ellipse cx="50" cy="58" rx="32" ry="36" fill="#2b2f3a"/><ellipse cx="50" cy="64" rx="22" ry="28" fill="#fbfbfb"/>${eye(40, 46)}${eye(60, 46)}<path d="M44 54 L56 54 L50 61Z" fill="#f29d4c"/><path d="M34 94 L44 92 L40 98Z M66 94 L56 92 L60 98Z" fill="#f29d4c"/><circle cx="34" cy="58" r="4" fill="#f3b7c6" opacity=".6"/><circle cx="66" cy="58" r="4" fill="#f3b7c6" opacity=".6"/>`;
      case 'turtle': return `<ellipse cx="86" cy="58" rx="12" ry="10" fill="#8fd18a"/>${eye(88, 55, 3)}<ellipse cx="28" cy="86" rx="9" ry="6" fill="#8fd18a"/><ellipse cx="72" cy="86" rx="9" ry="6" fill="#8fd18a"/><path d="M14 74 Q14 34 50 32 Q86 34 86 74Z" fill="#3f8f4f"/><path d="M50 36 L50 72 M30 46 L70 46 M24 62 L76 62" stroke="#2c6a39" stroke-width="2"/><path d="M10 74 L90 74" stroke="#2c6a39" stroke-width="4" stroke-linecap="round"/>`;
      case 'fox': return `<path d="M18 44 L24 8 L46 32Z M82 44 L76 8 L54 32Z" fill="#e8742c"/><path d="M24 18 L28 36 L38 32Z M76 18 L72 36 L62 32Z" fill="#2b2523"/><path d="M14 46 Q16 84 50 92 Q84 84 86 46 Q70 30 50 30 Q30 30 14 46Z" fill="#e8742c"/><path d="M22 60 Q34 64 50 88 Q66 64 78 60 Q66 76 50 92 Q34 76 22 60Z" fill="#fbf1e4"/>${eye(38, 54)}${eye(62, 54)}<ellipse cx="50" cy="78" rx="4.5" ry="3.2" fill="#2b2523"/>`;
      case 'unicorn': return `<path d="M44 26 L50 0 L56 26Z" fill="#f2c94c"/><path d="M46 18 L54 14 M45 23 L55 19" stroke="#e8a92c" stroke-width="1.4"/><path d="M26 34 L30 14 L42 28Z M74 34 L70 14 L58 28Z" fill="#fbfbfb" stroke="#e5dfe8" stroke-width="1.2"/><path d="M70 26 Q92 30 88 64 Q84 50 74 44Z" fill="#c39be8"/><path d="M68 32 Q86 44 80 72 Q76 56 70 48Z" fill="#f3a5c8"/><circle cx="50" cy="58" r="32" fill="#fbfbfb" stroke="#e5dfe8" stroke-width="1.5"/>${eye(39, 54)}${eye(61, 54)}<ellipse cx="50" cy="74" rx="14" ry="9" fill="#f6dce9"/><circle cx="45" cy="74" r="1.6" fill="#b07aa0"/><circle cx="55" cy="74" r="1.6" fill="#b07aa0"/>`;
      case 'scholarowl': return `<ellipse cx="50" cy="62" rx="32" ry="32" fill="#a0764e"/><ellipse cx="50" cy="74" rx="19" ry="17" fill="#e6cfae"/><path d="M40 72 L44 76 L48 72 M52 72 L56 76 L60 72 M46 80 L50 84 L54 80" stroke="#c9a77a" stroke-width="1.2" fill="none"/><circle cx="38" cy="54" r="10.5" fill="#fff"/><circle cx="62" cy="54" r="10.5" fill="#fff"/><circle cx="38" cy="55" r="5" fill="#2b2523"/><circle cx="62" cy="55" r="5" fill="#2b2523"/><circle cx="39.5" cy="53.5" r="1.6" fill="#fff"/><circle cx="63.5" cy="53.5" r="1.6" fill="#fff"/><circle cx="38" cy="54" r="12" fill="none" stroke="#2b2523" stroke-width="2"/><circle cx="62" cy="54" r="12" fill="none" stroke="#2b2523" stroke-width="2"/><path d="M46 65 L50 71 L54 65Z" fill="#f2a93b"/><path d="M24 24 L50 13 L76 24 L50 35Z" fill="#2b2523"/><path d="M35 28 L35 36 Q50 42 65 36 L65 28 L50 35Z" fill="#2b2523"/><path d="M76 24 L78 38" stroke="#f2c94c" stroke-width="2"/><circle cx="78" cy="39" r="2.6" fill="#f2c94c"/>`;
      case 'crownslime': return `<path d="M10 90 Q6 44 50 34 Q94 44 90 90 Q50 100 10 90Z" fill="#6fd38f" stroke="#3fa66b" stroke-width="2"/><ellipse cx="34" cy="54" rx="7" ry="10" fill="#fff" opacity=".45"/>${eye(38, 66)}${eye(62, 66)}<path d="M42 78 Q50 84 58 78" stroke="#2b6b45" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="76" rx="5" ry="3" fill="#f39bb0" opacity=".6"/><ellipse cx="70" cy="76" rx="5" ry="3" fill="#f39bb0" opacity=".6"/><path d="M30 38 L32 14 L41 26 L50 8 L59 26 L68 14 L70 38Z" fill="#f7d35c" stroke="#b98a12" stroke-width="1.6"/><circle cx="50" cy="28" r="3.2" fill="#e2445f"/><circle cx="38" cy="32" r="2" fill="#3b78c4"/><circle cx="62" cy="32" r="2" fill="#3b78c4"/>`;
      case 'golem': return `<rect x="6" y="56" width="18" height="30" rx="8" fill="#8d959c"/><rect x="76" y="56" width="18" height="30" rx="8" fill="#8d959c"/><path d="M20 32 Q20 18 50 18 Q80 18 80 32 L84 86 Q50 98 16 86Z" fill="#a3abb2" stroke="#6f777e" stroke-width="2"/><path d="M28 30 L36 40 M70 74 L62 66 M30 70 L38 74" stroke="#6f777e" stroke-width="1.8"/><path d="M24 22 Q34 16 40 22 Q34 26 24 22Z M62 20 Q70 14 78 22 Q70 24 62 20Z" fill="#6fae5a"/><rect x="33" y="44" width="12" height="8" rx="2" fill="#2b3440"/><rect x="55" y="44" width="12" height="8" rx="2" fill="#2b3440"/><rect x="36" y="46" width="6" height="4" rx="1" fill="#7fd8ff"/><rect x="58" y="46" width="6" height="4" rx="1" fill="#7fd8ff"/><path d="M46 70 L50 62 L54 70 L50 78Z" fill="#7fd8ff" stroke="#3b9fd1" stroke-width="1"/><circle cx="50" cy="70" r="11" fill="#7fd8ff" opacity=".18"/>`;
      case 'shadowcat': return `<path d="M84 74 Q100 60 92 40" stroke="#2e2440" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 40 L26 8 L46 30Z M78 40 L74 8 L54 30Z" fill="#2e2440"/><path d="M27 18 L30 32 L38 29Z M73 18 L70 32 L62 29Z" fill="#7b4fc8"/><circle cx="50" cy="58" r="33" fill="#2e2440"/><ellipse cx="37" cy="54" rx="7" ry="8" fill="#f7d35c"/><ellipse cx="63" cy="54" rx="7" ry="8" fill="#f7d35c"/><ellipse cx="37" cy="54" rx="2" ry="6" fill="#1a1424"/><ellipse cx="63" cy="54" rx="2" ry="6" fill="#1a1424"/><path d="M46 68 L54 68 L50 72Z" fill="#c9a6f2"/><path d="M50 72 Q46 77 42 75 M50 72 Q54 77 58 75" stroke="#c9a6f2" stroke-width="1.6" fill="none"/><path d="M24 66 L10 63 M24 70 L10 72 M76 66 L90 63 M76 70 L90 72" stroke="#7b4fc8" stroke-width="1.2"/>` + [[14, 24], [88, 22], [8, 50]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.4)" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#c9a6f2"/>`).join('');
      case 'icedragon': return `<path d="M24 52 Q-2 22 2 50 Q10 46 12 56 Q18 50 22 60Z M76 52 Q102 22 98 50 Q90 46 88 56 Q82 50 78 60Z" fill="#9fd6f7" stroke="#5aa8d9" stroke-width="1.4"/><path d="M34 28 L26 2 L44 22Z M66 28 L74 2 L56 22Z" fill="#e8f7ff" stroke="#7fc8f2" stroke-width="1.4"/><ellipse cx="50" cy="58" rx="32" ry="31" fill="#cfeeff" stroke="#7fc8f2" stroke-width="1.6"/><path d="M40 30 L44 22 L48 30 L52 22 L56 30 L60 22 L62 32Z" fill="#7fc8f2"/><ellipse cx="50" cy="73" rx="19" ry="13" fill="#eefaff"/>${eye(38, 52)}${eye(62, 52)}<circle cx="45" cy="70" r="2" fill="#5aa8d9"/><circle cx="55" cy="70" r="2" fill="#5aa8d9"/>` + [[12, 82], [88, 84], [50, 4]].map(([x, y]) => `<g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M${x - 5} ${y} L${x + 5} ${y} M${x} ${y - 5} L${x} ${y + 5} M${x - 3.5} ${y - 3.5} L${x + 3.5} ${y + 3.5} M${x - 3.5} ${y + 3.5} L${x + 3.5} ${y - 3.5}"/></g>`).join('');
      case 'imp': return `<path d="M26 54 Q4 28 2 56 Q12 52 14 62 Q20 56 24 66Z M74 54 Q96 28 98 56 Q88 52 86 62 Q80 56 76 66Z" fill="#5a1f2e"/><path d="M80 82 Q98 86 94 70 L98 66 L90 66" stroke="#c8333f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 30 Q28 12 36 4 Q36 18 44 26Z M66 30 Q72 12 64 4 Q64 18 56 26Z" fill="#3a1f2e"/><circle cx="50" cy="58" r="32" fill="#e8553b"/><ellipse cx="50" cy="72" rx="18" ry="12" fill="#f29d7c"/><path d="M32 46 L44 50 M68 46 L56 50" stroke="#5a1f2e" stroke-width="2.4" stroke-linecap="round"/>${eye(39, 56)}${eye(61, 56)}<path d="M40 72 Q50 80 60 72" stroke="#5a1f2e" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M44 74 L46 78 L48 74 M52 74 L54 78 L56 74" fill="#fff"/>`;
      case 'galaxydragon': return `<path d="M28 52 Q0 16 0 50 Q9 45 11 56 Q18 49 22 61Z M72 52 Q100 16 100 50 Q91 45 89 56 Q82 49 78 61Z" fill="#5b3fb8"/><path d="M35 28 L28 3 L45 24Z M65 28 L72 3 L55 24Z" fill="#f7d35c"/><ellipse cx="50" cy="58" rx="32" ry="31" fill="#2f3a8f"/><ellipse cx="50" cy="73" rx="19" ry="13" fill="#7b8cf0"/>` + [[30, 44], [70, 40], [62, 30], [26, 64], [76, 66], [44, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('') + `<path d="M50 34 l1.4 2.8 3 .4 -2.2 2.1.5 3 -2.7 -1.4 -2.7 1.4.5 -3 -2.2 -2.1 3 -.4Z" fill="#f7d35c"/>${eye(39, 54)}${eye(61, 54)}<circle cx="45" cy="71" r="2" fill="#2f3a8f"/><circle cx="55" cy="71" r="2" fill="#2f3a8f"/><circle cx="50" cy="95" r="5.5" fill="#c9a6f2" stroke="#fff" stroke-width="1.2"/>`;
      case 'chihuahua': return `<path d="M16 48 L8 6 L42 30Z M84 48 L92 6 L58 30Z" fill="#e0b27a"/><path d="M19 38 L15 17 L35 31Z M81 38 L85 17 L65 31Z" fill="#f3c9c9"/><ellipse cx="50" cy="58" rx="31" ry="30" fill="#e0b27a"/><ellipse cx="50" cy="73" rx="15" ry="11" fill="#f6e6cf"/>${eye(37, 54, 5.6)}${eye(63, 54, 5.6)}<ellipse cx="50" cy="67" rx="4.5" ry="3.2" fill="#2b2523"/><path d="M50 70 Q46 75 42 72 M50 70 Q54 75 58 72" stroke="#2b2523" stroke-width="1.6" fill="none"/>`;
      case 'corgi': return `<path d="M18 46 L22 6 L46 30Z M82 46 L78 6 L54 30Z" fill="#e8913a"/><path d="M24 36 L25 15 L39 30Z M76 36 L75 15 L61 30Z" fill="#f7d3b0"/><circle cx="50" cy="58" r="33" fill="#e8913a"/><path d="M50 30 L44 50 Q30 62 34 80 Q50 93 66 80 Q70 62 56 50Z" fill="#fbf4ea"/>${eye(35, 52)}${eye(65, 52)}<ellipse cx="50" cy="67" rx="5" ry="3.6" fill="#2b2523"/><path d="M45 75 Q50 79 55 75" stroke="#2b2523" stroke-width="1.6" fill="none"/>`;
      case 'slime': return `<path d="M50 12 Q62 34 80 50 Q97 66 86 83 Q76 95 50 95 Q24 95 14 83 Q3 66 20 50 Q38 34 50 12Z" fill="#6fd38f" stroke="#3fa66b" stroke-width="2"/><ellipse cx="33" cy="54" rx="6" ry="10" fill="#fff" opacity=".55"/>${eye(38, 68, 5)}${eye(62, 68, 5)}<path d="M44 80 Q50 85 56 80" stroke="#2b5a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      case 'ghost': return `<path d="M18 92 L18 46 Q18 10 50 10 Q82 10 82 46 L82 92 L71 83 L61 93 L50 83 L39 93 L29 83Z" fill="#fbfbff" stroke="#c9cde6" stroke-width="2"/>${eye(38, 46, 5)}${eye(62, 46, 5)}<ellipse cx="50" cy="62" rx="5" ry="6" fill="#2b2523"/><circle cx="28" cy="57" r="5" fill="#f3b7c6" opacity=".7"/><circle cx="72" cy="57" r="5" fill="#f3b7c6" opacity=".7"/>`;
      case 'wingdragon': return `<path d="M28 52 Q2 18 0 50 Q9 45 11 56 Q18 49 22 61Z M72 52 Q98 18 100 50 Q91 45 89 56 Q82 49 78 61Z" fill="#6a4bb8"/><path d="M36 30 L31 6 L45 25Z M64 30 L69 6 L55 25Z" fill="#f2c94c"/><ellipse cx="50" cy="58" rx="30" ry="30" fill="#9b7be0"/><path d="M42 30 L46 22 L50 30 L54 22 L58 30Z" fill="#6a4bb8"/><ellipse cx="50" cy="73" rx="18" ry="12" fill="#ddd0f7"/>${eye(39, 52)}${eye(61, 52)}<circle cx="45" cy="71" r="2" fill="#4a3488"/><circle cx="55" cy="71" r="2" fill="#4a3488"/>`;
      case 'pegasus': return `<path d="M26 58 Q-2 44 3 16 Q13 30 22 29 Q17 40 30 47 Q20 50 26 58Z M74 58 Q102 44 97 16 Q87 30 78 29 Q83 40 70 47 Q80 50 74 58Z" fill="#fff" stroke="#cfd8ef" stroke-width="1.6"/><path d="M8 26 Q16 36 24 38 M92 26 Q84 36 76 38" stroke="#cfd8ef" stroke-width="1.4" fill="none"/><path d="M44 26 L50 0 L56 26Z" fill="#f7d35c"/><path d="M46 17 L54 13 M45 22 L55 18" stroke="#e8a92c" stroke-width="1.3"/><circle cx="50" cy="60" r="30" fill="#fff" stroke="#e5dfe8" stroke-width="1.5"/><path d="M26 46 Q28 26 50 26 Q70 26 76 40 Q64 32 52 34 Q36 36 26 46Z" fill="#f29dc4"/><path d="M76 40 Q86 52 80 70 Q76 56 70 50Z" fill="#8fc8f2"/><path d="M50 26 Q62 26 72 32 Q60 30 50 31Z" fill="#c9a6f2"/>${eye(39, 58)}${eye(61, 58)}<ellipse cx="50" cy="77" rx="13" ry="8" fill="#f6dce9"/><circle cx="46" cy="77" r="1.5" fill="#b07aa0"/><circle cx="54" cy="77" r="1.5" fill="#b07aa0"/>`;
      case 'kitsune': return `<g fill="#fff6ea" stroke="#f0c39a" stroke-width="1.5">${[-64, -32, 0, 32, 64].map(a => `<ellipse cx="50" cy="26" rx="9" ry="26" transform="rotate(${a} 50 66)"/>`).join('')}</g>${[-64, -32, 0, 32, 64].map(a => `<circle cx="50" cy="4" r="5" fill="#f29d4c" transform="rotate(${a} 50 66)"/>`).join('')}<path d="M20 48 L24 14 L44 34Z M80 48 L76 14 L56 34Z" fill="#fff6ea" stroke="#f0c39a" stroke-width="1.5"/><path d="M25 40 L27 22 L38 34Z M75 40 L73 22 L62 34Z" fill="#f3b7c6"/><path d="M16 50 Q18 86 50 94 Q82 86 84 50 Q70 34 50 34 Q30 34 16 50Z" fill="#fff6ea" stroke="#f0c39a" stroke-width="1.5"/>${eye(38, 60)}${eye(62, 60)}<path d="M46 42 Q50 48 54 42 M32 52 L40 54 M68 52 L60 54" stroke="#e2445f" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="80" rx="4" ry="3" fill="#2b2523"/>`;
      case 'golddragon': return `<path d="M10 54 Q0 30 20 22 Q18 40 30 46Z M90 54 Q100 30 80 22 Q82 40 70 46Z" fill="#e8553b"/><path d="M34 26 L25 3 L44 22Z M66 26 L75 3 L56 22Z" fill="#c98a12"/><ellipse cx="50" cy="58" rx="33" ry="32" fill="#f2c230"/><path d="M40 28 L44 20 L48 28 L52 20 L56 28 L60 20 L62 30Z" fill="#e8553b"/><ellipse cx="50" cy="72" rx="20" ry="14" fill="#fbe7a0"/>${eye(38, 50)}${eye(62, 50)}<circle cx="45" cy="68" r="2" fill="#8a5a10"/><circle cx="55" cy="68" r="2" fill="#8a5a10"/><path d="M32 70 Q14 72 6 90 M68 70 Q86 72 94 90" stroke="#c98a12" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="50" cy="94" r="6" fill="#bfe7ff" stroke="#7fb8e6" stroke-width="1.5"/>`;
      case 'minimimic': return `<g transform="translate(0 4) scale(.5)">${BOS('mimic', {lv: 3})}</g>`;   // BOSS 的小分身
      case 'tumbler': case 'memghost': case 'echobat': case 'bookworm': case 'hydra': case 'kraken': case 'treant': case 'gear': return `<g transform="translate(0 4) scale(.5)">${BOS(id, {})}</g>`;
      case 'bst904': case 'bst915': case 'bst916': return `<g transform="translate(-10 -16) scale(.6)">${BST(id.slice(3), 2)}</g>`;   // 班級聖獸的小分身
      default: return '';
    }
  }

  function bgSVG(id, c) {
    let s = `<rect width="120" height="120" fill="${c}"/>`;
    if (id === 'night') s += [[18, 20], [96, 16], [104, 52], [14, 64], [30, 98], [100, 92], [80, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.2 : 1.8}" fill="#fff" opacity=".85"/>`).join('');
    if (id === 'sunset') s = `<defs><linearGradient id="avsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a96b"/><stop offset="1" stop-color="#e4606d"/></linearGradient></defs><rect width="120" height="120" fill="url(#avsun)"/>`;
    if (id === 'gold') s += '<circle cx="60" cy="56" r="52" fill="#fff" opacity=".25"/>';
    if (id === 'library') s += [0, 1, 2].map(r => `<rect x="0" y="${18 + r * 34}" width="120" height="3" fill="#a07a4f"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<rect x="${4 + k * 12}" y="${21 + r * 34 - 22 + (k % 3) * 3}" width="8" height="${22 - (k % 3) * 3}" fill="${['#c8473a', '#3b6fd1', '#3fa66b', '#f2c94c', '#8a5cc8'][(k + r) % 5]}" opacity=".55"/>`).join('')).join('');
    if (id === 'stage') s += '<path d="M60 -10 L20 120 L100 120Z" fill="#fff6c9" opacity=".22"/><path d="M0 0 Q14 40 6 120 L0 120Z M120 0 Q106 40 114 120 L120 120Z" fill="#9c2b3a"/>';
    if (id === 'rainbow') s = `<rect width="120" height="120" fill="#eaf6ff"/>` + ['#e85d75', '#f29d4c', '#f2c94c', '#5fae5a', '#3b78c4', '#8a5cc8'].map((cc, i) => `<path d="M${-6 + i * 7} 120 A${66 - i * 7} ${66 - i * 7} 0 0 1 ${126 - i * 7} 120" fill="none" stroke="${cc}" stroke-width="7" opacity=".75"/>`).join('');
    if (id === 'fireworks') s += [[24, 26, '#f2c94c'], [94, 22, '#e85d75'], [100, 74, '#7fb8e6'], [16, 80, '#5fae5a']].map(([x, y, cc]) => [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${x} ${y} L${(x + 11 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(y + 11 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="${cc}" stroke-width="2" stroke-linecap="round"/>`).join('')).join('');
    if (id === 'space') s += '<circle cx="98" cy="24" r="12" fill="#f29d4c"/><ellipse cx="98" cy="24" rx="20" ry="4" fill="none" stroke="#f6c98b" stroke-width="2" transform="rotate(-20 98 24)"/><circle cx="18" cy="90" r="7" fill="#7fb8e6"/>' + [[30, 18], [70, 10], [10, 46], [108, 60], [52, 104], [100, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('');
    if (id === 'badgewall') s += [[18, 20, '#f2c94c'], [100, 18, '#e2445f'], [12, 60, '#46c08a'], [108, 58, '#7fc8f2'], [20, 100, '#c9a6f2'], [100, 100, '#f29d4c'], [60, 8, '#f2c94c']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${c}" stroke="#fff" stroke-width="1.6"/><path transform="translate(${x} ${y}) scale(.45)" d="M0 -8 L2.4 -2.6 8 -2.4 3.6 1.6 5 7.4 0 4.2 -5 7.4 -3.6 1.6 -8 -2.4 -2.4 -2.6Z" fill="#fff"/>`).join('');
    if (id === 'ocean') s = '<defs><linearGradient id="avsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0f2"/><stop offset="1" stop-color="#2f78c0"/></linearGradient></defs><rect width="120" height="120" fill="url(#avsea)"/><path d="M0 104 Q10 96 20 104 T40 104 T60 104 T80 104 T100 104 T120 104 L120 120 L0 120Z" fill="#e8d49a"/><path d="M14 104 Q10 86 16 72 M20 104 Q24 90 20 80" stroke="#3fa66b" stroke-width="3" fill="none" stroke-linecap="round"/>' + [[24, 30, 4], [30, 18, 2.5], [100, 40, 3.5], [94, 26, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>`).join('');
    if (id === 'sakura') s += [[16, 18, 0], [98, 14, 40], [104, 56, 80], [12, 70, 120], [26, 104, 160], [96, 98, 200], [60, 8, 240]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 Q-5 -6 0 -10 Q5 -6 0 0Z M0 0 Q6 -3 9 2 Q4 5 0 0Z M0 0 Q-6 -3 -9 2 Q-4 5 0 0Z" fill="#f29dc4" opacity=".75"/></g>`).join('');
    if (id === 'aurora') s += '<path d="M-10 40 Q30 10 60 34 T130 26 L130 50 Q90 30 60 56 T-10 60Z" fill="#46e0a0" opacity=".45"/><path d="M-10 62 Q30 40 64 60 T130 52 L130 70 Q96 56 62 76 T-10 80Z" fill="#9b7be0" opacity=".4"/>' + [[18, 14], [96, 10], [70, 20], [40, 90], [104, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join('');
    if (id === 'glacier') s = '<defs><linearGradient id="avice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe7ff"/><stop offset="1" stop-color="#eef9ff"/></linearGradient></defs><rect width="120" height="120" fill="url(#avice)"/><path d="M-4 120 L20 58 L34 82 L52 40 L72 78 L88 52 L124 120Z" fill="#dff3ff" stroke="#9fd6f7" stroke-width="1.5"/><path d="M52 40 L46 56 L52 52 L58 60Z M20 58 L16 72 L22 68Z M88 52 L84 66 L90 62Z" fill="#fff"/>' + [[14, 20], [100, 16], [60, 12], [108, 46], [8, 44]].map(([x, y]) => `<g stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M${x - 4} ${y} L${x + 4} ${y} M${x} ${y - 4} L${x} ${y + 4} M${x - 3} ${y - 3} L${x + 3} ${y + 3} M${x - 3} ${y + 3} L${x + 3} ${y - 3}"/></g>`).join('');
    if (id === 'swamp') s = '<defs><linearGradient id="avswp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3a5c"/><stop offset=".55" stop-color="#4b6a5c"/><stop offset="1" stop-color="#5f9a4c"/></linearGradient></defs><rect width="120" height="120" fill="url(#avswp)"/><circle cx="96" cy="22" r="11" fill="#e8f5c8"/><circle cx="92" cy="19" r="2.4" fill="#c4d8a0"/><path d="M8 120 C10 90 4 66 12 40 M12 62 C20 56 22 50 22 42 M112 120 C108 96 116 78 110 58 M110 78 C102 72 100 66 100 58" stroke="#22302c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0 96 Q30 86 60 96 T120 94 L120 120 L0 120Z" fill="#3f7a3c"/><path d="M-4 86 Q20 78 44 86 T96 84 T130 86" stroke="#d6e8c0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>' + [[22, 104, 5], [34, 98, 3], [92, 104, 5.5], [82, 98, 2.8], [102, 96, 3], [28, 78, 2.4], [90, 74, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a8e08a" opacity=".8"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#fff" opacity=".8"/>`).join('');
    if (id === 'board') s += '<path d="M10 104 L40 104 M86 18 L108 18" stroke="#f2f0e6" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>';
    return s;
  }

  // 主程式：回傳 <svg> 字串
  let uid = 0;
  AV.svg = function (cfg, opt) {
    opt = opt || {};
    const a = AV.norm(cfg || {});
    const skin = col('skin', a.skin, '#f1c27d'), tc = col('tc', a.tc, '#f1f1ee');
    const id0 = 'av' + (uid + 1);
    const GRAD = {rainbow: ['#e85d75', '#f2c94c', '#5fae5a', '#3b78c4'], ombre: ['#4a3a8c', '#e889b5'], galaxy: ['#1d1b4f', '#5b3fb8', '#e889b5'], gold: ['#fff0a8', '#e6b422']};
    const hc = GRAD[a.hc] ? `url(#${id0}h)` : col('hc', a.hc, '#2b2523');
    const hcSolid = GRAD[a.hc] ? GRAD[a.hc][0] : hc;
    const H = HAIR[a.hair] || {};
    // 身材：[身體寬度, 臉寬度, 雙下巴]
    const BD = {slim: [0.8, 0.92, 0], lean: [0.9, 0.96, 0], normal: [1, 1, 0], athletic: [1.1, 0.99, 0], muscle: [1.3, 1.02, 0], sturdy: [1.12, 1.03, 0], chubby: [1.24, 1.08, 1], big: [1.38, 1.14, 1]}[a.body] || [1, 1, 0];
    const sx = f => f === 1 ? '' : ` transform="translate(60 0) scale(${f} 1) translate(-60 0)"`;
    const id = 'av' + (++uid);
    let g = GRAD[a.hc] ? `<defs><linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1">${GRAD[a.hc].map((c2, i, arr) => `<stop offset="${i / (arr.length - 1)}" stop-color="${c2}"/>`).join('')}</linearGradient></defs>` : '';
    g += bgSVG(a.bg, col('bg', a.bg, '#cfeee0'));
    g += `<clipPath id="${id}c"><circle cx="60" cy="60" r="60"/></clipPath><g clip-path="${opt.square ? '' : `url(#${id}c)`}">`;
    if (H.back) g += `<path d="${H.back}" fill="${hc}"${sx(BD[1])}/>`;
    g += `<g${sx(BD[0])}>${top(a.top, tc, skin)}`;
    if (a.body === 'muscle' || a.body === 'athletic') g += `<path d="M44 99 Q52 ${a.body === 'muscle' ? 106 : 103} 60 101 Q68 ${a.body === 'muscle' ? 106 : 103} 76 99" stroke="rgba(0,0,0,.2)" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    if (a.body === 'muscle') g += '<path d="M28 98 Q33 104 35 113 M92 98 Q87 104 85 113" stroke="rgba(0,0,0,.16)" stroke-width="1.6" fill="none" stroke-linecap="round"/>' + (a.top === 'tank' ? '<path d="M60 104 L60 120 M53 110 L58 110 M62 110 L67 110 M53 116 L58 116 M62 116 L67 116" stroke="rgba(0,0,0,.14)" stroke-width="1.3" stroke-linecap="round"/>' : '');
    g += '</g>';
    const F = FACE[a.face] || FACE.round, ex = x => (60 + (x - 60) * BD[1]).toFixed(1);
    const DO = {hair: shade(hcSolid, -0.05), earL: +ex(F.ear[0]), earR: +ex(F.ear[1])};
    g += deco(a.deco, 'neck', DO);
    g += `<circle cx="${ex(F.ear[0])}" cy="57" r="5" fill="${skin}"/><circle cx="${ex(F.ear[1])}" cy="57" r="5" fill="${skin}"/>`;
    g += `<path d="${F.d}" fill="${skin}"${sx(BD[1])}/>`;
    if (BD[2]) g += `<path d="M51 ${a.body === 'big' ? 80 : 79.5} Q60 ${a.body === 'big' ? 85 : 83.5} 69 ${a.body === 'big' ? 80 : 79.5}" stroke="${shade(skin, -0.16)}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    g += cheek(a.cheek, skin);
    const B = BROW[a.brow];
    if (B) g += `<path d="${B[0]}" stroke="${shade(hcSolid, -0.15)}" stroke-width="${B[1]}" fill="none" stroke-linecap="round"/>`;
    g += EYES[a.eyes] || EYES.dot;
    g += nose(a.nose, skin);
    g += MOUTH[a.mouth] || MOUTH.smile;
    g += deco(a.deco, 'face', DO);
    if (H.front) g += `<path d="${H.front}" fill="${hc}"${sx(BD[1])}/>`;
    if (H.tie) g += `<circle cx="84" cy="44" r="3" fill="#e65a7f"/>`;
    if (H.ties) g += `<g${sx(BD[1])}>` + H.ties.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#e65a7f"/>`).join('') + '</g>';
    g += acc(a.acc, hc);
    if (a.deco === 'sweatband') g += `<g${sx(BD[1])}>${deco(a.deco, 'top', DO)}</g>`; else g += deco(a.deco, 'top', DO);
    g += hold(a.hold, skin);
    if (a.pet && a.pet !== 'none') {
      // 寵物成長（opt.petLv）：Lv1 是蛋 → Lv2–3 寶寶（小）→ Lv4–6 長大 → Lv7 以上變大、有星星；Lv4 起有光暈
      // 沒給 petLv（例如造型編輯器的小圖）就照一般大小畫
      const pl = +opt.petLv || 0;
      const T = !pl ? 'translate(74 70) scale(.46)' : pl <= 3 ? 'translate(80 80) scale(.36)' : pl <= 6 ? 'translate(74 70) scale(.46)' : 'translate(69 64) scale(.53)';
      if (pl >= 4) g += `<circle cx="97" cy="93" r="${pl >= 10 ? 28 : 24}" fill="${pl >= 10 ? '#ffe680' : pl >= 7 ? '#c9e7ff' : '#fff6d6'}" opacity=".55"/>`;
      if (pl === 1) g += `<g transform="translate(76 72) scale(.44)" class="avpet">${egg(a.pet, (+opt.petXp || 0) >= 10)}</g>`;
      else g += `<g transform="${T}" class="avpet">${pacc(a.pacc, 'back')}${pet(a.pet)}${pacc(a.pacc, 'front')}</g>`;
      if (pl >= 7) g += [[74, 70, .5], [116, 78, .4], [112, 112, .35]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#f7d35c"/>`).join('');
    }
    g += '</g>';
    const size = opt.size || 64;
    return `<svg class="avatar${opt.cls ? ' ' + opt.cls : ''}" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${opt.label || '人物頭像'}">${g}</svg>`;
  };
  // ---------- 寵物蛋（Lv1）：蛋上的花紋顏色跟寵物有關；快孵化時有裂痕
  const PETC = {cat: '#f2a93b', dog: '#c8915a', rabbit: '#f3b7c6', panda: '#2b2523', fox: '#e8742c', owl: '#a0764e', dragon: '#d93b3b', penguin: '#2f3a8f',
    unicorn: '#c9a6f2', phoenix: '#e2445f', whale: '#3b78c4', turtle: '#3fa66b', chihuahua: '#e0b27a', corgi: '#e8913a', slime: '#6fd38f', ghost: '#9aa4ae',
    wingdragon: '#7c5cc4', pegasus: '#8fc8f2', kitsune: '#f29d4c', golddragon: '#f2c230', scholarowl: '#a0764e', galaxydragon: '#2f3a8f',
    crownslime: '#6fd38f', golem: '#8d959c', shadowcat: '#7b4fc8', icedragon: '#7fc8f2', imp: '#e8553b', bst904: '#4a8ad4', bst915: '#57b07a', bst916: '#e8603f',
    minimimic: '#a8693a', tumbler: '#d8463c', memghost: '#8d8be0', echobat: '#6a559e', bookworm: '#a5d46a', hydra: '#3fb896', kraken: '#ef7f5a', treant: '#6fae5a', gear: '#e0a93f'};
  function egg(id, cracked) {
    const c = PETC[id] || '#f29d4c';
    return `<ellipse cx="50" cy="58" rx="30" ry="38" fill="#fffaf0" stroke="#d9cbb0" stroke-width="2.5"/>` +
      `<circle cx="38" cy="44" r="7" fill="${c}" opacity=".75"/><circle cx="62" cy="62" r="9" fill="${c}" opacity=".75"/><circle cx="40" cy="76" r="5" fill="${c}" opacity=".75"/><circle cx="64" cy="36" r="4" fill="${c}" opacity=".75"/>` +
      `<ellipse cx="38" cy="36" rx="5" ry="9" fill="#fff" opacity=".7"/>` +
      (cracked ? '<path d="M24 56 L34 50 L40 58 L48 50 L56 58 L64 50 L76 56" stroke="#8a6d4a" stroke-width="2.4" fill="none" stroke-linejoin="round"/>' : '');
  }
  AV.egg = egg;
  // ---------- 寵物配件（跟著寵物等級解鎖），畫在寵物自己的 0–100 座標上
  function pacc(id, layer) {
    if (!id || id === 'none') return '';
    if (layer === 'back') return id === 'cape' ? '<path d="M24 56 Q8 100 28 106 L72 106 Q92 100 76 56Z" fill="#c8473a"/><path d="M28 60 L72 60" stroke="#f2c94c" stroke-width="3"/>' : '';
    switch (id) {
      case 'bow': return '<path d="M72 20 L61 12 L61 29Z M72 20 L83 12 L83 29Z" fill="#e65a7f"/><circle cx="72" cy="20" r="3.8" fill="#c43c62"/>';
      case 'scarf': return '<path d="M24 80 Q50 93 76 80 L78 89 Q50 102 22 89Z" fill="#3b6fd1"/><path d="M62 91 L67 106 L58 106 L55 93Z" fill="#2f5fb3"/>';
      case 'flower': return '<g transform="translate(30 22)">' + [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-6" r="5" fill="#f7a6c8" transform="rotate(${a})"/>`).join('') + '<circle r="4" fill="#f7d35c"/></g>';
      case 'hat': return '<rect x="37" y="2" width="26" height="19" rx="2" fill="#2b2523"/><rect x="28" y="19" width="44" height="6" rx="3" fill="#2b2523"/><rect x="37" y="14" width="26" height="4" fill="#c8473a"/>';
      case 'glasses': return '<circle cx="37" cy="53" r="10" fill="none" stroke="#2b2523" stroke-width="2.6"/><circle cx="63" cy="53" r="10" fill="none" stroke="#2b2523" stroke-width="2.6"/><path d="M47 53 L53 53" stroke="#2b2523" stroke-width="2.6"/>';
      case 'star': return '<path d="M74 14 l3.5 7 7.7 1.1 -5.6 5.4 1.3 7.7 -6.9 -3.6 -6.9 3.6 1.3 -7.7 -5.6 -5.4 7.7 -1.1Z" fill="#f7d35c" stroke="#d9a21a" stroke-width="1"/>';
      case 'cape': return '';
      case 'halo': return '<ellipse cx="50" cy="6" rx="22" ry="6" fill="none" stroke="#f7d35c" stroke-width="4"/>';
      case 'crown': return '<path d="M32 26 L35 6 L44 17 L50 1 L56 17 L65 6 L68 26Z" fill="#f2c94c" stroke="#b98a12" stroke-width="1.4"/><circle cx="50" cy="19" r="3" fill="#e2445f"/>';
      default: return '';
    }
  }
  // ---------- 班級聖獸：904 蒼龍、915 翠鹿、916 焰鳳。st 0 蛋、1 破殼、2 幼獸、3 成獸、4 聖獸、5 神獸，畫在 200×200 的格子裡
  const BST = (function () {
    const C = {
      '904': {m: '#4a8ad4', d: '#2a5a9e', l: '#a9cff5', b: '#eaf4ff', a: '#f2c230', ad: '#b98a12', s: '#8fc1f0', g: '#dcecff'},
      '915': {m: '#57b07a', d: '#2f7a4c', l: '#b4e2c1', b: '#f6fbef', a: '#b9814a', ad: '#8a5a2c', s: '#8fd1a6', g: '#def5e4'},
      '916': {m: '#e8603f', d: '#a93a24', l: '#f9b27c', b: '#ffedc9', a: '#f2c230', ad: '#c98a12', s: '#f58f5c', g: '#ffe6d6'}
    };
    const eye = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * .86}" ry="${r}" fill="#2b2523"/><circle cx="${x + r * .28}" cy="${y - r * .36}" r="${r * .34}" fill="#fff"/><circle cx="${x - r * .24}" cy="${y + r * .38}" r="${r * .17}" fill="#fff" opacity=".8"/>`;
    const blush = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#f39bb0" opacity=".55"/>`;
    const star = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z" fill="${c || '#f7d35c'}"/>`;
    const shadow = (w) => `<ellipse cx="100" cy="188" rx="${w}" ry="7" fill="#000" opacity=".1"/>`;
    const flame = (x, y, k, c1, c2) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 14 C-12 12 -13 0 -6 -8 C-5 -2 -2 -2 -2 -6 C-2 -13 2 -18 6 -22 C5 -14 13 -8 12 2 C11 10 6 14 0 14Z" fill="${c1}"/><path d="M1 13 C-5 12 -6 5 -2 0 C0 3 2 1 3 -4 C8 1 8 11 1 13Z" fill="${c2}"/></g>`;
    const cloud = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-24 8 Q-32 8 -32 0 Q-32 -8 -23 -8 Q-20 -18 -9 -16 Q-2 -24 8 -17 Q18 -20 20 -9 Q31 -9 31 0 Q31 8 22 8Z" fill="${c}"/>`;
    const leaf = (x, y, r, k, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${k})" d="M0 0 Q-7 -8 0 -18 Q7 -8 0 0Z M0 -2 L0 -14" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width="1"/>`;
    const flower = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="4.4" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="3.2" fill="#f7d35c"/></g>`;
    // 背後的光：聖獸是一圈柔光，神獸是金色日輪
    function aura(st, c) {
      if (st < 4) return '';
      if (st === 4) return `<circle cx="100" cy="92" r="84" fill="${c.g}"/><circle cx="100" cy="92" r="66" fill="#fff" opacity=".5"/>`;
      return `<g>${Array.from({length: 16}, (_, i) => `<path d="M100 4 L105 22 L95 22Z" fill="#f7d35c" transform="rotate(${i * 22.5} 100 92)"/>`).join('')}<circle cx="100" cy="92" r="72" fill="#fff3c4"/><circle cx="100" cy="92" r="72" fill="none" stroke="#f2c230" stroke-width="4"/><circle cx="100" cy="92" r="60" fill="none" stroke="#f7d35c" stroke-width="1.6" stroke-dasharray="3 6"/></g>`;
    }
    const spark = (st, c) => st < 4 ? '' : (st === 5 ? [[22, 40, 1.1], [178, 46, 1], [30, 150, .8], [172, 148, .9], [100, 10, .9]] : [[26, 48, .9], [174, 54, .8], [168, 146, .7]]).map(([x, y, k]) => star(x, y, k, st === 5 ? '#f2b705' : c.s)).join('');

    // ---------- 蛋：花紋跟班級有關
    function mark(cls, c) {
      if (cls === '904') return `<path d="M58 118 q10 -12 20 0 q10 -12 20 0 q10 -12 20 0 q10 -12 20 0" fill="none" stroke="${c.m}" stroke-width="6" stroke-linecap="round"/><path d="M66 140 q9 -11 18 0 q9 -11 18 0 q9 -11 18 0" fill="none" stroke="${c.l}" stroke-width="6" stroke-linecap="round"/>${star(82, 84, 1, c.a)}${star(122, 92, .8, c.a)}`;
      if (cls === '915') return leaf(78, 112, -30, 1.5, c.m) + leaf(96, 104, 10, 1.4, c.s) + leaf(124, 128, 40, 1.5, c.m) + leaf(86, 152, -60, 1.2, c.s) + flower(120, 86, 1.3, '#f7a6c8') + flower(74, 136, 1, '#f7a6c8');
      return flame(82, 106, 1.1, c.m, c.a) + flame(122, 122, 1.3, c.m, c.a) + flame(88, 148, .8, c.s, c.a) + flame(108, 78, .7, c.s, c.a);
    }
    function egg(cls, c) {
      return shadow(50) + `<path d="M46 176 Q100 196 154 176 L146 188 Q100 200 54 188Z" fill="${c.ad}" opacity=".55"/>` +
        `<path d="M100 40 C134 40 152 88 152 124 C152 160 130 182 100 182 C70 182 48 160 48 124 C48 88 66 40 100 40Z" fill="${c.b}" stroke="${c.s}" stroke-width="4"/>` + mark(cls, c) +
        `<ellipse cx="74" cy="78" rx="9" ry="19" fill="#fff" opacity=".75" transform="rotate(18 74 78)"/>` +
        `<path d="M40 178 q14 -14 30 -4 q14 -12 30 0 q16 -12 30 0 q18 -10 30 4 q-12 14 -60 14 q-48 0 -60 -14Z" fill="#c9a06a"/><path d="M48 182 l18 -8 M80 186 l14 -10 M112 186 l16 -10 M140 184 l12 -8" stroke="#8a6d4a" stroke-width="3" stroke-linecap="round"/>`;
    }

    // ---------- 蒼龍
    function dragonHead(c, x, y, k, st) {   // 正面的頭，原點在臉中央
      const horn = st >= 3 ? `<path d="M-20 -30 C-30 -48 -26 -62 -40 -74 C-22 -70 -16 -58 -14 -48 C-10 -54 -10 -60 -14 -66 C-4 -58 -6 -42 -8 -32Z M20 -30 C30 -48 26 -62 40 -74 C22 -70 16 -58 14 -48 C10 -54 10 -60 14 -66 C4 -58 6 -42 8 -32Z" fill="${c.a}" stroke="${c.ad}" stroke-width="1.6"/>`
        : `<path d="M-20 -32 Q-26 -48 -18 -56 Q-10 -48 -8 -34Z M20 -32 Q26 -48 18 -56 Q10 -48 8 -34Z" fill="${c.a}" stroke="${c.ad}" stroke-width="1.4"/>`;
      const ear = `<path d="M-38 -10 Q-62 -28 -64 -4 Q-54 -2 -56 10 Q-46 6 -38 10Z M38 -10 Q62 -28 64 -4 Q54 -2 56 10 Q46 6 38 10Z" fill="${c.d}"/>`;
      const mane = st >= 3 ? `<path d="M-40 6 Q-60 18 -54 34 Q-46 28 -42 34 Q-44 44 -34 46 Q-34 36 -26 34Z M40 6 Q60 18 54 34 Q46 28 42 34 Q44 44 34 46 Q34 36 26 34Z" fill="${c.l}"/>` : '';
      const wh = `<path d="M-22 18 Q-48 14 -62 ${st >= 3 ? 32 : 26} M22 18 Q48 14 62 ${st >= 3 ? 32 : 26}" stroke="${c.a}" stroke-width="${st >= 3 ? 3.4 : 2.8}" fill="none" stroke-linecap="round"/>`;
      return `<g transform="translate(${x} ${y}) scale(${k})">${ear}${mane}${horn}<path d="M0 -40 C28 -40 44 -22 44 0 C44 24 26 38 0 38 C-26 38 -44 24 -44 0 C-44 -22 -28 -40 0 -40Z" fill="${c.m}"/>` +
        `<path d="M-10 -40 L-4 -52 L0 -41 L5 -54 L11 -40Z" fill="${c.l}"/><ellipse cx="0" cy="18" rx="27" ry="17" fill="${c.b}"/><circle cx="-8" cy="11" r="2.4" fill="${c.d}"/><circle cx="8" cy="11" r="2.4" fill="${c.d}"/><path d="M-12 23 Q0 32 12 23" stroke="#2b2523" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
        eye(-20, -6, 8.4) + eye(20, -6, 8.4) + blush(-32, 10, 6) + blush(32, 10, 6) + wh + (st >= 4 ? `<path d="M0 -30 L5 -22 L0 -14 L-5 -22Z" fill="${st === 5 ? '#f2b705' : c.a}"/>` : '') + '</g>';
    }
    function dragon(c, st) {
      if (st === 2) return shadow(46) + `<path d="M128 160 Q168 168 164 132 Q160 120 150 124 Q154 144 126 142Z" fill="${c.m}"/><path d="M164 134 Q178 122 168 108 Q164 118 154 116 Q148 126 164 134Z" fill="${c.l}"/>` +
        `<ellipse cx="100" cy="152" rx="36" ry="34" fill="${c.m}"/><ellipse cx="100" cy="158" rx="23" ry="26" fill="${c.b}"/><path d="M80 150 h40 M79 162 h42 M83 174 h34" stroke="${c.s}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<ellipse cx="74" cy="182" rx="15" ry="8" fill="${c.d}"/><ellipse cx="126" cy="182" rx="15" ry="8" fill="${c.d}"/><ellipse cx="66" cy="144" rx="8" ry="14" fill="${c.d}" transform="rotate(28 66 144)"/><ellipse cx="134" cy="144" rx="8" ry="14" fill="${c.d}" transform="rotate(-28 134 144)"/>` + dragonHead(c, 100, 92, 1.12, 2);
      // 成獸以上：盤成一圈的身體
      const gold = st === 5, body = 'M150 172 C186 166 184 120 146 122 C108 124 60 120 46 142 C34 164 66 180 104 176';
      const spikes = [[168, 124], [146, 110], [120, 110], [92, 112], [64, 118], [38, 136]].map(([x, y], i) => `<path d="M${x - 8} ${y + 7} L${x - 2} ${y - 11} L${x + 8} ${y + 5}Z" fill="${gold ? '#f2c230' : c.l}"/>`).join('');
      return shadow(74) + (st >= 4 ? cloud(38, 178, 1, '#fff') + cloud(164, 182, .95, '#fff') : '') + spikes +
        `<path d="${body}" fill="none" stroke="${c.d}" stroke-width="42" stroke-linecap="round"/><path d="${body}" fill="none" stroke="${c.m}" stroke-width="35" stroke-linecap="round"/><path d="${body}" fill="none" stroke="${c.b}" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 15" opacity=".95"/>` +
        `<path d="M96 176 Q78 196 60 184 Q70 182 72 174 Q60 176 56 164 Q76 162 96 170Z" fill="${gold ? '#f2c230' : c.l}"/>` +
        `<path d="M84 134 Q80 108 100 96 Q122 108 118 136 Q102 150 84 134Z" fill="${c.m}"/><path d="M92 138 Q90 118 100 108 Q112 118 110 140 Q100 146 92 138Z" fill="${c.b}"/>` +
        (st >= 4 ? `<circle cx="158" cy="150" r="17" fill="${gold ? '#ffe680' : '#fff'}" stroke="${gold ? '#f2b705' : c.s}" stroke-width="3"/><circle cx="152" cy="144" r="5" fill="#fff"/><path d="M142 164 q-6 -10 2 -14 M174 164 q6 -10 -2 -14 M158 170 q0 -8 0 -4" stroke="${c.d}" stroke-width="5" fill="none" stroke-linecap="round"/>` : '') +
        dragonHead(c, 100, 78, st >= 4 ? 1.08 : 1, st);
    }

    // ---------- 翠鹿
    function antler(c, st) {   // 左邊一支，右邊鏡像
      const col = st === 5 ? '#f2c230' : c.a, w = st >= 4 ? 6.4 : 5.4;
      const p = st === 2 ? 'M-15 -36 Q-18 -48 -24 -52 M-18 -45 Q-12 -50 -12 -56' : st === 3 ? 'M-15 -34 C-18 -54 -38 -56 -40 -78 M-22 -48 C-14 -56 -16 -66 -20 -74 M-33 -60 C-44 -60 -50 -64 -54 -72'
        : 'M-15 -34 C-18 -56 -42 -58 -46 -86 M-22 -50 C-12 -60 -16 -74 -22 -84 M-36 -63 C-50 -62 -58 -68 -62 -80 M-44 -76 C-54 -80 -58 -88 -58 -96 M-18 -66 C-10 -70 -6 -78 -8 -86';
      const one = `<path d="${p}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      const deco = st === 2 ? '' : st === 3 ? leaf(-40, -76, -20, .9, c.m) + leaf(-54, -70, -60, .8, c.s) + leaf(-20, -72, 10, .8, c.s)
        : flower(-46, -88, 1.15, st === 5 ? '#fff' : '#f7a6c8') + flower(-62, -82, .95, '#f7a6c8') + flower(-22, -86, 1, st === 5 ? '#fff' : '#f7a6c8') + leaf(-54, -74, -70, .9, c.s) + leaf(-30, -56, -30, .9, c.m) + leaf(-10, -84, 20, .8, c.s);
      return one + deco + `<g transform="scale(-1 1)">${one}${deco}</g>`;
    }
    function deerHead(c, x, y, k, st) {
      return `<g transform="translate(${x} ${y}) scale(${k})">${antler(c, st)}<path d="M-34 -18 Q-66 -34 -70 -10 Q-56 6 -34 -4Z M34 -18 Q66 -34 70 -10 Q56 6 34 -4Z" fill="${c.m}"/><path d="M-40 -14 Q-58 -22 -62 -10 Q-52 -2 -40 -7Z M40 -14 Q58 -22 62 -10 Q52 -2 40 -7Z" fill="#f7c9d4"/>` +
        `<path d="M0 -40 C26 -40 40 -24 38 -4 C36 14 26 22 22 30 C16 42 -16 42 -22 30 C-26 22 -36 14 -38 -4 C-40 -24 -26 -40 0 -40Z" fill="${c.m}"/><path d="M0 -38 C10 -26 8 -8 14 8 C24 16 22 38 0 39 C-22 38 -24 16 -14 8 C-8 -8 -10 -26 0 -38Z" fill="${c.b}"/>` +
        `<ellipse cx="0" cy="20" rx="8" ry="5.6" fill="#5a3a2a"/><ellipse cx="-2.4" cy="18.4" rx="2.4" ry="1.4" fill="#fff" opacity=".7"/><path d="M0 26 L0 30 Q-6 35 -11 31 M0 30 Q6 35 11 31" stroke="#5a3a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
        eye(-22, -4, 8) + eye(22, -4, 8) + blush(-28, 12, 6) + blush(28, 12, 6) + (st >= 4 ? leaf(0, -20, 0, .95, st === 5 ? '#f2b705' : c.d) : `<circle cx="-6" cy="-28" r="2.4" fill="#fff" opacity=".9"/><circle cx="7" cy="-26" r="2" fill="#fff" opacity=".9"/>`) + '</g>';
    }
    function deer(c, st) {
      const spots = a => a.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join('');
      if (st === 2) return shadow(48) + `<ellipse cx="136" cy="150" rx="8" ry="11" fill="${c.b}" transform="rotate(30 136 150)"/><path d="M62 178 Q56 128 100 126 Q144 128 138 178 Q100 192 62 178Z" fill="${c.m}"/><path d="M84 182 Q82 146 100 142 Q118 146 116 182Z" fill="${c.b}"/>` +
        `<ellipse cx="76" cy="182" rx="15" ry="7.6" fill="${c.d}"/><ellipse cx="124" cy="182" rx="15" ry="7.6" fill="${c.d}"/>` + spots([[70, 150, 4], [76, 164, 3], [130, 152, 4], [124, 166, 3], [68, 164, 2.4]]) + deerHead(c, 100, 98, 1.14, 2);
      const gold = st === 5;
      return shadow(66) + (st >= 4 ? [[34, 184], [52, 190], [150, 190], [168, 184]].map(([x, y], i) => leaf(x, y, (i - 1.5) * 24, 1.3, c.s)).join('') + flower(42, 186, 1.2, '#f7a6c8') + flower(160, 187, 1.1, '#f7a6c8') : '') +
        `<path d="M146 146 Q166 136 168 154 Q160 166 146 162Z" fill="${c.b}"/><path d="M50 180 Q38 118 100 112 Q162 118 150 180 Q100 194 50 180Z" fill="${c.m}"/><path d="M50 180 Q44 156 58 140 Q66 168 78 184Z M150 180 Q156 156 142 140 Q134 168 122 184Z" fill="${c.d}" opacity=".55"/>` +
        `<path d="M74 122 Q100 108 126 122 Q132 146 118 156 Q112 150 108 160 Q100 152 92 160 Q88 150 82 156 Q68 146 74 122Z" fill="${c.b}"/>` + (st >= 4 ? `<path d="M76 128 Q100 146 124 128" stroke="${gold ? '#f2b705' : c.d}" stroke-width="4" fill="none" stroke-linecap="round"/>${flower(100, 139, 1.3, gold ? '#fff' : '#f7a6c8')}` : '') +
        `<rect x="78" y="154" width="17" height="32" rx="8" fill="${c.m}"/><rect x="105" y="154" width="17" height="32" rx="8" fill="${c.m}"/><path d="M78 180 h17 v2 q0 6 -8 6 q-9 0 -9 -6Z M105 180 h17 v2 q0 6 -9 6 q-8 0 -8 -6Z" fill="${c.d}"/>` +
        spots([[60, 146, 4], [66, 160, 3.4], [58, 168, 3], [140, 146, 4], [134, 160, 3.4], [142, 168, 3]]) + deerHead(c, 100, st >= 4 ? 94 : 90, st >= 4 ? .92 : .96, st);
    }

    // ---------- 焰鳳
    function crest(c, st) {
      const f = (r, h, col) => `<path d="M0 0 Q${-h * .22} ${-h * .55} 0 ${-h} Q${h * .22} ${-h * .55} 0 0Z" fill="${col}" transform="rotate(${r})"/>`;
      return `<g transform="translate(0 -30)">${st === 2 ? f(-24, 20, c.a) + f(0, 26, c.s) + f(24, 20, c.a) : f(-46, 30, c.a) + f(46, 30, c.a) + f(-24, st >= 4 ? 46 : 38, c.s) + f(24, st >= 4 ? 46 : 38, c.s) + f(0, st >= 4 ? 56 : 46, st === 5 ? '#f2b705' : c.a)}</g>`;
    }
    function birdHead(c, x, y, k, st) {
      return `<g transform="translate(${x} ${y}) scale(${k})">${crest(c, st)}<circle r="36" fill="${c.m}"/><path d="M-30 6 Q-26 -14 -8 -8 Q0 -4 8 -8 Q26 -14 30 6 Q26 30 0 33 Q-26 30 -30 6Z" fill="${c.b}"/>${eye(-15, 2, 7.6)}${eye(15, 2, 7.6)}` +
        `<path d="M-8 11 Q0 6 8 11 Q5 22 0 24 Q-5 22 -8 11Z" fill="${c.a}" stroke="${c.ad}" stroke-width="1.4"/><path d="M-6 14 Q0 17 6 14" stroke="${c.ad}" stroke-width="1.4" fill="none"/>${blush(-24, 14, 5.4)}${blush(24, 14, 5.4)}` + (st >= 4 ? flame(0, -17, .5, st === 5 ? '#f2b705' : c.d, c.a) : '') + '</g>';
    }
    function wing(c, st) {   // 右翼，左邊鏡像；原點在肩膀
      if (st === 2) return `<path d="M0 -8 Q24 -22 34 -4 Q26 -2 30 8 Q20 8 20 18 Q6 18 -4 10Z" fill="${c.s}"/><path d="M2 -2 Q16 -10 22 0 Q14 2 14 10 Q6 10 0 6Z" fill="${c.a}"/>`;
      const L = st >= 4 ? 1 : .86;
      return `<g transform="scale(${L})"><path d="M-6 0 C14 -44 44 -58 78 -66 C70 -54 74 -48 82 -46 C68 -40 68 -34 76 -28 C62 -26 60 -20 66 -12 C52 -12 48 -6 50 4 C38 0 32 6 32 16 C18 16 4 20 -8 14Z" fill="${c.d}"/><path d="M-4 2 C14 -34 38 -46 62 -52 C56 -42 58 -38 64 -34 C54 -30 52 -26 56 -20 C46 -18 42 -14 44 -6 C34 -8 28 -2 28 8 C16 8 6 14 -4 12Z" fill="${c.s}"/><path d="M-2 4 C10 -18 26 -28 42 -34 C36 -24 38 -20 40 -16 C30 -14 26 -8 26 -2 C16 -2 8 4 0 10Z" fill="${c.a}"/></g>`;
    }
    const tailF = (r, h, c, st) => `<g transform="translate(${100 - r * .14} 154) rotate(${r})"><path d="M-5 0 Q-15 ${h * .6} 0 ${h} Q15 ${h * .6} 5 0Z" fill="${c.d}"/><path d="M-2.6 0 Q-9 ${h * .55} 0 ${h * .9} Q9 ${h * .55} 2.6 0Z" fill="${c.s}"/><circle cx="0" cy="${h * .7}" r="5.6" fill="${st === 5 ? '#fff3c4' : c.a}"/><circle cx="0" cy="${h * .7}" r="2.6" fill="${c.d}"/></g>`;
    function phoenix(c, st) {
      if (st === 2) return shadow(42) + `<path d="M84 176 l-8 10 M84 176 l0 11 M84 176 l8 9 M116 176 l-8 9 M116 176 l0 11 M116 176 l8 10" stroke="${c.ad}" stroke-width="4" stroke-linecap="round"/><g transform="translate(66 142) scale(-1 1)">${wing(c, 2)}</g><g transform="translate(134 142)">${wing(c, 2)}</g><path d="M100 178 q-10 12 -4 16 q4 -4 4 -4 q0 0 4 4 q6 -4 -4 -16Z" fill="${c.a}"/>` +
        `<ellipse cx="100" cy="144" rx="38" ry="36" fill="${c.m}"/><path d="M72 150 Q100 122 128 150 Q124 178 100 179 Q76 178 72 150Z" fill="${c.b}"/><path d="M84 152 q5 6 10 0 M106 152 q5 6 10 0 M95 163 q5 6 10 0" stroke="${c.l}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + birdHead(c, 100, 92, 1.22, 2);
      const tail = st === 3 ? [[-58, 52], [58, 52], [-32, 38], [32, 38]] : [[-88, 74], [88, 74], [-66, 66], [66, 66], [-40, 46], [40, 46]];
      return shadow(st >= 4 ? 70 : 56) + (st >= 4 ? [[30, 172, .9], [170, 172, .9], [46, 186, .6], [154, 186, .6]].map(([x, y, k]) => flame(x, y, k, c.m, c.a)).join('') : '') +
        `<g transform="translate(74 118) scale(-1 1)">${wing(c, st)}</g><g transform="translate(126 118)">${wing(c, st)}</g>` + tail.map(([a, h]) => tailF(a, h, c, st)).join('') +
        `<path d="M88 170 l-7 14 M88 170 l1 16 M88 170 l8 13 M112 170 l-8 13 M112 170 l-1 16 M112 170 l7 14" stroke="${c.ad}" stroke-width="4" stroke-linecap="round"/><path d="M100 92 C128 92 140 118 136 142 C132 164 116 174 100 174 C84 174 68 164 64 142 C60 118 72 92 100 92Z" fill="${c.m}"/><path d="M100 106 C118 108 124 126 122 142 C120 158 110 166 100 166 C90 166 80 158 78 142 C76 126 82 108 100 106Z" fill="${c.b}"/>` +
        `<path d="M86 128 q5 6 9 0 q5 6 10 0 q5 6 9 0 M88 141 q4 6 8 0 q4 6 8 0 q4 6 8 0 M93 154 q3 5 7 0 q4 5 7 0" stroke="${c.l}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + birdHead(c, 100, st >= 4 ? 80 : 76, st >= 4 ? .96 : 1, st);
    }
    const FORM = {'904': dragon, '915': deer, '916': phoenix}, HEAD = {'904': dragonHead, '915': deerHead, '916': birdHead};
    // 破殼：蛋的下半＋探出來的頭＋頂在頭上的蛋殼
    function hatch(cls, c) {
      const zig = 'M50 128 L62 116 L74 130 L87 114 L100 130 L113 114 L126 130 L138 116 L150 128';
      return shadow(50) + HEAD[cls](c, 100, 104, cls === '916' ? 1.06 : 1, 2) +
        `<path d="${zig} C152 162 130 184 100 184 C70 184 48 162 50 128Z" fill="${c.b}" stroke="${c.s}" stroke-width="4" stroke-linejoin="round"/>` + (cls === '904' ? `<path d="M64 150 q9 -11 18 0 q9 -11 18 0 q9 -11 18 0 q9 -11 18 0" fill="none" stroke="${c.m}" stroke-width="5" stroke-linecap="round"/>` : cls === '915' ? leaf(78, 162, -30, 1.2, c.m) + leaf(122, 160, 30, 1.2, c.s) + flower(100, 158, 1.1, '#f7a6c8') : flame(80, 156, .8, c.m, c.a) + flame(120, 156, .8, c.m, c.a)) +
        `<path d="M40 180 q14 -12 30 -2 q14 -10 30 0 q16 -10 30 0 q18 -10 30 2 q-12 13 -60 13 q-48 0 -60 -13Z" fill="#c9a06a"/><path d="M50 184 l16 -7 M82 188 l12 -9 M112 188 l14 -9 M140 185 l10 -7" stroke="#8a6d4a" stroke-width="3" stroke-linecap="round"/>` +
        `<path transform="translate(0 ${cls === '916' ? 5 : 0})" d="M78 64 L84 72 L92 64 L100 73 L108 64 L116 72 L122 64 C120 46 112 38 100 38 C88 38 80 46 78 64Z" fill="${c.b}" stroke="${c.s}" stroke-width="3" stroke-linejoin="round"/>`;
    }
    function draw(cls, st) {
      const c = C[cls]; if (!c) return '';
      if (st <= 0) return egg(cls, c);
      if (st === 1) return hatch(cls, c);
      return aura(st, c) + FORM[cls](c, Math.min(5, st)) + spark(st, c);
    }
    return draw;
  })();
  AV.beast = (cls, st, size, label) => `<svg class="beast" viewBox="-10 -18 220 218" width="${size}" height="${size}" role="img" aria-label="${label || '班級聖獸'}">${BST(String(cls), +st || 0)}</svg>`;
  // ---------- BOSS：每隻都在 200×200 的格子裡。o.m 心情（0 平常、1 快輸了、2 倒了）；o.lv 寶箱怪開到第幾級；o.cut 三頭蛇哪幾顆頭砍掉了；o.ph 混沌魔王第幾個面具
  const BOS = (function () {
    const EN = 'font-family="Georgia,serif" font-weight="700"';
    const eye = (x, y, r, m, c) => m === 2 ? `<path d="M${x - r * .75} ${y - r * .75} L${x + r * .75} ${y + r * .75} M${x + r * .75} ${y - r * .75} L${x - r * .75} ${y + r * .75}" stroke="${c || '#2b2523'}" stroke-width="${r * .5}" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="${r * .86}" ry="${r}" fill="${c || '#2b2523'}"/><circle cx="${x + r * .28}" cy="${y - r * .36}" r="${r * .34}" fill="#fff"/><circle cx="${x - r * .24}" cy="${y + r * .38}" r="${r * .17}" fill="#fff" opacity=".8"/>`;
    const brow = (x, y, w, m, c) => m !== 1 ? '' : `<path d="M${x - w} ${y - w * .55} L${x - w * .1} ${y}" stroke="${c || '#2b2523'}" stroke-width="${w * .32}" stroke-linecap="round" transform="translate(0 0)"/>`;
    const brows = (x1, x2, y, w, m, c) => brow(x1 + w * .5, y, w, m, c) + `<g transform="translate(${2 * x2} 0) scale(-1 1)">${brow(x2 + w * .5, y, w, m, c)}</g>`;
    const eyes = (x1, x2, y, r, m, c) => eye(x1, y, r, m, c) + eye(x2, y, r, m, c) + brows(x1, x2, y - r * 1.25, r * 1.5, m, c);
    const blush = (x, y, r, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" fill="${c || '#f39bb0'}" opacity=".55"/>`;
    const star = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z" fill="${c || '#f7d35c'}"/>`;
    const shadow = (w, y) => `<ellipse cx="100" cy="${y || 188}" rx="${w}" ry="7" fill="#000" opacity=".14"/>`;
    const flake = (x, y, r, c) => `<g stroke="${c || '#fff'}" stroke-width="${r * .28}" stroke-linecap="round"><path d="M${x - r} ${y} L${x + r} ${y} M${x - r * .5} ${y - r * .87} L${x + r * .5} ${y + r * .87} M${x - r * .5} ${y + r * .87} L${x + r * .5} ${y - r * .87}"/></g>`;
    const mir = g => g + `<g transform="translate(200 0) scale(-1 1)">${g}</g>`;
    const mouth = (x, y, w, m, c, k) => m === 2 ? `<path d="M${x - w} ${y + 4} q${w * .5} ${-w * .6} ${w} 0 q${w * .5} ${w * .6} ${w} 0" stroke="${c}" stroke-width="${k || 3}" fill="none" stroke-linecap="round"/>` : m === 1 ? `<path d="M${x - w} ${y + 5} Q${x} ${y - w * .5} ${x + w} ${y + 5}" stroke="${c}" stroke-width="${k || 3}" fill="none" stroke-linecap="round"/>` : `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" stroke="${c}" stroke-width="${k || 3}" fill="none" stroke-linecap="round"/>`;

    const D = {
      // 史萊姆王：吞了一肚子英文字母的果凍
      slime(o) {
        const L = (x, y, t, r, s) => `<text x="${x}" y="${y}" font-size="${s}" ${EN} fill="#1f7a48" opacity=".62" transform="rotate(${r} ${x} ${y})">${t}</text>`;
        return shadow(84) + `<path d="M16 172 C2 166 10 150 22 148 C22 98 52 58 100 58 C148 58 178 98 178 148 C192 150 198 168 184 174 C176 190 150 184 136 188 C116 193 84 193 62 188 C44 184 24 190 16 172Z" fill="#5fcf86" stroke="#2f8f5b" stroke-width="4.5" stroke-linejoin="round"/>` +
          `<path d="M34 150 C32 106 60 72 100 72 C140 72 168 106 166 150 C150 176 50 176 34 150Z" fill="#8fe6ad" opacity=".55"/>` + L(48, 158, 'a', -18, 26) + L(142, 160, 'S', 14, 30) + L(138, 108, 'e', 20, 22) + L(46, 122, 't', -10, 20) + L(96, 176, 'w', 6, 20) +
          `<circle cx="154" cy="134" r="5" fill="#fff" opacity=".5"/><circle cx="44" cy="136" r="4" fill="#fff" opacity=".5"/><circle cx="118" cy="82" r="3.4" fill="#fff" opacity=".55"/><ellipse cx="66" cy="88" rx="9" ry="19" fill="#fff" opacity=".7" transform="rotate(34 66 88)"/>` +
          `<g transform="translate(112 58) rotate(12)"><path d="M-27 4 L-31 -26 L-14 -11 L0 -34 L14 -11 L31 -26 L27 4 Q0 12 -27 4Z" fill="#f7d35c" stroke="#b98a12" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-6" r="5" fill="#e2445f"/><circle cx="-17" cy="-4" r="3.2" fill="#3b78c4"/><circle cx="17" cy="-4" r="3.2" fill="#3b78c4"/></g>` +
          eyes(74, 126, 126, 11, o.m) + blush(56, 144, 9) + blush(144, 144, 9) + (o.m ? mouth(100, 146, 13, o.m, '#1f5a3a', 4) : `<path d="M84 142 Q100 164 116 142 Q100 147 84 142Z" fill="#1f5a3a"/><path d="M92 152 Q100 158 108 152 Q100 147 92 152Z" fill="#f2798f"/>`);
      },
      // 貪吃寶箱怪：金屬邊的顏色跟著等級變
      mimic(o) {
        const lv = o.lv || 0, T = [['#8d959c', '#5d6b78'], ['#c98a4b', '#8a5a2c'], ['#d5dbe2', '#8d99a8'], ['#f7d35c', '#c98a12'], ['#7fe0d0', '#2f9f94'], ['#f29dc4', '#8a5cc8']][Math.min(5, lv)], t = T[0], td = T[1];
        const teeth = (y, n, h, up) => Array.from({length: n}, (_, i) => { const w = 128 / n, x = 36 + i * w; return `<path d="M${x + 1} ${y} L${x + w / 2} ${y + (up ? -h : h)} L${x + w - 1} ${y}Z" fill="#fff" stroke="#d8cbb4" stroke-width="1"/>`; }).join('');
        const coin = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f7d35c" stroke="#c98a12" stroke-width="2"/><path d="M${x} ${y - r * .45} V${y + r * .45}" stroke="#c98a12" stroke-width="2" stroke-linecap="round"/>`;
        return shadow(82) + (lv >= 5 ? `<circle cx="100" cy="98" r="92" fill="#fff3c4" opacity=".55"/>` : '') +
          `<path d="M34 92 H166 V126 H34Z" fill="#3a1626"/><path d="M44 104 H156 V126 H44Z" fill="#5a2038"/>` +
          `<path d="M26 92 C22 44 50 18 100 18 C150 18 178 44 174 92Z" fill="#a8693a" stroke="#5a3418" stroke-width="4.5" stroke-linejoin="round"/><path d="M34 66 Q100 44 166 66 M44 44 Q100 24 156 44" stroke="#8a5228" stroke-width="3" fill="none"/><path d="M26 92 C25 86 25 82 25 78 H175 C175 82 175 86 174 92Z" fill="${t}" stroke="${td}" stroke-width="3"/><path d="M52 27 Q46 50 45 78 M148 27 Q154 50 155 78" stroke="${t}" stroke-width="9" fill="none"/><path d="M47 26 Q40 50 40 78 M57 23 Q51 50 50 78 M143 23 Q149 50 150 78 M153 26 Q160 50 160 78" stroke="${td}" stroke-width="1.6" fill="none"/>` +
          teeth(92, 9, 15) + `<rect x="24" y="122" width="152" height="62" rx="7" fill="#a8693a" stroke="#5a3418" stroke-width="4.5"/><path d="M28 144 H172 M28 164 H172" stroke="#8a5228" stroke-width="3"/><rect x="24" y="122" width="152" height="12" rx="5" fill="${t}" stroke="${td}" stroke-width="3"/><path d="M40 134 V182 M160 134 V182" stroke="${t}" stroke-width="11"/><path d="M34 134 V182 M46 134 V182 M154 134 V182 M166 134 V182" stroke="${td}" stroke-width="1.6"/>` + teeth(123, 8, 13, 1) +
          `<path d="M84 108 C82 128 80 148 88 164 C94 176 112 176 114 162 C116 146 114 126 116 108Z" fill="#f2798f" stroke="#b8405c" stroke-width="3"/><path d="M100 112 C98 132 99 148 101 160" stroke="#b8405c" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
          [[70, 58], [130, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="18" fill="#fff" stroke="#5a3418" stroke-width="3"/>`).join('') + eyes(72, 128, 60, 9.5, o.m) + (o.m === 1 ? '' : '') +
          coin(24, 182, 9) + coin(42, 187, 7) + coin(174, 184, 8.5) + (lv >= 2 ? coin(60, 184, 8) + coin(156, 188, 7) : '') + (lv >= 3 ? coin(34, 170, 8) + coin(184, 172, 7) + star(182, 34, 1, '#f7d35c') + star(20, 40, .8, '#f7d35c') : '') + (lv >= 4 ? star(36, 14, .9, '#7fe0d0') + star(166, 12, 1.1, '#f29dc4') : '');
      },
      // 不倒翁將軍：肚子上的箭頭＝打倒會彈回來
      tumbler(o) {
        return shadow(56, 190) + `<path d="M100 34 C146 34 172 84 172 126 C172 168 140 190 100 190 C60 190 28 168 28 126 C28 84 54 34 100 34Z" fill="#d8463c" stroke="#8a2320" stroke-width="4.5"/><path d="M30 138 C34 172 62 190 100 190 C138 190 166 172 170 138 Q100 164 30 138Z" fill="#a8302b"/><path d="M29 132 Q100 160 171 132" stroke="#f2c230" stroke-width="6" fill="none"/>` +
          `<circle cx="100" cy="156" r="21" fill="#f7d35c" stroke="#b98a12" stroke-width="3"/><path d="M90 163 A12 12 0 1 1 109 163" stroke="#8a2320" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M103 160 L111 169 L115 157Z" fill="#8a2320"/>` +
          `<path d="M52 100 C52 74 72 64 100 64 C128 64 148 74 148 100 C148 124 126 132 100 132 C74 132 52 124 52 100Z" fill="#fff1dc" stroke="#8a2320" stroke-width="3.4"/>` +
          `<path d="M100 8 C104 -6 122 -8 132 2 C124 2 122 8 126 14 C116 12 108 16 106 26Z" fill="#e2445f" stroke="#8a2320" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 76 C42 40 66 20 100 20 C134 20 158 40 158 76 Q100 54 42 76Z" fill="#33406b" stroke="#1c2440" stroke-width="4"/><path d="M100 20 V58" stroke="#1c2440" stroke-width="3"/><path d="M40 78 Q100 54 160 78 L156 88 Q100 66 44 88Z" fill="#f2c230" stroke="#b98a12" stroke-width="2.6"/>` +
          `<path d="M100 54 C84 54 70 42 66 22 C78 36 90 40 100 40 C110 40 122 36 134 22 C130 42 116 54 100 54Z" fill="#f7d35c" stroke="#b98a12" stroke-width="2.6" stroke-linejoin="round"/>` + mir(`<path d="M46 86 Q34 92 36 112 Q46 110 54 100Z" fill="#33406b" stroke="#1c2440" stroke-width="3"/>`) +
          (o.m === 1 ? '' : mir(`<path d="M68 88 Q78 80 88 87" stroke="#2b2523" stroke-width="5.4" fill="none" stroke-linecap="round"/>`)) + eyes(79, 121, 100, 8.4, o.m) + blush(66, 112, 7) + blush(134, 112, 7) +
          mir(`<path d="M99 113 C90 106 78 110 70 120 C62 126 58 118 62 114 C60 128 74 130 84 122 C92 120 96 118 99 113Z" fill="#2b2523"/>`) + (o.m === 2 ? '' : `<path d="M94 122 Q100 127 106 122" stroke="#8a2320" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
      },
      // 遺忘幽靈：斗篷裡提著燈，身邊飄著想不起來的字
      memghost(o) {
        const note = (x, y, r, t) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-17" y="-10" width="34" height="20" rx="3" fill="#fffdf2" stroke="#b7b0d8" stroke-width="1.6"/><text x="0" y="5" font-size="13" ${EN} text-anchor="middle" fill="#6b5fb0">${t}</text></g>`;
        return `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".1"/>` + note(16, 50, -16, 'b_g') + note(180, 40, 14, '?') + note(13, 132, 12, '_ed') +
          `<path d="M100 16 C146 16 162 54 160 96 C159 124 174 146 166 176 Q152 164 142 182 Q128 166 114 186 Q100 168 86 186 Q72 166 58 182 Q48 164 34 176 C26 146 41 124 40 96 C38 54 54 16 100 16Z" fill="#8d8be0" stroke="#544fa8" stroke-width="4.5" stroke-linejoin="round"/>` +
          `<path d="M100 28 C134 28 148 58 146 96 C145 120 152 140 152 158 Q140 152 134 164 Q122 152 112 168 Q100 154 88 168 Q78 152 66 164 Q60 152 48 158 C48 140 55 120 54 96 C52 58 66 28 100 28Z" fill="#b9b7f2" opacity=".55"/>` +
          `<path d="M100 44 C128 44 138 66 136 90 C134 112 120 122 100 122 C80 122 66 112 64 90 C62 66 72 44 100 44Z" fill="#2e2a5e"/><path d="M58 128 Q100 146 142 128" stroke="#f7d35c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M100 134 l5 7 -5 7 -5 -7Z" fill="#f7d35c"/>` +
          (o.m === 2 ? eye(83, 84, 10, 2, '#ffe9a0') + eye(117, 84, 10, 2, '#ffe9a0') : `<ellipse cx="83" cy="84" rx="10" ry="${o.m === 1 ? 8 : 12}" fill="#ffe9a0"/><ellipse cx="117" cy="84" rx="10" ry="${o.m === 1 ? 8 : 12}" fill="#ffe9a0"/><circle cx="84" cy="87" r="4.4" fill="#2e2a5e"/><circle cx="116" cy="87" r="4.4" fill="#2e2a5e"/><path d="M${o.m === 1 ? '70 68 L92 76 M130 68 L108 76' : '72 74 Q80 66 92 68 M128 74 Q120 66 108 68'}" stroke="#ffe9a0" stroke-width="3.4" fill="none" stroke-linecap="round"/>`) + mouth(100, 104, 7, o.m === 0 ? 1 : o.m, '#ffe9a0', 3) +
          `<circle cx="162" cy="128" r="30" fill="#ffe680" opacity=".35"/><path d="M138 110 Q150 96 162 100" stroke="#544fa8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M162 100 V110" stroke="#6b5230" stroke-width="3"/><path d="M150 112 H174 L170 104 H154Z" fill="#8a6d4a" stroke="#5a4320" stroke-width="2"/><rect x="151" y="112" width="22" height="28" rx="4" fill="#fff3c4" stroke="#8a6d4a" stroke-width="3"/><path d="M162 134 C156 132 157 125 162 118 C167 125 168 132 162 134Z" fill="#f29d4c"/><rect x="149" y="139" width="26" height="6" rx="2" fill="#8a6d4a"/>`;
      },
      // 石像巨人
      golem(o) {
        const st = '#a3abb2', sd = '#6f777e', sl = '#c3cad0', ru = o.m === 2 ? '#5d6b78' : o.m === 1 ? '#ff8a5a' : '#7fd8ff';
        return shadow(86) + `<rect x="58" y="146" width="34" height="42" rx="9" fill="${sd}" stroke="#4a5157" stroke-width="4"/><rect x="108" y="146" width="34" height="42" rx="9" fill="${sd}" stroke="#4a5157" stroke-width="4"/>` +
          mir(`<path d="M44 78 Q14 82 14 116 L20 138 L44 134 L50 104Z" fill="${st}" stroke="#4a5157" stroke-width="4" stroke-linejoin="round"/><path d="M8 142 Q8 126 30 126 Q52 126 50 146 L48 166 Q30 178 12 166Z" fill="${sl}" stroke="#4a5157" stroke-width="4"/><path d="M20 146 V160 M30 144 V162 M40 146 V160" stroke="${sd}" stroke-width="2.6" stroke-linecap="round"/><path d="M22 100 L32 104 L28 114" stroke="${sd}" stroke-width="2.6" fill="none"/>`) +
          `<path d="M42 82 Q100 58 158 82 L152 152 Q100 172 48 152Z" fill="${st}" stroke="#4a5157" stroke-width="4.5" stroke-linejoin="round"/><path d="M54 90 Q100 72 146 90 L144 104 Q100 88 56 104Z" fill="${sl}" opacity=".7"/>` +
          `<circle cx="100" cy="122" r="21" fill="#3a444d"/><path d="M100 104 L114 122 L100 140 L86 122Z" fill="${ru}" stroke="#fff" stroke-width="1.6"/><circle cx="100" cy="122" r="27" fill="${ru}" opacity=".18"/><path d="M62 116 L74 126 L66 140 M136 112 L128 124 L138 138 M80 150 L90 146" stroke="${sd}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="M66 32 Q100 14 134 32 L140 74 Q100 90 60 74Z" fill="${sl}" stroke="#4a5157" stroke-width="4.5" stroke-linejoin="round"/><path d="M66 46 Q100 34 134 46 L133 40 Q100 24 67 40Z" fill="${sd}" opacity=".5"/><rect x="72" y="48" width="22" height="15" rx="4" fill="#2b3440"/><rect x="106" y="48" width="22" height="15" rx="4" fill="#2b3440"/>` +
          (o.m === 2 ? eye(83, 55, 6, 2, '#8a98a6') + eye(117, 55, 6, 2, '#8a98a6') : `<rect x="78" y="52" width="10" height="7" rx="2" fill="${ru}"/><rect x="112" y="52" width="10" height="7" rx="2" fill="${ru}"/>`) + (o.m === 1 ? `<path d="M68 40 L94 49 M132 40 L106 49" stroke="#4a5157" stroke-width="5" stroke-linecap="round"/>` : '') + `<path d="M88 72 H112" stroke="#4a5157" stroke-width="4" stroke-linecap="round"/>` +
          `<path d="M60 30 Q74 16 88 24 Q82 34 60 38Z M118 20 Q134 18 138 34 Q126 32 118 20Z M44 84 Q58 74 72 80 Q62 90 46 94Z M136 78 Q150 78 156 88 Q146 92 136 78Z" fill="#6fae5a" stroke="#4a8a3a" stroke-width="1.6"/><circle cx="78" cy="20" r="4" fill="#f7a6c8"/><circle cx="78" cy="20" r="1.6" fill="#f7d35c"/>`;
      },
      // 回音蝙蝠：閉著眼睛聽
      echobat(o) {
        const c = '#6a559e', d = '#443470', wave = [10, 19, 28].map((r, i) => `<path d="M${22 - r * .5} ${34 - r * .8} A${r} ${r} 0 0 0 ${22 - r * .5} ${34 + r * .8}" stroke="#58b8e0" stroke-width="4.2" fill="none" stroke-linecap="round" opacity="${1 - i * .25}"/>`).join('');
        return shadow(44) + mir(`<path d="M66 116 C52 84 24 74 2 78 C10 86 10 96 6 106 C16 104 24 110 24 122 C34 116 44 122 48 134 C56 128 64 130 70 140Z" fill="${d}" stroke="#2e2350" stroke-width="4" stroke-linejoin="round"/><path d="M64 116 C50 98 30 88 10 82 M58 122 C46 110 36 106 26 106" stroke="${c}" stroke-width="3" fill="none"/>`) +
          mir(`<path d="M74 80 C44 70 30 34 40 6 C62 12 88 36 96 66Z" fill="${c}" stroke="#2e2350" stroke-width="4.5" stroke-linejoin="round"/><path d="M76 70 C56 60 46 36 50 20 C64 28 80 46 86 62Z" fill="#f2a6c4"/>`) +
          `<path d="M100 62 C134 62 150 90 150 120 C150 154 128 176 100 176 C72 176 50 154 50 120 C50 90 66 62 100 62Z" fill="${c}" stroke="#2e2350" stroke-width="4.5"/><path d="M100 126 C120 126 130 138 128 152 C124 166 112 170 100 170 C88 170 76 166 72 152 C70 138 80 126 100 126Z" fill="#b7a5e0"/><path d="M84 144 q5 6 10 0 q6 6 12 0 q5 6 10 0 M92 158 q4 5 8 0 q4 5 8 0" stroke="#8f7cc4" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
          (o.m === 0 ? `<path d="M68 104 Q78 94 88 104 M112 104 Q122 94 132 104" stroke="#1f1638" stroke-width="5" fill="none" stroke-linecap="round"/>` : eyes(78, 122, 101, 9, o.m, '#1f1638')) + blush(64, 116, 7) + blush(136, 116, 7) +
          (o.m === 2 ? mouth(100, 118, 9, 2, '#1f1638', 4) : `<ellipse cx="100" cy="118" rx="12" ry="9" fill="#1f1638"/><path d="M91 112 L94.5 119 L98 112Z M102 112 L105.500 119 L109 112Z" fill="#fff"/><ellipse cx="100" cy="124" rx="6" ry="3" fill="#f2798f"/>`) + (o.m === 2 ? '' : mir(wave)) + `<path d="M84 174 l-4 10 M90 176 l0 10 M116 174 l4 10 M110 176 l0 10" stroke="#2e2350" stroke-width="4" stroke-linecap="round"/>`;
      },
      // 蛀書怪：從書裡鑽出來
      bookworm(o) {
        const c = '#a5d46a', d = '#5f8f34', l = '#dff2b8';
        const seg = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${d}" stroke-width="4"/><path d="M${x - r * .6} ${y + r * .25} Q${x} ${y + r * .75} ${x + r * .6} ${y + r * .25}" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>`;
        const line = (x, y, w) => `<path d="M${x} ${y} h${w}" stroke="#b9ad94" stroke-width="2.6" stroke-linecap="round"/>`;
        return shadow(90) + `<path d="M8 128 Q54 108 100 130 Q146 108 192 128 L188 184 Q144 166 100 186 Q56 166 12 184Z" fill="#8a4a2c" stroke="#5a2c18" stroke-width="4" stroke-linejoin="round"/>` +
          seg(122, 146, 25) + seg(82, 120, 28) +
          `<path d="M16 122 Q56 102 98 126 L98 178 Q56 156 18 174Z" fill="#fffaf0" stroke="#c9b48c" stroke-width="2.6"/><path d="M184 122 Q144 102 102 126 L102 178 Q144 156 182 174Z" fill="#fffaf0" stroke="#c9b48c" stroke-width="2.6"/>` + line(30, 130, 22) + line(30, 141, 40) + line(30, 152, 14) + line(52, 152, 24) + line(30, 163, 30) + line(120, 141, 24) + line(152, 141, 18) + line(118, 152, 44) + line(130, 163, 36) + line(136, 130, 32) +
          `<circle cx="64" cy="131" r="8" fill="#8a4a2c"/><circle cx="73" cy="126" r="6" fill="#8a4a2c"/><circle cx="170" cy="162" r="8" fill="#8a4a2c"/><circle cx="178" cy="154" r="7" fill="#8a4a2c"/><circle cx="148" cy="152" r="4.500" fill="#8a4a2c"/>` +
          `<path d="M84 34 C78 20 66 16 58 18 M116 34 C122 20 134 16 142 18" stroke="${d}" stroke-width="4.6" fill="none" stroke-linecap="round"/><circle cx="57" cy="18" r="6" fill="#f29d4c" stroke="${d}" stroke-width="2.4"/><circle cx="143" cy="18" r="6" fill="#f29d4c" stroke="${d}" stroke-width="2.4"/>` +
          `<circle cx="100" cy="72" r="43" fill="${c}" stroke="${d}" stroke-width="4.5"/><path d="M66 84 Q100 120 134 84 Q130 112 100 114 Q70 112 66 84Z" fill="${l}"/>` + [[80, 66], [120, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="#3a2a1c" stroke-width="4"/>`).join('') + `<path d="M97 64 h6 M63 62 L56 58 M137 62 L144 58" stroke="#3a2a1c" stroke-width="4" stroke-linecap="round"/>` + eyes(82, 118, 67, 8, o.m) + blush(66, 90, 7) + blush(134, 90, 7) +
          (o.m === 2 ? mouth(100, 96, 9, 2, '#3a2a1c', 3.6) : `<path d="M84 92 Q100 112 116 92Z" fill="#7a2a2a"/><path d="M92 92 V98 H100 V92Z M101 92 V98 H108 V92Z" fill="#fff"/><path d="M112 92 L138 84 L142 100 L118 103Z" fill="#fffaf0" stroke="#c9b48c" stroke-width="2"/><path d="M122 93 L134 90 M123 98 L132 96" stroke="#b9ad94" stroke-width="2" stroke-linecap="round"/>`) + `<text x="154" y="82" font-size="15" ${EN} fill="#8a6d4a" transform="rotate(18 154 82)">e</text><text x="160" y="104" font-size="12" ${EN} fill="#8a6d4a" transform="rotate(-14 160 104)">r</text>`;
      },
      // 暗影巫師：臉藏在帽子的影子裡
      wizard(o) {
        const c = '#4b3a86', d = '#2c2156', l = '#7c62c8', e = o.m === 2 ? '#8a7cc0' : '#ffe27a';
        return shadow(70) + `<path d="M100 78 C132 78 146 112 160 184 Q100 196 40 184 C54 112 68 78 100 78Z" fill="${c}" stroke="${d}" stroke-width="4.5" stroke-linejoin="round"/><path d="M100 104 C112 124 116 152 114 189 Q100 191 86 189 C84 152 88 124 100 104Z" fill="${d}" opacity=".75"/><path d="M44 172 Q100 188 156 172" stroke="#f7d35c" stroke-width="4" fill="none"/>` + star(62, 150, .7, '#f7d35c') + star(136, 142, .6, '#f7d35c') + star(70, 124, .45, '#f7d35c') +
          `<path d="M158 58 L170 186" stroke="#6b4a2c" stroke-width="7" stroke-linecap="round"/><circle cx="156" cy="42" r="26" fill="#b48bff" opacity=".3"/><path d="M146 58 Q136 40 148 28 M166 56 Q178 40 164 26" stroke="#6b4a2c" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="156" cy="42" r="13" fill="#9b6bff" stroke="#d9c6ff" stroke-width="3"/><circle cx="152" cy="37" r="4" fill="#fff" opacity=".9"/>` +
          `<path d="M136 104 C156 108 170 116 172 128 C168 140 158 140 150 136 C142 130 136 122 130 118Z" fill="${l}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><circle cx="163" cy="126" r="8" fill="#e8c9a8" stroke="${d}" stroke-width="3"/><path d="M64 104 C46 112 34 130 32 146 C40 156 52 152 58 142 C64 132 70 122 74 116Z" fill="${l}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>` +
          `<path d="M66 74 C64 106 78 124 100 124 C122 124 136 106 134 74Z" fill="#171030"/>` + (o.m === 2 ? eye(85, 103, 7, 2, e) + eye(115, 103, 7, 2, e) : o.m === 1 ? `<path d="M74 95 L96 104 Q88 113 79 108Z M126 95 L104 104 Q112 113 121 108Z" fill="${e}"/>` : `<ellipse cx="85" cy="103" rx="7.6" ry="8.6" fill="${e}"/><ellipse cx="115" cy="103" rx="7.6" ry="8.6" fill="${e}"/><circle cx="86" cy="104" r="2.8" fill="#171030"/><circle cx="114" cy="104" r="2.8" fill="#171030"/>`) +
          `<path d="M76 117 C82 146 92 160 100 170 C108 160 118 146 124 117 C114 127 86 127 76 117Z" fill="#cfc6e8" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>` +
          `<path d="M30 78 Q100 52 170 78 Q160 94 100 86 Q40 94 30 78Z" fill="${c}" stroke="${d}" stroke-width="4.5" stroke-linejoin="round"/><path d="M58 70 C64 40 72 18 96 6 C104 -4 126 -2 136 12 C124 10 118 16 122 26 C132 40 138 56 142 70 Q100 56 58 70Z" fill="${c}" stroke="${d}" stroke-width="4.5" stroke-linejoin="round"/><path d="M59 66 Q100 52 141 66 L142 74 Q100 60 57 74Z" fill="#f2c230"/><path d="M102 30 a11 11 0 1 0 8 19 a13 13 0 0 1 -8 -19Z" fill="#f7d35c"/>` +
          `<g fill="#b9a5ee" opacity=".55"><path d="M4 188 Q0 172 18 172 Q24 160 40 166 Q54 158 62 172 Q78 172 76 188Z"/><path d="M130 190 Q128 176 144 176 Q152 164 168 172 Q186 168 190 182 Q198 186 192 190Z"/></g>`;
      },
      // 三頭蛇：每顆頭一個顏色，砍掉的會垂下來
      hydra(o) {
        const cut = o.cut || [], H = [['#f2b03f', '#b97412', '#ffe9b8'], ['#3fb896', '#1f7a62', '#c9f2e2'], ['#cf74d6', '#8a3a94', '#f6d8f8']];
        const G = ['#cdc8bd', '#918a7c', '#e8e4da'], K = i => cut[i] ? G : H[i];
        const neck = (i, p) => `<path d="${p}" stroke="${K(i)[1]}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="${p}" stroke="${K(i)[0]}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="${p}" stroke="${K(i)[2]}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="2 13"/>`;
        const head = (i, x, y, r) => { const [c, d, b] = K(i), off = cut[i], m = off ? 2 : o.m;
          return `<g transform="translate(${x} ${off ? y + [34, 30, 34][i] : y}) rotate(${off ? [-42, 14, 42][i] : r}) scale(.96)"><path d="M-24 -20 Q-38 -34 -34 -48 Q-22 -42 -16 -30 Q-12 -44 0 -52 Q12 -44 16 -30 Q22 -42 34 -48 Q38 -34 24 -20Z" fill="${b}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>` +
            `<path d="M0 -36 C22 -36 34 -22 33 -4 C32 16 18 28 0 28 C-18 28 -32 16 -33 -4 C-34 -22 -22 -36 0 -36Z" fill="${c}" stroke="${d}" stroke-width="4"/><path d="M-22 6 Q0 -6 22 6 Q20 26 0 27 Q-20 26 -22 6Z" fill="${b}"/><circle cx="-5" cy="6" r="1.900" fill="${d}"/><circle cx="5" cy="6" r="1.900" fill="${d}"/>` +
            eyes(-15, 15, -10, 7.4, m) + `<path d="M-13 14 Q0 ${m === 1 ? 10 : 22} 13 14" stroke="#2b2523" stroke-width="2.800" fill="none" stroke-linecap="round"/>` + (off ? '' : `<path d="M-9 15 L-6.500 22 L-4 17Z M9 15 L6.500 22 L4 17Z" fill="#fff"/>`) + (i === 1 && !off ? `<path d="M0 19 V29 M0 29 l-4 5 M0 29 l4 5" stroke="#e2445f" stroke-width="2.600" fill="none" stroke-linecap="round"/>` : '') + '</g>'; };
        return shadow(84) + `<path d="M150 178 Q196 180 188 148 Q182 134 172 142 Q178 162 150 160Z" fill="#3fb896" stroke="#1f7a62" stroke-width="4" stroke-linejoin="round"/>` + neck(0, cut[0] ? 'M78 160 C64 140 46 140 42 122' : 'M78 160 C60 130 40 128 42 92') + neck(2, cut[2] ? 'M122 160 C136 140 154 140 158 122' : 'M122 160 C140 130 160 128 158 92') + neck(1, cut[1] ? 'M100 160 C98 140 102 124 100 104' : 'M100 160 C96 130 104 110 100 82') +
          `<path d="M30 178 C28 146 60 132 100 132 C140 132 172 146 170 178 C168 192 32 192 30 178Z" fill="#3fb896" stroke="#1f7a62" stroke-width="4.5"/><path d="M70 184 C68 158 82 146 100 146 C118 146 132 158 130 184Z" fill="#c9f2e2"/><path d="M78 160 h44 M74 172 h52" stroke="#8fd6bf" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="164" r="5" fill="#1f7a62" opacity=".4"/><circle cx="56" cy="176" r="4" fill="#1f7a62" opacity=".4"/><circle cx="150" cy="162" r="5" fill="#1f7a62" opacity=".4"/><circle cx="144" cy="176" r="4" fill="#1f7a62" opacity=".4"/>` +
          head(0, 41, 84, -12) + head(2, 159, 84, 12) + head(1, 100, 58, 0);
      },
      // 冰霜巨龍
      icedragon(o) {
        const c = '#d3efff', d = '#4a9fd6', l = '#fff', k = '#8fd0f5';
        return shadow(74) + mir(`<path d="M66 118 C48 84 30 60 4 48 C10 62 8 70 0 78 C12 80 16 88 12 100 C22 98 28 106 26 118 C36 112 44 118 46 130 C54 124 62 128 68 138Z" fill="${k}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><path d="M62 118 C46 94 30 74 10 56 M54 122 C42 108 30 98 16 90" stroke="#fff" stroke-width="2.600" fill="none"/>`) +
          `<path d="M136 172 Q178 184 182 152 L194 138 L176 136 Q170 158 142 152Z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><path d="M100 104 C140 104 152 134 148 164 C144 186 124 190 100 190 C76 190 56 186 52 164 C48 134 60 104 100 104Z" fill="${c}" stroke="${d}" stroke-width="4.5"/><path d="M100 118 C122 118 128 142 126 164 C124 182 112 186 100 186 C88 186 76 182 74 164 C72 142 78 118 100 118Z" fill="${l}"/><path d="M80 142 H120 M77 156 H123 M80 170 H120" stroke="#b7e0f7" stroke-width="3" stroke-linecap="round"/>` +
          `<path d="M100 112 L112 128 L100 146 L88 128Z" fill="${k}" stroke="#fff" stroke-width="2"/>` + mir(`<ellipse cx="66" cy="184" rx="17" ry="8" fill="${k}" stroke="${d}" stroke-width="3"/><path d="M56 186 l-3 5 M66 188 v5 M76 186 l3 5" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`) +
          mir(`<path d="M72 44 C58 30 56 10 42 -4 C64 0 82 14 90 34Z" fill="#fff" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><path d="M62 20 L74 14 M68 32 L82 24" stroke="${k}" stroke-width="3" stroke-linecap="round"/><path d="M58 66 L34 52 L48 72 L30 76 L50 86 L38 98 L60 96Z" fill="${k}" stroke="${d}" stroke-width="3.400" stroke-linejoin="round"/>`) +
          `<path d="M100 26 C134 26 150 50 148 76 C146 104 124 116 100 116 C76 116 54 104 52 76 C50 50 66 26 100 26Z" fill="${c}" stroke="${d}" stroke-width="4.5"/><path d="M84 30 L90 8 L100 26 L110 8 L116 30Z" fill="${k}" stroke="${d}" stroke-width="3.400" stroke-linejoin="round"/><path d="M70 88 Q100 72 130 88 Q130 112 100 113 Q70 112 70 88Z" fill="${l}"/><circle cx="91" cy="87" r="3" fill="${d}"/><circle cx="109" cy="87" r="3" fill="${d}"/>` +
          eyes(76, 124, 66, 10, o.m, '#1f3f66') + (o.m === 2 ? mouth(100, 98, 10, 2, '#1f3f66', 3.6) : `<path d="M82 97 Q100 ${o.m ? 94 : 110} 118 97" stroke="#1f3f66" stroke-width="3.600" fill="none" stroke-linecap="round"/><path d="M88 ${o.m ? 96 : 101} L91 ${o.m ? 104 : 109} L95 ${o.m ? 96 : 103}Z M112 ${o.m ? 96 : 101} L109 ${o.m ? 104 : 109} L105 ${o.m ? 96 : 103}Z" fill="#fff" stroke="${d}" stroke-width="1.200"/>`) + blush(62, 84, 7, '#8fb8f0') + blush(138, 84, 7, '#8fb8f0') + flake(24, 24, 8, '#8fd0f5') + flake(178, 30, 7, '#8fd0f5') + flake(18, 150, 6, '#8fd0f5');
      },
      // 混沌魔王：四張面具輪流換
      chaos(o) {
        const p = o.ph || 0, A = ['#9aa4ac', '#9b6bff', '#6fc8ff', '#ff5a3c'][p], AL = ['#d9dee2', '#dccbff', '#d6f1ff', '#ffd0b8'][p];
        const mask = [`<path d="M66 60 Q100 44 134 60 L138 96 Q120 122 100 124 Q80 122 62 96Z" fill="#c3cad0" stroke="#5d6b78" stroke-width="4" stroke-linejoin="round"/><path d="M72 66 L84 74 M126 100 L116 94 M100 48 L98 60" stroke="#8d959c" stroke-width="3" stroke-linecap="round"/><path d="M66 60 Q74 50 86 53 Q80 62 66 66Z" fill="#6fae5a"/>`,
          `<path d="M100 46 C130 46 142 66 138 90 C134 114 118 126 100 126 C82 126 66 114 62 90 C58 66 70 46 100 46Z" fill="#7c62c8" stroke="#3a2a70" stroke-width="4"/><path d="M62 96 q10 10 20 2 q9 10 18 2 q9 8 18 -2 q10 8 20 -2" stroke="#dccbff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M74 62 q8 -8 18 -4" stroke="#dccbff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`,
          `<path d="M100 42 L128 56 L142 86 L122 116 L100 128 L78 116 L58 86 L72 56Z" fill="#d6f1ff" stroke="#4a9fd6" stroke-width="4" stroke-linejoin="round"/><path d="M100 42 L92 62 L72 56 M128 56 L112 64 L100 42 M58 86 L74 84 M142 86 L126 84" stroke="#8fd0f5" stroke-width="2.600" fill="none"/>`,
          `<path d="M100 44 C128 44 140 62 138 86 C136 112 120 126 100 128 C80 126 64 112 62 86 C60 62 72 44 100 44Z" fill="#e8462c" stroke="#7a1a12" stroke-width="4"/><path d="M100 46 Q90 60 100 70 Q110 60 100 46Z" fill="#f7d35c"/><path d="M64 92 L78 86 M136 92 L122 86" stroke="#f7a03c" stroke-width="4" stroke-linecap="round"/>`][p];
        const ec = p === 2 ? '#1f3f66' : p === 3 ? '#ffe27a' : p === 1 ? '#ffe27a' : '#2b3440';
        return `<circle cx="100" cy="96" r="94" fill="${A}" opacity=".2"/><circle cx="100" cy="96" r="76" fill="${A}" opacity=".18"/>` + shadow(80) +
          `<path d="M100 96 C150 96 176 138 184 188 Q170 180 160 190 Q146 180 132 191 Q116 181 100 191 Q84 181 68 191 Q54 180 40 190 Q30 180 16 188 C24 138 50 96 100 96Z" fill="#3a1f3e" stroke="#1c0f20" stroke-width="4.5" stroke-linejoin="round"/><path d="M100 112 C124 112 136 146 138 188 Q118 182 100 190 Q82 182 62 188 C64 146 76 112 100 112Z" fill="#5a2a52"/>` +
          mir(`<path d="M70 104 Q40 96 26 116 Q40 118 44 132 Q56 116 78 122Z" fill="#7a2a4a" stroke="#1c0f20" stroke-width="4" stroke-linejoin="round"/>`) + mir(`<path d="M70 52 C44 50 26 30 28 -2 C38 18 54 24 66 22 C62 12 64 4 70 -4 C74 14 84 26 92 38Z" fill="#4a2a3e" stroke="#1c0f20" stroke-width="4" stroke-linejoin="round"/><path d="M32 14 Q42 32 58 38 M70 8 Q74 24 84 34" stroke="${A}" stroke-width="3" fill="none" stroke-linecap="round"/>`) + mask +
          (o.m === 2 ? eye(84, 84, 8, 2, ec) + eye(116, 84, 8, 2, ec) : `<path d="M70 76 L94 84 Q88 96 76 92Z M130 76 L106 84 Q112 96 124 92Z" fill="${ec}"/><circle cx="84" cy="87" r="2.600" fill="${p === 0 || p === 2 ? AL : '#7a1a12'}"/><circle cx="116" cy="87" r="2.600" fill="${p === 0 || p === 2 ? AL : '#7a1a12'}"/>`) + (o.m === 2 ? mouth(100, 104, 10, 2, ec, 4) : `<path d="M80 104 L86 110 L92 104 L98 110 L104 104 L110 110 L120 104" stroke="${ec}" stroke-width="3.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`) +
          `<circle cx="100" cy="144" r="13" fill="${A}" stroke="#f2c230" stroke-width="4"/><circle cx="96" cy="140" r="4" fill="#fff" opacity=".8"/>` + mir(`<g transform="translate(22 158)"><path d="M-10 8 Q-14 -6 -4 -10 L0 -20 L4 -10 L10 -18 L12 -7 L20 -12 L17 0 Q18 12 4 14 Q-6 14 -10 8Z" fill="#7a2a4a" stroke="#1c0f20" stroke-width="3" stroke-linejoin="round"/></g>`) + [[18, 60], [184, 66], [170, 20], [32, 28]].map(([x, y], i) => star(x, y, .6 + i % 2 * .3, A)).join('');
      },
      // 章魚船長（三人團）：八隻手各拿各的，海盜帽、眼罩、舵輪、望遠鏡
      kraken(o) {
        const c = '#ef7f5a', d = '#a53f27', l = '#ffd9c2', gold = '#f7d35c', gd = '#b98a12';
        const arm = (p, w) => `<path d="${p}" stroke="${d}" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="${l}" stroke-width="${w * .34}" fill="none" stroke-linecap="round" stroke-dasharray=".1 ${w * .72}"/>`;
        const spoke = Array.from({length: 8}, (_, i) => `<g transform="rotate(${i * 45})"><path d="M0 -8 V-25" stroke="#8a5a2c" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-27" r="3.6" fill="#a8693a" stroke="#5a3418" stroke-width="1.6"/></g>`).join('');
        return shadow(90, 190) + arm('M60 146 C34 146 22 128 26 108 C28 98 20 92 14 96', 15) + arm('M140 146 C166 146 180 130 176 110 C174 98 182 92 188 98', 15) + arm('M66 152 C40 160 34 180 14 180 C4 180 2 170 8 166', 16) + arm('M134 152 C160 160 166 180 186 180 C196 180 198 170 192 166', 16) +
          `<g transform="translate(24 78)"><circle r="19" fill="none" stroke="#5a3418" stroke-width="9"/><circle r="19" fill="none" stroke="#a8693a" stroke-width="5"/>${spoke}<circle r="6" fill="${gold}" stroke="${gd}" stroke-width="2"/></g>` +
          `<g transform="translate(182 74) rotate(28)"><path d="M-6 16 H6 V-6 H-6Z" fill="${gold}" stroke="${gd}" stroke-width="2.4"/><path d="M-8.500 -6 H8.500 V-26 H-8.500Z" fill="#8a5a2c" stroke="#5a3418" stroke-width="2.4"/><path d="M-10.500 -24 H10.500 V-31 H-10.500Z" fill="${gold}" stroke="${gd}" stroke-width="2.4"/><ellipse cx="0" cy="-31" rx="9" ry="3" fill="#bfe7ff" stroke="${gd}" stroke-width="1.6"/></g>` +
          `<path d="M100 34 C150 34 166 66 160 98 C157 118 146 128 146 150 Q140 164 126 156 Q114 168 100 158 Q86 168 74 156 Q60 164 54 150 C54 128 43 118 40 98 C34 66 50 34 100 34Z" fill="${c}" stroke="${d}" stroke-width="4.5" stroke-linejoin="round"/><path d="M56 104 C54 84 62 66 82 60" stroke="${l}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="146" cy="94" r="5" fill="${d}" opacity=".35"/><circle cx="139" cy="106" r="3.500" fill="${d}" opacity=".35"/><circle cx="58" cy="118" r="4" fill="${d}" opacity=".35"/>` +
          arm('M82 154 C76 176 62 184 50 178 C44 174 48 166 54 168', 14) + arm('M118 154 C124 176 138 184 150 178 C156 174 152 166 146 168', 14) + arm('M96 158 C98 176 92 186 82 188', 13) + arm('M106 158 C104 176 110 186 120 188', 13) +
          `<path d="M46 78 L150 62" stroke="#2b2f44" stroke-width="5"/><path d="M60 78 Q76 64 94 74 Q96 98 78 104 Q60 98 60 78Z" fill="#2b2f44" stroke="#171a2a" stroke-width="3" stroke-linejoin="round"/><path d="M72 86 l12 -3" stroke="#6b7090" stroke-width="3" stroke-linecap="round"/>` + (o.m === 2 ? eye(124, 90, 13, 2) : `<circle cx="124" cy="90" r="17" fill="#fff" stroke="${d}" stroke-width="3.4"/>` + eye(123, 91, 10, o.m)) + (o.m === 1 ? `<path d="M108 74 L138 66" stroke="${d}" stroke-width="6" stroke-linecap="round"/>` : `<path d="M110 70 Q124 60 140 68" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>`) + blush(62, 116, 7, '#d9482c') + blush(144, 116, 7, '#d9482c') +
          (o.m === 2 ? mouth(100, 122, 13, 2, '#5a1c10', 4) : `<path d="M78 116 Q100 ${o.m ? 122 : 146} 122 114 Q100 124 78 116Z" fill="#5a1c10" stroke="#5a1c10" stroke-width="3" stroke-linejoin="round"/>` + (o.m ? '' : `<path d="M94 121 h8 v7 h-8Z" fill="${gold}"/>`)) +
          `<path d="M24 52 C40 56 50 48 56 34 C62 10 82 -4 104 -4 C128 -4 142 12 146 32 C152 44 164 48 178 42 C170 62 140 62 100 58 C62 62 34 68 24 52Z" fill="#2b2f44" stroke="#171a2a" stroke-width="4.5" stroke-linejoin="round"/><path d="M27 54 C46 60 60 54 100 50 C140 52 158 54 175 45" stroke="${gold}" stroke-width="4.4" fill="none" stroke-linecap="round"/><g transform="translate(101 24)" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cy="-13" r="4"/><path d="M0 -9 V13 M-7 -3 H7 M-13 4 Q-10 14 0 14 Q10 14 13 4"/></g>` +
          `<path d="M18 190 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="#7fd0ee" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
      },
      // 千年樹精（三人團）：貓頭鷹住在頭上，身上長蘑菇
      treant(o) {
        const c = '#9a6a3e', d = '#553418', b2 = '#7c5230', g = '#6fae5a', gd = '#3d7436', gl = '#a9d98a', e = o.m === 2 ? '#d8c8a4' : o.m === 1 ? '#ffb35a' : '#d9ff8a';
        const puff = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || g}" stroke="${gd}" stroke-width="4"/>`;
        const leaf = (x, y, r, k) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${k || 1})" d="M0 0 C-7 -6 -6 -16 0 -21 C6 -16 7 -6 0 0Z M0 -2 V-16" fill="${gl}" stroke="${gd}" stroke-width="1.8" stroke-linejoin="round"/>`;
        const shroom = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0 Q-6 12 -7 14 H7 Q6 12 5 0Z" fill="#fff1dc" stroke="#8a6d4a" stroke-width="2"/><path d="M-15 2 C-15 -12 15 -12 15 2 Q0 7 -15 2Z" fill="${f}" stroke="#8a2320" stroke-width="2.2"/><circle cx="-6" cy="-3" r="2.4" fill="#fff"/><circle cx="4" cy="-5" r="2.8" fill="#fff"/></g>`;
        return shadow(84, 190) + mir(`<path d="M64 112 C44 108 26 96 20 74 M34 96 C24 98 16 95 10 89 M24 84 C28 72 26 62 20 54" stroke="${d}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M64 112 C44 108 26 96 20 74 M34 96 C24 98 16 95 10 89 M24 84 C28 72 26 62 20 54" stroke="${c}" stroke-width="9.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + leaf(19, 52, -20) + leaf(24, 52, 24) + leaf(10, 88, -40, .9) + leaf(12, 92, -84, .7)) +
          `<path d="M58 76 C52 110 58 140 44 164 C36 178 20 180 14 188 C32 192 46 188 58 182 C62 190 74 192 84 184 Q100 194 116 184 C126 192 138 190 142 182 C154 188 168 192 186 188 C180 180 164 178 156 164 C142 140 148 110 142 76Z" fill="${c}" stroke="${d}" stroke-width="4.5" stroke-linejoin="round"/><path d="M66 152 C70 162 68 170 62 176 M134 150 C130 162 132 170 138 176 M100 164 V178 M70 88 C68 96 68 102 70 108 M132 86 C134 96 134 102 131 110" stroke="${b2}" stroke-width="4" fill="none" stroke-linecap="round"/>` +
          puff(48, 58, 26) + puff(152, 58, 26) + puff(68, 34, 29) + puff(132, 34, 29) + puff(100, 22, 32) + `<path d="M34 62 C36 40 60 18 100 14 C140 18 164 40 166 62 C150 78 126 74 118 68 Q100 78 82 68 C74 74 50 78 34 62Z" fill="${g}"/><path d="M44 50 q8 -10 18 -6 M72 26 q8 -10 18 -6 M116 18 q9 -8 18 -2 M140 46 q8 -9 17 -4 M94 48 q7 -8 15 -4" stroke="${gl}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
          [[52, 66], [148, 62], [84, 58], [122, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e2445f" stroke="#8a2320" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".8"/>`).join('') +
          `<g transform="translate(100 13)"><path d="M-15 -6 L-14 -20 L-5 -13 H5 L14 -20 L15 -6 C17 10 10 18 0 18 C-10 18 -17 10 -15 -6Z" fill="#c9a06a" stroke="#6b4a2c" stroke-width="2.6" stroke-linejoin="round"/><circle cx="-6" cy="-3" r="5.600" fill="#fff" stroke="#6b4a2c" stroke-width="1.6"/><circle cx="6" cy="-3" r="5.600" fill="#fff" stroke="#6b4a2c" stroke-width="1.6"/>${o.m === 2 ? '<path d="M-9 -3 h6 M3 -3 h6" stroke="#2b2523" stroke-width="2" stroke-linecap="round"/>' : '<circle cx="-5.500" cy="-3" r="2.600" fill="#2b2523"/><circle cx="5.500" cy="-3" r="2.600" fill="#2b2523"/>'}<path d="M-2.500 2 L0 7 L2.500 2Z" fill="#f29d4c"/></g>` +
          mir(`<path d="M66 ${o.m === 1 ? 96 : 92} Q80 ${o.m === 1 ? 92 : 80} 94 ${o.m === 1 ? 104 : 94} L92 ${o.m === 1 ? 110 : 100} Q80 ${o.m === 1 ? 101 : 90} 66 ${o.m === 1 ? 104 : 100}Z" fill="${g}" stroke="${gd}" stroke-width="2.6" stroke-linejoin="round"/>`) + (o.m === 2 ? eye(80, 112, 9, 2, '#3a2210') + eye(120, 112, 9, 2, '#3a2210') : [80, 120].map(x => `<ellipse cx="${x}" cy="113" rx="11" ry="${o.m ? 8 : 11}" fill="#3a2210"/><circle cx="${x}" cy="113" r="${o.m ? 5 : 6.500}" fill="${e}"/><circle cx="${x + 2}" cy="110.500" r="2" fill="#fff"/>`).join('')) +
          `<path d="M93 118 Q90 130 96 134 H105 Q110 130 107 118Z" fill="${b2}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>` + (o.m === 2 ? mouth(100, 148, 14, 2, '#3a2210', 4.4) : `<path d="M76 142 Q100 ${o.m ? 138 : 150} 124 142 Q120 ${o.m ? 152 : 168} 100 ${o.m ? 152 : 168} Q80 ${o.m ? 152 : 168} 76 142Z" fill="#3a2210" stroke="${d}" stroke-width="3" stroke-linejoin="round"/><path d="M88 146 v6 h7 v-5 M106 147 v5 h7 v-6" fill="#fff1dc" stroke="#d8c8a4" stroke-width="1"/>`) +
          shroom(158, 164, 1, '#e2445f') + shroom(176, 176, .7, '#f2a93b') + shroom(36, 172, .8, '#e2445f') + leaf(12, 24, 40, .8) + leaf(186, 20, -30, .8);
      },
      // 齒輪巨人（三人團）：頭、大砲、胸口的爐子是三個零件，拆掉的會變灰（o.cut＝[頭, 砲, 爐]）
      gear(o) {
        const cut = o.cut || [], K = i => cut[i] ? ['#b4b2aa', '#7b786e', '#d6d4cc'] : [['#e0a93f', '#7d5210', '#f9e0a0'], ['#d9793f', '#7a3512', '#f6c39a'], ['#e0a93f', '#7d5210', '#f9e0a0']][i], S = '#93a0ae', sd = '#4d5964', sl = '#c9d2da';
        const cog = (x, y, r, n, f, s, a) => `<g transform="translate(${x} ${y}) rotate(${a || 0})"><path d="${Array.from({length: n}, (_, i) => { const t = Math.PI * 2 / n, p = (q, k) => (Math.cos(q) * k).toFixed(1) + ' ' + (Math.sin(q) * k).toFixed(1), q = i * t; return `${i ? 'L' : 'M'}${p(q - t * .3, r * .78)} L${p(q - t * .18, r)} L${p(q + t * .18, r)} L${p(q + t * .3, r * .78)}`; }).join(' ')}Z" fill="${f}" stroke="${s}" stroke-width="3.400" stroke-linejoin="round"/><circle r="${r * .34}" fill="#3a444d" stroke="${s}" stroke-width="2.600"/></g>`;
        const rivet = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.800" fill="${sl}" stroke="${sd}" stroke-width="1.200"/>`).join(''), puff = (x, y, r, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${a}"/>`;
        const [h, hd, hl] = K(0), [a, ad, al] = K(1), [f, fd, fl] = K(2), glow = cut[0] ? '#5d6b78' : o.m === 2 ? '#5d6b78' : o.m === 1 ? '#ff6a4a' : '#7fe0ff';
        return shadow(84, 190) + puff(150, 6, 10, .55) + puff(164, -4, 7, .4) + `<path d="M138 46 L136 16 H156 L154 46Z" fill="${S}" stroke="${sd}" stroke-width="4" stroke-linejoin="round"/><path d="M132 18 H160 V9 H132Z" fill="${sl}" stroke="${sd}" stroke-width="3.400" stroke-linejoin="round"/>` +
          `<path d="M66 150 H92 V178 H62Z M108 150 H134 L138 178 H108Z" fill="${S}" stroke="${sd}" stroke-width="4" stroke-linejoin="round"/><path d="M52 190 Q52 174 74 174 Q94 174 94 190Z M106 190 Q106 174 126 174 Q148 174 148 190Z" fill="#e0a93f" stroke="#7d5210" stroke-width="4" stroke-linejoin="round"/>` +
          // 左手：拳頭
          `<path d="M52 96 C32 98 20 112 20 130" stroke="${sd}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M52 96 C32 98 20 112 20 130" stroke="${S}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="6 3"/><path d="M4 140 Q2 124 20 124 Q38 124 37 140 L35 156 Q20 164 6 156Z" fill="#e0a93f" stroke="#7d5210" stroke-width="4" stroke-linejoin="round"/><path d="M13 142 v12 M21 142 v13 M29 142 v12" stroke="#7d5210" stroke-width="2.600" stroke-linecap="round"/>` +
          // 右手：大砲
          `<path d="M148 96 C164 98 172 106 174 116" stroke="${sd}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M148 96 C164 98 172 106 174 116" stroke="${S}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="6 3"/><g transform="translate(176 136) rotate(${cut[1] ? 38 : 8})"><path d="M-17 -16 H17 L14 26 H-14Z" fill="${a}" stroke="${ad}" stroke-width="4" stroke-linejoin="round"/><path d="M-19 24 H19 V36 H-19Z" fill="${al}" stroke="${ad}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="0" cy="36" rx="13" ry="4.600" fill="#2b2523"/><path d="M-15 -2 H15" stroke="${ad}" stroke-width="3"/>${cut[1] ? `<path d="M-6 -10 L3 2 L-4 8 L6 20" stroke="${ad}" stroke-width="3" fill="none"/>` : `<circle cx="0" cy="10" r="5" fill="#ffe27a" stroke="${ad}" stroke-width="2"/>`}</g>` +
          `<path d="M50 84 Q100 66 150 84 L154 150 Q100 168 46 150Z" fill="${S}" stroke="${sd}" stroke-width="4.500" stroke-linejoin="round"/><path d="M58 90 Q100 76 142 90 L141 100 Q100 88 59 100Z" fill="${sl}" opacity=".75"/>` + cog(48, 88, 19, 9, '#e0a93f', '#7d5210', 8) + cog(152, 88, 19, 9, '#e0a93f', '#7d5210', -8) + rivet([[62, 146], [138, 146], [74, 100], [126, 100]]) +
          // 胸口：爐子
          `<circle cx="100" cy="126" r="25" fill="${f}" stroke="${fd}" stroke-width="4"/><circle cx="100" cy="126" r="17" fill="#3a1f14" stroke="${fd}" stroke-width="3"/>` + (cut[2] ? `<path d="M90 118 L104 126 L94 132 L108 138" stroke="${fd}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M100 141 C88 140 86 128 94 120 C95 126 98 126 98 120 C98 114 102 111 104 109 C103 117 114 121 113 131 C112 138 107 141 100 141Z" fill="#ff8a3c"/><path d="M100 140 C94 139 94 132 99 127 C100 131 105 132 105 136 C105 139 103 140 100 140Z" fill="#ffe27a"/>`) + `<path d="M85 118 H115 M83 126 H117 M85 134 H115" stroke="${fd}" stroke-width="2.600" opacity="${cut[2] ? .3 : .75}"/>` +
          // 頭
          `<g transform="${cut[0] ? 'translate(4 10) rotate(9 100 50)' : ''}"><path d="M90 74 H110 V84 H90Z" fill="${sd}"/><path d="M62 72 V42 C62 16 80 6 100 6 C120 6 138 16 138 42 V72 Q100 82 62 72Z" fill="${h}" stroke="${hd}" stroke-width="4.500" stroke-linejoin="round"/><path d="M70 40 C70 24 82 15 96 14" stroke="${hl}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 38 H140 V64 Q100 72 60 64Z" fill="#33404c" stroke="${hd}" stroke-width="3.600" stroke-linejoin="round"/>` +
          (o.m === 2 || cut[0] ? eye(82, 52, 8, 2, '#8a98a6') + eye(118, 52, 8, 2, '#8a98a6') : `<circle cx="82" cy="52" r="9.500" fill="${glow}" stroke="#fff" stroke-width="1.600"/><circle cx="118" cy="52" r="9.500" fill="${glow}" stroke="#fff" stroke-width="1.600"/><circle cx="84" cy="50" r="3.400" fill="#fff"/><circle cx="120" cy="50" r="3.400" fill="#fff"/>${o.m === 1 ? '<path d="M70 40 L92 47 M130 40 L108 47" stroke="#33404c" stroke-width="6" stroke-linecap="round"/>' : ''}`) + `<path d="M84 ${o.m === 1 ? 74 : 72} H116 M90 69 v6 M97 70 v7 M104 70 v7 M111 69 v6" stroke="${hd}" stroke-width="3" stroke-linecap="round"/><path d="M100 6 V-4" stroke="${hd}" stroke-width="4"/><circle cx="100" cy="-6" r="5" fill="${cut[0] ? '#8a98a6' : '#e2445f'}" stroke="${hd}" stroke-width="2.400"/>` + rivet([[68, 32], [132, 32]]) + '</g>';
      }
    };
    return (id, o) => D[id] ? D[id](Object.assign({m: 0}, o)) : '';
  })();
  AV.boss = (id, size, o) => { const g = BOS(id, o || {}); return g ? `<svg class="boss" viewBox="-6 -12 212 212" width="${size}" height="${size}" role="img" aria-label="${(o && o.label) || 'BOSS'}">${g}</svg>` : ''; };
  // 只畫一個部件的小縮圖（造型編輯器用）
  AV.thumb = function (cfg, key, itemId, size) {
    const c = Object.assign({}, cfg, {[key]: itemId});
    if (key === 'pacc') { const pt = (cfg && cfg.pet && cfg.pet !== 'none') ? cfg.pet : 'cat';
      return `<svg viewBox="0 -6 100 112" width="${size}" height="${size}">${itemId === 'none' ? pet(pt) : pacc(itemId, 'back') + pet(pt) + pacc(itemId, 'front')}</svg>`; }
    if (key === 'pet') return `<svg viewBox="0 0 100 100" width="${size}" height="${size}">${itemId === 'none' ? '<path d="M30 30 L70 70 M70 30 L30 70" stroke="#aaa" stroke-width="6" stroke-linecap="round"/>' : pet(itemId)}</svg>`;
    return AV.svg(c, {size: size});
  };
  window.AV = AV;
})();
