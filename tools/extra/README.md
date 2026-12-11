# 子題庫總覽（要發包給外部 AI 時看這份）

每日單字題庫除了從單字表自動生成的題目之外，還有六個「人工（或外包）撰寫」的子題庫。
每個子題庫都有：一個 JSON 資料檔、一支收件工具（`csv2*.py`）、一份外包規格書。

| 子題庫 | 題型 | 資料檔 | 收件工具 | 規格書 |
|---|---|---|---|---|
| Unit 2 一字多義 | 看例句選畫線單字在這句的意思 | `u2_polysemy.json` | `tools/csv2sense.py` | `SENSE_CSV_SPEC.md` |
| Unit 3 片語 | 看例句選畫線片語的意思 | `u3_phrases.json` | `tools/csv2phrase.py` | `PHRASE_CSV_SPEC.md` |
| Unit 4 會考真題 | 歷屆文法題 | `u4_cap.json`＋`u4_explain.json` | （無，真題不自行新增） | — |
| Unit 5 文法陷阱 | 題幹只差一點，答案形式全不同 | `u5_traps.json` | `tools/csv2trap.py` | `TRAP_CSV_SPEC.md` |
| Unit 6 雙重判斷 | 選項是完整動詞片語，要同時判斷時態和主被動 | `u6_double.json` | `tools/csv2double.py` | `DOUBLE_CSV_SPEC.md` |
| Unit 7 介系詞 | 選對的介系詞（搭配題） | `u7_prep.json`＋`u7_gloss.json` | `tools/csv2prep.py` | `PREP_CSV_SPEC.md` |

另外 `SENSE_SKIP.md` 記了一字多義永久跳過的字和原因，不要再重做。
`received_*.csv` 是歷次交件的原始檔，留著當範例。

## 發包流程

1. 把對應的規格書（`*_CSV_SPEC.md`）整份給外部 AI，告訴它只要回傳一個 CSV。
2. 收到 CSV 後先跑 `--dry-run`，**印出「全部通過」才算收件成功**：
   ```
   python3 tools/csv2sense.py  received.csv --dry-run
   python3 tools/csv2phrase.py received.csv --dry-run
   python3 tools/csv2trap.py   received.csv --dry-run
   python3 tools/csv2double.py received.csv --dry-run
   python3 tools/csv2prep.py   received.csv --dry-run
   ```
3. 通過後去掉 `--dry-run` 正式併入，然後一定要跑完整四步：
   ```
   python3 tools/csv2xxx.py received.csv
   python3 tools/build_extra.py
   python3 tools/check_bank.py        # ← 不要接 | tail，會把結束碼吃掉
   python3 tools/split_bank.py
   ```
4. `cp received.csv tools/extra/received_xxx_NN.csv`，commit，push。

## 兩個一定要知道的坑

**一、`check_bank.py` 不要接管線。**
`python3 tools/check_bank.py | tail -1 && git commit` 的結束碼是 `tail` 的，永遠成立，
檢查失敗也會照樣 commit。要嘛不要接 `| tail`，要嘛先 `set -o pipefail`。

**二、收件工具通過不等於 check_bank 會通過。**
收件工具只檢查 CSV 本身；有些問題要到 `build_extra` 之後才看得出來，最常見的是
「選項缺中文解釋」（介系詞題的四個選項每個都要有 `bank['gl']` 的解釋，
用到新的介系詞要補進 `u7_gloss.json`）。所以第 3 步的四步一定要跑完。

## 改題幹之後要重跑檢查

近似重複檢查（Jaccard 0.6）是拿新題去比**整個 bank**，包含其他子題庫的例句。
同一輪連續出好幾批的時候，自己的用語很容易重複。而且換掉一題之後可能浮現新的重複，
所以每次改完題幹都要重跑 `--dry-run`，不能只看第一次的結果。

## 動詞三態

`tools/build_extra.py` 的 `IRR` 表是所有不規則變化的來源。表裡沒收的字，
`forms()` 會按規則生出不存在的形式（sended、winned、digged、diing），
導致「選項不是這個字的形式」或「例句裡找不到片語」而退件。

**出新一批動詞題之前先跑這個：**

```
python3 tools/check_irr.py
```

它會比對 123 個常見不規則動詞，缺的直接印出來。沒有這一步的話，
漏洞要出題出到那個字才會撞到——這一輪就被卡了三次（send／dig／freeze）。
特別注意 freeze 不在每日 5 字清單裡，所以用「清單缺哪些字」的方式掃完全抓不到，
`check_irr.py` 的清單是獨立維護的。

`bear`／`bind`／`grind`／`wind` 故意不收：它們的過去式 bore／bound／ground／wound
同時是很常見的別的字（無聊、界線、地面、傷口），收進來會讓 `word_re('grind')`
去匹配「on the ground」這種句子，反而製造誤判。這四個字真的要出題時再個案處理。

## ⚠️ 答案檔有 100KB 的硬上限（2026/12/10 的教訓）

`docs/answer-key-extra.json` 會隨著題庫長大。Apps Script 的 `CacheService.put`
單筆上限 100KB，**超過會丟錯**（不是靜默失敗）。而舊版 `loadKey_` 把那個 put
包在 fetch 的 `try` 裡面，`catch` 又把答案檔換成 `'{}'` —— 結果是：

  12/10 14:46  答案檔 97,834 bytes　→ 一切正常
  12/10 14:50  推了片語第 6 批 → 106,015 bytes，跨過 100KB
               從這一刻起，六千多題講義題整天判不出分，
               學生螢幕顯示 93 分，寫進成績卻是 67 分

現在 `cachePutBig_` 會分段存（每段 90,000 字元），而且 put 失敗只會
吞掉不影響判分，所以不會再發生。但出題時還是要記得：

- 答案檔每多一題大約多 24 bytes。6,124 題 = 151KB = 2 段。
- `check_bank.py` 不會檢查這個（它只看題庫內容）。如果哪天答案檔
  大到連分段都吃力（例如超過 500KB，6 段），要考慮改用 Apps Script
  的 Properties 或試算表存答案，而不是一直加段數。
