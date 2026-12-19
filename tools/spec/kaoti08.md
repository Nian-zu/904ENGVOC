# 歷屆基測／會考題庫　補詳解規格（第 8 批，共 10 批）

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

### id 448　會考／名詞、代名詞

> ＿＿ of the books on the desk is about the famous writers of our country.
>
> 選項：A lot／A few／Both／One　**答案：One**

### id 449　會考／名詞、代名詞

> John and Susan gave ＿＿ a nice jacket as a Christmas present.
>
> 選項：I／me／mine／myself　**答案：me**

### id 450　會考／名詞、代名詞

> Andy: What do you think of these postcards? Lucy: Oh, I love ＿＿. They're beautiful.
>
> 選項：they／them／their／theirs　**答案：them**

### id 451　會考／名詞、代名詞

> Yesterday was my daughter's birthday. We took ＿＿ to a restaurant and had a big dinner.
>
> 選項：me／him／her／you　**答案：her**

### id 452　會考／名詞、代名詞

> Sue: Your hat looks so comfortable! Ann: It's more than comfortable. If you wear a hat like ＿＿, you won't feel cold on a windy day.
>
> 選項：I／myself／one／this　**答案：this**

### id 453　會考／名詞、代名詞

> There are many trees in the park. ＿＿ of them are over fifty years old.
>
> 選項：Both／Most／Much／One　**答案：Most**

### id 454　會考／名詞、代名詞

> Elsa: Do you know anymore from Class A? Jeff: No, I don't know any of ＿＿.
>
> 選項：they／their／theirs／them　**答案：them**

### id 455　會考／名詞、代名詞

> Mrs. Wang has two sons. ＿＿ of them go to junior high school.
>
> 選項：One／Both／Some／Many　**答案：Both**

### id 456　會考／名詞、代名詞

> Paula: Is that big toy store Mr. and Mrs. Chen's? Kelly: Yes, it's ＿＿. My daughter loves going there.
>
> 選項：his／hers／ours／theirs　**答案：theirs**

### id 457　會考／名詞、代名詞

> This restaurant makes delicious chicken rice, so ＿＿ always full of people at mealtime.
>
> 選項：it is／they are／there is／there are　**答案：it is**

### id 458　會考／名詞、代名詞

> I was told to interview three guys at different times today. The first was on time. The second was late, and ＿＿ never came.
>
> 選項：the last／the only one／some／another　**答案：the last**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「最後一個（人）」、(B)「唯一的一個（人）」、(C)「有些（人）」、(D)「另一個（人）」。關鍵詞為第一句的「今天不同時段的三個人」，第二句則分別敘述這三個人的狀況，第一個準時到、第二個遲到，而第三個也是今天的最後一個未出現，故選 (A)。

### id 459　會考／名詞、代名詞

> On the way to work, Natasha was surprised to find she was wearing a white earring on one ear and a gray earring on ＿＿.
>
> 選項：another／the next／the other／the second　**答案：the other**

出版社詳解（**含選項字母，一定要改寫**）：在 Natasha 上班途中，她很驚訝地發現她一隻耳朵戴白色的耳環，而「另一隻耳朵」戴灰色的耳環。要表達兩個當中剩下的那一個，須用代名詞 the other，故選 (C)。

### id 460　會考／名詞、代名詞

> Tony: Will you go to Cindy's party tonight? Jane: No, I have to do my homework. Don't you have ＿＿? Tony: Well, I already finished it at school.
>
> 選項：you／your／yours／you're　**答案：yours**

出版社詳解（**含選項字母，一定要改寫**）：Tony：你今晚會不會去Cindy的派對？Jane：不，我必須寫作業，你沒有作業嗎？Tony：這個嘛，我在學校就寫完了。測驗所有格代名詞的用法，本題選yours，代表「你的作業」。

### id 461　會考／名詞、代名詞

> Mike: I heard there are many monkeys in this mountain. But I didn't see any of them last time when I was here. Carl: Hope we can see ＿＿ today.
>
> 選項：another／others／some／themselves　**答案：some**

### id 462　會考／名詞、代名詞

> Mary got two dolls from her grandfather on her birthday, and she liked ＿＿ very much.
>
> 選項：her／it／ones／them　**答案：them**

### id 463　會考／名詞、代名詞

> Tina: The bread looks delicious! You want to buy some? Carl: I'd love to, but I don't have ＿＿ money with me now.
>
> 選項：no／all／any／some　**答案：any**

### id 464　會考／名詞、代名詞

> Elise: I need a dress for tomorrow's party, but I don't have one. Fiona: Why don't you try on my red one? I bought ＿＿ last week.
>
> 選項：it／one／ones／them　**答案：it**

出版社詳解（**含選項字母，一定要改寫**）：由前句 Why don’t you try on my red one?（你何不試試我那件紅色的？）和上句 Elise 說 I need a dress...（我需要一件洋裝……），可知空格應是指 Fiona 上週買的「那件紅色的洋裝」，故用 it 代替，故選 (A)。

### id 465　會考／名詞、代名詞

> I haven't been to the movies these days. Are there any good ＿＿ this week?
>
> 選項：ones／others／them／those　**答案：ones**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 I haven’t been to the movies these days.（我這陣子都沒有去看電影。），可知說話者應是想詢問「這禮拜有任何不錯的（電影）嗎？」，ones 是代替前面提過但未特別限定的名詞，而在本句中是不限定的用法，故選 ones，選 (A)。

### id 466　會考／名詞、代名詞

> Gary: I can't find my pen. Nina: Is the one on Jack's desk ＿＿? Gary: Yes, thank you.
>
> 選項：mine／ours／theirs／yours　**答案：yours**

出版社詳解（**含選項字母，一定要改寫**）：yours 是 your 的所有格代名詞，故選 (D)。

### id 467　會考／名詞、代名詞

> Alice: This cake is so delicious! Where did you buy it? Oscar: I didn't buy it. I made it ＿＿!
>
> 選項：for me／to me／mine／myself　**答案：myself**

出版社詳解（**含選項字母，一定要改寫**）：本題為測驗人稱代名詞的概念。依據題意，蛋糕是「自己做的」，應選反身代名詞 (D) myself。

### id 468　會考／名詞、代名詞

> My grandfather spends ＿＿ of his free time reading newspapers.
>
> 選項：one／both／most／many　**答案：most**

### id 469　106／名詞、代名詞

> Jenny's bag is very heavy because ＿＿ filled with toy cars.
>
> 選項：it is／they are／there is／there are　**答案：it is**

出版社詳解（**含選項字母，一定要改寫**）：依句子結構，because 引導的副詞子句缺主詞，故不會選形成存在句的 (C) 或 (D)；依句意，Jenny 的「袋子」會沉重的原因是因為「袋子」裡塞滿了玩具車，而 Jenny 的「袋子 (bag)」為單數，故選 (A)，讓 it 代替前面提到過的 Jenny’s bag。

### id 470　會考／名詞、代名詞

> Philip: Is that red car Miss Brown's? Walter: Yes, it's ＿＿. Beautiful, isn't it?
>
> 選項：hers／his／ours／theirs　**答案：hers**

### id 471　會考／名詞、代名詞

> Cell phones are convenient; every person in my family has ＿＿.
>
> 選項：it／one／them／those　**答案：one**

### id 472　會考／名詞、代名詞

> Nana and Fred are good friends, and ＿＿ are baseball fans.
>
> 選項：all of them／both of them／some of them／one of them　**答案：both of them**

### id 473　會考／名詞、代名詞

> Spring is a wonderful season because ＿＿ is usually warm and sunny.
>
> 選項：which／this／one／it　**答案：it**

出版社詳解（**含選項字母，一定要改寫**）：春天是一個美好的季節，因為它通常溫暖且晴朗。(A) 哪一個　(B) 這　(C) 一個　(D) 它。主要子句描述春天是一個美好的季節，because副詞子句說明春天天氣通常溫暖且晴朗。在英文中以it代替天氣，故答案選(D)。

### id 474　會考／名詞、代名詞

> Beatrice loves to draw apples. You can see ＿＿ in her notebooks, on her letters, and even on her school bag!
>
> 選項：one／others／them／which　**答案：them**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 Beatrice loves to draw apples.（Beatrice 喜歡畫蘋果。）可知，下句表達可以在她的筆記本、在她的信裡，甚至在她的書包上可以看到「它們」，故選 (C)。

### id 475　會考／名詞、代名詞

> ＿＿ of the students in my school do not have the experience of going to a foreign country. Only a few do.
>
> 選項：Any／Both／Most／One　**答案：Most**

### id 476　114／名詞、代名詞

> Jane's parents are always happy to see their grandchildren, but mine ＿＿ less so when I visit them with my kids.
>
> 選項：is／are／do／does　**答案：are**

出版社詳解（**含選項字母，一定要改寫**）：mine 在此代指的是 my parents，為複數主詞，so 代指的則是前面提過的 always happy to see their grandchildren，但有連接詞 but，所以語意與前句相反，因此是 are less happy to see their grandchildren，故選 (B)。

### id 477　會考／名詞、代名詞

> You can't push that door open with only one hand. It's too heavy. You have to use ＿＿!
>
> 選項：all／another／both／one　**答案：both**

出版社詳解（**含選項字母，一定要改寫**）：由「無法只用一隻手推開那扇門」可推知，必須用「雙手」，用 both 代替雙手，又一人只有兩隻手，因此不可用 all，故選 (C)。

### id 478　會考／名詞、代名詞

> Ken is going abroad with a woman he met online, though he doesn't know ＿＿ well.
>
> 選項：her／each other／any／another　**答案：her**

出版社詳解（**含選項字母，一定要改寫**）：空格指的即是前句提到的「Ken 要一起出國的女性」，應用「她」來指稱，且動詞後應用受格，表單數女性的受格為 her，故選 (A)。

### id 479　會考／動詞

> The pie at your party ＿＿ good. Where did you buy it?
>
> 選項：ate／bit／made／tasted　**答案：tasted**

出版社詳解（**含選項字母，一定要改寫**）：你宴會上的派「嚐起來」很美味。你在哪裡買的？故選 (D)。

### id 480　會考／動詞

> The students got ＿＿ when they saw their favorite movie star eating at the next table.
>
> 選項：excited／excitedly／exciting／excitingly　**答案：excited**

### id 481　會考／動詞

> If I finish my homework before eight o'clock, my parents will let me ＿＿ TV for one hour.
>
> 選項：watch／watching／to watch／have watched　**答案：watch**

### id 482　會考／動詞

> There's a subway station near my house. ＿＿ takes me only ten minutes to get to my office.
>
> 選項：It／There／The one／The station　**答案：It**

### id 483　會考／動詞

> Jenny plays the piano very well. Her mother makes her ＿＿ two hours every day.
>
> 選項：practice／practiced／practicing／to practice　**答案：practice**

### id 484　會考／動詞

> Cindy cried out when she saw a motorcycle ＿＿ into her cat.
>
> 選項：bump／bumped／to bump／has bumped　**答案：bump**

### id 485　會考／動詞

> Mrs. Wilson ＿＿ her son wash the dishes after dinner.
>
> 選項：had／told／wanted／invited　**答案：had**

### id 486　會考／動詞

> Bruce: When did Roger change his job? Laura: He hasn't changed his job. He still works in the same computer store. Bruce: But I saw him ＿＿ watches on the street corner.
>
> 選項：sold／to sell／have sold／selling　**答案：selling**

### id 487　會考／動詞

> The teachers make us ＿＿ harder by giving us tests.
>
> 選項：study／studied／to study／studying　**答案：study**

### id 488　會考／動詞

> The little boy jumped up and down happily when he saw a bee ＿＿ into the house.
>
> 選項：flown／to fly／flying／has flown　**答案：flying**

出版社詳解（**含選項字母，一定要改寫**）：感官動詞之後須接原形動詞或現在分詞 (V-ing)，故選 (C)。

### id 489　會考／動詞

> Studying in a foreign country ＿＿ me a lot of money. That's why I had to sell my apartment.
>
> 選項：cost／lost／made／spent　**答案：cost**

### id 490　會考／動詞

> When I was walking along the river, I saw some fish ＿＿ out of the water.
>
> 選項：jumped／to jump／jumping／are jumping　**答案：jumping**

### id 491　會考／動詞

> Mike: When did Laura become a taxi driver? Jerry: She is NOT a taxi driver. She's a nurse. Mike: But I saw her ＿＿ a taxi yesterday! Jerry: Oh, maybe it was her younger sister!
>
> 選項：driving／drove／to drive／have driven　**答案：driving**

### id 492　會考／不定詞、動名詞、分詞、虛主詞 it

> The most convenient way to get around this small town is ＿＿ a bike.
>
> 選項：to ride／to have ridden／rides／rode　**答案：to ride**

出版社詳解（**含選項字母，一定要改寫**）：不定詞片語可當主詞補語，其位置放在 be 動詞之後。本題翻譯為「逛這個小鎮最方便的方法是騎腳踏車。」，故選 (A)。

### id 493　會考／不定詞、動名詞、分詞、虛主詞 it

> ＿＿ in the daytime is not good for you. You may not sleep well at night and feel tired the next day.
>
> 選項：Slept／Sleeps／Have slept／Sleeping　**答案：Sleeping**

出版社詳解（**含選項字母，一定要改寫**）：由句中有 be 動詞 is 可知本句不是祈使句，所以不能選原形動詞，應使用能當主詞的動名詞，故選 (D)。

### id 494　會考／不定詞、動名詞、分詞、虛主詞 it

> I usually carry a camera on my trips; taking pictures ＿＿ a good way for me to remember the experience.
>
> 選項：to be／is／being／are　**答案：is**

出版社詳解（**含選項字母，一定要改寫**）：動名詞當主詞視為單數，且句中無動詞，故需使用 be 動詞 is，故選 (B)。

### id 495　會考／不定詞、動名詞、分詞、虛主詞 it

> Learning foreign languages ＿＿ me to know more about other countries.
>
> 選項：helps／helping／help／to help　**答案：helps**

### id 496　會考／不定詞、動名詞、分詞、虛主詞 it

> Asking questions ＿＿ Henna learn more and better.
>
> 選項：help／helps／helping／to help　**答案：helps**

### id 497　會考／不定詞、動名詞、分詞、虛主詞 it

> It was important for Kevin ＿＿ his homework quickly because he had to help his parents sell fruit in the night market.
>
> 選項：finish／to finish／finishes／finished　**答案：to finish**

### id 498　會考／不定詞、動名詞、分詞、虛主詞 it

> Playing in the water ＿＿ lots of fun on a hot summer day.
>
> 選項：is／are／has／have　**答案：is**

### id 499　會考／不定詞、動名詞、分詞、虛主詞 it

> Dad always tells me not ＿＿ only for tests. If that's all I'm doing, he says, I will soon lose interest in learning.
>
> 選項：study／studying／studied／to study　**答案：to study**

### id 500　會考／不定詞、動名詞、分詞、虛主詞 it

> Mother makes me ＿＿ my homework every day before I can play video games.
>
> 選項：finish／finished／finishing／to finish　**答案：finish**

### id 501　會考／不定詞、動名詞、分詞、虛主詞 it

> ＿＿ the lesson before class gives me a better idea about what the teacher is going to teach.
>
> 選項：Preview／Previews／Previewed／Previewing　**答案：Previewing**

### id 502　會考／不定詞、動名詞、分詞、虛主詞 it

> John always goes to bed late at night, so ＿＿ early is difficult for him.
>
> 選項：get up／got up／gets up／getting up　**答案：getting up**

### id 503　會考／不定詞、動名詞、分詞、虛主詞 it

> Watching American movies ＿＿ one of the activities we enjoy most in our English class.
>
> 選項：is／are／to be／being　**答案：is**

### id 504　會考／形容詞

> My sister thinks red hair is ＿＿ fashionable than black hair.
>
> 選項：very／much／more／the most　**答案：more**

### id 505　會考／形容詞

> This restaurant sells the best steak in Taipei; you can't find ＿＿ steak in the city.
>
> 選項：delicious／more delicious／the most delicious／deliciously　**答案：more delicious**

出版社詳解（**含選項字母，一定要改寫**）：由 the best steak in Taipei（臺北最好的牛排）可知，在這裡無法找到「更好吃」的牛排，故選 (B)。

### id 506　會考／形容詞

> The jacket is ＿＿ than the dress or the pants.
>
> 選項：expensive／very expensive／more expensive／the most expensive　**答案：more expensive**

### id 507　會考／形容詞

> Lucy looks ＿＿ in pants than in dress.
>
> 選項：pretty／prettily／prettier／the prettiest　**答案：prettier**

出版社詳解（**含選項字母，一定要改寫**）：Lucy 穿褲子看起來比穿裙子好看。由題目中的 than（比……更……）可知答案應選比較級 prettier（較漂亮的）。

### id 508　會考／形容詞

> The singer sings beautifully. I cannot think of anyone with a ＿＿ voice.
>
> 選項：best／better／more／most　**答案：better**

### id 509　會考／形容詞

> There are five stories in this book. The one about a shy police officer is the most ＿＿ to me.
>
> 選項：interest／interested／interesting／interestingly　**答案：interesting**

### id 510　會考／形容詞

> In this five-person game, the one who finds ＿＿ hidden balls will win the last free ticket for the movie A Born Player.
>
> 選項：many／some／the more／the most　**答案：the most**

出版社詳解（**含選項字母，一定要改寫**）：在這場五人競賽中，找到「最多」被藏起來的球的那個人，將可贏到最後免費的電影票。因為電影票只有一張，所以用最高級表示獲勝者的資格。故選 (D)。

