#!/usr/bin/env python3
"""點字查中文用的小字典：docs/dict.json（網頁答完題、第一次點字才下載）。

題庫的單字表（gl）只有課程裡的字，不到五年級就會的 the、clothes、drank 沒有，
但是看不懂句子的學生，卡住的常常就是這些字。這裡補上，兩邊加起來涵蓋題庫句子 96% 以上。
  d：字 → 中文（題庫單字表已經有的不重複放）
  f：不規則變化 → 原形（drank → drink）。規則變化網頁自己去字尾，規則和這裡的 stems() 一樣
  n：人名
  p：字怎麼組成的（tools/dict/parts.txt）
  s：字的故事（tools/dict/story.txt），一定要是單字表裡有的字
要加字：改 tools/dict/basic.txt（字<Tab>中文）或 names.txt，再跑 split_bank.py。
"""
import json, os, re, sys, glob
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from inflect import forms  # noqa: E402

RULES = [(r"'s$|s'$", ''), (r's$', ''), (r'es$', ''), (r'ies$', 'y'), (r'ed$', ''), (r'd$', ''), (r'ied$', 'y'), (r'ing$', ''), (r'ing$', 'e'), (r'([b-df-hj-np-tv-z])\1ed$', r'\1'), (r'([b-df-hj-np-tv-z])\1ing$', r'\1'),
         (r'er$', ''), (r'r$', ''), (r'est$', ''), (r'st$', ''), (r'ier$', 'y'), (r'iest$', 'y'), (r'([b-df-hj-np-tv-z])\1er$', r'\1'), (r'([b-df-hj-np-tv-z])\1est$', r'\1'), (r'ly$', ''), (r'ily$', 'y')]


def stems(w):
    out = [w]
    for a, b in RULES:
        x = re.sub(a, b, w)
        if x != w and len(x) > 1 and x not in out:
            out.append(x)
    return out


def rows(f):
    for l in open(os.path.join(ROOT, 'tools/dict', f), encoding='utf-8'):
        if l.strip() and not l.startswith('#'):
            yield l.rstrip('\n')


def texts():
    b = json.load(open(os.path.join(ROOT, 'docs/bank.json'), encoding='utf-8'))
    for q in b['bank']:
        yield ' '.join([q.get('a') or '', q.get('m') or '', q.get('b') or '', *q['o']])
    for q in json.load(open(os.path.join(ROOT, 'docs/jitian.json'), encoding='utf-8'))['items']:
        yield ' '.join([q.get('a') or '', q.get('b') or '', *[o for o in q['o'] if re.match(r'[A-Za-z]', o)]])
    for f in glob.glob(os.path.join(ROOT, 'docs/cloze/[DJT]*.json')):
        for p in json.load(open(f, encoding='utf-8'))['passages']:
            yield p['text']


def main():
    gl = json.load(open(os.path.join(ROOT, 'docs/bank.json'), encoding='utf-8'))['gl']
    G = {k.lower() for k in gl if not k.startswith('v|')}
    d = {}
    for l in rows('basic.txt'):
        w, z = l.split('\t')
        assert w not in d, f'basic.txt：{w} 重複'
        if w not in G:
            d[w] = z
    for x in json.load(open(os.path.join(ROOT, 'tools/jitian/rs3.json'), encoding='utf-8'))['words'] + json.load(open(os.path.join(ROOT, 'tools/jitian/rs2.json'), encoding='utf-8'))['words']:
        w = x['w'].lower()
        if w not in G and w not in d and re.fullmatch(r"[a-z'-]+", w):
            d[w] = x['zh']
    names = sorted({w for w in rows('names.txt') if w not in G and w not in d})
    know, nm = G | set(d), set(names)
    irr = {}
    for b in sorted(know):
        if re.fullmatch(r'[a-z]{2,}', b):
            for f in forms(b):
                f = f.lower()
                if f not in know and not any(s in know for s in stems(f)):
                    irr.setdefault(f, b)
    C = Counter(w.lower().replace('’', "'").strip("'-") for t in texts() for w in re.findall(r"[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*", t))
    irr = {f: b for f, b in irr.items() if f in C}
    ok = lambda w: w in irr or w in nm or any(s in know or s in irr or s in nm for s in stems(w)) or ('-' in w and all(any(s in know for s in stems(p)) for p in w.split('-') if p))
    miss = [(w, n) for w, n in C.most_common() if not ok(w)]
    parts = {}
    for l in rows('parts.txt'):
        w, p = l.split('|', 1)
        assert w not in parts and all(' ' in x for x in p.split('|')), f'parts.txt：{l}'
        parts[w] = p
    story, wl = {}, {str(x[0] if isinstance(x, list) else x).lower() for d1 in json.load(open(os.path.join(ROOT, 'docs/bank.json'), encoding='utf-8'))['words'] for x in d1} | {q['w'].lower() for q in json.load(open(os.path.join(ROOT, 'docs/jitian.json'), encoding='utf-8'))['items']}
    for l in rows('story.txt'):
        w, t = l.split(' | ', 1)
        assert w not in story and w.lower() in wl and len(t) <= 75, f'story.txt（重複、單字表沒有、或太長）：{l}'
        story[w] = t
    with open(os.path.join(ROOT, 'docs/dict.json'), 'w', encoding='utf-8') as f:
        json.dump({'d': d, 'f': irr, 'n': ' '.join(names), 'p': parts, 's': story}, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    return len(d), 1 - sum(n for _, n in miss) / sum(C.values()), miss


if __name__ == '__main__':
    n, cov, miss = main()
    print(f"dict.json {os.path.getsize(os.path.join(ROOT, 'docs/dict.json')) / 1024:.0f} KB，補了 {n} 個字，句子裡的字查得到 {cov:.1%}")
    if '-v' in sys.argv:
        print(' '.join(f'{w}:{c}' for w, c in miss[:500]))
