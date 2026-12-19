# 歷屆基測／會考題庫　補詳解規格（第 4 批，共 10 批）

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

### id 193　基測／字彙

> Mike: I always forget what I want to buy when I go to the market. Oscar: Well, you can make a ＿＿ of things you want to buy.
>
> 選項：habit／list／pack／wish　**答案：list**

出版社詳解（**含選項字母，一定要改寫**）：make a list 表「列清單」，故選 (B)。

### id 194　基測／字彙

> Tony's biggest ＿＿ is to be a singer. He has always wanted to sing on TV since he was a child.
>
> 選項：dream／excuse／headache／present　**答案：dream**

### id 195　基測／字彙

> Joan loves reading but she does not have much money to buy books. She is happy that there is a public ＿＿ right next to her house.
>
> 選項：garden／library／playground／restroom　**答案：library**

### id 196　基測／字彙

> Though Jack was poor and sick, he never ＿＿ any chance to write. That is why he finally became a successful writer.
>
> 選項：agreed to／gave up／looked for／thought of　**答案：gave up**

### id 197　基測／字彙

> It is not safe to swim in the sea, so Susan's mother asked her to ＿＿ it.
>
> 選項：invite／draw／avoid／join　**答案：avoid**

### id 198　基測／字彙

> Jim is good at singing and doing magic, so he is very ＿＿ at his friends' parties.
>
> 選項：careful／honest／popular／surprised　**答案：popular**

### id 199　基測／字彙

> There are several ＿＿ in your workbook. You should correct them before you go to bed.
>
> 選項：chance／erasers／groups／mistakes　**答案：mistakes**

出版社詳解（**含選項字母，一定要改寫**）：你的作業本裡有一些錯誤。你應該在睡覺前將它們訂正過來。(A) 機會 (B) 橡皮擦 (C) 群體 (D) 錯誤。Workbook 為「作業本」，而 correct 為「訂正」。由此二個關鍵字可知，因為作業本裡有些「錯誤」，所以須在睡覺之前將其訂正過來。

### id 200　基測／字彙

> I'm very ＿＿. May I have some of the cheese cake you made this morning?
>
> 選項：bright／hungry／shy／thirsty　**答案：hungry**

### id 201　基測／字彙

> If you want to be strong, ＿＿ every day can help you.
>
> 選項：criticizing people／going swimming／preparing tests／playing video games　**答案：going swimming**

### id 202　基測／字彙

> Frank loves cooking, so he spends a lot of time in the ＿＿.
>
> 選項：bathroom／bedroom／kitchen／living room　**答案：kitchen**

### id 203　基測／字彙

> The Lins do not have a ＿＿ in their small apartment, so they always have meals in the living room.
>
> 選項：dining room／meeting room／bathroom／bedroom　**答案：dining room**

### id 204　基測／字彙

> Melissa: I hate summer. It usually rains ＿＿ in the afternoon. William: But the rain stops in a short time and then everyone feels cooler.
>
> 選項：heavily／carefully／actively／clearly　**答案：heavily**

### id 205　基測／字彙

> I saw a traffic ＿＿ on my way to school. Many people got hurt.
>
> 選項：accident／jam／light／rule　**答案：accident**

### id 206　基測／字彙

> Peter is a very nice boy. He always helps his parents with the housework. Last Sunday, he ＿＿ to mop the floor for his mother.
>
> 選項：criticized／imagined／produced／volunteered　**答案：volunteered**

### id 207　基測／字彙

> Tim: Can you see what the word is? The first ＿＿ is not clear. Ann: Oh, it's "r". The word is "ring."
>
> 選項：idea／lesson／letter／sound　**答案：lesson**

出版社詳解（**含選項字母，一定要改寫**）：Tim：你看得清楚這是什麼字嗎？第一個字母不太清楚。

### id 208　基測／字彙

> Tom: What ＿＿ does Mr. Wu like? Jane: He likes birds and cats.
>
> 選項：sports／colors／animals／subjects　**答案：animals**

### id 209　基測／字彙

> Yu-chen: Mom, I'm ＿＿. Can I have a coke? Mrs. Lee: Why not drink some water?
>
> 選項：thin／cool／thirsty／hungry　**答案：thirsty**

### id 210　基測／字彙

> Although Mrs. Brown told her son to hurry up, the little boy still walked ＿＿ behind her.
>
> 選項：finally／lately／really／slowly　**答案：slowly**

### id 211　基測／字彙

> Rose: Who's that man wearing a white jacket? Lisa: He's Dr. Wu's son. Rose: Really? They look ＿＿ like brothers than father and son.
>
> 選項：as／less／more／not　**答案：more**

出版社詳解（**含選項字母，一定要改寫**）：由 Rose 回應 Really?（真的嗎？），可推知 Rose 對於吳醫師跟他兒子的關係感到驚訝，因為他們看起來「比較像」兄弟更勝於像父子，故選 (C) more。

### id 212　基測／字彙

> Doris: You look pretty in your school ＿＿. Lucy: Really? But I hate to wear the same clothes as everyone else to school every day.
>
> 選項：history／uniform／vacation／workbook　**答案：uniform**

### id 213　基測／字彙

> You can't ＿＿ Tasty Bakery's meat pie! It's so delicious that even some restaurants in town order it.
>
> 選項：cook／cut／hit／miss　**答案：miss**

### id 214　基測／字彙

> This TV program helps us get some ＿＿ of other countries. I've learned a lot from it.
>
> 選項：exercise／knowledge／light／traffic　**答案：knowledge**

出版社詳解（**含選項字母，一定要改寫**）：這個電視節目幫助我們得到一些其他國家的知識。我從中學到很多。(A) 練習 (B) 知識 (C) 光線 (D) 交通。依據題意，可猜想學到很多的應該是「知識」。

### id 215　基測／字彙

> Mary had an accident and was badly hurt. The doctor says it is ＿＿ for her to go to school today.
>
> 選項：illegal／special／convenient／impossible　**答案：impossible**

### id 216　基測／字彙

> Mike: Oh, no! I ＿＿ my cell phone on the train. Alan: Let's call the station and ask if anyone has found it.
>
> 選項：broke／carried／left／used　**答案：left**

出版社詳解（**含選項字母，一定要改寫**）：Mike：喔，不！我把手機遺留在火車上了。

### id 217　基測／字彙

> It is the bus driver's job to make sure that every ＿＿ is safe.
>
> 選項：motorcyclist／passenger／stranger／vendor　**答案：passenger**

### id 218　基測／字彙

> When I am hungry, any food looks ＿＿ to me.
>
> 選項：common／delicious／honest／simple　**答案：delicious**

### id 219　基測／字彙

> Connie took off her ＿＿. She wanted to feel the grass with her feet.
>
> 選項：shoes and socks／shirt and pants／cap and gloves／sweater and jacket　**答案：shoes and socks**

### id 220　基測／字彙

> When the floor is dirty, my brother is always the first one to ＿＿ it.
>
> 選項：finish／solve／change／mop　**答案：mop**

### id 221　基測／字彙

> Mr. Su: Sorry, I don't have enough money now. Can I pay with my ＿＿? Waiter: Sure.
>
> 選項：birthday card／credit card／name card／phone card　**答案：credit card**

### id 222　基測／字彙

> If you want to be ＿＿ in this job, you need to work harder than other people.
>
> 選項：careful／honest／polite／successful　**答案：successful**

### id 223　基測／字彙

> Sandy: How was your vacation in America? Linda: It couldn't be worse! I don't ＿＿ want to talk about it!
>
> 選項：even／least／never／then　**答案：even**

出版社詳解（**含選項字母，一定要改寫**）：由 Linda 的回答「它糟到不能再糟了！」可知，她「甚至」不想談論關於在美國的假期的任何事情。

### id 224　基測／字彙

> I want to go camping in the mountains this afternoon, but a typhoon is coming. I'm not sure ＿＿ the road to the mountains will be closed.
>
> 選項：how／what／whether／why　**答案：whether**

出版社詳解（**含選項字母，一定要改寫**）：I’m not sure... 表不確定性，所以用 whether 子句當受詞，來表示「是否」，故選 (C)。

### id 225　基測／字彙

> Louise: How does the dress look on me? Debbie: Well, not bad, but it's a little too long. Why don't you ＿＿ one in a smaller size?
>
> 選項：build／see／use／try　**答案：try**

### id 226　基測／字彙

> Mom: Lily, can you help me ＿＿? Lily: Sure. Where's the brush?
>
> 選項：mail the letters／move the boxes／paint the door／turn off the light　**答案：paint the door**

出版社詳解（**含選項字母，一定要改寫**）：由 Lily 回應「刷子」在哪裡，可推知媽媽應是要 Lily 幫忙「粉刷門」，故選 (C) paint the door

### id 227　基測／字彙

> Ted was still very weak when he left the hospital. But after a week's ＿＿, he felt much better and went back to work.
>
> 選項：rest／study／talk／trip　**答案：rest**

### id 228　基測／字彙

> We enjoy working with Pauline because she always ＿＿ to help.
>
> 選項：begins／forgets／hates／volunteers　**答案：volunteers**

### id 229　基測／字彙

> My brother enjoys having cold drinks, so he always puts his Coke in the ＿＿ before he drinks it.
>
> 選項：basket／bottle／package／refrigerator　**答案：refrigerator**

### id 230　基測／字彙

> There are more and more cars in our city, so ＿＿ has become a serious problem.
>
> 選項：jumping／learning／parking／smoking　**答案：parking**

### id 231　基測／字彙

> It's ＿＿ enough here. I don't think we need a lamp.
>
> 選項：bright／clean／quiet／safe　**答案：bright**

出版社詳解（**含選項字母，一定要改寫**）：這裡夠亮了。我認為我們不需要檯燈。(A) 明亮的　(B) 乾淨的　(C) 安靜的　(D) 安全的。「形容詞＋enough」表示「足夠地；充足地達到某個滿意的程度」，enough在此當副詞用。由第二句lamp（檯燈）可以推斷出答案應選 (A) bright最符合題意。

### id 232　基測／字彙

> My son's shoes are too small. I am going to buy him a new ＿＿.
>
> 選項：mate／number／pair／price　**答案：pair**

### id 233　基測／字彙

> My mom asked me several times to send an e-mail to my cousin in England, but I always ＿＿ to do it.
>
> 選項：forget／learn／try／volunteer　**答案：forget**

### id 234　基測／字彙

> Mr. Huang is a ＿＿; he sells a lot of things in his supermarket.
>
> 選項：driver／singer／police officer／businessman　**答案：businessman**

### id 235　基測／字彙

> Gina has always been ＿＿ writing. In fact, she likes writing so much that she has decided to be a writer.
>
> 選項：embarrassed by／fond of／safe in／worried about　**答案：fond of**

### id 236　基測／字彙

> See the ruler on your right? Please ＿＿ it to me. I need to draw a line.
>
> 選項：check／collect／hand／turn　**答案：hand**

### id 237　基測／字彙

> You've had the same food for breakfast for one week. Do you want something ＿＿ for a change?
>
> 選項：bright／different／helpful／round　**答案：different**

出版社詳解（**含選項字母，一定要改寫**）：你己經連續一個禮拜都吃同樣的早餐了。你想要改吃些不同的東西嗎？(A) 明亮的 (B) 不同的 (C) 有用的 (D) 圓形的。have had the same food表示「一直都吃一樣的東西」，由句意來看，因為整個禮拜都吃一樣的東西，所以是否換換口味，吃些「不一樣」的東西，答案選 (B)。

### id 238　基測／字彙

> Maria is my ＿＿. She has one daughter and two sons. My father is her oldest son.
>
> 選項：sister／mother／teacher／grandmother　**答案：grandmother**

### id 239　基測／字彙

> With the new bridge, life in this town will become more ＿＿.
>
> 選項：useful／boring／serious／convenient　**答案：convenient**

出版社詳解（**含選項字母，一定要改寫**）：有了這座橋，這個城鎮的生活將會變得更方便。(A) 有用的 (B) 無趣的 (C) 嚴重的 (D) 方便的。「with...」表示「有……」，bridge表示「橋」。「more...」表示「更……」，後面接二個音節以上形容詞比較級。由句意來推斷，最適合的答案為 (D)。

### id 240　基測／字彙

> I like bread very much and I usually buy my breakfast at the ＿＿.
>
> 選項：bakery／bank／fire station／post office　**答案：bakery**

### id 241　基測／字彙

> You will become a good learner if you ＿＿ the tips your teachers talk about.
>
> 選項：do／ask／answer／follow　**答案：follow**

### id 242　基測／字彙

> If we take the 2:00 train, we'll ＿＿ in Taichung at 4:30.
>
> 選項：arrive／belong／drop／park　**答案：arrive**

出版社詳解（**含選項字母，一定要改寫**）：如果我們搭兩點的火車，預計四點半會抵達台中。(A) 抵達　(B) 屬於　(C) 落下　(D) 停放（車）。根據題意，本句表達的意思為「搭火車至台中」；因此，搭兩點的火車，四點半就會「抵達」台中，故選 (A)。

### id 243　基測／字彙

> Ms. Smith is ＿＿ at telling stories, so all of her students enjoy story time in her class very much.
>
> 選項：convenient／excellent／lucky／ready　**答案：excellent**

### id 244　基測／字彙

> When I was a student, I liked to sit in the front of the classroom so that I could see the words better on the ＿＿.
>
> 選項：blackboard／desk／dictionary／postcard　**答案：blackboard**

### id 245　基測／字彙

> Liming: How do you like the weather in Taiwan? Wendy: Well, it's too hot. I just want to stay in an ＿＿ room all day.
>
> 選項：illegal／expensive／interesting／air-conditioned　**答案：air-conditioned**

### id 246　基測／字彙

> I feel it great to take ＿＿ in the hot springs in Yangmingshan.
>
> 選項：an interest／a bath／a trip／some medicine　**答案：a bath**

### id 247　基測／字彙

> The baby birds were still hungry so their parents had to fly out to ＿＿ more food.
>
> 選項：get off／give up／look for／put on　**答案：look for**

### id 248　基測／字彙

> Young boys really grow fast. Both my sons are already ＿＿ than I am.
>
> 選項：tall／taller／tallest／the tallest　**答案：taller**

### id 249　基測／字彙

> Carl: Did you ＿＿ that Amy's been a little too quiet these days? Ray: Yes, She didn't even say a word this morning.
>
> 選項：imagine／notice／examine／review　**答案：notice**

### id 250　基測／字彙

> My three-year-old brother watched a magic show on TV last month. Since then he has always ＿＿ that rabbits may come out of hats.
>
> 選項：asked／believed／forgot／planned　**答案：believed**

### id 251　基測／字彙

> Everyone ＿＿ mistakes in his or her life. The important thing is not to repeat them.
>
> 選項：does／forgets／makes／takes　**答案：makes**

### id 252　基測／字彙

> Pete: I really like your bag. Is it ＿＿? Jane: I don't know how much it is. It's my brother's.
>
> 選項：expensive／heavy／strong／useful　**答案：expensive**

出版社詳解（**含選項字母，一定要改寫**）：由 Jane 的回答「我不知道它多少錢」可知，Pete 是詢問關於價格的問題，因此最適合的選項是詢問包包貴不貴。故選 (A)。

### id 253　基測／字彙

> The idea of this great movie comes from ＿＿ which has already been read and loved by many people.
>
> 選項：a brand／a novel／an answer／an experience　**答案：a novel**

### id 254　基測／字彙

> Lisa: I hate washing these pants by hand. Jane: Perhaps we should get a ＿＿ to do it for us. Let's buy one tomorrow.
>
> 選項：factory／machine／supermarket／towel　**答案：machine**

### id 255　基測／字彙

> Frank plays basketball well. He's quick and makes good ＿＿.
>
> 選項：desserts／music／shoes／shots　**答案：shots**

