#!/usr/bin/env python3
"""把 docs/bank.json 拆成 meta.json（頁面一開就要）＋ items.json（題目本體，背景載）。

學生開頁時只需要 labels／themes／words／days／gl／more 就能把範圍、天數格子畫出來，
題目本體（bank，約 5 MB）可以等背景載完再開放「開始測驗」。
兩個檔案帶同一個 v（bank 的 sha1 前 12 碼），對不起來時網頁會退回整包 bank.json。

每次有腳本改過 docs/bank.json 之後都要再跑一次這支。改過 avatar.js 或 avatar-items.json 也要（見 stamp）。
"""
import hashlib, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, 'docs')
META_KEYS = ['labels', 'themes', 'words', 'days', 'gl', 'more']


def stamp(files=('avatar.js', 'avatar-items.json')):
    """index.html 載入 avatar.js 時帶內容指紋（?v=…），改過圖就換一個網址。
    不帶的話，剛推上線的 10 分鐘內瀏覽器會拿到新網頁＋舊圖，新功能一按就壞（2026-12-23 在線上看到的）。"""
    h = hashlib.sha1()
    for f in files:
        h.update(open(os.path.join(DOCS, f), 'rb').read())
    return h.hexdigest()[:8]


def page_ver(html, v):
    """網頁本身（把 PGV 那一格清掉再算）＋題庫的版本"""
    return hashlib.sha1((re.sub(r"const PGV = '\w+'", "const PGV = ''", html) + v).encode('utf-8')).hexdigest()[:8]


CHUNK = 10   # 一個檔案放幾天


def gkey(q):
    return re.sub(r'[^a-z]', '', (q.get('a', '') + q.get('b', '')).lower())


def chunks(bank, v):
    """題目照天數切開（docs/items/0.json 是最前面十天）。學生只用得到今天以前的，先載那幾個就能開始，其他背景再載。
    i：[第幾題開始, 連續幾題, 哪一天, …]，所以題目裡不用再寫 d；g（同一句的代號）算得出來的也拿掉，網頁的 itPut 會補回來"""
    out = {}
    for n, q in enumerate(bank):
        r, qs = out.setdefault(q['d'] // CHUNK, ([], []))
        if r and r[-3] + r[-2] == n and r[-1] == q['d']: r[-2] += 1
        else: r += [n, 1, q['d']]
        x = {k: y for k, y in q.items() if k != 'd'}
        if x.get('g') == 'x%s' % x.get('r'): del x['g']
        elif 'r' not in x and x.get('g') == gkey(x): del x['g']
        qs.append(x)
    return {k: {'v': v, 'i': r, 'q': qs} for k, (r, qs) in out.items()}


def unchunk(files, n):
    """拼回來，跟網頁的 itPut 一樣的規則。check_bank.py 用它確認切開的和原本的一字不差"""
    bank = [None] * n
    for c in files:
        k = 0
        for a in range(0, len(c['i']), 3):
            s, m, d = c['i'][a:a + 3]
            for j in range(m):
                q = dict(c['q'][k]); k += 1; q['d'] = d
                if 'g' not in q: q['g'] = 'x%d' % q['r'] if 'r' in q else gkey(q)
                bank[s + j] = q
    return bank


def dayz(L):
    """一天有哪幾題：排序後記「跟前一段隔幾題、連續幾題」，壓縮後 173 KB → 58 KB。題目本來就會洗牌，順序沒有用到"""
    o, p = [], 0
    for i in sorted(L):
        if o and i == p: o[-1] += 1
        else: o += [i - p, 1]
        p = i + 1
    return o


def main():
    src = os.path.join(DOCS, 'bank.json')
    d = json.load(open(src, encoding='utf-8'))
    bank = d['bank']
    blob = json.dumps(bank, ensure_ascii=False, separators=(',', ':'))
    v = hashlib.sha1(blob.encode('utf-8')).hexdigest()[:12]

    meta = {'v': v, 'n': len(bank), 'ch': CHUNK}   # n 一共幾題、ch 一個檔案幾天：網頁要先知道才能照天數載
    for k in META_KEYS:
        if k in d:
            meta[k] = d[k]
    extra = [k for k in d if k not in META_KEYS and k != 'bank']
    for k in extra:                     # 以後多出來的小欄位也一起放進 meta，不要漏掉
        meta[k] = d[k]

    mp = os.path.join(DOCS, 'meta.json')
    ip = os.path.join(DOCS, 'items.json')
    with open(mp, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, separators=(',', ':'))
    with open(ip, 'w', encoding='utf-8') as f:
        f.write('{"v":"' + v + '","bank":' + blob + '}')
    cd = os.path.join(DOCS, 'items'); os.makedirs(cd, exist_ok=True)
    C = chunks(bank, v)
    for k, c in C.items():
        with open(os.path.join(cd, f'{k}.json'), 'w', encoding='utf-8') as f:
            json.dump(c, f, ensure_ascii=False, separators=(',', ':'))
    for x in os.listdir(cd):
        if int(x.split('.')[0]) not in C: os.remove(os.path.join(cd, x))

    with open(os.path.join(DOCS, 'meta2.json'), 'w', encoding='utf-8') as f:   # 網頁現在讀這一份（天數清單用 dz）；meta.json 留給還沒換成新網頁的人
        json.dump({**{k: x for k, x in meta.items() if k != 'days'}, 'dz': [dayz(x) for x in meta['days']], 'rd': [[p['id'], *p['t'], p['kind']] for p in json.load(open(os.path.join(DOCS, 'reading.json'), encoding='utf-8'))['p']]}, f, ensure_ascii=False, separators=(',', ':'))
    mb, ib, sb = (os.path.getsize(p) / 1048576 for p in (mp, ip, src))
    print(f'v={v}  meta.json {mb:.2f} MB ＋ items.json {ib:.2f} MB'
          f'（原本 bank.json {sb:.2f} MB，開頁只要先載 {mb / sb * 100:.0f}%）')
    # 未踏地探險的地圖：首頁要算「還有幾題沒去過」，但不想為了一個數字就載 1.8 MB 的寂天題庫
    # 和一百多個克漏字檔，所以把題號另外抽成一個小檔。
    # jt：單元 → 題號（排序後的相鄰差值）；cloze：回 → 每篇第一格的題號（一篇 5 格一定連號）
    jt, jw = {}, {}
    for q in json.load(open(os.path.join(DOCS, 'jitian.json'), encoding='utf-8'))['items']:
        jt.setdefault(q['u'], set()).add(q['r'])
        if q['j'] in 'ec' and q['w'] not in jw.setdefault(q['u'], []): jw[q['u']].append(q['w'])   # 段考地圖：每個單元有哪些字
    for u, ids in jt.items():
        ids = sorted(ids)
        jt[u] = [b - a for a, b in zip([0] + ids, ids)]
    cz = {}
    for u in json.load(open(os.path.join(DOCS, 'cloze', 'index.json'), encoding='utf-8'))['units']:
        cz[u] = []
        for p in json.load(open(os.path.join(DOCS, 'cloze', u + '.json'), encoding='utf-8'))['passages']:
            ids = [b['id'] for b in p['blanks']]
            assert ids == list(range(ids[0], ids[0] + 5)), f'{p["id"]} 的 5 格題號不連續，land.json 表示不了'
            cz[u].append(ids[0])
    lp = os.path.join(DOCS, 'land.json')
    json.dump({'jt': jt, 'cloze': cz, 'jw': jw}, open(lp, 'w', encoding='utf-8'), separators=(',', ':'))
    print(f'land.json {os.path.getsize(lp) / 1024:.0f} KB')
    import chain_words
    print(f'chain.json：單字接龍可以接 {len(chain_words.main())} 個字')
    import dict_words
    n, cov, _ = dict_words.main()
    print(f'dict.json：點字查中文補了 {n} 個字，句子裡的字查得到 {cov:.1%}')
    import subprocess
    subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rules.js')], check=True)   # 老師儀表板「上課可以講的文法」
    if extra:
        print('meta 另外帶了這些欄位：', extra)
    hp = os.path.join(DOCS, 'index.html')
    h = open(hp, encoding='utf-8').read()
    h2, n = re.subn(r'<script src="avatar\.js(\?v=\w+)?"></script>', f'<script src="avatar.js?v={stamp()}"></script>', h)
    assert n == 1, 'index.html 裡找不到載入 avatar.js 的那一行'
    h2, n = re.subn(r"const V3V = '\w+';", f"const V3V = '{stamp(['stage3d.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 V3V（3D 舞台的版本）'
    h2, n = re.subn(r"const LKV = '\w+';", f"const LKV = '{stamp(['dict.json'])}';", h2)
    assert n == 1, 'index.html 裡找不到 LKV（點字查中文的字典版本）'
    h2, n = re.subn(r"const GMV = '\w+'", f"const GMV = '{stamp(['grammar.js'])}'", h2)
    assert n == 1, 'index.html 裡找不到 GMV（文法小教室的版本）'
    h2, n = re.subn(r"const CSV = '\w+';", f"const CSV = '{stamp(['case.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 CSV（本週案件的版本）'
    h2, n = re.subn(r"const WDV = '\w+';", f"const WDV = '{stamp(['world.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 WDV（單字島的版本）'
    h2, n = re.subn(r"const ISV = '\w+';", f"const ISV = '{stamp(['isle.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 ISV（小島的版本）'
    h2, n = re.subn(r"const STV = '\w+';", f"const STV = '{stamp(['story.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 STV（故事的版本）'
    h2, n = re.subn(r"const MYV = '\w+';", f"const MYV = '{stamp(['mystery.js', 'mystery-cases.js', 'mystery-room.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 MYV（劇本殺的版本）'
    h2, n = re.subn(r"const TRV = '\w+';", f"const TRV = '{stamp(['tour.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 TRV（寒假環島的版本）'
    h2, n = re.subn(r"const MKV = '\w+';", f"const MKV = '{stamp(['mock.js'])}';", h2)
    assert n == 1, 'index.html 裡找不到 MKV（會考模擬卷的版本）'
    pg = page_ver(h2, v)   # 整個網頁的版本：開著舊網頁沒關的人，靠它知道有新的了
    h2, n = re.subn(r"const PGV = '\w+'", f"const PGV = '{pg}'", h2)
    assert n == 1, 'index.html 裡找不到 PGV（整個網頁的版本）'
    open(os.path.join(DOCS, 'ver.txt'), 'w').write(pg)
    if h2 != h:
        open(hp, 'w', encoding='utf-8').write(h2)
        print('index.html：avatar.js、stage3d.js 的版本換成', stamp(), stamp(['stage3d.js']))


if __name__ == '__main__':
    main()
