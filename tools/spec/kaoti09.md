# 歷屆基測／會考題庫　補詳解規格（第 9 批，共 10 批）

## 你要做什麼

下面有 **63 題**歷屆基測／會考真題。題目本身（題幹、四個選項、答案）**已經完成，不要改**。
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
{"id": 0, "zh": "…", "why": "…", "no": "…", "tip": "…"}
{"id": 1, "zh": "…", "why": "…", "no": "…", "tip": "…"}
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
8. 不確定的題目**寧可跳過也不要猜**。把跳過的 id 列在最後一行：`{"skipped": [12, 34]}`。

## 已經寫好的範例（照這個水準和語氣寫）

### 範例 1　會考／被動式

> The cellphones that ＿＿ in that country are good but expensive.
> 選項：make／are making／have made／are made　**答案：are made**

```
{"id": "範例", "zh": "那個國家製造的手機品質好，但是很貴。", "why": "手機是「被製造」的，關係子句裡要用被動語態「be 動詞＋過去分詞」，所以用 are made。", "no": "make 是主動，會變成手機去製造別的東西；are making 是主動的進行式，一樣講不通；have made 是現在完成式的主動，也是手機去做某件事。", "tip": "主詞是「被動作的那一方」就用被動語態：be 動詞＋過去分詞。"}
```

### 範例 2　會考／關係代名詞

> James: Do you see the street vendor over there? Philip: Which one? James: The one ＿＿ is wearing a hat.
> 選項：it／he／who／which　**答案：who**

```
{"id": "範例", "zh": "詹姆士：你有看到那邊那個攤販嗎？菲利普：哪一個？詹姆士：戴帽子的那一個。", "why": "空格代替前面的 the one（那個人），在關係子句裡當主詞、而且指人，所以用 who。", "no": "it 和 he 是一般代名詞，不能把兩個句子連接起來；which 雖然也是關係代名詞，但用來指東西或動物，不指人。", "tip": "關係代名詞指人用 who、指東西用 which；在子句裡當主詞的時候不能省略。"}
```

### 範例 3　基測／字彙

> This pencil is too short. Please give me a ＿＿ one.
> 選項：lighter／longer／smaller／taller　**答案：longer**

```
{"id": "範例", "zh": "這枝鉛筆太短了。請給我一枝長一點的。", "why": "前一句說鉛筆「太短」，所以要換「長一點的」，用 long 的比較級 longer。", "no": "lighter 是「比較輕的」、smaller 是「比較小的」，都和長短無關；taller 雖然也是「高」，但用在人或建築物，不用來形容鉛筆的長度。", "tip": "鉛筆、繩子這類東西的長短用 long／short；人和樹的高矮才用 tall／short。"}
```

### 範例 4　基測／字彙

> I live ＿＿ my office, so I walk to work every morning.
> 選項：along／between／near／out of　**答案：near**

```
{"id": "範例", "zh": "我住在辦公室附近，所以我每天早上走路上班。", "why": "後面說「走路上班」，表示住的地方離辦公室很近，所以用 near（在…附近）。", "no": "along 是「沿著」，後面要接道路或河流；between 是「在兩者之間」，要有兩個地點；out of 是「從…出來」，都和「住得近」對不上。", "tip": "near＋地點＝在某個地方附近，後面直接接名詞，不用加 to。"}
```


## 這一批的題目

### id 511　會考／形容詞

> When Sean came to Taiwan several years ago, ＿＿ people knew about him. But now he is a famous cook in Taiwan.
>
> 選項：any／few／little／most　**答案：few**

### id 512　會考／形容詞

> Elsa: Did Eric buy any vegetables in the market? Bob: No, he didn't, but he bought ＿＿ fish.
>
> 選項：no／any／some／both　**答案：some**

### id 513　會考／形容詞

> Business at Jane's shop has not been good these days. And the new supermarket across the street only makes things ＿＿.
>
> 選項：easier／worse／more boring／more convenient　**答案：worse**

出版社詳解（**含選項字母，一定要改寫**）：由前句「這些日子生意本來就不好了」，可推知對面新開的超級市場只會讓事情變得「更糟」；worse 為 bad 的比較級，故選 (B)。

### id 514　會考／介系詞

> ＿＿ the map that Ryan had drawn for us, we were able to find this beautiful old church.
>
> 選項：About／Beside／Under／With　**答案：With**

出版社詳解（**含選項字母，一定要改寫**）：句意為「有 Ryan 畫給我們的地圖，才能……」，應用介系詞 with 表「有……」。

### id 515　會考／介系詞

> The temple sits alone in the mountains at a height of 3,000m ＿＿ sea level.
>
> 選項：above／at／below／in　**答案：above**

出版社詳解（**含選項字母，一定要改寫**）：由高度 3,000 公尺，推知寺廟位於海平面之「上」，故選 (A)。

### id 516　110／介系詞

> Beverly eats lots of snacks ＿＿ meals. That's why she is often too full to eat anything at mealtimes.
>
> 選項：after／between／during／from　**答案：between**

出版社詳解（**含選項字母，一定要改寫**）：正餐時吃不下東西，表示 Beverly 在餐與餐「之間」吃太多零食，故選 (B)。

### id 517　會考／介系詞

> My dog, Lucy, was lying on the sofa ＿＿ the fan on the wall. So when the fan fell, she was hit right on the head.
>
> 選項：under／off／from／down　**答案：under**

出版社詳解（**含選項字母，一定要改寫**）：由後句「Lucy 被從牆上掉落的電風扇打到頭」，可知 Lucy 的位置應在電風扇的「下方」。故選 (A) under（在……下方），表示 Lucy 當時趴在沙發上，而位置是在牆上的電風扇下方。

### id 518　會考／介系詞

> Lucy and her boyfriend, Daniel, came to Taiwan ＿＿ July 10, 1999.
>
> 選項：at／in／with／on　**答案：on**

### id 519　會考／介系詞

> I write down everything about work in my pink notebook; ＿＿ it, I'd forget the things I should do.
>
> 選項：before／except／outside／without　**答案：without**

### id 520　會考／介系詞

> Everyone in the class enjoys playing chess ＿＿ Bill; he thinks the game is boring.
>
> 選項：except／for／like／of　**答案：except**

出版社詳解（**含選項字母，一定要改寫**）：分號後面的 he 代表分號前句中所提到的 Bill。既然 Bill「覺得下棋的遊戲無聊」，可推斷分號前方句子的意思是：「除了」Bill 之外，其他人都喜歡下棋，故選 (A)。

### id 521　會考／介系詞

> I love sports and enjoy playing baseball with friends ＿＿ the school team.
>
> 選項：about／at／on／to　**答案：on**

### id 522　會考／介系詞

> Mr. Yang has worked in this factory ＿＿ 1968.
>
> 選項：before／for／in／since　**答案：since**

出版社詳解（**含選項字母，一定要改寫**）：自從1968年起，楊先生就在這個工廠工作了。句子中如有「since＋時間」表示「某件事自從某個時間開始發生」；句子中的動詞時態應為完成式，故正確答案為 (D)。

### id 523　會考／介系詞

> Tina is getting married to a man she has known only ＿＿ a month.
>
> 選項：for／in／on／since　**答案：for**

### id 524　會考／介系詞

> Judy moved to France and has lived there ＿＿ two years. I miss her very much.
>
> 選項：before／for／in／since　**答案：for**

### id 525　會考／介系詞

> Little Eric chose the doll ＿＿ big brown eyes because it was the cutest in the store.
>
> 選項：at／in／on／with　**答案：with**

出版社詳解（**含選項字母，一定要改寫**）：由 big brown eyes 可知為身體特徵，表達具有某項身體特徵用介系詞 with，故選 (D)。

### id 526　115／介系詞

> Our dog Lassie hides under the bed every time the moon comes out. She has been ＿＿ for years, but we don't know why.
>
> 選項：it／like this／like us／that　**答案：like this**

出版社詳解（**含選項字母，一定要改寫**）：like 在此作介系詞，表「像……一樣」；this 則為指示代名詞，代指前面「躲在床底下」的行為或狀態，因此 be like this 表「像（前述）這樣」，故選 (B)。

### id 527　會考／副詞

> Bill: Have you ever been to Hong Kong? Ted: Yes, ＿＿. It's really a fun place to go.
>
> 選項：five days／for three years／in one month／twice already　**答案：twice already**

### id 528　會考／副詞

> Joe: How often does your brother wash his car? Bob: ＿＿.
>
> 選項：Since yesterday.／Two days ago.／One hour.／Every day.　**答案：Every day.**

### id 529　會考／副詞

> Alice: How often do you wash your hair? Betty: ＿＿.
>
> 選項：One day／Twice a week／Since yesterday／Three days ago　**答案：Twice a week**

### id 530　會考／副詞

> Simon is an interesting person. He gets excited ＿＿.
>
> 選項：easy／easier／easily／easiest　**答案：easily**

### id 531　會考／副詞

> George: ＿＿ do you practice playing the piano? Tommy: When my mom is at home, I have to practice EVERY DAY, but she's away on a business this week!
>
> 選項：How about／How long／How much／How often　**答案：How often**

### id 532　會考／副詞

> All the packages are ＿＿ checked at the airport to keep everyone safe.
>
> 選項：careful／carefully／more careful／the most careful　**答案：carefully**

出版社詳解（**含選項字母，一定要改寫**）：機場內所有的包裹都被仔細地檢查，以確保乘客的安全。本題測驗副詞修飾動詞的用法。

### id 533　會考／副詞

> Anyone who reads Loren's business plan will quickly see some serious problems in it, or ＿＿ feel something is not right.
>
> 選項：at least／even／in fact／still　**答案：at least**

出版社詳解（**含選項字母，一定要改寫**）：連接詞「或者」為二者擇一；從語意上「看出某些嚴重問題」與「感到某事不對勁」意思相近，但前者情況較後者強烈，故選 (A)，表示若沒這麼強烈，「至少」會感覺事情有異。

### id 534　會考／副詞

> Have you got anything for Joe ＿＿? He'd be happy to get your gift on his birthday.
>
> 選項：almost／either／soon／yet　**答案：yet**

出版社詳解（**含選項字母，一定要改寫**）：完成式的句子中，常用副詞 already 與 yet 來表達已經完成或尚未完成的動作，而 yet 常用於疑問句表示「已經」或否定句表示「尚未」，故選 (D)。

### id 535　會考／副詞

> Allen: George looks strong. Has he ever been sick? Doris: He's a superman! He ＿＿ goes to the doctor.
>
> 選項：already／even／often／seldom　**答案：seldom**

### id 536　會考／副詞

> Amy: Would you like some coffee? Bill: No, thanks. I ＿＿ drink coffee. Coffee hurts my stomach.
>
> 選項：almost／already／seldom／still　**答案：seldom**

### id 537　會考／副詞

> My sister does not like the jacket, and I don't, ＿＿.
>
> 選項：either／so／too／yet　**答案：either**

### id 538　會考／副詞

> I sent Lucy two e-mails last week, but she has not answered me ＿＿.
>
> 選項：already／also／either／yet　**答案：yet**

### id 539　會考／Wh- 疑問詞

> Ms. Lee: ＿＿ did you get this beautiful card? Mr. Wang: One of my students made it for me. She sends me a card every year.
>
> 選項：Who／Where／When／What　**答案：Where**

出版社詳解（**含選項字母，一定要改寫**）：王先生回答了卡片的來源，可知問句是用 where 詢問卡片「從哪裡來的」，故選 (B)。

### id 540　會考／Wh- 疑問詞

> Nancy: Did the teacher tell us ＿＿ to get to the station? Susan: Yes. She said we should meet there at ten.
>
> 選項：how／what／when／where　**答案：when**

出版社詳解（**含選項字母，一定要改寫**）：由 Susan的回應 She said we should meet there at ten. （她說我們應該10點在那裡集合。），可推測 Nancy 應該是問集合的「時間」，故空格應選 (C) 。

### id 541　會考／Wh- 疑問詞

> Alice: Do you know ＿＿ Grandma is going to visit us? Willy: It's next week. She told me on the phone. And we'll take her to the national park.
>
> 選項：where／when／whether／why　**答案：when**

出版社詳解（**含選項字母，一定要改寫**）：由答句「下週」可推知，間接問句是問「何時」，故選 (B)。

### id 542　會考／Wh- 疑問詞

> Carson: Bye, girls. See you tomorrow, Phoebe. Shirley: ＿＿ did Carson say he would see you tomorrow? Phoebe: We're going out for a picnic. Do you want to come?
>
> 選項：What／When／Where／Why　**答案：Why**

出版社詳解（**含選項字母，一定要改寫**）：Phoebe 的回答內容為原因說明，故選詢問原因的 (D)「為什麼」。

### id 543　會考／Wh- 疑問詞

> Lucy: ＿＿ is Ted doing in the kitchen? Ryan: He's cooking dinner for us.
>
> 選項：What／Where／Who／Why　**答案：What**

### id 544　會考／Wh- 疑問詞

> Bob: When is Mr. Wang going to Japan? Tim: On ＿＿.
>
> 選項：June／June fourth／the year 2010／June, 2010　**答案：June fourth**

### id 545　會考／Wh- 疑問詞

> Daisy: I went to Taitung to visit my uncle there. Grace: Really? ＿＿ were you there? Daisy: For two weeks.
>
> 選項：How long／How often／How soon／What time　**答案：How long**

### id 546　會考／Wh- 疑問詞

> Carl: ＿＿? Tina: It's three thirty. Why? You look worried. Carl: I have a math test at four o'clock.
>
> 選項：How much money do you have／What day is today／When does your school begin／What time is it　**答案：What time is it**

### id 547　會考／Wh- 疑問詞

> Kevin: ＿＿ sweater looks better on me, the red one or the blue one? Betty: The red one, I think.
>
> 選項：Which／How／Where／What　**答案：Which**

出版社詳解（**含選項字母，一定要改寫**）：Kevin：我穿哪一件毛衣比較好看，紅色的還是藍色的？

### id 548　會考／Wh- 疑問詞

> Robert: Where are the boys playing? Barbie: ＿＿
>
> 選項：After school.／Under the tree.／On Sunday.／To the park.　**答案：Under the tree.**

### id 549　會考／Wh- 疑問詞

> Sarah: ＿＿ does your little sister get up? Willy: About six.
>
> 選項：How often／How old／What day／What time　**答案：What time**

### id 550　會考／Wh- 疑問詞

> Susan: Do you know ＿＿ you have talked on the phone? Aren't you thirsty? Walter: Oh, come on! I've only talked for thirty minutes!
>
> 選項：how old／how often／how many／how long　**答案：how long**

出版社詳解（**含選項字母，一定要改寫**）：你知不知道你講電話講了多久？你不渴啊？噢，拜託！我才講三十分鐘而已！(A) 多大　(B) 多常　(C) 多少　(D) 多久。依據上下文，本題問的是時間的長短，故選「多久」。

### id 551　會考／Wh- 疑問詞

> Kathy: ＿＿ your French class, Jerry? Jerry: I couldn't understand a word the first month, but it's getting better now.
>
> 選項：How's／What's／When is／Which is　**答案：How's**

### id 552　會考／Wh- 疑問詞

> Mr. Wang: ＿＿ are the children? Ms. Chen: They're having fun in the playground.
>
> 選項：Who／What／When／Where　**答案：Where**

### id 553　會考／Wh- 疑問詞

> Mrs. Wang: ＿＿ are your children? Mrs. Lin: Ted is five. Peter is eight.
>
> 選項：How／How old／How long／How much　**答案：How old**

### id 554　會考／Wh- 疑問詞

> Emma: ＿＿ umbrella is it? Sherry: It's Ann's. She forgot to take it home.
>
> 選項：What／Where／Which／Whose　**答案：Whose**

### id 555　會考／Wh- 疑問詞

> Anita: I saw Nora in the teacher's office this morning. Do you know ＿＿ she was there? Brian: She cheated on tests.
>
> 選項：how／if／when／why　**答案：why**

出版社詳解（**含選項字母，一定要改寫**）：由 Brian 的回答「她考試作弊」以及 Anita 說「我今天早上看到 Nora 在老師的辦公室裡」可知，Anita 應是詢問「為什麼她在那裡」，故選用來詢問原因的疑問詞 why。

### id 556　會考／Wh- 疑問詞

> Ken: ＿＿ is a boat ticket for children? Paul: How old is your child? It's free for kids under three years old.
>
> 選項：How long／How much／How often／How soon　**答案：How much**

### id 557　會考／Wh- 疑問詞

> Lisa is new here, so she doesn't know ＿＿ the restaurant is.
>
> 選項：that／where／whether／which　**答案：where**

### id 558　會考／Wh- 疑問詞

> Son: Mom, ＿＿ are my glasses? Mom: Aren't they on the table in the living room?
>
> 選項：what／when／where／how　**答案：where**

### id 559　會考／Wh- 疑問詞

> Jill: Have you decided ＿＿ you will celebrate your 30^(th) birthday? Sue: Yeah, I'm going to have a big barbecue party.
>
> 選項：how／where／what／when　**答案：how**

出版社詳解（**含選項字母，一定要改寫**）：由 Sue 回答「舉辦烤肉派對」可知 Jill 詢問是否決定「如何」慶祝生日了，故選 (A)。

### id 560　會考／Wh- 疑問詞

> Teacher: Does anyone know ＿＿ the famous writer was born? Mei-ling: I know! In Taitung, right? Teacher: You got it!
>
> 選項：how／when／where／whether　**答案：where**

出版社詳解（**含選項字母，一定要改寫**）：由 Mei-ling 的回答「在臺東」可知，老師是詢問那位知名的作家出生在「哪裡」，故選 (C)。

### id 561　會考／名詞子句、間接問句

> Willy found ＿＿ the novel he bought last week was under his bed.
>
> 選項：that／where／whether／which　**答案：that**

### id 562　會考／名詞子句、間接問句

> Jacky would like to bring that poor dog back home, but he isn't sure ＿＿ his mother likes dogs.
>
> 選項：how／what／whether／which　**答案：whether**

出版社詳解（**含選項字母，一定要改寫**）：Jacky想把那隻可憐的狗兒帶回家，但他不確定他媽媽是否喜歡狗。(A) 如何　(B) 什麼　(C) 是否　(D) 何者。whether為「是否」，後接子句，表示「不知是否喜歡狗」。

### id 563　會考／名詞子句、間接問句

> A- wei: This typhoon is so terrible! A- fen: Yes, I'm not sure ＿＿ we can still go fishing tomorrow.
>
> 選項：who／what／which／whether　**答案：whether**

### id 564　會考／名詞子句、間接問句

> Alice learned from the TV news ＿＿ Nora Jones was coming to Taiwan the next day.
>
> 選項：that／where／which／whether　**答案：that**

### id 565　會考／名詞子句、間接問句

> My father told me last night ＿＿ we're going to the Food Festival this weekend. My brother and I felt very excited.
>
> 選項：whether／where／what／that　**答案：that**

出版社詳解（**含選項字母，一定要改寫**）：此句是 that 所引導的名詞子句作為 told 的受詞，以說明父親昨晚所說的事情，故選 (D)。

### id 566　會考／名詞子句、間接問句

> I was surprised to know from the newspaper yesterday ＿＿ flowers do not always smell sweet; some can smell like dead fish.
>
> 選項：that／when／where／which　**答案：that**

出版社詳解（**含選項字母，一定要改寫**）：子句 flowers do not always smell sweet 句意完整，不缺主詞、受詞、時間或地點，因此此子句應為 that 引導的名詞子句當主要子句 know 的受詞，故選 (A)。

### id 567　會考／名詞子句、間接問句

> Alan works hard in his new job, and he wants to know ＿＿ his boss feels about him.
>
> 選項：how／that／whether／why　**答案：how**

出版社詳解（**含選項字母，一定要改寫**）：由語意可知，Alan 想知道他的老闆對他的感覺「如何」，用疑問詞 how 引導的名詞子句當受詞，故選 (A)。

### id 569　會考／關係代名詞

> I need someone ＿＿ his work to take out the garbage for me.
>
> 選項：finish／finished／has finished／who has finished　**答案：who has finished**

### id 570　會考／關係代名詞

> The movie is about a true story ＿＿ happened in Korea in 1945.
>
> 選項：it／that／what／when　**答案：that**

### id 571　會考／關係代名詞

> "Are you dating anyone special now?" is a question that popular movie stars ＿＿ in an interview.
>
> 選項：to be often asked／are often asked／being often asked／who are often asked　**答案：are often asked**

出版社詳解（**含選項字母，一定要改寫**）：that 為關係子句用來形容 question，若選 (A)、(C)、(D)，that 引導的子句中的主詞 movie stars 會沒有主要動詞，故選 (B)。

### id 572　會考／關係代名詞

> Eva: What's your ideal mate like? Ada: Well, I want a husband who ＿＿ well. I enjoy eating, but I hate kitchens.
>
> 選項：cook／cooks／cooking／to cook　**答案：cooks**

### id 573　會考／關係代名詞

> I like to read comic books ＿＿ me laugh.
>
> 選項：made／to have made／that make／which makes　**答案：that make**

出版社詳解（**含選項字母，一定要改寫**）：我喜歡看會逗我笑的漫畫書。本題是測驗關係代名詞的用法；comic books 為物，故關係代名詞應用 which 或 that，而本題的先行詞為複數，動詞用原形即可，正確答案為 (C)。

### id 574　會考／關係代名詞

> Do you remember the girl ＿＿ looked worried at the train station yesterday?
>
> 選項：who／where／which／what　**答案：who**

