# 歷屆基測／會考題庫　補詳解規格（第 2 批，共 10 批）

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

### id 67　基測／字彙

> Jack likes to ＿＿. He always tells his friends that he has many beautiful girlfriends.
>
> 選項：get off／give up／shut up／show off　**答案：show off**

### id 68　基測／字彙

> Deborah put some sugar and cream in her coffee to make it ＿＿ better.
>
> 選項：taste／tasted／tasting／to taste　**答案：taste**

### id 69　基測／字彙

> It's ＿＿ me a lot of time to find out what I really want to do in the future.
>
> 選項：paying／spending／taking／using　**答案：taking**

出版社詳解（**含選項字母，一定要改寫**）：句首的 It 代替 to find out what I really want to do in the future，而「花費時間」的動詞應用 take，故選 (C)。

### id 70　基測／字彙

> The test was very difficult. Only five students in my class ＿＿ it.
>
> 選項：crossed／passed／saved／shared　**答案：passed**

### id 71　基測／字彙

> Ms. Li: How much is this pencil? Albert: It's 15 dollars. Ms. Li: Sorry, but I don't have any ＿＿ now. Here's 1,000 dollars. Albert: That's all right.
>
> 選項：bill／change／money／wallet　**答案：change**

### id 72　基測／字彙

> Andy is very fond of having parties, so he often ＿＿ his friends to his house on the weekend.
>
> 選項：follows／invites／remembers／visits　**答案：invites**

### id 73　基測／字彙

> Harry: Tomorrow is Mom's birthday. Let's buy some flowers for her. Cindy: Good idea. I know she likes ＿＿ best.
>
> 選項：chocolates／dresses／rings／roses　**答案：roses**

### id 74　基測／字彙

> Ted: Why didn't Andy do his homework? Joe: He said he lost his workbook last night. Ted: Do you believe him? I think it's just a(n) ＿＿.
>
> 選項：excuse／interest／program／question　**答案：excuse**

### id 75　基測／字彙

> Math is ＿＿ for me. I never get good grades on tests.
>
> 選項：afraid／difficult／interesting／comfortable　**答案：difficult**

### id 76　基測／字彙

> Judy: I'm thirsty. Can we get something to drink? Terry: Sure. There's a ＿＿ just one block away from here. Let's go there and buy some juice.
>
> 選項：supermarket／restroom／post office／fire station　**答案：supermarket**

出版社詳解（**含選項字母，一定要改寫**）：Judy：我口渴了。我們可以喝點什麼嗎？

### id 77　基測／字彙

> Fred has a ＿＿ for languages. He can speak Japanese, French and Russian.
>
> 選項：brand／joke／report／talent　**答案：talent**

### id 78　基測／字彙

> The poor family have only ＿＿ bread for today. Nothing is left for them to eat tomorrow.
>
> 選項：enough／few／much／other　**答案：enough**

出版社詳解（**含選項字母，一定要改寫**）：由後句「沒有剩下讓他們明天吃的麵包」可知，應選 (A) enough指「足夠的」，表示「那戶窮苦人家的麵包只夠今天吃。」故選 (A)。

### id 79　基測／字彙

> If we want to win the ball game, we'll have to ＿＿ long hours every day.
>
> 選項：celebrate／follow／grow／practice　**答案：practice**

### id 80　基測／字彙

> The weather in May ＿＿ a lot. Sometimes it rains in the morning but becomes fine in the afternoon.
>
> 選項：produces／creates／changes／celebrates　**答案：changes**

### id 81　基測／字彙

> My dog hates to take a bath. It usually ＿＿ me one hour to make him clean.
>
> 選項：needs／spends／takes／uses　**答案：takes**

### id 82　基測／字彙

> The movie star does not like his family to ＿＿ in public places with him; he does not want people to know who they are.
>
> 選項：agree／appear／cheat／decide　**答案：appear**

出版社詳解（**含選項字母，一定要改寫**）：那位電影明星不喜歡他的家人在公眾場合跟他一起露面；他不想讓人們知道他的家人是誰。(A) 同意　(B) 出現；露面　(C) 欺騙　(D) 決定。依據上下文的意思，電影明星不喜歡讓大家知道他的家人是誰，所以 (B) 為最合理的答案。

### id 83　基測／字彙

> The ＿＿ today was very different from the one we had before, the teacher asked us to draw pictures as the answers.
>
> 選項：exam／color／dessert／housework　**答案：exam**

### id 84　基測／字彙

> Working all day on the computer makes my eyes really ＿＿.
>
> 選項：bored／hard／slow／tired　**答案：tired**

出版社詳解（**含選項字母，一定要改寫**）：整天在電腦前工作讓我的眼睛非常的疲倦。(A) 無趣的　(B) 困難的　(C) 緩慢的　(D) 疲倦的。「make＋人/物＋形容詞」表示「讓某人或某物覺得……」。本題依據各選項的意義來看，(D) 最符合句意。

### id 85　基測／字彙

> My mother ＿＿ me send a letter yesterday.
>
> 選項：asked／had／told／wanted　**答案：had**

### id 86　基測／字彙

> Mr. Thomas gets a lot of cards and flowers from his students on Teacher's Day every year; he is really a ＿＿ teacher.
>
> 選項：careful／crazy／lonely／popular　**答案：popular**

出版社詳解（**含選項字母，一定要改寫**）：Thomas先生每年在教師節的時候都會收到很多他學生送的卡片和花；他真的是一位受歡迎的老師。(A) 小心的　(B) 瘋狂的　(C) 寂寞的　(D) 受歡迎的。由題目前半部可得知 Thomas 先生每年在教師節時會收到很多學生送的卡片和花，因而推論出他一定是位「受歡迎的」老師。

### id 87　基測／字彙

> The ＿＿ at Linda's supermarket is very good, so she makes a lot of money.
>
> 選項：business／example／knowledge／menu　**答案：business**

### id 88　基測／字彙

> On cold days, my cats love to lie on the couch because it is warm and ＿＿.
>
> 選項：comfortable／friendly／modern／simple　**答案：comfortable**

### id 89　基測／字彙

> John has finished his studies at music school. Now with his good ＿＿ of music, he can teach at school.
>
> 選項：future／habit／knowledge／language　**答案：knowledge**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 has finished his studies at music school（在音樂學校完成了他的學業），可知後句表示他有著良好的音樂「知識」，可以在學校任教，故選 (C)。

### id 90　基測／字彙

> Next Monday is a holiday. We have ＿＿ to take a trip to Kenting National Park.
>
> 選項：decided／hurried／changed／followed　**答案：decided**

### id 91　基測／字彙

> Jason: When's your ＿＿? Lydia: At two o'clock. Jason: Then you have to hurry! It's one thirty already. It takes about 25 minutes to get to the station!
>
> 選項：train／flight／lunch time／new semester　**答案：train**

### id 92　基測／字彙

> Amy: You look worried. What's the matter? Ted: I can't find my bicycle; I forget where I ＿＿ it.
>
> 選項：followed／parked／showed／stopped　**答案：parked**

### id 93　基測／字彙

> Michael: Mom, I got the best grade on the English test today. Mrs. Lee: Good job, son. I'm ＿＿ of you.
>
> 選項：sure／sick／afraid／proud　**答案：proud**

### id 94　基測／字彙

> Tom: Jack, put the letter in the ＿＿ and send it to Mr. Wu, please. Jack: Sure.
>
> 選項：closet／envelope／tunnel／corner　**答案：envelope**

### id 95　基測／字彙

> Yuki loves wearing strange hats because she wants people to ＿＿ her.
>
> 選項：believe／control／notice／visit　**答案：notice**

### id 96　基測／字彙

> The weather is nice and cool today. Let's go for a ＿＿ on the grass and enjoy some food and drinks.
>
> 選項：drive／picnic／swim／vacation　**答案：picnic**

### id 97　基測／字彙

> A traffic ＿＿ happened near our school yesterday. Two students were badly hurt.
>
> 選項：rule／light／problem／accident　**答案：accident**

### id 98　基測／字彙

> Victoria's little daughter has beautiful big eyes. Everyone says she is just like a pretty ＿＿.
>
> 選項：ball／doll／pair／poster　**答案：doll**

### id 99　基測／字彙

> It is ＿＿ to go out on a typhoon day. The sky is dark and the wind is strong.
>
> 選項：careful／fashionable／dangerous／convenient　**答案：dangerous**

### id 100　基測／字彙

> Mark: We can't enter the house. I can't find my key! Billy: Is it possible that you ＿＿ it in the car?
>
> 選項：caught／changed／found／left　**答案：left**

### id 101　基測／字彙

> My son has grown bigger and become too ＿＿ for me to carry on my back.
>
> 選項：long／heavy／handsome／serious　**答案：heavy**

### id 102　基測／字彙

> We don't have enough toys for each child, so they will have to ＿＿ them with each other.
>
> 選項：follow／prepare／repeat／share　**答案：share**

### id 103　基測／字彙

> I'm sorry for breaking your window. It's all my ＿＿.
>
> 選項：fault／idea／joke／question　**答案：fault**

### id 104　基測／字彙

> My son's birthday is coming. I want to buy him a computer as a birthday ＿＿.
>
> 選項：place／party／poster／present　**答案：present**

### id 105　基測／字彙

> Willy has changed a lot. He ＿＿ get up early to do exercise. But now he wakes up late and is late for school every day.
>
> 選項：forgot to／hated to／used to／volunteered to　**答案：used to**

### id 106　基測／字彙

> Sally got angry because her little brother ＿＿ the fan when she was still working on the computer.
>
> 選項：cheated／closed／got off／turned off　**答案：turned off**

### id 107　基測／字彙

> When I heard my baby girl say her first word, my heart was ＿＿ with joy.
>
> 選項：filled／marked／prepared／shown　**答案：filled**

出版社詳解（**含選項字母，一定要改寫**）：當我聽到我的女兒說了她的第一個字，我的心「充滿了」喜悅，故選 (A)。

### id 108　基測／字彙

> Ms. Cooper: Do you have this hat in a small size? Shopkeeper: I'm afraid not. It only comes in ＿＿.
>
> 選項：circles／dozens／medium／pink　**答案：medium**

出版社詳解（**含選項字母，一定要改寫**）：由 Cooper 小姐詢問店員的問題「你有小尺寸的帽子嗎？」可知，店員應會回應關於尺寸大小的回應。故選 (C)。

### id 109　基測／字彙

> Yesterday I went to the beach with my brother. The sun was so ＿＿ that it hurt my eyes!
>
> 選項：big／bright／sunny／warm　**答案：bright**

### id 110　基測／字彙

> When the teacher was not in the classroom, the students talked loudly and made a lot of ＿＿.
>
> 選項：excuses／heat／languages／noise　**答案：noise**

### id 111　基測／字彙

> Lucy: Does Aunt Tara enjoy ＿＿? Mark: Yes. She has three dogs, two rabbits, four birds, and some fish in her house.
>
> 選項：collecting dolls／keeping pets／visiting the zoo／working on the farm　**答案：keeping pets**

出版社詳解（**含選項字母，一定要改寫**）：由 Mark 的回答「在她家有三隻狗、兩隻兔子、四隻鳥和一些魚」可知，Lucy 是詢問 Tara 阿姨是否喜歡「飼養寵物」，故選 (B)。

### id 112　基測／字彙

> Cathy: I'm going out. How will the weather be this evening? Eddie: Well, it's fall already, you know. I think it will be ＿＿ to take a jacket.
>
> 選項：cooler／heavier／safer／stronger　**答案：safer**

### id 113　基測／字彙

> It is ＿＿ to sell fake CDs and watches. You will be caught by the police.
>
> 選項：illegal／important／convenient／comfortable　**答案：illegal**

### id 114　基測／字彙

> I walked to school every day ＿＿ my dad bought me a bike last month. It's really fun and convenient to go to school by bike.
>
> 選項：after／because／if／until　**答案：until**

### id 115　基測／字彙

> I want to buy a cell phone. Which ＿＿ is better?
>
> 選項：art／fake／light／brand　**答案：brand**

### id 116　基測／字彙

> This sweater looks pretty, but I don't like its ＿＿. Do you have a black one?
>
> 選項：brand／color／price／size　**答案：color**

### id 117　基測／字彙

> I don't have ＿＿ workers to finish painting the office in two days. Can you find some more to do the job?
>
> 選項：enough／few／most／total　**答案：enough**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「足夠的」、(B)「很少的」、(C)「大部分的」、(D)「總計的」。由第二句指出需要更多的工人，可知人數不夠「not enough」，故選 (A)。

### id 118　基測／字彙

> ＿＿ of the gift boxes are already put under the Christmas tree.
>
> 選項：One／Any／All／Much　**答案：All**

### id 119　基測／字彙

> The doctor said the woman might become ＿＿ because her eyes were badly hurt.
>
> 選項：blind／proud／strong／stupid　**答案：blind**

### id 120　基測／字彙

> Sorry, but I didn't hear the question you asked. Could you please ＿＿ it?
>
> 選項：answer／repeat／say／understand　**答案：repeat**

### id 121　基測／字彙

> Angela: Do you know Oscar? George: Of course. I know him very ＿＿.
>
> 選項：often／little／young／well　**答案：well**

### id 122　基測／字彙

> The town looks very ＿＿ now. It has changed a lot.
>
> 選項：serious／worried／favorite／different　**答案：different**

### id 123　基測／字彙

> You should think ＿＿ before taking the job; don't do it just for fun.
>
> 選項：happily／proudly／quickly／seriously　**答案：seriously**

### id 124　基測／字彙

> Peter: Could you walk ＿＿? We're going to be late! Jean: I'm trying, but my leg hurts.
>
> 選項：faster／better／sooner／earlier　**答案：faster**

### id 125　基測／字彙

> John is an active language learner. He always takes a ＿＿ with him.
>
> 選項：story／sentence／dictionary／conversation　**答案：dictionary**

### id 126　基測／字彙

> I have no ＿＿ in cooking so I always ask my brother to cook for me.
>
> 選項：rule／point／example／interest　**答案：interest**

### id 127　基測／字彙

> It was a(n) ＿＿ game! Our class won, 56-55. We sang happily after the game was over.
>
> 選項：exciting／dangerous／fashionable／embarrassing　**答案：exciting**

### id 128　基測／字彙

> Gary: When you go shopping, do you usually ＿＿ with your credit card? Tony: No, I don't have a credit card.
>
> 選項：use／pay／spend／waste　**答案：pay**

### id 129　基測／字彙

> Our dog always hides food under the ground. She ＿＿ it out when she needs it.
>
> 選項：digs／hands／knocks／packs　**答案：digs**

