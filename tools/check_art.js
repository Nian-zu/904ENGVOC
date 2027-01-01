// 造型、寵物、聖獸衣櫥：清單（docs/avatar-items.json）和圖（docs/avatar.js）有沒有對上。check_bank.py 會呼叫它。
// 清單有、圖沒有 → 學生花了代幣買到一片空白；圖有、清單沒有 → 畫了但買不到。單獨跑：node tools/check_art.js
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..');
const read = (...p) => fs.readFileSync(path.join(R, ...p), 'utf8'), J = JSON.parse(read('docs', 'avatar-items.json')), gs = read('apps-script', 'Code.gs'), web = read('docs', 'index.html');
const ctx = {window: {}, console}; vm.createContext(ctx); vm.runInContext(read('docs', 'avatar.js'), ctx);
const AV = ctx.window.AV, A = AV.art, bad = [], num = (t, re) => (t.match(re) || [])[1], say = (c, m) => { if (!c) bad.push(m); };
const cat = k => J.cats.find(c => c.key === k).items, need = JSON.parse(num(gs, /const PET_NEED = (\[[\d, ]+\]);/) || '[]');
AV.items = J; J.cats.forEach(c => { AV.map[c.key] = {}; c.items.forEach(i => { AV.map[c.key][i.id] = i; }); });
// 0) 程式要讀得進去：少一個引號，整個網頁就打不開（2026-12-25 差點推上去）
['avatar.js', 'board.js', 'case.js', 'grammar.js', 'isle.js', 'mock.js', 'mystery.js', 'mystery-cases.js', 'mystery-room.js', 'story.js', 'tour.js', 'world.js'].forEach(f => { try { new vm.Script(read('docs', f)); } catch (e) { say(0, `${f} 有語法錯誤：${e.message}`); } });
[...web.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).concat(gs).forEach((t, i, L) => { try { new vm.Script(t); } catch (e) { say(0, `${i === L.length - 1 ? 'Code.gs' : 'index.html 的程式'}有語法錯誤：${e.message}`); } });
// 同一個 id 用兩次：後面那個會一直沒反應（2026-12-25 廣場和押自己的卡片撞名）
{ const n = {}; for (const m of web.replace(/<script>[\s\S]*?<\/script>/g, '').matchAll(/ id="([\w-]+)"/g)) n[m[1]] = (n[m[1]] || 0) + 1; Object.keys(n).forEach(k => say(n[k] === 1, `index.html 有 ${n[k]} 個 id="${k}"`)); }
// 角色：每種職業、每一階都畫得出來，網頁也有設定
for (const i of cat('job')) { say(AV.jobc[i.id], `職業 ${i.name} 沒有配色（JOBC）`); say(new RegExp('\\n  ' + i.id + ': \\{st:').test(web), `職業 ${i.name} 在 index.html 的 HJOB 沒有設定`); for (const r of [1, 4]) say(!/undefined|NaN/.test(AV.hero({job: i.id}, {rank: r})), `職業 ${i.name} 第 ${r} 階的圖有 undefined`); }
for (const i of cat('ear')) say(i.id === 'none' || AV.ear(i.id), `耳朵 ${i.name} 沒有圖（EAR）`);
for (const i of cat('scene')) say(AV.scenes.includes(i.id), `場景 ${i.name} 沒有圖（SCN）`);
for (const i of cat('lay')) say(AV.lays[i.id] && (i.id === 'page' || web.includes('.l-' + i.id)), `版面 ${i.name} 沒有小圖示或樣式`);
for (const i of cat('pose')) say(i.id === 'stand' || web.includes('.po-' + i.id), `動作 ${i.name} 沒有動畫樣式`);
// 應援：每一個都有英文和分類（網頁只認 nba、kpop，別的會變成麥克風）
for (const i of cat('fan')) say(i.id === 'none' || i.en && ['nba', 'kpop'].includes(i.g) && i.lv === 1, `應援「${i.name}」少了英文、分類或 lv: 1`);
// 稱號：要的徽章都真的有；不能用會掉下去的徽章（答對率）；代號 t 要對得上
{ const bd = new Set([...gs.matchAll(/\{ id: '(\w+)', icon: '[^']+', name: '[^']+', desc:/g)].map(m => m[1])), nm = new Set();
  for (const i of cat('ttl')) { if (i.id === 'none') continue; say(i.need.length >= 3 && i.need.every(b => bd.has(b)), `稱號「${i.name}」要的徽章不存在：${i.need.filter(b => !bd.has(b))}`); say(!i.need.some(b => ['acc90', 'cloze85'].includes(b)), `稱號「${i.name}」用了會掉下去的徽章`); say(i.t === 'ttl:' + i.id && i.en && i.r >= 1 && i.r <= 3 && !nm.has(i.name), `稱號「${i.name}」的設定不完整或名字重複`); nm.add(i.name); }
  const ser = [...(gs.match(/const BADGE_SERIES = \[([\s\S]*?)\n\];/) || [])[1].matchAll(/'(\w+)'/g)].map(m => m[1]); for (const b of bd) say(ser.includes(b), `徽章 ${b} 沒有放進分類（BADGE_SERIES）`); }
// 1) 清單上的都有圖；bg 可以只有顏色，不檢查
for (const k of ['top', 'acc', 'deco', 'hold', 'pet', 'pacc']) for (const i of cat(k)) {
  if (i.id === 'none' || i.id === J.default[k] || (k === 'top' && i.id === 'tee')) continue;   // T 恤就是「其他都不是」的那一種
  const g = k === 'top' ? A.top(i.id, '#c8473a', '#f1c27d') : A[k](i.id);
  say(g && g !== (k === 'top' ? A.top('?', '#c8473a', '#f1c27d') : A[k]('?')), `${k}:${i.id}「${i.name}」沒有圖`);
  say(!/undefined|NaN/.test(g), `${k}:${i.id}「${i.name}」的圖裡有 undefined 或 NaN`);
}
for (const i of cat('pet')) say(i.id === 'none' || A.petc[i.id], `寵物 ${i.id}「${i.name}」沒有蛋的顏色（PETC）`);
// 2) 後來加的圖都有上架
for (const k of Object.keys(A.more)) for (const id of A.more[k]) { const i = AV.map[k][id]; say(i, `${k}:${id} 有圖，清單裡沒有`); if (k === 'bg' && i) say(!/undefined|NaN/.test(A.bg(id, i.c)), `bg:${id} 的圖裡有 undefined 或 NaN`); }
// 3) 商店的價錢、英文、上架日期；同一類代號不能重複
for (const c of J.cats) {
  say(new Set(c.items.map(i => i.id)).size === c.items.length, `${c.key} 有重複的代號`);
  for (const i of c.items) if (i.s != null) { say(Number.isInteger(i.s) && i.s > 0, `${c.key}:${i.id} 的價錢怪怪的：${i.s}`); say(i.en, `商店 ${c.key}:${i.id}「${i.name}」沒有英文名字（en）`); say(!i.n || /^\d{4}-\d\d-\d\d$/.test(i.n), `${c.key}:${i.id} 的上架日期要寫成 2026-12-23`); }
}
// 4) 寵物等級：配件不能比最高等級還高；光環換樣子的等級和升級說明要一樣
say(need.length >= 10 && need.every((x, i) => !i || x > need[i - 1]), 'PET_NEED 要越來越大');
for (const i of cat('pacc')) say(!(i.pl > need.length), `寵物配件「${i.name}」要 ${i.pl} 等，可是最高只有 ${need.length} 等`);
const au = new Set(), src = num(read('docs', 'avatar.js'), /function petAura\(lv\) \{([\s\S]*?)\n  \}/) || '', lk = num(web, /const PET_LOOK = \{(.*?)\};/) || '';
for (const m of src.matchAll(/lv < (\d+)/g)) au.add(+m[1]);
say([...au].sort((a, b) => a - b).join() === [...lk.matchAll(/(\d+): '/g)].map(m => +m[1]).join(), `光環（petAura）換樣子的等級 ${[...au].sort((a, b) => a - b)} 和 index.html 的 PET_LOOK 不一樣`);
// 5) 聖獸衣櫥：兩邊的代號一樣；野怪都是真的 BOSS；階段數一樣多
const W = J.beast ? J.beast.items : [], ids = new Set(W.map(i => i.id));
for (const i of W) { const [s, id] = i.id.split(':'); say(AV.wear[s] && id in AV.wear[s], `聖獸衣櫥 ${i.id}「${i.name}」沒有圖`); say(i.en && (i.s > 0 || i.need), `聖獸衣櫥 ${i.id} 少了英文名字或價錢`); }
for (const s in AV.wear) for (const id in AV.wear[s]) say(ids.has(s + ':' + id), `聖獸衣櫥 ${s}:${id} 有圖，清單裡沒有`);
const arr = k => (num(gs, new RegExp('const ' + k + ' = \\[([^\\]]*)\\]')) || '').split(',').map(x => x.trim().replace(/'/g, '')).filter(Boolean);
const form = (num(gs, /BEAST_FORM = \[([^\]]*)\]/) || '').split(',').length; for (const k of ['BEAST_STEP', 'BEAST_EAT']) say(arr(k).length === form, `${k} 要有 ${form} 個，跟 BEAST_FORM 一樣多`);
const B = gs.slice(gs.indexOf('const BOSSES = ['), gs.indexOf('// BOSS-RULES-START')); for (const id of arr('BEAST_WILD')) say(B.includes(`{ id: '${id}'`), `BEAST_WILD 的 ${id} 不是 BOSS`);
for (const c of Object.keys(vm.runInNewContext('(' + num(gs, /const BEASTS = (\{.*\});/) + ')'))) for (let st = 0; st < form; st++) say(!/undefined|NaN/.test(AV.beast(c, st, 80)) && AV.beast(c, st, 80).length > 600, `聖獸 ${c} 第 ${st} 階段的圖怪怪的`);
// 6) 本週案件：12 個人都有圖、名字；54 句線索都有，英文中文都不能重複；特徵的數量和 Code.gs 一樣
{ const w = {}; vm.runInNewContext(read('docs', 'case.js'), { window: w }); const C = w.CASEJS, body = arr('CASE_BODY'), all = [];
  say(body.length === 12 && C.who.length === 12, '案件的嫌疑犯要 12 個'); body.forEach((b, i) => { const g = C.pic(i, b + '000', 80); say(g.length > 900 && !/undefined|NaN/.test(g), `嫌疑犯 ${C.who[i].n} 的圖有問題`); });
  for (let a = 0; a < 6; a++) for (let v = 0; v < 3; v++) { const L = (C.clue[a] || [])[v] || []; say(L.length === 3, `線索 ${a}${v} 要有 3 種說法`); L.forEach(x => { all.push(x[0]); say(/^[A-Z].*[.!]$/.test(x[0]) && /[\u4e00-\u9fff]/.test(x[1]), `線索「${x[0]}」少了中文或句點`); if (x[2]) say(x[0].toLowerCase().includes(x[2].split(/[\s(（]*[\u4e00-\u9fff…]/)[0].trim().toLowerCase().slice(0, 4)), `線索「${x[0]}」的提示「${x[2]}」不在句子裡`); }); }
  say(new Set(all).size === all.length, '有重複的線索'); C.story.forEach(x => say(x.length === 4, `案情 ${x[0]} 少了東西`)); }
// 7) 單字島：每個地方都有圖、每個地方都從廣場走得到；探險的地區和 index.html 的 EXR 一樣多
{ vm.runInContext('var AV = window.AV, EXR = ' + num(web, /const EXR = (\[[\s\S]*?\]);\n/) + ';', ctx); vm.runInContext(read('docs', 'world.js'), ctx); const w = ctx.window.WORLD, EX = ctx.EXR, L = w.PL;
  say(EX.every(r => L.some(q => q.a && q.id === r.id)) && L.filter(q => q.a).length === EX.length, '單字島的探險地區和 EXR 對不上'); say(!/undefined|NaN/.test(w.terrain()), '單字島的地形圖有 undefined 或 NaN');
  for (const q of L) say(q.id === 'tower' || w.ART[q.id] && !/undefined|NaN/.test(w.sprite(q.id)), `單字島的「${q.id}」沒有圖`);
  for (const q of L) say(w.free(...w.doorOf(q)), `單字島的「${q.id}」從廣場走不到`); }   // 看門口本身：route() 會自動換成最近走得到的地方，拿它檢查永遠會過（2026-12-29 反向測試才發現）
// 8) 小島和隱藏地圖：清單和圖對得上；線索的地方走得到、不能站在起點就挖到、句子裡提到的東西真的在地圖上；四張地圖的寶物各四件；Code.gs 的地圖和地面跟這裡一樣
{ vm.runInContext('var WORLD = window.WORLD;', ctx); vm.runInContext(read('docs', 'isle.js'), ctx); const S = ctx.window.ISLE, items = J.isle.items, id2 = {}, cats2 = J.isle.cats.map(c => c[0]);
  for (const i of items) { say(!id2[i.id], `小島的 ${i.id} 重複了`); id2[i.id] = i; say(S.A[i.id], `小島的「${i.name}」沒有圖`); say(i.en && cats2.includes(i.c) && (i.m ? !i.s : i.s > 0), `小島的「${i.name}」少了英文、分類或價錢`); }
  for (const k in S.A) { const g = S.pic(k); say(!/undefined|NaN/.test(g), `小島的 ${k} 圖裡有 undefined 或 NaN`); }
  const gsMaps = [...(num(gs, /DIG_MAPS = (\[\[.*?\]\]);/) || '').matchAll(/\['(\w+)'/g)].map(m => m[1]); say(gsMaps.join() === Object.keys(S.MAPS).join(), 'Code.gs 的 DIG_MAPS 和 isle.js 的 MAPS 不一樣');
  say(arr('ISL_G').slice().sort().join() === Object.keys(S.GR).sort().join() && Object.keys(S.GR).every(k => ctx.EXR.some(r => r.id === k)), '小島的地面和 ISL_G、EXR 不一樣'); say((num(gs, /land: \[([^\]]*)\]/) || '').split(',').length === S.LAND.length, '土地的級數兩邊不一樣');
  for (const k in S.MAPS) { const M = S.MAPS[k], F = S.fieldOf(M.P, M.L, M.tree, M.at), d = (a, b, c, e) => Math.hypot(a - c, b - e); say(items.filter(i => i.m === k).length === 4, `隱藏地圖 ${k} 的寶物要四件`); say(M.q.length >= 6, `隱藏地圖 ${k} 的線索太少`); say(!/undefined|NaN/.test(S.terr({ col: M.col, P: M.P, R: M.R, sky: M.sky, dark: M.dark })), `隱藏地圖 ${k} 的地形有問題`);
    for (const o of M.L) say(S.A[o[0]] && o[3] && o[4], `隱藏地圖 ${k} 的 ${o[0]} 少了圖或名字`);
    for (const q of M.q) { const n = F.near(q[2], q[3]); say(d(n[0], n[1], q[2], q[3]) < 34, `隱藏地圖 ${k}：「${q[0]}」的地方走不到`); say(d(M.at[0], M.at[1], q[2], q[3]) > 100, `隱藏地圖 ${k}：「${q[0]}」站在起點就挖得到`); say(q[4].every(i => M.L[i] && q[0].toLowerCase().includes(M.L[i][3].split(' ').pop().replace('tree', 'tree'))), `隱藏地圖 ${k}：「${q[0]}」提到的東西對不上`); } } }
// 9) 故事「消失的字」：每句都有英文和中文；每個人、每樣東西都有圖；要去的地方都走得到，找東西的地方不能站在起點就找到；每一章的顏色最後都會回來；章節和 Code.gs 一樣
{ vm.runInContext('var ISLE = window.ISLE;', ctx); vm.runInContext(read('docs', 'story.js'), ctx); const S = ctx.window.STORY, A9 = ctx.window.ISLE.A, bs = new Set([...B.matchAll(/\{ id: '(\w+)'/g)].map(m => m[1])), zh = t => /[\u4e00-\u9fff]/.test(t), en = t => typeof t === 'string' && /[A-Za-z]/.test(t) && !zh(t), d = (a, b, c, e) => Math.hypot(a - c, b - e);
  const srv = (gs.match(/STORY_CH = \[([\s\S]*?)\];/) || [])[1] || ''; say([...srv.matchAll(/n: '([^']+)'/g)].map(m => m[1]).join() === S.CH.map(c => c.n).join(), '故事的章節和 Code.gs 的 STORY_CH 不一樣'); say((num(web, /const STCH = \[([^\]]*)\]/) || '').replace(/['\s]/g, '') === S.CH.map(c => c.n).join(), '故事的章節和 index.html 的 STCH 不一樣');
  for (const m of srv.matchAll(/item: '(\w+):(\w+)'/g)) say(AV.map[m[1]] && AV.map[m[1]][m[2]] && AV.map[m[1]][m[2]].b === 'story', `故事的獎勵 ${m[0]} 不在清單上`);
  for (const k in S.A2) say(!/undefined|NaN/.test(ctx.window.WORLD.pic(S.A2[k])), `故事的 ${k} 圖裡有 undefined 或 NaN`);
  for (const w in S.WHO) { const x = S.WHO[w]; if (x.b) say(AV.boss(x.b, 80), `故事的 ${w} 沒有圖`); else if (x.a) for (const k in x.a) say(AV.map[k] && AV.map[k][x.a[k]], `故事的 ${w}：沒有 ${k}:${x.a[k]} 這個造型`); }
  const flags = {}; S.CH.forEach(C => C.q.forEach(q => [].concat(q.L || [], q.W || []).forEach(x => { if (!Array.isArray(x) && x.f) flags[x.f] = x.o.map(o => o[2]); })));
  for (const C of S.CH) { const F = S.fieldOf(C.P, C.L, C.tree, C.at), T = `故事「${C.n}」`, at = (x, y) => { const n = F.near(x, y); return d(n[0], n[1], x, y) < 60; }, cov = new Set();
    say(AV.scenes.includes(C.scn), T + '的標題背景不存在'); C.L.forEach(o => say(A9[o[0]] && en(o[3]) && zh(o[4]), `${T}的 ${o[0]} 少了圖或名字`)); C.N.forEach(n => { say(S.WHO[n[0]] && S.IDLE[n[0]], `${T}的 ${n[0]} 少了造型或平常說的話`); say(at(n[1], n[2]), `${T}：走不到 ${n[0]} 那裡`); });
    C.boss.concat(...C.q.filter(q => q.id).map(q => q.id)).forEach(b => say(bs.has(b), `${T}的 BOSS ${b} 不存在`));
    C.q.forEach((q, i) => { const t = `${T}第 ${i + 1} 步`; say(en(q.g[0]) && zh(q.g[1]), t + '的目標少了英文或中文'); (q.c || []).forEach(k => { say(C.L[k], t + '要恢復顏色的東西不存在'); cov.add(k); }); if (q.x) say(at(q.x, q.y), t + '走不到'); if (q.t === 'talk') say(C.N.some(n => n[0] === q.who) || q.auto, t + '要找的人不在地圖上');
      if (q.t === 'find') { say(d(C.at[0], C.at[1], q.x, q.y) > 100, t + '站在起點就找得到'); say(F.free(...F.near(q.x, q.y)) && d(...F.near(q.x, q.y), q.x, q.y) < 40, t + '的地方站不上去'); say(q.near.every(k => C.L[k] && q.g[0].toLowerCase().includes(C.L[k][3].split(' ').pop())), t + '提到的東西對不上'); }
      if (q.t === 'fight') say(ctx.EXR[q.ex] && q.n >= 5, t + '的練習地區不存在');
      [].concat(q.L || [], q.W || []).forEach(x => { if (Array.isArray(x)) { say(S.WHO[x[0]] && en(x[1]) && zh(x[2]), `${t}：「${x[1]}」少了人、英文或中文`); if (x[3]) say((flags[x[3].f] || []).includes(x[3].v), `${t}：「${x[1]}」看的選擇不存在`); } else { say(en(x.q) && zh(x.z) && x.o.length >= 2, `${t}：問題「${x.q}」不完整`); say(x.f || x.o.some(o => o[2]) , `${t}：「${x.q}」沒有正確答案`); x.o.forEach(o => say(en(o[0]) && zh(o[1]) && S.WHO[o[3]] && en(o[4]) && zh(o[5]), `${t}：選項「${o[0]}」不完整`)); } }); });
    C.L.forEach((o, k) => say(cov.has(k), `${T}的 ${o[0]} 一直是灰的，沒有一步會讓它恢復顏色`)); }
  for (const w of web.matchAll(/^  (snip|blink|muddle|mirra|smudge|blank): \{c:/gm)) flags['x' + w[1]] = 1; say(Object.keys(flags).filter(k => k[0] === 'x').length === 6, '故事的六隻 BOSS 在 BSX 沒有台詞'); }
// 10) 圖示：ICOM 寫到的都要有圖；校園的四個時段、十二個月都畫得出來
{ const m = web.match(/const ICOM = (\{[\s\S]*?\});/); say(m, '找不到 ICOM'); if (m) for (const [e, id] of Object.entries(vm.runInContext('(' + m[1] + ')', ctx))) say(AV.ico(id, 20) && !/undefined|NaN/.test(AV.ico(id, 20)), `圖示 ${e} ${id} 沒有圖`);
  for (let mo = 1; mo <= 12; mo++) for (const h of [3, 6, 12, 18, 22]) say(!/undefined|NaN/.test(AV.campus({h, m: mo, d: 31}).svg), `校園 ${mo} 月 ${h} 點的圖裡有 undefined 或 NaN`); }
// 12) 寒假環島：站名的順序和 index.html 一樣、站數和 Code.gs 一樣、每句有中文、兩題各四個不一樣的選項、證據那一句真的存在、圖畫得出來、獎勵在清單上、地點在地圖裡
{ vm.runInContext(read('docs', 'tour.js'), ctx); const T = ctx.window.TOUR, zh = t => /[\u4e00-\u9fff]/.test(t), en = t => t && !/[\u4e00-\u9fff]/.test(t), srv = (gs.match(/TOUR = \{(.*?)\};/) || [])[1] || '';
  say((num(web, /const TRN = \[([^\]]*)\]/) || '').replace(/['\s]/g, '') === T.ST.map(s => s.n[1]).join(), '寒假環島：index.html 的 TRN 和 tour.js 的站名不一樣'); say(+num(srv, /n: (\d+)/) === T.ST.length, '寒假環島：Code.gs 的站數不一樣');
  for (const m of srv.matchAll(/(\d+): '(\w+):(\w+)'/g)) say(+m[1] <= T.ST.length && AV.map[m[2]] && AV.map[m[2]][m[3]] && AV.map[m[2]][m[3]].b === 'tour', `寒假環島的獎勵 ${m[2]}:${m[3]} 不在清單上`);
  const seen = {}; T.ST.forEach((s, i) => { const n = `寒假環島「${s.n[1]}」`; say(!seen[s.id], n + ' id 重複'); seen[s.id] = 1; say(!i === !s.by && (!i || ['train', 'bus', 'boat', 'plane'].includes(s.by)), n + ' 的交通工具不對'); say(s.xy[0] > 10 && s.xy[0] < 390 && s.xy[1] > 10 && s.xy[1] < 530, n + ' 在地圖外面');
    say(en(s.t[0]) && zh(s.t[1]) && s.tx.length === 5 && s.tx.every(x => en(x[0]) && zh(x[1])), n + ' 的文章要五句，每句都有英文和中文'); say(s.tx.map(x => x[0]).join(' ').split(' ').length <= 72, n + ' 的文章太長了');
    say(s.q.length === 2 && s.ev.length === 2 && s.ev.every(k => s.tx[k]) && s.q.every(q => en(q.q) && q.o.length === 4 && new Set(q.o).size === 4 && q.o.every(en) && zh(q.w) && !/選項|\([A-D]\)/.test(q.w)), n + ' 的題目不完整'); say(!/undefined|NaN/.test(T.pic(s.id) + T.stamp(i, '2027-01-20', 90)), n + ' 的圖有 undefined 或 NaN'); }); }
// 11) 劇本殺：每句都有英文和中文；說謊的那句和證物都真的存在；四個問題各只有一個答案、犯人對得起來；證物都在圖裡面；獎勵、開放的天數和 Code.gs、index.html 一樣
{ vm.runInContext(read('docs', 'mystery-cases.js'), ctx); vm.runInContext(read('docs', 'mystery.js'), ctx); const L = ctx.window.MYCASES, Y = ctx.window.MYST._, W0 = JSON.parse(read('docs', 'meta.json')).words, zh = t => typeof t === 'string' && /[\u4e00-\u9fff]/.test(t), en = t => typeof t === 'string' && t.length > 0 && !/[\u4e00-\u9fff]/.test(t), nz = t => zh(t) || /^[A-Z][\w. ]*$/.test(t);
  say((num(web, /const MYD = \[([^\]]*)\]/) || '').replace(/ /g, '') === L.map(k => k.d[1]).join(), '劇本殺：index.html 的 MYD 和每一案的天數不一樣');
  const srv = (gs.match(/MYST = \[([\s\S]*?)\];/) || [])[1] || ''; for (const m of srv.matchAll(/id: '(\w+)', n: '([^']+)', coin: \d+, item: '(\w+):(\w+)'/g)) { say(L.some(k => k.id === m[1] && k.n === m[2]), `劇本殺：Code.gs 的 ${m[1]} 對不到案子`); say(AV.map[m[3]] && AV.map[m[3]][m[4]] && AV.map[m[3]][m[4]].b === 'myst', `劇本殺的獎勵 ${m[3]}:${m[4]} 不在清單上`); }
  // 連線房間：角色順序（犯人、說謊的、其他人）、要打開的證物要跟 Code.gs 的 MYST 一模一樣，不然會分到沒有的角色、證物打不開
  for (const k of L) { const T = `劇本殺「${k.n}」`, x = (srv.match(new RegExp(`id: '${k.id}'[^\\]]*c: \\[([^\\]]*)\\], e: \\[([^\\]]*)\\]`)) || []).slice(1).map(y => y.replace(/[' ]/g, '').split(',')); if (!x.length) { say(0, T + '：Code.gs 沒有這一案的 c 和 e，連線房間開不了'); continue; }
    const z = q => q.k ? 0 : k.lie.some(l => l.w === q.id) ? 1 : 2, R = x[0].map(i => k.cast.find(q => q.id === i)); say(R.length === 5 && R.every(Boolean) && new Set(x[0]).size === 5 && R.every((q, i) => !i || z(R[i - 1]) <= z(q)), T + '：Code.gs 的角色順序不對'); say(x[1].join() === k.ev.filter(v => !v.free).map(v => v.id).join(), T + '：Code.gs 的證物跟案子不一樣');
    say(k.tm && k.tm.length >= 3 && k.tm.every(t => en(t[0]) && zh(t[1])), T + '：少了問時間用的 tm'); k.cast.forEach(q => { say(q.me.f && q.me.f.length === q.me.t.length, `${T}：${q.n} 的祕密要有自己說出來的版本（me.f）`); (q.me.f || []).forEach(t => say(en(t[0]) && zh(t[1]), `${T}：${q.n} 的 me.f 少了英文或中文`)); }); }
  for (const k of L) { const T = `劇本殺「${k.n}」`, P = Object.assign({}, k.who || {}), ids = k.ev.map(v => v.id), two = (x, t) => { say(en(x[0]) && nz(x[1]), `${T}${t}：「${x[0]}」少了英文或中文`); say(x[0].replace(/<\/?b>/g, '').split(/\s+/).length <= 27, `${T}${t}：「${x[0]}」太長`); };
    k.cast.forEach(q => { P[q.id] = q; say(q.say.length === 4, T + q.n + ' 要剛好四句口供'); q.say.forEach(x => two(x, q.n)); q.me.t.concat(q.me.m).forEach(x => two(x, q.n)); });
    for (const w in P) for (const a in P[w].a) say(AV.map[a] && AV.map[a][P[w].a[a]], `${T}的 ${w}：沒有 ${a}:${P[w].a[a]} 這個造型`);
    say(k.cast.length === 5 && k.ev.length === 7 && k.ev.filter(v => v.free).length === 2 && k.lie.length === 3 && k.ask.length === 4, T + '要 5 個角色、7 件證物（2 件一開始就有）、3 個謊話、4 個問題'); const K = k.cast.filter(q => q.k); say(K.length === 1 && k.lie.some(l => l.w === K[0].id), T + '要剛好一個犯人，而且犯人要說謊');
    k.open.concat(k.end, ...k.lie.map(l => l.L)).forEach(x => { say(x[0] === 'pup' || P[x[0]], `${T}：沒有 ${x[0]} 這個人`); two([x[1], x[2]], '對話'); });
    k.ev.forEach(v => { two(v.n, '證物'); (v.b || []).forEach(x => two(x, v.id)); (v.t || []).forEach(x => say(en(x[0]) && en(x[1]) && zh(x[2]), `${T}證物 ${v.id} 的「${x[1]}」少了中文`)); say(Y.ICN[v.k] && (!v.pic || Y.PIC[v.pic]), `${T}證物 ${v.id} 沒有圖`); if (!v.free) say(v.x > 8 && v.x < 92 && v.y > 8 && v.y < 88 && zh(v.at[1]), `${T}證物 ${v.id} 的位置會超出圖`); });
    k.lie.forEach(l => { const q = P[l.w]; say(q && l.any.length && l.any.every(a => q.say[a[0]] && a[1].length && a[1].every(i => ids.includes(i))), `${T}：${l.w} 的謊話對不到口供或證物`); two(l.now, l.w); }); for (const n in k.near || {}) { const [w, i, e] = n.split('|'); say(P[w] && P[w].say[i] && ids.includes(e) && !k.lie.some(l => l.w === w && l.any.some(a => a[0] === +i && a[1].includes(e))), `${T}：提示 ${n} 對不到，或是跟正確答案衝突`); }
    k.ask.forEach(q => { two(q.q, '問題'); q.o.forEach(o => two(o, '選項')); say(q.o.filter(o => o[2]).length === 1, `${T}：「${q.q[0]}」要剛好一個答案`); }); say(k.ask[0].o.length === 5 && k.ask[0].o.every(o => k.cast.some(q => q.n === o[0])) && K[0].n === k.ask[0].o.find(o => o[2])[0], T + '第一題的答案不是犯人'); k.talk.forEach(x => two(x, '聊聊'));
    say(Y.ROOM[k.room] && !/undefined|NaN/.test(Y.ROOM[k.room]()), T + '的現場圖有問題'); const txt = JSON.stringify([k.open, k.end, k.cast.map(q => q.say), k.ev.map(v => [v.b, v.t])]).toLowerCase(), hit = W0.slice(k.d[0], k.d[1] + 1).flat().map(w => (Array.isArray(w) ? w[0] : w).toLowerCase()).filter(w => txt.includes(w)); say(hit.length >= 25, `${T}只用到 ${hit.length} 個那幾天的單字`); } }
console.log(JSON.stringify({bad, note: `造型 ${J.cats.reduce((a, c) => a + c.items.length, 0)} 件（商店 ${J.cats.reduce((a, c) => a + c.items.filter(i => i.s != null).length, 0)} 件）、寵物最高 ${need.length} 等、聖獸衣櫥 ${W.length} 件，圖都對得上`}));
