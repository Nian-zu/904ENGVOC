// 班級聖獸會不會餓死：改 Code.gs 的 BEAST_EAT、BEASTS[班].n、BEAST_DEF 之前先跑一次。
//   node tools/beast_sim.js            看三個班在不同參與程度下，90 個上課日會餓死幾次
//   node tools/beast_sim.js 904=20     假設 904 平常只剩 20 個人來
// 數字直接從 Code.gs 讀。平常有多少人上線是 2026/12 量的平均（904 平均 23 人、915 兩個人、916 一個人），一天一天用骰子決定，
// 不是真的哪個學生哪天有來。真的會不會餓死，看試算表的「聖獸日記」。
const fs = require('fs'), path = require('path'), vm = require('vm'), gs = fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'Code.gs'), 'utf8');
const get = k => vm.runInNewContext('(' + gs.match(new RegExp('const ' + k + ' = ([^;]+);'))[1] + ')');
const BEASTS = get('BEASTS'), EAT = get('BEAST_EAT'), STEP = get('BEAST_STEP'), DEF = get('BEAST_DEF'), HEART = +gs.match(/BEAST_HEART = (\d)/)[1], CLS = Object.keys(BEASTS), COME = {'904': 23, '915': 2, '916': 1};
process.argv.slice(2).forEach(a => { const [c, n] = a.split('='); if (COME[c] != null) COME[c] = +n; });
const HIT = 22, ROUNDS = 1.5, COIN = 60, DAYS = 90, M = 1500;   // 一場大約打 22 點、出擊的人一天平均 1.5 場、餵的人一天平均 60 枚
const eat = (c, st) => st ? Math.max(1, Math.ceil(EAT[st] * BEASTS[c].n)) : 0, def = c => Math.round(DEF[0] + DEF[1] * BEASTS[c].n);
const come = c => { const n = Math.max(BEASTS[c].n, Math.ceil(COME[c])); let k = 0; for (let i = 0; i < n; i++) if (Math.random() < COME[c] / n) k++; return k; }, some = (n, p) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };
function run(pf, pa) {
  const S = {}; CLS.forEach(c => { S[c] = {h: HEART, t: 0, st: 0, acc: 0, die: 0, fed: 0, days: 0, win: 0, got: -9}; });
  for (let d = 0; d < DAYS; d++) {
    const meal = {}, was = {}, f = {}; CLS.forEach(c => { was[c] = S[c].st; });
    CLS.forEach(c => { const s = S[c], n = come(c); f[c] = some(n, pf); s.t += f[c] * COIN; while (s.st < STEP.length - 1 && s.t >= STEP[s.st + 1] * BEASTS[c].n) s.st++; if (was[c]) s.acc += some(n, pa) * ROUNDS * HIT; });
    CLS.forEach(c => { const s = S[c]; if (!was[c] || s.acc < def(c)) return; s.acc = 0; s.win++; meal[c] = 1; const T = CLS.filter(x => x !== c && was[x] && S[x].got < d - 1 && S[x].h > 1); if (T.length) { const x = T[Math.floor(Math.random() * T.length)]; S[x].got = d; S[x].h = Math.max(1, S[x].h - 1); } });   // 剛被打過的隔天休息
    CLS.forEach(c => { const s = S[c]; if (!was[c]) return; s.days++; if (f[c] >= eat(c, was[c]) || meal[c]) { s.fed++; s.h = Math.min(HEART, s.h + 1); } else if (--s.h <= 0) { s.die++; Object.assign(s, {h: HEART, t: 0, st: 0, acc: 0}); } });
  }
  return S;
}
console.log(CLS.map(c => `${c}：平常 ${COME[c]} 人上線，一天要 ${EAT.slice(1).map((_, i) => eat(c, i + 1)).join('／')} 個人餵，攻勢 ${def(c)}`).join('\n') + `\n\n${DAYS} 個上課日，平均餓死幾次（吃飽的日子佔幾成、最後養到第幾階段）`);
for (const [pf, pa] of [[.2, 0], [.3, 0], [.4, 0], [.5, 0], [.3, .3], [.5, .3]]) {
  const O = {}; CLS.forEach(c => { O[c] = {die: 0, fed: 0, days: 0, st: 0}; });
  for (let i = 0; i < M; i++) { const S = run(pf, pa); CLS.forEach(c => { O[c].die += S[c].die; O[c].fed += S[c].fed; O[c].days += S[c].days; O[c].st += S[c].st; }); }
  console.log(`上線的人 ${pf * 100}% 會餵、${pa * 100}% 會出擊｜` + CLS.map(c => `${c} ${(O[c].die / M).toFixed(1)} 次（${Math.round(O[c].fed / Math.max(1, O[c].days) * 100)}%，${(O[c].st / M).toFixed(1)}）`).join('｜'));
}
