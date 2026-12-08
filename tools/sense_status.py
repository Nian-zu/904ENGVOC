#!/usr/bin/env python3
"""一字多義（sense 題）進度：還有哪些字沒做。

用法：python3 tools/sense_status.py [-v]
永久跳過的字記在 tools/extra/SENSE_SKIP.md 的表格裡，會自動讀出來扣掉。
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
MORE = {k.lower(): v for k, v in B['more'].items()}
U2 = json.load(open(os.path.join(ROOT, 'tools', 'extra', 'u2_polysemy.json'), encoding='utf-8'))
have = {x['w'].lower() for x in U2}

skip = set()
md = os.path.join(ROOT, 'tools', 'extra', 'SENSE_SKIP.md')
if os.path.exists(md):
    for line in open(md, encoding='utf-8'):
        m = re.match(r'\|\s*([a-z]+)\s*\|.*\|.*\|', line)
        if m and m.group(1) in MORE:
            skip.add(m.group(1))

done = have & set(MORE)
rest = sorted(w for w in MORE if w not in have and w not in skip)
n_sense = sum(1 for i in B['bank'] if i['k'] == 'sense')
print(f'清單 {len(MORE)} 字：已做 {len(done)}、永久跳過 {len(skip)}、待補 {len(rest)}')
print(f'題庫 sense 題 {n_sense} 題（{len(have)} 個字、{len(U2)} 個義項）')
if rest:
    print('待補：', ' '.join(rest))
    if '-v' in sys.argv:
        for w in rest: print(f'  {w:14s} {MORE[w]}')
else:
    print('待補清單已清空 ✅')
