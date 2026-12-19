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

## 五、這一批要補的單字（第 4 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### environment　(n.) 環境
- A quiet ＿＿ helps most people study better.
- Greta Thunberg (桑伯格) fights to protect the ＿＿ .
- Plastic bags are bad for the ＿＿ .
- Plastic bags harm the ＿＿ for many years.
- They changed the whole ＿＿ of the classroom.
- We need a clean ＿＿ .
- We should protect the ＿＿ .

### eraser　(n.) 橡皮擦
- He lent me his ＿＿ during the test.
- Her ＿＿ left grey marks on the clean page.
- I made a mistake. Can I borrow your ＿＿ ?
- I need a new ＿＿ .
- My ＿＿ is on the floor.
- The small ＿＿ rolled under the heavy desk.
- Use a(n) ＿＿ to fix your mistakes.

### especially　(adv.) 尤其
- He hates waiting, ＿＿ in a long queue.
- I like fruit, ＿＿ mangoes.
- I love Pokémon (寶可夢), ＿＿ Pikachu.
- I love animals, ＿＿ dogs.
- It's hot here, ＿＿ in July.
- She likes fruit, ＿＿ ripe summer peaches.
- The road is slippery, ＿＿ after rain.

### event　(n.) 事件；活動
- That ＿＿ changed the way the town voted.
- The Olympics is the biggest sports ＿＿ in the world.
- The concert is the biggest ＿＿ of the year.
- The school holds one big ＿＿ each spring.
- The school sports day is a big ＿＿ .
- Tickets for the ＿＿ sold out in an hour.
- What ＿＿ are in the Olympics?

### ever　(adv.) 曾經
- Have you ＿＿ been to Japan?
- Have you ＿＿ been to Universal Studios (環球影城) in Japan?
- Have you ＿＿ seen a whale?
- Have you ＿＿ tasted a fresh mango?
- It's the best movie I've ＿＿ seen.
- Nothing ＿＿ grows in that shady corner.
- This is the coldest night we have ＿＿ had.

### every　(adj.) 每一
- He checked ＿＿ answer before handing it in.
- I brush my teeth ＿＿ morning.
- Luffy (魯夫) eats meat at ＿＿ meal.
- She waters the plants ＿＿ second day.
- The bus comes ＿＿ ten minutes.
- ＿＿ child in the group brought a towel.
- ＿＿ student has a textbook.

### exam　(n.) 考試
- Harry took his O.W.L. ＿＿ (普等巫測) in his fifth year.
- He passed the ＿＿ without any extra classes.
- I passed the ＿＿ !
- I studied hard for the final ＿＿ .
- She slept badly the night before the ＿＿ .
- The final ＿＿ covers the last four units.
- When is the final ＿＿ ?

### example　(n.) 例子
- Can you give me a(n) ＿＿ ?
- For ＿＿ , Pikachu (皮卡丘) is an Electric-type Pokémon.
- For ＿＿ , apples are red.
- Give me a(n) ＿＿ of a fruit.
- Her kindness is a good ＿＿ for the younger students.
- The teacher used a train as a(n) ＿＿ to explain speed.
- This is a good example ＿＿ careful writing.

### excellent　(adj.) 優秀的
- He got an ＿＿ mark on the hard report.
- Her English is ＿＿ .
- Her spoken English is ＿＿ for her age.
- Hermione (妙麗) is a(n) ＿＿ student.
- The soup was ＿＿ , but the bread was dry.
- This is a(n) ＿＿ restaurant.
- You did a(n) ＿＿ job!

### except　(prep.) 除了…之外
- Everyone in the movie got the joke ＿＿ Mr. Bean (豆豆先生).
- Everyone went to the party ＿＿ me.
- He eats any fruit ＿＿ green bananas.
- I like all fruit ＿＿ bananas.
- The shop is open every day ＿＿ Monday.
- The shop opens daily ＿＿ on public holidays.
- The whole team practiced ＿＿ the injured goalkeeper.

### exciting　(adj.) 令人興奮的
- Nothing ＿＿ happens in that sleepy village.
- The Premier12 (世界12強棒球賽) final was very ＿＿ .
- The ending of the movie was ＿＿ .
- The game was so ＿＿ !
- The last ten minutes were the most ＿＿ .
- The second half of the match was more ＿＿ .
- What a(n) ＿＿ trip!

### exist　(v.) 存在
- Dinosaurs ＿＿ long ago.
- Dinosaurs ＿＿ millions of years ago.
- Do aliens really ＿＿ ?
- Do dragons ＿＿ ?
- Do ghosts ＿＿ ?
- Do you think aliens ＿＿ ?
- Few of these old shops still ＿＿ in the city center.

### expensive　(adj.) 昂貴的
- Fresh fish gets ＿＿ after a typhoon.
- She chose the less ＿＿ of the two bags.
- Taipei is a(n) ＿＿ city. Houses there cost a lot of money.
- That leather belt is far too ＿＿ .
- The bag is too ＿＿ . I can't buy it.
- The new Nintendo Switch 2 is a little ＿＿ .
- This watch is very ＿＿ .

### experience　(n.) 經驗；經歷
- Do you have any ＿＿ with kids?
- He has no ＿＿ with that kind of engine.
- Living abroad was a great ＿＿ .
- Living abroad was a strange new ＿＿ .
- Tell us about your ＿＿ in Japan.
- Two years of ＿＿ got her the job.
- Watching a movie in 3D is a fun ＿＿ .

### experiment　(n.) 實驗
- Don't try this ＿＿ at home.
- Dr. Banner's (班納博士) ＿＿ turned him into the Hulk.
- She wrote down every step of the ＿＿ .
- The first ＿＿ failed, so they tried again.
- The ＿＿ was successful.
- Their ＿＿ needed three days of warm weather.
- We did a(n) ＿＿ in science class.

### fact　(n.) 事實
- Check every ＿＿ before you print it.
- He mixed one ＿＿ with three guesses.
- In ＿＿ , I have never been to Tokyo.
- In ＿＿ , he is my cousin.
- It's a(n) ＿＿ that Taipei 101 was once the tallest building in the world.
- It's a(n) ＿＿ that the earth is round.
- The ＿＿ that she walked there surprised us.

### factory　(n.) 工廠
- Charlie visited Willy Wonka's chocolate ＿＿ (巧克力冒險工廠).
- Her father worked at the shoe ＿＿ for years.
- My uncle works in a car ＿＿ .
- Smoke from the ＿＿ darkened the whole sky.
- The old ＿＿ now holds a weekend market.
- The ＿＿ makes shoes.
- There are many workers in the ＿＿ .

### failure　(n.) 失敗
- Don't be afraid of ＿＿ .
- Every ＿＿ teaches us something.
- One ＿＿ did not stop him from trying.
- She learned more from ＿＿ than from winning.
- The plan was a(n) ＿＿ .
- The ＿＿ of the old pump flooded the yard.
- ＿＿ is the mother of success.

### familiar　(adj.) 熟悉的
- His face looks familiar ＿＿ me.
- His face looks ＿＿ to me.
- I'm not familiar ＿＿ this area.
- I'm not ＿＿ with this area.
- She is familiar ＿＿ this part of town.
- The music in Super Mario (超級瑪利歐) sounds ＿＿ to everyone.
- This song sounds ＿＿ .

### farmer　(n.) 農夫
- Being a(n) ＿＿ is hard work, but he loves the land.
- Mr. McGregor (麥奎格先生) is a(n) ＿＿ in Peter Rabbit (彼得兔).
- My grandpa was a(n) ＿＿ .
- The ＿＿ gets up very early.
- The ＿＿ grows rice and vegetables.
- The ＿＿ grows rice.
- The ＿＿ sold all his vegetables before noon.

### favorite　(adj.) 最喜愛的
- Blue is my ＿＿ color.
- He wore his ＿＿ shirt to the interview.
- Pizza is my ＿＿ food.
- Soup is her ＿＿ thing on a cold day.
- This quiet corner is my ＿＿ spot here.
- What's your ＿＿ Pokémon (寶可夢)?
- What's your ＿＿ sport?

### festival　(n.) 節日
- Many people go to the music ＿＿ .
- People watch lanterns float in the sky at the Pingxi Lantern ＿＿ (平溪天燈節).
- Rain did not spoil the small village ＿＿ .
- The Lantern ＿＿ is in February.
- The lantern ＿＿ fills the street with light.
- They travel home for the autumn ＿＿ .
- We eat mooncakes at the Moon ＿＿ .

### fever　(n.) 發燒
- A high ＿＿ kept the child awake all night.
- Drink a lot of water when you have a(n) ＿＿ .
- He has a high ＿＿ , so he stays in bed.
- He stayed home with a mild ＿＿ .
- Her ＿＿ dropped after two glasses of water.
- Nobita (大雄) had a(n) ＿＿ and stayed home.
- The baby has a(n) ＿＿ .

### finally　(adv.) 最後；終於
- After a long wait, the bus ＿＿ came.
- After three tries, she ＿＿ passed the test.
- After two hours, we ＿＿ got home.
- The rain stopped, and the sun ＿＿ came out.
- Woody (胡迪) ＿＿ got back to Andy's room.
- ＿＿ , I finished my homework after three hours.
- ＿＿ , we won.

### firefighter　(n.) 消防員
- Every ＿＿ on the team trains before dawn.
- Fireman Sam (消防員山姆) is a brave ＿＿ .
- My uncle is a(n) ＿＿ .
- One ＿＿ stayed behind to check the wires.
- The ＿＿ carried the cat down the ladder.
- The ＿＿ put out the fire quickly.
- The ＿＿ saved the old woman.

### fireworks　(n.) 煙火
- Loud ＿＿ frightened every dog on the street.
- The ＿＿ at Taipei 101 last for about five minutes.
- The ＿＿ lit the whole harbor for ten minutes.
- The ＿＿ lit up the sky.
- They watched the ＿＿ from the flat roof.
- We watched the ＿＿ at Taipei 101.
- We watched ＿＿ on New Year's Eve.

### flu　(n.) 流感
- Get a(n) ＿＿ shot every year.
- Half the class caught the ＿＿ that week.
- I stayed home because I had the ＿＿ .
- Many students caught the ＿＿ this winter.
- Many students got the ＿＿ this winter.
- She stayed in bed for three days with ＿＿ .
- The ＿＿ spreads fast in a crowded room.

### foreign　(adj.) 外國的
- A ＿＿ coin turned up in the change.
- English is a(n) ＿＿ language for us.
- Have you been to any ＿＿ countries?
- He speaks three ＿＿ languages well.
- She can speak three ＿＿ languages.
- Spirited Away (神隱少女) won an award for best ＿＿ animated film.
- The shop sells ＿＿ magazines and maps.

### foreigner　(n.) 外國人
- A friendly ＿＿ helped us read the sign.
- He is a(n) ＿＿ from France.
- He was the only ＿＿ in the small village.
- Many ＿＿ love Taiwanese night markets.
- Many ＿＿ visit Taiwan every year.
- The ＿＿ asked me for directions.
- The ＿＿ ordered in careful slow Chinese.

### forest　(n.) 森林
- A narrow path cuts through the dark ＿＿ .
- Birds wake the whole ＿＿ before sunrise.
- Don't get lost in the ＿＿ .
- Many wild animals live in the ＿＿ .
- The ＿＿ is full of tall trees.
- They planted trees where the ＿＿ had burned.
- Totoro (龍貓) lives in a big tree in the ＿＿ .

### formal　(adj.) 正式的
- Everyone wore ＿＿ clothes to the Yule Ball (聖誕舞會).
- He wore a ＿＿ jacket to the interview.
- The dinner was ＿＿ , so nobody laughed loudly.
- This is a(n) ＿＿ party.
- This letter needs more ＿＿ language.
- Use ＿＿ English in the letter.
- You should wear ＿＿ clothes to the wedding.

### freedom　(n.) 自由
- Birds in the sky enjoy ＿＿ .
- Dobby (多比) got his ＿＿ from a sock.
- Kids want more ＿＿ .
- Living alone gave her a new ＿＿ .
- People fought for ＿＿ .
- The bird had no ＿＿ inside that cage.
- They value ＿＿ more than comfort.

### friendly　(adj.) 友善的
- A ＿＿ smile can make a new student feel safe.
- Everyone was ＿＿ to the new student.
- Our new neighbor is friendly ＿＿ everyone here.
- Pikachu (皮卡丘) is ＿＿ to everyone.
- The clerk at that store is always ＿＿ to children.
- The dog is ＿＿ . Don't worry.
- The people here are very ＿＿ . They always smile and help us.

### front　(n.) 前面
- A long line formed in ＿＿ of the ticket window.
- Sit in the ＿＿ row.
- There is a big Christmas tree in ＿＿ of Taipei 101 in December.
- There is a big tree in front ＿＿ my house.
- There is a big tree in ＿＿ of my house.
- There is a car in front ＿＿ our house.
- There is a car in ＿＿ of our house.

### fun　(n.) 樂趣；(adj.) 有趣的
- Learning a song can be ＿＿ and useful.
- Playing Mario Kart (瑪利歐賽車) with friends is so much ＿＿ .
- Playing in the snow is a lot of ＿＿ .
- She has ＿＿ teaching the younger children.
- The game was really ＿＿ .
- The whole trip was more ＿＿ than we expected.
- We had a lot of ＿＿ at the beach.

### furniture　(n.) 家具
- Heavy ＿＿ scratched the wooden floor.
- In Beauty and the Beast (美女與野獸), the ＿＿ can talk.
- The room needs less ＿＿ , not more.
- The ＿＿ in this room is old.
- They bought all the ＿＿ second-hand.
- We bought new ＿＿ for the living room.
- We need some new ＿＿ .

### future　(n.) 未來
- I want to be a teacher in the ＿＿ .
- In Back to the Future (回到未來), Marty travels to the past and the ＿＿ .
- In the ＿＿ this road will have two lanes.
- Nobody can see the ＿＿ clearly.
- Nobody knows what will happen in the ＿＿ , so let's enjoy today.
- She saves money for her children's ＿＿ .
- What do you want to be in the ＿＿ ?

### garbage　(n.) 垃圾
- Don't throw ＿＿ on the ground.
- Oscar the Grouch (奧斯卡) lives in a(n) ＿＿ can.
- Please take out the ＿＿ .
- Please take the ＿＿ out before you leave.
- The ＿＿ truck comes at eight.
- The ＿＿ truck comes before six every morning.
- Volunteers cleared the ＿＿ from the river bank.

### garden　(n.) 花園
- Mom is working in the ＿＿ .
- Our ＿＿ is full of roses.
- Peter Rabbit (彼得兔) sneaks into Mr. McGregor's ＿＿ .
- She reads in the ＿＿ on sunny afternoons.
- The ＿＿ wall keeps the strong wind out.
- Their small ＿＿ grows beans and tomatoes.
- There are many flowers in the ＿＿ .

### gas station　(n.) 加油站
- He bought a cold drink at the ＿＿ .
- He works at a(n) ＿＿ .
- Is there a(n) ＿＿ near here?
- Lightning McQueen (閃電麥坤) stopped at a(n) ＿＿ .
- The only ＿＿ in town closes at ten.
- They stopped at the ＿＿ before the long drive.
- We need gas. Let's stop at the ＿＿ .

### generation　(n.) 世代
- Each ＿＿ tells the story a little differently.
- Her ＿＿ grew up without smartphones.
- Pokémon (寶可夢) is loved by every ＿＿ .
- The older ＿＿ doesn't use the Internet much.
- The young ＿＿ uses phones a lot.
- This recipe has passed down three ＿＿ .
- Three ＿＿ live in this house.

### generous　(adj.) 慷慨的
- A ＿＿ neighbor lent us her whole toolbox.
- He is ＿＿ . He often helps poor people.
- He was ＿＿ with his time, not his money.
- Santa Claus (聖誕老人) is ＿＿ to all children.
- She is ＿＿ with her time.
- Thank you for your ＿＿ gift.
- The portion was ＿＿ for such a low price.

### gentle　(adj.) 溫和的
- A ＿＿ wind moved the thin curtain.
- Baymax (杯麵) is big but ＿＿ .
- Be ＿＿ with the baby.
- Be ＿＿ with the puppy's sore paw.
- He has a(n) ＿＿ voice.
- Her ＿＿ voice calmed the frightened child.
- The nurse was ＿＿ with the old man.

### gift　(n.) 禮物
- I got a(n) ＿＿ from my teacher.
- Peggy sent a birthday ＿＿ to her boyfriend in Australia.
- Santa Claus (聖誕老人) brings ＿＿ to kids at Christmas.
- She wrapped the ＿＿ in red paper.
- The best ＿＿ he received was a letter from his teacher.
- This watch was a(n) ＿＿ from my uncle.
- Vincent has a ＿＿ for singing. He's good at writing songs, too.

### glad　(adj.) 高興的
- I'm glad ＿＿ see you again.
- I'm ＿＿ Taiwan won the gold medal!
- I'm ＿＿ to see you again.
- I'm ＿＿ you like it.
- She was glad ＿＿ hear the news.
- She was ＿＿ to hear the news.
- We were all ＿＿ that the storm passed without damage.

### global　(adj.) 全球的
- One ＿＿ event changed how they travel.
- The Internet is a(n) ＿＿ network.
- The problem is ＿＿ , not only local.
- ＿＿ trade brought new fruit to the market.
- ＿＿ warming is a serious problem.
- ＿＿ warming is melting the ice at the North Pole.
- ＿＿ warming makes the earth hotter.

### glove　(n.) 手套
- He lost one ＿＿ on the cold walk home.
- I lost one of my ＿＿ .
- She wears a thin ＿＿ when she paints.
- Thanos (薩諾斯) wears a golden ＿＿ .
- The catcher's ＿＿ was worn through.
- Wear ＿＿ to keep your hands warm.
- Wear ＿＿ when you clean the toilet.

### government　(n.) 政府
- She works for the local ＿＿ office.
- The ＿＿ built a new park.
- The ＿＿ gave schools money to buy tablets.
- The ＿＿ lowered the price of rice.
- The ＿＿ made a new law.
- The ＿＿ repaired the bridge after the flood.
- The ＿＿ should help poor people.

### grade　(n.) 年級；成績
- Conan (柯南) looks like a first- ＿＿ student.
- Emma loves math. She always gets good ＿＿ in math.
- He got a good ＿＿ in English.
- His ＿＿ in science rose after he joined the study group.
- I am in the sixth ＿＿ , and my little sister is in the first grade.
- My sister is in the seventh ＿＿ .
- What ＿＿ are you in?

### grandparent　(n.) 祖父母
- Each ＿＿ gets a seat in the front row.
- His ＿＿ taught him to fold paper cranes.
- I visit my ＿＿ every weekend.
- In Coco (可可夜總會), Miguel meets his great-great- ＿＿ .
- Kids often visit their ＿＿ on Sundays.
- My ＿＿ live in the country.
- She writes to one ＿＿ every single month.

### grateful　(adj.) 感激的
- Harry was ＿＿ to Dobby (多比).
- He was ＿＿ for the ride on that rainy night.
- I'm ＿＿ for your help.
- I'm ＿＿ for your kindness.
- She wrote a short ＿＿ note to the nurse.
- They felt ＿＿ that nobody was hurt.
- We are ＿＿ to the firefighters.

### guest　(n.) 客人
- Every ＿＿ signed the book by the door.
- Gandalf (甘道夫) was a(n) ＿＿ at Bilbo's party.
- One ＿＿ arrived an hour before the others.
- She gave the ＿＿ room a quick clean.
- The hotel has 300 ＿＿ .
- We have ＿＿ coming for dinner tonight.
- You are my ＿＿ tonight.

### guitar　(n.) 吉他
- He is learning to play the ＿＿ .
- He tunes the old ＿＿ before every practice.
- Miguel plays the ＿＿ in Coco (可可夜總會).
- My brother plays the ＿＿ in a band.
- One string on her ＿＿ snapped last night.
- She learned the ＿＿ from a free video.
- This ＿＿ is very old, but it still makes beautiful music.

### gym　(n.) 體育館
- He runs in the ＿＿ when it rains.
- I go to the ＿＿ three times a week.
- Pokémon trainers fight in a Pokémon ＿＿ (道館).
- The ＿＿ smells of floor polish on Mondays.
- They moved the whole concert into the ＿＿ .
- We play basketball in the school ＿＿ .
- We play basketball in the ＿＿ on rainy days.

### habit　(n.) 習慣
- Biting your nails is a bad ＿＿ .
- Checking your phone in bed is a bad ＿＿ .
- Getting up at six became a ＿＿ after a few weeks.
- He has a habit ＿＿ reading before bedtime.
- It's hard to change old ＿＿ .
- Reading every day is a good ＿＿ .
- Saving a little money every week is a good ＿＿ .

### handsome　(adj.) 英俊的
- He looked ＿＿ in his grandfather's grey coat.
- He looks ＿＿ in that suit.
- Her brother is tall and ＿＿ .
- Prince Charming (白馬王子) is very ＿＿ .
- She called the old horse a ＿＿ animal.
- The actor played a ＿＿ but selfish prince.
- What a(n) ＿＿ man!

### hard　(adj.) 困難的；硬的；(adv.) 努力地
- He studies very ＿＿ .
- I tried very ＿＿ to remember her phone number.
- It's ＿＿ to catch a Golden Snitch (金探子) in Quidditch.
- Math is ＿＿ for me.
- The bread is too ＿＿ to eat.
- The cookies are too ＿＿ . They may hurt Grandpa's teeth.
- This test is ＿＿ than the one last month.

### hard-working　(adj.) 勤奮的
- A ＿＿ team beat a more talented one.
- Her parents are very ＿＿ . They work from morning to night.
- Mulan (花木蘭) was a(n) ＿＿ soldier.
- She is a(n) ＿＿ student. She studies every night.
- She is the most ＿＿ student in the class.
- The coach praised his ＿＿ young players.
- The ＿＿ farmer gets up at five.

### headache　(n.) 頭痛
- A bad ＿＿ kept her out of practice.
- Her ＿＿ went away after a short nap.
- I have a(n) ＿＿ , so I want to rest.
- Loud music gives me a(n) ＿＿ .
- Loud noise gives him a ＿＿ every time.
- She went home with a bad ＿＿ .
- The noisy Minions (小小兵) give Gru (格魯) a(n) ＿＿ .

### headline　(n.) 標題
- "Taiwan Wins!" was the ＿＿ of every newspaper.
- He read only the ＿＿ and guessed the rest.
- One wrong word in the ＿＿ changed everything.
- Read the ＿＿ first.
- The news ＿＿ caught my eye.
- The ＿＿ of today's newspaper is about the typhoon.
- The ＿＿ took up half the front page.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
