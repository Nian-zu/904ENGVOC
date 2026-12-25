// 試煉之塔：四種學生（跟 boss_sim.js 一樣）平均爬到幾層。node tools/tower_sim.js [life=3 cap=5 …]
const fs = require('fs'), vm = require('vm'), path = require('path'), ctx = vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
const {bossNew, bossStep} = vm.runInContext('({bossNew, bossStep})', ctx);
const T = {rule: 'tower', hp: 1, life: 3, cap: 5, per: 4, top: 30, sec: 16, low: 4, fast: .7};
process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); T[k] = +v; });
const gauss = () => { let u = 0; for (let i = 0; i < 12; i++) u += Math.random(); return u - 6; };
for (const [k, p, m] of [['後 1/4', .77, 5.6], ['中間', .87, 4.8], ['前 1/4', .92, 4], ['最強', .965, 3.2]]) {
  const L = [], N = 4000;
  for (let i = 0; i < N; i++) {
    const S = bossNew(T); let add = 0, x = 0;
    while (!S.over) {
      if (!S.part && S.n) { const o = (S.m.big ? [1, 2, 3, 5] : [3, 4, 5, 6, 7]).sort(() => Math.random() - .5).slice(0, 3); x = [1, 2, 5, 3, 7, 4, 6].find(b => o.includes(b) && (b !== 1 || S.life < T.cap)) || o[0]; if (x === 3) add += 1; }   // 會先挑補心、護盾、捷徑
      const sec = Math.max(T.low, T.sec - S.lv * T.fast) + add, s = .4 + (m - .4) * Math.exp(gauss() * .42), ok = Math.random() < p && s < sec;
      bossStep(T, S, {ok, ms: s * 1000, q: 1, w: '', x: S.part ? 0 : x});
    }
    L.push([S.lv, S.n]);
  }
  L.sort((a, b) => a[0] - b[0]); const q = f => L[Math.floor(N * f)][0];
  console.log(`${k}　一半的時候爬到 ${q(.5)} 層、運氣好（前 1/10）${q(.9)} 層，平均 ${Math.round(L.reduce((a, b) => a + b[1], 0) / N)} 題`);
}
