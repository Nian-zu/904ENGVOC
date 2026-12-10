#!/usr/bin/env python3
"""幫單字句子題挑誘答。

出 u9 單字題時，四個選項都必須在題庫的單字中文對照表（gl）裡查得到，
而且最好同詞類 —— 不同詞類的誘答學生用詞性就排除掉了，等於白給。
手動挑很慢，所以這支直接列出候選。

用法：
  python3 tools/distractors.py mango tooth although      # 查幾個字
  python3 tools/distractors.py --thin 24                 # 列出句子數最少的 N 個字＋候選誘答
  python3 tools/distractors.py --thin 24 --skip 48       # 跳過前 48 個（分批用）
"""
import json, os, re, sys, random, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load():
    B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    gl = dict(B.get('gl', {}))
    for f in ('tb_gloss.json', 'u7_gloss.json', 'u9_gloss.json'):
        p = os.path.join(ROOT, 'tools', 'extra', f)
        if os.path.exists(p):
            gl.update(json.load(open(p, encoding='utf-8')))
    daily = {w.lower() for ws in B['words'] for w in ws}
    per = collections.defaultdict(set)
    for q in B['bank']:
        w = str(q.get('w') or '').lower()
        if w:
            per[w].add(q.get('g'))
    return B, gl, daily, {w: len(g) for w, g in per.items()}


def pos_of(g):
    return set(re.findall(r'\((n|v|adj|adv|prep|conj|pron)\.\)', g or ''))


def main():
    B, gl, daily, cnt = load()
    # 只用「每日清單裡、查得到中文、單一個英文字」的字當誘答池
    pool = [w for w in daily if gl.get(w) and re.fullmatch(r"[a-z][a-z'-]*", w)]
    bypos = collections.defaultdict(list)
    for w in pool:
        for p in pos_of(gl[w]):
            bypos[p].append(w)
    args = sys.argv[1:]
    if '--thin' in args:
        n = int(args[args.index('--thin') + 1])
        skip = int(args[args.index('--skip') + 1]) if '--skip' in args else 0
        words = [w for w, _ in sorted(((w, c) for w, c in cnt.items() if w in daily),
                                      key=lambda x: (x[1], x[0]))][skip:skip + n]
    else:
        words = [a.lower() for a in args if not a.startswith('--')]
    for w in words:
        g = gl.get(w, '')
        ps = pos_of(g) or {'n'}
        cand = []
        for p in ps:
            cand += bypos.get(p, [])
        cand = [c for c in dict.fromkeys(cand) if c != w and abs(len(c) - len(w)) <= 5]
        random.Random(w).shuffle(cand)
        print(f'{w}  [{cnt.get(w, 0)} 句]  {g}')
        print('   誘答候選：', ' '.join(cand[:14]))


if __name__ == '__main__':
    main()
