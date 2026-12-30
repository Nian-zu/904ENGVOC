#!/usr/bin/env python3
"""最後一關：把已經做好的題目改句子、改詳解、換誘答（題號和答案位置不變）。

來源 tools/review/patches/*.json，每一筆：
  {"key": "空格前|答案|空格後"（改之前的樣子）, "a": 新的空格前, "b": 新的空格後, "z": 新的中文, "y": 新的詳解, "yc": …, "tc": …, "ans": 正確選項的新文字（只給中文選項用）, "o": {舊誘答: 新誘答，或是一串備案}}
"k" 是題型，沒寫就是動詞題（verb）。沒寫的欄位照舊。同一句如果在題庫裡出現兩次，兩題都會改。

為什麼要有這一支（2026-12-30）：動詞題有一批「文法上兩個選項都對」的句子，例如
He ____ my name from across the street.（shouted／shouts 都通），學生只能用猜的，詳解又說「敘述已發生的事」。
題目散在 bank_base.json、u5／u6 好幾個來源，題號又是照原來的句子記的；在這裡統一改，題號才不會跑掉。
"""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import inflect

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BANK = os.path.join(ROOT, 'docs', 'bank.json')


def norm(k): return re.sub(r'  +', ' ', re.sub(r"\s+(?=[.,!?;:]|['’]s\b)", '', k)).lower()   # 標點、大小寫是最後才整理的，比對的時候不看這兩樣
def key(q): return norm('%s|%s|%s' % (q.get('a', ''), q['o'][q['c']], q.get('b', '')))


# 節日、捷運這些字，單字表是小寫，放進句子要大寫（The mrt runs… 學生會以為可以這樣寫）
PROPER = {'easter': 'Easter', 'halloween': 'Halloween', 'mrt': 'MRT', 'new year': 'New Year', 'christmas': 'Christmas', 'internet': 'Internet'}


def p_noun(x, bank):   # 這個字在題目裡是當名詞的複數，還是動詞加 s：看同一題答案前面是不是 he／always 這種
    q = next(q for q in bank if x in q['o']); return not re.search(r'\b(he|she|it|always|often|usually|never|father|mother) $', q.get('a', ''), re.I)


def tidy(bank):   # 每一題都做，跟內容無關：標點前面多的空格、空格在句首的時候選項要大寫。答案位置不動
    n = 0
    for q in bank:
        was = json.dumps(q, ensure_ascii=False)
        if q.get('m') is None and isinstance(q.get('b'), str): q['b'] = re.sub(r'^  +', ' ', re.sub(r"^\s+(?=[.,;:!?]|['’]s\b)", '', q['b']))
        if q['k'] in ('word', 'prep', 'verb') and q.get('m') is None:
            q['o'] = [PROPER.get(x, x) for x in q['o']]
            a = q.get('a', '')
            if not a.strip() or re.search(r'(?<![A-Z.]{3})[.!?]["”]?\s*$', a): q['o'] = [x[:1].upper() + x[1:] for x in q['o']]
        m = re.match(r'句中有 ([A-Za-z][^，]*?)，', q.get('y') or '')   # 詳解引用句子裡的字，大小寫照句子（when i was → when I was）
        if m and m.group(1) not in (t := q.get('a', '') + ' ' + q.get('b', '')):
            i = t.lower().find(m.group(1).lower())
            if i >= 0: q['y'] = q['y'].replace(m.group(1), t[i:i + len(m.group(1))], 1)
        # 為了讓時態只有一個答案，很多句子後面補了 yesterday，中文也要有「昨天」
        z = q.get('z') or ''
        if q['k'] == 'verb' and z and re.search(r'\byesterday\b', q.get('b', '')) and '昨' not in z: q['z'] = '昨天' + (' ' if re.match(r'[A-Za-z]', z) else '') + z
        # 縮寫要拆開講：學生在句子裡找不到 will，看到「be 動詞（'m）」也不知道在說什麼
        y, a = q.get('y') or '', q.get('a', '')
        if (c := re.search(r"\b(\w+)['’]ll\b[^.!?]*$", a)) and '助動詞 will，' in y and not re.search(r'\bwill\b', a, re.I): q['y'] = y.replace('助動詞 will，', f"助動詞 will（{c.group(0).split()[0]}＝{c.group(1)} will），", 1)
        if (c := re.search(r"be 動詞（['’](m|re|s)）", y)) and (e := re.search(r"\b(\w+)['’]" + c.group(1) + r"\b(?!.*['’]" + c.group(1) + r"\b)", a)): q['y'] = y.replace(c.group(0), f"be 動詞（{e.group(0)}＝{e.group(1)} {dict(m='am', re='are', s='is')[c.group(1)]}）", 1)
        n += was != json.dumps(q, ensure_ascii=False)
    return n


def main():
    d = json.load(open(BANK, encoding='utf-8')); bank = d['bank']; gl = d['gl']; pairs = isinstance(gl, list); G = dict(gl) if pairs else gl
    P = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'tools', 'review', 'patches', '*.json'))):
        for p in json.load(open(f, encoding='utf-8')):
            assert norm(p['key']) not in P, '同一句改兩次：' + p['key']
            P[norm(p['key'])] = p
    hit = set(); n = 0
    for q in bank:
        p = P.get(key(q))
        if not p or q['k'] != p.get('k', 'verb'): continue   # 同一句常常也有單字題版本（誘答不一樣），那一題不動
        hit.add(norm(p['key'])); n += 1; w0 = q['o'][q['c']]
        for f in ('a', 'b', 'z', 'y', 'yc', 'tc', 'x', 'm'):
            if f in p:
                if p[f] == '': q.pop(f, None)
                else: q[f] = p[f]
        for old, new in p.get('o', {}).items():
            old = next((x for x in q['o'] if x.lower() == old.lower()), None)
            if old is None: continue   # 同一句的另一個版本，本來就沒有這個誘答
            new = next(n for n in (new if isinstance(new, list) else [new]) if n not in q['o']); q['o'][q['o'].index(old)] = new
            if q['k'] == 'verb': G.setdefault('v|%s|%s' % (q['w'], new), inflect.form_label(q['w'], new) or G.get(new, ''))
        assert q['o'][q['c']] == w0
        if 'ans' in p: q['o'][q['c']] = p['ans']   # 一字多義、片語：正確選項的中文寫得更貼切
    miss = set(P) - hit
    if miss: sys.exit('對不到的句子（來源改過了？）：\n' + '\n'.join(sorted(miss)[:20]))
    t = tidy(bank)
    for q in bank:   # 大寫的選項也要查得到中文
        for x in q['o']:
            if q['k'] not in ('word', 'prep') or x in G: continue
            if x.lower() in G: G[x] = G[x.lower()]; continue
            for b in (x[:-1], x[:-2], x[:-3] + 'y'):   # 換成複數、第三人稱的字：照原來的字寫中文
                if not x.endswith('s') or b not in G: continue
                gn = re.search(r'\(n\.\)[^(]*', G[b]); gv = re.search(r'\(v\.\)[^(]*', G[b])
                if gn or gv: G[x] = gn.group(0).rstrip('； ') + '（複數）' if gn and p_noun(x, bank) else (gv or gn).group(0).rstrip('； '); break
    G.setdefault('nodded', '(v.) 點頭')
    if pairs: d['gl'] = [[k, v] for k, v in G.items()] if len(G) != len(gl) else gl
    json.dump(d, open(BANK, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('patch_items：改了 %d 題（%d 句）；標點、大小寫整理了 %d 題' % (n, len(P), t))


if __name__ == '__main__': main()
