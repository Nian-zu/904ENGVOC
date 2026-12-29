// 文法小教室（2026-12-30）：index.html 按了「文法小教室」才下載。兩個部分：
// 1. 變身機：選「誰、什麼時候、肯定／否定／問句」，句子跟著變，下面說為什麼。自己動手換一次，比背規則有用
// 2. 每一條規則一課：圖、一句話、線索字、最常寫錯的樣子、題庫裡的例句，看完練 10 題
// 規則的文字在 index.html 的 WK（成績頁「這次卡在哪裡」用同一份），這裡只放圖和常錯的句子
window.GRAM = (() => {
  const E = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  // 動詞：原形、加 s、過去式、過去分詞、V-ing、後面接的、圖、中文
  const V = [['eat', 'eats', 'ate', 'eaten', 'eating', 'an apple', '🍎', '吃蘋果'], ['play', 'plays', 'played', 'played', 'playing', 'basketball', '🏀', '打籃球'], ['write', 'writes', 'wrote', 'written', 'writing', 'a letter', '✉️', '寫信'], ['read', 'reads', 'read', 'read', 'reading', 'a book', '📖', '看書'],
    ['go', 'goes', 'went', 'gone', 'going', 'to school', '🏫', '去學校', '去學校的路上'], ['make', 'makes', 'made', 'made', 'making', 'a cake', '🎂', '做蛋糕'], ['drink', 'drinks', 'drank', 'drunk', 'drinking', 'milk', '🥛', '喝牛奶'], ['study', 'studies', 'studied', 'studied', 'studying', 'English', '📚', '念英文'],
    ['take', 'takes', 'took', 'taken', 'taking', 'the bus', '🚌', '搭公車'], ['sing', 'sings', 'sang', 'sung', 'singing', 'a song', '🎤', '唱歌'], ['draw', 'draws', 'drew', 'drawn', 'drawing', 'a picture', '🎨', '畫畫'], ['ride', 'rides', 'rode', 'ridden', 'riding', 'a bike', '🚲', '騎腳踏車'],
    ['clean', 'cleans', 'cleaned', 'cleaned', 'cleaning', 'the room', '🧹', '打掃房間'], ['buy', 'buys', 'bought', 'bought', 'buying', 'a ticket', '🎫', '買票'], ['watch', 'watches', 'watched', 'watched', 'watching', 'a movie', '🎬', '看電影'], ['swim', 'swims', 'swam', 'swum', 'swimming', 'in the pool', '🏊', '在泳池游泳']];
  const WHO = [['I', '我'], ['She', '她'], ['They', '他們']], TM = [['every day', '每天', 'ev'], ['now', '現在', 'now'], ['yesterday', '昨天', 'yes'], ['tomorrow', '明天', 'tom'], ['already', '已經', 'alr']], MD = [['肯定', '＋'], ['否定', '－'], ['問句', '？']];
  const LOOK = [{skin: 's2', hair: 'bob', hc: 'brown', top: 'tee', tc: 'pink', eyes: 'happy', cheek: 'blush'}, {skin: 's3', hair: 'short', hc: 'black', top: 'hoodie', tc: 'green', eyes: 'round'}, {skin: 's1', hair: 'ponytail', hc: 'black', top: 'tee', tc: 'blue', eyes: 'happy'}];
  const st = {v: 0, w: 1, t: 0, m: 0, n: 0}; let Q = null, box = null, ttl = null, sub = null, view = 'main';
  // 一句話拆成幾塊：[文字, 種類]。s 主詞、h 幫忙的字（do、be、will、have）、v 動詞、k 時間線索、o 其他
  function build(vi, w, t, m){
    const [b, s, p, pp, g, o] = V[vi], she = w === 1, S = WHO[w][0], T = TM[t][0], q = m === 2, Y = q && w === 0 ? 'you' : S === 'I' ? 'I' : S.toLowerCase(), cap = x => x[0].toUpperCase() + x.slice(1);
    const be = q && w === 0 ? 'are' : w === 0 ? 'am' : she ? 'is' : 'are', dz = she ? 'does' : 'do', hv = she ? 'has' : 'have'; let L, why, pat;
    if (t === 0) { L = q ? [[cap(dz), 'h'], [Y, 's'], [b, 'v'], [o], [T + '?', 'k']] : m ? [[S, 's'], [dz + "n't", 'h'], [b, 'v'], [o], [T + '.', 'k']] : [[S, 's'], [she ? s : b, 'v'], [o], [T + '.', 'k']]; pat = q ? `${cap(dz)} ＋ 主詞 ＋ 原形` : m ? `${dz}n't ＋ 原形` : she ? '動詞加 s' : '動詞用原形';
      why = m ? (she ? `s 已經被 ${q ? 'Does' : "doesn't"} 拿走了，後面的動詞變回原形 <b>${b}</b>。` : `${q ? 'Do' : "don't"} 是助動詞，後面的動詞用原形 <b>${b}</b>。`) : she ? `每天都這樣，用現在式。主詞是 She（一個人），動詞加 s：<b>${s}</b>。` : `每天都這樣，用現在式。主詞是 ${S}，動詞用原形 <b>${b}</b>，不用加 s。`; }
    else if (t === 1) { L = q ? [[cap(be), 'h'], [Y, 's'], [g, 'v'], [o], [T + '?', 'k']] : [[S, 's'], [be + (m ? ' not' : ''), 'h'], [g, 'v'], [o], [T + '.', 'k']]; pat = 'be ＋ V-ing';
      why = q ? `正在做的事問別人：把 be 動詞 <b>${cap(be)}</b> 搬到最前面，<b>${g}</b> 不變。` : m ? `not 放在 be 動詞後面，<b>${g}</b> 還是要 V-ing。` : `now 是「這一刻正在做」：be 動詞（<b>${be}</b>）＋ V-ing（<b>${g}</b>），兩個都要有。`; }
    else if (t === 2) { L = q ? [['Did', 'h'], [Y, 's'], [b, 'v'], [o], [T + '?', 'k']] : m ? [[S, 's'], ["didn't", 'h'], [b, 'v'], [o], [T + '.', 'k']] : [[S, 's'], [p, 'v'], [o], [T + '.', 'k']]; pat = q ? 'Did ＋ 主詞 ＋ 原形' : m ? "didn't ＋ 原形" : '過去式';
      why = m ? `「過去」已經由 ${q ? 'Did' : "didn't"} 表示了，後面的動詞變回原形 <b>${b}</b>，不是 ${p}。` : `yesterday 是過去的事，${b} 要變成過去式 <b>${p}</b>。每一個主詞都一樣，不用加 s。`; }
    else if (t === 3) { L = q ? [['Will', 'h'], [Y, 's'], [b, 'v'], [o], [T + '?', 'k']] : [[S, 's'], [m ? "won't" : 'will', 'h'], [b, 'v'], [o], [T + '.', 'k']]; pat = 'will ＋ 原形'; why = q ? `問還沒發生的事：<b>Will</b> 放最前面，動詞用原形 <b>${b}</b>。` : m ? `won't 就是 will not，後面一樣用原形 <b>${b}</b>。` : `tomorrow 還沒到，用 <b>will</b> ＋ 原形 <b>${b}</b>。就算主詞是 She，也不加 s。`; }
    else { L = q ? [[cap(hv), 'h'], [Y, 's'], [pp, 'v'], [o], ['yet?', 'k']] : m ? [[S, 's'], [hv + "n't", 'h'], [pp, 'v'], [o], ['yet.', 'k']] : [[S, 's'], [hv, 'h'], ['already', 'k'], [pp, 'v'], [o + '.']]; pat = 'have／has ＋ p.p.';
      why = q ? `「做了沒？」<b>${cap(hv)}</b> 搬到最前面，後面用過去分詞 <b>${pp}</b>，句尾放 yet。` : m ? `「還沒」：<b>${hv}n't</b> ＋ 過去分詞 <b>${pp}</b>，句尾放 yet。` : `already 是「到現在為止，已經做完了」：<b>${hv}</b> ＋ 過去分詞 <b>${pp}</b>。${she ? '主詞是 She，所以用 has。' : ''}`; }
    const Z = t === 1 && V[vi][8] || V[vi][7], C = q && w === 0 ? '你' : WHO[w][1], zh = [[`${C}每天${Z}。`, `${C}不是每天${Z}。`, `${C}每天${Z}嗎？`], [`${C}現在正在${Z}。`, `${C}現在沒有在${Z}。`, `${C}現在正在${Z}嗎？`], [`${C}昨天${Z}了。`, `${C}昨天沒有${Z}。`, `${C}昨天有${Z}嗎？`], [`${C}明天會${Z}。`, `${C}明天不會${Z}。`, `${C}明天會${Z}嗎？`], [`${C}已經${Z}了。`, `${C}還沒${Z}。`, `${C}${Z}了嗎？`]][t][m];
    return {L, why, pat, zh, txt: L.map(x => x[0]).join(' ')};
  }
  const sent = L => L.map(([x, c]) => `<span class="${c ? 'g-' + c : ''}">${E(x)}</span>`).join(' ');
  const hero = (w, z) => { try { if (w === 0 && heroOn()) return heroPic(heroMe(), {size: z, mini: 1}); return (w === 2 ? [1, 2] : [0]).map(i => AV.hero(LOOK[i], {size: z, mini: 1, rank: 1})).join(''); } catch (e) { return ''; } };
  // 時間線：以前、現在、以後。東西放在它發生的地方
  function line(t, m, e, w){
    const at = {0: [8, 21, 34, 66, 79, 92], 1: [50], 2: [17], 3: [83], 4: [17]}[t], c = m === 1 ? ' no' : m === 2 ? ' qs' : '';
    return `<div class="gmln t${t}"><span class="z z0">以前</span><span class="z z1">現在</span><span class="z z2">以後</span><i class="rd"></i>${t === 4 ? '<svg class="ar" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M17 26 C24 4 38 4 45 22" pathLength="1"/></svg><em class="ok">✓ 到現在為止</em>' : ''}${t === 0 ? '<em class="rp">🔁 一直重複</em>' : ''}<span class="me">${hero(w, 104)}</span>${at.map((x, i) => `<b class="it${c}" style="left:${x}%;--d:${i * .07}s">${e}</b>`).join('')}</div>`;
  }
  // 規則的圖
  const bl = (a, b, ta, tb) => `<div class="gmbk"><span class="h">${a}<small>${ta}</small></span><span class="v">${b}<small>${tb}</small></span></div>`;
  const LS = {
    s: [() => line(0, 0, '🎹', 1), 'She play the piano.', 'She plays the piano.', '主詞是一個人，動詞的 s 不能忘。'],
    ing: [() => line(1, 0, '💤', 1), 'He sleeping now.', 'He is sleeping now.', '少了 be 動詞。be ＋ V-ing，兩個都要有。'],
    past: [() => line(2, 0, '🏖️', 0), 'I go to the beach yesterday.', 'I went to the beach yesterday.', '看到 yesterday，動詞就要變成過去式。'],
    will: [() => line(3, 0, '📞', 1), 'She will calls you.', 'She will call you.', 'will 後面一律用原形，不加 s。'],
    perf: [() => line(4, 0, '🍱', 0), 'I have eat lunch.', 'I have eaten lunch.', 'have 後面要用過去分詞。'],
    pas: [() => `<div class="gmpas"><span><i>👩‍🍳</i><small>Mom</small></span><em>made →</em><span class="on"><i>🎂</i><small>the cake</small></span></div><div class="gmpas r"><span class="on"><i>🎂</i><small>The cake</small></span><em>was made by →</em><span><i>👩‍🍳</i><small>Mom</small></span></div>`, 'The cake made by Mom.', 'The cake was made by Mom.', '蛋糕不會自己做東西，它是「被」做的，要有 be 動詞。'],
    aux: [() => bl("doesn't", 'like', '時態、s 都交給我', '放心用原形'), "He doesn't likes fish.", "He doesn't like fish.", 's 已經在 doesn\'t 身上了，不用再加一次。'],
    to: [() => bl('to', 'go', '看到我', '後面就是原形'), 'I want to went home.', 'I want to go home.', 'to 後面用原形，就算是以前的事也一樣。'],
    ger: [() => bl('for', 'helping', '介系詞、enjoy、finish', '動詞變成 V-ing'), 'Thank you for help me.', 'Thank you for helping me.', 'for 是介系詞，後面的動詞要加 ing。'],
    imp: [() => `<div class="gmsay"><i>🧑‍🏫</i><b lang="en">Sit down!</b><b lang="en">Don't run!</b></div>`, "Don't running!", "Don't run!", '叫別人做、叫別人不要做，都用原形。'],
    base: [() => bl('made me', 'clean', 'let、make、help ＋ 人', '後面用原形'), 'Mom made me cleaned my room.', 'Mom made me clean my room.', '時態已經在 made 身上了，clean 不用再變。'],
    cmp: [() => `<div class="gmcmp" lang="en"><span><i style="font-size:2rem">🌲</i><em>tall</em></span><span><i style="font-size:3rem">🌲</i><em>tall<u>er</u></em></span><span><i style="font-size:4rem">🌲</i><em>the tall<u>est</u></em></span></div>`, 'He is more taller than me.', 'He is taller than me.', '加了 er 就不用再加 more，選一個就好。'],
    pl: [() => `<div class="gmcmp" lang="en"><span><i style="font-size:2.4rem">🍎</i><em>an apple</em></span><span><i style="font-size:2.4rem">🍎🍎</i><em>two apple<u>s</u></em></span><span><i style="font-size:2.4rem">💧</i><em>some water</em></span></div>`, 'I have two apple.', 'I have two apples.', '兩個以上就要加 s。水、錢、音樂這種數不出來的不用加。'],
    prep: [() => `<div class="gmcmp" lang="en"><span><i style="font-size:2rem">⏰</i><b>at</b> 7:00<small>一個點</small></span><span><i style="font-size:2.7rem">📅</i><b>on</b> Monday<small>一整天</small></span><span><i style="font-size:3.4rem">🌸</i><b>in</b> May<small>一大段</small></span></div>`, 'I get up in seven.', 'I get up at seven.', '幾點幾分是一個點，用 at。']};
  const ORD = ['s', 'ing', 'past', 'will', 'perf', 'aux', 'pas', 'to', 'ger', 'imp', 'base', 'cmp', 'pl', 'prep'], ICN = {s: '🎹', ing: '💤', past: '⏪', will: '⏩', perf: '✅', aux: '🧩', pas: '🎂', to: '➡️', ger: '🎣', imp: '📣', base: '🧱', cmp: '🌲', pl: '🍎', prep: '⏰'};
  const pool = k => DATA.bank.map((x, i) => i).filter(i => { const x = DATA.bank[i]; return x.cn == null && (x.k === 'jt' ? x.u <= JT_EXAM[1] : x.k !== 'tb' && x.d <= todayIdx()) && ruleOf(x) === k; });
  const rate = k => { const s = (gmGet()[k] || ''), n = s.length; return n < 3 ? null : Math.round([...s].filter(x => x === '1').length / n * 100); };
  const head = (a, b) => { ttl.textContent = a; sub.textContent = b; };
  function main(){
    view = 'main'; Q = null; head('文法小教室', '動詞為什麼要變？自己換一次就懂了');
    const r = build(st.v, st.w, st.t, st.m), seg = (L, cur, k) => L.map((x, i) => `<button type="button" data-${k}="${i}" aria-pressed="${i === cur}">${x}</button>`).join('');
    box.innerHTML = `<div class="gmma"><h3 class="gmh">🎛️ 變身機</h3><div class="gmtop"><div class="gmpw">${line(st.t, st.m, V[st.v][6], st.w)}<span class="gmpt">${r.pat}</span></div><div class="gmst" lang="en">${sent(r.L)}${TTS.ok ? `<button type="button" data-say="${E(r.txt)}" aria-label="唸出來">🔊</button>` : ''}</div><div class="gmzh">${r.zh}</div></div>
      <div class="gmct"><div class="gmsg" role="group" aria-label="什麼時候"><small>什麼時候</small><div class="five">${seg(TM.map(x => `<b lang="en">${x[0]}</b><i>${x[1]}</i>`), st.t, 't')}</div></div><div class="gm2"><div class="gmsg" role="group" aria-label="誰"><small>誰</small><div>${seg(WHO.map(x => `<b lang="en">${x[0]}</b>`), st.w, 'w')}</div></div><div class="gmsg" role="group" aria-label="句型"><small>句型</small><div>${seg(MD.map(x => x[0]), st.m, 'm')}</div></div></div>
      <div class="gmwhy" role="status"><span>💡 ${r.why}</span></div><div class="gmbt"><button type="button" class="ghostbtn" id="gmDice">🎲 換一個動詞</button><button type="button" class="primary" id="gmQz">考我 5 題</button></div></div></div>
      <h3 class="gmh">📖 一條一條看 <small>點一課，看完練 10 題</small></h3><div class="gmgd">${ORD.map(k => { const p = rate(k); return `<button type="button" data-k="${k}" class="${p == null ? '' : p >= 80 ? 'ok' : p < 60 ? 'lo' : 'md'}"><i aria-hidden="true">${ICN[k]}</i><b>${WK[k][0]}</b><small>${p == null ? '還沒練過' : p >= 80 ? `✓ 最近答對 ${p}%` : `最近答對 ${p}%，再練一下`}</small></button>`; }).join('')}</div>`;
    const set = (k, n) => box.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { if (st[k] === +b.dataset[k]) return; st[k] = +b.dataset[k]; const y = box.scrollTop; main(); box.scrollTop = y; const f = box.querySelector(`[data-${k}="${st[k]}"]`); if (f) f.focus({preventScroll: true}); });
    ['t', 'w', 'm'].forEach(set); box.querySelector('#gmDice').onclick = () => { let n; do n = Math.floor(Math.random() * V.length); while (n === st.v); st.v = n; const y = box.scrollTop; main(); box.scrollTop = y; };
    box.querySelector('#gmQz').onclick = quiz; box.querySelectorAll('.gmgd [data-k]').forEach(b => b.onclick = () => lesson(b.dataset.k));
  }
  function lesson(k){
    view = k; const R = WK[k], [pic, no, yes, tip] = LS[k], P = pool(k), all = P.map(i => DATA.bank[i]).filter(q => q.z && (q.a + (q.b || '')).length > 12 && !/[（(]/.test(q.a + q.b)).sort((a, b) => (a.a + a.b).length - (b.a + b.b).length).slice(0, 60), ex = [], sv = new Set();
    for (const q of shuffle(all)) { if (ex.length === 3) break; if (sv.has(q.w)) continue; sv.add(q.w); ex.push(q); }
    head(R[0], '看圖、看例句，再練 10 題');
    if (!P.length && !st.jt && (st.jt = 1)) loadJt().then(() => { if (view === k && !$('gmModal').classList.contains('hidden')) lesson(k); }).catch(() => {});   // 比較級、複數的題目在寂天那一份，還沒下載
    box.innerHTML = `<button type="button" class="linkbtn gmbk0" id="gmB">← 回文法小教室</button><div class="gmls"><div class="gmpic">${pic()}</div><div class="gmr"><div class="gmrl">${R[1]}</div>${R[2].length ? `<div class="wkcl"><small>看到這些字就要想到</small>${R[2].map(x => `<span lang="en">${E(x)}</span>`).join('')}</div>` : ''}
      <div class="gmno"><small>最常寫錯的樣子</small><p class="n" lang="en">✕ ${E(no)}</p><p class="y" lang="en">✓ ${E(yes)}</p><em>${tip}</em></div></div></div>${ex.length ? `<h3 class="gmh">例句</h3><div class="gmex">${ex.map(q => `<div><p lang="en">${lnMark(lnFill(q), lnClue(q))}</p><small>${E(q.z)}</small>${TTS.ok ? `<button type="button" data-say="${E(saySent(q))}" aria-label="唸出來">🔊</button>` : ''}</div>`).join('')}</div>` : ''}
      <div class="gmbt">${['s', 'ing', 'past', 'will', 'perf', 'aux'].includes(k) ? '<button type="button" class="ghostbtn" id="gmTry">🎛️ 去變身機試試看</button>' : ''}${P.length >= 5 ? `<button type="button" class="primary" id="gmGo">練 ${Math.min(10, P.length)} 題</button>` : ''}</div>`;
    box.scrollTop = 0; box.querySelector('#gmB').onclick = () => { main(); box.scrollTop = 0; };
    const t = box.querySelector('#gmTry'); if (t) t.onclick = () => { Object.assign(st, {s: {t: 0, w: 1, m: 0}, ing: {t: 1, w: 1, m: 0}, past: {t: 2, m: 0}, will: {t: 3, m: 0}, perf: {t: 4, m: 0}, aux: {t: 0, w: 1, m: 1}}[k]); main(); box.scrollTop = 0; };
    const g = box.querySelector('#gmGo'); if (g) { if (session && !$('quiz').classList.contains('hidden')) g.remove(); else g.onclick = () => { close(); wkStart(k, P); }; }   // 正在作答的時候只能看，不能開新的一份
  }
  // read 的過去式和原形長得一樣，考「每天」「昨天」的時候跳過
  // 考我：同一個動詞的五種樣子，選錯了告訴你「這個是什麼時候用的」
  function quiz(){
    view = 'quiz'; const n = 5, used = new Set(); Q = {i: 0, ok: 0, L: []};
    while (Q.L.length < n) { const v = Math.floor(Math.random() * V.length), t = Q.L.length < 5 ? [0, 1, 2, 3, 4][Q.L.length] : 0, w = Math.floor(Math.random() * 3), m = t === 0 || t === 2 ? Math.floor(Math.random() * 2) : 0; if (used.has(v) || (V[v][2] === V[v][0] && (t === 0 || t === 2))) continue; used.add(v); Q.L.push({v, t, w, m}); }
    Q.L = shuffle(Q.L); ask();
  }
  function ask(){
    const c = Q.L[Q.i], X = V[c.v], she = c.w === 1, r = build(c.v, c.w, c.t, c.m), be = ['am', 'is', 'are'][c.w], hv = she ? 'has' : 'have', D = she ? "doesn't" : "don't";
    const F = c.m ? [[`${D} ${X[0]}`, 0, 1], [`${D} ${X[1]}`, -1], [`didn't ${X[0]}`, 2, 1], [`didn't ${X[2]}`, X[2] === X[0] ? -9 : -2]] : [[she ? X[1] : X[0], 0], [`${be} ${X[4]}`, 1], [X[2], X[2] === X[0] ? -9 : 2], [`will ${X[0]}`, 3], [c.t === 4 ? `${hv} already ${X[3]}` : `${hv} ${X[3]}`, 4], [she ? X[0] : X[1], -3]];
    const right = F.find(f => f[1] === c.t), rest = shuffle(F.filter(f => f !== right && f[1] !== -9 && f[0] !== right[0])).slice(0, 3), O = shuffle([right, ...rest]), T = TM[c.t][0], tail = c.t === 4 ? '.' : ` <span class="g-k">${T}.</span>`;
    head('考我 5 題', `第 ${Q.i + 1} 題，共 5 題・不算分數`);
    box.innerHTML = `<button type="button" class="linkbtn gmbk0" id="gmB">← 回變身機</button>${line(c.t, c.m, X[6], c.w)}<div class="gmzh big">${r.zh}</div><div class="gmst" lang="en">${E(WHO[c.w][0])} <span class="blank">&nbsp;</span> ${E(X[5])}${tail}</div><div class="gmo">${O.map((o, i) => `<button type="button" data-i="${i}" lang="en"><span class="key">${'ABCD'[i]}</span>${E(o[0])}</button>`).join('')}</div><div id="gmM" role="status"></div>`;
    box.scrollTop = 0; box.querySelector('#gmB').onclick = main;
    box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const o = O[+b.dataset.i], ok = o === right; if (ok) { Q.ok++; burst(b); SND.ok(Q.ok); } else SND.bad();
      box.querySelectorAll('[data-i]').forEach(x => { x.disabled = true; if (O[+x.dataset.i] === right) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); }); box.querySelector('.blank').textContent = right[0];
      const use = o[1] >= 0 ? `<b lang="en">${E(o[0])}</b> 是「${TM[o[1]][1]}」用的：<span lang="en">${E(build(c.v, c.w, o[1], c.m).txt)}</span>` : o[1] === -1 ? `s 已經在 ${D} 上面了，後面要用原形。` : o[1] === -2 ? `didn't 已經是過去了，後面要用原形。` : she ? '主詞是 She，動詞要加 s。' : `主詞是 ${WHO[c.w][0]}，動詞不用加 s。`;
      const M = box.querySelector('#gmM'); M.innerHTML = `<div class="gmwhy ${ok ? 'y' : 'n'}"><b>${ok ? '答對了！' : '差一點'}</b><span>${ok ? '' : use + '<br>'}${r.why}</span></div><button type="button" class="primary" id="gmN">${Q.i === 4 ? '看結果' : '下一題'}</button>`; const g = M.querySelector('#gmN'); g.focus({preventScroll: true}); M.scrollIntoView({block: 'nearest'});
      g.onclick = () => { if (++Q.i < 5) ask(); else { head('考我 5 題', '做完了'); box.innerHTML = `<div class="gmend"><div class="n">${Q.ok}<small>／5</small></div><p>${Q.ok === 5 ? '五種時間都分得出來了！' : Q.ok >= 3 ? '差一點點就全對了，再玩一次會更穩。' : '先回變身機多換幾次，看看動詞怎麼變。'}</p><div class="gmbt"><button type="button" class="ghostbtn" id="gmA">回變身機</button><button type="button" class="primary" id="gmR">再考 5 題</button></div></div>`; if (Q.ok === 5) confetti(); box.querySelector('#gmA').onclick = main; box.querySelector('#gmR').onclick = quiz; } };
    });
  }
  document.addEventListener('keydown', e => {   // 有鍵盤的人：A–D 或 1–4
    if (view !== 'quiz' || !box || $('gmModal').classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const i = 'ABCD'.indexOf(e.key.toUpperCase()), b = box.querySelectorAll('[data-i]')[i >= 0 ? i : '1234'.indexOf(e.key)]; if (e.key.length === 1 && b && !b.disabled) { e.preventDefault(); b.click(); }
  });
  const close = () => { $('gmModal').classList.add('hidden'); drawGm(); };
  function open(k){ box = $('gmBody'); ttl = $('gmTitle'); sub = $('gmSub'); $('gmModal').classList.remove('hidden'); if (k && LS[k]) lesson(k); else { if (!st.n++) st.v = Math.floor(Math.random() * V.length); main(); } box.scrollTop = 0; }
  return {open, build, V, LS, ORD, ICN, line, st, get view(){ return view; }};
})();
