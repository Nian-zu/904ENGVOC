# 歷屆基測／會考題庫　補詳解規格（第 3 批，共 10 批）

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

### id 130　基測／字彙

> Joe: Where was Mary last weekend? I ＿＿ her, but no one answered the phone. Tom: I don't know. Why not try again?
>
> 選項：asked／called／found／talked to　**答案：called**

### id 131　基測／字彙

> Our teacher ＿＿ the old lessons before starting a new one.
>
> 選項：reviewed／noticed／previewed／remembered　**答案：reviewed**

### id 132　基測／字彙

> Jim grew up with many animals at home and knows well how to ＿＿ pets.
>
> 選項：belong to／get away from／take care of／wake up　**答案：take care of**

### id 133　基測／字彙

> Susan: It's getting cloudy. Jamie: I think it's going to rain. Susan: I'm glad we have an ＿＿ with us.
>
> 選項：airplane／eraser／example／umbrella　**答案：umbrella**

### id 134　基測／字彙

> Cindy newer got good grade on math tests before, but she did today. Her teacher and classmates were very ＿＿.
>
> 選項：scared／strange／surprised／strict　**答案：surprised**

### id 135　基測／字彙

> The ＿＿ called the police after he caught the girl who took a pair of shoes out of his store without paying.
>
> 選項：cook／mailman／waiter／shopkeeper　**答案：shopkeeper**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A) 餐廳的「廚師」、(B) 郵局的「郵差」、(C) 餐廳的「服務生」、(D) 商店的「店主」。將拿走商店鞋子不付錢的女孩送警應為商店的人，故選 (D)。

### id 136　基測／字彙

> Mr. and Mrs. Jones are crazy about dolls. In the past three years, they have ＿＿ more than one hundred dolls.
>
> 選項：collected／guessed／practiced／repeated　**答案：collected**

出版社詳解（**含選項字母，一定要改寫**）：Jones夫婦對洋娃娃很著迷。過去三年裡，他們己經蒐集超過100個洋娃娃了。(A) 蒐集 (B) 猜想 (C) 練習 (D) 重覆。crazy about...表示「對……感到著迷」。因為對洋娃娃感到著迷，是故collected最符合句意。

### id 137　基測／字彙

> Nancy: We want to invite everyone at school to the party, but there are so many cards to write. Jimmy: Why not put some ＿＿ on the walls of our school? Everyone will get the news very soon!
>
> 選項：clocks／e-mails／envelopes／posters　**答案：posters**

### id 138　基測／字彙

> Elsa: What does your cousin do? Paul: She is a ＿＿ and she works in her shoe store for twelve hours every day.
>
> 選項：mailman／nurse／shopkeeper／waiter　**答案：shopkeeper**

### id 139　基測／字彙

> I need a quiet place to study in, because I am going to ＿＿ tomorrow.
>
> 選項：take a test／take a seat／have a bath／have a dialogue　**答案：take a test**

### id 140　基測／字彙

> The ＿＿ last week scared a lot of people. Its strong winds and heavy rains took fifty lives.
>
> 選項：air pollution／soccer game／system／typhoon　**答案：typhoon**

### id 141　基測／字彙

> The driving test is not very difficult, and most people are ＿＿ to pass it.
>
> 選項：able／afraid／correct／serious　**答案：able**

### id 142　基測／字彙

> The poor man's wife was very sick. We did not know how to tell him the bad ＿＿.
>
> 選項：example／health／idea／news　**答案：news**

### id 143　基測／字彙

> The teacher ＿＿ his students vacuum the floor of the classroom after the party.
>
> 選項：asked／wanted／found／had　**答案：had**

### id 144　基測／字彙

> The pants I bought last year are too small now. I think I need a new ＿＿.
>
> 選項：belt／pair／shirt／space　**答案：pair**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 The pants I bought last year are too small now.（我去年買的那件褲子現在太小了。）可知，說話者應是要買「一件」新的，故選 (B)。

### id 145　基測／字彙

> Soccer is a kind of ＿＿ sport. That means you cannot play it by yourself.
>
> 選項：team／popular／funny／boring　**答案：team**

### id 146　基測／字彙

> Denny: I guess Alice likes you. Her face always turns red when you talk to her. David: ＿＿. She's just shy with boys.
>
> 選項：Why not?／I'm really surprised!／That's right!／I don't think so.　**答案：I don't think so.**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「為甚麼不？」、(B)「我真的很訝異？」、(C)「沒錯！」、(D)「我不這麼認為。」。由 David 回答的第二句可知，他並不同意 Denny 對Alice 臉紅原因的想法，故選 (D)。

### id 147　基測／字彙

> If you are not afraid of talking to strangers, you'll have more ＿＿ to make friends.
>
> 選項：languages／opportunities／prescriptions／problems　**答案：opportunities**

### id 148　基測／字彙

> The weather is going to be really ＿＿, so I don't think you should take a heavy coat on your trip.
>
> 選項：clear but windy／cold but dry／cool and wet／hot and sunny　**答案：hot and sunny**

### id 149　基測／字彙

> I put the fish in the ice box to keep it ＿＿.
>
> 選項：fresh／full／new／young　**答案：fresh**

出版社詳解（**含選項字母，一定要改寫**）：由 put the fish in the ice box（把魚放進冰箱）可知，是要讓魚保持「新鮮」，故選 (A)。

### id 150　基測／字彙

> My sister was very ＿＿ with me because I broke her new pencil box.
>
> 選項：popular／shy／honest／angry　**答案：angry**

### id 151　基測／字彙

> Daisy: Are you sure Mr. Johnson is home? He might still be in his office. Helen: Let's ring the ＿＿.
>
> 選項：voice／watch／doorbell／answer　**答案：doorbell**

### id 152　基測／字彙

> I can't believe you ate the ＿＿ piece of pizza and didn't even leave one bite for me.
>
> 選項：last／least／less／most　**答案：last**

### id 153　基測／字彙

> Mrs. Kao: Raymond, there was a phone call for you. Raymond: Oh? Who was it? Mrs. Kao: I don't know, but it was a girl's ＿＿.
>
> 選項：wish／voice／answer／number　**答案：voice**

### id 154　基測／字彙

> Can you help me ＿＿ those cups and dishes? I get a different number each time.
>
> 選項：carry／clean／collect／count　**答案：count**

出版社詳解（**含選項字母，一定要改寫**）：由後句說 I get a different number each time.（我每一次都得到不一樣的數字。），可推知說話者是在做跟數字有關的行為，所以說話者應是請別人幫忙「數」這些杯子和盤子的數量，故選 (D)。

### id 155　基測／字彙

> The soup is not sweet enough. Can you put some ＿＿ in it?
>
> 選項：ice／oil／salt／sugar　**答案：sugar**

### id 156　基測／字彙

> March is the third month of the year. It comes ＿＿ February and April.
>
> 選項：about／before／during／between　**答案：between**

### id 157　基測／字彙

> David: Yesterday a woman bumped into Allen and after that, he couldn't find his ＿＿. Walter: Poor Allen! How much did he lose? David: Not much, but he's worried about the credit cards in it!
>
> 選項：computer／letter／ticket／wallet　**答案：wallet**

### id 158　基測／字彙

> Johnny had been talking about going to England, but never got to go. This summer, he ＿＿ did it.
>
> 選項：also／even／finally／only　**答案：finally**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「也」、(B)「甚至」、(C)「終於」、(D)「僅僅」。依文意，Johnny 之前一直沒去成，今年夏天「終於」做了（去成了），故選 (C)。

### id 159　基測／字彙

> I feel safe in Mr. Johnson's car. He always drives ＿＿.
>
> 選項：heavily／carefully／strangely／dangerously　**答案：carefully**

### id 160　基測／字彙

> Mr. Wang is a ＿＿. He sells food and drinks outside the park every day.
>
> 選項：PE teacher／police officer／street vendor／taxi driver　**答案：street vendor**

### id 161　基測／字彙

> There is serious pollution here. I cannot ＿＿ that there were fish in the water before.
>
> 選項：imagine／examine／link／criticize　**答案：imagine**

### id 162　基測／字彙

> Sam: Sorry, I'm late. Ben: Here you are! I waited for you for one hour and ＿＿ you wouldn't come.
>
> 選項：forgot／found／noticed／thought　**答案：thought**

### id 163　基測／字彙

> Jessie felt sad because she was not ＿＿ to the party. She really wanted to go.
>
> 選項：invited／scared／followed／impressed　**答案：invited**

### id 164　基測／字彙

> Glen is a very ＿＿ TV star; even children know his name.
>
> 選項：famous／hungry／serious／weak　**答案：famous**

### id 165　基測／字彙

> At the end of the baseball game, all the players ＿＿ the fans to thank them for coming to the game.
>
> 選項：agreed with／arrived with／bowed to／checked out　**答案：bowed to**

出版社詳解（**含選項字母，一定要改寫**）：由後句提到 the fans（球迷）和 thank them for coming to the game（感謝他們來看比賽），可推知在比賽結束時，所有的選手向球迷「鞠躬」致謝，故選 (C)。

### id 166　基測／字彙

> Peter and his sister were asked to ＿＿ their parents if they have to go home late.
>
> 選項：believe／call／cheer／date　**答案：call**

### id 167　基測／字彙

> There's something wrong ＿＿ Gina and Greg. They haven't talked to each other for over one month.
>
> 選項：beside／between／during／under　**答案：between**

出版社詳解（**含選項字母，一定要改寫**）：因為 Gina 和 Greg 已經超過一個月沒有和彼此說話了，要表達兩個人「之間」有點不對勁，所以要用介系詞 between，故選 (B)。

### id 168　基測／字彙

> Students should always ＿＿ a new lesson before class so they can understand better in class.
>
> 選項：attend／create／preview／produce　**答案：preview**

### id 169　基測／字彙

> David: Hey! This is a good place for playing ball. Here, ＿＿ it. Jack: Got it!
>
> 選項：finish／catch／create／read　**答案：catch**

### id 170　基測／字彙

> It is very dangerous to play ＿＿. The train may come at any time.
>
> 選項：in the airport／on the playground／on the railway／on the sidewalk　**答案：on the railway**

### id 171　基測／字彙

> Grace: Wow! Is your room always this ＿＿? Bianca: Well, I like to put everything in the right place.
>
> 選項：bright／quiet／tidy／warm　**答案：tidy**

出版社詳解（**含選項字母，一定要改寫**）：由 Bianca 回應「我喜歡把每個東西放在對的位置」，可推測她的房間總是保持「整齊的」，故選 (C)。

### id 172　基測／字彙

> Yi-fen: My ＿＿ doesn't feel very well. Maria: Maybe you ate too much for breakfast.
>
> 選項：computer／future／hobby／stomach　**答案：stomach**

### id 173　基測／字彙

> I like to go ＿＿ in my free time because I can enjoy the fresh air on the sea.
>
> 選項：jogging／fishing／shopping／mopping　**答案：fishing**

### id 174　基測／字彙

> I like summer most because it is the warmest ＿＿ of the year.
>
> 選項：number／season／village／example　**答案：season**

### id 175　基測／字彙

> Good learners are not afraid of ＿＿. In fact, they learn more from looking for the answers.
>
> 選項：asking questions／avoiding problems／copying ideas／criticizing others　**答案：asking questions**

### id 176　基測／字彙

> Different kinds of bears have different colors, but most elephants are ＿＿.
>
> 選項：friendly／gray／heavy／large　**答案：gray**

### id 177　基測／字彙

> Andrew spends long hours studying every night, He is a(n) ＿＿ student.
>
> 選項：hard-working／honest／lucky／polite　**答案：hard-working**

出版社詳解（**含選項字母，一定要改寫**）：Andrew每晚花很長時間念書。他是一個勤奮的學生。(A) 勤奮的 (B) 誠實的 (C) 幸運的 (D) 有禮貌的。第一個句子說Andrew每晚都花很長的時間念書，可推斷他是一個很「勤奮」的學生。

### id 178　基測／字彙

> Nana: Come on, let's have dinner together. Alice: But I'm not ＿＿ yet. I think I'll eat later.
>
> 選項：thin／fine／hungry／bored　**答案：hungry**

### id 179　基測／字彙

> Don't forget to ＿＿ your teeth before you go to bed. It's important to clean them every night.
>
> 選項：bite／brush／count／pull　**答案：brush**

### id 180　基測／字彙

> She didn't finish her work today because she worked too ＿＿.
>
> 選項：quietly／clearly／slowly／politely　**答案：slowly**

### id 181　基測／字彙

> Roy: Why didn't you eat your cake? Kay: I'm still full. Can I ＿＿ it for later? Roy: Sure.
>
> 選項：pass／save／share／stop　**答案：save**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「傳遞；通過」、(B)「保留」、(C)「分享」、(D)「停止」。關鍵詞為 for later，save… for later 表示「把某事留待稍後再做」；由上下文意可知，那蛋糕是 Kay 的，但 Kay 現在很飽，所以想留待稍後再吃，故選 (B)。

### id 182　基測／字彙

> Frank always thinks about too many things, so he cannot ＿＿ in class.
>
> 選項：concentrate／imagine／preview／remember　**答案：concentrate**

### id 183　基測／字彙

> Ally: What happened to your ＿＿? John: Nothing. It always looks terrible after I go swimming. Ally: Well, I think it will look better if you wear a hat.
>
> 選項：eye／hair／hand／leg　**答案：hair**

### id 184　基測／字彙

> After a big party, it took me ＿＿ time to clean the apartment. I'm tired now.
>
> 選項：enough／every／little／some　**答案：some**

出版社詳解（**含選項字母，一定要改寫**）：由後句 I’m tired now.（我現在很疲倦。），可推知前句表達打掃公寓花了「一些」時間，故選 (D)。

### id 185　基測／字彙

> How can you study in the living room when other people are watching TV? I think you need a ＿＿ place.
>
> 選項：cleaner／quieter／safer／smaller　**答案：quieter**

出版社詳解（**含選項字母，一定要改寫**）：其他人在客廳看電視要如何讀書？我認為你需要一個「比較安靜」的地方，故選 (B)。

### id 186　基測／字彙

> Bobby: Where's the food I ordered? I've waited for thirty minutes! Waiter: I'm really sorry, but the kitchen is very busy. You'll have it ＿＿.
>
> 選項：already／early／once／soon　**答案：soon**

出版社詳解（**含選項字母，一定要改寫**）：由 Bobby 說 I’ve waited for thirty minutes!（我已經等了 30 分鐘！）可知，Bobby 點的食物還沒來。故選 (D)。

### id 187　基測／字彙

> Mrs. Li: I think you should take a jacket with you, A-fang. It will get ＿＿ this afternoon. A-fang: OK, Mom, but where's my jacket?
>
> 選項：cold／dark／dry／fine　**答案：cold**

### id 188　基測／字彙

> To avoid accidents, we have to drive ＿＿ all the time.
>
> 選項：heavily／quickly／clearly／carefully　**答案：carefully**

### id 189　基測／字彙

> Fred: That's a great song! Who ＿＿ it? Jean: Arnie did. He's my favorite singer.
>
> 選項：sang／heard／drew／reached　**答案：sang**

### id 190　基測／字彙

> Please speak ＿＿ to those children with hearing problems so that they can read your lips more easily and understand better.
>
> 選項：honestly／politely／quietly／slowly　**答案：slowly**

出版社詳解（**含選項字母，一定要改寫**）：由「那些有聽力問題的兒童能夠比較容易地讀你的唇並了解得更好」可知，是請對方「慢慢地」講，故選 (D)。

### id 191　基測／字彙

> In summer it is ＿＿ to stay in my parents' room because it is air-conditioned.
>
> 選項：comfortable／gentle／impossible／serious　**答案：comfortable**

### id 192　基測／字彙

> Larry, my American friend in Taiwan, has learned to use ＿＿ well and can eat beef noodles the way most Taiwanese people do.
>
> 選項：chopsticks／forks／knives／spoons　**答案：chopsticks**

