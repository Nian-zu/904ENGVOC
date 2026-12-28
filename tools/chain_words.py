#!/usr/bin/env python3
"""單字接龍可以接的字：docs/chain.json。網頁和 Apps Script 讀同一份，兩邊才不會一邊說可以、一邊說不行。

來源（同一個字取最前面的）：
  1. 每日單字 1,140 字：標籤是天數索引（0 起算），今天以前教過的算「學過的字」
  2. 寂天 RS3：標籤是 'u單元'
  3. 寂天 RS2、題庫裡出現過的字、tools/chain/basic.txt（國小就會的基本字）：標籤是 ''
只收原形、全部小寫字母、3 個字母以上。變化形不收（不然 -s、-ed 可以一直接）。
split_bank.py 會一起跑，不用單獨執行。
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from inflect import forms  # noqa: E402

OK = re.compile(r'[a-z]{3,14}')
# 專有名詞的小寫、不規則變化、玩遊戲不需要的字
NO = set('mrt christmas easter halloween valentine lockdown went gone stuck shocked bored scared detailed satisfied cemetery pee dung bomb kill war victim violence beer bloody'.split())

# 單字表只寫了那一課用到的意思，單獨看會覺得怪的，改成最常見的意思
ZH = {'above': '在上面', 'age': '年齡', 'alternative': '替代的', 'burger': '漢堡', 'character': '角色；個性', 'content': '內容', 'either': '兩者之一', 'figure': '數字；人物', 'focus': '專注', 'folk': '民間的',
      'former': '以前的', 'fright': '驚嚇', 'head': '頭', 'image': '影像', 'iron': '鐵；熨斗', 'latter': '後者的', 'neither': '兩者都不', 'picture': '圖片', 'read': '閱讀', 'scroll': '捲動；卷軸', 'second': '第二；秒',
      'shoot': '射', 'statement': '陳述', 'step': '步驟；腳步', 'straight': '直的', 'super': '超級的', 'that': '那個', 'thesaurus': '同義字詞典', 'walk': '走路', 'water': '水', 'weigh': '重量是', 'when': '什麼時候', 'where': '哪裡'}


def short(z):
    """選中文意思用的：拿掉詞性、括號，只留第一個意思。"""
    z = [x for x in re.split(r'\((?:[a-z]+\.?[/ ]*)+\)', str(z)) if x.strip()]      # 詞性：(n.)、(v.)、(n./v.)
    z = re.sub(r'（.*?）|\(.*?\)', '', z[0] if z else '').strip()
    return re.split(r'[；;]', z)[0].strip(' 、，')


def words():
    bank = json.load(open(os.path.join(ROOT, 'docs/bank.json'), encoding='utf-8'))
    gl, out = bank['gl'], {}

    def add(w, z, tag):
        z = short(z)
        if w not in out and w not in NO and OK.fullmatch(w) and z and len(z) <= 14:
            out[w] = [ZH.get(w, z), tag]

    for d, ws in enumerate(bank['words']):
        for w in ws:
            add(w, gl.get(w, ''), d)
    for f, on in (('rs3', 1), ('rs2', 0)):
        for x in json.load(open(os.path.join(ROOT, f'tools/jitian/{f}.json'), encoding='utf-8'))['words']:
            add(x['w'], x['zh'], f"u{x['u']}" if on else '')
    for line in open(os.path.join(ROOT, 'tools/chain/basic.txt'), encoding='utf-8'):
        if '|' in line and not line.startswith('#'):
            w, z = line.strip().split('|')
            assert OK.fullmatch(w), f'basic.txt：{w} 不是小寫字母'
            add(w, z, '')
    # 題庫裡其他有中文的字：是別的字的變化形就不收
    var = {f for w in list(out) + [w for w in gl if OK.fullmatch(w)] for f in forms(w) if f != w}
    for w in sorted(gl):
        if w not in var and '複數' not in gl[w]:
            add(w, gl[w], '')
    return out


def main():
    out = words()
    with open(os.path.join(ROOT, 'docs/chain.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    return out


if __name__ == '__main__':
    o = main()
    import collections
    print(f"chain.json {os.path.getsize(os.path.join(ROOT, 'docs/chain.json')) / 1024:.0f} KB，{len(o)} 個字")
    print('開頭最少的字母：', sorted(collections.Counter(w[0] for w in o).items(), key=lambda x: x[1])[:8])
