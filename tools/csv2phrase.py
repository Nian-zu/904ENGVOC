#!/usr/bin/env python3
"""把片語題 CSV 併進 tools/extra/u3_phrases.json（例句中文進 zh_examples.json）。

用法：
  python3 tools/csv2phrase.py phrases.csv --dry-run   # 只檢查
  python3 tools/csv2phrase.py phrases.csv             # 檢查通過才寫檔
之後再跑：python3 tools/build_extra.py && python3 tools/check_bank.py && python3 tools/split_bank.py

CSV 欄位（第一列必須是表頭，順序固定）：
  phrase,zh,example,example_zh
一個片語 1–3 列（每列一個例句）。同一個片語有兩個意思時，分成兩組不同的 zh。
"""
import csv, json, os, re, sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_extra import phrase_span                                      # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'extra')
COLS = ['phrase', 'zh', 'example', 'example_zh']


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

    u3 = json.load(open(os.path.join(SRC, 'u3_phrases.json'), encoding='utf-8'))
    ZH = json.load(open(os.path.join(SRC, 'zh_examples.json'), encoding='utf-8'))
    B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    have_ex = {norm(e) for r in u3 for e in r['ex']}
    have_ex |= {norm(x.get('a', '') + ' ' + x.get('m', '') + ' ' + x.get('b', '')) for x in B['bank']}
    have_pair = {(r['w'].lower(), r['zh']) for r in u3}
    zh_owner = {}
    for r in u3:
        zh_owner.setdefault(r['zh'], r['w'])

    errs, warns, seen = [], [], set()
    grp = defaultdict(list)
    for i, r in enumerate(rows, 2):
        p, zh = r['phrase'].strip(), r['zh'].strip()
        ex, ezh = r['example'].strip(), r['example_zh'].strip()
        tag = f'第 {i} 列（{p}）'
        if not (p and zh and ex and ezh):
            errs.append(f'{tag} 有欄位是空的'); continue
        if re.search(r'[A-Za-z]', zh):
            errs.append(f'{tag} zh「{zh}」裡有英文字母，會直接把答案洩在選項上'); continue
        if not re.search(r'[一-鿿]', ezh):
            errs.append(f'{tag} example_zh 不是中文')
        n = len(re.findall(r"[A-Za-z']+", ex))
        if n < 5: errs.append(f'{tag} 例句只有 {n} 個字，太短')
        elif n > 18: warns.append(f'{tag} 例句 {n} 個字，偏長')
        if not re.search(r'[.!?]$', ex):
            errs.append(f'{tag} 例句結尾要有句點、問號或驚嘆號')
        if phrase_span(p, ex) is None:
            errs.append(f'{tag} 例句裡找不到片語「{p}」：{ex}'); continue
        k = norm(ex)
        if k in seen: errs.append(f'{tag} 例句在這個檔案裡重複')
        if k in have_ex: errs.append(f'{tag} 例句和現有題庫重複：{ex}')
        seen.add(k)
        if (p.lower(), zh) in have_pair:
            errs.append(f'{tag}「{p}＝{zh}」現有題庫已經有了')
        if zh in zh_owner and zh_owner[zh].lower() != p.lower():
            warns.append(f'{tag} zh「{zh}」和現有片語「{zh_owner[zh]}」的意思字面相同，'
                         f'兩者永遠不會互相當誘答，建議把中文寫得更分得開')
        grp[(p, zh)].append((ex, ezh))

    for (p, zh), v in grp.items():
        if len(v) > 3:
            errs.append(f'「{p}＝{zh}」有 {len(v)} 個例句，一組最多 3 個')
    byp = defaultdict(set)
    for (p, zh) in grp: byp[p.lower()].add(zh)
    for p, zs in byp.items():
        for z in zs:
            for z2 in zs:
                if z != z2 and (set(z) & set(z2)):
                    warns.append(f'「{p}」的兩個意思「{z}」和「{z2}」有共用的字，當選項可能分不出來')
                    break

    for w in warns: print('提醒：', w)
    if errs:
        for e in errs[:40]: print('錯誤：', e)
        print(f'結果： 有 {len(errs)} 個錯誤，沒有寫檔'); sys.exit(1)
    print(f'結果： 全部通過（{len(byp)} 個片語、{len(grp)} 組意思、{len(rows)} 個例句）', end='')
    if dry:
        print('，--dry-run 未寫檔'); return
    for (p, zh), v in grp.items():
        u3.append({'w': p, 'zh': zh, 'ex': [e for e, _ in v]})
        for e, ez in v: ZH[e] = ez
    u3.sort(key=lambda r: (r['w'].lower(), r['zh']))
    json.dump(u3, open(os.path.join(SRC, 'u3_phrases.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    json.dump(ZH, open(os.path.join(SRC, 'zh_examples.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print(f'，已併入（u3_phrases.json 現有 {len(u3)} 組）。接著跑 tools/build_extra.py')


if __name__ == '__main__':
    main()
