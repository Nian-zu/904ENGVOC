#!/usr/bin/env python3
"""把 CSV 選項裡缺中文對照的「變化形」，從原形的中文自動推導出來。

為什麼需要：學生看到的每個選項旁邊都要有中文，所以 csv2word.py 會擋掉查不到
中文的選項。但 gl 只收原形（become 有、becomes 沒有），外部寫回來的題目只要
用到第三人稱單數、過去式或複數，就會整批被擋 —— 一次 3,420 題裡有 219 題卡在
這裡，而那些字的原形明明都在表裡。

做法：用 tools/inflect.py 的 forms() 建反查表（變化形 → 原形），
把缺的那些補進 tools/extra/tb_gloss.json，中文沿用原形的。
推不出原形的會列出來，那才是真的要人工補。

用法：
  python3 tools/derive_gloss.py a.csv b.csv …            # 只看會補什麼
  python3 tools/derive_gloss.py a.csv b.csv … --write    # 真的寫進 tb_gloss.json
"""
import csv, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'extra')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inflect import forms


def load_gl():
    gl = dict(json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8')).get('gl', {}))
    for extra in ('tb_gloss.json', 'u7_gloss.json', 'u9_gloss.json'):
        p = os.path.join(SRC, extra)
        if os.path.exists(p):
            for k, v in json.load(open(p, encoding='utf-8')).items():
                gl.setdefault(k, v)
    return gl


def main(paths, write):
    gl = load_gl()
    # 反查表：變化形 → 原形。原形較短的優先，避免 becomes 被指到別的字。
    rev = {}
    for base in sorted(gl, key=len):
        if not re.fullmatch(r"[A-Za-z][A-Za-z' -]*", base): continue
        lo = base.lower()
        for f in forms(lo):
            rev.setdefault(f, base)
        # 片語動詞只變化第一個字，forms() 不會處理（hang out 產不出 hung out）
        parts = lo.split()
        if len(parts) > 1:
            for f in forms(parts[0]):
                rev.setdefault(' '.join([f] + parts[1:]), base)

    want, unknown = {}, set()
    for path in paths:
        with open(path, encoding='utf-8-sig', newline='') as fh:
            for row in csv.DictReader(fh):
                for k in ('opt1', 'opt2', 'opt3', 'opt4'):
                    o = (row.get(k) or '').strip()
                    if not o or gl.get(o): continue
                    base = rev.get(o.lower())
                    if base and gl.get(base): want[o] = gl[base]
                    else: unknown.add(o)

    print('缺中文的選項：能從原形推導的 %d 個、推不出來的 %d 個' % (len(want), len(unknown)))
    for o, z in sorted(want.items())[:12]:
        print('    %-16s → %s' % (o, z))
    if len(want) > 12: print('    …另有 %d 個' % (len(want) - 12))
    if unknown:
        print('  要人工補進 tb_gloss.json 的：%s' % '、'.join(sorted(unknown)[:30]))

    if write and want:
        p = os.path.join(SRC, 'tb_gloss.json')
        tb = json.load(open(p, encoding='utf-8'))
        added = {o: z for o, z in want.items() if o not in tb}
        tb.update(added)
        json.dump(dict(sorted(tb.items())), open(p, 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
        print('已寫進 tb_gloss.json：新增 %d 筆，共 %d 筆' % (len(added), len(tb)))


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    main(args, '--write' in sys.argv)
