# 歷屆基測／會考題庫　補詳解規格（第 10 批，共 10 批）

## 你要做什麼

下面有 **60 題**歷屆基測／會考真題。題目本身（題幹、四個選項、答案）**已經完成，不要改**。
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

### id 575　會考／關係代名詞

> The boys ＿＿ are coming to my office tomorrow were my students five years ago.
>
> 選項：who／they／those／whose　**答案：who**

### id 576　會考／關係代名詞

> At dinner time, I often enjoy telling Mom everything ＿＿ at school.
>
> 選項：happened／was happening／that happened／which happening　**答案：that happened**

### id 577　115／關係代名詞

> I thought the girl ＿＿ was Kate, but it was her sister, Candy. They sounded almost the same.
>
> 選項：answered the phone／she answered the phone／who answered the phone／and answered the phone　**答案：who answered the phone**

出版社詳解（**含選項字母，一定要改寫**）：由後方已有主要動詞 was 可知空格為關係子句修飾先行詞 the girl，先行詞為「人」關係代名詞用 who / that，且在關係子句中作主詞時不可省略，故選 (C)。

### id 578　會考／連接詞

> John: Will you be at Linda's party this Sunday? I'd like you to meet my girlfriend. Tony: Sure, if Linda ＿＿ me. But I haven't got any call yet.
>
> 選項：will invite／had invited／has invited／invites　**答案：invites**

出版社詳解（**含選項字母，一定要改寫**）：因為「還沒收到邀請」，可知 if 是表未來的條件句，此時應用現在簡單式代替未來式，故選 (D)。

### id 579　會考／連接詞

> The famous writer likes to write at this coffee shop. He comes in the early morning and stays here writing ＿＿ it is closed.
>
> 選項：after／because／until／when　**答案：until**

出版社詳解（**含選項字母，一定要改寫**）：until 表「直到……為止」，指持續做某件事情直到某時間點，句意為一直待在咖啡廳「直到」它關門。

### id 580　會考／連接詞

> I can't find my history book, ＿＿ I know it's somewhere in the living room.
>
> 選項：because／but／since／until　**答案：but**

出版社詳解（**含選項字母，一定要改寫**）：前句提到「找不到歷史課本」，而後句提到「知道它在客廳的某處」，前後句為語意相反的語句，要用連接詞 but 連接，故選(B)。

### id 581　會考／連接詞

> Mr. Hu speaks good English ＿＿ he lived in the U.S. for many years.
>
> 選項：because／but／so／whether　**答案：because**

出版社詳解（**含選項字母，一定要改寫**）：前句「胡先生能說流利的英文」和後句「他在美國住了很多年」，兩句語意為因果關係，且後句表「原因」，故用 because（因為）來連接兩句，故選 (A)。

### id 582　會考／連接詞

> ＿＿ going shopping, Dad asked me if Mom would eat at home tonight. He wanted to know what he should buy for the dinner.
>
> 選項：Without／Until／By／Before　**答案：Before**

出版社詳解（**含選項字母，一定要改寫**）：由「爸爸要知道自己該買什麼」，可推測爸爸是在外出購物「之前」詢問，故選 (D)。

### id 583　104／連接詞

> Tonight I'll stay at an office until I ＿＿ the work.
>
> 選項：finish／am finishing／finished／will finish　**答案：finish**

出版社詳解（**含選項字母，一定要改寫**）：以 until 連接的時間子句中，用現在簡單式來描述將來的事情，故選 (A)。

### id 584　會考／連接詞

> If the weather is fine this weekend, my family ＿＿ to the beach for two days.
>
> 選項：go／went／have gone／will go　**答案：will go**

### id 585　會考／連接詞

> Josh has planned to make a trip to New York and ＿＿ some of his friends there.
>
> 選項：visit／visits／visiting／visited　**答案：visit**

出版社詳解（**含選項字母，一定要改寫**）：本句 planned 後面用 and 連接兩個to+V，and後面省略 to，兩者形式應一致，故選 (A)。

### id 586　會考／連接詞

> If Frank ＿＿ to the office tonight, give this package to him.
>
> 選項：came／comes／has come／will come　**答案：comes**

### id 587　會考／連接詞

> Enya got up early this morning ＿＿ she did not want to be late for her trip.
>
> 選項：if／but／though／because　**答案：because**

### id 588　會考／連接詞

> A-hong can speak two foreign languages, ＿＿ his brothers can't.
>
> 選項：but／or／so／then　**答案：but**

### id 589　會考／連接詞

> Elsa hates going shopping, ＿＿ she went last night when her grandpa asked her to buy some medicine for him.
>
> 選項：because／but／if／so　**答案：but**

出版社詳解（**含選項字母，一定要改寫**）：由前句 Elsa 討厭去逛街購物可知，後句她昨晚為了爺爺請她買藥而去購物，可推知兩句在語氣上不相符。用連接詞 but 做語氣上的轉折最合適，故選 (B)。

### id 590　會考／連接詞

> Jane: I heard you went to Yangmingshan last spring vacation. Dick: We not only visited the park ＿＿ took a hot-spring bath. It was a great trip.
>
> 選項：by the way／but also／after／and　**答案：but also**

### id 591　會考／連接詞

> Linda: Jenny, will you still be here this afternoon? Jenny: Yeah, I think I'll stay ＿＿ five. Then I'll leave for dinner.
>
> 選項：at／for／since／until　**答案：until**

出版社詳解（**含選項字母，一定要改寫**）：由回應 Yeah（是啊）可知 Jenny 會留在這裡，又後句表示 Then I’ll leave for dinner.（然後我才會離開去吃晚餐。），可知 Jenny 會留在這裡「直到」五點，故選 (D) until。

### id 592　會考／連接詞

> John felt much better ＿＿ he took the medicine the doctor gave him.
>
> 選項：if／so／than／after　**答案：after**

### id 593　會考／連接詞

> Mr. Green was very angry with his daughter ＿＿ she always put her dirty socks on the dinning table.
>
> 選項：although／because／but／until　**答案：because**

出版社詳解（**含選項字母，一定要改寫**）：Green先生非常生他女兒的氣，因為她總是把她的髒襪子放在餐桌上。(A) 雖然　(B) 因為　(C) 但是　(D) 直到。由題目前後可得知本題是在闡述因果關係的兩個句子；前句是結果（生氣），後句是原因（髒襪子放在餐桌上），用對等連接詞來連接兩句，所以最適合的答案為 (B)。

### id 594　會考／連接詞

> I've wanted to read The Diary of a Young Girl for months, ＿＿ today I finally borrowed the book from the library.
>
> 選項：and／since／so／until　**答案：and**

出版社詳解（**含選項字母，一定要改寫**）：想看這本書「有數月之久」，「而」今天終於借到了這本書，故選 (A)。因為「終於」所產生的語氣，使前後兩子句間沒有強烈的因果關係，故不選 (C)。

### id 595　會考／連接詞

> My grandmother believes that young children in big cities get sick easily ＿＿ the air is dirty.
>
> 選項：because／before／but／whether　**答案：because**

### id 596　會考／連接詞

> Dad: Are you going out? It's really late now. Mitch: I know, but it's the last day to buy tickets to the World Cup games, ＿＿ I must go.
>
> 選項：if／or／so／though　**答案：so**

出版社詳解（**含選項字母，一定要改寫**）：由 Mitch 上一句表示 it’s the last day to buy tickets to the World Cup game（今天是世界盃比賽售票的最後一天），可知雖然 Mitch 知道時間很晚了，但是因為今天是售票的最後一天，「所以」他還是一定要出門，故選 (C)。

### id 597　會考／連接詞

> ＿＿ Annie knows fast food is not good for her health, she still eats it.
>
> 選項：Although／Because／If／When　**答案：Although**

出版社詳解（**含選項字母，一定要改寫**）：四個選項均為連接詞，分別為 (A)「雖然」、(B)「因為」、(C)「如果」、(D)「當」。主要子句的關鍵字為「仍舊吃」速食，依文意應選 (A)。

### id 598　會考／連接詞

> Da-fa is cleaning the house ＿＿ some of his friends are coming for dinner.
>
> 選項：because／but／if／so　**答案：because**

### id 599　會考／連接詞

> It was an exciting moment for Mr. and Mrs. Wang ＿＿ they learned that they were going to have a baby.
>
> 選項：what／when／whether／why　**答案：when**

### id 600　會考／連接詞

> It was very hot when we got to Kenting National Park, ＿＿ we still had a good time there.
>
> 選項：or／so／but／because　**答案：but**

### id 601　會考／連接詞

> Sue is very sick and has to stop working for several weeks. But ＿＿ she feels better, she will get back to work.
>
> 選項：so far／since then／because／as soon as　**答案：as soon as**

### id 602　會考／連接詞

> ＿＿ Joe looks strong, in fact he gets sick easily.
>
> 選項：Because／If／Though／When　**答案：Though**

### id 603　會考／連接詞

> If we play some interesting games in class, there ＿＿ more fun in learning English.
>
> 選項：are／has／will be／will have　**答案：will be**

### id 604　會考／連接詞

> Do you remember the CD I was looking for for months? I ＿＿ found it in a small shop. Look, here it is!
>
> 選項：almost／even／finally／still　**答案：finally**

### id 605　113／連接詞

> John will stay with his sister until he ＿＿ an apartment.
>
> 選項：will find／would find／finds／found　**答案：finds**

出版社詳解（**含選項字母，一定要改寫**）：until 引導的時間副詞子句，用現在簡單式表未來，故選 (C)。

### id 606　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Lora likes to eat bananas that are already a little brown on the outside, and so ＿＿ I.
>
> 選項：am／do／have／will　**答案：do**

出版社詳解（**含選項字母，一定要改寫**）：本題考附和句，前句是現在簡單式一般動詞，且後句主詞是 I，因此附和句助動詞要用 do，故選 (B)。

### id 607　會考／特殊句構（there is、祈使句、附加問句、used to等）

> There ＿＿ more than twenty clubs in our school. Which one would you like to join?
>
> 選項：has／have／is／are　**答案：are**

出版社詳解（**含選項字母，一定要改寫**）：表達「在……有……」時，須使用 there is / are 句型，本句主詞為「超過二十個社團」，須選複數 be動詞 are，故選 (D)。

### id 608　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Jenny: How many countries ＿＿ in Europe? Betty: I'm not sure.
>
> 選項：is it／is there／are they／are there　**答案：are there**

### id 609　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Oscar: I'm going to the museum. Bus Number 286 goes there, ＿＿? David: Yes, but you can take a Number 287, too.
>
> 選項：does it／doesn't it／is it／isn't it　**答案：doesn't it**

### id 610　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Rose: It's time to go to bed. You have to get up early tomorrow, ＿＿? Nina: Yes, my class is going hiking tomorrow.
>
> 選項：can't you／don't you／aren't you／haven't you　**答案：don't you**

### id 611　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Playing video games is fun, ＿＿?
>
> 選項：do they／aren't they／does it／isn't it　**答案：isn't it**

### id 612　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Judy: The ball game will be on TV tomorrow at six in the morning. Lucy: ＿＿ up early and you won't miss it.
>
> 選項：Get／To get／Getting／Gets　**答案：Get**

### id 613　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Somewhere along the road, ＿＿ a shop which sells things from foreign countries.
>
> 選項：that is／it is／it has／there is　**答案：there is**

出版社詳解（**含選項字母，一定要改寫**）：本句將地方副詞放句首引導表示強調，原句為 There is a shop somewhere along the road.，故選 (D)。另三個選項的指示代名詞 that 與代名詞 it 若放於句中，所指不明，故不選。

### id 614　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Little Jenny was not sure if the strange old man was still following her, but she was just ＿＿.
>
> 選項：too angry to talk／too difficult to be with／too tired to follow／too scared to look back　**答案：too scared to look back**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「生氣到無法說話」、(B)「難相處到無法與之為伍」、(C)「累到無法跟著」、(D)「害怕到無法回頭看」。依文意， Jenny 即使不確定那老人是否仍繼續跟著她，她就是害怕到無法回頭看，故選 (D)。

### id 615　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Wendy: Do you know where the library is? Simon: Just ＿＿ going for two more blocks and you'll see it.
>
> 選項：keep／to keep／keeping／keeps　**答案：keep**

出版社詳解（**含選項字母，一定要改寫**）：Wendy：你知不知道圖書館在哪裡？Simon：只要再直走兩個街區你就會看見了。本句為祈使句的用法，故使用原形動詞。

### id 616　會考／特殊句構（there is、祈使句、附加問句、used to等）

> My husband ＿＿ send me flowers every week before we got married. But now he never does.
>
> 選項：should／used to／was going to／was afraid to　**答案：used to**

### id 617　會考／特殊句構（there is、祈使句、附加問句、used to等）

> ＿＿ carefully before you buy a new house.
>
> 選項：Thinking／To think／Thinks／Think　**答案：Think**

### id 618　會考／特殊句構（there is、祈使句、附加問句、used to等）

> A-ming: Dad, can I go dancing tomorrow? Mr. Wu: ＿＿ your homework and we'll talk about it.
>
> 選項：Finishes／Finishing／To finish／Finish　**答案：Finish**

### id 619　106／特殊句構（there is、祈使句、附加問句、used to等）

> ＿＿ a map with you when you go to a place for the first time.
>
> 選項：Have taken／Take／Taking／To take　**答案：Take**

出版社詳解（**含選項字母，一定要改寫**）：依句子結構，when 之前為主要子句，而主要子句缺主詞與動詞，因此空格要填入省略主詞 You 的動詞 Take 以形成祈使句結構，故選 (B)。

### id 620　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Paul: What did you find under his desk? Tom: Oh. ＿＿ all kinds of things: a basketball, pencils, a hat, and fries!
>
> 選項：there were／it was／it had／there was　**答案：there were**

### id 621　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Grace: How many people ＿＿ in the office when the fire happened? Harry: Five. Luckily, nobody got hurt.
>
> 選項：did they／had they／were there／would there be　**答案：were there**

出版社詳解（**含選項字母，一定要改寫**）：Grace：火災發生時有多少人在辦公室裡？Harry：五個人。幸運的是，沒有人受傷。

### id 622　會考／特殊句構（there is、祈使句、附加問句、used to等）

> The tall man over there is our new English teacher, ＿＿?
>
> 選項：is he／is there／isn't he／isn't there　**答案：isn't he**

### id 623　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Robert: Charles wanted to borrow $1,000 from me yesterday. Mandy: You didn't lend him the oney, ＿＿?
>
> 選項：would you／wouldn't you／did you／didn't you　**答案：did you**

### id 624　會考／特殊句構（there is、祈使句、附加問句、used to等）

> ＿＿ will be a welcome party next week for the new students. Will you come with me?
>
> 選項：It／There／They／We　**答案：There**

### id 625　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Lucy: Do you think Sally and Martin should get married? Rose: Why not? They love each other, ＿＿?
>
> 選項：will they／won't they／do they／don't they　**答案：don't they**

### id 626　會考／特殊句構（there is、祈使句、附加問句、used to等）

> When I entered the house for the first time, I found ＿＿ was a big round table in the living room.
>
> 選項：it／that／there／this　**答案：there**

出版社詳解（**含選項字母，一定要改寫**）：本句句意為「第一次進到房子之後，我發現客廳有一個大圓桌」，故選 (C)。

### id 627　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Alice really likes having noodles for breakfast, ＿＿?
>
> 選項：doesn't she／is she／hasn't she／did she　**答案：doesn't she**

出版社詳解（**含選項字母，一定要改寫**）：句中的動詞為現在式 likes，並為肯定句，故附加問句用 doesn’t she，故選 (A)。

### id 628　會考／特殊句構（there is、祈使句、附加問句、used to等）

> (In the teachers' office) Miss Huang: Sue, ＿＿ students in the classroom? Miss Cheng: I don't think so. School's over. Miss Huang: But I hear people talking over there.
>
> 選項：are they／do they／is there／are there　**答案：are there**

### id 629　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Now we have to take a taxi home because ＿＿ are no buses after eleven o'clock.
>
> 選項：here／there／they／we　**答案：there**

### id 630　會考／特殊句構（there is、祈使句、附加問句、used to等）

> She's going to Europe, ＿＿ she?
>
> 選項：doesn't／hasn't／isn't／won't　**答案：isn't**

### id 631　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Grace: How many pencils ＿＿ in your pencil box? Allen: Only one.
>
> 選項：are there／are they／is there／is it　**答案：are there**

### id 632　會考／特殊句構（there is、祈使句、附加問句、used to等）

> You've studied English for a long time, ＿＿?
>
> 選項：did you／didn't you／have you／haven't you　**答案：haven't you**

### id 633　會考／特殊句構（there is、祈使句、附加問句、used to等）

> Jo won't be happy if you're late for his party tonight, so ＿＿ sure that you arrive on time.
>
> 選項：make／makes／to make／is making　**答案：make**

出版社詳解（**含選項字母，一定要改寫**）：要對方準時抵達，應用祈使句，省略主詞 you，以原形動詞 make 開頭，故選 (A)。

### id 634　115／特殊句構（there is、祈使句、附加問句、used to等）

> Having three cups of coffee a day can't be bad for our health, ＿＿?
>
> 選項：can it／can they／is it／are they　**答案：can it**

出版社詳解（**含選項字母，一定要改寫**）：由直述句的主詞為動名詞片語 Having three cups of coffee a day 可知，須視為單數的一件事，代名詞用 it 取代，又句中使用否定助動詞 can’t 可知，附加問句需用肯定 can it，故選 (A)。

