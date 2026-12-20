#!/usr/bin/env python3
"""寂天 Ready for Reading Success 3 單字題（題型代碼 k = 'jt'）。

來源：tools/jitian/rs3.json（由老師給的單字表 xlsx 轉出：50 個單元、775 個字）
每個字出兩題：
  j = 'e'  英翻中：看英文（＋詞性）選中文意思
  j = 'c'  中翻英：看中文（＋詞性）選英文
同一個字的兩題 g 相同，一次測驗只會抽到其中一題。

誘答（鑑別度）：
  1. 先放一個「長得像」的字（拼字只差一兩個字母，如 adopt／adapt、alive／alike，或同字根不同詞性，如 difficult／difficulty），
     專門分辨「看過但沒記清楚」的學生；
  2. 其餘用同一單元、相近單元、同詞性的字（同主題、詞性一樣，不能靠詞性猜）；
  意思有任何重疊（共用兩個字或同一個漢字）的不用，避免出現兩個答案。
  已經編號的題目，正確答案的位置（c）沿用舊的答案檔，換誘答不影響計分。

題號：從 50000 開始，記在 tools/jitian_ids.json，已編過的永不改變。
輸出：docs/jitian.json（題目）、docs/answer-key-jt.json（{題號: [答案位置, 字, 'U12']}，給 Apps Script 重新計分）。
"""
import json, os, re, random, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'jitian', 'rs3.json')
OUT = os.path.join(ROOT, 'docs', 'jitian.json')
KEY = os.path.join(ROOT, 'docs', 'answer-key-jt.json')
IDS = os.path.join(ROOT, 'tools', 'jitian_ids.json')
BASE = 50000


def clean(zh):
    """把三態、搭配詞、複數形等補充說明拆出來，題目只放意思。"""
    notes = []
    def grab(m):
        notes.append(re.sub(r'\s+', ' ', m.group(1)).strip())
        return ''
    zh = re.sub(r'[（(]\s*(動詞三態\s*[:：][^)）]*)[)）]', grab, zh)
    zh = re.sub(r'[（(]\s*(\+[^)）]*)[)）]', grab, zh)
    zh = re.sub(r'[（(]\s*([A-Za-z]+\s*的複數形)[)）]', grab, zh)
    zh = re.sub(r'\s*；\s*', '；', zh).strip(' ；')
    # 一個字兩種詞性寫在一起（帳戶；記述(v.)解釋）：中間加分隔
    zh = re.sub(r'(?<=\S)\s*\(((?:n|v|a|adv|prep|conj|pron)\.)\)\s*', r' ｜ (\1) ', zh)
    zh = re.sub(r'\s*/\s*', '/', zh)
    return zh, '；'.join(n.replace('動詞三態 ：', '動詞三態：').replace('動詞三態： ', '動詞三態：') for n in notes)


def group(p):
    p = p.strip('()').split('/')[0].rstrip('.')
    return {'n': 'n', 'v': 'v', 'a': 'a', 'adv': 'adv', 'phr': 'phr'}.get(p, 'x')


def parts(zh):
    z = re.sub(r'[（(][^)）]*[)）]', '', zh)
    return [x.replace('的', '').replace('地', '').replace('…', '').strip() for x in re.split(r'[；/，、]', z) if x.strip()]


def han(zh):
    return set(re.findall(r'[一-鿿]', re.sub(r'[（(][^)）]*[)）]', '', zh))) - set('的地之一')


def close(a, b):
    """兩個中文意思是否太像（會變成兩個答案）"""
    if a == b: return True
    for x in parts(a):
        for y in parts(b):
            if not x or not y: continue
            if x in y or y in x: return True
            if any(x[i:i + 2] in y for i in range(len(x) - 1)): return True
    return bool(han(a) & han(b))


def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def lookalike(a, b):
    a, b = a.lower(), b.lower()
    if a == b or ' ' in a or ' ' in b or len(a) < 4 or len(b) < 4: return False
    if (a.startswith(b) or b.startswith(a)) and min(len(a), len(b)) >= 5: return True   # 同字根：difficult／difficulty
    return lev(a, b) <= 2 and (a[:2] == b[:2] or a[-3:] == b[-3:])


def main():
    src = json.load(open(SRC, encoding='utf-8'))
    oldkey = json.load(open(KEY, encoding='utf-8')) if os.path.exists(KEY) else {}
    ids = json.load(open(IDS, encoding='utf-8')) if os.path.exists(IDS) else {}
    nxt = max([BASE - 1] + list(ids.values())) + 1
    W = []
    for x in src['words']:
        zh, note = clean(x['zh'])
        W.append(dict(x, zh=zh, nt=note, gp=group(x['p'])))
    items, key = [], {}

    def cands(x):
        """候選誘答：同單元 → 前後 2 單元 → 前後 6 單元 → 全部；同詞性優先"""
        out, seen = [], {x['w'].lower()}
        for rng in (0, 2, 6, 99):
            for same_pos in (True, False):
                for y in W:
                    if y['w'].lower() in seen or abs(y['u'] - x['u']) > rng: continue
                    if same_pos and y['gp'] != x['gp']: continue
                    if not same_pos and (x['gp'] == 'phr') != (y['gp'] == 'phr'): continue   # 片語配片語
                    seen.add(y['w'].lower()); out.append((rng, same_pos, y))
        return out

    for x in W:
        for j in ('e', 'c'):
            sid = f"jt|{x['u']}|{x['n']}|{x['w']}|{j}"
            if sid not in ids:
                ids[sid] = nxt; nxt += 1
            i = ids[sid]
            rnd = random.Random(sid)
            pool = cands(x)
            # 每一層內隨機，但層與層保持順序
            tiers = {}
            for t in pool: tiers.setdefault((t[0], t[1]), []).append(t[2])
            chosen = []
            looks = [y for y in W if lookalike(x['w'], y['w']) and not close(y['zh'], x['zh'])]
            looks.sort(key=lambda y: (y['gp'] != x['gp'], abs(y['u'] - x['u']), rnd.random()))
            if looks: chosen.append(looks[0])
            for k in sorted(tiers, key=lambda k: (not k[1], k[0])):
                ys = tiers[k][:]; rnd.shuffle(ys)
                for y in ys:
                    if len(chosen) == 3: break
                    if close(y['zh'], x['zh']) or any(close(y['zh'], z['zh']) or y['w'].lower() == z['w'].lower() for z in chosen): continue
                    if j == 'c' and any(y['w'].lower() == z['w'].lower() for z in chosen): continue
                    chosen.append(y)
                if len(chosen) == 3: break
            assert len(chosen) == 3, x
            rnd.shuffle(chosen)
            c = oldkey[str(i)][0] if str(i) in oldkey else rnd.randrange(4)
            opts = chosen[:c] + [x] + chosen[c:]
            q = {'k': 'jt', 'j': j, 'u': x['u'], 'w': x['w'], 'p': x['p'], 'zh': x['zh'], 'r': i, 'g': f"jt{x['u']}-{x['n']}",
                 'c': c, 'o': [y['zh'] if j == 'e' else y['w'] for y in opts], 'oz': [y['w'] if j == 'e' else y['zh'] for y in opts]}
            if x['nt']: q['nt'] = x['nt']
            if x['lv'] in ('1', '2'): q['lv'] = int(x['lv'])
            items.append(q)
            key[str(i)] = [c, x['w'], 'U%d' % x['u']]
    # ---------- 例句選擇題（j = 's'）：tools/jitian/sentences.txt，句子與誘答人工編寫 ----------
    # 誘答可以用的字：SR3 的 775 字，加上 SR2（如果 tools/jitian/rs2.json 存在）。
    # 老師的指示是「SR2 當題幹或選項」—— 所以 SR2 只當誘答和句子裡的字，
    # 不會變成被考的答案（答案一定是 SR3 的字，由上面 (單元, 單字) 的比對保證）。
    # 加 SR2 是為了把誘答池從 775 字擴大：同詞性、意思不重疊的誘答最難找，
    # 池子大一倍，出題品質才拉得起來。
    byw = {}
    for x in W: byw.setdefault(x['w'].lower(), x)      # SR3 優先
    rs2p = os.path.join(ROOT, 'tools', 'jitian', 'rs2.json')
    n2 = 0
    if os.path.exists(rs2p):
        for x in json.load(open(rs2p, encoding='utf-8'))['words']:
            if byw.setdefault(x['w'].lower(), x) is x: n2 += 1
        print('誘答池：SR3 %d 字 ＋ SR2 %d 字（SR2 只當誘答，不當答案）' % (len(W), n2))
    nsent = 0
    seen_s = {}      # (單元, 單字) → 已經讀到第幾句
    for line in open(os.path.join(ROOT, 'tools', 'jitian', 'sentences.txt'), encoding='utf-8'):
        line = line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        u, w, sent, ans, ds, zh = line.split('|')
        x = next((y for y in W if y['u'] == int(u) and y['w'] == w), None)
        assert x, ('找不到單字', u, w)
        assert sent.count('___') == 1, sent
        opts = [(ans, w)]
        for d in ds.split(','):
            f, _, base = d.partition('=')
            base = base or f
            assert base.lower() in byw, ('誘答不在單字表', base)
            assert f.lower() != ans.lower(), line
            opts.append((f, base))
        assert len(opts) == 4, line
        # 一個字可以有好幾句例句，所以題號要帶序號。第一句沿用舊的 sid（不帶序號），
        # 已經編過的題號才不會變動、歷史成績才算得對；第二句之後才加 -2、-3…
        # 原本 sid 不帶序號，同一個字的第二句會拿到同一個題號，答案檔只記得其中一句，
        # 另一句就會算錯 —— 委外補例句之前一定要先修這裡。
        seen_s[(x['u'], x['w'])] = seen_s.get((x['u'], x['w']), 0) + 1
        nth = seen_s[(x['u'], x['w'])]
        sid = f"jt|{x['u']}|{x['n']}|{x['w']}|s" + ('' if nth == 1 else f'-{nth}')
        if sid not in ids:
            ids[sid] = nxt; nxt += 1
        i = ids[sid]
        order = list(range(4)); random.Random(sid).shuffle(order)
        o = [opts[k] for k in order]
        c = order.index(0)
        a, b = sent.split('___')
        q = {'k': 'jt', 'j': 's', 'u': x['u'], 'w': x['w'], 'p': x['p'], 'zh': x['zh'], 'r': i, 'g': f"jt{x['u']}-{x['n']}",
             'a': a, 'b': b, 'z': zh, 'c': c, 'o': [f for f, _ in o],
             'oz': [byw[base.lower()]['w'] + ' ' + byw[base.lower()]['zh'] if f.lower() != byw[base.lower()]['w'].lower() else byw[base.lower()]['zh'] for f, base in o]}
        if x['nt']: q['nt'] = x['nt']
        items.append(q); nsent += 1
        key[str(i)] = [c, x['w'], 'U%d' % x['u']]
    print('例句選擇題', nsent, '題')

    # ---------- 單字＋文法題（j = 'g'）：tools/jitian/grammar.txt ----------
    # 和例句題的差別：四個選項全部是「同一個字」的不同形式，考文法不考字義。
    # 所以選項旁邊不能標字義（四個都一樣），要標「這是哪一個形式」——
    # 標籤由 gram_label() 依詞性推導，標不出來就留空白，絕不標錯誤導學生。
    # 檔案裡的「文法點」是這一題要教的觀念（在這個句子裡的用法，例如「被動語態」），
    # 和選項標籤的「形式名稱」（例如「過去分詞」）是互補的兩件事，不要混為一談。
    gp_path = os.path.join(ROOT, 'tools', 'jitian', 'grammar.txt')
    ngram = 0
    if os.path.exists(gp_path):
        sys.path.insert(0, os.path.join(ROOT, 'tools', 'jitian'))
        from gram_label import gram_label
        seen_g = {}
        for line in open(gp_path, encoding='utf-8'):
            line = line.rstrip('\n')
            if not line.strip() or line.lstrip().startswith('#'): continue
            u, w, sent, ans, ds, zh, gp = line.split('|')
            x = next((y for y in W if y['u'] == int(u) and y['w'] == w), None)
            assert x, ('找不到單字', u, w)
            assert sent.count('___') == 1, sent
            opts = [ans] + [d.strip().partition('=')[0] for d in ds.split(',')]
            assert len(opts) == 4, line
            assert len({o.lower() for o in opts}) == 4, ('選項重複', line)
            seen_g[(x['u'], x['w'])] = seen_g.get((x['u'], x['w']), 0) + 1
            nth = seen_g[(x['u'], x['w'])]
            sid = f"jt|{x['u']}|{x['n']}|{x['w']}|g" + ('' if nth == 1 else f'-{nth}')
            if sid not in ids:
                ids[sid] = nxt; nxt += 1
            i = ids[sid]
            order = list(range(4)); random.Random(sid).shuffle(order)
            o = [opts[k] for k in order]
            c = order.index(0)
            a_, b_ = sent.split('___')
            q = {'k': 'jt', 'j': 'g', 'u': x['u'], 'w': x['w'], 'p': x['p'], 'zh': x['zh'],
                 'r': i, 'g': f"jt{x['u']}-{x['n']}", 'a': a_, 'b': b_, 'z': zh, 'c': c,
                 'o': o, 'oz': [gram_label(x['w'], x['p'], f) for f in o], 'gp': gp.strip()}
            items.append(q); ngram += 1
            key[str(i)] = [c, x['w'], 'U%d' % x['u']]
        print('單字＋文法題', ngram, '題')
    json.dump({'book': src['book'], 'units': src['units'], 'items': items}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(key, open(KEY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(ids, open(IDS, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print('寂天題目', len(items), '題，', len(W), '個字')


if __name__ == '__main__':
    main()
