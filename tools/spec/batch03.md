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

## 五、這一批要補的單字（第 3 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### convenient　(adj.) 方便的
- A station near the school is ＿＿ for students who live far away.
- Convenience stores in Taiwan are very ＿＿ .
- Is Monday ＿＿ for you?
- Is Saturday morning convenient ＿＿ your family?
- It's ＿＿ to live near the MRT station.
- It's ＿＿ to take the MRT.
- Online shopping is very ＿＿ .

### conversation　(n.) 對話
- Don't join their ＿＿ .
- Harry had a long ＿＿ with Dumbledore (鄧不利多).
- I had a long ＿＿ with my teacher.
- One short ＿＿ changed his whole plan.
- She joined the ＿＿ without being asked.
- Their quiet ＿＿ lasted until the shop closed.
- We had a nice ＿＿ .

### cookie　(n.) 餅乾
- Can I have one more ＿＿ ?
- Cookie Monster (餅乾怪獸) loves ＿＿ .
- Grandma baked chocolate ＿＿ for us.
- He ate the last ＿＿ without asking anyone.
- She baked one tray of oatmeal ＿＿ dough.
- The ＿＿ broke in half inside the bag.
- These ＿＿ are too sweet.

### cool　(adj.) 涼爽的
- It's ＿＿ in the evening.
- It's ＿＿ in the mountains in summer.
- Keep the milk in a(n) ＿＿ place.
- Look! This is my new cellphone. Isn't it ＿＿ ?
- The weather is ＿＿ in Alishan (阿里山).
- The weather is ＿＿ today.
- This special fan can ＿＿ your room in a few seconds.

### corner　(n.) 角落；轉角
- A grey cat sleeps in the warm ＿＿ .
- He pushed the heavy box into the ＿＿ .
- Put the plant in the ＿＿ of the room.
- The bookstore is on the ＿＿ .
- There's a 7-Eleven on every ＿＿ in Taipei.
- Turn left at the next ＿＿ and keep going.
- Turn right at the next ＿＿ .

### cost　(v.) 花費(錢)；(n.) 費用
- Cutting down too many trees comes at a heavy environmental ＿＿ .
- He won the tough game at the ＿＿ of his ankle.
- How much does a round-trip train ticket ＿＿ for a student?
- How much does this bag ＿＿ ?
- It ＿＿ me 500 dollars to fix the bike.
- These running shoes ＿＿ almost two thousand dollars at that store.
- What's the ＿＿ of the trip?

### coupon　(n.) 折價券
- I have a(n) ＿＿ for free coffee.
- I used a(n) ＿＿ to get a free burger at McDonald's.
- She cut the ＿＿ out of the newspaper.
- The ＿＿ expired two days before she used it.
- This ＿＿ is only good this week.
- This ＿＿ takes ten dollars off any drink.
- Use this ＿＿ to get a free drink.

### courage　(n.) 勇氣
- He showed great ＿＿ .
- It takes courage ＿＿ say sorry.
- It takes ＿＿ to say sorry.
- It took courage ＿＿ tell the truth.
- It took ＿＿ to tell the truth.
- Standing up alone in a crowd takes real ＿＿ .
- The Cowardly Lion wanted ＿＿ in The Wizard of Oz (綠野仙蹤).

### course　(n.) 課程
- "Can I use your pen?" "Of ＿＿ ."
- He is taking an English ＿＿ .
- I have a writing ＿＿ this afternoon.
- My sister is taking a cooking ＿＿ after school.
- Of ＿＿ I'll help you.
- Of ＿＿ Pikachu (皮卡丘) will win!
- This ＿＿ is too hard for students who have never studied it.

### cousin　(n.) 堂(表)兄弟姊妹
- Amy is my ＿＿ .
- Dudley (達力) is Harry's ＿＿ .
- He and his ＿＿ were born on the same day.
- Her ＿＿ from the south stayed a week.
- My youngest ＿＿ just started high school.
- My ＿＿ are coming to visit.
- My ＿＿ is my uncle's son.

### creative　(adj.) 有創意的
- Artists are ＿＿ people.
- Be ＿＿ with your project.
- He found a ＿＿ use for the broken chair.
- Her ＿＿ answer surprised the whole panel.
- LEGO (樂高) lets kids be ＿＿ .
- She is very ＿＿ . She makes her own clothes.
- The class needs one ＿＿ idea for the poster.

### crowded　(adj.) 擁擠的
- I don't like ＿＿ places.
- Jiufen (九份) is very ＿＿ on weekends.
- She avoids the ＿＿ lift and takes the stairs.
- The MRT is very ＿＿ in the morning.
- The market gets ＿＿ right before the holiday.
- The night market is always ＿＿ .
- The train was too ＿＿ to find a seat.

### culture　(n.) 文化
- Anime is a big part of Japanese ＿＿ .
- Food is a big part of our ＿＿ .
- Food tells you a lot about a ＿＿ .
- He studies the ＿＿ of that island people.
- I want to learn about Japanese ＿＿ .
- Living abroad taught her a second ＿＿ .
- Taiwan has a rich ＿＿ .

### curious　(adj.) 好奇的
- A ＿＿ mind asks why, not only what.
- Cats are curious ＿＿ everything.
- Cats are ＿＿ about everything.
- Curious George (好奇猴喬治) is a(n) ＿＿ little monkey.
- I'm curious ＿＿ how it works.
- I'm ＿＿ about how it works.
- The boy was so ＿＿ about the new robot that he asked many questions.

### cute　(adj.) 可愛的
- Look at that ＿＿ little puppy!
- Pikachu (皮卡丘) is so ＿＿ !
- She drew a ＿＿ face on the envelope.
- That hat looks ＿＿ but keeps no rain off.
- The ＿＿ puppy followed us the whole way.
- What a(n) ＿＿ dress!
- Your baby is so ＿＿ !

### danger　(n.) 危險
- He warned us of the ＿＿ near the rocks.
- Smoking is a(n) ＿＿ to health.
- Spider-Man's (蜘蛛人) spider sense tells him about ＿＿ .
- The animals are in ＿＿ .
- The old bridge is in real ＿＿ of falling.
- The sign says " ＿＿ ! Keep out!"
- There is no ＿＿ if you stay behind the line.

### dangerous　(adj.) 危險的
- Crossing that street without looking is ＿＿ even at noon.
- Driving too fast is ＿＿ .
- In Jurassic Park (侏儸紀公園), the dinosaurs were very ＿＿ .
- It's ＿＿ to play with fire.
- It's ＿＿ to swim here.
- Some snakes are very ＿＿ .
- That narrow road is dangerous ＿＿ young cyclists.

### data　(n.) 資料
- ChatGPT learned from a lot of ＿＿ .
- He lost two weeks of ＿＿ in the crash.
- She saved all the ＿＿ on a small drive.
- The computer saved all the ＿＿ .
- The scientist collected a lot of ＿＿ .
- The ＿＿ shows that fewer students walk now.
- We need more ＿＿ before we can make a chart.

### dead　(adj.) 死的
- In Coco (可可夜總會), Miguel visits the Land of the ＿＿ .
- My watch is ＿＿ . What time is it now?
- That old man was ＿＿ before his son took him to the hospital.
- The battery was ＿＿ , so the clock showed the wrong time.
- The bird was ＿＿ on the ground.
- The flowers are ＿＿ because I forgot to water them.
- The phone is ＿＿ . I need to charge it.

### death　(n.) 死亡
- Cold weather caused the ＿＿ of many young plants.
- He wrote the song after his father's ＿＿ .
- His ＿＿ made everyone sad.
- Smoking can lead to ＿＿ .
- The ＿＿ of Mufasa (木法沙) made Simba very sad.
- The ＿＿ of his dog made him sad.
- The ＿＿ of the old tree changed the yard.

### decision　(n.) 決定
- Choosing between Gryffindor and Slytherin was a big ＿＿ for Harry.
- Have you made a(n) ＿＿ ?
- Her ＿＿ to move surprised all of us.
- It was a hard ＿＿ .
- It's your ＿＿ . You choose.
- Making one ＿＿ took him three whole days.
- The team accepted the coach's final ＿＿ .

### delicious　(adj.) 美味的
- Nothing is more ＿＿ than fresh fruit on a hot day.
- Taiwanese beef noodles are ＿＿ .
- The dumplings were so ＿＿ that we ordered them twice.
- The food at this restaurant is ＿＿ .
- The soup smells ＿＿ .
- This beef noodle soup is ＿＿ .
- What a(n) ＿＿ cake!

### dentist　(n.) 牙醫
- Even Godzilla (哥吉拉) needs a(n) ＿＿ .
- He waited an hour at the ＿＿ office.
- I'm going to the ＿＿ tomorrow.
- She sees the ＿＿ twice every year.
- The ＿＿ checked my teeth.
- The ＿＿ told him to brush more slowly.
- You should see a(n) ＿＿ twice a year.

### desert　(n.) 沙漠
- Aladdin (阿拉丁) lives in a city in the ＿＿ .
- Camels live in the ＿＿ .
- Few plants live in the dry ＿＿ soil.
- It hardly ever rains in the ＿＿ .
- The ＿＿ is very hot in the day.
- They crossed the ＿＿ before the sun rose.
- Very little rain falls on that wide ＿＿ .

### dessert　(n.) 甜點
- Bubble tea is my favorite ＿＿ drink.
- I'm full, but I still want ＿＿ .
- She skips ＿＿ but always finishes her soup.
- The ＿＿ came with two small spoons.
- They shared one ＿＿ between four people.
- We had ice cream for ＿＿ .
- What's for ＿＿ ?

### destination　(n.) 目的地
- Bali is a popular ＿＿ .
- He changed his ＿＿ at the last stop.
- Our final ＿＿ is Tokyo.
- The bus reached its ＿＿ two hours late.
- Their final ＿＿ was a small fishing town.
- Tokyo is a popular ＿＿ for Taiwanese travelers.
- We reached our ＿＿ at noon.

### detail　(n.) 細節
- Conan (柯南) notices every small ＿＿ .
- Don't worry about small ＿＿ .
- He explained the plan in careful ＿＿ .
- One small ＿＿ in the drawing was wrong.
- Please give me more ＿＿ .
- She remembered every ＿＿ of that morning.
- Tell me about the trip in ＿＿ .

### dictionary　(n.) 字典
- Can I borrow your ＿＿ ?
- He carries a small ＿＿ in his backpack.
- Hermione (妙麗) is like a walking ＿＿ .
- Look up the new words in your ＿＿ .
- She looked the strange word up in a ＿＿ .
- The school ＿＿ is missing its last pages.
- This ＿＿ is very thick.

### diet　(n.) 飲食
- A balanced ＿＿ matters more than any pill.
- A healthy ＿＿ includes fruit and vegetables.
- Garfield (加菲貓) should go on a(n) ＿＿ .
- He is on a(n) ＿＿ to lose weight.
- Her ＿＿ includes plenty of beans and rice.
- The doctor asked about his daily ＿＿ .
- Your ＿＿ should include fruit.

### difference　(n.) 差異
- Can you tell the ＿＿ between Mario (瑪利歐) and Luigi (路易吉)?
- I can't tell the ＿＿ between them.
- One small ＿＿ in the answer changed my whole score.
- There is a big ＿＿ between hearing and listening.
- What is the difference ＿＿ these two words?
- What's the ＿＿ between the two pictures?
- Your help made a big ＿＿ .

### different　(adj.) 不同的
- Cats and dogs are very ＿＿ . Cats like to be alone, but dogs like people.
- My answer is quite different ＿＿ yours.
- My shoes are different ＿＿ yours.
- My shoes are ＿＿ from yours.
- Pikachu (皮卡丘) is ＿＿ from other Pokémon. It hates its Poké Ball.
- The two brothers chose ＿＿ paths after high school.
- We come from ＿＿ countries.

### difficult　(adj.) 困難的
- Finishing Elden Ring (艾爾登法環) is very ＿＿ .
- I can't do this math problem. It's too ＿＿ for me.
- It is ＿＿ to stay awake during a long lecture.
- It's ＿＿ to learn a new language.
- The first week was ＿＿ , but it got easier later.
- The question is too ＿＿ for me.
- This test is too ＿＿ for me.

### digital　(adj.) 數位的
- He prefers a paper book to a ＿＿ one.
- I bought a new ＿＿ camera.
- I prefer ＿＿ books.
- Taylor Swift's (泰勒絲) album sold millions of ＿＿ copies.
- The library keeps a ＿＿ copy of every map.
- This old camera is not ＿＿ at all.
- We live in a(n) ＿＿ world.

### dining　(n.) 用餐
- Belle (貝兒) ate in the ＿＿ room with the Beast.
- Our school ＿＿ hall opens at eleven thirty.
- The ＿＿ room holds twelve people at most.
- The ＿＿ room is next to the kitchen.
- The ＿＿ table is made of wood.
- They moved the ＿＿ table near the window.
- We eat dinner in the ＿＿ room.

### dirty　(adj.) 髒的
- Do not drink from that ＿＿ glass.
- Don't put ＿＿ clothes on the bed.
- His shoes were ＿＿ after the muddy walk.
- Pig-Pen in Peanuts (花生漫畫) is always ＿＿ .
- The windows look ＿＿ in the morning light.
- Wash your ＿＿ hands before eating.
- Your shoes are ＿＿ .

### disappointed　(adj.) 失望的
- Don't be ＿＿ . Try again.
- Fans were ＿＿ when the game was canceled.
- He was disappointed ＿＿ his own poor result.
- I was disappointed ＿＿ my test score.
- I was ＿＿ with my test score.
- We were disappointed ＿＿ the hotel.
- We were ＿＿ with the hotel.

### disaster　(n.) 災難
- One small mistake turned the party into a ＿＿ .
- The earthquake was a terrible ＿＿ .
- The flood was the worst ＿＿ in forty years.
- The movie 2012 is about a big ＿＿ .
- The town still rebuilds after the ＿＿ .
- The typhoon was a(n) ＿＿ for farmers.
- We must be ready for natural ＿＿ .

### discipline　(n.) 紀律
- Good ＿＿ helps students learn.
- Her ＿＿ in the morning surprised her family.
- Learning an instrument takes real ＿＿ .
- Master Shifu (師父) teaches ＿＿ to his students.
- Parents need to teach their kids ＿＿ .
- The school has strict ＿＿ .
- The team's ＿＿ improved after the new coach came.

### discount　(n.) 折扣
- She asked for a small ＿＿ on the damaged box.
- Students can get a 10% ＿＿ .
- Students get a ten percent ＿＿ on tickets.
- Students get a(n) ＿＿ at the movie theater.
- The shop offers no ＿＿ during the holiday.
- They give a(n) ＿＿ to students.
- This shirt is too expensive. Can I get a(n) ＿＿ ?

### disease　(n.) 疾病
- Cancer is a serious ＿＿ .
- Clean water prevents many kinds of ＿＿ .
- Doctors found the ＿＿ early enough to treat it.
- Many people died from the ＿＿ .
- The COVID-19 ＿＿ changed the world in 2020.
- The ＿＿ spread quickly through the orchard.
- Wash your hands to stop the ＿＿ .

### distance　(n.) 距離
- At that ＿＿ the sign was hard to read.
- He can judge ＿＿ well with one eye closed.
- She keeps a safe ＿＿ behind the truck.
- The ＿＿ from Taipei to Kaohsiung is about 350 kilometers.
- The ＿＿ from my home to school is 2 km.
- We saw a mountain in the ＿＿ .
- What's the ＿＿ between the two cities?

### dizzy　(adj.) 頭暈的
- He felt ＿＿ after spinning on the chair.
- He felt ＿＿ and fell down.
- I feel ＿＿ . I need to sit down.
- Riding the roller coaster made me ＿＿ .
- Standing up too fast made her ＿＿ .
- The heat left every runner slightly ＿＿ .
- The hot weather made me ＿＿ .

### dollar　(n.) 元
- Can you lend me a hundred ＿＿ ?
- Every ＿＿ she earns goes into the jar.
- He found a folded ＿＿ inside the old book.
- It's only fifty ＿＿ .
- One bubble tea costs about 60 NT ＿＿ .
- The whole bunch cost one ＿＿ at the stall.
- This pen costs ten ＿＿ .

### doorbell　(n.) 門鈴
- He pressed the ＿＿ and waited quietly.
- I pressed the ＿＿ , but no one came.
- Somebody rang the ＿＿ on Halloween night.
- Someone is ringing the ＿＿ .
- The ＿＿ rang twice during dinner.
- The ＿＿ rang.
- Their ＿＿ has not worked since the storm.

### dozen　(n.) 一打
- A(n) ＿＿ means twelve.
- I bought a(n) ＿＿ eggs.
- Mom bought a(n) ＿＿ eggs to make egg tarts.
- Sue paid a dollar and fifty cents for a ＿＿ eggs.
- The baker sold three ＿＿ rolls before the shop opened.
- There are two ＿＿ pencils in the box.
- We need two ＿＿ eggs.

### drawer　(n.) 抽屜
- Doraemon (哆啦A夢) came out of Nobita's desk ＿＿ .
- He emptied every ＿＿ looking for the receipt.
- My keys are in the ＿＿ .
- My socks are in the top ＿＿ .
- Put the knives in the ＿＿ .
- She keeps the spare keys in that ＿＿ .
- The bottom ＿＿ sticks in wet weather.

### dumpling　(n.) 水餃
- Din Tai Fung (鼎泰豐) is famous for its soup ＿＿ .
- Grandma makes the best ＿＿ .
- His grandmother folds each ＿＿ by hand.
- How many ＿＿ did you eat?
- One ＿＿ broke open in the boiling water.
- They ate thirty ＿＿ between the three of them.
- We make ＿＿ for Chinese New Year.

### during　(prep.) 在…期間
- Don't talk ＿＿ the test.
- He fell asleep ＿＿ the movie.
- Many people watched baseball ＿＿ the Premier12 (世界12強棒球賽).
- Nobody spoke ＿＿ the long quiet test.
- She reads ＿＿ the ride to school.
- The shop closes ＿＿ the lunch hour.
- We visited Tainan ＿＿ the holiday.

### early　(adj.) 早的；(adv.) 早地
- Get up ＿＿ , or you will be late.
- He left ＿＿ to avoid the heavy traffic.
- I went to bed ＿＿ last night.
- Pokémon (寶可夢) fans got up ＿＿ to buy the new game.
- The ＿＿ bus is always less crowded.
- We arrived ten minutes ＿＿ .
- ＿＿ spring is the best time to plant these.

### earthquake　(n.) 地震
- Hide under the desk during a(n) ＿＿ .
- Nobody was hurt in last night's small ＿＿ .
- Taiwan has many small ＿＿ every year.
- Taiwan has many ＿＿ .
- The ＿＿ cracked one wall of the old hall.
- The ＿＿ woke me up.
- They practice what to do in an ＿＿ .

### easy　(adj.) 簡單的
- He found the new app ＿＿ to use.
- It is not ＿＿ to carry that alone.
- It isn't ＿＿ to wake up early.
- The first question is very ＿＿ .
- The first question looked ＿＿ but was not.
- The test was ＿＿ . I got 100.
- Using ChatGPT is ＿＿ , but you still need to think.

### effort　(n.) 努力
- He made a great effort ＿＿ pass the test.
- He made a great ＿＿ to pass the test.
- Her ＿＿ showed in every page of the notebook.
- It takes effort ＿＿ learn English.
- It takes ＿＿ to learn English.
- Po (阿波) made a big ＿＿ to learn kung fu.
- Thanks for your ＿＿ .

### elder　(adj.) 年長的
- Anna's ＿＿ sister is Elsa in Frozen (冰雪奇緣).
- Her ＿＿ sister takes care of the shop.
- My ＿＿ brother is a doctor in Hualien.
- My ＿＿ brother is in college.
- My ＿＿ sister is a nurse.
- The village ＿＿ made the final decision.
- We should listen to the ＿＿ in our family.

### electricity　(n.) 電
- Pikachu (皮卡丘) can make ＿＿ .
- The storm cut the ＿＿ for two whole days.
- The typhoon cut off the ＿＿ .
- They use less ＿＿ since changing the bulbs.
- Turn off the lights to save ＿＿ .
- We couldn't live without ＿＿ .
- Wind can make ＿＿ without burning anything.

### elephant　(n.) 大象
- A(n) ＿＿ can carry heavy things.
- An ＿＿ can remember a path for years.
- Dumbo (小飛象) is a flying ＿＿ .
- She drew a grey ＿＿ on the whole page.
- The young ＿＿ stayed close to its mother.
- The ＿＿ has a long nose.
- The ＿＿ is the biggest animal on land.

### email　(n.) 電子郵件
- Did you get my ＿＿ ?
- His ＿＿ went to the wrong address.
- I got a(n) ＿＿ from my English teacher.
- I sent him a(n) ＿＿ this morning.
- One short ＿＿ settled the whole question.
- Please write me a(n) ＿＿ .
- She sent the same ＿＿ to all three teachers.

### embarrassed　(adj.) 尷尬的
- Do not be ＿＿ to ask a simple question.
- Don't be ＿＿ . Everyone makes mistakes.
- He felt ＿＿ when his phone rang in class.
- He was ＿＿ by his mistake.
- I felt ＿＿ when I fell down in class.
- Ron (榮恩) was ＿＿ when he got a Howler.
- She was ＿＿ about forgetting his name.

### emotion　(n.) 情緒
- He showed no ＿＿ .
- His voice showed no ＿＿ at all.
- Inside Out (腦筋急轉彎) is about ＿＿ like Joy and Sadness.
- It's hard for him to show his ＿＿ .
- Music can change your ＿＿ in a minute.
- Music can express ＿＿ .
- She hid her ＿＿ behind a quiet smile.

### energy　(n.) 能量；精力
- A warm breakfast gives her ＿＿ for the morning.
- He had no ＿＿ left after the long climb.
- I have no ＿＿ today.
- Kids are always full of ＿＿ .
- Pikachu (皮卡丘) is full of ＿＿ .
- Solar ＿＿ is clean.
- These panels turn sunlight into ＿＿ .

### entire　(adj.) 整個的
- Godzilla (哥吉拉) destroyed the ＿＿ city.
- He spent the ＿＿ day playing games.
- I spent the ＿＿ weekend at home.
- She spent her ＿＿ savings on the trip.
- The ＿＿ class stayed quiet for the test.
- The ＿＿ road was closed for repairs.
- The ＿＿ school came to the game.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
