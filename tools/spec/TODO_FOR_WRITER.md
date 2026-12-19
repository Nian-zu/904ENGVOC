# 永中單字題庫　待辦總清單

給外部協作的 Claude。**這份是總覽，不是規格書** —— 每一項下面都寫了規格書在哪裡、
交付格式是什麼。有規格書的項目，請直接看那一份，不要照這份的摘要動工。

## 系統現況

183 天的單字測驗網站，三個班（904／915／916）共 67 個學生在用。

- 題庫 **29,068 題**：單字選擇 18,086、動詞變化 7,539、一字多義 1,377、片語 1,115、介系詞 856、會考文法 95
- 克漏字 **3,870 篇**（129 回，每回 30 篇，每篇 5 格）
- 寂天講義題 2,325 題
- 每日 5 個單字 × 183 天 ＝ 1,140 個單字
- 現有模式：今日任務、指定天數、段考範圍、單字書、寂天、克漏字、中翻英／英翻中、
  BOSS 戰、生存挑戰、單字對戰、寵物養成、商店／代幣、造型、送禮物、進步榜、自動朗讀

---

## 任務 1：單字句子補到每字 8 句（1,033 題）

**為什麼**：抽題會依單字去重（同一個字一份考卷只出一次），所以「重考時題目不一樣」
靠的是每個字有幾個**不同句子**，不是總題數。句子太少的字，學生考幾次就會撞到同一題。

目前 1,140 個字裡還有 478 個不到 8 句：

| | 字數 | 題數 |
|---|---|---|
| 要補 5 題 | 10 個 | 50 題 |
| 要補 4 題 | 71 個 | 284 題 |
| 要補 3 題 | 96 個 | 288 題 |
| 要補 2 題 | 110 個 | 220 題 |
| 要補 1 題 | 191 個 | 191 題 |
| **合計** | **478 個** | **1,033 題** |

**規格書**：和你上次做的 19 批**完全相同**（`word,stem,opt1,opt2,opt3,opt4,answer,zh`）。
上次那份規格繼續用，不用重看。上次 3,420 題裡有 **3,237 題通過**，退回的只有兩種：

1. **題幹和題庫現有句子重複或太像**（177 題）—— 這是唯一真正要注意的。
   驗證器會做近似度比對（Jaccard 0.6），改個主詞或冠詞仍然會被擋。
   退回的例子：`Dogs are not ＿＿ in this restaurant.`、
   `I had ＿＿ and milk for breakfast.`、`The ＿＿ is closed on Mondays.`
2. 選項的變化形查不到中文（219 題）、不規則變化被誤判（35 題）——
   **這兩種是我這邊驗證器的問題，已經修好了，你不用再閃避。**
   `becomes`／`blamed`／`mice`／`teeth`／`hung out` 這類現在都能過。

**這次要補的字**（你手上的單字檔就有這些字，下面只列哪個字要補幾題）：

**各補 5 題（10 個字）**

```
allow, camp, complain, discover, employ, fry, organize, search, teach, throw
```

**各補 4 題（71 個字）**

```
Christmas, Dragon, Easter, Halloween, Internet, Lantern, MRT, New Year, Valentine, announce, arrange, arrive, become, bring, check, cough, cover, create, cross, cry, decide, delay, deliver, design, develop, disappear, earn, encourage, escape, examine, fix, gather, greet, grow, hang, happen, include, increase, inform, invent, invite, laugh, leave, left, manage, mark, melt, move, offer, perform, produce, promise, provide, publish, punish, realize, receive, recover, refuse, require, reserve, run, seem, sell, sweep, take, thank, volunteer, wear, whisper, win
```

**各補 3 題（96 個字）**

```
accept, achieve, admire, agree, apologize, apply, attend, begin, belong, bite, blame, board, borrow, brush, build, celebrate, cheer, consider, continue, count, damage, dance, decorate, depend, destroy, die, discuss, download, drive, enjoy, express, fail, feed, feel, fill, forget, graduate, guide, handle, hang out, hate, hide, hope, hug, hunt, improve, interview, introduce, jog, kick, land, lay, lead, lend, look, marry, measure, miss, mop, nod, observe, once, order, paint, park, pass, plant, practice, pull, quarrel, raise, reach, ready, remind, rent, replace, report, review, ride, ruler, send, share, shout, show, sing, solve, steal, suggest, support, taste, tease, thin, wait, wash, whole, worry
```

**各補 2 題（110 個字）**

```
answer, appear, argue, attract, bake, behave, believe, blow, break, burn, call, care, catch, cause, cheat, clean, collect, company, compare, complete, concentrate, connect, cook, copy, cost, custom, disagree, draw, dream, dress, earth, elder, exercise, expect, explain, explore, fear, finish, follow, forgive, fresh, give, great, hard, hear, hike, hire, hurry, hurt, ignore, imagine, iron, join, level, lose, mail, major, mean, member, memory, mention, mix, near, need, own, pay, pick, power, predict, prepare, pretend, price, push, put, question, record, recycle, reduce, reply, respond, result, right, secret, service, ship, sight, since, skin, sleep, smell, smile, sound, spend, start, stay, stomach, stop, survive, swim, touch, travel, trick, trust, try, understand, update, wake, warm, wish, worried
```

**各補 1 題（191 個字）**

```
able, across, advertise, afraid, against, alone, angry, appreciate, art, average, avoid, away, bank, because, below, bill, bitter, blind, boil, bored, breathe, busy, calculate, calm, cap, center, challenge, chance, channel, character, cheap, choice, choose, clear, club, coach, comic, comment, common, communicate, control, convenience, cool, couple, crazy, credit, crowd, deep, department, describe, direct, direction, disappointed, doubt, dry, empty, end, enough, even, excited, excuse, extra, familiar, famous, far, fast, favor, feeling, few, fight, find, fire, fit, flight, flood, floor, fork, fruit, full, get, glasses, group, half, harm, hold, honor, host, illegal, influence, interest, jealous, keep, kind, last, late, learn, letter, light, limit, line, living, loud, low, mad, magic, mask, match, moon, mouse, next, notebook, novel, obey, otherwise, pair, paper, party, past, pet, piece, plan, plane, pleased, point, poor, popular, post, prefer, present, prevent, preview, protect, proud, quick, race, rather, reason, remember, repeat, respect, responsible, rest, return, rich, rise, rule, safe, sale, satisfied, scared, score, seat, serious, sharp, sign, similar, space, spell, spirit, square, station, straight, strong, subject, sure, surprise, sweet, talent, term, test, thankful, thick, through, tidy, tired, tour, train, trip, turn, upset, use, used, useful, value, view, waste, weak, welcome, wild, worth, young
```

---

## 任務 2：會考真題補詳解（627 題）

**規格書：`tools/spec/kaoti01.md` ～ `kaoti10.md`，每批 63 題。**
我已經傳了第 1 批給老師，其餘 9 批在 repo 裡。

題目本身（題幹、選項、答案）已經從三份歷屆基測／會考教用版解析完成，**不要改**。
你只要補四段中文：`zh`（整句翻譯）、`why`（為什麼對）、`no`（其他三個各錯在哪）、
`tip`（可帶走的觀念）。輸出 JSONL。

**最重要的一條**：絕對不要寫「選項 (A)」「故選 (D)」。學生畫面上的選項是**隨機洗牌**的，
字母完全對不上。要指涉選項就直接寫那個單字。題目附的出版社詳解全都用字母，一定要改寫。

---

## 任務 3：克漏字 D1–D54（1,620 篇）

**這是目前最大的缺口** —— 克漏字只有 D55 以後，前 54 回一篇都沒有。
每回 30 篇、每篇 5 格，共 1,620 篇、8,100 格。

**規格書：`tools/cloze/CSV_SPEC.md`**，另有 `tools/cloze/HANDOFF.md` 和
`tools/cloze/sample_D60.csv` 可以對照。交付一回一個檔，檔名 `D<回次>.csv`。

驗證器 `tools/cloze/check_new.py` 會擋的重點（從實際退件整理）：
- 每篇 5 格、每格 4 個不重複選項、每格要有詳解、要有全文翻譯和標題
- 全文不超過 250 字、生字解釋不超過 5 個
- 標題不可以和現有 3,870 篇重複
- 時事類文章每篇至少要附 2 個來源網址，兩個來源最好不同網站

---

## 任務 4：一字多義 25 天（先判斷可不可做）

一字多義題缺 25 天：D48、55、57、58、60、62、66、67、72、75、80、86、92、97、
104、107、108、111、114、123、135、146、156、157、162。

**先別急著寫。** 這個題型的誘答＝同一個字的另一個意思，兩個選項並排時必須分得出來。
`tools/extra/SENSE_SKIP.md` 已經列了一批**永久跳過**的字（像 `pair`「一雙／一對」、
`pull`「拉／拉力」—— 中文太近，學生無法判斷）。
請先看那 25 天的 5 個字（共 125 個字）有沒有真正可出題的第二義，
**只回報哪些字可做、第二義是什麼**，不要先寫題目。做不出來就直說，那不是缺陷。

---

## 任務 5（設計題）：新題型或遊戲模式，提升作答動機

這一項不是產內容，是**出主意**。老師想知道有沒有新的題型或遊戲模式可以讓學生更想作答。

**先看真實使用數據，這比任何設計直覺都重要：**

| 班級 | 從來沒作答過 |
|---|---|
| 904 | 1 / 28 |
| 915 | 4 / 10 |
| **916** | **20 / 29** |

67 個學生裡只有 36 人（54%）作答超過 200 題。**916 班幾乎整班沒啟用。**
最認真的學生（座號 5）作答 8,805 次，但**全題庫只做過 9%**。
最高的學生（座號 21）也只做過 15%。所以：**題目從來不是瓶頸，動機才是。**

BOSS 戰實際勝率（排除中途放棄）：史萊姆 65%、魔像 54%、法師 23%、冰龍 33%、混沌魔王 50%。
生存挑戰最佳紀錄：177 題、155 題、149 題。

**請針對這兩件事提案：**
1. **讓沒啟用的學生跨出第一步**（916 班 20 個人）—— 第一次登入看到什麼、
   前 10 題該是什麼、要不要有不需要帳號就能玩的東西。
2. **讓已經在用的學生不會膩**（座號 5 這種練很兇但只走完 9% 的人）。

**提案請包含**：玩法一句話說明、用現有哪些資料就能做（題庫欄位、作答明細、代幣、寵物、
造型都有）、預估要改哪些地方、為什麼你認為它會提升動機（不要只說「比較好玩」）。
**不要提需要新硬體、金錢獎勵、或要老師每天手動維護的東西。**
現有模式清單在上面，不要重複提已經有的。
