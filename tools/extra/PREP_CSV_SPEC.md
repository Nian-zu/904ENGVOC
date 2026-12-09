# 介系詞題外包規格（交付格式：CSV）

題型：句子裡缺一個介系詞（或動詞片語的介副詞），四個選項都是介系詞。
考的是**搭配**（collocation），不是意思——learn to／be good at／depend on 這種沒有道理
可講、只能記住的組合。學生最常見的錯是用中文直譯去猜（「等」想成 wait，就忘了加 for）。

## 一、CSV 格式

UTF-8 with BOM。第一列必須是表頭，欄位順序固定：

```
word,stem,opt1,opt2,opt3,opt4,answer,zh,why
```

| 欄位 | 內容 |
|---|---|
| `word` | 這題掛在哪個單字下（決定分到哪一天），通常是搭配的那個動詞或形容詞（wait、good、afraid） |
| `stem` | 題幹，空格寫成全形 `＿＿`，剛好一個，5–20 個字 |
| `opt1`–`opt4` | 四個選項，**全部都要是介系詞**。題庫會自己洗牌 |
| `answer` | 正確選項，必須和某個 opt 完全相同 |
| `zh` | 整句中文翻譯，**不可以有英文字母** |
| `why` | 為什麼是這個答案，**必須寫出完整的搭配**（例如「wait for＝等待」），並順便點出最容易混的那一個 |

## 二、硬性規則

- 四個選項都必須是介系詞。混進其他詞類，學生用詞性就排除掉了。
- **誘答要挑學生真的會選的那幾個**：look for／look at／look after 這組互為誘答才有意義，
  隨機放四個介系詞等於送分。
- **整份檔案的答案要分散**：同一個介系詞當答案不可以超過總題數的 35%，
  而且至少要用到 6 種不同的介系詞當答案。不然學生整份猜 for 就能過半。
- 一句話只考一個搭配，不要同時放兩個會混淆的空格。
- 題幹不要和現有題庫重複或近似（工具會比對整個 bank，包含一字多義和片語的例句）。

## 三、特別值得出的幾類

1. 同一個動詞配不同介系詞意思全變：look for／at／after、take off／after／over、
   turn on／off、get on／off／into／over、hand in／over。
2. 中文沒有對應字所以學生會漏掉的：wait **for**、listen **to**、arrive **at**、
   marry（不加 with）。
3. 兩個很像的規則：arrive at 小地點／arrive in 大地點、between 兩者／among 三者以上、
   since 時間點／for 一段時間、during＋名詞／while＋句子、because of＋名詞／because＋句子。
4. be＋形容詞＋介系詞的固定搭配：good at、afraid of、full of、proud of、
   interested in、different from、similar to、busy with、covered with。

## 四、交件前自己檢查

```
python3 tools/csv2prep.py preps.csv --dry-run
```

**印出「全部通過」才可以交件。**

## 五、用到新的介系詞時要補中文解釋

介系詞題的四個選項每一個都要有中文解釋（`check_bank.py` 會檢查），但很多介系詞
不在每日 5 字清單裡，`bank['gl']` 原本沒有。用到新的介系詞時，要補進
`tools/extra/u7_gloss.json`（build_extra 每次重建都會併回 `bank['gl']`）。

跑 `csv2prep.py` 不會發現這件事，要到 `check_bank.py` 才會報「選項缺中文解釋」，
所以**每次併完一定要跑完整的三步**：

```
python3 tools/csv2prep.py preps.csv
python3 tools/build_extra.py
python3 tools/check_bank.py        # ← 不要接 | tail，會把結束碼吃掉
python3 tools/split_bank.py
```
