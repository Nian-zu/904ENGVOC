# -*- coding: utf-8 -*-
"""parse_doc.py 的輸出 → 題庫格式的待補檔（tools/kaoti/pending.json）。

這一步只做「機械上做得到」的事：正規化標點、切 a／b、對答案、去重、帶出處。
還缺的是要人／模型寫的內容：z（全文翻譯）和 x（三段詳解），
x[0] 有出版社詳解的就先填進去。
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TYPO = {'\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"',
        '\uff1a': ': ', '\uff1b': '; ', '\u2013': '-', '\u2014': '-', '\u00a0': ' '}

def fix(s):
    """英文題幹裡不能留全形標點 —— 題庫 25,823 題一個都沒有。"""
    for k, v in TYPO.items(): s = s.replace(k, v)
    return re.sub(r'[ \t]+', ' ', s).strip()

def key(a, b):
    return re.sub(r'[^a-z]', '', (a + b).lower())[:70]

def main(src, out):
    q = json.load(open(src, encoding='utf-8'))
    bank = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    have = {key(fix(c['a']), fix(c['b'])) for c in bank['bank'] if c['k'] == 'cap'}
    seen, outq, skip = set(), [], {'已在題庫': 0, '檔案間重複': 0, '空格不只一個': 0}
    for x in q:
        s = fix(re.sub(r'【[^】]*】', '', x['stem']))
        if s.count('＿＿') != 1: skip['空格不只一個'] += 1; continue
        a, b = s.split('＿＿', 1)
        k = key(a, b)
        if k in have: skip['已在題庫'] += 1; continue
        if k in seen: skip['檔案間重複'] += 1; continue
        seen.add(k)
        yr = re.sub(r'\D', '', x['src'] or '')[:3]
        outq.append({
            'a': a + (' ' if a and not a.endswith(' ') else ''),
            'b': (' ' if b and not b.startswith((' ', ',', '.', '?', '!', ';', ':', "'")) else '') + b,
            'o': [fix(o) for o in x['opts']],
            'c': ord(x['ans']) - 65,
            'w': fix(x['opts'][ord(x['ans']) - 65]),
            't': yr or ('基測' if x['file'] == 'd1' else ''),
            'p': (x['topic'].split(' ', 1)[1] if x['topic'] else '字彙'),
            'z': '',                      # 待補：全文翻譯
            'x': [x['why'], '', ''],      # 待補：x[1] 其他選項、x[2] 觀念
            'src_file': x['file'], 'src_n': x['n'],
        })
    json.dump(outq, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('待補 %d 題；排除 %s' % (len(outq), skip))
    print('  已有出版社詳解（x[0] 先填好）：%d 題' % sum(1 for y in outq if y['x'][0].strip()))
    print('  還要補 z（全文翻譯）：%d 題；補 x[1]／x[2]：%d 題' % (len(outq), len(outq)))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
