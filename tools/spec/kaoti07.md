# 歷屆基測／會考題庫　補詳解規格（第 7 批，共 10 批）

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

### id 384　會考／時式

> Tommy is looking for the watch his uncle ＿＿ him on his birthday.
>
> 選項：gives／gave／to give／has given　**答案：gave**

### id 385　會考／時式

> Mom: Peter, be sure to finish your school report before you go to bed. Peter: OK, Mom, I ＿＿.
>
> 選項：am／do／have／will　**答案：will**

出版社詳解（**含選項字母，一定要改寫**）：母親使用的是祈使句，可判斷 Peter 應該尚未完成報告，而 Peter 回答「好的」，即確認他的確尚未完成報告，故選 (D) 完成式的助動詞，表示 Peter同意「會」在交代的時間完成。

### id 386　會考／時式

> Betty ＿＿ fake watches when the police came.
>
> 選項：sells／is selling／was selling／has sold　**答案：was selling**

### id 387　會考／時式

> Lisa: What ＿＿ this morning? Tina: Well, it's Sunday. I think I'll go to church with my father.
>
> 選項：have you done／are you going to do／did you do／were you doing　**答案：are you going to do**

### id 388　會考／時式

> Betty ＿＿ TV when her little brother fell off the chair.
>
> 選項：watched／was watching／has watched／is going to watch　**答案：was watching**

### id 389　會考／時式

> Jack: There is going to ＿＿ a dance show on Saturday. Would you like to go with me? Nina: Sure, I can't wait for it.
>
> 選項：be／do／get／have　**答案：be**

### id 390　會考／時式

> The fishermen knew little about the island when they ＿＿ there.
>
> 選項：arrived／would arrive／arrive／have arrived　**答案：arrived**

出版社詳解（**含選項字母，一定要改寫**）：由句s中動詞 knew 為過去簡單式，且句意在說明當漁夫們到達時，對島上所知甚少的事實，可知應選時態同為過去簡單式的 arrived；而選項 (B)、(C)、(D) 皆不是簡單過去式；故選 (A)。

### id 391　會考／時式

> Mrs. Smith ＿＿ the movie very much. She has seen it three times.
>
> 選項：liked／likes／has liked／will like　**答案：likes**

### id 392　會考／時式

> Ryan: Would you like to play tennis with me? Dara: No, thanks. ＿＿ it for three hours already. I'm tired now.
>
> 選項：I play／I'm playing／I've played／I'll play　**答案：I've played**

### id 393　會考／時式

> Tina ＿＿ hamburgers for lunch every day last week.
>
> 選項：has／had／has had／was having　**答案：had**

出版社詳解（**含選項字母，一定要改寫**）：Tina上禮拜每天都吃漢堡當午餐。句末的every day last week表示事情發生在過去，而且為一常態，所以動詞用過去簡單式即可，故選 (B)。

### id 394　會考／時式

> We ＿＿ Aunt Polly for a long time, so we visited her last weekend.
>
> 選項：don't see／haven't seen／hadn't seen／wouldn't see　**答案：hadn't seen**

出版社詳解（**含選項字母，一定要改寫**）：拜訪 Polly 阿姨為上週己發生的事，而「我們很久沒有見到她」是比拜訪阿姨更早之前發生的事，應用「過去完成式」表達，故選 (C)。

### id 395　會考／時式

> Lily: When will Uncle Tom come to see me? Mom: He'll visit us this weekend. He ＿＿ me that by e-mail.
>
> 選項：told／tells／will tell／was going to tell　**答案：told**

出版社詳解（**含選項字母，一定要改寫**）：由母親的回答可之她已經知道湯姆叔叔何時要來，表示湯姆叔叔已經藉由電子郵件的方式告知她，故選 (A) 過去式動詞。

### id 396　會考／時式

> See? The strange man I saw yesterday ＿＿ around my house again. Should I call the police?
>
> 選項：walking／is walking／and walked／to walk　**答案：is walking**

出版社詳解（**含選項字母，一定要改寫**）：(who / that) I saw yesterday為形容詞子句，用來形容 The strange man，表「我昨天看到的那名陌生男子」；See? 為 Do you see that? 的簡述，表示說話者「當下」又看到那名陌生男子在他家附近遊蕩，因此須用「現在進行式」，故選 (B)。

### id 397　會考／時式

> Sam: ＿＿ you have a good time at Mr. Moore's house tonight? Tom: Yes. It was a wonderful party. I'm glad I went.
>
> 選項：Do／Did／Will／Would　**答案：Did**

出版社詳解（**含選項字母，一定要改寫**）：Sam：今天晚上你在 Moore 先生家玩的愉快嗎？

### id 398　104／時式

> No one thought James would appear at Katie's party. So when he ＿＿, everyone was surprised and could not believe their eyes.
>
> 選項：would／was／had／did　**答案：did**

出版社詳解（**含選項字母，一定要改寫**）：when 用來引導兩件同時發生的事情。由上下文可知，when 引導的附屬子句缺過去簡單式動詞 appeared (at Katie’s party)，寫作時為避免重複，可以過去簡單式助動詞 did 代替，故選 (D)。

### id 399　會考／時式

> Peter ＿＿ a trip to Yangmingshan and had a good time.
>
> 選項：takes／took／is taking／will take　**答案：took**

### id 400　會考／時式

> Tom ＿＿ ten pounds over the past two months. He looks much thinner now.
>
> 選項：loses／has lost／will lose／was losing　**答案：has lost**

出版社詳解（**含選項字母，一定要改寫**）：over the past two months 表「過去到現在這兩個月期間內」，再從第二句 now 可判斷，前一句在講述「一件事情持續至今」，故選 (B)。

### id 401　會考／時式

> The woman you met in the library yesterday ＿＿ our school a lot of books.
>
> 選項：giving／given／to give／will give　**答案：will give**

### id 402　會考／時式

> John: Have you seen my comic books, Jean? Jean: ＿＿ on your desk yesterday, but Mom took them away this morning.
>
> 選項：They are／They had／They were／They've been　**答案：They were**

### id 403　會考／時式

> Tom: Jean, ＿＿ to the movies with us tonight? Jean: Sorry, I can't. I have an important exam tomorrow.
>
> 選項：did you go／are you going／have you gone／do you go　**答案：are you going**

### id 404　會考／時式

> Christine: Dad, I'm hungry. Do we have anything to eat? Mr. Chen: You can have some bread I ＿＿ from the supermarket. It's on the table.
>
> 選項：am buying／to buy／bought／will buy　**答案：bought**

### id 405　會考／時式

> Stella is a baseball fan. She ＿＿ more than one hundred pictures of famous baseball players.
>
> 選項：has／has been／is／is having　**答案：has**

### id 406　會考／時式

> Alice: Have you ever been to a baseball game? Jamie: No, never. ＿＿ Alice: Sure. Baseball is my favorite sport.
>
> 選項：Do you?／Have you?／Don't you／Haven't you?　**答案：Have you?**

出版社詳解（**含選項字母，一定要改寫**）：Alice：你有沒有去看過棒球比賽？Jamie：不，從來沒有。你呢？Alice：當然有。棒球是我最愛的運動。根據第一句對話，可知詢問過去經驗使用現在完成式，故反問對方是否也有同樣經驗時也用現在完成式。

### id 407　會考／時式

> She ＿＿ to the department store and bought two new sweaters for her husband.
>
> 選項：has gone／is going／went／goes　**答案：went**

### id 408　會考／時式

> Andy: Did Mary ＿＿ that square watch? Lucy: Yes, she just bought it.
>
> 選項：buy／buys／bought／has bought　**答案：buy**

### id 409　會考／時式

> My brother doesn't live with us. He ＿＿ out after he got married.
>
> 選項：has moved／will move／was moving／moved　**答案：moved**

出版社詳解（**含選項字母，一定要改寫**）：我哥哥不和我們住在一起。他結婚後就搬出去住了。第二句的時間子句中的時態為過去簡單式，故主要子句中的時態亦同。

### id 410　107／時式

> When the baby cried, Mr. Wu ＿＿ in the kitchen and did not hear it.
>
> 選項：cooked／was cooking／has cooked／is going to cook　**答案：was cooking**

出版社詳解（**含選項字母，一定要改寫**）：由「沒有聽到寶寶哭」可知，當寶寶哭的時候，吳先生「正在」煮飯，用過去進行式，故選 (B)。

### id 411　會考／時式

> I ＿＿ swimming for several years before I went to this high school. I gave it up because of heavy schoolwork.
>
> 選項：have practiced／am practicing／practiced／would practice　**答案：practiced**

### id 412　115／時式

> Mr. Olson went to the doctor when he found he ＿＿ his hair.
>
> 選項：was losing／is losing／will lose／has lost　**答案：was losing**

出版社詳解（**含選項字母，一定要改寫**）：由主要子句 went to the doctor、found 可知為過去時間，描述當時「正在」失去他的頭髮，應用過去進行式，故選 (A)。

### id 413　115／時式

> Do you know what Lindsey's first job was? Before becoming a movie star, she ＿＿ the floors at the supermarket.
>
> 選項：mops／is mopping／has mopped／mopped　**答案：mopped**

出版社詳解（**含選項字母，一定要改寫**）：由問句問「第一份工作」且提及「成為影星之前」可推知，在超級市場拖地為過去事件，且已於過去結束，用過去簡單式，故選 (D)。

### id 414　會考／時式

> Tom: Sam, could you help me in the kitchen now? Sam: No, I ＿＿ TV. It's the most important game of the season.
>
> 選項：watch／watched／have watched／am watching　**答案：am watching**

出版社詳解（**含選項字母，一定要改寫**）：由問句中的 now 及後句「這是本季最重要的比賽」可推知，Sam「正在」看電視，用現在進行式，故選 (D)。

### id 415　會考／be 動詞、助動詞

> ＿＿ the dog that bites people yours? You should keep it home.
>
> 選項：Can／Does／Has／Is　**答案：Is**

出版社詳解（**含選項字母，一定要改寫**）：the dog 為第三人稱單數，需選用第三人稱單數 be 動詞 Is，故選 (D)。

### id 416　會考／be 動詞、助動詞

> Ken's brothers like to watch tennis, but Ken ＿＿. He is crazy about baseball.
>
> 選項：is／isn't／does／doesn't　**答案：doesn't**

出版社詳解（**含選項字母，一定要改寫**）：由前半句的動詞 like 可知為現在簡單式，又連接詞 but 的前半句為肯定語氣，故後半句須為否定語氣，故選 (D)。

### id 417　會考／be 動詞、助動詞

> Melody has a great interest in planting flowers, but her sister ＿＿. She can't even stay in the garden for one minute.
>
> 選項：can't／doesn't／isn't／won't　**答案：doesn't**

出版社詳解（**含選項字母，一定要改寫**）：本題考對等連接詞 but 的用法，前句「Melody 對種花很有興趣」為現在簡單式，故 but 所接的句子也應為現在簡單式，故選 (B)。

### id 418　會考／be 動詞、助動詞

> Mom: Oh, no! Your sister forgot her sports shoes. When ＿＿ she have PE class? Can you take the shoes to her school? Peter: It's in the afternoon. Don't worry. I'll bring them to her.
>
> 選項：did／does／has／is　**答案：does**

出版社詳解（**含選項字母，一定要改寫**）：由上下對話可知媽媽是在詢問 Peter 的姐姐何時有體育課，由上下語意可知時態為現在簡單式，又因 she 是第三人稱單數，故選 (B)。

### id 419　會考／be 動詞、助動詞

> Becky: Do you like watching cooking programs on TV? Diana: No, I don't, but my twin brother ＿＿. He's very fond of cooking.
>
> 選項：does／do／is／are　**答案：does**

### id 420　會考／be 動詞、助動詞

> Jane: Did you get up early this morning? Tina: No, I didn't, but my brother ＿＿. He gets up early every day.
>
> 選項：does／is／did／was　**答案：did**

### id 421　會考／be 動詞、助動詞

> Allen: ＿＿ you have twenty minutes right now? I need to talk to you. Bruce: Sure! Come on in.
>
> 選項：Are／Do／Have／Should　**答案：Do**

### id 422　會考／be 動詞、助動詞

> At first, my bookstore's business ＿＿ not very good. But now it is doing quiet well.
>
> 選項：is／does／was／did　**答案：was**

出版社詳解（**含選項字母，一定要改寫**）：剛開始，我書局的生意不怎麼好，但是現在還不錯。此題在敘述事情的變化「剛開始……但現在……」。剛開始講的是過去的事，因此動詞須用過去式。又因good為形容詞，因此可知前面的動詞應為be動詞，因此答案選 (C)。

### id 423　會考／be 動詞、助動詞

> Jane always does well on English test, but her sisters ＿＿.
>
> 選項：doesn't／aren't／don't／didn't　**答案：don't**

### id 424　會考／be 動詞、助動詞

> Frank read a comic book yesterday, but his brother ＿＿.
>
> 選項：does／doesn't／did／didn't　**答案：didn't**

### id 425　會考／be 動詞、助動詞

> Linda: Do you have to get up early in the morning? Peter: Yes, I ＿＿. I can't be late for school.
>
> 選項：do／can／have／am　**答案：do**

### id 426　會考／be 動詞、助動詞

> Betty goes jogging every day in the park, and Allen ＿＿, too.
>
> 選項：is／does／has／was　**答案：does**

### id 427　會考／be 動詞、助動詞

> Paul: ＿＿ Shelly's father a businessman? Carl: I don't think so. I remember he teaches English.
>
> 選項：Are／Is／Do／Does　**答案：Is**

### id 428　會考／be 動詞、助動詞

> Ms. Wu: What animals ＿＿ your sister like? Herbert: She likes lions and tigers.
>
> 選項：do／does／are／is　**答案：does**

### id 429　會考／be 動詞、助動詞

> Simon: Why ＿＿ Jerry and Lisa play cards with us? Henry: Because they want to go to the movies.
>
> 選項：don't／isn't／aren't／doesn't　**答案：don't**

### id 430　會考／be 動詞、助動詞

> David: Have you seen John's sister? Kevin: Yes, I ＿＿. She's the most beautiful girl I've ever seen.
>
> 選項：have／had／did／saw　**答案：have**

### id 431　會考／be 動詞、助動詞

> Many of my classmates have had the experience of taking an airplane, but I ＿＿.
>
> 選項：don't／wasn't／won't／haven't　**答案：haven't**

### id 432　會考／be 動詞、助動詞

> He ＿＿ at home. He's in his office now.
>
> 選項：isn't／can't／hasn't／doesn't　**答案：isn't**

### id 434　會考／被動式

> Mr. Chen has a loud voice. His voice can ＿＿ clearly even in that big classroom.
>
> 選項：hear／be heard／be hearing／have heard　**答案：be heard**

### id 435　會考／被動式

> These pictures ＿＿ when we took a trip to Kenting National Park.
>
> 選項：took／will take／were taken／will be taken　**答案：were taken**

### id 436　會考／被動式

> A new road is going to ＿＿ in town because traffic is getting busier and busier.
>
> 選項：build／building／be built／have built　**答案：be built**

### id 437　會考／被動式

> Alison doesn't like ＿＿ what to do. She only does things she wants to do.
>
> 選項：told／to tell／be told／to be told　**答案：to be told**

出版社詳解（**含選項字母，一定要改寫**）：由後句可知，Alison 只做自己想做的事，可知她不喜歡「被告知」該做什麼，故用被動式 be told，而 like 後可接 to V，故選 (D)。

### id 438　會考／被動式

> Most of Jeff's best books ＿＿ when he was sick and poor.
>
> 選項：have written／were written／would write／wrote　**答案：were written**

出版社詳解（**含選項字母，一定要改寫**）：Jeff 大部分最好的作品都是在他身體不適和窮困的時候完成的。when 在這裡表示前後兩件事情發生在同一時間、背景，兩句的時態應同為過去式；而書是「被人寫成的」，所以要用被動式，(B) 為正確的答案。

### id 439　會考／被動式

> Many famous people visit this restaurant. Popular singers like A-mei and Jay Chou ＿＿ here with their friends.
>
> 選項：to be often seen／often seen／are often seen／and are often seen　**答案：are often seen**

出版社詳解（**含選項字母，一定要改寫**）：like A-mei and Jay Chou 為 popular singers 的後位修飾，表示「像……」，因此本句缺動詞；而 seen 為 see 的過去分詞，句中要有 be 動詞來形成被動語態，表示「被看見」，故選 (C)。

### id 440　會考／被動式

> Susan: Oh, no! The door and the window ＿＿! Victor: Who could have done this? Susan: Go in quickly and see if we've lost anything.
>
> 選項：are breaking／have broken／were broken／will break　**答案：were broken**

### id 441　會考／名詞、代名詞

> Tom: I need an eraser. Can I use yours? Judy: Sure. I'm not using ＿＿ now.
>
> 選項：another／each／it／yours　**答案：it**

出版社詳解（**含選項字母，一定要改寫**）：Judy 的回答是指自己的橡皮擦，兩人都知道「說的是哪一個已指定物品」，故用 it 代指。

### id 442　會考／名詞、代名詞

> I think ＿＿ is more fun to go to the movies with my friends than with my family.
>
> 選項：that／there／one／it　**答案：it**

出版社詳解（**含選項字母，一定要改寫**）：我覺得跟朋友去看電影比跟家人去有趣多了。故選 (D)。

### id 443　會考／名詞、代名詞

> Mrs. Luo: Who put these socks in the refrigerator? Mr. Luo: I don't know. They're not ＿＿. Ask your son.
>
> 選項：me／mine／my／myself　**答案：mine**

出版社詳解（**含選項字母，一定要改寫**）：由上下文可推測，空格應指my shocks，當前面已提過同一事物時，可以用所有格代名詞代替，意思同於「所有格＋名詞」，因此故選 (B)。

### id 444　會考／名詞、代名詞

> ＿＿ exercise after work is a good way for me to forget the troubles in the office.
>
> 選項：Playing／Making／Going／Doing　**答案：Doing**

出版社詳解（**含選項字母，一定要改寫**）：exercise 當名詞用時，動詞用 do 表示「做運動」，故選 (D)。

### id 445　會考／名詞、代名詞

> Michelle Walden, ＿＿ of the best basketball players in our school history, was called "Flying Walden" because she could jump very high.
>
> 選項：any／each／one／who　**答案：one**

出版社詳解（**含選項字母，一定要改寫**）：用 one 代替 Michelle Walden，表示她是「在校史中的最佳球員之一」，故選 (C)。

### id 446　會考／名詞、代名詞

> ＿＿ of my sisters are older than I am. I'm the youngest of the three children in my family.
>
> 選項：Both／Few／Most／Some　**答案：Both**

出版社詳解（**含選項字母，一定要改寫**）：由後句可知共有「三個孩子」，扣掉說話者本身，可知是其「兩位姐姐」，兩位的數量代名詞用 both，故選 (A)。

### id 447　會考／名詞、代名詞

> Kate: Earl, is that tall boy your brother? Earl: Yes, ＿＿. Kate: But you two look so different!
>
> 選項：it is／he is／that is／you are　**答案：he is**

