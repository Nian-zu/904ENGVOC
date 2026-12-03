#!/usr/bin/env python3
"""把現有的 D<N>.txt 轉回 CSV，用來產生給外部 AI 看的格式範例。
用法：python3 tools/cloze/txt2csv.py D60 [-o out.csv] [--limit 3]
題材欄依配額順序推定（1-6 時事、7-12 科普、13-18 運動、19-22 社會、23-26 韓團、27-28 笑話、29-30 自由）。"""
import csv, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CL = os.path.join(ROOT, 'tools', 'cloze')
COLS = (['unit', 'no', 'topic', 'title', 'body'] + [f'exp{i}' for i in range(1, 6)]
        + [f'gl{i}' for i in range(1, 6)] + ['zh', 'src1', 'src2'])
ORDER = ['時事'] * 6 + ['科普'] * 6 + ['運動'] * 6 + ['社會'] * 4 + ['韓團'] * 4 + ['笑話'] * 2 + ['自由'] * 2


def srcmap(unit):
    m = {}
    p = os.path.join(CL, 'sources.md')
    if os.path.exists(p):
        for ln in open(p, encoding='utf-8'):
            mm = re.match(r'^(' + unit + r')-(\d+) [^：]*：(\S+)；(\S+)\s*$', ln)
            if mm: m[int(mm.group(2))] = (mm.group(3), mm.group(4))
    return m


def main():
    unit = sys.argv[1]
    out = sys.argv[sys.argv.index('-o') + 1] if '-o' in sys.argv else os.path.join(CL, unit + '.csv')
    lim = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 99
    sm = srcmap(unit)
    text = open(os.path.join(CL, unit + '.txt'), encoding='utf-8').read()
    w = csv.writer(open(out, 'w', encoding='utf-8-sig', newline=''))
    w.writerow(COLS)
    n = 0
    for i, ch in enumerate(re.split(r'^## ', text, flags=re.M)[1:], 1):
        if i > lim: break
        ls = [l for l in ch.split('\n') if l.strip()]
        title = ls[0].strip()
        body = ' '.join(l for l in ls[1:] if l[0] not in '>+=')
        exps = [re.sub(r'^> \d+ ', '', l) for l in ls if l.startswith('> ')]
        gls = [l[2:] for l in ls if l.startswith('+ ')]
        zh = next((l[2:] for l in ls if l.startswith('= ')), '')
        s = sm.get(i, ('', ''))
        w.writerow([unit, i, ORDER[i - 1], title, body] + (exps + [''] * 5)[:5]
                   + (gls + [''] * 5)[:5] + [zh, s[0], s[1]])
        n += 1
    print(f'寫出 {out}（{n} 列）')


if __name__ == '__main__':
    main()
