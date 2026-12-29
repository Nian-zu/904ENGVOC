// 試煉之塔：四種學生（跟 boss_sim.js 一樣）平均爬到幾層。node tools/tower_sim.js [life=3 cap=5 …]
const fs = require('fs'), vm = require('vm'), path = require('path'), ctx = vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
const {bossNew, bossStep, TOWER, TOWER_WEEK} = vm.runInContext('({bossNew, bossStep, TOWER, TOWER_WEEK})', ctx);
const gauss = () => { let u = 0; for (let i = 0; i < 12; i++) u += Math.random(); return u - 6; };
for (const wk of [{name: '（沒有規則）', b: {}}].concat(TOWER_WEEK)) {
const T = Object.assign({}, TOWER, wk.b); process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); T[k] = +v; }); console.log('== ' + wk.name);
for (const [k, p0, m] of [['後 1/4', .77, 5.6], ['中間', .87, 4.8], ['前 1/4', .92, 4], ['最強', .965, 3.2]]) {
  const L = [], N = 4000;
  for (let i = 0; i < N; i++) {
    const S = bossNew(T); let add = 0, sw = 0, x = 0; if (T.more) { x = [2, 10, 5, 3, 9, 7].find(b => [2, 3, 5, 7, 9, 10].sort(() => Math.random() - .5).slice(0, 3).includes(b)) || 7; if (x === 3) add++; if (x === 9) sw += 2; }
    while (!S.over) {
      if (!S.part && S.n) { const o = (S.lv >= T.top ? [3, 4, 5, 6, 7, 9, 11] : S.m.big ? [1, 2, 3, 5, 8] : [3, 4, 5, 6, 7, 8, 9, 10, 11]).filter(b => T.more || b < 8).sort(() => Math.random() - .5).slice(0, T.offer); x = [1, 2, 10, 5, 3, 8, 9, 7, 11, 4, 6].find(b => o.includes(b) && ((b !== 1 && b !== 10) || S.life < T.cap)) || o[0]; if (x === 3) add += 1; if (x === 9) sw += 2; }   // 會先挑補心、護盾、捷徑
      const sec = Math.max(T.low, T.sec - S.lv * T.fast) + add, s = .4 + (m - .4) * Math.exp(gauss() * .42), p = p0 - (T.echo && S.lv % 4 === 0 ? .06 : 0); let ok = Math.random() < p && s < sec; if (!ok && sw && Math.random() < .6) { sw--; ok = Math.random() < p; }
      bossStep(T, S, {ok, ms: s * 1000, q: 1, w: '', x: S.part ? 0 : x});
    }
    L.push([S.lv, S.n]);
  }
  L.sort((a, b) => a[0] - b[0]); const q = f => L[Math.floor(N * f)][0];
  console.log(`${k}　一半的時候爬到 ${q(.5)} 層、運氣好（前 1/10）${q(.9)} 層，平均 ${Math.round(L.reduce((a, b) => a + b[1], 0) / N)} 題`);
}
}
