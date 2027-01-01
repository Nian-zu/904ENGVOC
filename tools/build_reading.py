#!/usr/bin/env python3
"""閱讀測驗：tools/reading/passages.txt → docs/reading.json，答案併進 docs/answer-key-extra.json。

題號 79000 起，一篇留 10 個號（第 n 篇的第 k 題＝79000＋n×10＋k）。**只能往後面加新的文章**，不要插在中間或換順序，
不然以前的作答會對到別的題目。答案放在附加題型那個檔案，是因為伺服器本來就會讀它，不用重新部署。
build_extra.py 會重寫那個檔案，所以這支要排在它後面（build.sh 已經排好）。

格式：# 代號 | 類型 | 英文標題 | 中文標題；文章一句一行「英文 || 中文」，~ 開頭是表格的一列（欄位用 | 隔開）；
? 題目、= 答案、- 其他選項（三個）、! 解釋 @答案在第幾句（從 0 算）。
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT, KEY = (os.path.join(ROOT, *p) for p in (('tools', 'reading', 'passages.txt'), ('docs', 'reading.json'), ('docs', 'answer-key-extra.json')))
BASE, END = 79000, 79500   # 79500 以後是聽力（build_listen.py）


def parse(text):
    P, bad = [], []
    for n, ln in enumerate(text.split('\n'), 1):
        ln = ln.rstrip()
        if not ln: continue
        k, t = ln[0], ln[1:].strip()
        if k == '#':
            a = [x.strip() for x in t.split('|')]
            if len(a) != 4: bad.append(f'第 {n} 行：標題要有四欄'); continue
            P.append({'id': a[0], 'kind': a[1], 't': [a[2], a[3]], 'tx': [], 'q': []})
        elif k == '?': P[-1]['q'].append({'q': t, 'o': []})
        elif k == '=': P[-1]['q'][-1]['o'].insert(0, t)
        elif k == '-': P[-1]['q'][-1]['o'].append(t)
        elif k == '!':
            m = re.match(r'(.*?)\s*@(\d+)$', t)
            if not m: bad.append(f'第 {n} 行：解釋後面要寫 @第幾句'); continue
            P[-1]['q'][-1].update(y=m[1], e=int(m[2]))
        else:
            if '||' not in ln: bad.append(f'第 {n} 行：少了中文'); continue
            a, z = [x.strip() for x in ln.split('||')]
            P[-1]['tx'].append([a, z])
    zh = lambda s: bool(re.search(r'[\u4e00-\u9fff]', s))
    seen = set()
    if len(P) > (END - BASE) // 10: bad.append('題號放不下了')
    for n, p in enumerate(P):
        T = f'〈{p["t"][1]}〉'
        if p['id'] in seen: bad.append(T + '代號重複')
        seen.add(p['id'])
        if len(p['tx']) < 3 or not 2 <= len(p['q']) <= 9: bad.append(T + '句子或題目太少')
        for a, z in p['tx']:
            if zh(a) or not zh(z) and not re.search(r'\d', z): bad.append(f'{T}句子的英文或中文不對：{a[:40]}')
        for k, q in enumerate(p['q']):
            if len(q['o']) != 4 or len(set(q['o'])) != 4: bad.append(f'{T}第 {k + 1} 題要有四個不一樣的選項')
            if 'y' not in q or not zh(q['y']): bad.append(f'{T}第 {k + 1} 題沒有解釋')
            elif q['e'] >= len(p['tx']): bad.append(f'{T}第 {k + 1} 題的 @{q["e"]} 超出文章')
            if re.search(r'選項|\([A-D]\)', q.get('y', '')): bad.append(f'{T}第 {k + 1} 題的解釋提到選項字母（選項會洗牌）')
            q['r'] = BASE + n * 10 + k
            q['c'] = (q['r'] * 7 + n) % 4   # 答案放在不同的位置；畫面還會再洗一次牌
            q['o'] = q['o'][1:1 + q['c']] + [q['o'][0]] + q['o'][1 + q['c']:]
    return P, bad


def main():
    P, bad = parse(open(SRC, encoding='utf-8').read())
    if bad: print('\n'.join(bad)); sys.exit(1)
    json.dump({'p': P}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    K = {k: v for k, v in json.load(open(KEY, encoding='utf-8')).items() if not BASE <= int(k) < END}
    for p in P:
        for q in p['q']: K[str(q['r'])] = [q['c'], '', '閱讀']   # 單字那一格留空：填了標題，回憶盒會把它當成一個單字
    json.dump(K, open(KEY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'reading.json：{len(P)} 篇、{sum(len(p["q"]) for p in P)} 題')


if __name__ == '__main__': main()
