#!/usr/bin/env python3
"""把外部 AI 交回來的 CSV 轉成 tools/cloze/D<N>.txt，並順手做格式檢查。

用法：
  python3 tools/cloze/csv2txt.py 檔案.csv              # 檢查 + 寫出 txt + 追加 sources.md
  python3 tools/cloze/csv2txt.py 檔案.csv --dry-run    # 只檢查，不寫檔
  python3 tools/cloze/csv2txt.py 檔案.csv -o /tmp/x.txt

CSV 欄位（第一列必須是表頭，順序固定）：
  unit,no,topic,title,body,exp1..exp5,gl1..gl5,zh,src1,src2
"""
import csv, os, re, sys, json
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CL = os.path.join(ROOT, 'tools', 'cloze')
COLS = (['unit', 'no', 'topic', 'title', 'body'] + [f'exp{i}' for i in range(1, 6)]
        + [f'gl{i}' for i in range(1, 6)] + ['zh', 'src1', 'src2'])
QUOTA = {'時事': 6, '科普': 6, '運動': 6, '社會': 4, '韓團': 4, '笑話': 2, '自由': 2}
B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
WORDS = {str(l): [w.lower() for w in ws] for l, ws in zip(B['labels'], B['words'])}


def forms(w):
    s = {w, w + 's', w + 'es', w + 'ed', w + 'ing'}
    if w.endswith('e'): s |= {w + 'd', w[:-1] + 'ing'}
    if w.endswith('y'): s |= {w[:-1] + 'ies', w[:-1] + 'ied'}
    return s


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    dry = '--dry-run' in sys.argv
    out = None
    if '-o' in sys.argv: out = sys.argv[sys.argv.index('-o') + 1]
    if not args:
        print(__doc__); sys.exit(2)
    rows = list(csv.DictReader(open(args[0], encoding='utf-8-sig')))
    if not rows:
        print('錯誤：CSV 沒有資料列'); sys.exit(1)
    missing = [c for c in COLS if c not in rows[0]]
    if missing:
        print('錯誤：缺欄位', missing); sys.exit(1)

    units = {r['unit'].strip() for r in rows}
    if len(units) != 1:
        print('錯誤：一個檔案只能放一回，這個檔案有', sorted(units)); sys.exit(1)
    unit = units.pop()
    if unit not in WORDS:
        print('錯誤：unit 欄的回次', unit, '不在單字表裡'); sys.exit(1)
    own = set()
    for w in WORDS[unit]:
        own |= forms(w)
    later = set()
    for lab, ws in WORDS.items():
        n = int(lab[1:]) if lab[1:].isdigit() else 0
        if n >= int(unit[1:]):
            for w in ws:
                later |= forms(w)

    errs, warns = [], []
    if len(rows) != 30:
        errs.append(f'全回 {len(rows)} 篇，應為 30 篇')
    tc = Counter(r['topic'].strip() for r in rows)
    for k, v in QUOTA.items():
        if tc.get(k, 0) != v:
            errs.append(f'題材配額 {k} 有 {tc.get(k,0)} 篇，應為 {v} 篇')
    for k in tc:
        if k not in QUOTA:
            errs.append(f'題材欄出現不認得的值：{k}')
    titles = Counter(r['title'].strip() for r in rows)
    for t, c in titles.items():
        if c > 1: errs.append(f'回內標題重複：{t}')

    chunks = []
    for i, r in enumerate(rows, 1):
        tag = f'{unit}-{i:02d}'
        body = r['body'].strip()
        for fld in ('body', 'zh', 'title'):
            if '\n' in r[fld] or '\r' in r[fld]:
                errs.append(f'{tag} {fld} 欄裡有換行，欄位必須單行')
        blanks = re.findall(r'\[\[([^\]]+)\]\]', body)
        if len(blanks) != 5:
            errs.append(f'{tag} 有 {len(blanks)} 個空格，應為 5 個')
        nown = 0
        for j, b in enumerate(blanks, 1):
            opts = [o.strip() for o in b.split('|')]
            if len(opts) != 4:
                errs.append(f'{tag} 第 {j} 格有 {len(opts)} 個選項，應為 4 個（正解在第一個）')
                continue
            ans = opts[0].lower()
            if ans in own: nown += 1
            elif ans not in later:
                errs.append(f'{tag} 第 {j} 格答案「{opts[0]}」不在 {unit}–D183 的單字範圍內')
            if len(set(o.lower() for o in opts)) != 4:
                errs.append(f'{tag} 第 {j} 格有重複選項')
        if blanks and nown < 3:
            errs.append(f'{tag} 只有 {nown} 格用本回單字，至少要 3 格')
        plain = re.sub(r'\[\[([^|\]]+)[^\]]*\]\]', r'\1', body)
        wc = len(plain.split())
        if wc > 250: errs.append(f'{tag} 全文 {wc} 字，超過 250 字')
        if wc < 120: warns.append(f'{tag} 全文只有 {wc} 字，偏短')
        exps = [r[f'exp{k}'].strip() for k in range(1, 6)]
        if any(not e for e in exps):
            errs.append(f'{tag} 五則說明沒寫滿')
        for k, e in enumerate(exps, 1):
            if any(x in e for x in ('見上', '本篇第', '同上', '本篇空格')):
                errs.append(f'{tag} 說明 {k} 是填充句（出現「見上／同上／本篇第」），必須寫真正的說明')
        gls = [r[f'gl{k}'].strip() for k in range(1, 6) if r[f'gl{k}'].strip()]
        for g in gls:
            if ' = ' not in g:
                errs.append(f'{tag} 單字註解「{g}」格式錯，應為「word = 中文」')
        if not r['zh'].strip():
            errs.append(f'{tag} 缺中文全文翻譯')
        if r['topic'].strip() == '時事' and not (r['src1'].strip() and r['src2'].strip()):
            errs.append(f'{tag} 是時事，必須有兩個來源網址')
        for s in (r['src1'].strip(), r['src2'].strip()):
            if s and not s.startswith('http'):
                errs.append(f'{tag} 來源「{s}」不是網址')
            elif s:
                path = re.sub(r'^https?://[^/]+', '', s).strip('/')
                if len(path) < 12 and '-' not in path:
                    errs.append(f'{tag} 來源「{s}」只有首頁網址，必須給到文章那一頁')
        lines = [f"## {r['title'].strip()}", body]
        lines += [f'> {k} {e}' for k, e in enumerate(exps, 1)]
        lines += [f'+ {g}' for g in gls]
        lines += [f"= {r['zh'].strip()}"]
        chunks.append('\n'.join(lines))

    # 位置集中度：避免「第 1 格永遠是某個字、第 5 格永遠是某個字」的模板
    pos = {}
    for i, r in enumerate(rows, 1):
        for k, b in enumerate(re.findall(r'\[\[([^\]]+)\]\]', r['body']), 1):
            a = re.sub(r'(ed|ing|es|s|d)$', '', b.split('|')[0].strip().lower())
            pos.setdefault(k, Counter())[a] += 1
    for k, c in sorted(pos.items()):
        if c:
            w, n = c.most_common(1)[0]
            if n > 21:
                errs.append(f'第 {k} 格有 {n}/30 篇的答案都是「{w}」，太容易被猜到，需要把空格位置打散（上限 21）')
            elif n > 18:
                warns.append(f'第 {k} 格有 {n}/30 篇的答案是「{w}」，偏集中')

    srcs = Counter()
    for r in rows:
        for s in (r['src1'].strip(), r['src2'].strip()):
            if s: srcs[s] += 1
    for s, c in srcs.items():
        if c > 2: errs.append(f'同一個網址在本回被引用 {c} 次（最多 2 次）：{s}')

    for w in warns: print('提醒：', w)
    for e in errs: print('錯誤：', e)
    if errs:
        print(f'結果： 有 {len(errs)} 項錯誤，沒有寫出任何檔案'); sys.exit(1)

    txt = '\n\n'.join(chunks) + '\n'
    if dry:
        print(f'結果： 格式全部通過（{unit}，30 篇），--dry-run 未寫檔'); return
    path = out or os.path.join(CL, unit + '.txt')
    open(path, 'w', encoding='utf-8').write(txt)
    added = 0
    if not out:
        with open(os.path.join(CL, 'sources.md'), 'a', encoding='utf-8') as f:
            for i, r in enumerate(rows, 1):
                if r['src1'].strip() and r['src2'].strip():
                    f.write(f"{unit}-{i:02d} {r['title'].strip()}：{r['src1'].strip()}；{r['src2'].strip()}\n")
                    added += 1
    print(f'結果： 格式全部通過，已寫出 {path}，sources.md 追加 {added} 行')


if __name__ == '__main__':
    main()
