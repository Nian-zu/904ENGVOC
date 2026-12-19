#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""寂天單字表 xlsx → rs<N>.json。

老師給過兩種版面：
  舊（只有 RS3）：單元編號｜單元主題｜課內序號｜英文單字/片語｜KK音標｜級數｜詞性｜中文釋義｜…
  新（RS2＋RS3）：最前面多一欄「冊別」（RS2／RS3），後面每一欄都往右位移一格
所以欄位一律**按表頭名字**對，不要寫死位置 —— 寫死的話換一版表就整個錯開。

級數欄的 1／2／* 是教育部的「基本 1200 字／其他常用 800 字／超出 2000 字」，
不是書本編號，不要和 RS2／RS3 混在一起。

用法：
  python3 tools/jitian/xlsx2json.py 表.xlsx tools/jitian/rs2.json "…" --book RS2
  python3 tools/jitian/xlsx2json.py 表.xlsx tools/jitian/rs3.json "…" --book RS3
沒有 --book 就全部收（適用舊版只有一本的表）。
"""
import json, re, sys
import openpyxl

NEED = {'u': '單元編號', 'title': '單元主題', 'n': '課內序號',
        'w': '英文單字', 'lv': '級數', 'p': '詞性', 'zh': '中文釋義'}
TYPO = {'\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u00a0': ' '}


def fix(s):
    """彎引號換成直的（題庫裡一個彎引號都沒有），換行和連續空白收成一個空白。

    不要把中文釋義裡的空白全部拿掉：xlsx 的換行會讓「租入；租出」和「(n.) 租金」
    黏在一起，但釋義裡也有「(動詞三態： lay, laid, laid)」這種本來就該留空白的。
    """
    s = str(s or '').strip()
    for k, v in TYPO.items(): s = s.replace(k, v)
    return re.sub(r'\s+', ' ', s)


def pos(s):
    """詞性正規化：來源表有「(a)」這種漏掉點的寫法，會讓「誘答要同詞性」的比對失準。"""
    s = fix(s)
    return re.sub(r'\(([a-z]+)\)', lambda m: '(%s.)' % m.group(1), s) if re.fullmatch(r'\([a-z]+\)', s) else s


def main(src, out, book_name, only=None):
    wb = openpyxl.load_workbook(src, read_only=True, data_only=True)
    ws = wb['單字總表'] if '單字總表' in wb.sheetnames else wb[wb.sheetnames[0]]
    rows = [r for r in ws.iter_rows(values_only=True)]
    hi = next(i for i, r in enumerate(rows)
              if r and any('英文單字' in str(c or '') for c in r))
    head = [fix(c) for c in rows[hi]]
    col = {}
    for k, name in NEED.items():
        col[k] = next((i for i, h in enumerate(head) if name in h), None)
        assert col[k] is not None, ('表頭找不到「%s」' % name, head)
    bcol = next((i for i, h in enumerate(head) if h == '冊別'), None)

    units, words, u, title = {}, [], None, None
    for r in rows[hi + 1:]:
        if not r or not fix(r[col['w']]): continue
        if only is not None:
            if bcol is None or fix(r[bcol]).upper() != only.upper(): continue
        if fix(r[col['u']]):
            u = int(re.sub(r'\D', '', fix(r[col['u']])))
            title = fix(r[col['title']])
            if title: units[str(u)] = title
        if u is None: continue
        words.append({'u': u,
                      'n': int(re.sub(r'\D', '', fix(r[col['n']]) or '0') or 0),
                      'w': fix(r[col['w']]), 'lv': fix(r[col['lv']]),
                      'p': pos(r[col['p']]), 'zh': fix(r[col['zh']])})
    json.dump({'book': book_name, 'units': units, 'words': words},
              open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('%s：%d 個單元、%d 個字' % (out, len(units), len(words)))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    only = None
    if '--book' in sys.argv: only = sys.argv[sys.argv.index('--book') + 1]
    main(a[0], a[1], a[2] if len(a) > 2 else '', only)
