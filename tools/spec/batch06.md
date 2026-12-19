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

## 五、這一批要補的單字（第 6 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### light　(n.) 光；燈；(adj.) 輕的；明亮的
- It's dark. Turn on the ＿＿ .
- Lisa likes to wear this ＿＿ summer dress.
- My mom left a ＿＿ on in the kitchen.
- The traffic ＿＿ is red. Stop!
- The whole sky lit ＿＿ at midnight.
- This bag is very ＿＿ . It's easy to carry.
- Tinker Bell (小叮噹仙子) is small and gives off ＿＿ .

### likely　(adj.) 可能的
- A quiet student is ＿＿ to be a careful listener.
- It is likely ＿＿ rain this afternoon.
- It is ＿＿ to rain this afternoon.
- It's ＿＿ that he forgot.
- The team is likely ＿＿ win the game.
- The team is ＿＿ to win the game.
- With AI (人工智慧) robots, our homework is ＿＿ to change.

### lion　(n.) 獅子
- A stone ＿＿ stands at each side of the temple gate.
- Simba (辛巴) is a(n) ＿＿ in The Lion King (獅子王).
- The ＿＿ at the zoo slept all afternoon in the shade.
- The ＿＿ is called the king of animals.
- The ＿＿ is the king of animals.
- The ＿＿ roared loudly.
- ＿＿ live in Africa.

### lip　(n.) 嘴唇
- He bit his ＿＿ and said nothing.
- Her ＿＿ are red because she ate chili.
- Mick Jagger is famous for his big ＿＿ .
- My ＿＿ are dry in winter.
- She put on some ＿＿ balm.
- She read the words without moving her ＿＿ .
- The cold wind cracked her lower ＿＿ .

### local　(adj.) 當地的
- A ＿＿ guide showed us the hidden path.
- Ask a(n) ＿＿ person for directions.
- Every ＿＿ shop joined the clean-up day.
- He works at a(n) ＿＿ bank.
- Let's try some ＿＿ food in Tainan.
- The ＿＿ market opens before sunrise.
- Try the ＿＿ food when you visit Tainan.

### lonely　(adj.) 寂寞的
- Don't feel ＿＿ . I'm here.
- He feels ＿＿ because he has no friends here.
- He felt ＿＿ during his first week abroad.
- One ＿＿ house stood at the end of the road.
- She calls her grandmother so she is less ＿＿ .
- The old man lives a(n) ＿＿ life.
- WALL-E (瓦力) felt ＿＿ on Earth.

### lot　(n.) 許多
- I learned a(n) ＿＿ from this book.
- Luffy (魯夫) eats a(n) ＿＿ of meat.
- She spends a ＿＿ of time helping her little brother.
- Thanks a(n) ＿＿ !
- There are a lot ＿＿ people in the park.
- There are a(n) ＿＿ of people in the park.
- We learned a ＿＿ about teamwork during the contest.

### luckily　(adv.) 幸運地
- The bus was late. ＿＿ , so was my friend.
- ＿＿ , I found my wallet.
- ＿＿ , Spider-Man (蜘蛛人) caught the falling bus.
- ＿＿ , no one was hurt.
- ＿＿ , nobody was hurt in the accident.
- ＿＿ , someone found my notebook and returned it.
- ＿＿ , the rain stopped before the game.

### lucky　(adj.) 幸運的
- Red is considered a ＿＿ color in many Asian countries.
- Seven is my ＿＿ number.
- She felt ＿＿ to sit next to the window on the long flight.
- We were ＿＿ to get the last tickets.
- You are ＿＿ if you catch a shiny Pokémon (色違寶可夢).
- You are ＿＿ to have such good friends.
- You won the game again? You're so ＿＿ .

### luggage　(n.) 行李
- Don't forget your ＿＿ at the airport.
- Don't leave your ＿＿ alone.
- He left his ＿＿ beside the ticket machine.
- How much ＿＿ do you have?
- She packed light ＿＿ for the short trip.
- Their ＿＿ arrived two days after they did.
- We have too much ＿＿ .

### machine　(n.) 機器
- Can you use this ＿＿ ?
- Could you get me a bottle of black tea from the drink ＿＿ ?
- Doraemon (哆啦A夢) has a time ＿＿ in Nobita's desk.
- Remember to put your dirty clothes in the washing ＿＿ .
- The old ＿＿ at the back of the factory still works.
- The washing ＿＿ is broken.
- This ＿＿ sells cold drinks.

### magazine　(n.) 雜誌
- He reads one ＿＿ article every night.
- I bought a(n) ＿＿ about cars.
- She cut a picture from the old ＿＿ .
- She is reading a fashion ＿＿ .
- She reads ＿＿ on the train.
- The ＿＿ comes out on the first Monday.
- Time ＿＿ chose Taylor Swift (泰勒絲) as Person of the Year in 2023.

### main　(adj.) 主要的
- Follow the ＿＿ road until the bridge.
- Harry is the ＿＿ character of the story.
- Rice is our ＿＿ food.
- Rice is the ＿＿ crop in that valley.
- The ＿＿ reason was simply the cost.
- The ＿＿ street is very busy.
- What is the ＿＿ idea of this story?

### manager　(n.) 經理
- He asked the ＿＿ for one more week.
- I'd like to speak to the ＿＿ .
- She is the ＿＿ of the hotel.
- She was promoted to ＿＿ after three years.
- Taiwan's baseball team ＿＿ Tseng Hao-ju (曾豪駒) was very happy.
- The ＿＿ apologized and brought a fresh plate.
- The ＿＿ said sorry to us.

### mango　(n.) 芒果
- He bought a ＿＿ that was still a little green.
- I want a(n) ＿＿ ice.
- She cut the ripe ＿＿ into thick yellow slices.
- Taiwan's ＿＿ shaved ice is famous.
- The ＿＿ tree behind our house is very old.
- They dried the ＿＿ slices in the sun for three days.
- This juice is made from one whole ＿＿ .

### map　(n.) 地圖
- Can you show me on the ＿＿ ?
- He drew a rough ＿＿ on the back of a receipt.
- I bought a(n) ＿＿ of Taipei.
- Let's check the ＿＿ . I think we are lost.
- She folded the ＿＿ and put it away.
- The Marauder's ＿＿ (劫盜地圖) shows where everyone is.
- The old ＿＿ showed a road that no longer exists.

### market　(n.) 市場
- Mom buys fish at the ＿＿ .
- She sells her vegetables at the morning ＿＿ .
- Shilin Night ＿＿ (士林夜市) is full of tourists.
- That old ＿＿ moved to a new street.
- The night ＿＿ fills up right after six.
- There is a fish ＿＿ near my home.
- We went to the night ＿＿ last night.

### material　(n.) 材料
- Iron Man's (鋼鐵人) suit is made of a special ＿＿ .
- The ＿＿ costs less than the labor.
- They collected ＿＿ for the stage set.
- This ＿＿ keeps the rain out completely.
- We need some ＿＿ for the project.
- What ＿＿ is this bag made of?
- Wood is a common building ＿＿ .

### maybe　(adv.) 或許
- "Will you come?" " ＿＿ ."
- I can't find my keys. ＿＿ I left them in the car.
- ＿＿ Doraemon's (哆啦A夢) tools will be real one day.
- ＿＿ he is at home now.
- ＿＿ he is right.
- ＿＿ we should take the train instead of waiting for the bus.
- ＿＿ you're right.

### meal　(n.) 一餐
- A hot ＿＿ costs almost nothing at that stall.
- Breakfast is the most important ＿＿ of the day.
- Don't skip ＿＿ .
- He cooks the evening ＿＿ for the whole family.
- In Spirited Away (神隱少女), Chihiro's parents ate a big ＿＿ and became pigs.
- The first ＿＿ of the day matters most.
- We had a big ＿＿ on New Year's Eve.

### media　(n.) 媒體
- Local ＿＿ paid little attention to the vote.
- She studies how the ＿＿ choose their words.
- Social ＿＿ is popular with teenagers.
- Social ＿＿ like Instagram is popular with teens.
- The ＿＿ reported the news quickly.
- The ＿＿ reported the story within an hour.
- Young people get news from social ＿＿ .

### member　(n.) 成員
- Every member ＿＿ my family likes dogs.
- Every ＿＿ of my family likes dogs.
- He is a member ＿＿ the school band.
- He is a(n) ＿＿ of the school band.
- Hermione (妙麗) is a(n) ＿＿ of Gryffindor (葛來分多).
- How many ＿＿ are in your club?
- She is a member ＿＿ the school swimming club.

### menu　(n.) 菜單
- Can I see the ＿＿ , please?
- Can I see the ＿＿ ?
- Everything on the ＿＿ costs less before noon.
- The new ＿＿ has three dishes without meat.
- The waiter brought us the ＿＿ .
- The ＿＿ at the Krusty Krab (蟹堡王) has Krabby Patties.
- There's no beef on the ＿＿ .

### message　(n.) 訊息
- Can I take a(n) ＿＿ ?
- Elliott got a(n) ＿＿ from E.T. (外星人).
- He read the ＿＿ twice before replying.
- I got your ＿＿ .
- She left a short ＿＿ on his desk.
- She left a(n) ＿＿ for you.
- The ＿＿ never reached the right person.

### meter　(n.) 公尺
- Stand one ＿＿ behind the yellow line.
- Taipei 101 is about 508 ＿＿ tall.
- The pool is 50 ＿＿ long.
- The river is 200 ＿＿ wide.
- The rope was just one ＿＿ too short.
- The tree is ten ＿＿ tall.
- The water rose half a ＿＿ overnight.

### midnight　(n.) 半夜
- A loud noise woke him just after ＿＿ .
- Cinderella (仙杜瑞拉) had to go home at ＿＿ .
- Don't stay up until ＿＿ .
- He studied until ＿＿ .
- She finished the whole report by ＿＿ .
- The party ended at ＿＿ .
- The shop stays open until ＿＿ on Fridays.

### million　(n.) 百萬
- One in a ＿＿ chance still means a chance.
- Taiwan has about 23 ＿＿ people.
- The bridge cost several ＿＿ to build.
- The city has over two ＿＿ people now.
- The house costs ten ＿＿ dollars.
- The new Pokémon (寶可夢) game sold over a(n) ＿＿ copies in its first week.
- ＿＿ of people use this app.

### minute　(n.) 分鐘
- Give me one more ＿＿ to finish this.
- She was ready in under a ＿＿ .
- The bus comes every ten ＿＿ .
- The bus leaves every twenty ＿＿ .
- The pizza arrived in thirty ＿＿ .
- There are sixty seconds in a(n) ＿＿ .
- Wait a(n) ＿＿ !

### mistake　(n.) 錯誤
- Admitting a ＿＿ early saves everyone a lot of time.
- Dory (多莉) makes many funny ＿＿ .
- Everyone makes ＿＿ .
- I mistook him ＿＿ his older brother.
- She took my umbrella ＿＿ mistake.
- Sorry, I made a(n) ＿＿ .
- There are three ＿＿ in this sentence.

### modern　(adj.) 現代的
- I like ＿＿ music.
- She prefers ＿＿ furniture to antique pieces.
- Taipei 101 is a(n) ＿＿ building.
- Taipei is a(n) ＿＿ city with tall new buildings and fast trains.
- The ＿＿ building looks odd beside the temple.
- This is a(n) ＿＿ building with glass walls.
- ＿＿ trains are quieter than the old ones.

### moment　(n.) 片刻
- At the ＿＿ , he is busy.
- For a ＿＿ nobody in the room said anything.
- Just a(n) ＿＿ , please.
- Please wait a(n) ＿＿ .
- That was the ＿＿ he decided to become a teacher.
- The ＿＿ Taiwan won, everyone jumped up.
- Wait a(n) ＿＿ .

### monkey　(n.) 猴子
- A young ＿＿ took the fruit from his hand.
- Don't feed the ＿＿ .
- One clever ＿＿ opened the metal lid.
- Sun Wukong (孫悟空) is the ＿＿ King.
- The ＿＿ are eating bananas.
- The ＿＿ is climbing the tree.
- The ＿＿ watched us from the high branch.

### mood　(n.) 心情
- Grumpy (愛生氣) is always in a bad ＿＿ .
- His ＿＿ improved after a hot shower.
- I'm in a bad ＿＿ today.
- Music can change your ＿＿ .
- Rain puts her in a quiet ＿＿ .
- She is in a good ＿＿ today.
- The whole team was in a good ＿＿ .

### mosquito　(n.) 蚊子
- A single ＿＿ kept me awake the whole night.
- A(n) ＿＿ bit me last night.
- Close the window or a ＿＿ will fly in.
- I was bitten by a(n) ＿＿ .
- One ＿＿ in the room was enough to ruin his sleep.
- She has three red ＿＿ bites on her arm.
- Standing water lets the ＿＿ lay its eggs.

### mountain　(n.) 山
- A narrow path leads around the small ＿＿ .
- It's cold on the ＿＿ .
- Snow covered the top of the tall ＿＿ all winter.
- They climbed the ＿＿ slowly in the thin air.
- We climbed the ＿＿ last weekend.
- Yushan (玉山) is the highest ＿＿ in Taiwan.
- Yushan is the highest ＿＿ in Taiwan.

### movie　(n.) 電影
- He fell asleep in the middle of the ＿＿ .
- Let's go to see a(n) ＿＿ tonight.
- Let's watch a(n) ＿＿ at home.
- Spirited Away (神隱少女) is a famous Japanese ＿＿ .
- The ＿＿ ran twenty minutes too long.
- The ＿＿ was very funny. Everyone in the theater laughed.
- They watched the same ＿＿ three times.

### museum　(n.) 博物館
- In Night at the ＿＿ (博物館驚魂夜), the animals come to life.
- Let's visit the art ＿＿ .
- The museum opens ＿＿ ten in the morning.
- The science ＿＿ lets children touch every machine.
- The ＿＿ is closed on Mondays.
- Tickets to the ＿＿ are free for students on Wednesdays.
- We saw old paintings at the ＿＿ .

### music　(n.) 音樂
- Coco (可可夜總會) is a movie about ＿＿ and family.
- He writes ＿＿ for the school choir.
- Her taste in ＿＿ changed a lot this year.
- I listen to ＿＿ when I study.
- I play ＿＿ in a band.
- Soft ＿＿ played in the empty waiting room.
- What kind of ＿＿ do you like?

### mystery　(n.) 謎
- Every Conan (柯南) story is a(n) ＿＿ .
- How he got in is still a(n) ＿＿ .
- How the key got there is still a ＿＿ .
- I love ＿＿ novels.
- It's a(n) ＿＿ to me.
- She reads one ＿＿ novel every month.
- The ＿＿ was solved by a single photo.

### narrow　(adj.) 窄的
- A ＿＿ path leads down to the water.
- Diagon Alley (斜角巷) is a(n) ＿＿ street.
- He squeezed through the ＿＿ gap in the fence.
- The road is too ＿＿ for two cars.
- The street is very ＿＿ .
- These shoes feel ＿＿ across the toes.
- We walked along a(n) ＿＿ path.

### national　(adj.) 國家的
- Baseball is Taiwan's ＿＿ sport.
- That park became a ＿＿ park in nineteen eighty.
- The ＿＿ Palace Museum (故宮博物院) is in Taipei.
- The ＿＿ exam is held twice a year.
- The ＿＿ museum is in Taipei.
- The ＿＿ team trains at this stadium.
- Yushan is a(n) ＿＿ park in Taiwan.

### natural　(adj.) 自然的
- Earthquakes and typhoons are ＿＿ disasters.
- Earthquakes are ＿＿ disasters.
- Her ＿＿ voice carries across the whole hall.
- The cave has ＿＿ light from a hole above.
- This juice is 100% ＿＿ .
- This soap uses only ＿＿ ingredients.
- We should save ＿＿ resources.

### nature　(n.) 大自然
- I like taking photos of ＿＿ .
- I love walking in ＿＿ .
- My Neighbor Totoro (龍貓) shows the beauty of ＿＿ .
- She paints ＿＿ rather than people.
- The book explains how ＿＿ repairs itself.
- Walking in ＿＿ clears his head.
- We should protect ＿＿ .

### necessary　(adj.) 必要的
- A warm coat is ＿＿ if you plan to climb that mountain.
- Clean water is necessary ＿＿ every living thing.
- Is it ＿＿ to bring lunch?
- It's ＿＿ to bring a passport when you go abroad.
- It's ＿＿ to bring your admission card to the CAP (國中會考).
- It's ＿＿ to sleep well.
- Water is ＿＿ for life.

### neck　(n.) 脖子
- A giraffe has a very long ＿＿ .
- A thin scarf warmed her ＿＿ .
- Giraffes have very long ＿＿ .
- He turned his ＿＿ to see behind him.
- I hurt my ＿＿ while sleeping.
- She wore a scarf around her ＿＿ .
- The giraffe used its long ＿＿ to reach the leaves.

### nervous　(adj.) 緊張的
- Don't be ＿＿ . Just relax.
- He gets ＿＿ before every oral test.
- Her hands shook because she was ＿＿ .
- I always feel ＿＿ before a test.
- She was ＿＿ on her first day at school.
- Spider-Man (蜘蛛人) was ＿＿ on his first day at school.
- The puppy seemed ＿＿ in the new house.

### news　(n.) 消息；新聞
- Did you hear the good ＿＿ ?
- Good ＿＿ arrived just before dinner.
- I watch the ＿＿ on TV every night.
- She heard the ＿＿ from a neighbor.
- That's great ＿＿ !
- The ＿＿ about the bridge spread quickly.
- The ＿＿ said a typhoon was coming to Taiwan.

### nod　(v.) 點頭
- Groot (格魯特) only ＿＿ and says "I am Groot."
- He ＿＿ to show that he agreed yesterday.
- He ＿＿ when he agrees.
- Just ＿＿ if you understand.
- She ＿＿ and smiled yesterday.
- She ＿＿ her head yesterday.
- The old man ＿＿ slowly and closed his eyes again.

### noise　(n.) 噪音
- A sudden ＿＿ made every bird fly up.
- Please don't make any ＿＿ in the library.
- The Minions (小小兵) make a lot of ＿＿ .
- The ＿＿ from the street kept him awake.
- The ＿＿ kept me awake all night.
- They fixed the fan to stop the ＿＿ .
- What's that ＿＿ ?

### noisy　(adj.) 吵鬧的
- I live on a(n) ＿＿ street.
- The Minions (小小兵) are very ＿＿ . They shout and laugh all the time.
- The classroom is too ＿＿ . I can't hear you.
- The kids are very ＿＿ today. They are shouting in the classroom.
- The market is ＿＿ but very cheap.
- The ＿＿ room made studying impossible.
- Their ＿＿ neighbors moved out last month.

### noon　(n.) 中午
- By ＿＿ the whole field was dry again.
- It's ＿＿ . Let's have lunch.
- The bell rings at ＿＿ every weekday.
- The duel in the old western movie started at ＿＿ .
- The store closes at ＿＿ on Sundays.
- They meet for lunch just before ＿＿ .
- We have lunch at ＿＿ .

### north　(n.) 北方；(adj.) 北方的
- He drove ＿＿ for almost four hours.
- It is cold in the ＿＿ in winter.
- Santa Claus (聖誕老人) lives at the ＿＿ Pole.
- Taipei is in the ＿＿ of Taiwan.
- The cold wind comes from the ＿＿ in winter.
- Their farm lies ＿＿ of the small river.
- We drove ＿＿ for two hours.

### nothing　(pron.) 沒有東西
- He said ＿＿ and walked out of the room.
- She searched every drawer but found ＿＿ useful.
- The shelter charged us ＿＿ for the stray cat.
- There was ＿＿ left in the fridge this morning.
- We waited an hour but ＿＿ happened.
- ＿＿ can stop him once he decides.
- ＿＿ in that old box was worth keeping.

### nowadays　(adv.) 現今
- Few families cook three meals a day ＿＿ .
- People seldom write letters ＿＿ .
- ＿＿ , almost everyone has a smartphone.
- ＿＿ , kids use phones a lot.
- ＿＿ , many people shop online.
- ＿＿ , many people watch anime on Netflix.
- ＿＿ , students carry tablets instead of heavy books.

### ocean　(n.) 海洋
- Moana (海洋奇緣) sailed across the ＿＿ .
- Plastic reaches even the deepest ＿＿ .
- The Pacific ＿＿ is very big.
- The ＿＿ looked grey under the heavy clouds.
- They sailed across the ＿＿ in eleven days.
- We swam in the ＿＿ .
- Whales live in the ＿＿ .

### office　(n.) 辦公室
- Dad goes to the ＿＿ at eight.
- He left the form on the ＿＿ counter.
- Her ＿＿ window faces a brick wall.
- Michael Scott works in a(n) ＿＿ in the TV show The Office (我們的辦公室).
- My mom works in a(n) ＿＿ .
- The principal's ＿＿ is on the first floor.
- The school ＿＿ keeps every student's record.

### often　(adv.) 常常
- Doraemon (哆啦A夢) ＿＿ eats dorayaki (銅鑼燒).
- How ＿＿ do you swim?
- How ＿＿ do you visit your grandma?
- I ＿＿ go jogging after school.
- It ＿＿ rains in spring here.
- My cousin and I ＿＿ argue about which team is better.
- The old clock ＿＿ stops at exactly three in the afternoon.

### online　(adv.) 在線上；(adj.) 線上的
- He found the answer ＿＿ in two minutes.
- I often buy clothes ＿＿ .
- Many students play games ＿＿ with their friends.
- Many students take classes ＿＿ .
- She bought the whole set ＿＿ for less.
- The class moved ＿＿ during the typhoon.
- We met ＿＿ .

### opinion　(n.) 意見
- Every ＿＿ was written on the board.
- Everyone has a different ＿＿ .
- Her ＿＿ changed after she visited the farm.
- In my ＿＿ , Spirited Away (神隱少女) is the best anime movie.
- In my ＿＿ , the movie was boring.
- The teacher asked for an honest ＿＿ from each row.
- What's your ＿＿ of the movie?

### opportunity　(n.) 機會
- Don't miss this ＿＿ .
- Free classes give every child an ＿＿ .
- He missed the ＿＿ by one single day.
- I had the ＿＿ to study abroad.
- Joining the Avengers (復仇者聯盟) was a big ＿＿ for Spider-Man.
- This trip is a great ＿＿ to practice English.
- This trip is a rare ＿＿ for her.

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
