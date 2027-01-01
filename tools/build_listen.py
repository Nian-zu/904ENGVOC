#!/usr/bin/env python3
"""聽力測驗：tools/listening/items.txt → docs/listen.json，答案併進 docs/answer-key-extra.json（跟 build_reading.py 一樣，不用部署）。

題號 79500 起，照順序一題一個。**只能往後面加**，不要插在中間或換順序。會考的聽力是三個選項，這裡也是。
格式：# 1／2／3（1＝辨識句意、2＝基本問答、3＝言談理解）；> 說的話 || 中文（第 3 種用 W:、M: 開頭）；? 題目（第 3 種才有）；= 答案、- 其他兩個；! 解釋。
聲音是瀏覽器唸的，沒有錄音檔，所以不要考聽起來一模一樣的字。
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT, KEY = (os.path.join(ROOT, *p) for p in (('tools', 'listening', 'items.txt'), ('docs', 'listen.json'), ('docs', 'answer-key-extra.json')))
BASE, END = 79500, 80000


def parse(text):
    P, bad = [], []
    for n, ln in enumerate(text.split('\n'), 1):
        ln = ln.strip()
        if not ln: continue
        k, t = ln[0], ln[1:].strip()
        if k == '#': P.append({'p': int(t), 's': [], 'o': []})
        elif k == '>':
            if '||' not in t: bad.append(f'第 {n} 行：少了中文'); continue
            P[-1]['s'].append([x.strip() for x in t.split('||')])
        elif k == '?': P[-1]['q'] = t
        elif k == '=': P[-1]['o'].insert(0, t)
        elif k == '-': P[-1]['o'].append(t)
        elif k == '!': P[-1]['y'] = t
        else: bad.append(f'第 {n} 行看不懂：{ln[:30]}')
    zh = lambda s: bool(re.search(r'[\u4e00-\u9fff]', s)); seen = set()
    for n, q in enumerate(P):
        T = f'第 {n + 1} 題（{(q["s"] or [["?"]])[0][0][:30]}）'
        if q['p'] not in (1, 2, 3) or not q['s']: bad.append(T + '種類或句子不對'); continue
        if len(q['o']) != 3 or len(set(q['o'])) != 3: bad.append(T + '要有三個不一樣的選項')
        if (q['p'] == 3) != ('q' in q): bad.append(T + '言談理解才有題目')
        if not zh(q.get('y', '')) or re.search(r'選項|\([A-D]\)', q.get('y', '')): bad.append(T + '沒有解釋，或解釋提到選項字母')
        for a, z in q['s']:
            if zh(a) or not zh(z): bad.append(T + '英文或中文不對')
            if (q['p'] == 3) != bool(re.match(r'[WM]: ', a)): bad.append(T + '言談理解每一句要用 W: 或 M: 開頭')
        k = tuple(a for a, _ in q['s'])
        if k in seen: bad.append(T + '重複')
        seen.add(k)
        q['r'] = BASE + n
        q['c'] = (q['r'] * 5 + n // 3) % 3
        q['o'] = q['o'][1:1 + q['c']] + [q['o'][0]] + q['o'][1 + q['c']:]
    if len(P) > END - BASE: bad.append('題號放不下了')
    return P, bad


def main():
    P, bad = parse(open(SRC, encoding='utf-8').read())
    if bad: print('\n'.join(bad)); sys.exit(1)
    json.dump({'q': P}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    K = {k: v for k, v in json.load(open(KEY, encoding='utf-8')).items() if not BASE <= int(k) < END}
    for q in P: K[str(q['r'])] = [q['c'], '', '聽力']
    json.dump(K, open(KEY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'listen.json：{len(P)} 題（' + '、'.join(f'{t} {sum(q["p"] == i for q in P)}' for i, t in ((1, '辨識句意'), (2, '基本問答'), (3, '言談理解'))) + '）')


if __name__ == '__main__': main()
