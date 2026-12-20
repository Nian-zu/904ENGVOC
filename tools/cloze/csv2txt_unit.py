#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""寂天／單字書克漏字：外部交回的 CSV → tools/cloze/<JT|TB><單元>.txt，並做格式檢查。

和日曆版的 csv2txt.py 分開寫，因為兩者的「本回單字」定義完全不同：
  日曆版：D<N> 那一回的 5 個新單字，答案可用 D<N>–D183 任何一回的字
  寂天  ：JT<u> ＝ RS3 第 u 單元的字（約 15 字）
  單字書：TB<u> ＝ 學校課本第 u 單元的字（約 40 字）
csv2txt.py 的單字範圍檢查是 `n >= int(unit[1:])` 的天數邏輯，套不到單元上，
硬改會把已經驗過 129 回的那條路弄壞，所以另開一支。

CSV 欄位（和 tools/spec/cloze_*.md 的規格一致）：
  title,text,why1..why5,gl1..gl5,zh,src1,src2

用法：
  python3 tools/cloze/csv2txt_unit.py JT21.csv JT21 --dry-run
  python3 tools/cloze/csv2txt_unit.py TB3.csv TB3            # 寫出 tools/cloze/TB3.txt
"""
import csv, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CL = os.path.join(ROOT, 'tools', 'cloze')
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from inflect import forms

BLANK = re.compile(r'\[\[([^\]]+)\]\]')
COLS = ['title', 'text'] + [f'why{i}' for i in range(1, 6)] + [f'gl{i}' for i in range(1, 6)] \
       + ['zh', 'src1', 'src2']


def unit_words(unit):
    """單元 → 本回單字集合（小寫）。"""
    m = re.fullmatch(r'(JT|TB)(\d+)', unit)
    if not m: sys.exit('錯誤：單元要寫成 JT<數字> 或 TB<數字>，收到 ' + unit)
    kind, u = m.group(1), int(m.group(2))
    if kind == 'JT':
        src = json.load(open(os.path.join(ROOT, 'tools', 'jitian', 'rs3.json'), encoding='utf-8'))
        ws = [w['w'] for w in src['words'] if w['u'] == u]
    else:
        d = json.load(open(os.path.join(ROOT, 'docs', 'textbook.json'), encoding='utf-8'))
        ws = sorted({x['w'] for x in d['items'] if x['u'] == u and x['j'] == 'e'})
    if not ws: sys.exit('錯誤：%s 在單字表裡找不到任何單字' % unit)
    return ws


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    if len(args) < 2: sys.exit(__doc__)
    path, unit = args[0], args[1]
    dry = '--dry-run' in sys.argv
    want = int(next((a.split('=')[1] for a in sys.argv if a.startswith('--n=')), 0)) or None

    own = unit_words(unit)
    ownset = set()
    for w in own:
        lo = w.lower()
        ownset.add(lo)
        for f in forms(lo): ownset.add(f)
        if ' ' in lo:      # 片語動詞只變第一個字：blow up → blew up
            pw = lo.split()
            for f in forms(pw[0]): ownset.add(' '.join([f] + pw[1:]))
        # 帶佔位符的字（cheer…up、lighten (sth.) up）：刪節號只是標賓語的位置，
        # 單元真正教的是字首那個動詞，所以 cheered 也算這個字。
        # 不放寬的話 TB3 有 3 篇會被誤判成「本回單字不足 3 格」。
        if re.search(r'…|\.\.\.|\(s[bth]+\.?\)', lo):
            head = re.split(r'[…\s]|\.\.\.', lo)[0]
            if head:
                ownset.add(head)
                for f in forms(head): ownset.add(f)

    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    errs, warns = [], []
    miss = [c for c in COLS if rows and c not in rows[0]]
    if miss: sys.exit('錯誤：CSV 缺欄位 %s' % miss)
    if want and len(rows) != want:
        errs.append('全檔 %d 篇，指定要 %d 篇' % (len(rows), want))

    seen_title, pos = {}, [{} for _ in range(5)]
    used = {}
    for i, r in enumerate(rows, 1):
        tag = '%s-%02d' % (unit, i)
        title = (r['title'] or '').strip()
        text = (r['text'] or '').strip()
        if not title: errs.append('%s 沒有標題' % tag)
        if title in seen_title: errs.append('%s 標題和第 %d 篇重複：%s' % (tag, seen_title[title], title))
        seen_title[title] = i
        if re.search(r'[A-Za-z]{3,}', title): warns.append('%s 標題裡有英文：%s' % (tag, title))

        opts = [[o.strip() for o in m.split('|')] for m in BLANK.findall(text)]
        if len(opts) != 5:
            errs.append('%s 有 %d 個空格，應為 5 個' % (tag, len(opts))); continue
        plain = BLANK.sub(lambda m: m.group(1).split('|')[0], text)
        nw = len(re.findall(r"[A-Za-z']+", plain))
        if not 120 <= nw <= 250: errs.append('%s 本文 %d 字，應在 120–250' % (tag, nw))

        nown = 0
        for k, o in enumerate(opts):
            if len(o) != 4: errs.append('%s 第 %d 格有 %d 個選項，應為 4 個' % (tag, k + 1, len(o)))
            if len({x.lower() for x in o}) != len(o): errs.append('%s 第 %d 格選項重複' % (tag, k + 1))
            a = o[0].lower()
            if a in ownset: nown += 1
            used[a] = used.get(a, 0) + 1
            if k < 5: pos[k][a] = pos[k].get(a, 0) + 1
        if nown < 3:
            errs.append('%s 只有 %d 格的答案是本回單字，至少要 3 格' % (tag, nown))

        for j in range(1, 6):
            v = (r.get('why%d' % j) or '').strip()
            if not v: errs.append('%s 第 %d 格沒有詳解' % (tag, j))
            elif re.search(r'見上|同上|本篇第', v): errs.append('%s 第 %d 格詳解是填充句：%s' % (tag, j, v[:20]))
            elif not re.search(r'[\u4e00-\u9fff]', v): errs.append('%s 第 %d 格詳解沒有中文' % (tag, j))
        if not re.search(r'[\u4e00-\u9fff]', r.get('zh') or ''): errs.append('%s 沒有中文全文翻譯' % tag)
        for g in [r.get('gl%d' % j) or '' for j in range(1, 6)]:
            if g.strip() and '=' not in g: errs.append('%s 單字註解格式要 word = 中文：%s' % (tag, g[:24]))

    cap = max(3, round(len(rows) * 0.7))
    for k in range(5):
        for w, n in pos[k].items():
            if n > cap: errs.append('第 %d 格有 %d/%d 篇的答案都是「%s」，要把空格位置打散（上限 %d）'
                                    % (k + 1, n, len(rows), w, cap))
            elif n > cap * 0.85: warns.append('第 %d 格有 %d/%d 篇的答案是「%s」，偏集中' % (k + 1, n, len(rows), w))
    nouse = [w for w in own if w.lower() not in used]
    if nouse: warns.append('一次都沒當過答案的本回單字（%d 個）：%s' % (len(nouse), '、'.join(nouse)))

    for w in warns: print('提醒：', w)
    if errs:
        for e in errs[:40]: print('錯誤：', e)
        if len(errs) > 40: print('…另有 %d 項' % (len(errs) - 40))
        print('結果： 有 %d 項錯誤，沒有寫出任何檔案' % len(errs)); sys.exit(1)

    if dry:
        print('結果： 格式全部通過（%s，%d 篇），--dry-run 未寫檔' % (unit, len(rows))); return
    out = []
    for r in rows:
        blk = ['## ' + r['title'].strip(), r['text'].strip()]
        blk += ['> %d %s' % (j, (r['why%d' % j] or '').strip()) for j in range(1, 6)]
        blk += ['+ ' + (r['gl%d' % j] or '').strip() for j in range(1, 6) if (r['gl%d' % j] or '').strip()]
        blk.append('= ' + (r['zh'] or '').strip())
        out.append('\n'.join(blk))
    p = os.path.join(CL, unit + '.txt')
    open(p, 'w', encoding='utf-8').write('\n\n'.join(out) + '\n')
    print('結果： 格式全部通過，已寫出 %s（%d 篇）' % (p, len(rows)))


if __name__ == '__main__':
    main()
