# 歷屆基測／會考題庫　補詳解規格（第 1 批，共 10 批）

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

### id 2　基測／字彙

> Jane: Ned hasn't talked to me for two days because I laughed at his hair color. What should I do? Lois: You should go and tell him that you're sorry. He's nice, and I'm sure he'll give you another ＿＿.
>
> 選項：chance／excuse／headache／lesson　**答案：chance**

出版社詳解（**含選項字母，一定要改寫**）：由上下對話可知 Jane 犯了過錯，但 Lois 認為 Ned 是個好人，所以 Ned 應該會再給 Jane 一次機會，故選 (A)。

### id 3　基測／字彙

> Bob: Why is the house full of ＿＿? Liz: Oh, no! Looks like it got on fire. I hope everyone in there has run out.
>
> 選項：joy／kids／mice／smoke　**答案：smoke**

出版社詳解（**含選項字母，一定要改寫**）：由 Liz 回應 Looks like it got on fire.（看起來好像著火了。）可推知上句 Bob 問 Liz 為什麼房子充滿「煙霧」，故選 (D) smoke。

### id 4　基測／字彙

> Jason: Dear, dinner's almost ＿＿. Are you hungry? Joyce: Yes! I can't wait to eat!
>
> 選項：full／good／ready／right　**答案：ready**

出版社詳解（**含選項字母，一定要改寫**）：由 Joyce 的回應「Yes! I can’t wait to eat!」（是的！我等不及要吃了！），表示 Jason 的意思應為「晚餐快好了。」（Dinner’s almost ready.），故選 (C)。

### id 5　基測／字彙

> Every night at 7: 00, the garbage truck appears on the streets to ＿＿ the garbage that people take out of their houses.
>
> 選項：collect／drop／hide／save　**答案：collect**

出版社詳解（**含選項字母，一定要改寫**）：由前句「垃圾車出現在街上」可知，垃圾車是要「收集」人們從家裡拿出來的垃圾，故選 (A)。

### id 6　基測／字彙

> Gary is the best teacher I've ever known. No one ＿＿ teaches so well.
>
> 選項：all／another／else／other　**答案：else**

出版社詳解（**含選項字母，一定要改寫**）：由前句 Gary is the best teacher I’ve ever known.（Gary 是我認識的老師中最好的。），可知沒有「其他」人教得這麼好，故選 (C)。

### id 7　基測／字彙

> Noah: I've had too many cookies. My throat is so dry. Quinn: What would you like to drink then? Noah: ＿＿ you can get. Just get it now!
>
> 選項：Something／Nothing／Everything／Anything　**答案：Anything**

出版社詳解（**含選項字母，一定要改寫**）：由 Noah 表示喉嚨很乾，「現在立刻」就想要飲料，可推知「任何」能買到的飲料都可以，故選 (D)。

### id 8　基測／字彙

> House prices are ＿＿, so you can buy a house at a lower price than before.
>
> 選項：moving／growing／dropping／climbing　**答案：dropping**

出版社詳解（**含選項字母，一定要改寫**）：由so可知，兩句句意互為因果，前句為因，後句「你可以買到比之前更低價的房屋」為果，可推測前句應該是說房價「下跌」，故選 (C) 。

### id 9　基測／字彙

> All the dresses are pretty, but I think ＿＿ black one is the best for the party tomorrow.
>
> 選項：any／each／some／the　**答案：the**

出版社詳解（**含選項字母，一定要改寫**）：前半句提到所有的洋裝都很漂亮，後半句提到黑色的那件最適合明天的派對，所以應該用定冠詞 the 來修飾，故選 (D)。

### id 10　基測／字彙

> Gina worked late and was worried she might not be able to catch the bus. ＿＿, she saw a bus coming just after she arrived at the bus station.
>
> 選項：Luckily／Quickly／Safely／Truly　**答案：Luckily**

出版社詳解（**含選項字母，一定要改寫**）：句意表示 Gina 擔心自己搭不到公車，但是在她到達公車站後，隨即就有一班公車駛來，故適用於形容此情境的只有選項 (A) Luckily（幸運地）。

### id 11　基測／字彙

> Bill never carries a bag or a wallet when shopping. Every time he has to pay, he takes out money from his ＿＿.
>
> 選項：blanket／drawer／mailbox／pocket　**答案：pocket**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「毯子」、(B)「抽屜」、(C)「信箱」、(D)「口袋」。在購物時，不會帶著前三者，故選 (D)。

### id 12　基測／字彙

> I couldn't find a ＿＿ when I got on the bus because it was filled with people.
>
> 選項：driver／seat／sidewalk／ticket　**答案：seat**

出版社詳解（**含選項字母，一定要改寫**）：說話者上公車後發現公車上充滿了人，可知他╱她找不到的是「座位」，故選 (B)。

### id 13　基測／字彙

> Jean: Thanks for driving me to the station. You didn't have to. Sam: But I want to. It's my ＿＿. And I had a good time talking with you.
>
> 選項：bus／homework／pleasure／problem　**答案：pleasure**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「公車」、(B)「作業」、(C)「愉快的事」、(D)「問題」。thanks 的回應句為 my pleasure，再依上下文判斷，(A)、(B)、(D) 選項均不符文意，故選 (C)。

### id 14　基測／字彙

> Henry: Don't you think fishing is ＿＿? You just sit by the water and wait all day long. Grace: No, I enjoy the quiet time of fishing.
>
> 選項：boring／cheap／easy／lazy　**答案：boring**

出版社詳解（**含選項字母，一定要改寫**）：由 Grace 回答 No, I enjoy the quiet time of fishing.（不，我很享受釣魚的安靜時光。）可知 Henry 所問的是「你不覺得釣魚很無趣嗎？」，故選 (A)。

### id 15　基測／字彙

> Jo likes summer the ＿＿ because she has serious problems sleeping in the summer heat.
>
> 選項：least／last／first／best　**答案：least**

出版社詳解（**含選項字母，一定要改寫**）：由後句 she has serious problems sleeping in the summer heat.（她很難在夏日酷暑時睡覺），可推知 Jo 應該不喜歡夏天。由於前句沒有否定詞，所以用含否定語意的 least（最不）來修飾動詞，故選 (A)。

### id 16　基測／字彙

> My daughter is much ＿＿ now. The pants she wore last year are already too short for her.
>
> 選項：higher／longer／older／taller　**答案：taller**

出版社詳解（**含選項字母，一定要改寫**）：由後句 The pants she wore last year are already too short for her.（去年穿的長褲對她來說已經太短。）可知她今年身高比去年高，故選形容詞的比較級 taller。故選 (D)。

### id 17　基測／字彙

> I have a big ＿＿ at home. I often fill it with hot water and enjoy a long bath.
>
> 選項：bathroom／pond／tub／washing machine　**答案：tub**

出版社詳解（**含選項字母，一定要改寫**）：由 fill it with hot water（用熱水填滿）和 enjoy a long bath（享受長時間的沐浴），可推知家中有個大「澡盆」，故選 (C)。

### id 18　基測／字彙

> There is no ＿＿ near the theater, so let's take the bus there.
>
> 選項：bright light／great food／fresh air／parking space　**答案：parking space**

出版社詳解（**含選項字母，一定要改寫**）：由後句提到 let’s take the bus there（讓我們搭公車去那兒吧）可知，前句說的應為沒有停車位（parking space），不方便停車，故想搭公車前往戲院，故選 (D)。

### id 19　基測／字彙

> Every time Grandpa forgets where he puts his cellphone in the house, he always calls his own number with my cellphone to ＿＿ it.
>
> 選項：count／find／notice／pick　**答案：find**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 Every time Grandpa forgets where he puts his cellphone…（每次祖父忘記他把手機放在哪裡）和後句 he always calls his own number with my cellphone（他總是用我的手機打他的號碼），可推知祖父要「找」他的手機，故選 (B)。

### id 20　基測／字彙

> The noise those boys are making is giving me a(n) ＿＿. Can you do anything about it?
>
> 選項：break／excuse／hand／headache　**答案：headache**

出版社詳解（**含選項字母，一定要改寫**）：由前句「男孩們製造的噪音」，和後句「要求聽話者前去處理」，可推知噪音讓說話者「頭痛」，故選 (D) headache。

### id 21　基測／字彙

> If you want to drink the water from the lake, ＿＿ it first, or you may get sick.
>
> 選項：boil／burn／carry／cook　**答案：boil**

出版社詳解（**含選項字母，一定要改寫**）：根據後句提到or you may get sick（否則你可能會生病），可推知喝湖水之前應該先將水「煮沸」，故選 (A) boil。

### id 22　基測／字彙

> Derek: Oh, I missed the ball game on TV. Frank: You can watch it on the ＿＿. Derek: But I don't have a computer.
>
> 選項：blackboard／Internet／playground／tape　**答案：Internet**

出版社詳解（**含選項字母，一定要改寫**）：由 Derek 提到錯過電視上播放的球賽，並回答 Frank 說他沒有電腦，可知 Frank 是跟 Derek 說你可以在「網路」上觀看。故選 (B)。

### id 23　基測／字彙

> We know ＿＿ about the new boss except that she just came back from the US. We hope to know her better.
>
> 選項：everything／nothing／other things／something　**答案：nothing**

出版社詳解（**含選項字母，一定要改寫**）：由後句表示希望能更了解這位新老闆，可知前句說明除了知道她剛從美國回來之外，對她「什麼也不知道」，故選 (B)。

### id 24　基測／字彙

> There are two supermarkets near my house. The one on the corner sells bread, but ＿＿ doesn't.
>
> 選項：another／that／the next／the other　**答案：the other**

出版社詳解（**含選項字母，一定要改寫**）：前句已說明有兩家超市，表達兩者中的「一個……，另一個……」，要用「one…, the other…」，故選 (D) the other。

### id 25　基測／字彙

> Karen began collecting toy cars at the age of nine. Since then, she has spent lots of time and money on this ＿＿.
>
> 選項：example／festival／hobby／package　**答案：hobby**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 collecting toy cars（收集玩具車），可知Karen 花了很多錢和時間在這個「嗜好」上面，故選 (C)。

### id 26　基測／字彙

> Cindy: Do you want some bread? Allen: I need more than that. I'm so ＿＿!
>
> 選項：heavy／hungry／lucky／surprised　**答案：hungry**

出版社詳解（**含選項字母，一定要改寫**）：由 Cindy 詢問「你需要一些麵包嗎？」以及 Allen 回應「我需要比那更多」，可推知 Allen 應該很「餓」，故選 (B)。

### id 27　基測／字彙

> It is ＿＿ for me to go to work by bus. My office is very near the bus stop.
>
> 選項：convenient／dangerous／difficult／special　**答案：convenient**

出版社詳解（**含選項字母，一定要改寫**）：四個選項分別為 (A)「方便的」、(B)「危險的」、(C)「困難的」、(D)「特別的」。由第二句「辦公室離公車站很近」可知搭公車上班是「方便的」，故選 (A)。

### id 28　基測／字彙

> This kind of animal is ＿＿ seen in everyday life because it lives 4,000m under the sea and is hard to find.
>
> 選項：commonly／possibly／seldom／still　**答案：seldom**

出版社詳解（**含選項字母，一定要改寫**）：由後句提到 it lives 4,000m under the sea and is hard to find（它生長於海面下四千公尺而且很難找到）可知此種動物十分罕見（is seldom seen），故選 (C)。

### id 29　基測／字彙

> Most of the ＿＿ along this road were knocked down during the typhoon. So make sure no cars are coming when you cross the street.
>
> 選項：bus stops／motorcycles／public phones／traffic lights　**答案：traffic lights**

出版社詳解（**含選項字母，一定要改寫**）：由後句提到 So make sure no cars are coming when you cross the street.（所以當你過馬路時，要確定路上沒有車經過。），可推知被颱風吹倒的是「交通號誌」，故選 (D)。

### id 30　基測／字彙

> The turtle is the animal my sister is most ＿＿ of. She cries and runs away even when she sees a picture of one.
>
> 選項：sure／shy／proud／afraid　**答案：afraid**

出版社詳解（**含選項字母，一定要改寫**）：後句指出姊姊即使只是看到烏龜的圖片，她也會哭著跑開，由此可知正確的反應為 afraid（害怕的），故選 (D)。

### id 31　基測／字彙

> Alice doesn't take medicine when she has a cold. She believes the body is able to ＿＿ the cold by itself.
>
> 選項：catch／fight／hunt／pass　**答案：fight**

出版社詳解（**含選項字母，一定要改寫**）：由於 Alice 認為身體會和病菌對抗，所以感冒時不必吃藥，身體也會自行康復，故選 (B)。選項 (A) catch 可與 a cold 連用，指「感冒」；選項 (B) 正解；選項 (C) 打獵、選項 (D) 通過，無此用法。

### id 32　基測／字彙

> Joan: Which looks good on me? The black shirt or the red shirt? Betty: Both are ＿＿, but you look thinner in black.
>
> 選項：convenient／easy／great／welcome　**答案：great**

出版社詳解（**含選項字母，一定要改寫**）：由 Joan 要 Betty 選件看起來較適合的襯衫，用 great 表示兩件都「很棒」，故選 (C)。

### id 33　基測／字彙

> Reese likes to sleep with music on, so she usually turns on the ＿＿ before she goes to bed.
>
> 選項：coffee machine／lamp／radio／washing machine　**答案：radio**

出版社詳解（**含選項字母，一定要改寫**）：由前句 Reese likes to sleep with music on（Reese 睡覺時喜歡有音樂），可推知 Reese 在上床睡覺前經常會將「收音機」打開，故選 (C) radio。

### id 34　基測／字彙

> The traffic light turned red when I was going to cross the road. But I didn't ＿＿ and was almost hit by a motorcycle.
>
> 選項：fall／hide／stop／turn　**答案：stop**

出版社詳解（**含選項字母，一定要改寫**）：由前句提到 The traffic light turned red when I was going to cross the road.（當我正要過馬路時，紅綠燈變紅燈了。），又由下句表示差一點就要被摩托車撞到了，可推知說話者沒有馬上「停下來」，故選 (C)。

### id 35　基測／字彙

> I planned to fly to Hong Kong today. But when I got to the ＿＿, I found it was closed because of the heavy rain.
>
> 選項：airport／bridge／bus stop／train station　**答案：airport**

出版社詳解（**含選項字母，一定要改寫**）：由第一句提到 I planned to fly to Hong Kong today.（我計畫今天飛往香港。），以及 it was closed because of the heavy rain（因為大雨而關閉），可推測應是抵達「機場」，故選 (A)。

### id 36　基測／字彙

> (On the cell phone) Stacy: Where are you? I can't see you here at the theater. Greg: ＿＿. I'm just one block away.
>
> 選項：Nice talking to you／I'm coming／Hurry up／Hope to see you soon　**答案：I'm coming**

出版社詳解（**含選項字母，一定要改寫**）：前句 Stacy 在電話中詢問 Where are you?（你在哪裡？），且後句 Greg 回應 I’m just one block away.（我現在就在一個街區外。），可推知回應「我就快到了。」，故選 (B)。

### id 37　基測／字彙

> Allan: Want to try Uncle Joe's pumpkin pie? I heard it's quite good. Jamie: No, thank you. I think nobody ＿＿ my mom can make good pies.
>
> 選項：with／than／for／except　**答案：except**

出版社詳解（**含選項字母，一定要改寫**）：由 Jamie 回應不想嚐別人的派，可知 Jamie 認為「除了」他媽媽之外，沒人能做好吃的派，故選 (D)。

### id 38　基測／字彙

> Although the rich woman has everything, she still feels ＿＿ with her life and wants to try something new.
>
> 選項：bored／easy／lazy／strong　**答案：bored**

出版社詳解（**含選項字母，一定要改寫**）：由 Although the rich woman has everything（雖然那富有的女人擁有一切事物）以及後句敘述 wants to try something new（想要嘗試一些新的事物），可知她是不滿現況的，故選項中最符合的形容詞為 (A) bored（無聊的）。

### id 39　基測／字彙

> I enjoy going swimming. It is my favorite ＿＿.
>
> 選項：group／sport／excuse／dream　**答案：sport**

出版社詳解（**含選項字母，一定要改寫**）：我很喜歡游泳。它是我最喜歡的運動。(A) 組　(B) 運動　(C) 理由　(D) 夢。由第一句的swimming（游泳）可以推斷出答案應選跟運動相關的字詞，故答案選 (B)。

### id 40　基測／字彙

> The boss called from the airport an hour ＿＿, so I guess he will arrive at the office soon.
>
> 選項：after／ago／before／later　**答案：ago**

出版社詳解（**含選項字母，一定要改寫**）：由後句提到 I guess he will arrive at the office soon（我猜他不久之後即將抵達辦公室）可知，前句說的應為一個小時「前」剛從機場打電話回來，才符合句意，故選 (B)。

### id 41　基測／字彙

> John: What's wrong with Wendy? Jean: Her knees hurt. She was ＿＿ by a motorcycle this afternoon. John: Oh, that's too bad!
>
> 選項：caught／hit／killed／saved　**答案：hit**

出版社詳解（**含選項字母，一定要改寫**）：由 Her knees hurt.（她的膝蓋痛。），可推測 Wendy 今天下午被摩托車給「撞」了，故選 (B)。

### id 42　基測／字彙

> This water is too hot to drink. Let's put some ＿＿ in it.
>
> 選項：ice／oil／salt／sugar　**答案：ice**

出版社詳解（**含選項字母，一定要改寫**）：這水太燙了沒辦法喝。我們放一些冰塊進去吧。(A) 冰 (B) 油 (C) 鹽 (D) 糖。too... to... 表示「太……而不能……」，從「水太燙」意思可推說話者想要放些「冰」進去，因此答案選(A)。

### id 43　基測／字彙

> Joseph was painting the wall when the phone rang. He quickly ＿＿ his brush and ran to answer it.
>
> 選項：gave up／handed in／put down／took away　**答案：put down**

出版社詳解（**含選項字母，一定要改寫**）：電話響時，Joseph 正在油漆牆壁。他迅速地放下油漆刷，跑去接聽電話，故選 (C)。

### id 44　基測／字彙

> To build a bridge over this big river is a very ＿＿ job. Most people do not believe it can be done.
>
> 選項：common／difficult／helpful／popular　**答案：difficult**

出版社詳解（**含選項字母，一定要改寫**）：由後句「多數人不相信這項工程可以完成」，可知這項工程應為 difficult（困難的），故選 (B)。

### id 47　基測／字彙

> Su-fen was sick and had to ＿＿ medicine three times a day.
>
> 選項：collect／eat／take／taste　**答案：take**

### id 48　基測／字彙

> When I studied in England last summer, I ＿＿ Chinese food very much. So I often went to a Chinese restaurant.
>
> 選項：cooked／learned／missed／avoided　**答案：missed**

### id 49　基測／字彙

> Brian: How do you usually go back to Hualien? Peter: By ＿＿. There are many flights a day.
>
> 選項：bus／car／plane／train　**答案：plane**

### id 50　基測／字彙

> Marsha thought her friends would do something ＿＿ to celebrate her birthday, but they just gave her a birthday card.
>
> 選項：correct／honest／quick／special　**答案：special**

出版社詳解（**含選項字母，一定要改寫**）：Marsha 以為她的朋友們會做「特別的」事情來慶祝她的生日，但是他們只給了她一張小卡片，故選 (D)。

### id 51　基測／字彙

> I like to go shopping in that department store because the ＿＿ there are very polite and nice.
>
> 選項：clerks／doctors／fans／passengers　**答案：clerks**

### id 52　基測／字彙

> Life in the mountains ＿＿ quieter than life in big cities.
>
> 選項：are／is／to be／being　**答案：is**

### id 53　基測／字彙

> The ＿＿ of the house is too high. My parents do not have enough money to buy it.
>
> 選項：price／size／space／wall　**答案：price**

### id 54　基測／字彙

> Mr. Lin usually ＿＿ his restaurant with lights and flowers before the New Year.
>
> 選項：celebrates／decorates／examines／notices　**答案：decorates**

### id 55　基測／字彙

> Kelly was one of my ＿＿ in high school, but she is one year younger than I.
>
> 選項：cousins／vendors／daughters／classmates　**答案：classmates**

### id 56　基測／字彙

> People in this small town are quite ＿＿ to strangers; they always try to help out when strangers are in trouble.
>
> 選項：careful／friendly／honest／successful　**答案：friendly**

### id 57　基測／字彙

> Many people in big cities go to work by subway. Millions of ＿＿ come in and out of the subway stations every day.
>
> 選項：passengers／systems／tunnels／waiters　**答案：passengers**

### id 58　基測／字彙

> Henry does well at school and is always polite to his teachers. His friends like him, and his parents are ＿＿ him.
>
> 選項：good at／interesting to／proud of／worried about　**答案：proud of**

### id 59　基測／字彙

> My sister told me to clean up our room. She did not want to see any ＿＿ on the floor.
>
> 選項：garbage／medicine／seat／space　**答案：garbage**

### id 60　基測／字彙

> My younger sister likes ＿＿ best of all the animals.
>
> 選項：lions／oranges／spoons／tennis　**答案：lions**

出版社詳解（**含選項字母，一定要改寫**）：我的妹妹最喜歡的動物是獅子。(A) 獅子　(B) 柳橙　(C) 湯匙　(D) 網球。like…best可解釋為「最喜歡某樣東西」。本題根據最後一個字animal（動物）來推斷，答案選 lions（獅子）最合理。

### id 61　基測／字彙

> You have been in front of the computer for more than five hours. It's time for you to ＿＿ and relax.
>
> 選項：get up early／show off／shut up／get some exercise　**答案：get some exercise**

### id 62　基測／字彙

> Jenny: What ＿＿ do you like? Larry: I love monkeys and rabbits.
>
> 選項：animals／festivals／sports／teams　**答案：animals**

### id 63　基測／字彙

> It was very ＿＿ this morning. My hat was blown away when I was walking on the street.
>
> 選項：cloudy／dry／warm／windy　**答案：windy**

### id 64　基測／字彙

> The old man is looking at his granddaughter ＿＿. He has not seen her for a long time.
>
> 選項：happy／happier／happily／the happiest　**答案：happily**

### id 65　基測／字彙

> When it is going to rain, the ＿＿ gets dark.
>
> 選項：sky／day／wind／weather　**答案：sky**

### id 66　基測／字彙

> It's raining and cold. Put on your ＿＿.
>
> 選項：watch／weight／jacket／glasses　**答案：jacket**

