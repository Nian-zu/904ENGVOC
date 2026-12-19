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

## 五、這一批要補的單字（第 5 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### health　(n.) 健康
- Eating fruit is good for your ＿＿ .
- Good ＿＿ is more important than money.
- He changed his diet to take care of his ＿＿ .
- His grandfather is still ＿＿ very good health.
- Popeye (大力水手) eats spinach for his ＿＿ and strength.
- Smoking is bad for your ＿＿ .
- Too little sleep is bad for a student's ＿＿ .

### healthy　(adj.) 健康的
- Beans and rice make a ＿＿ cheap meal.
- Eat more vegetables to stay ＿＿ .
- Fruit is ＿＿ food.
- Popeye (大力水手) eats spinach to stay ＿＿ .
- She has a(n) ＿＿ lifestyle.
- The old dog is still ＿＿ and active.
- Walking daily keeps her heart ＿＿ .

### heavy　(adj.) 重的；大量的
- It was cold outside. Samuel put on a ＿＿ coat and then went out.
- My schoolbag is very ＿＿ .
- The ＿＿ bag left red marks on her shoulder.
- There are twenty books in my bag. They are ＿＿ .
- This box is too ＿＿ for me.
- Thor's (雷神索爾) hammer is too ＿＿ for others to lift.
- We had ＿＿ rain last night.

### height　(n.) 身高；高度
- Ant-Man (蟻人) can change his ＿＿ .
- At that ＿＿ the air felt thin and cold.
- The nurse wrote down his ＿＿ and weight.
- The shelf is out of reach at this ＿＿ .
- The ＿＿ of the building is 500 meters.
- They are the same ＿＿ .
- What is your ＿＿ ? I'm 160 cm.

### helpful　(adj.) 有幫助的
- A map on the wall is ＿＿ for finding the right room.
- Her notes were ＿＿ when I missed two days of class.
- Siri and Google Assistant are ＿＿ for finding information.
- Thank you for your ＿＿ advice.
- The clerk was very ＿＿ . She answered all my questions.
- These short notes are helpful ＿＿ new students.
- This book is ＿＿ for beginners.

### hero　(n.) 英雄
- My dad is my ＿＿ .
- Spider-Man (蜘蛛人) is my favorite ＿＿ .
- The firefighter is a(n) ＿＿ . He saved the baby.
- The whole village treated the young doctor as a ＿＿ .
- The ＿＿ in the movie is brave and smart.
- The ＿＿ saved the city.
- You don't need a cape to be someone's ＿＿ .

### hill　(n.) 小山
- A small white house sits on that ＿＿ .
- From the ＿＿ you can see the whole bay.
- Jack and Jill went up the ＿＿ .
- Our school is on a(n) ＿＿ .
- She pushed her bicycle up the steep ＿＿ .
- There is a house on the ＿＿ .
- We walked up the ＿＿ .

### history　(n.) 歷史
- I like ＿＿ because I love old stories.
- I'm reading a(n) ＿＿ book.
- She reads ＿＿ books before she sleeps.
- Taiwan has a long ＿＿ .
- Taiwan's baseball team made ＿＿ in 2024.
- That building has a long and strange ＿＿ .
- The town's ＿＿ is painted on that wall.

### hit　(v.) 打；撞
- A falling branch can ＿＿ the roof during a storm.
- An earthquake ＿＿ the country last night.
- Don't ＿＿ your brother, Frank.
- He ＿＿ his head on the door.
- Ohtani Shohei (大谷翔平) ＿＿ many home runs last season.
- The ball ＿＿ the window last night.
- The typhoon ＿＿ Taiwan last week.

### hobby　(n.) 嗜好
- Building LEGO (樂高) is my brother's ＿＿ .
- Fishing is my dad's ＿＿ .
- Growing vegetables on the roof is her new ＿＿ .
- He turned his ＿＿ into a small business last year.
- My ＿＿ is collecting stamps.
- My ＿＿ is singing.
- What's your ＿＿ ?

### holiday　(n.) 假日
- Christmas is my favorite ＿＿ .
- She spent the whole ＿＿ in the garden.
- The Dragon Boat Festival (端午節) is a long ＿＿ in Taiwan.
- The long ＿＿ ended far too quickly.
- They close the shop on every public ＿＿ .
- We have a three-day ＿＿ next week.
- Where did you go for the ＿＿ ?

### homeroom　(n.) 導師時間
- Our ＿＿ teacher collects the forms.
- Our ＿＿ teacher is Ms. Lin.
- Our ＿＿ teacher is very nice.
- Our ＿＿ teacher showed us a Doraemon (哆啦A夢) movie.
- The notices are read aloud during ＿＿ .
- They vote for class leader during ＿＿ .
- We have ＿＿ at 7:30.

### homework　(n.) 功課
- Did you finish your ＿＿ ?
- He left his ＿＿ on the kitchen table.
- I have a lot of ＿＿ tonight.
- Nobita (大雄) never finishes his ＿＿ .
- She finishes her ＿＿ before dinner.
- The ＿＿ took longer than he expected.
- We have no ＿＿ today.

### honest　(adj.) 誠實的
- An ＿＿ answer is better than a clever excuse.
- Be honest ＿＿ your parents.
- Be ＿＿ with your parents.
- He is ＿＿ . He never tells lies.
- Pinocchio's (小木偶) nose grows when he isn't ＿＿ .
- The clerk was ＿＿ and returned the extra money.
- To be ＿＿ , I don't like it.

### hospital　(n.) 醫院
- Grey's Anatomy (實習醫生) is a TV show about doctors in a(n) ＿＿ .
- He drives his neighbor to the ＿＿ weekly.
- He is sick, so he is in the ＿＿ .
- He was taken to the ＿＿ after the accident.
- My aunt is a nurse at the ＿＿ .
- She was in the ＿＿ for only one night.
- The ＿＿ near the park has a new wing.

### however　(adv.) 然而
- He is rich. ＿＿ , he isn't happy.
- I like math. ＿＿ , I don't like English.
- I waited for him. ＿＿ , he didn't come.
- It was raining. ＿＿ , we still went out.
- Shrek (史瑞克) looks scary. ＿＿ , he is very kind.
- The test looked easy. ＿＿ , nobody finished it in time.
- We booked the tickets early. ＿＿ , the show was canceled.

### huge　(adj.) 巨大的
- A ＿＿ wave broke over the low wall.
- An elephant is a(n) ＿＿ animal.
- Godzilla (哥吉拉) is a(n) ＿＿ monster.
- The movie was a(n) ＿＿ success.
- The ＿＿ crowd filled every street nearby.
- They grew a ＿＿ pumpkin in one summer.
- They live in a(n) ＿＿ house.

### human　(n.) 人類；(adj.) 人類的
- A dog's nose is far better than a ＿＿ nose.
- Ariel (小美人魚) wanted to become ＿＿ .
- Machines are fast, but they still need ＿＿ help.
- No ＿＿ had ever walked on that quiet island.
- Only a ＿＿ can explain why the rule matters.
- The ＿＿ body needs water more than food.
- The ＿＿ heart has four parts.

### humorous　(adj.) 幽默的
- Deadpool (死侍) is very ＿＿ .
- He wrote a(n) ＿＿ story.
- His ＿＿ answer made the whole room laugh.
- My dad is ＿＿ . He tells funny jokes.
- Our teacher is ＿＿ . He always makes us laugh.
- She writes short ＿＿ stories about school.
- The teacher stayed ＿＿ even on hard days.

### hundred　(n.) 百
- A few ＿＿ people signed the letter to the city office.
- A(n) ＿＿ fans waited outside the hotel to see their favorite singer.
- Hundreds ＿＿ birds flew over the lake.
- The school spent three ＿＿ dollars on new basketballs.
- There are a(n) ＿＿ students in the hall.
- Two ＿＿ people came to the concert.
- ＿＿ of birds flew over the lake.

### hungry　(adj.) 飢餓的
- A ＿＿ dog waited quietly outside the restaurant door.
- After swimming for an hour, the children were very ＿＿ .
- Are you ＿＿ ? There's some cake in the fridge.
- I'm ＿＿ . Can I have a sandwich?
- I'm ＿＿ . Let's eat something.
- Snorlax (卡比獸) is always ＿＿ .
- The ＿＿ cat cried for food.

### hurt　(v.) 使受傷；疼痛
- Did you ＿＿ yourself?
- I fell down and ＿＿ my knee.
- Jack ＿＿ his leg when he played soccer last week.
- My head ＿＿ , so I took some medicine and went to sleep.
- My little brother fell off the chair and got ＿＿ .
- Tight shoes can ＿＿ your feet after a long walk.
- Watch out! You may ＿＿ your fingers.

### idea　(n.) 想法；主意
- Building a robot for the science fair is a cool ＿＿ .
- Going to the zoo is a good ＿＿ .
- He had no ＿＿ where the keys were.
- Her ＿＿ saved the class a lot of work.
- I have no ＿＿ where he is.
- One simple ＿＿ fixed the whole problem.
- That's a great ＿＿ !

### importance　(n.) 重要性
- Coco (可可夜總會) teaches the ＿＿ of family.
- Do you know the ＿＿ of sleep?
- He explained the ＿＿ of washing your hands.
- Never forget the ＿＿ of family.
- Nobody saw the ＿＿ of that small detail.
- Parents know the ＿＿ of education.
- The ＿＿ of sleep grows as exams get closer.

### important　(adj.) 重要的
- Choosing good friends is more ＿＿ than choosing good clothes.
- Family is the most ＿＿ thing in Coco (可可夜總會).
- Family is the most ＿＿ thing to me.
- It's ＿＿ to eat breakfast every day.
- The coach said practice was ＿＿ , not talent.
- This is a very ＿＿ test.
- Your own health is important ＿＿ your family.

### impossible　(adj.) 不可能的
- It's ＿＿ to finish this in one hour.
- It's ＿＿ to see stars in the city.
- Nothing is ＿＿ .
- Nothing is ＿＿ if you try.
- Reading two hundred pages in one night is almost ＿＿ .
- The door was locked, so it was ＿＿ to get inside.
- Tom Cruise (湯姆克魯斯) does ＿＿ things in Mission: Impossible (不可能的任務).

### income　(n.) 收入
- Extra ＿＿ from the stall paid for his books.
- Her monthly ＿＿ barely covers the rent.
- His ＿＿ is higher than mine.
- His ＿＿ is not enough for his family.
- Many families have a low ＿＿ .
- The family lives on one small ＿＿ .
- YouTubers can get a big ＿＿ from videos.

### indeed　(adv.) 確實
- A friend in need is a friend ＿＿ .
- He is ＿＿ a great player.
- His knowledge of insects is remarkable ＿＿ .
- It was ＿＿ a wonderful trip.
- Taiwan's baseball team was ＿＿ the best that year.
- Thank you very much ＿＿ .
- The old bridge was ＿＿ as dangerous as the news said.

### independent　(adj.) 獨立的
- Children should learn to be ＿＿ .
- Elsa (艾莎) is strong and ＿＿ .
- He runs a small ＿＿ bookshop downtown.
- She became more ＿＿ after moving away.
- She became ＿＿ at 18.
- She is ＿＿ and lives by herself.
- The cat is ＿＿ and rarely comes when called.

### information　(n.) 資訊
- I need some ＿＿ about the trip.
- She found the ＿＿ on the library website.
- Thanks for the ＿＿ .
- The sign gives no ＿＿ about opening hours.
- Too much ＿＿ made the choice harder.
- You can find more ＿＿ online.
- You can get ＿＿ about the typhoon on your phone.

### injury　(n.) 受傷
- He couldn't play because of a leg ＿＿ .
- He got a head ＿＿ in the accident.
- His knee ＿＿ kept him out all season.
- Ohtani (大谷翔平) had an arm ＿＿ in 2023.
- She returned to the team after a long ＿＿ .
- The player is out because of a(n) ＿＿ .
- The ＿＿ looked worse than it really was.

### insect　(n.) 昆蟲
- A butterfly is a beautiful ＿＿ .
- An ant is a kind of ＿＿ .
- Flik in A Bug's Life (蟲蟲危機) is a(n) ＿＿ .
- He collects every ＿＿ he finds in the yard.
- One small ＿＿ crawled across the warm page.
- That plant keeps most ＿＿ away.
- ＿＿ have six legs.

### instead　(adv.) 代替
- He didn't study. ＿＿ , he played games.
- I don't like tea. Can I have coffee ＿＿ ?
- Let's walk instead ＿＿ taking the bus.
- Let's walk ＿＿ of taking the bus.
- She didn't buy the red one. She chose the blue one ＿＿ .
- Shrek (史瑞克) wanted to be alone. ＿＿ , he got a talking donkey.
- The elevator was broken, so we took the stairs ＿＿ .

### interesting　(adj.) 有趣的
- He found the old maps surprisingly ＿＿ .
- He told us a(n) ＿＿ story.
- Nothing ＿＿ was written on that dusty board.
- She asked one ＿＿ question after another.
- The National Palace Museum (故宮) has many ＿＿ treasures.
- The trip was very ＿＿ .
- This book is really ＿＿ .

### invention　(n.) 發明(物)
- ChatGPT is an amazing ＿＿ .
- His small ＿＿ saved the class ten minutes.
- The light bulb is a great ＿＿ .
- The paper clip was a very simple ＿＿ .
- The phone is a useful ＿＿ .
- What is the best ＿＿ ever?
- Which ＿＿ changed daily life the most?

### invitation　(n.) 邀請
- Did you accept the ＿＿ ?
- Harry got a(n) ＿＿ to the Yule Ball (聖誕舞會).
- I got a(n) ＿＿ to her wedding.
- She wrote every ＿＿ by hand for her grandmother.
- Thank you for the ＿＿ to your party.
- The ＿＿ said to arrive before six in the evening.
- We got an invitation ＿＿ her birthday party.

### island　(n.) 島
- Green ＿＿ is famous for its sea.
- He lives ＿＿ a small island.
- Moana (海洋奇緣) lives on a small ＿＿ .
- Nobody has lived on that ＿＿ for fifty years.
- People on the ＿＿ go fishing.
- Taiwan is a(n) ＿＿ .
- The only way to reach the ＿＿ is by boat.

### jacket　(n.) 夾克
- He left his ＿＿ hanging on the chair.
- He wore a black ＿＿ .
- Marty McFly wore a red ＿＿ in Back to the Future (回到未來).
- One pocket of the ＿＿ had a hole.
- She zipped her thin ＿＿ against the wind.
- Take a(n) ＿＿ . It's windy outside.
- Take off your ＿＿ .

### journey　(n.) 旅程
- A long ＿＿ feels shorter with company.
- Have a safe ＿＿ !
- It was a long ＿＿ from Taipei to Paris.
- She wrote about the ＿＿ in a small notebook.
- The ＿＿ to Mordor (魔多) was long and dangerous.
- The ＿＿ took three buses and one boat.
- We had a long ＿＿ home.

### joy　(n.) 喜悅
- Her face showed real ＿＿ at the news.
- Joy (樂樂) in Inside Out (腦筋急轉彎) brings ＿＿ to Riley.
- She cried with ＿＿ .
- The baby brought great ＿＿ to the family.
- The children jumped for ＿＿ .
- There was ＿＿ in the whole village that night.
- Working in the garden brings him quiet ＿＿ .

### juice　(n.) 果汁
- He spilled ＿＿ across the clean table.
- I'd like a glass of apple ＿＿ .
- Popeye (大力水手) never drinks ＿＿ ; he eats spinach.
- She squeezed the ＿＿ from four ripe oranges.
- This ＿＿ has no sugar added at all.
- This ＿＿ is too sweet.
- Would you like some orange ＿＿ ?

### kilogram　(n.) 公斤
- I bought two ＿＿ of apples.
- I lost two ＿＿ last month.
- One ＿＿ of rice feeds them for two days.
- She bought half a ＿＿ of green beans.
- Snorlax (卡比獸) weighs 460 ＿＿ .
- The box weighs five ＿＿ .
- The puppy gained one ＿＿ in a month.

### kitchen　(n.) 廚房
- He fixed the leaking ＿＿ tap himself.
- Mom is cooking in the ＿＿ .
- Remy (料理鼠王) works in a restaurant ＿＿ .
- Something smells good in the ＿＿ .
- The ＿＿ window fogs up when she cooks.
- Their ＿＿ is small but very well ordered.
- We eat breakfast in the ＿＿ .

### kite　(n.) 風箏
- A strong wind lifted the ＿＿ over the roof.
- Charlie Brown (查理布朗) can never fly his ＿＿ .
- He made a ＿＿ from sticks and old cloth.
- He made a(n) ＿＿ by himself and flew it in the park.
- It's windy. Let's fly a(n) ＿＿ .
- The paper ＿＿ caught in the tall tree.
- The ＿＿ flew high in the sky.

### knee　(n.) 膝蓋
- He fell on his ＿＿ .
- He tore a hole in his trousers at the ＿＿ .
- His left ＿＿ aches in cold weather.
- I hurt my ＿＿ when I fell down.
- She rested her book on one ＿＿ .
- Spider-Man (蜘蛛人) hurt his ＿＿ when he fell.
- The water came up to my ＿＿ .

### knife　(n.) 刀子(複 knives)
- A blunt ＿＿ is more dangerous than a sharp one.
- Be careful! The ＿＿ is sharp.
- Cut the bread with a(n) ＿＿ .
- Cut the cake with a(n) ＿＿ .
- He opened the box with a small ＿＿ .
- She sharpened the bread ＿＿ before cutting.
- The chef cut the vegetables with a(n) ＿＿ .

### knowledge　(n.) 知識
- He has a lot of ＿＿ about birds.
- Her ＿＿ of old maps helped the museum a lot.
- Hermione (妙麗) has a lot of ＿＿ about magic.
- His knowledge ＿＿ insects really is amazing.
- Reading gives us ＿＿ .
- School gives you ＿＿ , but experience teaches you how to use it.
- ＿＿ is power.

### lake　(n.) 湖
- A narrow path runs ＿＿ the two old houses.
- Sun Moon ＿＿ (日月潭) is in Nantou (南投).
- Sun Moon ＿＿ is a famous place in Taiwan.
- The ＿＿ freezes every winter in that cold country.
- There are many fish in the ＿＿ .
- They walked around the ＿＿ before breakfast.
- We rowed a boat on the ＿＿ .

### language　(n.) 語言
- English is a world ＿＿ .
- How many ＿＿ can you speak?
- In Harry Potter (哈利波特), Harry can speak the snake ＿＿ .
- No single ＿＿ has a word for everything.
- She can speak four ＿＿ .
- She picked up the ＿＿ from her neighbors.
- Sign ＿＿ is taught in that school too.

### large　(adj.) 大的
- A blue whale is very ＿＿ .
- A ＿＿ crowd waited outside the gym.
- A(n) ＿＿ number of people came.
- He ordered the ＿＿ bowl, not the small one.
- Her room is ＿＿ enough for two desks.
- They live in a(n) ＿＿ house with a garden.
- This T-shirt is too ＿＿ for me.

### later　(adv.) 稍後
- He promised to explain everything ＿＿ that evening.
- I'll call you back ＿＿ .
- I'm busy now. Call me ＿＿ .
- See you ＿＿ .
- Ten years ＿＿ , the boy in the movie became a doctor.
- Three weeks ＿＿ , the letter finally arrived.
- Two days ＿＿ , he came home.

### laundry　(n.) 待洗衣物
- He does the ＿＿ every Sunday morning.
- I do the ＿＿ on Saturdays.
- Mom does the ＿＿ on Sunday.
- Put your dirty clothes in the ＿＿ basket.
- She hangs the ＿＿ on the sunny balcony.
- The ＿＿ basket was full again by Friday.
- There's a lot of ＿＿ to do.

### lawyer　(n.) 律師
- A free ＿＿ helped the family keep their home.
- Daredevil (夜魔俠) is a(n) ＿＿ in the daytime.
- He trained as a ＿＿ before becoming a teacher.
- Her father is a(n) ＿＿ .
- Her ＿＿ read the contract line by line.
- She wants to be a(n) ＿＿ and help people.
- You need a(n) ＿＿ to help you in court.

### lazy　(adj.) 懶惰的
- A ＿＿ afternoon by the window is all she wants.
- Calling someone ＿＿ is easier than understanding them.
- Don't be so ＿＿ . Get up and help me.
- Don't be ＿＿ . Do your homework.
- Garfield (加菲貓) is a(n) ＿＿ cat.
- He is too lazy ＿＿ clean his room.
- He is too ＿＿ to clean his room.

### least　(adj.) 最少的；(adv.) 最少地
- At ＿＿ say thank you.
- At ＿＿ three people saw the whole thing.
- He spent the ＿＿ time on the first question.
- This is the ＿＿ expensive bag in the shop.
- This is the ＿＿ expensive one.
- You need at ＿＿ three friends to play this board game.
- You should sleep at ＿＿ eight hours.

### lecture　(n.) 演講；講課
- I fell asleep during the ＿＿ .
- One short ＿＿ changed how he studies.
- Professor Binns (丙斯教授) gives boring ＿＿ .
- She took careful notes during the ＿＿ .
- The professor gave a(n) ＿＿ on history.
- The ＿＿ lasted two hours without a break.
- The ＿＿ was boring.

### lemon　(n.) 檸檬
- A ＿＿ tree grows beside their front door.
- Add some ＿＿ juice to the fish.
- I'd like tea with ＿＿ .
- Pikachu (皮卡丘) made a funny face after eating a(n) ＿＿ .
- She squeezed half a ＿＿ into the hot water.
- The tea tasted better with a slice of ＿＿ .
- This ＿＿ is very sour.

### lesson　(n.) 課；教訓
- Al has never taken any dancing ＿＿ , but he dances well.
- I take piano ＿＿ every week.
- I've learned my ＿＿ . I'll never do that again.
- Kung Fu Panda (功夫熊貓) learns a(n) ＿＿ about believing in himself.
- The accident taught the whole class an important ＿＿ .
- Today's ＿＿ is about animals.
- We have an English ＿＿ today.

### level　(n.) 程度；層級
- His English is at a very high ＿＿ .
- Mario (瑪利歐) jumped to the next ＿＿ .
- My English ＿＿ is better than last year.
- The floor is not ＿＿ in this old room.
- The noise ＿＿ in the hall dropped when the teacher walked in.
- The water ＿＿ rose after the heavy rain.
- We need ＿＿ ground for the tent.

### library　(n.) 圖書館
- Be quiet in the ＿＿ .
- Hermione (妙麗) spends hours in the ＿＿ .
- I borrowed three books from the ＿＿ .
- Our class meets in the ＿＿ every Friday afternoon.
- The library is closed ＿＿ the summer.
- The old ＿＿ keeps newspapers from a hundred years ago.
- The ＿＿ closes at eight.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
