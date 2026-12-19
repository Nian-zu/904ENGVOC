# -*- coding: utf-8 -*-
"""把 pending.json 切成給外部 Claude 的規格書（tools/spec/kaoti01.md …）。

每一份都是自足的：貼整份過去就能開工，不用再補任何說明。
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HEAD = '''# 歷屆基測／會考題庫　補詳解規格（第 {i} 批，共 {n} 批）

## 你要做什麼

下面有 **{cnt} 題**歷屆基測／會考真題。題目本身（題幹、四個選項、答案）**已經完成，不要改**。
你只要替每一題補上四段中文：

| 欄位 | 內容 | 長度 |
|---|---|---|
| `zh` | 把整句（含答案）翻成中文 | 一句，不用加引號 |
| `why` | 為什麼答案是對的 | 1～2 句 |
| `no` | 其他三個選項各錯在哪 | 1～2 句，三個都要講到 |
| `tip` | 可以帶走的觀念或口訣 | 1 句 |

## 輸出格式

每題一行 JSON（JSONL），**不要包成陣列、不要加 markdown 程式碼框以外的東西**：

```
{{"id": 0, "zh": "…", "why": "…", "no": "…", "tip": "…"}}
{{"id": 1, "zh": "…", "why": "…", "no": "…", "tip": "…"}}
```

`id` 直接抄題目上的編號，不要重編。順序不拘，但每個 id 只能出現一次。

## 硬規則（違反會被驗證程式退回）

1. **絕對不要寫「選項 (A)」「故選 (D)」這種字母**。學生畫面上的選項是**隨機洗牌**的，
   字母完全對不上，寫了等於誤導。要指涉選項就**直接寫那個單字**。
   - ✗ 「故選 (D)。」
   - ✓ 「所以用 are made。」
2. 四個欄位都不能留空。`no` 一定要把**三個錯的選項都講到**，不能只講一個。
3. 用**台灣的中文**和台灣國中的文法術語：過去分詞、關係代名詞、被動語態、
   現在完成式、不定詞、動名詞。不要用「虛擬語氣」以外的中國大陸慣用語（如「定語從句」）。
4. 英文單字直接寫，不要加引號或斜體；中英夾雜時用全形標點。
5. `tip` 是觀念，不是重複 `why`。寫學生下次看到同類題可以直接套用的判斷方式。
6. 專有名詞照原文（Mozart 寫莫札特、James 寫詹姆士即可）。
7. 題幹裡如果是對話（`James: … Philip: …`），`zh` 也照對話翻，用「詹姆士：…菲利普：…」。
8. 不確定的題目**寧可跳過也不要猜**。把跳過的 id 列在最後一行：`{{"skipped": [12, 34]}}`。

## 已經寫好的範例（照這個水準和語氣寫）

{samples}

## 這一批的題目

{items}
'''

SAMPLE = '''### 範例 {k}　{tag}／{topic}

> {stem}
> 選項：{opts}　**答案：{ans}**

```
{{"id": "範例", "zh": "{zh}", "why": "{why}", "no": "{no}", "tip": "{tip}"}}
```
'''

def main(nbatch=10):
    pend = json.load(open(os.path.join(ROOT, 'tools', 'kaoti', 'pending.json'), encoding='utf-8'))
    cap = json.load(open(os.path.join(ROOT, 'tools', 'extra', 'u4_cap.json'), encoding='utf-8'))
    exp = json.load(open(os.path.join(ROOT, 'tools', 'extra', 'u4_explain.json'), encoding='utf-8'))
    done = {(c['stem']) for c in cap}                      # 已經做完的（含我手寫那 8 題）
    todo = [(i, x) for i, x in enumerate(pend)
            if (x['a'] + '＿＿' + x['b']).strip() not in done]

    # 範例取最後 4 題手寫的（涵蓋字彙／時式／被動式／關係代名詞）
    samples = []
    for k, (c, e) in enumerate(list(zip(cap, exp))[-4:], 1):
        samples.append(SAMPLE.format(k=k, tag=c['tag'], topic=c['topic'],
            stem=c['stem'], opts='／'.join(c['o']), ans=c['o'][c['c']],
            zh=e['zh'], why=e['why'], no=e['no'], tip=e['tip']))

    size = -(-len(todo) // nbatch)
    outdir = os.path.join(ROOT, 'tools', 'spec')
    os.makedirs(outdir, exist_ok=True)
    for bi in range(nbatch):
        chunk = todo[bi * size:(bi + 1) * size]
        if not chunk: break
        lines = []
        for i, x in chunk:
            src = x['t'] if x['t'] else '會考'
            lines.append('### id {i}　{src}／{p}\n\n> {stem}\n>\n> 選項：{opts}　**答案：{ans}**\n'
                         .format(i=i, src=src, p=x['p'], stem=(x['a'] + '＿＿' + x['b']).strip(),
                                 opts='／'.join(x['o']), ans=x['w']))
            if x['x'][0].strip():
                lines.append('出版社詳解（**含選項字母，一定要改寫**）：%s\n' % x['x'][0].strip())
        open(os.path.join(outdir, 'kaoti%02d.md' % (bi + 1)), 'w', encoding='utf-8').write(
            HEAD.format(i=bi + 1, n=nbatch, cnt=len(chunk),
                        samples='\n'.join(samples), items='\n'.join(lines)))
        print('kaoti%02d.md：%d 題' % (bi + 1, len(chunk)))
    print('合計 %d 題' % len(todo))

if __name__ == '__main__':
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 10)
