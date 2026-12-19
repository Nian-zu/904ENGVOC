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

## 五、這一批要補的單字（第 7 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### ordinary　(adj.) 普通的
- An ＿＿ pencil works better than a pen here.
- He is a(n) ＿＿ student. He is not special in any way.
- It was an ＿＿ Tuesday until the storm came.
- It was just a(n) ＿＿ day.
- It was just a(n) ＿＿ weekend.
- Peter Parker looks like a(n) ＿＿ student.
- She turned ＿＿ cloth into something lovely.

### outside　(adv.) 在外面；(prep.) 在…外面
- He parked just ＿＿ the narrow gate.
- It is colder ＿＿ than the radio said.
- It's raining ＿＿ .
- It's sunny. Let's play ＿＿ .
- Kids play ＿＿ in the snow in Frozen (冰雪奇緣).
- The children waited ＿＿ until the bell rang.
- Wait for me ＿＿ .

### owner　(n.) 主人；擁有者
- Andy is the ＿＿ of Woody and Buzz in Toy Story (玩具總動員).
- Every ＿＿ must clean up after their pet.
- He is the ＿＿ of a coffee shop.
- She became the ＿＿ of the bakery last spring.
- The ＿＿ of the dog came to get it.
- The ＿＿ of the lost dog put up signs.
- Who is the ＿＿ of this bike?

### pain　(n.) 疼痛
- A warm towel eased the ＿＿ a little.
- I feel ＿＿ when I walk.
- I have a(n) ＿＿ in my back.
- Ouch! I felt ＿＿ when the bee stung me.
- She felt no ＿＿ until the next morning.
- The ＿＿ in his shoulder woke him up.
- The ＿＿ in my leg is getting worse.

### pair　(n.) 一雙；一對
- Dorothy wore a(n) ＿＿ of red shoes in The Wizard of Oz (綠野仙蹤).
- He keeps one ＿＿ of glasses at home and one at work.
- I bought a pair ＿＿ jeans.
- I bought a(n) ＿＿ of jeans.
- I need a new pair ＿＿ shoes.
- I need a new ＿＿ of shoes.
- Work in ＿＿ .

### parking　(n.) 停車
- He found ＿＿ two streets away.
- The ＿＿ lot behind the market is full.
- The ＿＿ lot is full.
- There is a(n) ＿＿ lot behind the building.
- There's no ＿＿ here.
- There's no ＿＿ near the night market.
- ＿＿ is free after seven in the evening.

### partner　(n.) 夥伴
- Batman's (蝙蝠俠) ＿＿ is Robin.
- Choose a ＿＿ before you start the task.
- Find a(n) ＿＿ and practice the dialogue.
- He is my tennis ＿＿ .
- He works better with a quiet ＿＿ .
- Her ＿＿ did most of the measuring.
- Work with your ＿＿ .

### passenger　(n.) 乘客
- All ＿＿ must wear seat belts.
- All ＿＿ on the Hogwarts Express (霍格華茲特快車) are students.
- Every ＿＿ must show a ticket.
- One ＿＿ left an umbrella on the seat.
- The bus has thirty ＿＿ .
- The last ＿＿ got off at the terminal.
- The ＿＿ got off the train.

### past　(n.) 過去；(prep.) 經過；超過
- Billy just walked ＿＿ us without saying hi.
- Don't think about the ＿＿ .
- Doraemon's (哆啦A夢) time machine can go to the ＿＿ .
- In the ＿＿ , not every child could go to school.
- In the ＿＿ , people wrote letters.
- It's twenty-five ＿＿ eleven.
- We walked ＿＿ the bank.

### patience　(n.) 耐心
- Fishing needs a lot of ＿＿ .
- His ＿＿ ran out after the third delay.
- I'm losing my ＿＿ .
- Teaching kids takes a lot of ＿＿ .
- Teaching small children takes real ＿＿ .
- You need ＿＿ to teach kids.
- ＿＿ matters more than speed in this work.

### pencil　(n.) 鉛筆
- A short ＿＿ is still better than none.
- His ＿＿ broke in the middle of the test.
- I need to write something. Do you have a(n) ＿＿ ?
- My ＿＿ is broken.
- She sharpened every ＿＿ in the box.
- Write your answers with a(n) ＿＿ on the CAP (國中會考) answer sheet.
- Write your name with a(n) ＿＿ .

### perfect　(adj.) 完美的
- Hermione (妙麗) got a(n) ＿＿ score on her test.
- Nobody expects a ＿＿ first attempt.
- Nobody is ＿＿ .
- She drew a ＿＿ circle on the board.
- The weather is ＿＿ for a picnic.
- The weather was ＿＿ for a long walk.
- Your English is ＿＿ !

### perhaps　(adv.) 也許
- The key is not here. ＿＿ your brother took it.
- ＿＿ Doraemon (哆啦A夢) will come from the future one day.
- ＿＿ it will rain.
- ＿＿ it will snow tomorrow.
- ＿＿ she is sick today.
- ＿＿ the letter was sent to the wrong address.
- ＿＿ we should ask the teacher.

### personal　(adj.) 個人的
- Don't ask ＿＿ questions.
- Don't share your ＿＿ information online.
- Each student wrote a ＿＿ note to the retiring teacher.
- Please do not read my ＿＿ letters.
- She keeps her ＿＿ things in this small box.
- That is a ＿＿ question, and he may not answer.
- This is my ＿＿ opinion.

### photo　(n.) 照片
- Can you take a(n) ＿＿ of us?
- He took one ＿＿ and put the camera away.
- Her ＿＿ appeared in the school paper.
- I like this ＿＿ of you.
- Let's take a(n) ＿＿ together.
- Many tourists take ＿＿ in front of Taipei 101.
- The old ＿＿ had faded to pale brown.

### physical　(adj.) 身體的
- He had a full ＿＿ check before the trip.
- Running is good for your ＿＿ health.
- The Hulk (綠巨人浩克) has great ＿＿ strength.
- The job needs ＿＿ strength, not speed.
- We have ＿＿ education on Mondays.
- ＿＿ exercise is good for kids.
- ＿＿ work tires him less than sitting still.

### piano　(n.) 鋼琴
- I have ＿＿ lessons on Mondays.
- Lang Lang (郎朗) plays the ＿＿ beautifully.
- She plays the ＿＿ very well.
- She practiced the ＿＿ for an hour.
- The old ＿＿ needs tuning again.
- There's a(n) ＿＿ in the music room.
- Two men carried the ＿＿ up the stairs.

### picnic　(n.) 野餐
- Let's bring some sandwiches for the ＿＿ .
- Let's have a(n) ＿＿ in the park.
- Rain moved the ＿＿ into the garage.
- The class ＿＿ happens every June.
- They packed cold noodles for the ＿＿ .
- We had a(n) ＿＿ by the river.
- Yogi Bear (瑜伽熊) loves to steal ＿＿ baskets.

### planet　(n.) 行星
- He can name every ＿＿ in order.
- How many ＿＿ are there?
- Mars is the red ＿＿ .
- Our ＿＿ is warming faster than expected.
- Superman (超人) came from the ＿＿ Krypton.
- The earth is our home ＿＿ .
- This ＿＿ has two small moons.

### plastic　(n.) 塑膠；(adj.) 塑膠的
- Don't use ＿＿ straws.
- Don't use ＿＿ straws. They hurt sea turtles.
- She avoids ＿＿ bags at the market.
- The toy is made of ＿＿ .
- The ＿＿ bottle cracked in the cold.
- This chair is ＿＿ but very strong.
- This cup is made of ＿＿ .

### plate　(n.) 盤子
- An earthquake happens when two ＿＿ push into each other.
- Clean your ＿＿ .
- He broke a(n) ＿＿ .
- He washed every ＿＿ before his parents came home.
- Put the cake on the ＿＿ .
- Remy (料理鼠王) put the food on a(n) ＿＿ .
- There's a lot of food on your ＿＿ .

### player　(n.) 球員；選手
- Each team has five ＿＿ .
- Every ＿＿ shook hands after the match.
- He is a famous baseball ＿＿ .
- He is the best ＿＿ on our team.
- Ohtani (大谷翔平) is a(n) ＿＿ who can hit and pitch.
- One ＿＿ twisted an ankle in the first half.
- The tallest ＿＿ guarded the basket.

### playground　(n.) 操場
- Children run across the ＿＿ at break.
- Kids played on the ＿＿ after school.
- The children are playing on the ＿＿ .
- The kids are running on the ＿＿ .
- The ＿＿ floods badly after heavy rain.
- There is a big ＿＿ in our school.
- They painted new lines on the ＿＿ .

### pocket　(n.) 口袋
- Doraemon (哆啦A夢) takes tools out of his magic ＿＿ .
- He put his phone in his ＿＿ .
- How much ＿＿ money do you get every month?
- I have only ten dollars in my ＿＿ .
- My jacket has two ＿＿ .
- Please take everything out of your ＿＿ , and put it on the table.
- The girl took out some candy from her ＿＿ .

### police　(n.) 警察
- Ask a(n) ＿＿ officer for help.
- Call the ＿＿ ! Someone stole my bike.
- Judy Hopps (茱蒂) is a(n) ＿＿ officer in Zootopia (動物方城市).
- She called the ＿＿ about the broken window.
- The ＿＿ caught the thief.
- The ＿＿ closed the road for two hours.
- Two ＿＿ officers stood at the crosswalk.

### polite　(adj.) 有禮貌的
- A ＿＿ answer can end an argument before it starts.
- Always be polite ＿＿ the restaurant servers.
- He is always ＿＿ to old people.
- It's not ＿＿ to point at people.
- It's ＿＿ to say "thank you."
- Paddington Bear (柏靈頓熊) is always ＿＿ .
- Please be polite ＿＿ the guests.

### pollution　(n.) 汙染
- Air ＿＿ gets worse during the dry season.
- Air ＿＿ is bad for our health.
- Cars cause air ＿＿ .
- Fewer cars would cut the ＿＿ here.
- In WALL-E (瓦力), ＿＿ made Earth a mess.
- The river ＿＿ killed most of the fish.
- ＿＿ is a big problem in the city.

### popular　(adj.) 受歡迎的
- Baseball is very ＿＿ in Taiwan. Many people love it.
- Bubble tea is ＿＿ all over the world.
- Everyone likes her. She is the most ＿＿ girl in our class.
- Night markets became ＿＿ with visitors from other countries.
- That song is popular ＿＿ younger students.
- This song is very popular ＿＿ teenagers.
- This song is very ＿＿ with teenagers.

### pork　(n.) 豬肉
- Braised ＿＿ rice (滷肉飯) is a popular Taiwanese food.
- Muslims don't eat ＿＿ .
- She fried the ＿＿ with garlic and ginger.
- The price of ＿＿ rose after the typhoon.
- This dish is made with ＿＿ .
- This dumpling has no ＿＿ inside.
- We had ＿＿ for dinner.

### positive　(adj.) 正面的；積極的
- He always looks for the ＿＿ side.
- Her ＿＿ attitude kept the group going.
- Joy (樂樂) is always ＿＿ .
- Stay ＿＿ !
- The test result was ＿＿ , so he rested.
- The test result was ＿＿ .
- Try to think ＿＿ when things go wrong.

### possible　(adj.) 可能的
- Come as soon as ＿＿ .
- Is it ＿＿ to change my seat?
- Is it ＿＿ to change the date?
- Is it ＿＿ to finish this today?
- It is ＿＿ to finish this before noon.
- She found the only ＿＿ way across.
- With Doraemon's (哆啦A夢) tools, anything is ＿＿ .

### postcard　(n.) 明信片
- He sent a ＿＿ from every city.
- I sent a(n) ＿＿ from Paris.
- I sent a(n) ＿＿ from Tokyo to my grandma.
- I sent a(n) ＿＿ to my friend from Japan.
- She keeps every ＿＿ in a shoebox.
- The ＿＿ took three weeks to arrive.
- There is a beautiful picture on the ＿＿ .

### price　(n.) 價格
- Giving up his job was a small ＿＿ to pay for his health.
- Kids over six have to pay full ＿＿ for a ticket.
- The price ＿＿ these leather shoes is too high.
- The ＿＿ is too high.
- The ＿＿ of the new iPhone is very high.
- The ＿＿ of this bag is too high.
- What's the ＿＿ of this book?

### principal　(n.) 校長
- Dumbledore (鄧不利多) is the ＿＿ of Hogwarts.
- Our ＿＿ is very kind.
- Our ＿＿ knows every student by name.
- She met the ＿＿ about the new club.
- The ＿＿ gave a speech this morning.
- The ＿＿ is talking to the students.
- The ＿＿ spoke for only five minutes.

### private　(adj.) 私人的
- Bruce Wayne (布魯斯韋恩) has a(n) ＿＿ jet.
- He asked for a ＿＿ word with her.
- Her ＿＿ notes are none of our business.
- She goes to a(n) ＿＿ school.
- This is a ＿＿ road, not a public one.
- This is a(n) ＿＿ beach. You can't swim here.
- This is my ＿＿ room.

### prize　(n.) 獎品
- Coco (可可夜總會) won a(n) ＿＿ for best animated movie.
- He won a(n) ＿＿ for his story.
- She won first ＿＿ in the contest.
- She won no ＿＿ but learned a lot.
- The first ＿＿ is a new bike.
- The first ＿＿ was a brand new bicycle.
- They shared the ＿＿ money equally.

### probably　(adv.) 很可能
- He is ＿＿ at home now.
- He will ＿＿ come.
- It will ＿＿ be sunny tomorrow.
- It will ＿＿ rain tonight.
- She knows this city well and can ＿＿ find the way.
- The Avengers (復仇者聯盟) will ＿＿ win in the end.
- The shop is dark inside, so it is ＿＿ closed.

### problem　(n.) 問題
- If you have any ＿＿ , ask me.
- Math is not a(n) ＿＿ for him.
- Mr. Bean (豆豆先生) always has ＿＿ , but he solves them in funny ways.
- No ＿＿ .
- The real ＿＿ was not the price but the time.
- What is the problem ＿＿ this old printer?
- What's the ＿＿ with your phone?

### product　(n.) 產品
- Every ＿＿ here is made by hand.
- He tested the ＿＿ before buying it.
- The iPhone is Apple's most famous ＿＿ .
- The new ＿＿ sold out in two days.
- The store sells many kinds of ＿＿ .
- This company makes high-quality ＿＿ .
- This ＿＿ is made in Taiwan.

### progress　(n.) 進步
- Her ＿＿ in maths surprised the teacher.
- Po (阿波) made great ＿＿ in kung fu.
- The chart shows one month of ＿＿ .
- They made slow but steady ＿＿ .
- We made little ＿＿ today.
- You've made great ＿＿ in English.
- Your English is making good ＿＿ .

### proud　(adj.) 驕傲的
- Her parents are very proud ＿＿ her.
- I'm proud ＿＿ my team.
- I'm ＿＿ of my team.
- My parents are proud ＿＿ me.
- My parents are ＿＿ of me.
- She was ＿＿ to win the prize.
- Taiwan was ＿＿ of its baseball team in 2024.

### public　(adj.) 公共的
- Don't smoke in ＿＿ places.
- I called my friend from a ＿＿ telephone.
- Take ＿＿ transportation to save energy.
- The city built a ＿＿ pool next to the old school.
- The palace is now open to the ＿＿ .
- This is a(n) ＿＿ park.
- You can't smoke in ＿＿ places in Taiwan.

### pumpkin　(n.) 南瓜
- Cinderella's (仙杜瑞拉) coach was made from a(n) ＿＿ .
- Cinderella's coach was made from a(n) ＿＿ .
- He carved a funny face into the ＿＿ .
- She made warm ＿＿ soup for the cold evening.
- They grew one huge ＿＿ in the school garden.
- We grew a big ＿＿ .
- We make lanterns from ＿＿ on Halloween.

### puppy　(n.) 小狗
- 101 Dalmatians (101忠狗) is about many ＿＿ .
- I found a box of ＿＿ by the road last night.
- Our dog had three ＿＿ .
- The little boy is giving the ＿＿ some water.
- The ＿＿ chewed one of my shoes while I was out.
- The ＿＿ is playing with a ball.
- We got a(n) ＿＿ for my birthday.

### purpose　(n.) 目的
- He broke the window on ＿＿ .
- One clear ＿＿ makes planning easier.
- She asked about the ＿＿ of the trip.
- The ＿＿ of the meeting was never clear.
- What is the ＿＿ of this meeting?
- What's the ＿＿ of the Avengers (復仇者聯盟)? To save the world!
- What's the ＿＿ of your trip?

### quality　(n.) 品質
- Low ＿＿ paper tears in the printer.
- Taiwan's bubble tea is of high ＿＿ .
- The ＿＿ of the air is bad today.
- The ＿＿ of the cloth was surprisingly good.
- These shoes are cheap, but the ＿＿ is bad.
- They care about ＿＿ more than price.
- This store sells high- ＿＿ clothes.

### quiet　(adj.) 安靜的
- Be ＿＿ ! I'm on the phone.
- Be ＿＿ ! The baby is sleeping.
- Be ＿＿ in A Quiet Place (噤界), or the monsters will find you.
- Please be ＿＿ in the library.
- Please keep quiet ＿＿ the whole test.
- The library is ＿＿ . Nobody is talking.
- The street becomes ＿＿ after the night market closes.

### quite　(adv.) 相當
- He is ＿＿ tall for his age.
- He walked ＿＿ slowly up the hill.
- I'm not ＿＿ sure.
- It is ＿＿ late to call them now.
- The new Pokémon (寶可夢) game is ＿＿ fun.
- The soup was ＿＿ salty for her taste.
- The test was ＿＿ easy.

### quiz　(n.) 小考
- I did well on today's English ＿＿ .
- I got full marks on the ＿＿ .
- I spent all of lunch studying for the history ＿＿ .
- The teacher gives a short ＿＿ before every new lesson.
- We had a pop ＿＿ on Doraemon (哆啦A夢) words.
- We had a surprise ＿＿ today.
- We have a short English ＿＿ every day.

### radio　(n.) 收音機；廣播
- Bumblebee (大黃蜂) talks with songs from the ＿＿ .
- Dad listens to the ＿＿ in the car.
- He listens to the ＿＿ while he cooks.
- I heard the song on the ＿＿ .
- She turned the ＿＿ down a little.
- The old ＿＿ only gets one station now.
- Turn on the ＿＿ .

### rainbow　(n.) 彩虹
- A full ＿＿ appeared over the wet field.
- A(n) ＿＿ has seven colors.
- Look! There's a(n) ＿＿ in the sky.
- Mario Kart (瑪利歐賽車) has a famous track called ＿＿ Road.
- She painted a ＿＿ across the whole wall.
- The ＿＿ faded within a few minutes.
- We saw a(n) ＿＿ after the rain.

### rainy　(adj.) 下雨的
- He keeps a book for ＿＿ afternoons.
- I don't like the ＿＿ season.
- I stay at home on ＿＿ days.
- It's ＿＿ today. Take an umbrella.
- The ＿＿ season lasts about six weeks.
- They cancelled the match on that ＿＿ day.
- Totoro (龍貓) stood at the bus stop on a(n) ＿＿ night.

### rapid　(adj.) 快速的
- AI is developing at a(n) ＿＿ speed.
- He made a ＿＿ recovery after the surgery.
- He made ＿＿ progress in English.
- The city has seen ＿＿ changes.
- The ＿＿ change in weather caught us out.
- There was a(n) ＿＿ change in the weather.
- ＿＿ growth filled the pond with weeds.

### real　(adj.) 真的
- Is that a ＿＿ pearl or a glass one?
- Is that your ＿＿ name?
- Is this a(n) ＿＿ diamond?
- Pinocchio (小木偶) wanted to be a(n) ＿＿ boy.
- She felt ＿＿ relief when the call ended.
- The ＿＿ reason came out much later.
- The ＿＿ reason is that he was sick.

### reason　(n.) 理由
- She had every reason ＿＿ feel proud today.
- Tell me the ＿＿ .
- There is no ＿＿ to worry.
- What is the real reason ＿＿ this long delay?
- What's the reason ＿＿ being late?
- What's the ＿＿ Nobita (大雄) is always late?
- What's the ＿＿ for being late?

### recent　(adj.) 最近的
- A ＿＿ storm damaged the old roof.
- AI has changed a lot in ＿＿ years.
- His ＿＿ work is much stronger than before.
- In ＿＿ years, more people ride bikes.
- Prices have gone up in ＿＿ years.
- She read three ＿＿ articles on the topic.
- This is a(n) ＿＿ photo of me.

### refrigerator　(n.) 冰箱
- Ian put the milk in the ＿＿ after he got home.
- Keep the cake in the ＿＿ .
- Put the milk in the ＿＿ .
- The food in the ＿＿ went bad during the power outage.
- The ＿＿ was empty except for one bottle of water.
- There's no food in the ＿＿ .
- We bought a bigger ＿＿ because our family grew.

### regular　(adj.) 規律的
- Captain America (美國隊長) does ＿＿ exercise.
- Get ＿＿ exercise.
- He is a(n) ＿＿ customer here.
- He keeps a ＿＿ bedtime even at weekends.
- The bus runs on a ＿＿ twenty-minute gap.
- ＿＿ exercise keeps you healthy.
- ＿＿ practice matters more than long practice.

### relationship　(n.) 關係
- A good ＿＿ needs time and honesty.
- He studies the ＿＿ between sleep and marks.
- How is your ＿＿ with your parents?
- She has a good ＿＿ with her sister.
- Their working ＿＿ improved after one talk.
- They have a close ＿＿ .
- Woody (胡迪) and Buzz (巴斯) have a great ＿＿ .

### relative　(n.) 親戚
- All my ＿＿ came to the wedding.
- Every ＿＿ brought one dish to share.
- He is a(n) ＿＿ of mine.
- One ＿＿ travelled from the south for it.
- She has no ＿＿ living in this city.
- Spider-Man's (蜘蛛人) Aunt May is his only ＿＿ .
- We visit our ＿＿ during Chinese New Year.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
