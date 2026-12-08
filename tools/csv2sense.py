#!/usr/bin/env python3
"""把外部交回來的「一字多義」CSV 併進 tools/extra/u2_polysemy.json 與 zh_examples.json。

用法：
  python3 tools/csv2sense.py polysemy.csv --dry-run   # 只檢查
  python3 tools/csv2sense.py polysemy.csv             # 檢查通過才寫檔
之後再跑：python3 tools/build_extra.py && python3 tools/check_bank.py

CSV 欄位（第一列必須是表頭，順序固定）：
  word,meaning_zh,example,example_zh
一列 = 一個例句。同一個字的同一個意思放 2–3 列；同一個字至少要有 2 個不同的意思
（誘答就是同一個字的別的意思，只有一個意思就失去「同字不同義」的效果）。
"""
import csv, json, os, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_extra import forms, word_re                                  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'extra')
COLS = ['word', 'meaning_zh', 'example', 'example_zh']
B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
VOCAB = {w.lower() for ws in B['words'] for w in ws}
MORE = {k.lower(): v for k, v in B['more'].items()}


def norm(s):
    return re.sub(r'[^a-z ]', ' ', s.lower()).split()


def clean_meaning(m):
    """把待補清單抄來的意思整理成「可以直接當選項」的樣子。

    選項是學生看到的四個中文，裡面不能有英文：
      (adj.) 即將的（be about to＝正要） → 即將的
    留著 (adj.) 會讓選項變長，留著括號裡的英文會直接洩漏答案
    （例句裡就有 be about to，學生對英文就選得出來）。
    純中文的括號要留，例如「（時間）過去」。
    """
    m = re.sub(r'\((?:adj|adv|v|n|prep|pron|conj|int|aux)\.\)\s*', '', m)
    m = re.sub(r'（[^（）]*[A-Za-z][^（）]*）', '', m)
    m = re.sub(r'\([^()]*[A-Za-z][^()]*\)', '', m)
    return re.sub(r'\s+', '', m).strip('；; ')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    dry = '--dry-run' in sys.argv
    if not args:
        print(__doc__); sys.exit(2)
    rows = list(csv.DictReader(open(args[0], encoding='utf-8-sig')))
    if not rows:
        print('錯誤：CSV 沒有資料列'); sys.exit(1)
    miss = [c for c in COLS if c not in rows[0]]
    if miss:
        print('錯誤：缺欄位', miss); sys.exit(1)

    u2 = json.load(open(os.path.join(SRC, 'u2_polysemy.json'), encoding='utf-8'))
    ZH = json.load(open(os.path.join(SRC, 'zh_examples.json'), encoding='utf-8'))
    have_ex = {' '.join(norm(e)) for e in ZH}
    have_mean = defaultdict(set)
    for r in u2:
        have_mean[r['w'].lower()].add(r['zh'])

    errs, warns = [], []
    groups = defaultdict(lambda: defaultdict(list))          # word -> meaning -> [(ex, zh)]
    seen = set()
    for i, r in enumerate(rows, 2):                          # 第 2 列起是資料
        w = r['word'].strip().lower()
        mz = clean_meaning(r['meaning_zh'].strip())
        ex = r['example'].strip()
        ez = r['example_zh'].strip()
        tag = f'第 {i} 列（{w}）'
        if not (w and mz and ex and ez):
            errs.append(f'{tag} 有欄位是空的'); continue
        if any('\n' in v or '\r' in v for v in (mz, ex, ez)):
            errs.append(f'{tag} 欄位裡有換行')
        if w not in VOCAB:
            warns.append(f'{tag}「{w}」不在 1200 字清單裡，題目會被分到題數最少的那一天')
        if not re.search(word_re(w.split()[0]), ex, flags=re.I):
            errs.append(f'{tag} 例句裡找不到 {w}（含變化形）：{ex}')
        n = len(ex.split())
        if n < 5: errs.append(f'{tag} 例句只有 {n} 個字，太短：{ex}')
        elif n > 18: warns.append(f'{tag} 例句 {n} 個字，偏長：{ex}')
        if not re.search(r'[.!?]$', ex):
            errs.append(f'{tag} 例句結尾沒有標點：{ex}')
        if not re.search(r'[一-鿿]', ez):
            errs.append(f'{tag} example_zh 不是中文：{ez}')
        if re.search(r'[A-Za-z]', mz):
            errs.append(f'{tag} 選項「{mz}」裡還有英文，會直接洩漏答案')
        key = ' '.join(norm(ex))
        if key in seen: errs.append(f'{tag} 例句在這個檔案裡重複：{ex}')
        if key in have_ex: errs.append(f'{tag} 例句和現有題庫重複：{ex}')
        seen.add(key)
        groups[w][mz].append((ex, ez))

    for w, means in groups.items():
        raw = Counter()
        for r in rows:
            if r['word'].strip().lower() == w:
                raw[clean_meaning(r['meaning_zh'].strip())] += 1
        if len(means) < len({r['meaning_zh'].strip() for r in rows if r['word'].strip().lower() == w}):
            errs.append(f'「{w}」有兩個意思整理後變成同一個選項：{sorted(means)}')
        if len(means) < 2:
            errs.append(f'「{w}」只給了 1 個意思，至少要 2 個（誘答要用同一個字的別的意思）')
        for mz, exs in means.items():
            if not 2 <= len(exs) <= 3:
                errs.append(f'「{w}／{mz}」有 {len(exs)} 個例句，應為 2–3 個')
            if mz in have_mean[w]:
                warns.append(f'「{w}／{mz}」這個意思現有題庫已經有了')
        # 待補清單上那一欄可能列了好幾個意思（例：「(n.) 板子；黑板；董事會」），
        # 只比對第一個會一直誤報。改成任一個中文詞段對到就算有對上。
        if w in MORE and not any(any(ch in mz or mz in ch for ch in re.findall(r'[一-鿿]{2,}', MORE[w]))
                                 for mz in means):
            warns.append(f'「{w}」給的意思裡，看不出有對到待補清單上的第二義：{MORE[w]}')

    for w in warns: print('提醒：', w)
    for e in errs: print('錯誤：', e)
    if errs:
        print(f'結果： 有 {len(errs)} 項錯誤，沒有寫出任何檔案'); sys.exit(1)
    nex = sum(len(v) for m in groups.values() for v in m.values())
    nmean = sum(len(m) for m in groups.values())
    if dry:
        print(f'結果： 全部通過（{len(groups)} 個字、{nmean} 個意思、{nex} 個例句），--dry-run 未寫檔'); return

    for w, means in groups.items():
        for mz, exs in means.items():
            u2.append({'w': w, 'zh': mz, 'ex': [e for e, _ in exs]})
            for e, z in exs: ZH[e] = z
    json.dump(u2, open(os.path.join(SRC, 'u2_polysemy.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=0)
    json.dump(ZH, open(os.path.join(SRC, 'zh_examples.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=0)
    print(f'結果： 全部通過，已併入 {len(groups)} 個字、{nmean} 個意思、{nex} 個例句'
          f'（u2_polysemy.json 現有 {len(u2)} 筆）。接著跑 tools/build_extra.py')


if __name__ == '__main__':
    main()
