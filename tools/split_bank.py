#!/usr/bin/env python3
"""把 docs/bank.json 拆成 meta.json（頁面一開就要）＋ items.json（題目本體，背景載）。

學生開頁時只需要 labels／themes／words／days／gl／more 就能把範圍、天數格子畫出來，
題目本體（bank，約 5 MB）可以等背景載完再開放「開始測驗」。
兩個檔案帶同一個 v（bank 的 sha1 前 12 碼），對不起來時網頁會退回整包 bank.json。

每次有腳本改過 docs/bank.json 之後都要再跑一次這支。
"""
import hashlib, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, 'docs')
META_KEYS = ['labels', 'themes', 'words', 'days', 'gl', 'more']


def main():
    src = os.path.join(DOCS, 'bank.json')
    d = json.load(open(src, encoding='utf-8'))
    bank = d['bank']
    blob = json.dumps(bank, ensure_ascii=False, separators=(',', ':'))
    v = hashlib.sha1(blob.encode('utf-8')).hexdigest()[:12]

    meta = {'v': v}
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

    mb, ib, sb = (os.path.getsize(p) / 1048576 for p in (mp, ip, src))
    print(f'v={v}  meta.json {mb:.2f} MB ＋ items.json {ib:.2f} MB'
          f'（原本 bank.json {sb:.2f} MB，開頁只要先載 {mb / sb * 100:.0f}%）')
    if extra:
        print('meta 另外帶了這些欄位：', extra)


if __name__ == '__main__':
    main()
