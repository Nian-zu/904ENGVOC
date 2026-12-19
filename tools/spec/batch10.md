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

## 五、這一批要補的單字（第 10 批，共 53 個字 → 159 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### tooth　(n.) 牙齒(複 teeth)
- Brush every ＿＿ carefully before you go to bed.
- He broke a front ＿＿ playing basketball.
- My little sister lost her first ＿＿ yesterday.
- My ＿＿ hurts. I need to see a dentist.
- The baby's first ＿＿ appeared just before her birthday.
- The dentist pulled out one bad ＿＿ this morning.
- The ＿＿ Fairy (牙仙子) takes kids' teeth.

### topic　(n.) 話題；主題
- AI is a hot ＿＿ these days.
- Each group picked a different ＿＿ .
- Let's change the ＿＿ .
- She changed the ＿＿ when he came in.
- The ＿＿ of today's class is pollution.
- The ＿＿ was too wide for one page.
- What's the ＿＿ of your report?

### total　(adj.) 總共的；(n.) 總數
- Ash has a(n) ＿＿ of six Pokémon in his team.
- He added the ＿＿ twice to be sure.
- The ＿＿ came to more than she expected.
- The ＿＿ cost includes delivery and tax.
- The ＿＿ cost is 500 dollars.
- The ＿＿ is 1,200 dollars.
- We have twenty students in ＿＿ .

### tourist　(n.) 觀光客
- A ＿＿ map hangs by the station door.
- Many ＿＿ visit Jiufen (九份) because it looks like Spirited Away (神隱少女).
- Many ＿＿ visit Jiufen.
- Many ＿＿ visit Taipei 101 every day.
- One ＿＿ asked us for directions.
- The small town fills with ＿＿ in July.
- The ＿＿ took many photos.

### toward　(prep.) 朝向
- He turned ＿＿ me without saying anything.
- He walked ＿＿ the station.
- She turned ＿＿ me.
- She walked ＿＿ the light at the end.
- The boat drifted ＿＿ the rocky shore.
- The dog ran ＿＿ me.
- The dragon flew ＿＿ the castle.

### towel　(n.) 毛巾
- Bring a(n) ＿＿ to the beach.
- Dry your hands with this ＿＿ .
- Hang the wet ＿＿ in the sun.
- He wiped the table with a clean ＿＿ .
- Never forget your ＿＿ !
- One dry ＿＿ was left in the cupboard.
- She hung the wet ＿＿ on the balcony.

### traditional　(adj.) 傳統的
- Dumplings are a(n) ＿＿ food.
- Mulan (花木蘭) wore ＿＿ Chinese clothes.
- She wore a(n) ＿＿ Chinese dress.
- She wore ＿＿ clothes to the temple.
- The ＿＿ method takes longer but tastes better.
- They cooked a ＿＿ dish for the festival.
- We ate ＿＿ food at the festival.

### traffic　(n.) 交通
- Heavy ＿＿ made him forty minutes late.
- She avoids the ＿＿ by leaving at six.
- Stop at the red ＿＿ light.
- The ＿＿ is bad on Friday nights.
- The ＿＿ light stayed red for ages.
- There is heavy ＿＿ in Taipei during the holidays.
- There is heavy ＿＿ in the morning.

### transportation　(n.) 交通運輸
- Bikes are a green kind of ＿＿ .
- Free ＿＿ helped the older residents.
- Public ＿＿ here runs until midnight.
- The MRT is a convenient kind of public ＿＿ .
- The MRT is the most convenient ＿＿ in Taipei.
- The island has very little ＿＿ .
- ＿＿ in Taipei is convenient.

### trash　(n.) 垃圾
- Don't leave ＿＿ on the beach.
- He emptied the ＿＿ before the guests came.
- Put the ＿＿ in the trash can.
- She sorts the ＿＿ into three bags.
- The ＿＿ bin by the gate was overflowing.
- WALL-E (瓦力) cleans up ＿＿ on Earth.
- Who takes out the ＿＿ in your home?

### trouble　(n.) 麻煩
- He had ＿＿ opening the stuck window.
- He is always in ＿＿ at school.
- I had ＿＿ finding the hotel.
- One mistake caused a lot of ＿＿ .
- She took the ＿＿ to call everyone.
- Stitch (史迪奇) is always in ＿＿ .
- You'll be in ＿＿ if you're late again.

### truck　(n.) 卡車
- A big ＿＿ brought the new sofa.
- A small ＿＿ delivers bread each morning.
- He drove the ＿＿ up the steep hill.
- My uncle drives a(n) ＿＿ .
- Optimus Prime (柯博文) can turn into a(n) ＿＿ .
- The ＿＿ blocked the narrow lane.
- The ＿＿ is carrying lots of boxes.

### truth　(n.) 事實；真相
- Conan (柯南) always finds the ＿＿ .
- Is it the ＿＿ ?
- Nobody doubted the ＿＿ of his story.
- Please tell me the ＿＿ .
- She told the ＿＿ even though it hurt.
- The ＿＿ came out two weeks later.
- The ＿＿ is that I forgot.

### turtle　(n.) 烏龜
- He fed the ＿＿ a slice of cucumber.
- He kept one small ＿＿ in a tank.
- The Teenage Mutant Ninja ＿＿ (忍者龜) love pizza.
- The ＿＿ crossed the path very slowly.
- The ＿＿ lives in the water.
- The ＿＿ walks very slowly.
- ＿＿ can live for many years.

### typhoon　(n.) 颱風
- A(n) ＿＿ is coming.
- One ＿＿ brought a whole month of rain.
- Schools are closed because of the ＿＿ .
- Shops boarded up early because of the ＿＿ .
- The ＿＿ brought heavy rain.
- The ＿＿ made schools close for a day.
- They taped the windows before the ＿＿ .

### ugly　(adj.) 醜的
- An ＿＿ crack ran across the new wall.
- He called the shirt ＿＿ but wore it.
- I don't like this ＿＿ shirt.
- The old building is very ＿＿ .
- The ＿＿ duckling (醜小鴨) grew up to be a beautiful swan.
- The ＿＿ duckling became a swan.
- The ＿＿ grey building blocks the view.

### umbrella　(n.) 雨傘
- Don't forget your ＿＿ .
- He left the ＿＿ on the train again.
- Her ＿＿ turned inside out in the wind.
- I left my ＿＿ on the bus.
- It's raining. Take a(n) ＿＿ .
- Mary Poppins (歡樂滿人間) flies with her ＿＿ .
- One ＿＿ was not enough for three people.

### unhappy　(adj.) 不快樂的
- An ＿＿ silence filled the whole room.
- Eeyore (屹耳) always looks ＿＿ .
- He looks ＿＿ . What's wrong?
- He was ＿＿ with his own drawing.
- She looked ＿＿ about the new seating plan.
- The ＿＿ child cried all day.
- Why are you so ＿＿ ?

### uniform　(n.) 制服
- He grew out of last year's ＿＿ .
- Her ＿＿ needed washing twice a week.
- I don't like our school ＿＿ .
- Students at Hogwarts (霍格華茲) wear a school ＿＿ .
- Students must wear ＿＿ at school.
- The nurse is wearing a white ＿＿ .
- The school changed the ＿＿ colour.

### university　(n.) 大學
- He teaches part time at a small ＿＿ .
- He wants to go to a good ＿＿ .
- Monsters University (怪獸大學) is a(n) ＿＿ for monsters.
- My sister studies at a(n) ＿＿ in Taipei.
- She chose a ＿＿ close to her home.
- She teaches at a(n) ＿＿ .
- The ＿＿ library stays open all night.

### unless　(conj.) 除非
- Do not touch the pot ＿＿ it is cool.
- He never speaks ＿＿ someone asks him directly.
- I will wait here ＿＿ she calls me first.
- The plant will die ＿＿ you water it.
- The team will not practice outside ＿＿ the field is dry.
- We will not go out ＿＿ the rain stops.
- You cannot enter ＿＿ you have a ticket.

### until　(prep.) 直到；(conj.) 直到
- He saved a little money every month ＿＿ he had enough.
- Keep stirring the soup ＿＿ it starts to boil.
- She did not sleep ＿＿ the storm passed.
- The library stays open ＿＿ nine every night.
- The shop will be closed ＿＿ next Monday.
- Wait here ＿＿ the teacher calls your name.
- We cannot start ＿＿ everyone sits down quietly.

### useful　(adj.) 有用的
- A dictionary is useful ＿＿ learning English.
- A dictionary is ＿＿ for learning English.
- Doraemon's (哆啦A夢) Anywhere Door (任意門) is very ＿＿ .
- Thank you for the ＿＿ information.
- This app is very ＿＿ .
- This small tool is useful ＿＿ cutting paper.
- This small tool is useful ＿＿ opening cans.

### usually　(adv.) 通常
- I ＿＿ get up at six.
- I ＿＿ walk to school.
- It ＿＿ snows in the mountains in winter.
- My grandfather ＿＿ reads the newspaper before breakfast.
- Superman (超人) ＿＿ flies to save people.
- The library is ＿＿ quiet, but today it is full of people.
- What do you ＿＿ do on Sundays?

### vacation　(n.) 假期
- He saved all year for this ＿＿ .
- She spent the whole ＿＿ reading.
- Summer ＿＿ starts next week.
- The Minions (小小兵) went on ＿＿ to a beach.
- Their summer ＿＿ lasted only five days.
- We went to Japan during summer ＿＿ .
- Where are you going for your ＿＿ ?

### valuable　(adj.) 有價值的
- He gave me some ＿＿ advice.
- Her advice turned out to be ＿＿ .
- The One Ring (至尊魔戒) is very ＿＿ .
- The old coin is more ＿＿ than it looks.
- This old coin is very ＿＿ .
- Time is the most ＿＿ thing he has.
- Time is ＿＿ .

### vehicle　(n.) 車輛
- A car is a(n) ＿＿ .
- Every ＿＿ stopped for the ambulance.
- No ＿＿ are allowed in the park.
- No ＿＿ may enter the narrow lane.
- Please lock your ＿＿ .
- The Batmobile (蝙蝠車) is Batman's ＿＿ .
- The heavy ＿＿ damaged the old bridge.

### victory　(n.) 勝利
- One ＿＿ changed the whole season.
- Taiwan celebrated its ＿＿ over Japan.
- The team celebrated their ＿＿ .
- The ＿＿ made us happy.
- The ＿＿ meant more than the prize.
- Their first ＿＿ came in the last minute.
- We won a big ＿＿ .

### video　(n.) 影片
- He made a(n) ＿＿ about his trip.
- He recorded a short ＿＿ for his grandmother.
- Let's watch this ＿＿ .
- She learned the whole dance from a ＿＿ .
- The cat ＿＿ got ten million views.
- The ＿＿ froze halfway through the lesson.
- We watched a funny ＿＿ on YouTube.

### village　(n.) 村莊
- Everyone in the ＿＿ knows each other.
- My grandparents live in a small ＿＿ .
- She grew up in a mountain ＿＿ .
- The Smurfs (藍色小精靈) live in a small ＿＿ .
- The whole ＿＿ shares one water pump.
- The ＿＿ has no shop of its own.
- The ＿＿ is near the sea.

### visitor　(n.) 訪客
- Every ＿＿ must sign in at the desk.
- One ＿＿ left an umbrella by the door.
- Taipei 101 has many ＿＿ every day.
- The garden welcomes ＿＿ until five.
- The museum has many ＿＿ every day.
- We have a(n) ＿＿ from Japan.
- ＿＿ can't take photos here.

### voice　(n.) 聲音(人聲)
- A tired ＿＿ answered the telephone.
- Ariel (小美人魚) gave her ＿＿ to the sea witch.
- He lowered his ＿＿ so nobody heard.
- Her ＿＿ carried across the whole field.
- Please speak in a low ＿＿ .
- She sings well. She has a beautiful ＿＿ .
- Someone is calling me. I know her ＿＿ .

### volleyball　(n.) 排球
- Haikyu!! (排球少年) is an anime about ＿＿ .
- Her ＿＿ team won every home game.
- Our ＿＿ team won.
- The ＿＿ net sagged in the middle.
- There are six players on a(n) ＿＿ team.
- They play ＿＿ on the sand after school.
- We played ＿＿ on the beach.

### wallet　(n.) 皮夾
- A thin ＿＿ fits better in a back pocket.
- Daniel took out his ＿＿ to pay for the meal.
- He took some money out of his ＿＿ .
- I have used this ＿＿ for more than fifteen years.
- I left my ＿＿ at home, so I have no money.
- My ＿＿ was stolen.
- Nobita (大雄) lost his ＿＿ again.

### weather　(n.) 天氣
- Cold ＿＿ makes the old man's knees hurt.
- Farmers listen to the ＿＿ report every single morning.
- The ＿＿ is hot and sunny today.
- The ＿＿ is nice today. It's sunny and warm.
- The ＿＿ was bad, so we stayed home.
- Typhoons bring bad ＿＿ to Taiwan in summer.
- What's the ＿＿ like today?

### website　(n.) 網站
- She found the form on their ＿＿ .
- The school ＿＿ has the class schedule.
- The school ＿＿ lists every club.
- The ＿＿ loads slowly on old phones.
- Visit our ＿＿ for more information.
- You can buy tickets on our ＿＿ .
- You can buy tickets on the movie theater's ＿＿ .

### wedding　(n.) 婚禮
- Rain moved the whole ＿＿ indoors.
- She wore a white dress at her ＿＿ .
- She wore her mother's dress to the ＿＿ .
- Shrek (史瑞克) went to Fiona's ＿＿ to stop it.
- The ＿＿ is next Saturday.
- Their ＿＿ was held in the garden.
- We went to my aunt's ＿＿ last Sunday.

### weekday　(n.) 平日
- He works every ＿＿ and rests Sunday.
- I get up at six on ＿＿ .
- I go to school on ＿＿ .
- The museum is quiet on ＿＿ .
- The night market is less crowded on ＿＿ .
- The pool is quiet on any ＿＿ .
- Tickets cost less on a ＿＿ .

### weight　(n.) 體重；重量
- He wants to lose ＿＿ .
- I gained ＿＿ during the holiday.
- She checked her ＿＿ at the clinic.
- Snorlax's (卡比獸) ＿＿ is 460 kilograms.
- The shelf bent under the ＿＿ .
- The ＿＿ of the box surprised him.
- What's the ＿＿ of this box?

### wet　(adj.) 濕的
- A ＿＿ towel hung over the chair.
- Don't touch the ＿＿ paint.
- His socks were ＿＿ right through.
- I got ＿＿ because I forgot my umbrella.
- My shoes are ＿＿ from the rain.
- Nemo got ＿＿ —of course, he is a fish!
- The paint is still ＿＿ , so wait.

### whale　(n.) 鯨魚
- A ＿＿ surfaced beside the small boat.
- A(n) ＿＿ is not a fish.
- Pinocchio (小木偶) was swallowed by a(n) ＿＿ .
- The blue ＿＿ is the biggest animal in the world.
- The ＿＿ is larger than any elephant.
- They watched the ＿＿ from the cliff.
- We saw a(n) ＿＿ in the sea.

### whether　(conj.) 是否
- He could not decide ＿＿ to stay or leave.
- I am not sure ＿＿ this answer is right.
- Nobody knows ＿＿ the old bridge is safe.
- Please let me know ＿＿ your parents agree.
- She asked ＿＿ the museum opens on Monday.
- The coach asked ＿＿ anyone wanted to try the new position.
- ＿＿ it rains or not, the game goes on.

### while　(conj.) 當…時；(n.) 一會兒
- He waited a short ＿＿ and tried again.
- I bought a lunchbox ＿＿ I was waiting for the train.
- I'll be back in a(n) ＿＿ .
- Kevin's family left for Paris ＿＿ he was sleeping in Home Alone (小鬼當家).
- She read a book ＿＿ the rice cooked.
- We had tea and chatted at the garden for quite a ＿＿ .
- ＿＿ one group painted, the other cleaned.

### windy　(adj.) 颳風的
- It was so ＿＿ that Mary Poppins (歡樂滿人間) flew away with her umbrella.
- It was too ＿＿ to fly the kite.
- It's too ＿＿ to use an umbrella.
- It's ＿＿ by the sea.
- That corner is always ＿＿ in winter.
- The ＿＿ afternoon scattered all the leaves.
- The ＿＿ weather blew my hat away.

### wise　(adj.) 有智慧的
- A ＿＿ old woman ran the whole stall.
- He gave one ＿＿ piece of advice.
- It was ＿＿ of you to wait.
- It was ＿＿ to leave before the rain.
- My grandpa is old and ＿＿ . He gives me good advice.
- Owls look ＿＿ .
- Yoda (尤達大師) is old and ＿＿ .

### within　(prep.) 在…之內
- Conan (柯南) solves cases ＿＿ one episode.
- Everything you need is ＿＿ this box.
- He finished the test ＿＿ half the time.
- Please finish the test ＿＿ 40 minutes.
- Stay ＿＿ the yellow line.
- The parcel arrived ＿＿ three working days.
- You will get a reply ＿＿ three days.

### without　(prep.) 沒有
- Don't leave ＿＿ me.
- He walked home ＿＿ an umbrella.
- He went to school ＿＿ breakfast.
- I can't see ＿＿ my glasses.
- Iron Man (鋼鐵人) can't fly ＿＿ his suit.
- She left ＿＿ saying a single word.
- The soup tastes flat ＿＿ any salt.

### wonderful　(adj.) 極好的
- She had a ＿＿ time at the market.
- The view from the roof was ＿＿ .
- We had a(n) ＿＿ time in Kenting.
- What a ＿＿ smell comes from that kitchen!
- What a(n) ＿＿ day!
- What a(n) ＿＿ world!
- You did a(n) ＿＿ job.

### worried　(adj.) 擔心的
- I'm worried ＿＿ the test.
- I'm ＿＿ about the test.
- Marlin was ＿＿ about Nemo.
- Mom is worried ＿＿ my grandpa's health.
- Mom is ＿＿ about my grandpa's health.
- Mom looked ＿＿ . She kept asking where my brother was.
- She is worried ＿＿ her little brother.

### yard　(n.) 院子
- Gavin is looking for a house with a ＿＿ .
- Mom planted some vegetables in the ＿＿ .
- Snoopy (史努比) sleeps on his doghouse in the back ＿＿ .
- The dog is in the ＿＿ .
- The kids are playing in the ＿＿ .
- The yard is ten ＿＿ wide.
- We had a party in the back ＿＿ .

### yesterday　(adv.) 昨天
- He told me the surprising news ＿＿ evening.
- I saw Amy at the park ＿＿ .
- It rained all day ＿＿ without stopping.
- It was cold ＿＿ .
- Taiwan's team arrived home ＿＿ with the gold medal.
- The parcel finally came ＿＿ morning.
- Where were you ＿＿ ?

### yummy　(adj.) 好吃的
- Krabby Patties (美味蟹堡) are ＿＿ .
- Mom makes ＿＿ cookies.
- She said the fish was ＿＿ and asked for the recipe.
- The bread from that shop is still warm and ＿＿ .
- These cookies are so ＿＿ !
- This cake looks ＿＿ . I want to eat it.
- This soup is ＿＿ . Can I have more?

### zoo　(n.) 動物園
- Let's take the kids to the ＿＿ .
- Our class visits the ＿＿ every spring.
- She fed the goats at the small ＿＿ .
- The ＿＿ has two pandas.
- The ＿＿ opens an hour later in winter.
- We saw pandas at the ＿＿ .
- Yuan Zai (圓仔) is a famous panda at the Taipei ＿＿ .

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
