#!/usr/bin/env python3
"""列出「本回單字不足 3 格」的克漏字，連本回單字和現有答案一起印出來，方便改。

用法：python3 tools/cloze/showfix.py            # 列出所有不合格的（只印摘要）
      python3 tools/cloze/showfix.py D74-02 ... # 印出這幾篇的完整內容
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CL = os.path.join(ROOT, 'tools', 'cloze')
B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
WORDS = {str(l): [w.lower() for w in ws] for l, ws in zip(B['labels'], B['words'])}
GL = B.get('gl', {})

import sys as _sys, os as _os
_sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..'))
from inflect import forms   # 全專案共用一份變化形（tools/inflect.py）

def chapters(unit):
    txt = open(os.path.join(CL, unit + '.txt'), encoding='utf-8').read()
    return re.split(r'^## ', txt, flags=re.M)[1:]

want = [a.upper() for a in sys.argv[1:]]
for unit in sorted(WORDS, key=lambda x: -int(x[1:])):
    p = os.path.join(CL, unit + '.txt')
    if not os.path.exists(p): continue
    dw = WORDS[unit]
    dwforms = {f for w in dw for f in forms(w)}
    for i, ch in enumerate(chapters(unit), 1):
        tag = f'{unit}-{i:02d}'
        ans = [m.split('|')[0] for m in re.findall(r'\[\[([^\]]+)\]\]', ch)]
        hit = [a for a in ans if a.lower() in dwforms]
        if len(hit) >= 3: continue
        used = {a.lower() for a in hit}
        unused = [w for w in dw if not (forms(w) & {a.lower() for a in ans})]
        if want and tag not in want:
            print(f'{tag}  本回{dw}  答案{ans}  命中{hit}  還沒用到：{unused}')
            continue
        if not want:
            print(f'{tag}  本回{dw}  答案{ans}  命中{hit}  還沒用到：{unused}')
            continue
        print('=' * 70)
        print(f'{tag}  本回單字 {dw}')
        print(f'  現有答案 {ans}　命中本回 {hit}　還沒用到 {unused}')
        for w in unused: print(f'    {w} = {GL.get(w, "(無中文)")}')
        print('-' * 70)
        print('## ' + ch.rstrip())
