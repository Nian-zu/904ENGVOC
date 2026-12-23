// 模擬三人團：每個位置一次出戰打幾滴、三個人要打幾次才倒。改 apps-script/Code.gs 的 TEAM_RULE／RAIDS 之前先跑這支：
//   node tools/team_sim.js                 全部
//   node tools/team_sim.js kraken hp=120   只看一隻，並試改數字（不會寫回檔案）
// 規則和設定直接從 Code.gs 讀。A–D 四種學生的答對率和秒數跟 tools/boss_sim.js 一樣（2026/12 的作答明細）。
// 這裡只算「打得夠不夠」。真正的關鍵是三個人有沒有都來：用 2026/11–12 的上線時間算，隨便三個活躍學生
// 兩個上課日內都有上線的 84%、三個 91%、四個 95%，所以期限訂三個上課日。
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../apps-script/Code.gs'), 'utf8'), ctx);
const {RAIDS, TEAM_RULE, TEAM_JOBS, teamB_, bossNew, bossStep, raidState} = vm.runInContext('({RAIDS, TEAM_RULE, TEAM_JOBS, teamB_, bossNew, bossStep, raidState})', ctx);
const P = {A: {e: .74, c: .82, s: .76, x: .62, te: 4.6, ts: 8}, B: {e: .84, c: .90, s: .86, x: .74, te: 3.8, ts: 7}, C: {e: .90, c: .94, s: .91, x: .82, te: 3.2, ts: 6}, D: {e: .96, c: .98, s: .965, x: .92, te: 2.6, ts: 4.8}};   // x：隊友答錯過的題
const gauss = () => { let u = 0; for (let i = 0; i < 12; i++) u += Math.random(); return u - 6; };
function round(job, lv, weak) {   // 一次出戰
  const B = teamB_(job), S = bossNew(B), p = P[lv]; let secs = 0;
  for (let i = 0; !S.over; i++) {
    const x = i % 3 === 2 && weak-- > 0 ? 1 : 0, m = B.j === 's' ? p.ts : p.te; let t = .4 + (m - .4) * Math.exp(gauss() * .42), ok = Math.random() < (x ? p.x : p[B.j]);
    if (t > B.sec) { t = B.sec; ok = false; }
    secs += t + (ok ? 1.1 : 5); bossStep(B, S, {ok, ms: t * 1000, q: i, w: '', x});
  }
  return {d: B.hp - S.hp, miss: S.wrong, secs, out: S.life <= 0};
}
const N = 4000, args = process.argv.slice(2), only = args.filter(a => !a.includes('=')), set = args.filter(a => a.includes('=')).map(a => a.split('='));
for (const j of TEAM_JOBS) console.log(TEAM_RULE.jobs[j].name + '　一次平均｜' + Object.keys(P).map(l => { let d = 0, s = 0, o = 0; for (let i = 0; i < N; i++) { const r = round(j, l, 2); d += r.d; s += r.secs; o += r.out; } return `${l} ${(d / N).toFixed(1)} 滴 ${(s / N / 60).toFixed(1)} 分 心用完 ${Math.round(o / N * 100)}%`; }).join('｜'));
const day = n => ['2026-12-21', '2026-12-22', '2026-12-23'][n];
function raid(B, lv, per) {   // per：每個人每天出戰幾次，三個人輪流
  const log = []; let weak = 0;
  for (let d = 0; d < 3; d++) for (let k = 0; k < per; k++) for (const [i, j] of TEAM_JOBS.entries()) {
    const w = Math.min(TEAM_RULE.weakMax, weak), r = round(j, lv, w); weak = Math.max(0, weak - w) + r.miss;
    log.push({s: i, j, d: r.d, day: day(d)});
    if (raidState(B, log, day(d)).over) return {n: log.length, d: d + 1};
  }
  return null;
}
for (const B0 of RAIDS) {
  if (only.length && !only.includes(B0.id)) continue;
  const B = Object.assign({}, B0); set.forEach(([k, v]) => { B[k] = JSON.parse(v); });
  for (const per of [1, 2, 3]) console.log(`${B.name}（${B.hp} 滴）每人每天 ${per} 次｜` + ['A', 'B', 'C'].map(l => { let w = 0, n = 0, one = 0; for (let i = 0; i < 1500; i++) { const r = raid(B, l, per); if (r) { w++; n += r.n; one += r.d === 1; } } return `${l} 贏 ${Math.round(w / 15)}%・當天 ${Math.round(one / 15)}%・${(n / Math.max(1, w)).toFixed(1)} 次`; }).join('｜'));
}
