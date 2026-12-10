# 文法陷阱題外包規格（交付格式：CSV）

題型：同一個字出一組 3–4 題，題幹只差一點點，但答案的**文法形式完全不同**。
目的不是考單字意思，而是破除學生「只看提示字就選答案」的習慣
（看到 is 就選 V-ing、看到 has 就選 p.p.）。

## 一、CSV 格式

UTF-8 with BOM，逗號分隔，RFC 4180 引號規則。第一列必須是表頭，欄位順序固定：

```
word,stem,opt1,opt2,opt3,opt4,answer,zh,why,trap
```

| 欄位 | 內容 |
|---|---|
| `word` | 這題考的字的原形（clean、fly、have…） |
| `stem` | 題幹，空格寫成全形 `＿＿`，剛好一個，整句一行 |
| `opt1`–`opt4` | 四個選項。**題庫會自己重新洗牌，所以這裡的順序不影響出題** |
| `answer` | 正確選項的文字，必須和某個 opt 完全相同（含大小寫與空白） |
| `zh` | 整句中文翻譯 |
| `why` | 為什麼是這個答案：說出句子裡的判斷依據（時間詞、主動被動、助動詞） |
| `trap` | 一句話，點出這題在破除哪個誤判習慣 |

## 二、一組題怎麼設計

以 clean 為例，四題題幹幾乎一樣，答案形式全不同：

| 題幹 | 答案 | 判斷依據 |
|---|---|---|
| This classroom is ＿＿ by the students every afternoon. | is cleaned | 教室是「被」打掃 → be＋p.p. |
| Look! The students are ＿＿ the classroom now. | are cleaning | 主詞自己在做、現在 → be＋V-ing |
| The students have ＿＿ the classroom already. | cleaned | already → have＋p.p. |
| The students have to ＿＿ the classroom after lunch. | clean | have to → 原形 |

學生只要看到 is／are／have 就反射性選同一種形式，這組題就是要讓他失敗一次。

- **題幹已經有的字，答案不要再帶一次。** 複習頁和朗讀是用「題幹＋正確答案」組句子的，
  所以題幹是 `He refused to ＿＿ his bike.` 時，答案只能寫 `lend`，不能寫 `to lend`
  （會變成 refused **to to** lend）。`have to ＿＿`、`need to ＿＿`、`It is hard to ＿＿`
  全都一樣。`to＋原形` 留著當誘答是對的（選項是獨立列出的，不會組進句子）。
  `csv2trap.py` 和 `check_bank.py` 都會擋。

## 三、文法要有變化

整份檔案至少要用到 **5 種**答案形式（建議 7 種以上），不要整份都在考同一件事。
收件工具會自動統計分布，種類不足會退回。可用的形式：

1. 主動 vs 被動（be＋V-ing ／ be＋p.p.）
2. 現在進行 vs 過去進行（be 動詞是 am/is/are 還是 was/were）
3. 現在完成 vs 過去式（already／just／since／for vs yesterday／ago）
4. have to＋原形 vs have＋p.p.（同一個 have，兩種結構）
5. 助動詞＋原形（will／can／may／must／did not）
6. to＋原形 vs V-ing（decide to V／enjoy V-ing／stop to V vs stop V-ing）
7. 使役與感官動詞（make／let／have＋人＋原形；see／hear＋人＋V-ing）
8. 第三人稱單數與主詞一致（Everyone／Each of them＿＿）

**同一個字的那一組，答案形式必須彼此不同**（3 題至少 2 種、4 題至少 3 種），
不然就不是對照組。

## 四、其他硬性規則

- 一個字 3–4 題，一次交 15 個字（約 60 題）。
- **四個選項都必須是同一個字的形式**（clean／cleans／cleaning／cleaned／to clean／is cleaned），
  只能搭配 be、have、to、助動詞；不可以放不相關的字，否則學生用單字就排除掉了。
- 題幹 6–22 個字，國中可讀。不要專有名詞、不要時事、不要需要背景知識的句子。
- `zh`、`why`、`trap` 三欄都不可留空；同一組 4 題的 `trap` 要寫不同角度，不要四句一樣。
- 不要和現有題庫重複，也不要只換一兩個字（工具會比對近似重複）。
- 任何欄位內都不可以有換行。

## 五、交件前自己檢查

有這個 repo 的話直接跑：

```
python3 tools/csv2trap.py traps.csv --dry-run
```

會檢查：欄位齊全、題幹剛好一個 ＿＿、四個選項不重複且都是該字的形式、
answer 對得上某個選項、每組至少 3 題且形式互異、整份文法形式種類與分布、
題幹長度、中文欄位、檔案內與跨題庫的重複與近似重複。
**印出「全部通過」才可以交件。**

沒有 repo 就逐條核對上面的規則。
