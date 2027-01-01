// 模擬每隻 BOSS 的勝率。改 apps-script/Code.gs 裡 BOSSES 的數字之前先跑這支：
//   node tools/boss_sim.js            全部
//   node tools/boss_sim.js golem hp=6 life=4   只看石像，並試改數字（不會寫回檔案）
//   node tools/boss_sim.js mods              每一隻加上每個挑戰條件之後的勝率（空手不影響數字，不列）
// 規則和設定直接從 Code.gs 讀，不用另外抄一份。
// 四種學生的答對率來自 2026/12 的作答明細（作答 200 題以上的 38 人，第一次遇到和做過的題混合）：
//   A＝後 1/4、B＝中間、C＝前 1/4、D＝最強的幾個。ts／te 是句子題／單字題的每題秒數中位數。
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
const {BOSSES, bossNew, bossStep, bossStar, bossMods, bossMod, bossPrep, MODS} = vm.runInContext("({BOSSES, bossNew, bossStep, bossStar, bossMods, bossMod, bossPrep, MODS})", ctx);
const P = {
  A: {e: .74, c: .82, s: .76, word: .80, prep: .68, verb: .76, g: .65, z: .66, m1: .60, m2: .78, te: 4.6, ts: 8},
  B: {e: .84, c: .90, s: .86, word: .87, prep: .78, verb: .84, g: .72, z: .78, m1: .70, m2: .86, te: 3.8, ts: 7},
  C: {e: .90, c: .94, s: .91, word: .92, prep: .85, verb: .90, g: .80, z: .86, m1: .78, m2: .90, te: 3.2, ts: 6},
  D: {e: .96, c: .98, s: .965, word: .965, prep: .92, verb: .95, g: .88, z: .93, m1: .88, m2: .95, te: 2.6, ts: 4.8}
};
// 高難度的六隻專挑沒做過的題，用「第一次遇到」的答對率（同一批資料，12/22 量的）。D 是最強的 4 個人
const F = {
  A: {word: .65, prep: .58, verb: .60, sense: .64, phrase: .70, cap: .40, e: .64, c: .79, s: .61, g: .45}, B: {word: .83, prep: .69, verb: .80, sense: .79, phrase: .83, cap: .59, e: .75, c: .77, s: .60, g: .62},
  C: {word: .93, prep: .84, verb: .93, sense: .90, phrase: .90, cap: .78, e: .88, c: .91, s: .89, g: .80}, D: {word: .97, prep: .92, verb: .94, sense: .94, phrase: .92, cap: .94, e: .91, c: .94, s: .93, g: .92}
};
const gauss = () => { let u = 0; for (let i = 0; i < 12; i++) u += Math.random(); return u - 6; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const secOf = (p, t) => { const m = t === 'e' || t === 'c' ? p.te : p.ts; return .4 + (m - .4) * Math.exp(gauss() * .42); };
const again = x => x + (1 - x) * .45;   // 剛看過詳解，再來一次會比較準
function fight(B, p, f) {
  const S = bossNew(B), mix = B.src === 'cloze' ? ['z'] : (B.k || []).flatMap(k => k === 'word' ? Array(9).fill(k) : [k, k]).concat(B.j || []);
  let secs = 0, id = 0, fresh = 0, head = 0; const back = [], ghosts = B.rule === 'mine' ? Array.from({length: B.hp / 2}, (_, i) => 'w' + i) : null, seen = {};
  while (!S.over && S.n < 400) {
    const R = B.ph ? B.ph[S.k] : B, Q = B.ph ? S.sub : S;
    let t = pick(R.j && B.ph ? R.j : mix.length ? mix : ['word']), sec = R.sec || 0, pr = null; const h = {q: ++id, w: '', x: 0};
    if (R.rule === 'bounce') { if (back.length && (back[0].at <= S.n || fresh >= B.hp)) { const b = back.shift(); h.q = b.q; t = b.t; pr = again(p[t]); } else fresh++; }
    if (R.rule === 'mine') { h.w = ghosts.shift(); pr = S.m[h.w] ? p.m2 : seen[h.w] ? again(p.m1) : p.m1; seen[h.w] = 1; t = 'word'; }
    if (R.rule === 'heads') { while (S.heads[head] <= 0) head++; h.x = head; t = 'ecs'[head]; sec = R.secs[S.heads.filter(x => x > 0).length - 1]; }
    if (R.rule === 'ear') pr = p.e - .06;   // 用聽的比用看的難一點
    if (R.rule === 'mist') sec = 0;         // 想好才開，開了之後 5 秒夠用
    if (B.dk) {   // 挑哪一個打：雙子交替打；兩個都快倒了就先補平；八道門從最拿手的開始
      if (R.rule === 'twin') { const [a, b] = S.heads; h.x = !a ? 1 : !b ? 0 : S.part ? (a ? 0 : 1) : S.m.last == null ? 0 : 1 - S.m.last; if (a > 0 && b > 0 && S.heads[h.x] <= 2 && S.heads[1 - h.x] > 3) h.x = 1 - h.x; }
      if (R.rule === 'gates') { const L = B.dk.map((d, i) => [i, f[d[0]] + (S.m[i] ? 1 : 0)]).filter(x => S.heads[x[0]] > 0).sort((a, b) => b[1] - a[1]); h.x = L[0][0]; }
      t = pick(B.dk[B.dk.length > 1 ? h.x : 0]);
    }
    if (B.fresh) pr = f[t];
    if (R.rule === 'haste') sec = Math.max(R.min, R.sec - R.step * S.run);
    let s = secOf(p, t), ok = Math.random() < (pr == null ? p[t] : pr);
    // 讀心狐狸：會的多半敢選「很確定」，不會的多半選「猜的」，但是都有看走眼的時候；多想一下
    if (R.dark) sec = 0;                    // 蒙眼：想好才開
    if (R.rule === 'bet') { const u = Math.random(); h.x = ok ? (u < .5 ? 3 : u < .85 ? 2 : 1) : (u < .5 ? 1 : u < .8 ? 2 : 3); s += 1.5; sec = 0; }
    if (R.rule === 'guard') h.x = !S.part && S.n % R.every >= 1 ? 1 : 0;   // 熔岩犀牛：先打一下，還沒有盾就補盾
    if (sec && s > sec) { s = sec; ok = false; }
    if (R.rule === 'spell') { ok = Math.random() < p.c - .06; h.x = Math.random() < .3 ? 1 : 0; s += 5; }   // 織字蛛后：會這個字的，也有三成會點錯一次
    if (R.rule === 'dictate') { ok = Math.random() < f.c - .10; const peek = Math.random() < .12, bad = Math.random() < .28; h.x = (peek ? 1 : 0) + (bad ? 2 : 0); s += 6; if (s > sec) { s = sec; ok = false; } }   // 聽寫：會這個字也不一定聽得出來、拼得對
    // 故事裡的六隻
    if (R.rule === 'snip') { h.x = 0; const pc = p[t]; for (let c = 0; c < 3; c++) { if (Math.random() < (1 - pc) * [.25, .4, .6][c]) { ok = false; break; } h.x++; ok = true; if (c < 2 && Math.random() < (1 - pc) * 1.1) break; } if (!h.x) ok = false; s += 2.5; sec = 0; }   // 剪越多個越容易剪到對的；不太會的人會先收手
    if (R.rule === 'flash') { h.x = Math.random() < .3 ? 1 : 0; ok = Math.random() < p.s - (h.x ? 0 : .06); s += 5; sec = 0; }
    if (R.rule === 'order') { ok = Math.random() < p.s + .04; h.x = Math.random() < (1 - p.s) * 2.2 + .1 ? 1 : 0; s += 12; sec = 0; }
    if (R.rule === 'mirror') { const real = Math.random() < .45; ok = Math.random() < p[t] + (real ? .03 : 0); h.x = ok && !real ? 1 : 0; s += 2; sec = 0; }
    if (R.rule === 'smear') { ok = Math.random() < p[t] - Q.part * .035; }
    if (R.rule === 'trial' && !ok && S.part < R.pass && Math.random() < .6) h.x = 1;   // 不會的題，六成的時候自己知道不會
    if (R.rule === 'bomb' && ok) { const aim = R.sec - (.6 + Math.random() * 2.6); if (Math.random() < .7 && s < aim) s = aim + gauss() * .35; if (s > R.sec) { s = R.sec; ok = false; } }   // 炸彈河豚：七成的時候敢等到最後
    if (R.rule === 'clock' && s >= Q.t) { s = Q.t; ok = false; }
    secs += s + (ok ? .9 : 4);
    bossStep(B, S, Object.assign(h, {ok, ms: Math.round(s * 1000)}));
    if (R.rule === 'bounce' && !ok) back.push({q: h.q, t, at: S.n + 3});
    if (R.rule === 'mine' && (!ok || S.m[h.w] < 2)) ghosts.push(h.w);
  }
  return {S, secs};
}
if (process.argv[2] === 'mods') {
  const win = (B, k) => { let w = 0; for (let i = 0; i < 4000; i++) { const r = fight(B, P[k], F[k]); w += B.rule === 'greed' ? r.S.lv >= 3 : r.S.over === 'win'; } return String(Math.round(w / 40)).padStart(3); };
  for (const B of BOSSES) { const L = [[]].concat(bossMods(B).filter(k => k !== 'bare').map(k => [k])); console.log((B.name + '　　　').slice(0, 6) + L.map(M => `｜${M.length ? MODS.find(m => m[0] === M[0])[1] : '原本'} ${['B', 'C', 'D'].map(k => win(bossMod(B, M), k)).join('／')}`).join('')); }
  process.exit();
}
const N = 20000, args = process.argv.slice(2), only = args.filter(a => !a.includes('=')), set = args.filter(a => a.includes('=')).map(a => a.split('='));
if (process.argv.includes('prep')) {   // node tools/boss_sim.js prep：備戰（打輸之後把錯的弄懂）讓勝率差多少
  for (const B0 of BOSSES) { const L = ['']; for (const k in P) { const w = B => { let n = 0; for (let i = 0; i < 1500; i++) n += fight(JSON.parse(JSON.stringify(B)), P[k], F[k]).S.over === 'win'; return Math.round(n / 15); }; L.push(`${k} ${String(w(B0)).padStart(3)}→${String(w(bossPrep(B0))).padStart(3)}`); } console.log((B0.name + '　　　').slice(0, 6) + L.join('｜')); } process.exit();
}
for (const B0 of BOSSES) {
  if (only.length && !only.includes(B0.id)) continue;
  const B = JSON.parse(JSON.stringify(B0)); set.forEach(([k, v]) => { B[k] = JSON.parse(v); });
  let out = (B.name + '　　　').slice(0, 6);
  for (const k in P) {
    let w = 0, sec = 0, n = 0, s3 = 0, half = 0;
    for (let i = 0; i < N; i++) { const r = fight(B, P[k], F[k]), win = r.S.over === 'win'; w += win; sec += r.secs; n += r.S.n; s3 += win && bossStar(r.S) === 3; }
    out += `｜${k} 勝 ${String(Math.round(w / N * 100)).padStart(3)}%・三星 ${String(Math.round(s3 / N * 100)).padStart(2)}%・${Math.round(n / N)} 題 ${(sec / N / 60).toFixed(1)} 分`;
  }
  console.log(out + (B.rule === 'greed' ? '（勝＝一路開到第 5 級）' : ''));
}
