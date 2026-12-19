# 歷屆基測／會考題庫　補詳解規格（第 6 批，共 10 批）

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

### id 319　107／字彙

> With the new bus line, it is much more ＿＿ for Fanny to go to school. It saves her a lot of time now.
>
> 選項：useful／possible／interesting／convenient　**答案：convenient**

出版社詳解（**含選項字母，一定要改寫**）：由「新的公車路線」和「節省她很多時間」可知，Fanny 去學校更「方便」了，故選 (D)。

### id 320　107／字彙

> The woman who lives next door to Ken is a ＿＿ to him. They have never met and he doesn't even know her name.
>
> 選項：daughter／friend／stranger／teacher　**答案：stranger**

出版社詳解（**含選項字母，一定要改寫**）：由「他們從未見面，他甚至不知道她的名字」可知，住在 Ken 隔壁的女人對他來說是個「陌生人」，故選 (C)。

### id 321　112／字彙

> I didn't take the bus today because it was ＿＿. All the seats were taken and a lot of students were standing.
>
> 選項：dirty／fast／full／wrong　**答案：full**

出版社詳解（**含選項字母，一定要改寫**）：由後句「所有位子都被坐走，且很多學生站著」，可推知沒搭公車是因為公車「客滿」，故選 (C)。

### id 322　會考／字彙

> The ＿＿ snow last weekend stopped us from going out, so we just watched TV at home.
>
> 選項：common／enough／full／heavy　**答案：heavy**

出版社詳解（**含選項字母，一定要改寫**）：會因而不能外出，應該是因為那場「大」雪，故選 (D)。

### id 323　112／字彙

> Jenny is already forty, doesn't have a job and often makes trouble for her parents. To them, she is really a(n) ＿＿.
>
> 選項：daughter／example／gift／headache　**答案：headache**

出版社詳解（**含選項字母，一定要改寫**）：由「已經 40 歲了，無業又常常給父母帶來麻煩」，可推知 Jenny 對她父母來說是「令人頭痛的事」，故選 (D)。

### id 324　會考／字彙

> The ＿＿ of this shop was so bad; I never got any answer after I emailed them my questions.
>
> 選項：item／business／price／service　**答案：service**

出版社詳解（**含選項字母，一定要改寫**）：由「問問題從來得不到回覆」，可推知該店家的「服務」很差，故選 (D)。

### id 325　會考／字彙

> Jill is ＿＿ that the city park is closed for the music festival because now she can't jog there.
>
> 選項：excited／proud／scared／unhappy　**答案：unhappy**

出版社詳解（**含選項字母，一定要改寫**）：關鍵詞為 can’t jog there，「無法（在公園）慢跑」，應該會「不高興」，故選 (D)。

### id 326　107／字彙

> The factory has been throwing trash into the river for years. Now ＿＿ must be taken to stop this.
>
> 選項：action／chances／exercise／notes　**答案：action**

出版社詳解（**含選項字母，一定要改寫**）：要「制止」某件事情，就得採取「行動」，故選 (A)。

### id 327　會考／字彙

> You were ＿＿ not to lend Amy money. She never gives back what she borrows.
>
> 選項：crazy／helpful／wise／wrong　**答案：wise**

出版社詳解（**含選項字母，一定要改寫**）：Amy 從來不歸還借的東西，可推知「不借她任何錢」是「明智的」，故選 (C)。

### id 328　109／字彙

> It's great that we can buy train tickets over the phone without going out. It ＿＿ us a lot of time.
>
> 選項：lends／prepares／saves／takes　**答案：saves**

出版社詳解（**含選項字母，一定要改寫**）：不用出門，只要透過電話即可訂票，可知是「節省」了時間，故選 (C)。

### id 329　113／字彙

> Jasmine planned to spend her summer in the country, but right after she got there, she started to ＿＿ the noise in the city.
>
> 選項：enjoy／mind／miss／notice　**答案：miss**

出版社詳解（**含選項字母，一定要改寫**）：由「計畫在鄉下度過夏天」，且用連接詞 but 連接，故前後應是衝突語意，因此推知是「懷念」城市的喧囂，故選 (C)。

### id 330　會考／字彙

> Jimmy tried to speak in a(n) ＿＿ voice, but we all heard every word he said.
>
> 選項：angry／clear／low／warm　**答案：low**

出版社詳解（**含選項字母，一定要改寫**）：由後句「我們都聽到他說的每一個字」及表轉折的連接詞 but 可知，前句應是 Jimmy 試圖「小聲地說」。

### id 331　110／字彙

> Edward had worked as a computer engineer for ten years. This ＿＿ helped him a lot when he started his own computer shop.
>
> 選項：chance／experience／hobby／knowledge　**答案：experience**

出版社詳解（**含選項字母，一定要改寫**）：對電腦店開業有「幫助」的，應該是過去十年的電腦工程師「工作經驗」，故選 (B)。

### id 332　112／字彙

> It's not easy to see those islands clearly from here on sunny days, and it's even less ＿＿ to see them on cloudy days.
>
> 選項：difficult／lucky／possible／special　**答案：possible**

出版社詳解（**含選項字母，一定要改寫**）：由前句「晴天時要清楚地看到那些島嶼已經不容易」，可推知陰天時更不「可能」，故選 (C)。

### id 333　會考／字彙

> Diane had a bad cold last week. She is still too ＿＿ to go mountain climbing with you.
>
> 選項：busy／short／weak／young　**答案：weak**

出版社詳解（**含選項字母，一定要改寫**）：由「Diane 上星期得了重感冒」可知，她仍然太「虛弱」以致於不能跟你去爬山，故選 (C)。

### id 334　會考／字彙

> Our school basketball team won the national game last night. We are so ＿＿ them.
>
> 選項：popular with／proud of／sorry for／worried about　**答案：proud of**

出版社詳解（**含選項字母，一定要改寫**）：由前句「贏得全國比賽」，推知會對籃球校隊感到「驕傲」，故選 (B)。

### id 335　103／字彙

> Lexie ＿＿ reading maps. Even with a map, she still cannot find her way when she is in a foreign city.
>
> 選項：is careful about／is good at／has fun／has trouble　**答案：has trouble**

出版社詳解（**含選項字母，一定要改寫**）：第二句用來補充說明第一句內容，第二句指出，即使有了地圖，Lexie 也找不到路，表示 Lexie 不會看地圖，只有選項 (D)（讀地圖）「有困難 」符合意思。

### id 336　103／字彙

> I think the road ends here; it won't go any ＿＿. Shouldn't we turn back?
>
> 選項：closer／farther／faster／longer　**答案：farther**

出版社詳解（**含選項字母，一定要改寫**）：句中 it 指前一句的 road（路），故空格應填表示距離的選項，而選項 (A) 與 (B) 均表示距離，再依句意判斷，應選 (B)（路到此為止，不會）「再更遠了」。

### id 337　會考／字彙

> You need not only good luck but also hard work to become a ＿＿ baseball player.
>
> 選項：young／successful／happy／friendly　**答案：successful**

出版社詳解（**含選項字母，一定要改寫**）：由「你不只需要好運氣還需要十分努力」可知，這是要成為一位「成功的」棒球選手的要件，故選 (B)。

### id 338　會考／字彙

> Jogging is the only exercise I enjoy. I find ＿＿ other kinds of exercise boring.
>
> 選項：all／few／many／some　**答案：all**

出版社詳解（**含選項字母，一定要改寫**）：由第一句 the only（唯一）可判斷「其它所有（all other）」都不喜歡，故選 (A)。

### id 339　會考／字彙

> Please send postcards to me when you are on your trip so I can ＿＿ the fun with you.
>
> 選項：bring／miss／share／show　**答案：share**

出版社詳解（**含選項字母，一定要改寫**）：「share sth with sb」表示「和某人分享某物」，此處表「和你分享樂趣」，故選 (C)。

### id 340　會考／字彙

> Carol sounded happy when we talked on the phone; I could feel joy in her ＿＿.
>
> 選項：eyes／mail／smile／voice　**答案：voice**

出版社詳解（**含選項字母，一定要改寫**）：關鍵詞為 talked on the phone（講電話）；講電話時，可感覺到的是對方的聲音（voice），故選 (D)。

### id 341　會考／字彙

> Going to work has become a ＿＿ experience for me since the metro line near my house closed. It now takes me over two hours to get to the office.
>
> 選項：past／successful／terrible／useful　**答案：terrible**

出版社詳解（**含選項字母，一定要改寫**）：根據語意，自從住家附近的捷運線停駛後，要花費兩個多小時才能到公司，可知上班已經成為一種「糟糕的」經驗。

### id 342　111／字彙

> Peter is afraid of the dark. He even leaves the ＿＿ on when sleeping.
>
> 選項：computer／fans／lights／music　**答案：lights**

出版社詳解（**含選項字母，一定要改寫**）：因為害怕黑暗，表示可能甚至會連睡覺時都開著「燈」，故選 (C)。

### id 343　112／字彙

> Frank Kane is so good in the movie that many people ＿＿ he will win the best actor prize.
>
> 選項：expect／forget／notice／plan　**答案：expect**

出版社詳解（**含選項字母，一定要改寫**）：由「在電影裡面表現得很棒」，可推知「以致於很多人『期望』他會獲頒最佳演員獎」，故選 (A)。

### id 344　105／字彙

> Mr. Jackson is a very ＿＿ writer; people of all ages enjoy his stories.
>
> 選項：polite／popular／handsome／honest　**答案：popular**

出版社詳解（**含選項字母，一定要改寫**）：第二句補充解釋了 Mr. Jackson 是什麼樣的作家—people of all ages enjoy his stories（所有年齡層的人都喜歡他的故事），可推知第一句是說 Mr. Jackson 是個受歡迎（popular）的作家，故選 (B)。

### id 345　113／字彙

> The knife doesn't cut very well. It's not as ＿＿ as before.
>
> 選項：bright／heavy／quick／sharp　**答案：sharp**

出版社詳解（**含選項字母，一定要改寫**）：由前句「刀不太好切」，推知是指刀不再「鋒利」，故選 (D)。

### id 346　112／字彙

> I tried on these shoes in several different ＿＿, and I thought the white pair looked best on me.
>
> 選項：colors／prices／shapes／sizes　**答案：colors**

出版社詳解（**含選項字母，一定要改寫**）：由後半句 white pair（白色那雙），可推知是試了幾種不同的「顏色」，故選 (A)。

### id 347　會考／字彙

> Pam is a ＿＿ baseball player; she has more fans than any other player on her team.
>
> 選項：boring／heavy／popular／rich　**答案：popular**

出版社詳解（**含選項字母，一定要改寫**）：由後方描述可知 Pam 擁有比任何隊上球員都要多的粉絲，表示她很「受歡迎」，故選 (C)。

### id 348　會考／字彙

> Tomorrow is Sam's last day in the office. Nobody knows why he decided to ＿＿.
>
> 選項：hide／leave／pack／walk　**答案：leave**

出版社詳解（**含選項字母，一定要改寫**）：由前句「在辦公室的最後一天」，推知後句要表達沒人知道為何 Sam 要「離開」，故選 (B)。

### id 349　會考／字彙

> Can you ＿＿ your feet a little off the floor? I want to see if my keys are under the sofa.
>
> 選項：check／kick／raise／show　**答案：raise**

出版社詳解（**含選項字母，一定要改寫**）：由後句說要看看鑰匙是否在沙發下，可推知是要對方將腳「舉起」一下，故選 (C)。

### id 350　113／字彙

> After winning money in the card game, Jay decided to try again. He felt that he might also be ＿＿ a second time.
>
> 選項：famous／interested／lucky／ready　**答案：lucky**

出版社詳解（**含選項字母，一定要改寫**）：由前句「贏了錢」，推知再試一次的動機會是他覺得可能再次「幸運」，故選 (C)。

### id 351　113／字彙

> Your refrigerator shouldn't be making loud noises now, but if it ＿＿ does, just give me a call and I'll come check it again.
>
> 選項：already／even／finally／still　**答案：still**

出版社詳解（**含選項字母，一定要改寫**）：由前句「冰箱現在不應該會發出很大的聲音了」及後句「再打電話給我，我會再次檢查」，推知是如果「仍然」有聲音，故選 (D)。

### id 352　會考／字彙

> Ben always uses his birthday as a(n) ＿＿ to ask Dad to buy him something expensive.
>
> 選項：action／excuse／prize／rule　**答案：excuse**

出版社詳解（**含選項字母，一定要改寫**）：「生日」會是個好「藉口」來要求他人為自己做某事，譬如，要求父親買貴重物品給自己，故選 (B)。

### id 353　108／字彙

> Joyce tells her brother everything. She never ＿＿ anything from him.
>
> 選項：covers／believes／hides／takes　**答案：hides**

出版社詳解（**含選項字母，一定要改寫**）：由「Joyce 告知她弟弟每件事」可知，她從未「隱瞞」她弟弟任何事；「hide＋sth.＋from＋sb.」表「對某人隱瞞某事」，故選 (C)。

### id 354　110／字彙

> Duncan spent all his money trying to ＿＿ the bookstore his mom left him. Sadly, the business never got better, and he had to close it in the end.
>
> 選項：build／buy／save／start　**答案：save**

出版社詳解（**含選項字母，一定要改寫**）：關鍵句為省略受格 that / which 的關係子句 his mom left him。既然是「母親留給他的」書店，Duncan 應該是想設法「拯救」這間書店，故選 (C)。

### id 355　107／字彙

> The beach party tonight ＿＿ the end of our summer vacation. Tomorrow we are all going back home and get ready for school.
>
> 選項：changes／marks／passes／saves　**答案：marks**

出版社詳解（**含選項字母，一定要改寫**）：由「明日大家都要回家準備開學」可知，今晚的海灘派對為暑假「畫上」了句點，故選 (B)。

### id 356　105／字彙

> The last five years have not been ＿＿ to Jennie. Her face is covered with lines and she looks much older than she is.
>
> 選項：kind／special／real／enough　**答案：kind**

出版社詳解（**含選項字母，一定要改寫**）：關鍵句為 she looks much older than she is（她看起來比實際年紀蒼老許多），可推斷過去五年對 Jennie 來說並不好過（not been kind to Jennie），故選 (A)。

### id 357　108／字彙

> Last night a garbage truck hit a tree and turned over. Now the street is ＿＿ with lots of garbage.
>
> 選項：dark／dirty／heavy／poor　**答案：dirty**

出版社詳解（**含選項字母，一定要改寫**）：由前句「昨晚有一輛垃圾車撞到一棵樹而翻覆」可知，現在街上很「髒亂」且充滿了垃圾，故選 (B)。

### id 358　會考／字彙

> When I was a teenager, I was very ＿＿. But now, it's easier for me to talk to people.
>
> 選項：happy／lazy／popular／shy　**答案：shy**

出版社詳解（**含選項字母，一定要改寫**）：由後句「現在比較容易和人說話」，可推知過去是「害羞」的人，故選 (D)。

### id 359　114／字彙

> Lena doesn't want to go ＿＿ with John because she is afraid of water.
>
> 選項：dancing／hiking／sailing／shopping　**答案：sailing**

出版社詳解（**含選項字母，一定要改寫**）：由後句「她怕水」可知，Lena 不想去的活動應該是與水有關的「（乘船）航行」，故選 (C)。

### id 360　114／字彙

> Dad is busy cooking in the kitchen. Dinner will be ＿＿ in ten minutes.
>
> 選項：free／full／medium／ready　**答案：ready**

出版社詳解（**含選項字母，一定要改寫**）：由「爸爸正在廚房忙著煮飯」和「十分鐘後」的語境，可推知晚餐將要「準備好了」，故選 (D)。

### id 361　會考／字彙

> There are so many new ＿＿ in the office. It'll take me some time to remember who is who.
>
> 選項：faces／ideas／rules／tools　**答案：faces**

出版社詳解（**含選項字母，一定要改寫**）：後句提到「要花些時間記住誰是誰」，可推知是有很多新「面孔」，故選 (A)。

### id 362　114／字彙

> I feel like a ＿＿ . I was looking for my keys for hours but they have been in my pocket the whole time.
>
> 選項：fool／ghost／king／stranger　**答案：fool**

出版社詳解（**含選項字母，一定要改寫**）：「找了好幾個小時，鑰匙卻一直在口袋裡」，可推知說話者會覺得自己像個「傻瓜」，故選 (A)。

### id 363　會考／字彙

> It is hard for trees to ＿＿ along this beach because of the strong winds from the sea.
>
> 選項：blow／build／follow／grow　**答案：grow**

出版社詳解（**含選項字母，一定要改寫**）：由「強風」可推知是樹「很難生長」，應用 grow 表「生長」，故選 (D)。

### id 364　114／字彙

> You may have a long drive because of the terrible ＿＿ . There are usually a lot of cars and buses during this time.
>
> 選項：experience／machine／service／traffic　**答案：traffic**

出版社詳解（**含選項字母，一定要改寫**）：由「很多車跟巴士」，可知會開很久是因為糟糕的「交通」，故選 (D)。

### id 365　114／字彙

> In the future, there will ＿＿ be greater basketball players than Stephen Curry, but now we believe he is the best!
>
> 選項：again／already／never／perhaps　**答案：perhaps**

出版社詳解（**含選項字母，一定要改寫**）：連接詞 but（但是）表語氣轉折，可推知講者雖認為他現在最棒，但未來「也許」會有更好的球員，故選 (D)。

### id 366　114／字彙

> There are online videos that teach you exercises you can do at home. They'll ＿＿ you a trip to the gym, and some money too.
>
> 選項：cost／give／keep／save　**答案：save**

出版社詳解（**含選項字母，一定要改寫**）：看線上影片在家運動可以「省下」去健身房一趟和錢，應用 save，故選 (D)。

### id 367　115／字彙

> Rita ＿＿ her dogs many times a day. That's why they're too fat.
>
> 選項：feeds／kisses／walks／washes　**答案：feeds**

出版社詳解（**含選項字母，一定要改寫**）：由後句「這就是為什麼牠們太胖了」可推知，Rita 每天「餵」她的狗很多次，故選 (A)。

### id 368　會考／字彙

> You can ask Sophia anything about butterflies and bees. She has great ＿＿ of insects.
>
> 選項：chances／knowledge／news／power　**答案：knowledge**

出版社詳解（**含選項字母，一定要改寫**）：由前句「可以問 Sophia 任何關於蝴蝶和蜜蜂的事」可推知，她對昆蟲有豐富的「知識」，故選 (B)。

### id 369　115／字彙

> Adam slept ＿＿ last night because he kept waking up from bad dreams.
>
> 選項：deeply／early／terribly／quickly　**答案：terribly**

出版社詳解（**含選項字母，一定要改寫**）：由「因為他一直從惡夢中醒來」可推知，Adam 昨晚睡得很「糟糕」，故選 (C)。

### id 370　會考／字彙

> Tara enjoys being with all kinds of animals; she even ＿＿ a snake as a pet.
>
> 選項：drops／gives／keeps／makes　**答案：keeps**

出版社詳解（**含選項字母，一定要改寫**）：由「Tara 喜愛和各種動物在一起」可推知，她甚至「飼養」一條蛇當作寵物，故選 (C)。

### id 371　115／字彙

> After four hours of mountain climbing, Rosa's legs got ＿＿, so she took a rest on the top of the mountain.
>
> 選項：dirty／sick／sore／strong　**答案：sore**

出版社詳解（**含選項字母，一定要改寫**）：由「爬了四個小時的山」及「她在山頂休息」可推知，Rosa 的腿變「痠痛」了，故選 (C)。

### id 372　115／字彙

> Joe is happy he is not at the ＿＿ of the class now. His grades are better than half of his classmates' this school year.
>
> 選項：side／front／center／bottom　**答案：bottom**

出版社詳解（**含選項字母，一定要改寫**）：由後句「這個學年他的成績比班上一半的同學還要好」可推知，Joe 很高興他現在在班上不是「墊底；底部」，故選 (D)。

### id 373　115／字彙

> Look! There is not a cloud in the sky. I think the chances of getting some rain today are really ＿＿.
>
> 選項：far／good／possible／small　**答案：small**

出版社詳解（**含選項字母，一定要改寫**）：由「天空中一朵雲也沒有」可推知，今天降雨的機率非常「小」，故選 (D)。

### id 374　會考／字彙

> On windy days, the flowers in my garden ＿＿ like shy children with their heads down.
>
> 選項：bow／fall／rise／smell　**答案：bow**

出版社詳解（**含選項字母，一定要改寫**）：由後句「就像低著頭的害羞孩子」可推知，在有風的日子裡，花園裡的花會「鞠躬／低頭」，故選 (A)。

### id 377　會考／時式

> The medicine I ＿＿ you this morning should be taken three times a day.
>
> 選項：to give／given／giving／gave　**答案：gave**

出版社詳解（**含選項字母，一定要改寫**）：「給藥」的動作在今天早上已發生，故用過去式，故選 (D) gave。

### id 378　104／時式

> B&J Café ＿＿ known as the tallest building in town. However, O&G Restaurant became the tallest building in 2010.
>
> 選項：has been／had been／is／would be　**答案：had been**

出版社詳解（**含選項字母，一定要改寫**）：第二句出現過去時間點 2010 年。由上下文可知，第一句「B&J Café 成為城中最高建築」這件事情發生在第二句「O&G飯店成為（城中）最高建築」之前，須用過去完成式表示，故選 (B)。

### id 379　會考／時式

> Nana: Did you mail the cards to your teachers? Annie: No, I want to check them again. I ＿＿ them after dinner.
>
> 選項：mailed／mail／have mailed／will mail　**答案：will mail**

出版社詳解（**含選項字母，一定要改寫**）：晚餐過後才要把卡片寄出去，表示尚未做此動作，須用未來式描述即將發生的事情，故選 (D)。

### id 380　會考／時式

> Abby: Too bad you couldn't come to the beach with us. It was so much fun there! You must come next time. Bree: No, thanks. I don't think ＿＿ any fun. I can't swim.
>
> 選項：I was having／I've had／I have／I'll have　**答案：I'll have**

出版社詳解（**含選項字母，一定要改寫**）：由 Bree 回應 No, thanks.（不，謝謝。），可知道她拒絕 Abby 邀約她下次去海邊玩的提議。本句用現在簡單式 I don’t think… 則是因為本句話為她現在的想法，但因為「下次去玩」屬於尚未發生的事情，因此空格中應用未來式表示，故選 (D)。

### id 381　會考／時式

> Alex: Why are you still here? It's almost eight o'clock. Tom: Because I ＿＿ my work. Don't worry. It's almost done.
>
> 選項：wasn't finishing／wouldn't finish／haven't finished／won't finish　**答案：haven't finished**

出版社詳解（**含選項字母，一定要改寫**）：工作「尚未」做完，故用現在完成式 haven’t finished。

### id 382　會考／時式

> Candy has decided to move to Taipei next year. When she studies in an art school there, she ＿＿ with her aunt for five months.
>
> 選項：lives／has lived／lived／will live　**答案：will live**

### id 383　會考／時式

> Mom: What ＿＿ after school today? Ryan: Well, I just read some comic books.
>
> 選項：did you do／do you do／are you doing／will you do　**答案：did you do**

