# 永中英單題庫：單字例句題 產出規格

你要替一個國中英語單字練習系統寫**選擇題例句**。這份規格就是全部的要求。
產出會送進一支逐條檢查的驗證程式，任何一條不合就整批退回，所以請嚴格照做。

## 一、產出格式

一個 CSV 檔，固定 8 欄，順序不可更動：

```
word,stem,opt1,opt2,opt3,opt4,answer,zh
```

| 欄位 | 內容 |
|---|---|
| `word` | 目標單字（原形，照清單抄，不要改大小寫）|
| `stem` | 英文題幹，空格用**全形底線 `＿＿`** |
| `opt1`–`opt4` | 四個選項，順序隨意，答案放哪一個都可以 |
| `answer` | 正確答案，和四個選項之一**一字不差**（含大小寫、空白）|
| `zh` | 整句中文翻譯（學生作答後看得到）|

含逗號的欄位要用雙引號包起來；`stem` 建議一律加引號。

已通過驗證的真實範例：

```csv
word,stem,opt1,opt2,opt3,opt4,answer,zh
advice,"I need your ＿＿ before I choose a high school.",advice,weather,coupon,suitcase,advice,在我選高中之前，我需要你的建議。
hungry,"After swimming for an hour, the children were very ＿＿ .",hungry,dizzy,upset,unhappy,hungry,游泳一小時之後，孩子們非常飢餓。
afford,"My family cannot ＿＿ such an expensive trip this summer.",afford,borrow,spell,boil,afford,我家這個夏天負擔不起這麼貴的旅行。
```

## 二、硬規則（驗證程式會逐條擋）

1. **題幹剛好一個 `＿＿`**（全形底線兩個字元），多一個少一個都不行。
2. **題幹至少 5 個英文字**，建議 8–16 字，完整句子、句尾有標點。
3. **四個選項不可重複。**
4. **`answer` 必須是 `word` 的某個變化形** —— 原形、三單、過去式、過去分詞、
   ing、比較級、複數都可以。不是的話這題會掛到錯的單字底下。
5. **四個選項都必須出現在第四節的誘答池裡**，或就是 `answer` 本身。
   程式會查每個選項有沒有中文對照，查不到整批退回。**這是最常被退的一條。**
6. **四個選項同詞性，而且只有一個填得進去。** 靠搭配詞或語意排除，
   不要靠文法對錯（那是別的題型在考的）。
7. **`zh` 不可有任何英文字母**，必須是純中文整句翻譯。
8. **題幹和選項不可有中文字。**（真的發生過：`nobody在 the family`）
9. **答案填進題幹後不可出現重複的字。** 題幹已經有 `to`、答案又是 `to lend`，
   組起來會變成 `refuse to to lend` —— 學生真的看過這種題目。
10. **題幹不可和現有題庫重複或太像。** 每個字現有的句子列在第五節，請避開那些
    情境；「換個主詞」不算換情境，要換場景。

## 三、品質要求（程式擋不掉，但會人工看）

- 情境是**國中生的生活**：學校、家人、吃東西、天氣、運動、交通、打工、考試。
- 不用罕見字、專有名詞、文化梗。題幹裡其他字要比目標單字簡單。
- 美式拼法（`labeled` 不是 `labelled`）。
- 中文用台灣用語（`網路` 不是 `网络`、`影片` 不是 `视频`），全形標點。
- 同一個字的幾題要在**不同場景**。

## 四、誘答池（選項只能從這裡挑）

這些字都已經有中文對照，用它們當誘答一定過得了第 5 條。
**挑之前先確認詞性和答案一致。**

### 名詞 n.

```
Area           Argument       Article        Award          Bathroom       Beach          Beefs          Bread          Center         Coaches
Death          Factories      Grandparent    Letter         Market         Math           Millions       Mysteries      Passport       Playgrounds
Salary         Story          Strawberries   Sugar          Team           Technology     View           air-conditioner animals        autumn
banks          bathroom       bathrooms      bills          blocks         boss           chalk          challenge      chance         comics
communication  courage        crowds         danger         date           details        dining         dream          education      engineers
exam           exercise       faults         favors         forest         front          halloween      hill           hills          jackets
knife          lists          lot            magic          map            medicines      middle         minds          minute         mirror
noodle         noon           notebooks      novels         nurses         pairs          paper          parties        passengers     pasts
pilot          planes         plastics       playgrounds    point          power          prices         projects       pumpkins       questions
reasons        refrigerators  relative       risk           risks          route          routes         rules          rumors         score
sharks         shelf          shopkeeper     size           sofa           soups          spoons         squares        system         taxis
traffic        type           typhoons       vacation       voices         volleyball     waiters        wall           zoo            zoos
```

### 動詞 v.

```
Achieve        Boil           Catch          Celebrate      Change         Cheer          Concentrate    Connect        Controls       Covers
Delay          Describe       Draw           Enter          Feed           Greet          Guess          Hope           Hurry          Improve
Invent         Join           Lead           Marry          Mop            Pack           Remember       Rent           Respects       Respond
Review         Search         Shows          Sound          Steal          Throw          Turn           Use            Waste          advertise
allow          argue          arrange        arrive         attack         attacked       belong         boil           brush          camp
care           concentrates   depend         design         discuss        drop           employ         expect         explain        fights
fry            guess          hate           hit            hug            hunt           include        join           keep           mop
offer          offers         order          orders         paint          pray           punish         put            reduce         remind
respect        respond        seem           starts         suggest        supports       tastes         tire           turn           uploaded
```

### 形容詞 adj.

```
Absent         Basic          Blind          Clever         Convenient     Far            Free           Glad           Independent    Jealous
Late           Likely         Loud           Lucky          Next           Private        Same           Selfish        Strong         Successful
Total          Warm           able           active         all            amazing        anxious        available      beautiful      busy
careful        cheerful       clear          comfortable    cool           correct        crowded        disappointed   each           early
every          fair           far            fast           friendly       generous       gentle         global         grateful       hard-working
huge           hungry         independent    large          late           likely         local          narrow         national       necessary
ordinary       personal       pleased        polite         private        public         quiet          ready          regular        scared
selfish        serious        sharp          shy            sick           simple         smooth         special        strange        terrified
thick          tired          total          ugly           unhappy        upset          warm           wet            worth          yummy
```

### 副詞 adv.

```
Almost         Alone          Away           Carefully      Downtown       Either         Especially     Exactly        Finally        Indeed
Just           Maybe          Neither        Often          Once           Online         Otherwise      Probably       Quite          Slowly
Soon           Straight       Suddenly       Therefore      Tomorrow       Tonight        Usually        abroad         actually       ago
almost         also           finally        however        instead        later          maybe          neither        often          otherwise
out            outside        rather         slowly         soon           still          then           tomorrow       tonight        yesterday
```

### 介系詞 prep.

```
About          Except         Near           Within         about          above          across         against        among          around
as             below          despite        except         for            from           in             into           like           near
through        to             toward         until          without
```

目標單字本身不在池子裡沒關係 —— `answer` 永遠合法，只有**誘答**要在池子裡。

## 五、這一批要補的單字（第 9 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### solar　(adj.) 太陽的
- A ＿＿ lamp costs nothing to run.
- Many houses in Taiwan use ＿＿ power.
- The ＿＿ panel charges the pump all day.
- They heat the water with ＿＿ energy.
- This car runs on ＿＿ energy.
- We use ＿＿ power at home.
- ＿＿ energy is clean.

### soldier　(n.) 士兵
- Captain America (美國隊長) was a(n) ＿＿ .
- He trained as a ＿＿ for two years.
- My cousin is a(n) ＿＿ .
- One ＿＿ carried water for the others.
- The young ＿＿ wrote home every week.
- The ＿＿ marched down the street.
- The ＿＿ protect our country.

### solution　(n.) 解決方法
- After two hours the group finally agreed on one ＿＿ .
- Doraemon (哆啦A夢) always has a(n) ＿＿ for Nobita's problems.
- I have a good ＿＿ .
- Is there a(n) ＿＿ to this problem?
- Shouting is never a ＿＿ to a family problem.
- We found a simple solution ＿＿ the whole problem.
- We need to find a(n) ＿＿ to this problem.

### somewhere　(adv.) 某處
- I left my glasses ＿＿ in the house.
- I want to live ＿＿ near the sea.
- Let us eat ＿＿ quieter than this.
- Let's go ＿＿ quiet.
- She left her glasses ＿＿ in the kitchen.
- The keys must be ＿＿ in this room.
- The treasure One Piece (航海王) is ＿＿ in the ocean.

### soon　(adv.) 很快地
- Come as ＿＿ as you can tomorrow.
- Get well ＿＿ !
- He finished the task ＿＿ after lunch.
- See you ＿＿ !
- The bus will come ＿＿ .
- The new Spider-Man (蜘蛛人) movie is coming out ＿＿ .
- The rain will stop ＿＿ , so wait here.

### sore　(adj.) 痠痛的
- A hot towel helped his ＿＿ shoulder.
- After the marathon, my legs were ＿＿ .
- Carrying boxes all day left his back ＿＿ .
- He has a ＿＿ throat and a slight fever.
- I have ＿＿ eyes from looking at the screen.
- My arms are ＿＿ after swimming.
- My legs are ＿＿ after the long hike.

### sour　(adj.) 酸的
- Green mangoes taste quite ＿＿ without salt.
- Lemons taste ＿＿ .
- She likes the ＿＿ sweets best.
- The fox said the grapes were ＿＿ .
- The milk had gone ＿＿ in the heat.
- The orange is too ＿＿ .
- This milk smells ＿＿ .

### space　(n.) 空間；太空
- Astronauts work in ＿＿ .
- In Toy Story (玩具總動員), Buzz Lightyear (巴斯光年) is a(n) ＿＿ ranger.
- It's hard to find a parking ＿＿ in Taipei.
- There is a lot of ＿＿ in this room.
- There is no ＿＿ for all my clothes.
- There isn't enough ＿＿ in my bag.
- Who was the first American in ＿＿ ?

### special　(adj.) 特別的
- Each Pokémon (寶可夢) has a(n) ＿＿ power.
- Is there anything ＿＿ about this place?
- Mom made a(n) ＿＿ cake for my birthday. It's only for me.
- Nothing ＿＿ happened, but it was a good afternoon.
- The children's book is ＿＿ , and it's fun, too.
- Today is my birthday. It is a(n) ＿＿ day for me.
- Today's ＿＿ are written on the board.

### speech　(n.) 演講
- He gave a(n) ＿＿ in front of the whole school.
- Her ＿＿ was very good. Everyone clapped after she talked.
- His short ＿＿ moved the whole hall.
- I have to make a(n) ＿＿ in English.
- Martin Luther King Jr. (馬丁路德金恩) gave a famous ＿＿ called "I Have a Dream."
- She practiced the ＿＿ in front of a mirror.
- The ＿＿ lasted under three minutes.

### spicy　(adj.) 辣的
- Do you like ＿＿ noodles?
- He adds chili to make it ＿＿ .
- I can't eat ＿＿ food. It hurts my stomach.
- Mala hot pot (麻辣鍋) is very ＿＿ .
- The soup was too ＿＿ for the children.
- This curry is too ＿＿ for me.
- This ＿＿ sauce keeps for months.

### spoon　(n.) 湯匙
- He ate the pudding with a flat ＿＿ .
- I want to eat my soup. Can I have a(n) ＿＿ ?
- One ＿＿ was missing from the set.
- She stirred her tea with a(n) ＿＿ .
- She stirred the tea with a small ＿＿ .
- Use a(n) ＿＿ to eat your soup.
- We eat soup with a(n) ＿＿ .

### spring　(n.) 春天
- Beitou is famous for its hot ＿＿ .
- Cherry blossoms come out in ＿＿ .
- Farmers plant rice in early ＿＿ every year.
- Flowers come out in ＿＿ .
- The weather in ＿＿ changes from warm to cold overnight.
- Trees turn green in ＿＿ .
- ＿＿ is my favorite season.

### stair　(n.) 樓梯
- Be careful on the ＿＿ .
- Harry lived in a small room under the ＿＿ .
- He fell down the ＿＿ .
- He painted every wooden ＿＿ white.
- He ran up the ＿＿ to the second floor.
- She sat on the top ＿＿ to read.
- The bottom ＿＿ creaks under any weight.

### steak　(n.) 牛排
- He cut the ＿＿ into small pieces for his grandmother.
- He ordered a(n) ＿＿ and a salad.
- How would you like your ＿＿ ?
- I'd like my ＿＿ well done.
- Mr. Bean (豆豆先生) ordered a(n) ＿＿ but didn't like it.
- The ＿＿ at that small restaurant costs less than you think.
- This ＿＿ is too hard to cut.

### storm　(n.) 暴風雨
- One ＿＿ emptied the whole market.
- The ship was lost in the ＿＿ .
- The ＿＿ broke many trees.
- The ＿＿ pulled branches off the old tree.
- There was a big ＿＿ last night.
- They boarded the windows before the ＿＿ .
- Thor (雷神索爾) can make a(n) ＿＿ .

### story　(n.) 故事
- Do you believe his ＿＿ ?
- Grandpa told us a funny ＿＿ .
- He told the same ＿＿ every winter.
- She wrote a short ＿＿ about her grandmother.
- The book has ten short ＿＿ .
- The ＿＿ has three different endings.
- Toy Story (玩具總動員) is a(n) ＿＿ about toys that can talk.

### strange　(adj.) 奇怪的
- A ＿＿ noise came from under the floor.
- A(n) ＿＿ man is standing outside.
- He has a ＿＿ way of holding the pen.
- I heard a(n) ＿＿ sound last night.
- It felt ＿＿ to see the room empty.
- It's ＿＿ that he didn't call.
- Stranger Things (怪奇物語) is a show about ＿＿ events in a small town.

### stranger　(n.) 陌生人
- A kind ＿＿ carried her bag upstairs.
- A(n) ＿＿ asked me the way.
- Don't talk to ＿＿ .
- I'm a(n) ＿＿ here.
- One ＿＿ sat quietly at the back.
- She never opens the door to a ＿＿ .
- Snow White (白雪公主) ate an apple from a(n) ＿＿ .

### strawberry　(n.) 草莓
- A single ＿＿ cost more than a mango.
- Do you like ＿＿ milk?
- Each ＿＿ plant gives a few berries.
- Lotso (熊抱哥) in Toy Story 3 (玩具總動員3) smells like ＿＿ .
- She picked one red ＿＿ and ate it.
- We picked ＿＿ in Miaoli.
- ＿＿ are red and sweet.

### strong　(adj.) 強壯的
- A ＿＿ smell of coffee filled the whole shop.
- Don't put the books in the basket. It's not ＿＿ enough.
- Drink milk to grow ＿＿ .
- He is ＿＿ enough to carry the box.
- Hercules (大力士) is very ＿＿ .
- Jeff is a runner with ＿＿ legs.
- The wind is very ＿＿ today.

### stupid　(adj.) 愚笨的
- Don't ask ＿＿ questions.
- He called the mistake ＿＿ , not serious.
- I made a(n) ＿＿ mistake on the test.
- It was ＿＿ of me to forget.
- It was ＿＿ to leave the window open.
- Patrick Star (派大星) sometimes asks ＿＿ questions.
- There is no ＿＿ question in this class.

### success　(n.) 成功
- Hard work is the key to ＿＿ .
- He measures ＿＿ by how much he learns.
- The Avengers (復仇者聯盟) movies were a huge ＿＿ .
- The party was a big ＿＿ .
- The small shop's ＿＿ surprised everyone.
- We wish you ＿＿ .
- ＿＿ came after four failed attempts.

### successful　(adj.) 成功的
- A ＿＿ plan needs more than luck.
- She is a(n) ＿＿ writer.
- She runs a ＿＿ stall at the night market.
- The Avengers (復仇者聯盟) movies were very ＿＿ .
- The party was very ＿＿ .
- The plan was ＿＿ . Everything went well.
- Their second attempt was far more ＿＿ .

### such　(adj.) 如此的
- He is ＿＿ a nice boy.
- I have never seen ＿＿ heavy rain here.
- I've never seen ＿＿ a big fish.
- It was ＿＿ a hot day.
- It was ＿＿ a long day that she slept early.
- Totoro (龍貓) is ＿＿ a cute creature!
- ＿＿ a small change made a big difference.

### suddenly　(adv.) 突然地
- The car stopped ＿＿ .
- The music stopped, and ＿＿ everyone looked at the door.
- The quiet dog ＿＿ ran across the road.
- ＿＿ , it began to rain.
- ＿＿ , it started to rain.
- ＿＿ , the lights went out in the haunted house.
- ＿＿ , the lights went out.

### suitcase　(n.) 行李箱
- He packed one small ＿＿ for the week.
- Her ＿＿ would not close properly.
- I packed my ＿＿ last night.
- My ＿＿ is too heavy to carry.
- My ＿＿ is too heavy.
- Paddington (柏靈頓熊) arrived in London with a small ＿＿ .
- The ＿＿ wheel broke on the stone path.

### sunny　(adj.) 晴朗的
- A ＿＿ window is the best place for these small plants.
- It stayed ＿＿ all weekend, so we walked a lot.
- It will be ＿＿ tomorrow. Don't forget your sunglasses.
- It's ＿＿ today. Let's go to the beach.
- The cat sleeps on the ＿＿ side of the room.
- They chose a ＿＿ corner for the small table.
- We had a(n) ＿＿ weekend.

### supermarket　(n.) 超市
- I bought milk at the ＿＿ .
- Mom buys food at the ＿＿ .
- Px Mart (全聯) is a popular ＿＿ in Taiwan.
- She buys rice at the ＿＿ once a month.
- The ＿＿ is open 24 hours.
- The ＿＿ near the school moved away.
- The ＿＿ opens at seven on weekdays.

### surprised　(adj.) 驚訝的
- Everyone was ＿＿ when the mask came off.
- I was ＿＿ to see him at the party.
- Nobody looked ＿＿ when she won the contest again.
- She looked ＿＿ . She didn't know about the party.
- The whole village was surprised ＿＿ the loud bang.
- We were surprised ＿＿ the sudden news.
- We were ＿＿ by the news.

### survive　(v.) 存活
- Fish can't ＿＿ without water.
- He ＿＿ the accident yesterday.
- Only a few people ＿＿ the Titanic (鐵達尼號) disaster.
- Only two people ＿＿ the plane crash yesterday.
- Plants can't ＿＿ without sunlight.
- The plant ＿＿ without much water.
- These trees ＿＿ on very little water each year.

### sweater　(n.) 毛衣
- Grandma made me a warm ＿＿ .
- He wears the same ＿＿ all winter.
- Mister Rogers always wore a(n) ＿＿ .
- She knitted the ＿＿ from her grandmother's wool.
- The ＿＿ has a small hole at the elbow.
- This ＿＿ is too small.
- Wear a(n) ＿＿ . It's cold.

### sweet　(adj.) 甜的
- Honey is ＿＿ , and Winnie the Pooh (小熊維尼) loves it.
- I don't like ＿＿ drinks.
- Nancy is a ＿＿ little girl.
- The cake smells ＿＿ .
- The fruit tastes ＿＿ only when it is fully red.
- The tea is too ＿＿ . Please add more water.
- This cake is too ＿＿ for me.

### symbol　(n.) 象徵
- She drew a simple ＿＿ on the cover.
- That old tree became a ＿＿ of the town.
- The dove is a ＿＿ of peace.
- The dove is a(n) ＿＿ of peace.
- The heart is a(n) ＿＿ of love.
- The lightning scar is a(n) ＿＿ of Harry Potter.
- What does this ＿＿ mean?

### system　(n.) 系統
- One fault stopped the whole ＿＿ .
- Our body has a strong ＿＿ .
- The MRT ＿＿ in Taipei is easy to use.
- The bus ＿＿ in Taipei is good.
- The new filing ＿＿ saves everyone time.
- The school has a new computer ＿＿ .
- Their watering ＿＿ runs on a timer.

### talent　(n.) 天分
- He has a talent ＿＿ drawing.
- He has a(n) ＿＿ for drawing.
- She has a talent ＿＿ music.
- She has a(n) ＿＿ for music.
- She showed her singing ＿＿ on TV.
- Taylor Swift (泰勒絲) has a(n) ＿＿ for writing songs.
- The school started a class for students with musical ＿＿ .

### taxi　(n.) 計程車
- A ＿＿ costs twice as much after midnight.
- Let's take a(n) ＿＿ to the airport.
- New York is famous for its yellow ＿＿ .
- The ＿＿ driver was friendly.
- The ＿＿ waited outside with the engine off.
- They shared a ＿＿ back to the hotel.
- We were late, so we took a(n) ＿＿ .

### tea　(n.) 茶
- Bubble ＿＿ is from Taiwan.
- Bubble ＿＿ was invented in Taiwan.
- My grandpa drinks green ＿＿ every morning.
- One cup of ＿＿ warmed the whole room.
- She pours the ＿＿ through a small strainer.
- The ＿＿ went cold while he was talking.
- Would you like a cup of ＿＿ ?

### team　(n.) 隊
- A quiet ＿＿ beat a louder one.
- Do you want to join our ＿＿ ?
- Our ＿＿ won the game.
- She joined the ＿＿ in her first year.
- Taiwan's baseball ＿＿ beat Japan in the final.
- The whole ＿＿ practiced in the rain.
- There are eleven players on a soccer ＿＿ .

### technology　(n.) 科技
- He is interested in new ＿＿ .
- Iron Man (鋼鐵人) uses high ＿＿ .
- New ＿＿ made the work much faster.
- She teaches older people to use ＿＿ .
- The village got this ＿＿ only recently.
- ＿＿ is changing fast.
- ＿＿ makes our lives easier.

### temperature　(n.) 溫度
- A small change in ＿＿ spoils the milk.
- She checked the oven ＿＿ twice.
- The ＿＿ dropped sharply after sunset.
- The ＿＿ dropped to 10°C.
- The ＿＿ in Taipei can reach 38°C in summer.
- The ＿＿ is 35°C today.
- What's the ＿＿ today?

### temple　(n.) 廟
- Many people pray at the ＿＿ .
- Many people visit Longshan ＿＿ (龍山寺) at New Year.
- The old ＿＿ stands at the top of the hill.
- The ＿＿ roof was repaired last year.
- There is an old ＿＿ in my town.
- They light candles at the ＿＿ each spring.
- We visited the ＿＿ on New Year's Day.

### tennis　(n.) 網球
- He practices ＿＿ every morning before the sun gets hot.
- Let's play ＿＿ this weekend.
- Lisa wants to become a ＿＿ player.
- Serena Williams (小威廉絲) is a(n) ＿＿ legend.
- She is a great ＿＿ player.
- There’s a ＿＿ ball under the sofa.
- They are playing ＿＿ on the court.

### term　(n.) 學期；用語
- The first ＿＿ at Hogwarts starts on September 1.
- The new ＿＿ starts in September.
- The second ＿＿ begins in February.
- The ＿＿ were not fair to us.
- They agreed to the ＿＿ of the deal.
- We have three ＿＿ in a school year.
- What does this ＿＿ mean?

### terrible　(adj.) 可怕的；糟糕的
- A ＿＿ smell came from the old fridge.
- His handwriting is ＿＿ but his ideas are good.
- I had a(n) ＿＿ headache.
- She had a ＿＿ time finding the address.
- The food in the haunted house tasted ＿＿ .
- The food tasted ＿＿ .
- The traffic was ＿＿ this morning.

### terrified　(adj.) 嚇壞的
- He is ＿＿ of flying.
- He was ＿＿ but still climbed down.
- I was ＿＿ when the earthquake started.
- Ron (榮恩) is ＿＿ of spiders.
- She looked ＿＿ before her first speech.
- The little girl was ＿＿ of the dog.
- The small dog was ＿＿ of the thunder.

### textbook　(n.) 課本
- Hermione (妙麗) read all her ＿＿ before school started.
- His ＿＿ lost its cover months ago.
- I forgot my English ＿＿ .
- Open your ＿＿ to page 20.
- Our ＿＿ has twelve lessons.
- She underlined one line in the ＿＿ .
- The new ＿＿ has far more pictures.

### than　(conj.) 比；(prep.) 比
- Doing the work yourself is safer ＿＿ copying an answer.
- He would rather read ＿＿ watch television.
- My brother is two years older ＿＿ me.
- She finished the test faster ＿＿ anyone else.
- There were more visitors ＿＿ we expected.
- This bag is much lighter ＿＿ the old one.
- Walking is cheaper ＿＿ taking the bus every day.

### thankful　(adj.) 感謝的
- I am really thankful ＿＿ all your help.
- I'm thankful ＿＿ my family.
- I'm ＿＿ for my family.
- I'm ＿＿ to have good friends.
- Simba (辛巴) was ＿＿ for his friends.
- We are thankful ＿＿ the food.
- We are ＿＿ for the food.

### theater　(n.) 劇院；電影院
- Her class performed at the town ＿＿ .
- The movie ＿＿ is next to the mall.
- The old ＿＿ shows one film a night.
- The ＿＿ was full.
- They met outside the ＿＿ at seven.
- We watched the new Pixar (皮克斯) movie at the ＿＿ .
- We went to the ＿＿ to see a play.

### thirsty　(adj.) 口渴的
- After the race, Lightning McQueen (閃電麥坤) was ＿＿ for gas.
- Are you ＿＿ ? Here's some water.
- He drank two glasses, still ＿＿ .
- I'm ＿＿ . Can I have some water?
- I'm ＿＿ after running.
- Salty food makes you ＿＿ quickly.
- The long walk left everyone ＿＿ .

### thousand　(n.) 千
- He counted several ＿＿ seeds by hand.
- One ＿＿ people can watch a movie at the same time in this big theater.
- One ＿＿ steps takes about ten minutes.
- The phone costs twenty ＿＿ dollars.
- The town has about four ＿＿ people.
- This phone costs ten ＿＿ dollars.
- ＿＿ of people visit the temple every day.

### throat　(n.) 喉嚨
- Ariel (小美人魚) lost her voice, so her ＿＿ made no sound.
- He cleared his ＿＿ and began to speak.
- Her ＿＿ hurt from shouting at the game.
- I have a sore ＿＿ and can't sing.
- My ＿＿ is dry. I need water.
- Something caught in the puppy's ＿＿ .
- Warm honey water soothed his ＿＿ .

### through　(prep.) 穿過；透過
- Harry ran ＿＿ the wall at Platform 9¾ (九又四分之三月台).
- He sat ＿＿ the whole long meeting.
- Look ＿＿ the window.
- She read the book ＿＿ in one night.
- The train went ＿＿ a long tunnel.
- We walked ＿＿ the forest.
- We walked ＿＿ the park after dinner.

### ticket　(n.) 票
- He lost his ＿＿ somewhere on the platform.
- How much is a(n) ＿＿ to Taichung?
- I bought a(n) ＿＿ to see the new Marvel (漫威) movie.
- I bought two movie ＿＿ .
- One ＿＿ covers both the bus and the boat.
- She bought the last ＿＿ for that show.
- Show your ＿＿ at the gate.

### tiger　(n.) 老虎
- A young ＿＿ learns to hunt from its mother.
- A(n) ＿＿ has black and orange stripes.
- He drew a ＿＿ with orange stripes.
- The ＿＿ is sleeping in the zoo.
- The ＿＿ paced slowly behind thick glass.
- Tigger (跳跳虎) is a happy ＿＿ .
- ＿＿ are dangerous animals.

### toe　(n.) 腳趾
- I felt something climbing through my ＿＿ .
- I hurt my ＿＿ on the table.
- My ＿＿ are cold. I need socks.
- Stand on your ＿＿ .
- The Hulk's (綠巨人浩克) ＿＿ are huge.
- The boy was wet from head to ＿＿ because of the heavy rain.
- Victor was bitten on the ＿＿ by a snake this afternoon.

### together　(adv.) 一起
- Let's have dinner ＿＿ .
- Let's study ＿＿ after school.
- The two families eat ＿＿ every Sunday.
- They carried the heavy box ＿＿ .
- We sang the song ＿＿ . All of us sang at the same time.
- Woody (胡迪) and Buzz (巴斯) work ＿＿ to get home.
- Working ＿＿ finished the job by noon.

### tomorrow　(adv.) 明天
- " ＿＿ is another day," said Scarlett O'Hara (郝思嘉).
- He promised to return the book ＿＿ .
- See you ＿＿ !
- The results come out ＿＿ afternoon.
- We will have a test ＿＿ .
- What will you do ＿＿ ?
- ＿＿ will be colder than today.

### tonight　(adv.) 今晚
- It will rain ＿＿ .
- It's 6 p.m. now. What are you doing ＿＿ ?
- Let's eat out ＿＿ .
- She has to finish the report ＿＿ .
- The new Pokémon (寶可夢) episode is on ＿＿ .
- They are showing the old film ＿＿ .
- ＿＿ the moon will be full.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
