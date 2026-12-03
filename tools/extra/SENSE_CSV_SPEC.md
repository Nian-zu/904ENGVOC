# 一字多義題外包規格（交付格式：CSV）

題型：給學生一個例句，句中某個字畫線，問這個字在**這一句裡**是什麼意思。
誘答是**同一個字的其他意思**，所以同一個字至少要給 2 個不同的意思，學生才會碰到「同字不同義」。

## 一、要補的字

`一字多義待補清單.csv`（265 個字）：每一列是「所屬天數、單字、題庫裡還沒出過題的第二個意思」。
一次交 50 個字。

## 二、CSV 格式

UTF-8 with BOM，逗號分隔，RFC 4180 引號規則。第一列必須是表頭，欄位順序固定：

```
word,meaning_zh,example,example_zh
```

**一列 = 一個例句。**

| 欄位 | 內容 |
|---|---|
| `word` | 單字（原形、小寫） |
| `meaning_zh` | 這個意思的中文。待補清單上的那個意思請照抄，不要自己改 |
| `example` | 例句，結尾要有標點，整句一行 |
| `example_zh` | 這一句的中文翻譯 |

## 三、硬性規則

1. **同一個字至少 2 個不同的意思**：清單上的第二義 + 學生本來就學過的常見意思。
2. **同一個字的同一個意思給 2–3 個例句**（所以一個字通常是 4–6 列）。
3. 例句裡必須真的出現那個字（可以是變化形：-s／-ed／-ing／不規則變化）。
4. **例句要讓這個意思「非它不可」**：換成另一個意思就講不通。
   - `about` 當「即將」→ He is about to leave.（不能解釋成「關於」）
   - `across` 當「寬」→ The river is ten meters across.
   - `bank` 當「河岸」→ We sat on the bank and watched the boats.
5. 例句 6–16 個字，國中可讀。不要專有名詞、不要時事、不要需要背景知識的句子。
6. 每一句都要有中文翻譯，不可留空。
7. 不要和現有題庫的例句重複（去標點、轉小寫後比對；重複會整份退回）。
8. 任何欄位內都不可以有換行。

## 四、交件前自己檢查

有這個 repo 的話直接跑：

```
python3 tools/csv2sense.py polysemy.csv --dry-run
```

會檢查：欄位齊全、每個字至少 2 個意思、每個意思 2–3 個例句、例句裡找得到那個字、
例句長度與結尾標點、中文翻譯、檔案內與跨題庫的重複句、是否對到待補清單上的第二義。
**印出「全部通過」才可以交件。**

沒有 repo 就逐條核對上面的八條規則。

## 五、已完成的範例

`bank`（銀行／河岸）、`fork`（叉子／岔路）兩個字已經做完併進題庫，格式照它們寫：

```
word,meaning_zh,example,example_zh
bank,銀行,I went to the bank to get some money.,我去銀行領錢。
bank,銀行,There is a new bank near the train station.,火車站附近有一家新銀行。
bank,河岸,We sat on the bank and watched the boats.,我們坐在河岸上看船。
bank,河岸,The children found a frog on the river bank.,孩子們在河岸上發現一隻青蛙。
```
