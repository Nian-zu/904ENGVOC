# 歷屆基測／會考題庫　補詳解規格（第 5 批，共 10 批）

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

### id 256　基測／字彙

> Cathy: Could you tell me the ＿＿ of your ticket? Kevin: It's B101.
>
> 選項：date／size／price／number　**答案：number**

### id 257　基測／字彙

> It is ＿＿ to use fake credit cards.
>
> 選項：boring／foreign／ideal／illegal　**答案：illegal**

### id 258　基測／字彙

> Look at the picture. The boy is eating ＿＿.
>
> 選項：steak／noodles／cookies／popcorn　**答案：noodles**

### id 259　基測／字彙

> With e-mails and telephones, ＿＿ has become easier, and the world is getting smaller.
>
> 選項：experience／difference／communication／software　**答案：communication**

### id 260　基測／字彙

> My grandpa is good at cooking and he always ＿＿ a big meal for us when we visit him.
>
> 選項：burns／collects／prepares／welcomes　**答案：prepares**

出版社詳解（**含選項字母，一定要改寫**）：我的祖父很會做菜；當我們去拜訪他時，他總是會為我們準備大餐。(A) 燒毀　(B) 收集　(C) 準備　(D) 歡迎。be good at…表示「對某些事情很在行」。依據上下文來看，因為祖父很會做菜，所以他會為我們「準備」大餐。

### id 261　基測／字彙

> Cathy: What are these flowers for? Oscar: We're going to use them to ＿＿ the Christmas tree. Would you please help us put them in the tree?
>
> 選項：celebrate／create／decorate／produce　**答案：decorate**

### id 262　基測／字彙

> Paul and his girlfriend always ＿＿ each other on the phone at night.
>
> 選項：find out／get married to／give up／talk to　**答案：talk to**

### id 263　基測／字彙

> Christmas is coming. Jane and her brother are busy ＿＿ their house with a Christmas tree and some flowers.
>
> 選項：visiting／building／cleaning／decorating　**答案：decorating**

### id 264　基測／字彙

> Billy: I've been fixing the computer for over three hours, but it still doesn't work. Nana: Why don't you take a rest and try ＿＿? Maybe you'll do better then.
>
> 選項：early／finally／later／once　**答案：later**

出版社詳解（**含選項字母，一定要改寫**）：由後句的 then（那時）可知，Nana 前句會說「等會兒」再試看看，故選 (C)。

### id 265　基測／字彙

> Your son was a thin little boy when I last saw him ten years ago, but now he is a tall ＿＿ man.
>
> 選項：careful／common／difficult／strong　**答案：strong**

### id 266　基測／字彙

> When the kid was trying to pick up the plate, it ＿＿ from the table, hit the floor, and broke into pieces.
>
> 選項：arrived／jumped／hung／dropped　**答案：dropped**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「抵達」、(B)「跳」、(C)「懸掛」、(D)「落下」。it指前面提過的盤子（the plate），由最後句「擊中地板並破裂成碎片」可推知，盤子應該是從桌上落下 ，故選 (D)。

### id 267　基測／字彙

> I was not home when the ＿＿ brought the package, so I'll have to get it myself at the post office.
>
> 選項：bus driver／mail carrier／police officer／shopkeeper　**答案：mail carrier**

### id 268　基測／字彙

> Be ＿＿ when you pick up the broken dishes. Don't cut yourself.
>
> 選項：careful／honest／polite／strong　**答案：careful**

### id 269　基測／字彙

> Mark: I've got a lot of exercise these days, but still can't lose weight. Doris: Exercise is not enough. You should also ＿＿. Eating the right foods is very important for weight control.
>
> 選項：quit eating／start an exercise class／take some medicine／go on a diet　**答案：go on a diet**

### id 270　基測／字彙

> In Taiwan, the first ＿＿ of a school year usually begins in September.
>
> 選項：example／rule／semester／system　**答案：semester**

### id 271　基測／字彙

> Jennifer Sosa is my favorite singer. I can sing all of her ＿＿.
>
> 選項：news／songs／tapes／words　**答案：songs**

### id 272　基測／字彙

> Vivian: I haven't seen Cathy for a long time. How's she? Bonnie: Oh, she got ＿＿ in June and moved to her husband's place.
>
> 選項：cute／hungry／married／comfortable　**答案：married**

### id 273　基測／字彙

> I let the meat cook too long, so it was ＿＿ black.
>
> 選項：burned／kept／prepared／tasted　**答案：burned**

出版社詳解（**含選項字母，一定要改寫**）：由前半句「我讓肉煮得太久」，可知後半句要表達肉煮太久而被「燒焦」成黑色的了，故選 (A)。

### id 274　基測／字彙

> Tim: Aren't you hungry? Emi: No, I'm not. I'm still ＿＿ from lunch.
>
> 選項：full／strong／thirsty／tired　**答案：full**

### id 275　106／字彙

> We are surprised that Sally and Ray decided to get married. No one knows ＿＿. They often fight with each other and are unhappy together.
>
> 選項：why／where／when／how　**答案：why**

出版社詳解（**含選項字母，一定要改寫**）：關鍵字為 surprised，會「驚訝」表示對 Sally 與 Ray 兩人決定結婚的「原因」不明，與「原因、理由」相關的疑問詞為 why，故選 (A)。

### id 276　103／字彙

> Oliver ＿＿ with joy when he saw his favorite band. He kept saying loudly, "I love you guys!"
>
> 選項：waited／shouted／listened／agreed　**答案：shouted**

出版社詳解（**含選項字母，一定要改寫**）：第二句用來補充說明第一句內容，而與第二句 saying loudly（大聲說）相關的動詞為只有選項 (B)「大聲喊叫」。

### id 277　103／字彙

> More and more cows on this farm are getting sick. The problem is so ＿＿ that the farm will be closed from tomorrow on.
>
> 選項：heavy／popular／serious／strong　**答案：serious**

出版社詳解（**含選項字母，一定要改寫**）：第二句的 The problem 指的是第一句所描述的事情。第一句指出有越來越多牛隻生病，表示這問題（The problem）很嚴重（serious），故選 (C)。

### id 278　106／字彙

> I'm glad that my school has students wear ＿＿. I don't have to worry about what clothes to wear to school.
>
> 選項：belts／caps／gloves／uniforms　**答案：uniforms**

出版社詳解（**含選項字母，一定要改寫**）：關鍵詞為 what clothes to wear，不用擔心「穿什麼衣服」去學校，是因為學校規定學生要穿「制服（uniforms）」，故選 (D)。

### id 279　會考／字彙

> Jim always forgets my birthday. He has asked me many times and still can't ＿＿ it.
>
> 選項：answer／celebrate／remember／understand　**答案：remember**

出版社詳解（**含選項字母，一定要改寫**）：關鍵字為 forgets，第二句為補充說明 Jim 的這種「健忘」狀況是問了許多次，但仍然「記不得（can’t remember）」，故選 (C)。

### id 280　103／字彙

> Some songs are forgotten very quickly. A really good song can pass the test of ＿＿ and be remembered for many, many years.
>
> 選項：knowledge／sound／time／weather　**答案：time**

出版社詳解（**含選項字母，一定要改寫**）：are forgotten very quickly（很快被遺忘）、be remembered for many, many years（被記得多年），可判斷兩句內容均跟時間有關，故選 (C)（通過）「時間」（的考驗）。

### id 281　106／字彙

> My sister wants to buy a car ＿＿ she doesn't have enough money.
>
> 選項：because／but／if／or　**答案：but**

出版社詳解（**含選項字母，一定要改寫**）：「想要買車（wants to buy a car）」與「沒有足夠的錢（doesn’t have enough money）」之間有「轉折」之意，因此空格要填入有「轉折」意味的連接詞 but，故選 (B)。

### id 282　會考／字彙

> Amy's father is very sick. The doctors can do nothing for him, so Amy went to the temple to ＿＿ for him.
>
> 選項：care／count／look／pray　**答案：pray**

出版社詳解（**含選項字母，一定要改寫**）：關鍵字為 temple，會到「廟宇」裡，通常是為了向神明「祈禱（pray）、祈福」，故選 (D)。

### id 283　會考／字彙

> Chris: Which ＿＿ looks better on me? Penny: I think purple's better. You look great in purple.
>
> 選項：color／grade／shape／size　**答案：color**

出版社詳解（**含選項字母，一定要改寫**）：關鍵字為 purple（紫色），故選 (A)。

### id 284　111／字彙

> It was ＿＿ for us to answer the math question because we've done the same kind of questions many times.
>
> 選項：common／easy／safe／special　**答案：easy**

出版社詳解（**含選項字母，一定要改寫**）：因為已經做過同樣類型的題目很多次，要再作答應該是「容易的」，故選 (B)。

### id 285　會考／字彙

> Every time my family goes out, my brother is always the last one to ＿＿. We often have to wait for him for a long time.
>
> 選項：cheer up／get ready／give up／slow down　**答案：get ready**

出版社詳解（**含選項字母，一定要改寫**）：由「時常必須等他很久」，可知他總是最後一個「準備好」，故選 (B)。

### id 286　會考／字彙

> When Cindy ＿＿ cleaning her room, she looked around and felt proud of herself.
>
> 選項：finished／liked／minded／missed　**答案：finished**

出版社詳解（**含選項字母，一定要改寫**）：應該是因為「完成」打掃房間這件事，才會看看周圍並以自己為傲。

### id 287　會考／字彙

> Mr. Lee has worked in the same store for ten years; he's never thought about ＿＿ his job.
>
> 選項：changing／finding／remembering／starting　**答案：changing**

出版社詳解（**含選項字母，一定要改寫**）：由「已在同一間店工作十年」，可推知李先生從沒想過要「換」工作，故選 (A)。

### id 288　會考／字彙

> Lisa is happy that she got a good ＿＿ on her history test. She prepared for it for days.
>
> 選項：grade／idea／lesson／question　**答案：grade**

出版社詳解（**含選項字母，一定要改寫**）：由「很高興」及後句說「準備了好幾天」，可知是得到了一個好「成績」。

### id 289　111／字彙

> We won't see the sun even after the typhoon leaves, because the news said that heavier rain will soon ＿＿.
>
> 選項：catch／follow／move／stop　**答案：follow**

出版社詳解（**含選項字母，一定要改寫**）：就算颱風已經離開也看不到太陽，應該是因為還有更強的雨勢「跟隨」而至，故選 (B)。

### id 290　會考／字彙

> Helen: Can you turn off the TV? I can't study with the ＿＿. Troy: You can just go back to your room so you won't hear it.
>
> 選項：noise／heat／power／light　**答案：noise**

出版社詳解（**含選項字母，一定要改寫**）：由 hear（聽到）可判斷 Helen 是因為聲音而分心，只有選項 (A)「噪音」與聲音有關，故選之。

### id 291　會考／字彙

> Fire fighters need to wear ＿＿ before going into a burning house, so smoke won't get into their nose and throat.
>
> 選項：belts／gloves／jackets／masks　**答案：masks**

出版社詳解（**含選項字母，一定要改寫**）：由後半句「所以煙霧不會跑進他們的鼻喉」可知，消防員在進入著火的房子前必須戴著「面罩」，故選 (D)。

### id 292　會考／字彙

> Although it's been ten years, it still hurts Ronald to talk about how he ＿＿ the chance to take a picture with his favorite baseball player.
>
> 選項：missed／failed／ended／broke　**答案：missed**

出版社詳解（**含選項字母，一定要改寫**）：由句意可知，Ronald 因「錯過」和他最喜歡的棒球員合照，所以雖然歷經十年，談起此事仍令他傷心，故選 (A)。

### id 293　113／字彙

> It's not a good idea to go mountain climbing in this bad ＿＿. We should wait until the typhoon goes away.
>
> 選項：chance／dream／habit／weather　**答案：weather**

出版社詳解（**含選項字母，一定要改寫**）：由後句「我們應該等到颱風過去」，推知在「天氣」不好的時候去爬山不是個好主意，故選 (D)。

### id 294　113／字彙

> My ＿＿ hurts so much that I cannot even turn my head.
>
> 選項：arm／knee／neck／stomach　**答案：neck**

出版社詳解（**含選項字母，一定要改寫**）：由後句「無法轉頭」，推知是「脖子」痛，故選 (C)。

### id 295　會考／字彙

> Mrs. Johnson can't hear very well. If you need to talk to her, you must ＿＿.
>
> 選項：explain／hurry／listen／shout　**答案：shout**

出版社詳解（**含選項字母，一定要改寫**）：由前句「聽不清楚」，可推知若和 Johnson 太太講話必須「大聲說」，故選 (D)。

### id 296　會考／字彙

> Steven wants to be a ＿＿, because he loves to watch people enjoy the food he prepares.
>
> 選項：cook／doctor／driver／farmer　**答案：cook**

出版社詳解（**含選項字母，一定要改寫**）：he prepares 為省略受格 that / which 的關係子句，用來形容 the food。而關鍵字為 prepares，喜歡看人享用他「所煮」食物的人應該是「廚師」，故選 (A)。

### id 297　會考／字彙

> Kyle's so ＿＿ that he always thinks he's right. That's why he never says sorry even when he does something wrong.
>
> 選項：lazy／proud／quiet／serious　**答案：proud**

出版社詳解（**含選項字母，一定要改寫**）：總是覺得自己是對的，而且做錯事也從不道歉，可知 Kyle 是很「驕傲的」。

### id 298　106／字彙

> In the past, people thought it was a ＿＿ idea to send e-mails and read news online, but now it is part of our everyday life.
>
> 選項：simple／popular／good／fresh　**答案：fresh**

出版社詳解（**含選項字母，一定要改寫**）：關鍵詞為 In the past 與 but now，表示在做「過去」與「現在」的比較，且具有轉折意味；因此若對「現在」而言已成為是生活的一部分時，即表示不再同「過去」剛出爐般「新鮮（fresh）」了，故選 (D)。

### id 299　111／字彙

> Don't let the children swim in the river. We don't know how ＿＿ it is. It could be dangerous.
>
> 選項：deep／far／long／thick　**答案：deep**

出版社詳解（**含選項字母，一定要改寫**）：不要讓孩子們在河裡游泳，後句又說可能很危險，可推知是不知道河有多「深」，故選 (A)。

### id 300　108／字彙

> Tom's voice ＿＿ when he talks about his neighbors. He speaks faster, his face becomes redder and you can almost see fire in his eyes.
>
> 選項：appears／drops／grows／rises　**答案：rises**

出版社詳解（**含選項字母，一定要改寫**）：由後句「他臉變更紅、眼睛充滿怒火」可知，Tom 在生氣，一個人生氣時，通常音量會「提高」，故選 (D)。

### id 301　會考／字彙

> I can't believe you ＿＿ started doing your homework. Didn't I tell you to do it right after you got home?
>
> 選項：also／even／just／still　**答案：just**

出版社詳解（**含選項字母，一定要改寫**）：由後句「我不是要你一回家就寫作業嗎？」可知，對方應是「剛剛才」開始寫作業。

### id 302　109／字彙

> My mom puts the ＿＿ on to keep her hands away from water when she washes the dishes.
>
> 選項：gloves／jacket／ring／socks　**答案：gloves**

出版社詳解（**含選項字母，一定要改寫**）：後句提到戴上該物是為了防止洗碗時，手與水的接觸，可知戴上的是「手套」，故選 (A)。

### id 303　112／字彙

> Dennis enjoys ＿＿ in public. He is proud of his beautiful voice.
>
> 選項：dancing／drawing／shopping／singing　**答案：singing**

出版社詳解（**含選項字母，一定要改寫**）：由後句「對他優美的嗓音感到自豪」，可推知 Dennis 享受在公開場合「唱歌」，故選 (D)。

### id 304　會考／字彙

> Dylan looks a lot younger than his ＿＿. Though he's already 30 now, many think he's still in high school when they first meet him.
>
> 選項：time／mind／face／age　**答案：age**

出版社詳解（**含選項字母，一定要改寫**）：由第二句「雖然已經三十歲了，但許多人第一次見到 Dylan 時仍以為他只是中學生」可知，Dylan 看起來比他實際「年齡」年輕許多，故選 (D)。

### id 305　109／字彙

> The beach near our town is a very ＿＿ place. Every summer at least one kid dies there in the water.
>
> 選項：dangerous／exciting／lonely／popular　**答案：dangerous**

出版社詳解（**含選項字母，一定要改寫**）：第二句提到每年夏天都有孩子不幸喪生，可知該海灘很「危險」，故選 (A)。

### id 306　會考／字彙

> Don't forget that Mom and Dad won't be home until next Wednesday. Until ＿＿, we have to prepare meals ourselves.
>
> 選項：late／now／then／today　**答案：then**

出版社詳解（**含選項字母，一定要改寫**）：由第一句描述爸媽到下週三之前都不會在家，可知到「那時（下週三）」為止，我們都得自己準備餐點，故選 (C)。

### id 307　111／字彙

> Kevin has only enough money for the bag or the shoes. That is a hard ＿＿ to make because he likes them both.
>
> 選項：choice／gift／rule／trick　**答案：choice**

出版社詳解（**含選項字母，一定要改寫**）：錢不夠買兩種，但又兩種都喜歡，可推知會是一個很難的「選擇」，故選 (A)。

### id 308　會考／字彙

> Sorry, but Ms. Shih can't talk right now. Could you please call back ＿＿?
>
> 選項：finally／later／next／slowly　**答案：later**

出版社詳解（**含選項字母，一定要改寫**）：由現在不能通話可知，應該是請對方「晚點」再致電，故選 (B)。

### id 309　會考／字彙

> I used to ＿＿ this store, but I sold it when business started to go down.
>
> 選項：buy／own／pass／visit　**答案：own**

出版社詳解（**含選項字母，一定要改寫**）：由後句「但我在生意變差時將它賣掉了」可知，過去「擁有」這間商店。

### id 310　會考／字彙

> During the race yesterday, Julie ＿＿ got to the finish line first. However, she fell at the last second and only came in third in the end.
>
> 選項：almost／already／finally／quickly　**答案：almost**

出版社詳解（**含選項字母，一定要改寫**）：由後句的說明可知，最後因為跌倒而只拿到第三名，可知是「幾乎」抵達終點線了，其他三個選項語意上都是已經抵達，與後句矛盾。

### id 311　會考／字彙

> Mark studies very hard and never ＿＿ classes. He goes to school even when he is sick.
>
> 選項：loses／misses／changes／forgets　**答案：misses**

出版社詳解（**含選項字母，一定要改寫**）：第二句說明了 Mark 去上學的狀況—goes to school even when he is sick（即使生病也去上學），可推知 Mark 從未錯過（never misses）任何一節課，故選 (B)。

### id 312　會考／字彙

> Dancing can be a ＿＿ for two strangers. They can understand each other when they dance together.
>
> 選項：good habit／new hobby／difficult job／common language　**答案：common language**

出版社詳解（**含選項字母，一定要改寫**）：由跳舞能夠讓兩個陌生人了解彼此，可知跳舞能當作溝通的媒介，也就是兩人間的「共同語言」。

### id 313　113／字彙

> "Bad traffic" is perhaps the ＿＿ excuse for being late when your boss knows it only takes you five minutes to walk to work.
>
> 選項：easiest／oldest／smartest／worst　**答案：worst**

出版社詳解（**含選項字母，一定要改寫**）：由「老闆知道你只需花五分鐘即可步行到公司」，推知「交通壅塞」是「最差」的藉口，故選 (D)。

### id 314　103／字彙

> Ms. Lee is a(n) ＿＿ businesswoman. Just now in her shop, she gave me back the wallet I left on the table last week.
>
> 選項：famous／honest／important／smart　**答案：honest**

出版社詳解（**含選項字母，一定要改寫**）：第二句用來補充說明第一句內容，而第二句中的 gave me back the wallet I left（還給我遺留的皮夾）為誠實（honest）的行為表現，故選 (B)。

### id 315　105／字彙

> The paint on the wall is not as ＿＿ as it was ten years ago. It has changed from white to gray.
>
> 選項：bright／heavy／sure／young　**答案：bright**

出版社詳解（**含選項字母，一定要改寫**）：關鍵詞為 has changed from white to gray（已經從白變灰），與牆壁（wall）顏色改變有關的只有選項 (A)「明亮的」，故選 (A)。

### id 316　104／字彙

> The waiters are asked to be ＿＿; they should always smile and remember to say "Welcome" and "Please."
>
> 選項：honest／polite／special／strong　**答案：polite**

出版社詳解（**含選項字母，一定要改寫**）：always smile（保持微笑）與 remember to say “Welcome” and “Please”（記得說「歡迎光臨」和「請」）等，均是服務生（waiters）的基本「禮貌（politeness）」，故選 (B)。

### id 317　113／字彙

> The new guy at the help desk answers calls like a ＿＿. There are no ups and downs in his voice and you can't tell if he is happy or sad.
>
> 選項：father／foreigner／radio／robot　**答案：robot**

出版社詳解（**含選項字母，一定要改寫**）：由「聲音沒有高低起伏、無法判斷是悲傷還是快樂」，推知是他像「機器人」一樣，故選 (D)。

### id 318　會考／字彙

> I did not do my homework, so my teacher said I ＿＿ stay after school to finish it.
>
> 選項：failed to／had to／hoped to／used to　**答案：had to**

出版社詳解（**含選項字母，一定要改寫**）：沒有做功課，老師應會說「必須」放學後留下來完成，故選 (B)。

