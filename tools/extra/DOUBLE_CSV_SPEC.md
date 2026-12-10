# 雙重判斷題外包規格（交付格式：CSV）

和單一形式的陷阱題（見 TRAP_CSV_SPEC.md）差別在**選項的形狀**：

| | u5 陷阱題 | u6 雙重判斷題 |
|---|---|---|
| 選項 | 單一形式：clean／cleaning／cleaned／to clean | **完整動詞片語**：are flying／were flying／are flown／have flown |
| 學生要判斷 | 一件事（該用哪個形式） | **兩件事**（時態＋主動被動），少判斷一件就選錯 |

典型選項組合是 `{is/are V-ing, was/were V-ing, is/are p.p., have/has p.p.}`：
看到 V-ing 的學生會忽略 be 動詞是現在還是過去；看到 be 的學生會忽略主詞是做還是被做。

## 一、CSV 格式

UTF-8 with BOM，欄位順序和陷阱題相同：

```
word,stem,opt1,opt2,opt3,opt4,answer,zh,why,trap
```

## 二、這個題型特有的硬性規則

- **四個選項每個都必須是兩個字以上的完整片語**，單一形式（cleaned）會被退回，那種題請放 u5。
- **四個選項至少要跨 3 種不同文法形式**。只差時態（is V-ing／was V-ing／is V-ing…）
  或只差語態的四個選項不算雙重判斷題，收件工具會直接退回。
- **整份檔案的答案至少要用到 4 種形式**，不要整份都在考現在進行式。
- 題幹裡的時間詞必須讓答案唯一：`right now`／`at that moment`／`last night`／
  `since September`／`for twenty years`／`already`／`twice this week`／`ago` 這類線索要明確。
  特別注意 **since／for＋一段時間 配完成式**、**ago／last night 配過去式**、
  **this week／this year（還沒過完）配完成式**。
- 主詞會不會自己做這個動作，是判斷主動被動的依據。寫題時故意讓兩種都說得通的句子
  （例如 The students ＿＿）會變成雙答案，要避免。

- **選項含助動詞時，題幹不能也留著助動詞。** u6 的選項是完整動詞片語（`is answered`），
  所以題幹要寫 `The office phone ＿＿ by a machine.`，不是 `The office phone is ＿＿ by a
  machine.`（會變成 **is is** answered）。拿掉助動詞後題幹可能不到 6 個字，要補字。
  `csv2double.py` 和 `check_bank.py` 都會擋。

## 三、`why` 和 `trap` 怎麼寫

- `why`：先指出時間線索 →
  再指出主動或被動 → 最後一句話交代其他三個選項各錯在哪。
- `trap`：點出這題在破除哪個單一判斷習慣（「看到 V-ing 就選 is」「看到 by 就只想被動、忘了看時態」）。
  同一個字的 3–4 題，trap 要寫不同角度。

## 四、交件前自己檢查

```
python3 tools/csv2double.py doubles.csv --dry-run
```

**印出「全部通過」才可以交件。**
