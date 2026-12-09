#!/usr/bin/env python3
"""把介系詞題 CSV 併進 tools/extra/u7_prep.json。

題型：句子裡缺一個介系詞（或動詞片語的介副詞），四個選項都是介系詞。
考的是搭配（collocation），不是意思：learn to／be good at／depend on 這種
沒有道理可講、只能記住的組合，而學生最常用中文直譯去猜（「等」想成 wait，
就忘了要加 for）。

用法：
  python3 tools/csv2prep.py preps.csv --dry-run   # 只檢查
  python3 tools/csv2prep.py preps.csv             # 檢查通過才寫檔
之後再跑：python3 tools/build_extra.py && python3 tools/check_bank.py && python3 tools/split_bank.py

CSV 欄位（第一列必須是表頭，順序固定）：
  word,stem,opt1,opt2,opt3,opt4,answer,zh,why
`word` 是這題掛在哪個單字下（決定分到哪一天），通常是搭配的那個動詞或形容詞。
選項在題庫裡會重新洗牌，所以 CSV 裡的先後順序不影響出題。
"""
import csv, json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'extra')
COLS = ['word', 'stem', 'opt1', 'opt2', 'opt3', 'opt4', 'answer', 'zh', 'why']
# 可以當選項的介系詞／介副詞。限制清單是為了擋掉「選項裡混進不相關的詞類」那種爛題。
PREP = {'about', 'above', 'across', 'after', 'against', 'along', 'among', 'around', 'as', 'at',
        'away', 'back', 'before', 'behind', 'below', 'beside', 'besides', 'between', 'beyond',
        'by', 'down', 'during', 'except', 'for', 'from', 'in', 'inside', 'into', 'like', 'near',
        'of', 'off', 'on', 'onto', 'out', 'outside', 'over', 'past', 'since', 'through',
        'throughout', 'till', 'to', 'toward', 'towards', 'under', 'until', 'up', 'upon',
        'with', 'within', 'without'}


def norm(s):
    return ' '.join(re.sub(r'[^a-z ]', ' ', s.lower()).split())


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

    u7f = os.path.join(SRC, 'u7_prep.json')
    u7 = json.load(open(u7f, encoding='utf-8')) if os.path.exists(u7f) else []
    B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    VOCAB = {w.lower() for ws in B['words'] for w in ws}
    have = {norm(x['stem'].replace('＿＿', ' ')) for x in u7}
    for x in B['bank']:
        have.add(norm(x.get('a', '') + ' ' + x.get('b', '')))

    errs, warns, out, seen = [], [], [], set()
    ans_count = Counter()
    for i, r in enumerate(rows, 2):
        w = r['word'].strip().lower()
        stem = r['stem'].strip()
        opts = [r[f'opt{k}'].strip() for k in range(1, 5)]
        ans = r['answer'].strip()
        tag = f'第 {i} 列（{w}）'
        if not (w and stem and all(opts) and ans and r['zh'].strip() and r['why'].strip()):
            errs.append(f'{tag} 有欄位是空的'); continue
        if any('\n' in v or '\r' in v for v in [stem, ans, r['zh'], r['why']] + opts):
            errs.append(f'{tag} 欄位裡有換行')
        if stem.count('＿＿') != 1:
            errs.append(f'{tag} 題幹要有剛好一個全形 ＿＿（目前 {stem.count("＿＿")} 個）'); continue
        if w not in VOCAB:
            warns.append(f'{tag}「{w}」不在每日 5 字清單裡，題目會被分到題數最少的那一天')
        if len({o.lower() for o in opts}) != 4:
            errs.append(f'{tag} 四個選項有重複')
        if ans not in opts:
            errs.append(f'{tag} answer「{ans}」和四個選項都不一樣'); continue
        bad = [o for o in opts if o.lower() not in PREP]
        if bad:
            errs.append(f'{tag} 選項 {bad} 不是介系詞。四個選項都要是介系詞，'
                        f'混進其他詞類學生用詞性就排除掉了')
        if re.search(r'[A-Za-z]', r['zh']):
            errs.append(f'{tag} zh 裡有英文字母')
        for k in ('zh', 'why'):
            if not re.search(r'[一-鿿]', r[k]): errs.append(f'{tag} {k} 不是中文')
        if ans.lower() not in r['why'] and ans not in r['why']:
            warns.append(f'{tag} why 裡沒有提到答案「{ans}」，詳解最好直接寫出正確的搭配')
        n = len(re.findall(r"[A-Za-z']+", stem))
        if n < 5: errs.append(f'{tag} 題幹只有 {n} 個字，太短')
        elif n > 20: warns.append(f'{tag} 題幹 {n} 個字，偏長')
        key = norm(stem.replace('＿＿', ' '))
        if key in seen: errs.append(f'{tag} 題幹在這個檔案裡重複')
        if key in have: errs.append(f'{tag} 題幹和現有題庫重複：{stem}')
        seen.add(key)
        ks = set(key.split()) - PREP
        if len(ks) >= 4:
            for old_key in have:
                os_ = set(old_key.split()) - PREP
                if len(os_) >= 4 and len(ks & os_) >= 0.6 * len(ks | os_):
                    warns.append(f'{tag} 題幹和現有題庫很像，建議換一個情境：{stem}')
                    break
        ans_count[ans.lower()] += 1
        out.append({'w': w, 'stem': stem, 'o': opts, 'c': opts.index(ans),
                    'zh': r['zh'].strip(), 'why': r['why'].strip()})

    for x in warns: print('提醒：', x)
    if errs:
        for e in errs[:40]: print('錯誤：', e)
        print(f'結果： 有 {len(errs)} 個錯誤，沒有寫檔'); sys.exit(1)
    print('正確答案分布：', dict(ans_count.most_common()))
    if out and ans_count.most_common(1)[0][1] > 0.35 * len(out):
        top, cnt = ans_count.most_common(1)[0]
        print(f'錯誤： 答案「{top}」佔了 {cnt}／{len(out)} 題（超過 35%），'
              f'學生整份猜同一個就會過半，請分散'); sys.exit(1)
    if len(ans_count) < 6:
        print(f'錯誤： 整份只用到 {len(ans_count)} 種介系詞當答案，至少要 6 種'); sys.exit(1)
    print(f'結果： 全部通過（{len(out)} 題、{len(ans_count)} 種答案）', end='')
    if dry:
        print('，--dry-run 未寫檔'); return
    u7.extend(out)
    json.dump(u7, open(u7f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'，已併入（u7_prep.json 現有 {len(u7)} 筆）。接著跑 tools/build_extra.py')


if __name__ == '__main__':
    main()
