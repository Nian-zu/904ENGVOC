#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""產生「寂天克漏字」和「單字書克漏字」的外包規格書。

既有的克漏字是按 183 回（每回 5 個新單字）出的，規格在 tools/cloze/CSV_SPEC.md。
這兩套沿用完全相同的 CSV 格式和硬規則，只換「本回單字」的定義：
  寂天   → 一個 RS3 單元的單字（約 15 字），檔名 JT<單元>.csv
  單字書 → 一個學校課本單元的單字（約 190 字），檔名 TB<單元>.csv
克漏字的載入是吃字串 key 的（fetch('cloze/' + u + '.json')），
所以 JT21、TB3 這種命名不用改前端載入邏輯。
"""
import json, os, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

HEAD = '''# {name}克漏字　外包規格（{tag}{u}：{title}）

**交付物：一個 CSV 檔，檔名 `{tag}{u}.csv`，共 {np} 篇。** 不要回傳 .txt、JSON，也不要動 repo 裡任何檔案。

## 一、任務

{tag}{u} = **{np} 篇**英文克漏字短文，給台灣國中生（2009–2011 年出生）讀。
每篇 5 個空格，共 {nb} 格。

## 二、單字範圍（和日曆版克漏字的唯一差別）

這一份的「本回單字」＝**{name} {tag2}{u}「{title}」的 {nw} 個單字**（列在最後）。

- **每格的正確答案只能用「本回單字」，或國中基本 1200 字裡的字。**
- **每篇 5 個空格裡，至少 3 格的答案必須是「本回單字」。**
- 答案可以是變化形（-s／-es／-ed／-ing／複數／比較級）。
- {np} 篇 × 至少 3 格 ＝ {nown} 個名額分給 {nw} 個字，平均每個字會用到 {per} 次左右，
  所以**要刻意分散**，不要前幾個字用光名額、後面的字一次都沒出現。

## 三、每一篇的硬性規則（驗證程式會擋）

1. 英文本文 **120–250 字**（含空格內的答案一起算），不可超過 250。
2. 剛好 **5 個空格**，格式 `[[正確答案|誘答1|誘答2|誘答3]]`，**正確答案一定排第一個**。
3. 四個選項**詞性相同**、不重複，而且**只有一個填得進去**
   （靠搭配詞或語意排除，不是靠「比較通順」）。
4. 剛好 **5 則中文說明**，一則對應一格，依序寫。每則要寫出：
   答案那一小段英文 ＋ 中文意思 ＋ 為什麼另外三個不行。
   **禁止填充句**：出現「見上」「同上」「本篇第…格」就是不合格。
5. 單字註解最多 5 條，格式 `word = 中文`（gl1～gl5 欄，可留空）。
6. 中文全文翻譯 1 段（zh 欄），要完整翻完，不是摘要。
7. 美式拼法（meter、centimeter、color），不要英式（metre、colour）。
8. 標題用中文，**同一檔內不可重複，也不要和既有的 3,870 篇重複**。
9. **空格位置要打散**：不可以每一篇都把同一個字放在第 1 格或第 5 格。
   同一個位置上、答案是同一個單字的篇數不得超過 {cap} 篇（超過 {warn} 篇會收到提醒）。
10. 誘答要用「同詞性、意思相近、但搭配不對」的字。
    `[[pleased|angry|bored|hungry]]` 這種一眼就排除的，整檔用太多次題目就沒有難度。

## 四、題材配額（剛好 {np} 篇）

| 題材 | 篇數 | 說明 |
|---|---|---|
| 時事 | {q1} | 真實、可查證的近年新聞或數據，**每篇至少附 2 個來源網址**，兩個來源最好不同網站 |
| 校園與家庭 | {q2} | 台灣國中生的日常 |
| 科普與自然 | {q3} | 動物、天文、環境 |
| 人物與故事 | {q4} | 真實人物或寓言 |
| 文化與節慶 | {q5} | 台灣或各國 |

時事類如果找不到可查證的來源，**寧可改成別的題材也不要編造數據**。

## 五、CSV 欄位

```
title,text,why1,why2,why3,why4,why5,gl1,gl2,gl3,gl4,gl5,zh,src1,src2
```

`text` 欄就是含 `[[…]]` 的英文全文。`src1`／`src2` 只有時事類要填。

---

## {tag2}{u}「{title}」的本回單字（{nw} 個）

{words}
'''


def main(kind, units=None, np=50):
    if kind == 'jt':
        src = json.load(open(os.path.join(ROOT, 'tools', 'jitian', 'rs3.json'), encoding='utf-8'))
        by = collections.defaultdict(list)
        for w in src['words']: by[w['u']].append(w)
        titles = src['units']
        name, tag, tag2 = '寂天 RS3 ', 'JT', 'U'
    else:
        d = json.load(open(os.path.join(ROOT, 'docs', 'textbook.json'), encoding='utf-8'))
        by = collections.defaultdict(dict)
        for x in d['items']:
            if x['j'] == 'e': by[x['u']][x['w']] = x
        by = {u: list(v.values()) for u, v in by.items()}
        titles = d['units']
        name, tag, tag2 = '單字書 ', 'TB', 'U'

    out = os.path.join(ROOT, 'tools', 'spec')
    os.makedirs(out, exist_ok=True)
    np_want = np
    for u in (units or sorted(by)):
        ws = by[int(u)]
        lines = ['- **%s**　%s　%s' % (w['w'], w['p'], w['zh']) for w in sorted(ws, key=lambda x: x['w'].lower())]
        # 已經交過的篇數要扣掉，不然會叫對方重做。標題也要列出來避開。
        done = []
        tp = os.path.join(ROOT, 'tools', 'cloze', '%s%s.txt' % (tag, u))
        if os.path.exists(tp):
            done = [l[3:].strip() for l in open(tp, encoding='utf-8') if l.startswith('## ')]
        np = max(0, np_want - len(done))
        if np == 0:
            print('%s%s 已經有 %d 篇，不用再出' % (tag2, u, len(done))); continue
        extra = ('\n\n> **這個單元已經有 %d 篇了，這次只要再寫 %d 篇。**\n> 以下標題已經用過，不可以重複：\n> %s\n'
                 % (len(done), np, '、'.join(done))) if done else ''
        nown = np * 3
        doc = HEAD.format(name=name, tag=tag, tag2=tag2, u=u, title=titles.get(str(u), ''),
                          nw=len(ws), np=np, nb=np * 5, nown=nown,
                          per=max(1, round(nown / max(1, len(ws)))),
                          cap=max(3, round(np * 0.7)), warn=max(3, round(np * 0.6)),
                          q1=round(np * .2), q2=round(np * .27), q3=round(np * .2),
                          q4=round(np * .165), q5=np - round(np * .2) - round(np * .27)
                                                  - round(np * .2) - round(np * .165),
                          words='\n'.join(lines)) + extra
        fn = 'cloze_%s%s.md' % (tag.lower(), u)
        open(os.path.join(out, fn), 'w', encoding='utf-8').write(doc)
        print('%s：%s%s %d 個字 → %d 篇，%.1f KB'
              % (fn, tag2, u, len(ws), np, len(doc.encode()) / 1024))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    n = int(next((x.split('=')[1] for x in sys.argv if x.startswith('--n=')), 50))
    main(a[0], a[1:] or None, n)
