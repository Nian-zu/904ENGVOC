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

## 五、這一批要補的單字（第 1 批，共 60 個字 → 180 題）

每個字請寫 **3 題**。下面列出它現有的句子，請避開這些情境。

### Dragon　(n.) 龍
- A paper ＿＿ led the whole street parade.
- He painted a green ＿＿ on the wooden box.
- People eat rice dumplings at the ＿＿ Boat Festival.
- People race boats at the ＿＿ Boat Festival (端午節).
- The story tells how the ＿＿ guarded the lake.
- The ＿＿ Boat Festival is in summer.
- We watched boat races at the ＿＿ Boat Festival.

### Easter　(n.) 復活節
- Children look for eggs at ＿＿ .
- Her family visits every ＿＿ weekend.
- Kids look for colorful eggs at ＿＿ .
- The bakery sells special bread at ＿＿ .
- The children painted eggs for ＿＿ .
- We had a(n) ＿＿ egg hunt.
- ＿＿ is in spring.

### Halloween　(n.) 萬聖節
- Jack Skellington is the king of ＿＿ Town.
- Kids say "Trick or treat" on ＿＿ .
- Kids wear costumes on ＿＿ .
- She carved two pumpkins before ＿＿ .
- The children wore masks for ＿＿ .
- The shop sells candy from early ＿＿ .
- ＿＿ is on October 31.

### Lantern　(n.) 燈籠
- One paper ＿＿ hung above the gate.
- People eat sweet rice balls at the ＿＿ Festival.
- Rapunzel (樂佩) loved the floating lights, like at the Pingxi ＿＿ Festival (平溪天燈節).
- The ＿＿ Festival is on the 15th of the first month.
- The ＿＿ went out in the sudden wind.
- They wrote wishes on every red ＿＿ .
- We go to see lanterns at the ＿＿ Festival.

### MRT　(n.) 捷運
- A single ＿＿ card works on every line.
- I take the ＿＿ to school every day.
- The last ＿＿ leaves just after midnight.
- The ＿＿ is fast and clean.
- The ＿＿ runs every four minutes at peak time.
- You can take the ＿＿ to Taipei 101.
- You can't eat on the ＿＿ .

### New Year　(n.) 新年
- Happy ＿＿ !
- Happy ＿＿ , everyone!
- Her grandmother gives red envelopes at ＿＿ .
- Taipei 101 has fireworks every ＿＿ 's Eve.
- The shops close for three days at ＿＿ .
- They clean the whole house before ＿＿ .
- We visit our relatives at Chinese ＿＿ .

### able　(adj.) 能夠的
- She is able ＿＿ speak French.
- She is ＿＿ to speak French.
- Superman (超人) is ＿＿ to fly.
- The baby is able ＿＿ walk now.
- The baby is ＿＿ to walk now.
- Will you be able ＿＿ come tomorrow?
- Will you be ＿＿ to come tomorrow?

### abroad　(adv.) 在國外
- Have you ever traveled ＿＿ ?
- He hopes to work ＿＿ after he graduates.
- Her older sister has been studying ＿＿ for two years.
- Many Taiwanese baseball players play ＿＿ in Japan and the U.S.
- My cousin is studying ＿＿ in Canada.
- Sending a letter ＿＿ costs more than you think.
- She went ＿＿ to study music.

### absent　(adj.) 缺席的
- Conan (柯南) is often ＿＿ from school to solve cases.
- He was absent ＿＿ school for three days.
- He was ＿＿ from school for three days.
- The coach noticed that his best player was ＿＿ again.
- Tom is ＿＿ today because he is sick.
- Two students were absent ＿＿ class yesterday.
- Who is ＿＿ today?

### accident　(n.) 意外
- He broke his leg in a car ＿＿ .
- He broke the window by ＿＿ , not on purpose.
- Peter Parker got his powers by ＿＿ .
- Sorry, it was a(n) ＿＿ .
- The bus was late because of an ＿＿ downtown.
- There was a car ＿＿ on the highway.
- Two drivers were hurt in the ＿＿ last night.

### active　(adj.) 活躍的
- He is a(n) ＿＿ member of the club.
- He stays ＿＿ by swimming every single morning.
- Kids are more ＿＿ than adults.
- My grandma is still very ＿＿ at 80.
- My grandmother is still very ＿＿ at eighty.
- Pikachu (皮卡丘) is a very ＿＿ Pokémon.
- The club is more ＿＿ during the summer months.

### activity　(n.) 活動
- Any ＿＿ near the pool needs an adult nearby.
- Hiking is her favorite outdoor ＿＿ in autumn.
- Making mooncakes is a fun Moon Festival (中秋節) ＿＿ .
- Reading is a quiet ＿＿ .
- Swimming is my favorite summer ＿＿ .
- The class chose one ＿＿ for the open day.
- There are many fun ＿＿ at the camp.

### actor　(n.) 演員
- Every ＿＿ in the play is a student here.
- He is a famous ＿＿ .
- She wants to be an ＿＿ rather than a singer.
- The young ＿＿ forgot one line on stage.
- The ＿＿ won an award.
- Tom Holland (湯姆霍蘭德) is the ＿＿ who plays Spider-Man.
- Who is your favorite movie ＿＿ ?

### actually　(adv.) 實際上
- Everyone calls him lazy, but he ＿＿ works very hard.
- He looks young, but he is ＿＿ fifty.
- Most people don't like rain, but I ＿＿ like rainy days.
- Shrek (史瑞克) looks scary, but he is ＿＿ very nice.
- The movie was three hours long, but it ＿＿ felt short.
- ＿＿ , I don't know him.
- ＿＿ , I've never been there.

### advantage　(n.) 優點
- Being tall is a(n) ＿＿ in basketball.
- Knowing two languages is a real ＿＿ when you travel.
- One advantage ＿＿ living in a city is convenience.
- One ＿＿ of living in a city is convenience.
- Spider-Man's (蜘蛛人) spider sense gives him a(n) ＿＿ .
- What are the advantages ＿＿ online learning?
- What are the ＿＿ of online learning?

### advertise　(v.) 做廣告
- Companies ＿＿ on YouTube.
- The company ＿＿ on the Internet yesterday.
- The farmers ＿＿ their fruit at the train station every Friday.
- The shop ＿＿ on TV.
- They ＿＿ the new phone online yesterday.
- They ＿＿ their new phone on TV.
- We need to ＿＿ our new shop.

### advertisement　(n.) 廣告
- I saw a(n) ＿＿ for a new phone on TV.
- I saw the job ＿＿ online.
- She saw the ＿＿ for the job on a website.
- That long ＿＿ before the film annoyed everyone.
- The Super Bowl (超級盃) has very expensive ＿＿ .
- The shop put a small ＿＿ in the newspaper.
- There are too many ＿＿ on TV.

### advice　(n.) 建議
- Can you give me some ＿＿ ?
- Dumbledore (鄧不利多) gave Harry good ＿＿ .
- He never listens to his parents' ＿＿ .
- I need your ＿＿ before I choose a high school.
- My teacher gave me good ＿＿ .
- She gave me good advice ＿＿ studying English.
- Take my ＿＿ and see a doctor.

### afford　(v.) 負擔得起
- Can you ＿＿ that phone?
- I can't ＿＿ to buy a house.
- If we save money, we can ＿＿ the concert tickets.
- My family cannot ＿＿ such an expensive trip this summer.
- Nobita (大雄) can't ＿＿ the new game.
- We can't ＿＿ a new car now.
- We ＿＿ a new house last year.

### ago　(adv.) 以前
- A moment ＿＿ the street was completely empty.
- Dinosaurs lived millions of years ＿＿ .
- I met him two years ＿＿ .
- Long ＿＿ , there lived a king.
- Long ＿＿ this whole valley was under water.
- The bus left five minutes ＿＿ .
- They moved into this apartment three years ＿＿ .

### air-conditioner　(n.) 冷氣機
- It's hot. Turn on the ＿＿ .
- Please turn the ＿＿ down, the room is freezing.
- Taiwan is so hot in summer that every house needs a(n) ＿＿ .
- The old ＿＿ makes a loud noise all night.
- The ＿＿ is broken.
- They fixed the ＿＿ just before the hot season.
- Turn off the ＿＿ when you go out.

### airport　(n.) 機場
- Her uncle works at the small island ＿＿ .
- My dad picked me up at the ＿＿ .
- Taoyuan ＿＿ (桃園機場) is very busy in summer.
- The road to the ＿＿ was closed by snow.
- The ＿＿ is very busy.
- We got to the ＿＿ two hours early.
- We reached the ＿＿ two hours before takeoff.

### alive　(adj.) 活著的
- "It's ＿＿ !" shouted Dr. Frankenstein (科學怪人).
- Is the fish still ＿＿ ?
- Keeping the fish ＿＿ needs clean cool water.
- The old man is still ＿＿ .
- The tiny bird was still ＿＿ when we found it.
- These old trees have been ＿＿ for centuries.
- We were lucky to be ＿＿ .

### almost　(adv.) 幾乎
- He has ＿＿ finished painting the back fence.
- I ＿＿ missed the bus.
- It's ＿＿ nine. Hurry up!
- The jar was ＿＿ empty by Sunday evening.
- Tom (湯姆) ＿＿ caught Jerry (傑利), but Jerry ran away.
- ＿＿ every seat in the hall was taken.
- ＿＿ everyone came to the party.

### along　(prep.) 沿著
- A row of old lamps stands ＿＿ the narrow sidewalk.
- Can I bring my sister ＿＿ ?
- Dorothy walked ＿＿ the yellow brick road.
- There are trees ＿＿ the road.
- We walked ＿＿ the beach.
- We walked ＿＿ the river yesterday evening.
- When my mother goes out, she takes my little brother ＿＿ .

### already　(adv.) 已經
- Don't call her now. She has ＿＿ gone to bed.
- Have you ＿＿ seen the new Doraemon (哆啦A夢) movie?
- He has ＿＿ gone home.
- I have ＿＿ eaten.
- I have ＿＿ finished my homework.
- It's ＿＿ ten o'clock.
- The store is ＿＿ closed, so we have to come back tomorrow.

### although　(conj.) 雖然
- He passed the test ＿＿ he studied very little.
- Jimmy would not get up for breakfast, ＿＿ his dad had already tried to pull him from his bed sev
- She kept smiling ＿＿ her knee hurt badly.
- ＿＿ it was only April, the days felt hot.
- ＿＿ machines have been used to pick fruits for a long time, they were not used on strawberry far
- ＿＿ the soup was cold, he finished every drop.
- ＿＿ the ticket was expensive, nobody asked for a refund.

### amazing　(adj.) 驚人的；很棒的
- Her progress this term has been ＿＿ .
- It is ＿＿ how fast that puppy learned to sit.
- It's ＿＿ how fast he runs.
- She told us an ＿＿ story about her grandfather.
- Spider-Man (蜘蛛人) is called "The ＿＿ Spider-Man."
- The view from the top is ＿＿ .
- What a(n) ＿＿ game!

### ambulance　(n.) 救護車
- An ＿＿ arrived at the scene within five minutes.
- Call a(n) ＿＿ ! He is hurt.
- Here comes the ＿＿ .
- Please move aside so the ＿＿ can pass.
- The ＿＿ came quickly after the accident.
- The ＿＿ took him to the hospital.
- The ＿＿ took him to the nearest hospital.

### among　(prep.) 在…之中
- A small house stood ＿＿ the tall dark trees.
- He is the tallest ＿＿ the students.
- Pikachu (皮卡丘) is the most famous ＿＿ all Pokémon.
- She found one old coin ＿＿ the loose buttons.
- She is popular ＿＿ her classmates.
- The house is ＿＿ the trees.
- The teacher walked ＿＿ the rows of desks.

### ancient　(adj.) 古老的
- Rome is a(n) ＿＿ city.
- The book explains how ＿＿ people counted days.
- The movie Night at the Museum (博物館驚魂夜) has a(n) ＿＿ Egyptian king.
- They dug up an ＿＿ pot near the river.
- They found a(n) ＿＿ coin.
- This ＿＿ wall has stood for two thousand years.
- We learned about ＿＿ Egypt in history class.

### anxious　(adj.) 焦慮的
- Anxiety (阿焦) in Inside Out 2 (腦筋急轉彎2) makes Riley ＿＿ .
- Don't be ＿＿ . You'll do fine.
- She was anxious ＿＿ her exam results.
- She was anxious ＿＿ her mom.
- She was ＿＿ about her exam results.
- She was ＿＿ about her mom.
- The students grew ＿＿ as the clock reached ten.

### anything　(pron.) 任何東西
- Did the doctor say ＿＿ about her knee?
- He did not notice ＿＿ strange about the room.
- He finished the whole book without writing ＿＿ down.
- I did not eat ＿＿ before the long race.
- Is there ＿＿ else you want to ask me?
- She was too tired to say ＿＿ at dinner.
- You can order ＿＿ on the first page.

### apartment　(n.) 公寓
- Every ＿＿ in this block has the same layout.
- He rents a quiet ＿＿ above the bakery.
- Joey and Chandler live in a(n) ＿＿ in Friends (六人行).
- Their new ＿＿ has a small sunny balcony.
- Their ＿＿ has three bedrooms.
- We live in a(n) ＿＿ on the 10th floor.
- We moved into a new ＿＿ .

### app　(n.) 應用程式
- He deleted the ＿＿ because it used too much power.
- I use this ＿＿ to learn English.
- LINE is a popular ＿＿ in Taiwan.
- She uses a free ＿＿ to record her reading hours.
- There's a(n) ＿＿ for everything.
- This ＿＿ is free. You can download it on your phone.
- This ＿＿ works even without an internet signal.

### argument　(n.) 爭論
- Let's stop this ＿＿ .
- One silly ＿＿ can spoil a whole trip.
- She ended the ＿＿ by walking quietly away.
- Their ＿＿ about the price lasted an hour.
- They had a(n) ＿＿ about money.
- We had a(n) ＿＿ about where to eat.
- Woody (胡迪) and Buzz (巴斯) had a(n) ＿＿ about who was Andy's favorite.

### article　(n.) 文章
- Did you read the ＿＿ about whales?
- He wrote a short ＿＿ about the school garden.
- I read a(n) ＿＿ about Taiwan's baseball team.
- I read an interesting ＿＿ about sharks.
- She read the whole ＿＿ twice before class.
- She wrote a(n) ＿＿ for the school newspaper.
- This ＿＿ explains why bees matter so much.

### artist　(n.) 藝術家
- Every ＿＿ in the group works with clay.
- My sister wants to be a(n) ＿＿ .
- She became a well-known ＿＿ after that show.
- The young ＿＿ painted the wall of the clinic.
- The ＿＿ painted a picture of the sea.
- Van Gogh (梵谷) is a famous ＿＿ .
- Van Gogh was a famous ＿＿ .

### assignment　(n.) 作業
- Hand in your ＿＿ by Monday.
- He left the ＿＿ at home by mistake.
- I finished my English ＿＿ last night.
- She handed in the ＿＿ one day early.
- Snape (石內卜) gave a long ＿＿ on potions.
- The teacher gave us a reading ＿＿ .
- This ＿＿ needs two full pages of writing.

### attention　(n.) 注意
- He didn't pay ＿＿ in class.
- May I have your ＿＿ , please?
- Pay ＿＿ , or Snape (石內卜) will take points from you.
- Please pay attention ＿＿ the blackboard.
- Please pay attention ＿＿ the teacher.
- Please pay ＿＿ to the teacher.
- The loud noise outside took everyone's ＿＿ away from the lesson.

### attitude　(n.) 態度
- A rude ＿＿ will not help you here.
- Change your ＿＿ , and you'll be happier.
- He has a good ＿＿ toward learning.
- Her calm ＿＿ helped the whole team relax.
- Po (阿波) has a positive ＿＿ .
- She has a positive ＿＿ .
- The coach cares about ＿＿ more than speed.

### autumn　(n.) 秋天(= fall)
- Leaves turn red in ＿＿ .
- Leaves turn red in ＿＿ in Japan.
- The leaves turn deep red in late ＿＿ .
- The weather is cool in ＿＿ .
- They harvest the sweet potatoes every ＿＿ .
- We go hiking in ＿＿ .
- ＿＿ here is short and surprisingly dry.

### available　(adj.) 可用的；有空的
- A quiet study room is ＿＿ until six o'clock.
- Are you ＿＿ tomorrow?
- Is this seat ＿＿ ?
- No seats are ＿＿ on the morning train.
- The book is ＿＿ at the library.
- The doctor is ＿＿ only on Tuesday afternoons.
- The new Doraemon (哆啦A夢) movie is now ＿＿ on Netflix.

### award　(n.) 獎
- He kept the ＿＿ on the shelf above his desk.
- He won the best actor ＿＿ .
- She got a(n) ＿＿ for her hard work.
- She won a(n) ＿＿ for her painting.
- She won an ＿＿ for her short film.
- Spirited Away (神隱少女) won an Academy ＿＿ (奧斯卡獎).
- The school gives one ＿＿ to each class.

### awful　(adj.) 糟糕的
- I feel ＿＿ today.
- She had an ＿＿ headache during the whole trip.
- The food in the haunted restaurant tasted ＿＿ .
- The milk tasted ＿＿ after a week in the heat.
- The movie was ＿＿ . I wanted to leave early.
- The weather turned ＿＿ just before the picnic.
- The weather was ＿＿ . It rained all day.

### badminton　(n.) 羽毛球
- Bob enjoys playing ＿＿ with his friends.
- I play ＿＿ with my dad.
- My brother is good at ＿＿ .
- Tai Tzu-ying (戴資穎) is a famous ＿＿ player.
- They moved the ＿＿ game indoors because of the strong wind.
- We play ＿＿ in the gym.
- ＿＿ is popular in Taiwan.

### bakery　(n.) 麵包店
- I bought bread at the ＿＿ .
- She bought two warm rolls at the ＿＿ .
- The small ＿＿ opens at five every morning.
- The ＿＿ sells fresh bread every morning.
- The ＿＿ sells out of bread before noon.
- There's a famous ＿＿ in Kiki's Delivery Service (魔女宅急便).
- This ＿＿ makes great cakes.

### balance　(n.) 平衡
- He lost his ＿＿ and fell off the bike.
- Hold my hand to keep your ＿＿ .
- Riding a bicycle needs good ＿＿ .
- She lost her ＿＿ and fell off the low wall.
- The tray stayed in ＿＿ on one finger.
- Tightrope walkers need good ＿＿ .
- You need a(n) ＿＿ between work and play.

### banana　(n.) 香蕉
- He eats one ＿＿ before every morning practice.
- I eat a(n) ＿＿ every morning.
- Monkeys love to eat ＿＿ .
- She peeled the ＿＿ and shared half with me.
- The Minions (小小兵) love ＿＿ .
- The ＿＿ is yellow.
- The ＿＿ turned brown in the hot kitchen.

### baseball　(n.) 棒球
- A hard ＿＿ broke our neighbor's window.
- He has played ＿＿ since the third grade.
- He plays ＿＿ every Saturday.
- I watched a(n) ＿＿ game on TV.
- Taiwan has a famous ＿＿ team.
- Taiwan's ＿＿ team won the Premier12 (世界12強棒球賽) in 2024.
- The ＿＿ field floods after every heavy rain.

### bathroom　(n.) 浴室
- Excuse me, where is the ＿＿ ?
- He cleans the ＿＿ mirror every Sunday.
- Moaning Myrtle (愛哭鬼麥朵) lives in a girls' ＿＿ .
- Someone is in the ＿＿ .
- The ＿＿ is next to the kitchen.
- The ＿＿ light has been broken since Monday.
- Their new apartment has two small ＿＿ windows.

### beach　(n.) 海灘
- A strong wind blew sand across the whole ＿＿ .
- In Kenting (墾丁), many people surf at the ＿＿ .
- Let's go to the ＿＿ this weekend.
- The ＿＿ is cleaner since the volunteers came.
- The ＿＿ is full of people in summer.
- They walked along the empty ＿＿ at sunset.
- We built sandcastles on the ＿＿ .

### bean　(n.) 豆子
- Coffee is made from coffee ＿＿ .
- Do you like red ＿＿ cake?
- He does not like the smell of boiled ＿＿ .
- Jack climbed the ＿＿ stalk to the sky.
- One ＿＿ plant can climb the whole fence.
- Red ＿＿ soup is a popular dessert in Taiwan.
- She soaked the dried ＿＿ overnight in cold water.

### beautiful　(adj.) 美麗的
- She has ＿＿ long hair.
- She wrote her name in ＿＿ round letters.
- Sun Moon Lake (日月潭) is ＿＿ in the morning.
- The beach is ＿＿ . The sand is white and the sea is blue.
- The old garden looked ＿＿ after the spring rain.
- What a ＿＿ voice that young singer has!
- What a(n) ＿＿ sunset!

### because　(conj.) 因為
- He ate quickly ＿＿ his next class started soon.
- Nobita (大雄) often cries ＿＿ Gian (胖虎) hits him.
- She stayed home ＿＿ her little brother was sick.
- She was late ＿＿ the bus broke down downtown.
- We couldn't play outside because ＿＿ the rain.
- We stayed home because ＿＿ the heavy rain.
- We stayed inside because ＿＿ the typhoon.

### become　(v.) 變成
- It ＿＿ cold in December.
- It ＿＿ cold in winter.
- My uncle ＿＿ a teacher twenty years ago.
- Peter Parker ＿＿ Spider-Man (蜘蛛人) after a spider bit him.
- She wants to ＿＿ a nurse.
- She ＿＿ a teacher in 2020.
- The little boy ＿＿ a famous singer ten years later.

### bedroom　(n.) 臥室
- Go to your ＿＿ and sleep.
- Harry's ＿＿ was under the stairs.
- He shares a small ＿＿ with his younger brother.
- Her ＿＿ window faces the quiet back garden.
- My ＿＿ is on the second floor.
- My ＿＿ is small but comfortable.
- They painted the ＿＿ walls a soft blue.

### beef　(n.) 牛肉
- Do you want ＿＿ or chicken?
- I'd like ＿＿ noodles, please.
- She slices the ＿＿ thin before cooking it.
- Some people don't eat ＿＿ .
- Taiwanese ＿＿ noodle soup is famous.
- The price of ＿＿ went up again this month.
- This warm noodle soup has no ＿＿ in it.

### behavior　(n.) 行為
- Dobby's (多比) strange ＿＿ surprised Harry.
- His ＿＿ in class is bad.
- His ＿＿ on the bus surprised everybody.
- Rude ＿＿ will get you sent out of the hall.
- The teacher praised his good ＿＿ .
- The teacher praised their quiet ＿＿ in the museum.
- We should change our ＿＿ .

### belief　(n.) 信念
- He has a strong ＿＿ in God.
- He kept his ＿＿ even when others laughed.
- Her ＿＿ that hard work pays never changed.
- It's a common ＿＿ in Taiwan.
- One strong ＿＿ carried her through that year.
- People have different ＿＿ .
- Peter Pan (彼得潘) says fairies live because of children's ＿＿ .

## 六、交付

一個 CSV，`word,stem,opt1,opt2,opt3,opt4,answer,zh`，UTF-8，第一列是欄位名。
交之前自己照第二節的 10 條檢查一遍，特別是第 5 條（選項在不在誘答池）
和第 9 條（填進去會不會出現重複的字）。
