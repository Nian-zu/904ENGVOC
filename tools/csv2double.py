#!/usr/bin/env python3
"""把雙重判斷題 CSV 併進 tools/extra/u6_double.json。

和 u5 陷阱題的差別：u5 的選項是單一形式（clean／cleaning／cleaned），
u6 的選項是**完整動詞片語**（are flying／were flying／are flown／have flown），
學生必須同時判斷「時態」和「主動被動」兩件事，少判斷一件就會選錯。
所以這裡會強制檢查四個選項至少跨 3 種不同文法形式——只差時態或只差語態的四個選項
不算雙重判斷題，會被退回。

用法：
  python3 tools/csv2double.py doubles.csv --dry-run   # 只檢查
  python3 tools/csv2double.py doubles.csv             # 檢查通過才寫檔
之後再跑：python3 tools/build_extra.py && python3 tools/check_bank.py && python3 tools/split_bank.py

CSV 欄位（第一列必須是表頭，順序固定）：
  word,stem,opt1,opt2,opt3,opt4,answer,zh,why,trap
選項在題庫裡會重新洗牌，所以 CSV 裡的先後順序不影響出題。
"""
import csv, json, os, re, sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_extra import forms                                            # noqa: E402
from csv2trap import shape, norm, AUX                                    # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'extra')
COLS = ['word', 'stem', 'opt1', 'opt2', 'opt3', 'opt4', 'answer', 'zh', 'why', 'trap']


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    path, dry = sys.argv[1], '--dry-run' in sys.argv
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    if not rows:
        print('錯誤：檔案是空的'); sys.exit(1)
    miss = [c for c in COLS if c not in rows[0]]
    if miss:
        print('錯誤：缺欄位', miss); sys.exit(1)

    u5 = json.load(open(os.path.join(SRC, 'u5_traps.json'), encoding='utf-8'))
    u6 = json.load(open(os.path.join(SRC, 'u6_double.json'), encoding='utf-8'))
    have = {norm(x['stem'].replace('＿＿', ' ')) for x in u5 + u6}
    B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    VOCAB = {w.lower() for ws in B['words'] for w in ws}
    for x in B['bank']:
        have.add(norm(x.get('a', '') + ' ' + x.get('b', '')))

    errs, warns, out, seen = [], [], [], set()
    shapes = Counter()
    for i, r in enumerate(rows, 2):
        w = r['word'].strip().lower()
        stem = r['stem'].strip()
        opts = [r[f'opt{k}'].strip() for k in range(1, 5)]
        ans = r['answer'].strip()
        tag = f'第 {i} 列（{w}）'
        if not (w and stem and all(opts) and ans and r['zh'].strip() and r['why'].strip() and r['trap'].strip()):
            errs.append(f'{tag} 有欄位是空的'); continue
        if any('\n' in v or '\r' in v for v in [stem, ans, r['zh'], r['why'], r['trap']] + opts):
            errs.append(f'{tag} 欄位裡有換行')
        if stem.count('＿＿') != 1:
            errs.append(f'{tag} 題幹要有剛好一個全形 ＿＿（目前 {stem.count("＿＿")} 個）'); continue
        if w not in VOCAB:
            warns.append(f'{tag}「{w}」不在每日 5 字清單裡，題目會被分到題數最少的那一天')
        if len({o.lower() for o in opts}) != 4:
            errs.append(f'{tag} 四個選項有重複')
        if ans not in opts:
            errs.append(f'{tag} answer「{ans}」和四個選項都不一樣（大小寫、空白要完全相同）'); continue
        f = forms(w)
        for o in opts:
            toks = re.findall(r"[a-z']+", o.lower())
            if len(toks) < 2:
                errs.append(f'{tag} 選項「{o}」只有一個字。u6 的選項要是完整動詞片語'
                            f'（are flying／have flown），單一形式的題目請放 u5_traps')
            if not any(t in f for t in toks):
                errs.append(f'{tag} 選項「{o}」不是 {w} 的任何形式')
            bad = [t for t in toks if t not in f and t not in AUX]
            if bad:
                errs.append(f'{tag} 選項「{o}」裡有多餘的字 {bad}，只能用 be／have／to／助動詞搭配')
        left = stem.split('＿＿')[0]
        sh = {shape(o, w, left) for o in opts}
        if len(sh) < 3:
            errs.append(f'{tag} 四個選項只有 {len(sh)} 種文法形式（{"、".join(sorted(sh))}），'
                        f'至少要 3 種才算雙重判斷題')
        shapes[shape(ans, w, left)] += 1
        n = len(re.findall(r"[A-Za-z']+", stem))
        # 題幹＋正確答案組起來不能有連續重複的字（複習頁和朗讀是用這個組句子的）。
        _s = stem.replace('＿＿', ans)
        _m = re.search(r"\b([A-Za-z']+)\s+\1\b", _s, re.I)
        if _m:
            errs.append(f'{tag} 題幹加答案組起來有重複的字「{_m.group(1)}」：{_s}'
                        '（題幹裡已經有這個字了，答案不要再帶一次）')
        if n < 6: errs.append(f'{tag} 題幹只有 {n} 個字，太短')
        elif n > 22: warns.append(f'{tag} 題幹 {n} 個字，偏長')
        for k in ('zh', 'why', 'trap'):
            if not re.search(r'[一-鿿]', r[k]): errs.append(f'{tag} {k} 不是中文')
        key = norm(stem.replace('＿＿', ' '))
        if key in seen: errs.append(f'{tag} 題幹在這個檔案裡重複')
        if key in have: errs.append(f'{tag} 題幹和現有題庫重複：{stem}')
        seen.add(key)
        ks = set(key.split()) - AUX
        if len(ks) >= 4:
            for old_key in have:
                os_ = set(old_key.split()) - AUX
                if len(os_) >= 4 and len(ks & os_) >= 0.6 * len(ks | os_):
                    warns.append(f'{tag} 題幹和現有題庫很像，建議換一個情境：{stem}')
                    break
        out.append({'v': w, 'stem': stem, 'o': opts, 'c': opts.index(ans),
                    'zh': r['zh'].strip(), 'why': r['why'].strip(), 'trap': r['trap'].strip()})

    for x in warns: print('提醒：', x)
    if errs:
        for e in errs[:40]: print('錯誤：', e)
        print(f'結果： 有 {len(errs)} 個錯誤，沒有寫檔'); sys.exit(1)
    print('答案的文法形式分布：', dict(shapes.most_common()))
    if len(shapes) < 4:
        print(f'錯誤： 整份只用到 {len(shapes)} 種答案形式，至少要 4 種'); sys.exit(1)
    print(f'結果： 全部通過（{len({x["v"] for x in out})} 個字、{len(out)} 題）', end='')
    if dry:
        print('，--dry-run 未寫檔'); return
    u6.extend(out)
    json.dump(u6, open(os.path.join(SRC, 'u6_double.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(f'，已併入（u6_double.json 現有 {len(u6)} 筆）。接著跑 tools/build_extra.py')


if __name__ == '__main__':
    main()
