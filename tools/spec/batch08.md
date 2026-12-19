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

## 五、這一批要補的單字（第 8 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### report card　(n.) 成績單
- Did you get your ＿＿ ?
- His ＿＿ showed progress in every subject.
- My parents looked at my ＿＿ .
- My ＿＿ is not good this time.
- Nobita (大雄) hid his ＿＿ from his mom.
- She hid the ＿＿ under her mattress.
- The ＿＿ goes home at the end of term.

### reporter　(n.) 記者
- A young ＿＿ asked him three questions.
- Clark Kent (克拉克肯特) is a(n) ＿＿ at the Daily Planet.
- She works as a TV ＿＿ .
- She works as a ＿＿ for a small paper.
- The ＿＿ asked the singer some questions.
- The ＿＿ wrote about the typhoon.
- The ＿＿ wrote the story in one hour.

### require　(v.) 需要；要求
- All students were ＿＿ to wear uniforms last year.
- Becoming a Jedi (絕地武士) ＿＿ years of training.
- Most of these jobs ＿＿ no experience at all.
- The test ＿＿ hard work last year.
- This job ＿＿ a lot of skill.
- This job ＿＿ good English.
- This plant ＿＿ lots of sun.

### research　(n.) 研究
- He is doing research ＿＿ sharks.
- He is doing ＿＿ on sharks.
- Her ＿＿ on sleep changed how our class studies.
- I did some ＿＿ online.
- Scientists are doing research ＿＿ the virus.
- Scientists are doing ＿＿ on the virus.
- Scientists do ＿＿ on AI every day.

### resource　(n.) 資源
- Clean water is the most important ＿＿ here.
- Don't waste our ＿＿ .
- Oil is a natural ＿＿ .
- Our library is a free ＿＿ for every student.
- The small country has very little oil as a ＿＿ .
- Time is a ＿＿ that nobody can buy back.
- Water is an important ＿＿ .

### respect　(v.) 尊敬；(n.) 尊敬
- Everyone ＿＿ him.
- Everyone ＿＿ the old man because he was wise.
- He has great respect ＿＿ all his teachers.
- He has great ＿＿ for his father.
- Po (阿波) learned to ＿＿ his teacher in Kung Fu Panda (功夫熊貓).
- Students should ＿＿ their teachers.
- We should ＿＿ older people.

### responsible　(adj.) 負責任的
- He is a(n) ＿＿ student. He always does his job well.
- Spider-Man (蜘蛛人) knows he is ＿＿ for keeping people safe.
- Who is responsible ＿＿ cleaning this room?
- Who is responsible ＿＿ this mess?
- Who is ＿＿ for this mess?
- You are responsible ＿＿ feeding the dog.
- You are ＿＿ for feeding the dog.

### restaurant　(n.) 餐廳
- Every ＿＿ on that street serves noodles.
- Let's eat at a(n) ＿＿ tonight.
- Remy (料理鼠王) cooked at a French ＿＿ .
- That small ＿＿ seats only twelve people.
- The ＿＿ near the station closed last year.
- This ＿＿ is famous for its noodles.
- We had dinner at a Japanese ＿＿ .

### reward　(n.) 獎賞
- A quiet evening was her ＿＿ after the long week.
- He got a small ＿＿ for returning the wallet.
- He got a(n) ＿＿ for finding the lost wallet.
- The owner offered a ＿＿ for the lost cat.
- The team's ＿＿ for winning was a trip to the beach.
- The ＿＿ for finding Nemo was a big hug.
- You'll get a(n) ＿＿ if you find my dog.

### risk　(n.) 風險
- Climbing in the dark is a real ＿＿ .
- Don't take any ＿＿ when you drive.
- Indiana Jones (印第安納瓊斯) takes many ＿＿ .
- It's a(n) ＿＿ , but let's try.
- She took the ＿＿ and it paid off.
- Smoking puts your health at ＿＿ .
- There is little ＿＿ if you wear the belt.

### river　(n.) 河
- A narrow bridge crosses the ＿＿ near the old temple.
- After the heavy rain, the ＿＿ rose very quickly.
- The Tamsui ＿＿ (淡水河) flows through Taipei.
- The children are swimming in the ＿＿ .
- The ＿＿ runs into the sea.
- They walked ＿＿ the river for an hour.
- We went fishing in the ＿＿ .

### road　(n.) 路
- A tree fell across the whole ＿＿ .
- Be careful when you cross the ＿＿ .
- Lightning McQueen (閃電麥坤) races on the ＿＿ .
- The mountain ＿＿ narrows after the bridge.
- The ＿＿ is wet after the rain.
- They repaired the ＿＿ in only two days.
- This ＿＿ goes to the beach.

### robot　(n.) 機器人
- A ＿＿ cannot taste the soup for you.
- Baymax (杯麵) is a friendly ＿＿ .
- He built a ＿＿ from old parts.
- In the future, ＿＿ will do housework.
- The small ＿＿ cleans the floor at night.
- The ＿＿ can talk to people.
- This ＿＿ can clean the floor.

### route　(n.) 路線
- Dora (朵拉) checks the map to find the best ＿＿ .
- She marked the ＿＿ on the paper map.
- The driver took a longer ＿＿ to avoid traffic.
- This ＿＿ passes three small villages.
- We took a different ＿＿ home.
- Which bus ＿＿ goes to the zoo?
- Which ＿＿ is the fastest?

### rude　(adj.) 無禮的
- Don't be ＿＿ to your parents.
- It's ＿＿ to shout.
- It's ＿＿ to talk with food in your mouth.
- Never be rude ＿＿ the tired bus driver.
- Reading messages while someone speaks to you looks ＿＿ .
- The Grinch (鬼靈精) was ＿＿ to everyone.
- The clerk was very ＿＿ to me.

### ruler　(n.) 尺
- Ancient ＿＿ built walls around their cities.
- Can I borrow your ＿＿ for a minute?
- Draw a straight line with a(n) ＿＿ .
- My ＿＿ is 30 centimeters long.
- She measured the line with a ＿＿ .
- The ＿＿ of that land was very kind.
- Use a(n) ＿＿ to draw a straight line.

### rumor　(n.) 謠言
- Don't believe the ＿＿ . It's not true.
- One ＿＿ spread through the whole school.
- She refused to repeat the ＿＿ .
- The ＿＿ about the new rule was false.
- There's a(n) ＿＿ that a new Harry Potter (哈利波特) TV show is coming.
- There's a(n) ＿＿ that he is moving.
- Who started the ＿＿ ?

### sad　(adj.) 悲傷的
- Don't be ＿＿ . I'll be back soon.
- He looked ＿＿ , so I asked what had happened.
- It was a(n) ＿＿ story.
- Sadness (憂憂) is always ＿＿ in Inside Out (腦筋急轉彎).
- Saying goodbye at the airport always makes her ＿＿ .
- She felt sad ＿＿ the broken blue vase.
- The movie was so ＿＿ that I cried.

### safety　(n.) 安全
- For your ＿＿ , wear a seat belt.
- The sign explains the ＿＿ rules clearly.
- They checked the ＿＿ of the old ladder.
- Wear a helmet for ＿＿ .
- Wear a seat belt for your ＿＿ .
- ＿＿ comes before speed on this job.
- ＿＿ first!

### salary　(n.) 薪水
- A professional baseball player's ＿＿ can be very high.
- He asked for a higher ＿＿ after a year.
- He gets a good ＿＿ from his job.
- He spends all his ＿＿ on games.
- Her first ＿＿ went straight into savings.
- Her ＿＿ is very high.
- The ＿＿ is low but the hours are short.

### sale　(n.) 拍賣
- Everything is on ＿＿ on Double 11 (雙11).
- Everything is on ＿＿ today.
- She bought the coat at a big ＿＿ .
- The house is for ＿＿ .
- The ＿＿ of the house took three months.
- These shoes are on ＿＿ this week.
- ＿＿ of ice cream rise in summer.

### salty　(adj.) 鹹的
- I don't like ＿＿ food.
- Sea air leaves a ＿＿ taste on your lips.
- She rinsed the ＿＿ beans in cold water.
- The sea water is too ＿＿ to drink.
- The sea water is ＿＿ .
- The soup is too ＿＿ . Add some water.
- The soup tasted too ＿＿ for the children.

### same　(adj.) 相同的
- He asks the ＿＿ question every morning.
- Mario (瑪利歐) and Luigi (路易吉) wear the ＿＿ kind of hat.
- My answer is the ＿＿ as yours.
- They wore the ＿＿ jacket by accident.
- Two answers were exactly the ＿＿ .
- We are in the ＿＿ class.
- We are twins. We were born on the ＿＿ day.

### sandwich　(n.) 三明治
- Can you make me a(n) ＿＿ ?
- He ate half the ＿＿ and saved the rest.
- He had a(n) ＿＿ for breakfast.
- I made a ham ＿＿ for lunch.
- She wrapped the ＿＿ in waxed paper.
- SpongeBob (海綿寶寶) makes Krabby Patties, not ＿＿ .
- The ＿＿ went soggy in his bag.

### scared　(adj.) 害怕的
- Are you scared ＿＿ snakes?
- Are you ＿＿ of snakes?
- My little sister is scared ＿＿ the dark.
- My little sister is ＿＿ of the dark.
- My sister is scared ＿＿ very big dogs.
- Shaggy and Scooby-Doo (史酷比) are ＿＿ of ghosts.
- The ＿＿ boy ran home.

### scenery　(n.) 風景
- Look at the beautiful ＿＿ !
- Low cloud hid the ＿＿ all morning.
- She painted the ＿＿ from the train window.
- The ＿＿ at Taroko Gorge (太魯閣) is beautiful.
- The ＿＿ changed completely after the tunnel.
- The ＿＿ in the mountains is amazing.
- We enjoyed the beautiful ＿＿ in Hualien.

### science　(n.) 科學
- Bill Nye (比爾奈) makes ＿＿ fun.
- He reads popular ＿＿ books for fun.
- I want to be a(n) ＿＿ teacher.
- The ＿＿ room smells of vinegar.
- We did an experiment in ＿＿ class.
- ＿＿ explains why the ice floats.
- ＿＿ is all around us.

### scientist　(n.) 科學家
- A ＿＿ from the university answered our letter.
- Dr. Banner (班納博士) is a(n) ＿＿ .
- Marie Curie was a great ＿＿ .
- One ＿＿ studied the same pond for years.
- She wants to be a ＿＿ like her aunt.
- The ＿＿ did many experiments.
- The ＿＿ studies the stars.

### scooter　(n.) 機車
- A ＿＿ uses far less fuel than a car.
- He bought a new ＿＿ .
- His ＿＿ would not start in the cold.
- Many people in Taiwan ride ＿＿ .
- My mom rides a(n) ＿＿ to work.
- She parked the ＿＿ under the big tree.
- Taiwan has more ＿＿ than many countries.

### sea　(n.) 海
- I live by the ＿＿ .
- Salt comes from the ＿＿ in this village.
- The Little Mermaid (小美人魚) lives under the ＿＿ .
- The ＿＿ is very blue today.
- The ＿＿ was calm enough for small boats.
- They swam in the warm ＿＿ at sunrise.
- We swam in the ＿＿ last summer.

### seafood　(n.) 海鮮
- A plate of grilled ＿＿ feeds two people.
- He cannot eat ＿＿ without feeling ill.
- I can't eat ＿＿ .
- I love ＿＿ like fish and shrimp.
- Keelung Night Market (基隆廟口) is famous for ＿＿ .
- Keelung is famous for its ＿＿ .
- That stall cooks ＿＿ over an open fire.

### season　(n.) 季節
- Cherry blossom ＿＿ in Japan is in spring.
- Each ＿＿ brings a different bird here.
- Mangoes are cheapest in their own ＿＿ .
- Spring, summer, fall, or winter? Which ＿＿ do you like best?
- Summer is the hottest ＿＿ .
- The rainy ＿＿ starts in late May.
- Winter is the coldest ＿＿ .

### seldom　(adv.) 很少
- He ＿＿ eats breakfast. He is always in a hurry.
- He ＿＿ eats out.
- I ＿＿ watch television during the school week.
- It ＿＿ snows in Taipei.
- My dad ＿＿ gets angry.
- Squidward (章魚哥) ＿＿ smiles.
- The two brothers ＿＿ agree on anything.

### selfish　(adj.) 自私的
- A ＿＿ choice can hurt the whole team.
- Don't be ＿＿ . Share your toys with others.
- He grew less ＿＿ after the trip.
- He is too ＿＿ to share.
- It was ＿＿ of you to eat all the cake.
- It was ＿＿ to take the last seat.
- The Grinch (鬼靈精) was ＿＿ at first.

### semester　(n.) 學期
- I have six subjects this ＿＿ .
- She changed classes in the second ＿＿ .
- The new ＿＿ starts in February.
- The whole ＿＿ passed very quickly.
- The ＿＿ ends in January.
- This ＿＿ has one extra exam week.
- We will have a new teacher next ＿＿ .

### sentence　(n.) 句子
- He rewrote the first ＿＿ four times.
- Make a(n) ＿＿ with this word.
- One long ＿＿ filled the whole page.
- Please read the first ＿＿ aloud.
- She read each ＿＿ aloud slowly.
- The first ＿＿ is wrong.
- Yoda (尤達大師) speaks in strange ＿＿ .

### serious　(adj.) 嚴重的；認真的
- Are you ＿＿ ? I can't believe it.
- Batman (蝙蝠俠) always looks ＿＿ .
- Don't laugh. This is ＿＿ .
- He has a(n) ＿＿ problem.
- He is serious ＿＿ learning the violin well.
- Mandy had a ＿＿ headache. She couldn't even sleep.
- Mr. Collins is very ＿＿ about his work.

### shark　(n.) 鯊魚
- A small ＿＿ swam past the diver.
- Jaws (大白鯊) is a movie about a big ＿＿ .
- People are afraid of ＿＿ .
- The ＿＿ is older than most trees.
- The ＿＿ swam near the boat.
- They filmed the ＿＿ from a safe cage.
- ＿＿ have very sharp teeth.

### sharp　(adj.) 尖銳的；整(點)
- Be careful with that ＿＿ knife.
- Be careful with the knife. It's very ＿＿ .
- Be careful. The knife is ＿＿ .
- He took a ＿＿ left turn.
- Linda was ＿＿ with me when I asked her for help.
- We'll meet at seven ＿＿ .
- Wolverine (金鋼狼) has ＿＿ claws.

### shelf　(n.) 架子
- He dusted every ＿＿ in the small shop.
- One ＿＿ broke under the full jars.
- Put the books back on the ＿＿ .
- The book is on the top ＿＿ .
- The top ＿＿ holds all the heavy books.
- There are many magic books on the ＿＿ in Hogwarts' library.
- There are many toys on the ＿＿ .

### shopkeeper　(n.) 店主
- Ollivander (奧利凡德) is the ＿＿ who sells wands.
- One kind ＿＿ let him pay the next day.
- She asked the ＿＿ about a smaller size.
- The friendly ＿＿ knows my name.
- The ＿＿ gave me some free candy.
- The ＿＿ opened the door ten minutes early.
- The ＿＿ opens the store at nine.

### shorts　(n.) 短褲
- Ash wears ＿＿ in the old Pokémon (寶可夢) cartoon.
- He played basketball in ＿＿ .
- He wore ＿＿ even on that cold morning.
- Her ＿＿ have a pocket on each side.
- It's hot. I'll wear ＿＿ today.
- These ＿＿ dry faster than long trousers.
- You can't wear ＿＿ to the temple.

### shy　(adj.) 害羞的
- A ＿＿ student may know the answer but never raise a hand.
- Don't be ＿＿ . Say hello.
- He was ＿＿ at first, but he became our best speaker.
- She is too shy ＿＿ sing in front of people.
- She is too ＿＿ to sing in front of people.
- Shizuka (靜香) is a little ＿＿ . She doesn't talk much to new people.
- The ＿＿ girl hid behind her mom.

### sick　(adj.) 生病的
- Baymax (杯麵) helps people when they are ＿＿ .
- Drinking cold water too fast can make you feel ＿＿ .
- He has been sick ＿＿ last Monday.
- He is ＿＿ in bed.
- I can't go to school because I'm ＿＿ .
- I feel ＿＿ . I want to go home.
- Three teachers were ＿＿ , so two classes were put together.

### sidewalk　(n.) 人行道
- Children drew with chalk on the wide ＿＿ .
- Don't ride your bike on the ＿＿ .
- Please walk on the ＿＿ , not in the road.
- Snow had covered the whole ＿＿ by morning.
- The ＿＿ is too narrow.
- Walk on the ＿＿ , not on the road.
- Workers repaired the broken ＿＿ in front of the bank.

### similar　(adj.) 相似的
- Mario (瑪利歐) and Luigi (路易吉) look ＿＿ .
- My bag is similar ＿＿ yours.
- My bag is ＿＿ to yours.
- My idea is similar ＿＿ yours.
- My idea is ＿＿ to yours.
- The two sisters look very ＿＿ .
- Your answer is similar ＿＿ mine.

### simple　(adj.) 簡單的
- A ＿＿ map would help more than words.
- Keep it ＿＿ .
- She cooks ＿＿ meals with few things.
- The answer was ＿＿ once he saw it.
- The rules of Uno are very ＿＿ .
- The rules of this game are ＿＿ .
- This is a(n) ＿＿ question.

### since　(prep.) 自從；(conj.) 自從；因為
- He hurt his knee last year and has walked carefully ＿＿ .
- Nothing has changed ＿＿ that cold morning.
- She has lived here ＿＿ nineteen ninety.
- She moved away last spring, and I have not called ＿＿ .
- ＿＿ everyone has arrived early, let us begin our class meeting.
- ＿＿ it is raining heavily outside, we should play games indoors.
- ＿＿ you are here, help me lift this.

### singer　(n.) 歌手
- He became a ＿＿ after years of practice.
- One ＿＿ performed without any music.
- She wants to be a pop ＿＿ .
- Taylor Swift (泰勒絲) is a famous American ＿＿ .
- The ＿＿ lost her voice before the show.
- The ＿＿ sang three songs.
- Who is your favorite ＿＿ ?

### size　(n.) 尺寸
- Do you have this shoe in a bigger ＿＿ ?
- Godzilla (哥吉拉) is the ＿＿ of a building.
- Please check the ＿＿ on the label before you buy it.
- The room is about the ＿＿ of our classroom.
- The two boxes are the same ＿＿ .
- What ＿＿ do you wear?
- What ＿＿ is this shirt?

### skill　(n.) 技能
- Cooking is a useful ＿＿ .
- He has good computer ＿＿ .
- He learned the ＿＿ from his grandmother.
- Naruto (火影忍者) practiced his ninja ＿＿ every day.
- One new ＿＿ a month adds up fast.
- Reading a map is a useful ＿＿ .
- Swimming is an important ＿＿ .

### skirt　(n.) 裙子
- Girls wear ＿＿ at our school.
- Her ＿＿ caught on the bicycle chain.
- Sailor Moon (美少女戰士) wears a short ＿＿ .
- She is wearing a long ＿＿ .
- She wore a plain grey ＿＿ to the concert.
- She wore a red ＿＿ .
- The long ＿＿ needed shortening before the show.

### slim　(adj.) 苗條的
- A ＿＿ chance is better than none.
- Barbie (芭比) is tall and ＿＿ .
- He eats less to stay ＿＿ .
- He stayed ＿＿ by walking everywhere.
- She exercises every day to stay ＿＿ .
- She is tall and ＿＿ .
- The ＿＿ book fitted into her pocket.

### slowly　(adv.) 慢慢地
- Flash (樹懶快俠) in Zootopia (動物方城市) talks very ＿＿ .
- He turned the key ＿＿ and listened.
- Please speak more ＿＿ .
- Read the question ＿＿ one more time.
- The old clock ticks ＿＿ in the hall.
- The old man walked ＿＿ .
- The turtle moved ＿＿ .

### smart　(adj.) 聰明的
- Dolphins are very ＿＿ animals.
- He is very ＿＿ . He gets full marks on every test.
- She looked ＿＿ in the plain dark suit.
- That was a ＿＿ way to save water.
- That was a(n) ＿＿ answer.
- The ＿＿ answer is not always the right one.
- Tony Stark (東尼史塔克) is very ＿＿ . He can build amazing machines.

### sneakers　(n.) 運動鞋
- He bought new ＿＿ for running.
- His white ＿＿ turned grey in the mud.
- Michael Jordan (喬丹) has his own ＿＿ .
- My ＿＿ are dirty.
- One pair of ＿＿ lasted him two years.
- She laced her ＿＿ before the long run.
- Wear your ＿＿ for P.E. class.

### snowy　(adj.) 下雪的
- A ＿＿ morning kept every bus late.
- Arendelle (艾倫戴爾) became ＿＿ in the middle of summer.
- It was a cold and ＿＿ day. We built a snowman.
- It's ＿＿ in Japan in winter.
- The ＿＿ field looked completely flat.
- They drove home on a ＿＿ mountain road.
- We drove on ＿＿ roads.

### soccer　(n.) 足球
- Do you play ＿＿ ?
- He plays ＿＿ on the beach at weekends.
- Her ＿＿ team trains before school.
- In ＿＿ , you can't touch the ball with your hands.
- Messi (梅西) is a(n) ＿＿ star.
- The ＿＿ ball rolled into the deep ditch.
- The ＿＿ game was exciting.

### society　(n.) 社會
- A fair ＿＿ protects its weakest members.
- He studies how ＿＿ treats older people.
- In The Hunger Games (飢餓遊戲), the ＿＿ is very unfair.
- Old people should be respected in our ＿＿ .
- Schools shape ＿＿ more than people think.
- We live in a modern ＿＿ .
- ＿＿ is changing quickly.

### sock　(n.) 襪子
- Dobby (多比) was free after he got a(n) ＿＿ .
- He wore a hole through his left ＿＿ .
- I can't find my other ＿＿ .
- My ＿＿ are wet.
- One ＿＿ went missing in the wash.
- Put on your ＿＿ and shoes.
- She knits one ＿＿ at a time.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
