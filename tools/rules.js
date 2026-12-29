// 每一題考的是哪一條文法規則 → docs/rules.json，給老師儀表板「上課可以講的文法」用。
// 分類直接拿 index.html 的 WK 和 ruleOf 來跑，不要在這裡另外寫一份：學生看到的「這次卡在哪裡」和老師看到的要一樣。
// split_bank.py 會呼叫。單獨跑：node tools/rules.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), read = (...p) => fs.readFileSync(path.join(R, ...p), 'utf8');
const web = read('docs', 'index.html'), a = web.indexOf('const WK = {'), b = web.indexOf('\nfunction wkResult(s){'); if (a < 0 || b < 0) throw new Error('index.html 裡找不到 WK／ruleOf');
const {WK, ruleOf} = new Function('GL', web.slice(a, b) + '\nreturn {WK, ruleOf};')(JSON.parse(read('docs', 'meta.json')).gl);
// 同一個題號會有好幾種句子和選項（換過的題目沿用舊題號），以題庫最前面那一題為準
const by = {}, had = new Set(), add = (q, id) => { if (had.has(id)) return; had.add(id); const k = ruleOf(q); if (k && k !== 'voc' && k !== 'cap') (by[k] = by[k] || []).push(id); };
JSON.parse(read('docs', 'bank.json')).bank.forEach((q, i) => add(q, q.r != null ? q.r : i)); JSON.parse(read('docs', 'jitian.json')).items.forEach(q => add(Object.assign({k: 'jt'}, q), q.r));
const out = {}; Object.keys(WK).forEach(k => { if (!by[k]) return; let p = 0; out[k] = {t: WK[k][0], d: WK[k][1], c: WK[k][2], n: by[k].sort((x, y) => x - y).map(x => { const g = x - p; p = x; return g.toString(36); }).join(' ')}; });   // 題號存差值，檔案比較小
const s = JSON.stringify(out); if (!fs.existsSync(path.join(R, 'docs', 'rules.json')) || read('docs', 'rules.json') !== s) fs.writeFileSync(path.join(R, 'docs', 'rules.json'), s);
console.log('rules.json：' + Object.keys(out).map(k => out[k].t.replace(/（.*/, '') + ' ' + by[k].length).join('、'));
