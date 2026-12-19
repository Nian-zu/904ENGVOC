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

## 五、這一批要補的單字（第 2 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### benefit　(n.) 好處
- Everyone benefits ＿＿ a good night of sleep.
- Exercise has many ＿＿ .
- Reading comics has some ＿＿ for learning English.
- Reading has many ＿＿ .
- The new library has one big ＿＿ : it opens on Sundays.
- Walking to school every day has a real ＿＿ for your legs.
- What are the ＿＿ of eating fruit?

### beside　(prep.) 在…旁邊
- A small lamp stood ＿＿ her narrow bed.
- Come and sit ＿＿ me.
- He parked the scooter ＿＿ the back gate.
- Pikachu (皮卡丘) always walks ＿＿ Ash.
- She stood ＿＿ her mother.
- Sit ＿＿ me so we can share the book.
- There is a lamp ＿＿ the bed.

### besides　(adv.) 此外；(prep.) 除…之外還有
- I don't want to go. ＿＿ , it's raining.
- I have no money. ＿＿ , the show is already sold out.
- ＿＿ , it's too expensive.
- ＿＿ English, she can speak Japanese.
- ＿＿ Pikachu (皮卡丘), Ash has many other Pokémon.
- ＿＿ her cousin, nobody in the family speaks Japanese.
- ＿＿ math, I like science.

### beyond　(prep.) 超過；在…之外
- Buzz Lightyear (巴斯光年) says, "To infinity and ＿＿ !"
- Nothing but sea lies ＿＿ that rocky point.
- The beautiful view was ＿＿ words.
- The cost went ＿＿ what her family could pay.
- The path continues ＿＿ those tall dark trees.
- The problem is ＿＿ me.
- The village is ＿＿ the mountains.

### bicycle　(n.) 腳踏車
- He chained his ＿＿ to the post outside.
- He rides his ＿＿ to school.
- I ride my ＿＿ to the park.
- In E.T. (外星人), Elliott rode a(n) ＿＿ across the moon.
- My ＿＿ is broken, so I walk to school.
- The front wheel of her ＿＿ needs more air.
- They ride a ＿＿ to school in every season.

### blanket　(n.) 毯子
- He folded the ＿＿ and put it on the chair.
- It's cold. I need another ＿＿ .
- Linus (奈勒斯) in Peanuts (花生漫畫) always carries his ＿＿ .
- One thin ＿＿ was not enough that cold night.
- She pulled the warm ＿＿ up to her chin.
- The baby is sleeping under a(n) ＿＿ .
- This ＿＿ is very soft.

### block　(n.) 街區
- Nancy and I live on the same ＿＿ .
- The bank is one ＿＿ away.
- The bookstore is two ＿＿ from Taipei 101.
- The park is two ＿＿ away.
- Their grandmother has lived on this ＿＿ for forty years.
- Those heavy boxes ＿＿ my way to the restroom.
- Walk two ＿＿ and turn left.

### boil　(v.) 煮沸
- My father always ＿＿ the soup slowly for two hours.
- Please ＿＿ the water before drinking it.
- Put the noodles in the water, and ＿＿ them for ten minutes.
- She ＿＿ some eggs yesterday.
- The water is ＿＿ .
- Water ＿＿ at 100°C.
- ＿＿ the eggs for ten minutes.

### bookstore　(n.) 書店
- Eslite (誠品) is a famous ＿＿ in Taiwan.
- I bought this novel at the ＿＿ .
- Let's meet at the ＿＿ .
- She found that rare novel in a used ＿＿ .
- The corner ＿＿ closes early on Sundays.
- The ＿＿ has many English books.
- The ＿＿ lets students read without buying.

### bored　(adj.) 感到無聊的
- Garfield (加菲貓) is always ＿＿ .
- He got bored ＿＿ the long slow movie.
- He looked ＿＿ in class.
- I'm bored ＿＿ this game.
- I'm ＿＿ . There's nothing to do.
- I'm ＿＿ with this game.
- The children got bored ＿＿ the long slow film.

### boring　(adj.) 無聊的
- Doing the same thing every day is ＿＿ .
- He called the museum ＿＿ , but I liked it.
- The class was so ＿＿ .
- The first half of the game was ＿＿ , but the second half was exciting.
- The long film was so ＿＿ that she fell asleep.
- The movie was so ＿＿ that I fell asleep.
- Waiting at the airport is ＿＿ without a book.

### boss　(n.) 老闆
- He asked his ＿＿ for two days off.
- Her ＿＿ let her leave an hour early.
- Mr. Krabs (蟹老闆) is SpongeBob's ＿＿ .
- My dad's ＿＿ is very kind.
- My ＿＿ gave me a day off.
- The new ＿＿ remembers everyone's name.
- Who is the ＿＿ here?

### bother　(v.) 打擾；煩擾
- Does the noise ＿＿ you?
- Don't ＿＿ Garfield (加菲貓) when he is eating.
- Don't ＿＿ him. He's busy.
- He ＿＿ me all night yesterday.
- I'm doing my homework. Don't ＿＿ me.
- Sorry to ＿＿ you, but can you help me?
- The noise ＿＿ me.

### bottle　(n.) 瓶子
- Don't throw away the ＿＿ . Recycle it.
- Genie (精靈) lived in a lamp, not a(n) ＿＿ .
- He drank a whole ＿＿ of milk.
- He returned six ＿＿ and got the deposit back.
- I drink a(n) ＿＿ of water every morning.
- The baby knocked the plastic ＿＿ off the tray.
- The ＿＿ slipped from his wet hand.

### bowl　(n.) 碗
- He ate a whole ＿＿ of hot noodles.
- I ate two ＿＿ of rice.
- I'd like a(n) ＿＿ of soup.
- Naruto (火影忍者) ate three ＿＿ of ramen.
- Put the rice in the ＿＿ .
- She cracked two eggs into the large ＿＿ .
- The cat drinks from a shallow blue ＿＿ .

### brand　(n.) 品牌
- Don't buy it just for the ＿＿ .
- He only buys one ＿＿ of green tea.
- Nintendo (任天堂) is a famous game ＿＿ .
- The ＿＿ name is printed inside the collar.
- This is my favorite shoe ＿＿ .
- This ＿＿ of shoes lasts longer than that one.
- What ＿＿ is your phone?

### brave　(adj.) 勇敢的
- Be ＿＿ ! You can do it.
- It was ＿＿ of her to speak up first.
- Mulan (花木蘭) was very ＿＿ .
- The ＿＿ boy saved the dog.
- The ＿＿ firefighter saved the cat.
- The ＿＿ little dog stood between us and the snake.
- You must be ＿＿ to dive from that height.

### bread　(n.) 麵包
- I had ＿＿ and milk for breakfast.
- I like ＿＿ with butter.
- Kiki's (魔女宅急便) friend sells ＿＿ at a bakery.
- Mom bought a loaf of ＿＿ .
- She baked the ＿＿ in a very hot oven.
- The smell of fresh ＿＿ filled the whole street.
- Two slices of ＿＿ were left in the bag.

### breakfast　(n.) 早餐
- A warm ＿＿ makes the cold morning easier.
- Don't skip ＿＿ .
- He never skips ＿＿ before a long ride.
- Hobbits (哈比人) eat two ＿＿ every day.
- I eat ＿＿ at seven every morning.
- They served ＿＿ until ten on weekends.
- What did you have for ＿＿ ?

### bridge　(n.) 橋
- From the ＿＿ you can see the whole city at night.
- The Golden Gate ＿＿ (金門大橋) is in San Francisco.
- The old ＿＿ is closed.
- The old ＿＿ is too dangerous to cross.
- The workers are building a new ＿＿ across the river.
- There is a(n) ＿＿ over the river.
- We walked across the ＿＿ .

### bright　(adj.) 明亮的；聰明的
- He is a(n) ＿＿ student. He learns everything quickly.
- Her eyes are big and ＿＿ .
- It's a ＿＿ morning. Why not take a walk along the river?
- Pikachu's (皮卡丘) Thunderbolt is very ＿＿ .
- The room isn't ＿＿ enough. Let's not read here.
- The sun is very ＿＿ today.
- The ＿＿ light from the screen hurt his tired eyes.

### budget　(n.) 預算
- Her monthly ＿＿ leaves nothing for new clothes.
- Mom has a(n) ＿＿ for food every month.
- The class kept the party inside its small ＿＿ .
- They cut the ＿＿ after the price went up.
- We are on a tight ＿＿ this month.
- We need to make a(n) ＿＿ .
- What's your ＿＿ for the trip?

### business　(n.) 生意；商業
- His small ＿＿ grew slowly for ten years.
- His ＿＿ is selling shoes.
- Mind your own ＿＿ .
- Mr. Krabs (蟹老闆) cares about his ＿＿ more than anything.
- My dad goes to Japan on ＿＿ .
- She studies ＿＿ at a university abroad.
- The shop does more ＿＿ on rainy days.

### businessman　(n.) 商人
- Bruce Wayne (布魯斯韋恩) is a rich ＿＿ .
- He is a rich ＿＿ .
- He looks like a ＿＿ in that grey suit.
- My uncle is a(n) ＿＿ .
- The ＿＿ flew to three cities in one week.
- The ＿＿ signed the papers without reading them.
- The ＿＿ travels a lot.

### butter　(n.) 奶油
- Don't put too much ＿＿ on your bread.
- Paddington (柏靈頓熊) loves ＿＿ and marmalade sandwiches.
- Put some ＿＿ on your bread.
- She spread soft ＿＿ on the warm toast.
- The cake is made with ＿＿ .
- The ＿＿ melted fast in the hot pan.
- This recipe needs no ＿＿ at all.

### calculate　(v.) 計算
- Can you ＿＿ how much we spent?
- Computers can ＿＿ very fast.
- He ＿＿ how much time he needed yesterday.
- He ＿＿ the total yesterday.
- It took her ten minutes to ＿＿ the price of the whole order.
- The app ＿＿ the cost.
- ＿＿ the total cost.

### calendar　(n.) 月曆
- He bought a small ＿＿ for his desk.
- Look at the ＿＿ . Today is Friday.
- Mark the CAP (國中會考) date on your ＿＿ .
- Mark the date on the ＿＿ .
- She marked the test date on the ＿＿ .
- The old ＿＿ still hangs by the kitchen door.
- We need a new ＿＿ for next year.

### candle　(n.) 蠟燭
- Light the ＿＿ on the cake.
- One ＿＿ lit the whole small room.
- She blew out every ＿＿ in one breath.
- The ＿＿ burned down to the holder.
- There are ten ＿＿ on the birthday cake.
- We blew out the ＿＿ on the birthday cake.
- We used ＿＿ when the power went out.

### career　(n.) 職業生涯
- He changed his ＿＿ at the age of forty.
- He had a long ＿＿ as a teacher.
- Her ＿＿ as a nurse began in that clinic.
- Jay Chou (周杰倫) has had a long music ＿＿ .
- One bad season did not end his ＿＿ .
- She wants a(n) ＿＿ in medicine.
- What ＿＿ do you want in the future? I want to be a doctor.

### careful　(adj.) 小心的
- A ＿＿ reader notices the small words that change the meaning.
- Be careful ＿＿ the broken glass on the floor.
- Be ＿＿ ! The floor is wet.
- Be ＿＿ ! The road is icy.
- Be ＿＿ ! Voldemort (佛地魔) is coming.
- Be ＿＿ when you cross the street.
- He is a(n) ＿＿ driver.

### carefully　(adv.) 小心地
- Ethan Hunt ＿＿ climbed the tall building in Mission: Impossible (不可能的任務).
- He carried the full tray ＿＿ to the table.
- Listen ＿＿ before you answer the question.
- Please listen ＿＿ .
- Read the questions ＿＿ .
- She drove ＿＿ in the rain.
- She read the whole contract ＿＿ twice.

### careless　(adj.) 粗心的
- A(n) ＿＿ driver hit my car.
- Don't be so ＿＿ .
- He made a(n) ＿＿ mistake on the test.
- Her ＿＿ spelling lost her two marks.
- It was ＿＿ to leave the gate open.
- Nobita (大雄) is very ＿＿ .
- One ＿＿ moment cost him the whole game.

### case　(n.) 情況；箱
- Conan (柯南) solved the ＿＿ in one day.
- In her ＿＿ , the doctor suggested rest instead of medicine.
- In that ＿＿ , let's go tomorrow.
- Keep this number in ＿＿ you need help.
- Take an umbrella in ＿＿ it rains.
- The kids drank the whole ＿＿ of Coke.
- The number of new ＿＿ of COVID-19 is growing.

### cash　(n.) 現金
- Do you want to pay by ＿＿ or card?
- He paid in ＿＿ because the machine was broken.
- I don't have any ＿＿ . Can I use my card?
- I need some ＿＿ from the bank.
- She keeps some ＿＿ in a drawer for emergencies.
- Some night market stands only take ＿＿ .
- The small stall takes only ＿＿ .

### cellphone　(n.) 手機
- Chloe didn't know where or when she lost her ＿＿ .
- Don't use your ＿＿ during the movie.
- Don't use your ＿＿ in class.
- He left his ＿＿ on the desk and missed six calls.
- My ＿＿ is out of battery.
- Please turn off your ＿＿ in class.
- The 15-year-old boy wants a ＿＿ for his birthday.

### centimeter　(n.) 公分
- Cut the paper exactly one ＿＿ from the edge.
- Cut the paper into 10- ＿＿ pieces.
- He is two ＿＿ taller than his twin.
- I'm 165 ＿＿ tall.
- Pikachu (皮卡丘) is about 40 ＿＿ tall.
- The plant grew one ＿＿ in a single week.
- This pencil is 15 ＿＿ long.

### check-in　(n.) 報到手續
- Go to the ＿＿ counter first.
- He finished ＿＿ and went to find coffee.
- Online ＿＿ saves you a long queue.
- The ＿＿ counter is on the first floor.
- The ＿＿ counter opens three hours early.
- We did ＿＿ at the airport two hours early.
- ＿＿ time is 3 p.m.

### cheerful　(adj.) 開朗的
- He is a(n) ＿＿ boy. He is always happy and smiling.
- He stayed ＿＿ even after losing twice.
- Her ＿＿ voice made the whole room lighter.
- Olaf (雪寶) is a(n) ＿＿ snowman.
- She is always ＿＿ and smiling.
- The nurse gave us a ＿＿ wave from the door.
- The room is bright and ＿＿ .

### chocolate　(n.) 巧克力
- Charlie found a golden ticket in a(n) ＿＿ bar.
- He hid one bar of ＿＿ in his bag.
- I'd like a cup of hot ＿＿ .
- She gave me a box of ＿＿ .
- The dark ＿＿ melted in her warm hand.
- This cake has no ＿＿ in it at all.
- Too much ＿＿ is bad for dogs.

### chopsticks　(n.) 筷子
- Can you eat with ＿＿ ?
- He dropped one of his ＿＿ under the table.
- I learned to use ＿＿ at age three.
- Pandas can't use ＿＿ .
- Pass me the ＿＿ .
- She eats noodles with ＿＿ rather than a fork.
- Wooden ＿＿ come free with every lunch box.

### chore　(n.) 雜事；家事
- Each child has one ＿＿ on the weekend list.
- Everyone in my family does ＿＿ .
- I do my ＿＿ on Saturday.
- Nobita (大雄) hates doing ＿＿ .
- She finished every ＿＿ before lunch.
- Washing dishes is my least favorite ＿＿ .
- Washing the dishes is his evening ＿＿ .

### church　(n.) 教堂
- Notre-Dame (巴黎聖母院) is a famous ＿＿ in Paris.
- The old stone ＿＿ stands beside the river.
- The ＿＿ bell rings at six every evening.
- There is a(n) ＿＿ on the hill.
- They go to ＿＿ every Sunday.
- They got married in a(n) ＿＿ .
- They were married in a small country ＿＿ .

### circle　(n.) 圓圈
- Draw a(n) ＿＿ around the right answer.
- Draw one large ＿＿ around the right answer.
- He traced a perfect ＿＿ without a compass.
- The children sat in a ＿＿ on the floor.
- The knights sat at a round table, in a(n) ＿＿ .
- We sat in a(n) ＿＿ .
- ＿＿ the right answer.

### citizen　(n.) 公民；市民
- Every ＿＿ over eighteen may vote here.
- Every ＿＿ should obey the law.
- Good ＿＿ obey the law.
- He is a U.S. ＿＿ .
- One ＿＿ wrote to the mayor about the noise.
- She became a ＿＿ of that country last year.
- Superman (超人) acts like an ordinary ＿＿ in the daytime.

### classroom　(n.) 教室
- Conan (柯南) sits in the first-grade ＿＿ .
- Don't eat in the ＿＿ .
- Our ＿＿ faces the noisy main road.
- Our ＿＿ is next to the library.
- Our ＿＿ is on the third floor.
- The last person out locks the ＿＿ door.
- They decorated the ＿＿ for the open day.

### clerk　(n.) 店員
- Ask the ＿＿ where the batteries are.
- Ask the ＿＿ where the shoes are.
- One ＿＿ works the whole night shift alone.
- The young ＿＿ counted my change twice.
- The ＿＿ at 7-Eleven heated my lunch box.
- The ＿＿ helped me find the right size.
- The ＿＿ put my things in a bag.

### clever　(adj.) 聰明的
- Conan (柯南) is a(n) ＿＿ boy.
- He is ＿＿ at math.
- She is ＿＿ with numbers but hates writing.
- That was a ＿＿ way to open the jar.
- The ＿＿ bird used a stick to reach the food.
- The ＿＿ fox tricked the crow.
- What a(n) ＿＿ idea!

### climate　(n.) 氣候
- Rice grows badly in a dry ＿＿ .
- Taiwan has a warm ＿＿ .
- The island ＿＿ is warm and wet all year.
- The ＿＿ here is hot and wet.
- They moved south for a milder ＿＿ .
- ＿＿ change is a big problem.
- ＿＿ change makes summers hotter.

### clock　(n.) 時鐘
- He wound the old ＿＿ every Sunday night.
- My alarm ＿＿ didn't ring.
- She watched the ＿＿ until the bell rang.
- The White Rabbit (白兔先生) always looks at his ＿＿ .
- The kitchen ＿＿ runs five minutes fast.
- The ＿＿ on the wall is slow.
- The ＿＿ says it's three o'clock.

### coffee　(n.) 咖啡
- Dad drinks a cup of ＿＿ every morning.
- He drinks black ＿＿ without any sugar.
- I don't drink ＿＿ at night.
- Many adults drink ＿＿ in the morning.
- One cup of ＿＿ costs less at the corner stall.
- The smell of ＿＿ woke her before the alarm.
- This ＿＿ is too bitter.

### coin　(n.) 硬幣
- He found a(n) ＿＿ on the street.
- He needs one more ＿＿ for the machine.
- He put a(n) ＿＿ into the machine.
- I need ＿＿ for the machine.
- Mario (瑪利歐) collects ＿＿ in his games.
- She dropped a small ＿＿ into the fountain.
- The old ＿＿ was heavier than it looked.

### comfortable　(adj.) 舒適的
- The back seat was not ＿＿ on that long drive.
- The bed is very ＿＿ .
- The room felt ＿＿ once the fan started.
- These old shoes are more ＿＿ than the new ones.
- This sofa is very ＿＿ .
- Totoro's (龍貓) soft belly looks very ＿＿ .
- Wear ＿＿ shoes for the trip.

### communication　(n.) 溝通
- Clear ＿＿ prevents most of these mistakes.
- Good ＿＿ is important in a family.
- In Arrival (異星入境), ＿＿ with aliens is hard.
- Phones make ＿＿ easy.
- Poor ＿＿ delayed the whole project.
- The two teams improved their ＿＿ this season.
- There was no ＿＿ between them.

### competition　(n.) 競賽
- He practiced daily for the spelling ＿＿ .
- Our team won the dance ＿＿ .
- She entered the writing ＿＿ at the last minute.
- The Hunger Games (飢餓遊戲) is a deadly ＿＿ .
- The ＿＿ between the two schools is friendly.
- The ＿＿ was very hard.
- There are 50 teams in the ＿＿ .

### complex　(adj.) 複雜的
- It's a(n) ＿＿ question.
- She drew a ＿＿ map of the whole route.
- The Matrix (駭客任務) has a(n) ＿＿ story.
- The machine is very ＿＿ .
- The rules of that game are too ＿＿ for me.
- This machine looks simple but is really ＿＿ .
- This math problem is too ＿＿ for me.

### computer　(n.) 電腦
- Every ＿＿ in the room needs a new password.
- HAL 9000 is a talking ＿＿ in an old space movie.
- He fixed the ＿＿ by changing one part.
- I do my homework on the ＿＿ .
- I play games on the ＿＿ .
- My ＿＿ is too slow.
- The school ＿＿ shuts down after ten minutes.

### concert　(n.) 音樂會
- Mayday (五月天) held a big ＿＿ in Taipei.
- My cousin plays the piano in a school ＿＿ every spring.
- The concert starts ＿＿ seven in the evening.
- The singers were great. Did you enjoy the ＿＿ ?
- The ＿＿ tickets are sold out.
- We waited outside for two hours before the ＿＿ began.
- We went to Jay Chou's ＿＿ last night.

### confident　(adj.) 有自信的
- After a month of practice he became much more ＿＿ .
- Be ＿＿ ! You'll do well.
- He feels ＿＿ about the test.
- Lightning McQueen (閃電麥坤) is ＿＿ he will win.
- She feels confident ＿＿ the final test now.
- She is ＿＿ that she will win.
- She walked onto the stage with a ＿＿ smile.

### contest　(n.) 比賽
- Harry was chosen for a dangerous ＿＿ .
- He came second in the cooking ＿＿ .
- She entered a drawing ＿＿ .
- She won the singing ＿＿ .
- The drawing ＿＿ is open to every grade.
- Their class won the singing ＿＿ again.
- Who won the ＿＿ ?

### convenience　(n.) 便利
- I bought a drink at the ＿＿ store.
- Please choose a time at your own ＿＿ .
- There are over 13,000 ＿＿ stores in Taiwan.
- There is a ＿＿ store on every corner.
- There's a(n) ＿＿ store on every corner.
- We moved here for the ＿＿ of the station.
- ＿＿ stores are open 24 hours.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
