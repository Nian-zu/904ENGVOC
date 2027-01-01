// 劇本殺・謎案館的案子（2026-12-30）。介面和圖在 docs/mystery.js。改這個檔案不用重新部署，改完跑 split_bank.py 換版本。
// 老師要的：「增加一個劇本殺的專區，結合單字書，破案」。每一案綁單字書的 10 天（d），內容盡量用那幾天的字，搜證的題目也從那幾天出。
// 寫新案子要守的規則（check_art.js 會檢查前四條）：
//   1. 每一句都是 [英文, 中文]；一句不要超過 20 個字左右，國中看得懂
//   2. 每個案子 5 個角色、7 件證物（2 件一開始就有）、3 個人說謊；說謊的那句要跟證物「直接」衝突，不能只是可疑
//   3. lie.any：[第幾句, [哪些證物]]，把說得通的組合都寫進去，不然學生明明對了卻被說錯
//   4. ask 四題，每題剛好一個對；一定要能從口供和證物推出來
//   5. 沒有殺人、沒有血。犯人都有說得出口的理由，最後要有人原諒他，也要讓他負責
//   6. 角色的秘密（me.t）給一起玩的人看，只有演那個角色的人看得到；k: 1 是犯人。me.f 是同樣的祕密用「我」說出來，連線的時候可以選來講；tm 是問話時可以選的時間
window.MYCASES = [
  // ───────────────────────── 1
  { id: 'box', n: '空空的錢箱', en: 'The Empty Money Box', d: [0, 9], lv: 1, room: 'festival', s: '園遊會賺來的三千元，一個小時之內不見了。',
    tm: [['one forty', '一點四十分'], ['two o’clock', '兩點'], ['two fifteen', '兩點十五分'], ['two forty', '兩點四十分'], ['three o’clock', '三點']],
    open: [
      ['pup', 'Detective! Thank you for coming. We have a problem at the school festival.', '偵探！謝謝你來。園遊會出問題了。'],
      ['pup', 'The students sold food and games all day. They wanted to help the animals at the park.', '學生賣了一整天的食物和遊戲，想幫助公園裡的動物。'],
      ['nina', 'At two o’clock, I counted the money. There were 3,000 dollars in the box.', '兩點的時候我數過錢，箱子裡有三千元。'],
      ['nina', 'At three o’clock, I opened the box again. It was empty!', '三點我再打開，裡面空空的！'],
      ['pup', 'Five people were near this room. Everyone looks kind, but some of them are not telling the truth.', '有五個人到過這附近。大家看起來都很善良，但有些人沒說實話。']
    ],
    cast: [
      { id: 'nina', n: 'Nina', z: '班長・管錢箱', c: '#b0456e', a: { skin: 's2', hair: 'bob', hc: 'black', body: 'slim', top: 'uniform', tc: 'pink', acc: 'glasses', eyes: 'round', cheek: 'blush' },
        say: [
          ['I am the class leader, so I take care of the money box.', '我是班長，所以錢箱由我保管。'],
          ['The box opens with only one key. It has a small blue cat on it.', '只有一把鑰匙打得開箱子，上面有一隻藍色小貓。'],
          ['I kept the key with me all day. I never lost it.', '我整天都把鑰匙帶在身上，從來沒弄丟。'],
          ['At two thirty, everyone went to hear the band together.', '兩點半大家一起去聽樂團表演。']
        ],
        me: { t: [['You lost the key at about two o’clock. You looked everywhere, but you told nobody.', '兩點左右你把鑰匙弄丟了。你到處找，但沒有告訴任何人。'], ['At three, the key was on your desk again. You don’t know who put it there.', '三點的時候鑰匙又出現在你桌上，你不知道是誰放的。']],
          f: [['I lost the key at about two o’clock. I told nobody.', '我兩點左右弄丟了鑰匙，沒有告訴任何人。'], ['At three, the key was on my desk again. I don’t know who put it there.', '三點的時候鑰匙又在我桌上，我不知道是誰放的。']],
          m: [['Don’t tell anyone about the lost key, until someone shows you the note.', '不要說出鑰匙弄丟的事，除非有人拿出那張紙條。'], ['Find out who had the key after two o’clock.', '查出兩點以後鑰匙在誰手上。']] } },
      { id: 'leo', n: 'Leo', z: '麵攤廚師', c: '#a8501f', a: { skin: 's3', hair: 'short', hc: 'dbrown', body: 'chubby', top: 'chef', acc: 'chefhat', eyes: 'happy', mouth: 'grin' },
        say: [
          ['I cook noodles. My stand is the most popular one in the festival!', '我煮麵，我的攤子是園遊會裡最受歡迎的！'],
          ['A lot of people wait for my noodles every year.', '每年都有很多人等著吃我的麵。'],
          ['I stayed at my stand until three o’clock. I didn’t leave, not even once.', '我在攤子待到三點，一次都沒有離開。'],
          ['I don’t care about money. I just enjoy cooking.', '我不在乎錢，我只是喜歡煮東西。']
        ],
        me: { t: [['Your sister sings in the band. You left your stand at two thirty and gave her flowers.', '你姊姊是樂團主唱。你兩點半離開攤子，去送花給她。'], ['You forgot to turn off the fire. The noodles burned, and you hid them.', '你忘了關火，麵燒焦了，你把它藏起來。']],
          f: [['My sister is the singer. I left my stand at two thirty and gave her flowers.', '主唱是我姊姊。我兩點半離開攤子，去送花給她。'], ['I forgot to turn off the fire, and the noodles burned.', '我忘了關火，麵燒焦了。']],
          m: [['Keep your secret: you left the fire on.', '守住你的祕密：你沒關火就走了。'], ['Find out who left the school during the show.', '查出表演的時候誰離開了學校。']] } },
      { id: 'mia', n: 'Mia', z: '賣票的女孩', c: '#2f6fb5', a: { skin: 's1', hair: 'twintail', hc: 'brown', body: 'normal', top: 'tee', tc: 'yellow', acc: 'bow', eyes: 'big', cheek: 'freckle' },
        say: [
          ['I sell tickets for the games. Ten dollars for one ticket!', '我賣遊戲票，一張十元！'],
          ['I often hear things, because everybody talks to me.', '我常常聽到一些事，因為大家都會跟我聊天。'],
          ['It started to rain at two ten, so a lot of people ran inside.', '兩點十分開始下雨，很多人跑進屋裡。'],
          ['I saw Oscar at one fifty. He looked worried, and he didn’t want to talk.', '我一點五十分看到 Oscar，他看起來很擔心，不想說話。']
        ],
        me: { t: [['You ate three bowls of noodles today, and you forgot to pay for two of them.', '你今天吃了三碗麵，有兩碗忘了付錢。'], ['You heard Oscar on the phone. He said, "How much does a new window cost?"', '你聽到 Oscar 講電話，他說：「一扇新窗戶要多少錢？」']],
          f: [['I ate three bowls of noodles, and I forgot to pay for two of them.', '我吃了三碗麵，有兩碗忘了付錢。'], ['I heard Oscar on the phone. He said, "How much does a new window cost?"', '我聽到 Oscar 講電話，他說：「一扇新窗戶要多少錢？」']],
          m: [['Don’t tell Leo about the noodles.', '不要讓 Leo 知道麵的事。'], ['Tell the group about the phone call, but only when someone asks you a question.', '有人問你問題的時候，才把電話的事告訴大家。']] } },
      { id: 'ho', n: 'Mr. Ho', z: '學校警衛', c: '#3a5a6a', a: { skin: 's4', hair: 'short', hc: 'silver', body: 'sturdy', top: 'uniform', tc: 'navy', acc: 'none', deco: 'mustache', eyes: 'cool' },
        say: [
          ['I stay at the front door all day. Nobody can leave without passing me.', '我整天守在前門，要離開一定會經過我。'],
          ['I heard a loud sound at one forty. Something hit a window, I believe.', '我一點四十分聽到很大一聲，我想是有東西打到窗戶。'],
          ['Only one person left the school during the show.', '表演的時候，只有一個人離開學校。'],
          ['It was raining hard, so I didn’t see his face. But I remember his red cap.', '雨下得很大，我沒看到他的臉，但我記得他的紅帽子。']
        ],
        me: { t: [['You were asleep from three to three thirty. Nobody knows that.', '你三點到三點半睡著了，沒有人知道。'], ['The person in the red cap ran out at two forty and came back at three. He was carrying nothing.', '戴紅帽子的人兩點四十分跑出去，三點回來，手上什麼都沒拿。']],
          f: [['I was asleep from three to three thirty.', '我三點到三點半睡著了。'], ['The person in the red cap ran out at two forty and came back at three.', '戴紅帽子的人兩點四十分跑出去，三點回來。']],
          m: [['Don’t let anyone know that you were asleep.', '不要讓人知道你睡著了。'], ['Ask everyone: "Where were you at two forty?"', '問每一個人：「你兩點四十分在哪裡？」']] } },
      { id: 'oscar', n: 'Oscar', z: '套圈圈攤主', c: '#a83a30', k: 1, a: { skin: 's2', hair: 'messy', hc: 'brown', body: 'lean', top: 'hoodie', tc: 'gray', acc: 'cap', eyes: 'dot', mouth: 'flat' },
        say: [
          ['I have the ring game. It’s hard, but the gifts are great!', '我擺套圈圈，很難，但是禮物很棒！'],
          ['During the show, I was in the park with everyone else.', '表演的時候，我跟大家一起在公園。'],
          ['A key with a blue cat? I have never seen it before.', '有藍色小貓的鑰匙？我從來沒看過。'],
          ['I feel sorry for the animals. I hope you find the money.', '我替那些動物難過，希望你們找到錢。']
        ],
        me: { t: [['You did it. At one forty, a ring from your game broke the music room window. You need 3,000 dollars for a new one.', '是你做的。一點四十分，你遊戲的圈圈打破了音樂教室的窗戶，換新的要三千元。'], ['You got the lost key from the help desk. During the show, you took the money and ran to the glass shop in the rain.', '你從服務台拿到弄丟的鑰匙。表演的時候，你拿了錢，冒雨跑去玻璃行。'], ['Then you put the key on Nina’s desk.', '然後你把鑰匙放回 Nina 桌上。']],
          f: [['I did it. My ring broke the window, and I needed 3,000 dollars.', '是我做的。我的圈圈打破了窗戶，我需要三千元。'], ['I got the lost key from the help desk, and then I took the money.', '我從服務台拿到那把鑰匙，然後拿了錢。'], ['I put the key back on Nina’s desk.', '我把鑰匙放回 Nina 桌上。']],
          m: [['Make the others believe that someone else did it.', '讓大家相信是別人做的。'], ['Never say anything that the evidence can prove wrong.', '不要說會被證物推翻的話。'], ['If they choose you, tell them why you did it.', '如果大家選了你，就告訴他們你為什麼這樣做。']] } }
    ],
    ev: [
      { id: 'box', free: 1, n: ['the money box', '錢箱'], k: 'obj', b: [['The box is empty, but it isn’t broken. Someone opened it with the key.', '箱子是空的，但沒有壞。有人用鑰匙打開的。'], ['There is some water on the top. That person came in from the rain.', '上面有一點水，那個人是從雨中進來的。']] },
      { id: 'plan', free: 1, n: ['the festival plan', '園遊會流程表'], k: 'plan', h: 'FESTIVAL PLAN', t: [['10:00', 'The festival starts.', '園遊會開始'], ['1:00', 'Food and games', '美食和遊戲'], ['2:30', 'The band plays in the park. Everyone is invited!', '樂團在公園表演，歡迎大家來！'], ['3:00', 'The show ends. We count the money.', '表演結束，數錢']] },
      { id: 'found', x: 86, y: 47, at: ['the noodle stand', '麵攤旁邊'], n: ['a note about a key', '撿到鑰匙的紙條'], k: 'note', b: [['2:05 p.m.', '下午 2:05', 'h'], ['I found a key near the noodle stand. It has a small blue cat on it.', '我在麵攤附近撿到一把鑰匙，上面有藍色小貓。'], ['I took it to the help desk. I hope the owner comes soon!', '我拿去服務台了，希望主人趕快來拿！'], ['Amy, Class 7', '七班 Amy', 's']] },
      { id: 'photo', x: 61, y: 66, at: ['the camera', '桌上的相機'], n: ['a photo of the show', '表演的照片'], k: 'photo', pic: 'band', b: [['2:40 p.m. The band is great!', '下午 2:40，樂團好棒！', 'h'], ['Nina and Mia are in front. Leo is giving flowers to the singer.', 'Nina 和 Mia 在最前面，Leo 正在送花給主唱。'], ['Everyone from the festival is here, except Oscar and Mr. Ho.', '園遊會的人都在，除了 Oscar 和何先生。']] },
      { id: 'window', x: 17, y: 27, at: ['the window', '窗戶'], n: ['a letter about a window', '窗戶的賠償單'], k: 'letter', b: [['To the person who broke the music room window:', '給打破音樂教室窗戶的人：'], ['We found a ring from the ring game on the floor.', '我們在地上找到一個套圈圈的圈圈。'], ['A new window costs 3,000 dollars. Please pay before Friday.', '新窗戶要三千元，請在星期五以前付清。'], ['The school office', '學校辦公室', 's']] },
      { id: 'desk', x: 15, y: 71, at: ['the help desk', '服務台'], n: ['the help desk book', '服務台登記簿'], k: 'book', h: 'LOST AND FOUND', t: [['2:05', 'A key with a blue cat. Amy found it.', '藍色小貓鑰匙，Amy 撿到'], ['2:15', 'A boy in a red cap took the key. He said, "It’s my sister’s."', '戴紅帽子的男生把鑰匙拿走，他說：「是我妹妹的。」'], ['2:20', 'One umbrella, still here', '一把雨傘，還在這裡']] },
      { id: 'slip', x: 40, y: 86, at: ['a wet coat', '濕外套'], n: ['a glass shop receipt', '玻璃行收據'], k: 'slip', h: 'BRIGHT GLASS SHOP', t: [['2:50 p.m.', 'One new window', '一扇新窗戶'], ['Paid', '3,000 dollars', '付了三千元'], ['Note', 'The boy in the red cap wants us to come on Sunday, because nobody will be at school.', '戴紅帽子的男生要我們星期天來裝，因為學校沒有人。']] }
    ],
    lie: [
      { w: 'nina', any: [[2, ['found', 'desk']]], L: [['nina', 'OK, you are right. I lost the key at about two o’clock.', '好吧，你說得對。我兩點左右把鑰匙弄丟了。'], ['nina', 'I was scared, so I didn’t tell anyone. Later, it was on my desk again!', '我很害怕，所以沒告訴任何人。後來它又出現在我桌上！']], now: ['I lost the key at two. Later, someone put it back on my desk.', '我兩點弄丟鑰匙，後來有人放回我桌上。'] },
      { w: 'leo', any: [[2, ['photo']]], L: [['leo', 'Fine. My sister is the singer. I wanted to surprise her with flowers.', '好啦，主唱是我姊姊，我想送花給她一個驚喜。'], ['leo', 'I left my stand at two thirty. Please don’t tell my teacher!', '我兩點半離開攤子。拜託不要告訴老師！']], now: ['I was at the show from two thirty to three. My sister is the singer.', '我兩點半到三點都在看表演，主唱是我姊姊。'] },
      { w: 'oscar', any: [[2, ['desk']], [1, ['photo', 'slip']]], L: [['oscar', 'That... that was a mistake. I just wanted to help Nina!', '那個……那是誤會，我只是想幫 Nina！'], ['oscar', 'I took the key, but I gave it back. That’s all!', '我拿了鑰匙，但我有還回去。就這樣！']], now: ['I took the key from the help desk, but I gave it back.', '我從服務台拿了鑰匙，但我有還回去。'] }
    ],
    ask: [
      { q: ['Who took the money?', '誰拿了錢？'], o: [['Nina', 'Nina', 0], ['Leo', 'Leo', 0], ['Mia', 'Mia', 0], ['Mr. Ho', '何先生', 0], ['Oscar', 'Oscar', 1]] },
      { q: ['How did this person open the box?', '他怎麼打開箱子的？'], o: [['with the lost key from the help desk', '用服務台那把弄丟的鑰匙', 1], ['with a heavy stone', '用很重的石頭', 0], ['The box was never closed.', '箱子本來就沒關', 0]] },
      { q: ['When did it happen?', '什麼時候發生的？'], o: [['before the rain started', '下雨之前', 0], ['during the show', '表演的時候', 1], ['after three o’clock', '三點以後', 0]] },
      { q: ['Why?', '為什麼？'], o: [['to buy a gift for a sister', '要買禮物給姊妹', 0], ['to pay for a broken window', '要賠打破的窗戶', 1], ['to buy a lot of noodles', '要買很多麵', 0]] }
    ],
    end: [
      ['oscar', 'Yes. It was me. A ring from my game hit the window, and I was so scared.', '對，是我。我遊戲的圈圈打到窗戶，我好害怕。'],
      ['oscar', 'I didn’t have 3,000 dollars, and I didn’t want my mom to worry.', '我沒有三千元，也不想讓媽媽擔心。'],
      ['nina', 'Oscar, why didn’t you just tell us? We are friends.', 'Oscar，你怎麼不直接跟我們說？我們是朋友啊。'],
      ['oscar', 'I planned to give it back, a little every week. But I know it was wrong.', '我打算每個星期還一點，但我知道這樣是錯的。'],
      ['leo', 'You can help me at the noodle stand. I will pay you, and you can pay the animals.', '你可以來麵攤幫我。我付你錢，你再還給動物們。'],
      ['oscar', 'Really? Thank you. Next time, I will tell the truth first.', '真的嗎？謝謝你。下次我會先說實話。'],
      ['pup', 'Telling the truth is hard. Hiding it is harder. Case closed!', '說實話很難，隱瞞更難。結案！']
    ],
    talk: [['What would you do if you broke a window at school?', '如果你打破了學校的窗戶，你會怎麼做？'], ['Did Nina do anything wrong? Why?', 'Nina 有做錯什麼嗎？為什麼？'], ['Is Leo’s idea a good one? Do you have a better idea?', 'Leo 的辦法好嗎？你有更好的辦法嗎？']] },

  // ───────────────────────── 2
  { id: 'paint', n: '還沒乾的名畫', en: 'The Wet Painting', d: [10, 19], lv: 1, room: 'museum', s: '一百多年的名畫，顏料竟然是濕的。',
    tm: [['six o’clock', '六點'], ['eight o’clock', '八點'], ['nine o’clock', '九點'], ['nine ten', '九點十分'], ['nine twenty-five', '九點二十五分']],
    open: [
      ['pup', 'Welcome to the Old Town Museum. Today it is in serious trouble.', '歡迎來到老城博物館，今天它遇到大麻煩了。'],
      ['vance', 'This is "The Girl in the Boat." It is our most famous painting, and it is more than one hundred years old.', '這是〈船上的女孩〉，我們最有名的畫，有一百多年了。'],
      ['vance', 'This morning, a little boy touched it. Look at his finger. It’s blue!', '今天早上有個小男孩碰了它一下。你看他的手指，是藍色的！'],
      ['pup', 'Old paint is always dry. So this is not the real painting. It’s a copy!', '老顏料一定是乾的，所以這不是真的畫，是仿製品！'],
      ['vance', 'Someone took the real one last night. Please find it before the holiday begins!', '昨晚有人拿走了真的那幅。請在放假前找到它！']
    ],
    cast: [
      { id: 'vance', n: 'Ms. Vance', z: '館長', c: '#6a3a6a', a: { skin: 's2', hair: 'buns', hc: 'silver', body: 'slim', top: 'suit', tc: 'purple', acc: 'glasses', deco: 'necklace', eyes: 'cool' },
        say: [
          ['I have worked here for twenty years. This museum is my whole life.', '我在這裡工作二十年了，這間博物館就是我的人生。'],
          ['We close at six. After nine, only the night guard can stay.', '我們六點關門，九點以後只有夜班警衛可以留下。'],
          ['The painting was fine at eight. I looked at it before I left my office.', '八點的時候畫還好好的，我離開辦公室前看過。'],
          ['The museum’s birthday is next week. We are preparing a special party.', '下星期是博物館的生日，我們正在準備特別的派對。']
        ],
        me: { t: [['Three months ago, a man asked you for the painting. You sent him a cold letter. Now you feel bad about it.', '三個月前有個人來要那幅畫，你寄了一封冷冰冰的信給他，現在你覺得很過意不去。'], ['Last night, you forgot to lock the back door.', '昨晚你忘了鎖後門。']],
          f: [['Three months ago, a man asked me for the painting. I sent him a cold letter.', '三個月前有個人來要那幅畫，我寄了一封冷淡的信給他。'], ['I forgot to lock the back door last night.', '我昨晚忘了鎖後門。']],
          m: [['Don’t tell anyone about the back door.', '不要讓人知道後門的事。'], ['Ask Ivy when she finished the copy.', '問 Ivy 她什麼時候畫完仿製品的。']] } },
      { id: 'theo', n: 'Theo', z: '夜班警衛', c: '#2c4a7a', a: { skin: 's4', hair: 'buzz', hc: 'black', body: 'muscle', top: 'uniform', tc: 'navy', eyes: 'sleepy', acc: 'none' },
        say: [
          ['I walk around the museum every night. I check every door.', '我每天晚上都在博物館裡巡邏，檢查每一扇門。'],
          ['The lights went out at nine ten. They came back ten minutes later.', '九點十分停電，十分鐘後又亮了。'],
          ['I was awake all night. I never even sat down.', '我整晚都醒著，連坐都沒坐。'],
          ['I saw nobody. But I smelled something sweet near my desk.', '我沒看到任何人，但我的桌子附近有甜甜的味道。']
        ],
        me: { t: [['Someone left a cake on your desk with a card: "For our strong night guard." You ate it and fell asleep.', '有人在你桌上放了蛋糕，卡片寫著「給我們強壯的夜班警衛」。你吃完就睡著了。'], ['A heavy sound woke you up at nine fifteen. It came from the back door.', '九點十五分一個沉重的聲音把你吵醒，是從後門傳來的。']],
          f: [['Someone gave me a cake. I ate it, and I fell asleep.', '有人送我蛋糕，我吃完就睡著了。'], ['A heavy sound woke me up at nine fifteen. It came from the back door.', '九點十五分，後門傳來沉重的聲音，把我吵醒。']],
          m: [['Say that you were awake, until someone shows you the photo.', '說你整晚都醒著，直到有人拿出那張照片。'], ['Find out who gave you the cake.', '查出蛋糕是誰給的。']] } },
      { id: 'ivy', n: 'Ivy', z: '畫畫老師', c: '#2f7a5a', a: { skin: 's1', hair: 'wavy', hc: 'red', body: 'slim', top: 'apron', tc: 'green', acc: 'beret', eyes: 'big', cheek: 'freckle', hold: 'brush' },
        say: [
          ['I teach painting here. My lessons are easy and fun!', '我在這裡教畫畫，我的課簡單又好玩！'],
          ['I love "The Girl in the Boat." The water is very difficult to paint.', '我很愛〈船上的女孩〉，水非常難畫。'],
          ['I have never painted that picture myself.', '我自己從來沒畫過那幅畫。'],
          ['My lesson ended at eight, and I took the bus home.', '我的課八點結束，然後我搭公車回家。']
        ],
        me: { t: [['You painted the copy. Ms. Vance asked you to make it for the birthday party. It is a secret.', '仿製品是你畫的。Ms. Vance 請你為生日派對畫的，這是祕密。'], ['You put it in the history room on Friday, because the paint was still wet.', '因為顏料還沒乾，你星期五把它放在歷史教室。']],
          f: [['I painted the copy. It was a surprise for the museum’s birthday.', '仿製品是我畫的，那是給博物館的生日驚喜。'], ['I put it in the history room on Friday, because it was still wet.', '因為還沒乾，我星期五把它放在歷史教室。']],
          m: [['Keep the surprise a secret as long as you can.', '盡量守住這個驚喜。'], ['Find out who uses the history room.', '查出誰在用歷史教室。']] } },
      { id: 'reed', n: 'Professor Reed', z: '歷史老師', c: '#7a5a2a', k: 1, a: { skin: 's2', hair: 'short', hc: 'silver', body: 'lean', top: 'jacket', tc: 'orange', deco: 'beard', acc: 'none', eyes: 'round' },
        say: [
          ['I teach history. My group meets here every Saturday.', '我教歷史，我的讀書會每個星期六在這裡聚會。'],
          ['I am interested in old letters and old families.', '我對老信件和老家族很有興趣。'],
          ['I was sick yesterday. I went home at five and never left my bed.', '我昨天生病，五點就回家，一直躺在床上。'],
          ['A painting should be with the people who love it. Don’t you think so?', '畫應該跟愛它的人在一起，你不覺得嗎？']
        ],
        me: { t: [['You did it. The girl in the painting is your grandmother. Your poor family sold it long ago.', '是你做的。畫裡的女孩是你奶奶，你們家以前很窮，很久以前把畫賣掉了。'], ['You gave Theo a cake. At nine ten, you turned off the power and put Ivy’s copy on the wall.', '你送蛋糕給 Theo。九點十分你關掉電源，把 Ivy 的仿製品掛到牆上。'], ['You took the real painting home in a taxi.', '你搭計程車把真的畫帶回家。']],
          f: [['I did it. The girl in the painting is my grandmother.', '是我做的。畫裡的女孩是我奶奶。'], ['I gave Theo a cake. Then I turned off the power and put the copy on the wall.', '我送蛋糕給 Theo，然後關掉電源，把仿製品掛到牆上。'], ['I took the real painting home in a taxi.', '我搭計程車把真的畫帶回家了。']],
          m: [['Make the others believe that you were at home.', '讓大家相信你在家。'], ['Try to make them think about Ivy.', '試著讓大家懷疑 Ivy。'], ['If they choose you, tell them about your grandmother.', '如果大家選了你，就告訴他們奶奶的故事。']] } },
      { id: 'ben', n: 'Ben', z: '修理工', c: '#4a6a2a', a: { skin: 's3', hair: 'curly', hc: 'black', body: 'normal', top: 'tank', tc: 'teal', acc: 'goggles', eyes: 'happy', mouth: 'smile' },
        say: [
          ['I fix things here: lights, doors, windows, everything.', '我在這裡修東西：燈、門、窗戶，什麼都修。'],
          ['The power box is below the stairs, near the history room.', '電箱在樓梯下面，歷史教室附近。'],
          ['Somebody turned the power off by hand. It didn’t break.', '電源是有人用手關掉的，不是壞掉。'],
          ['I finished work at seven and had dinner with a group of friends.', '我七點下班，然後跟一群朋友吃晚餐。']
        ],
        me: { t: [['You came back at nine twenty to pick up your phone. You saw a man with something big under his coat.', '你九點二十分回來拿手機，看到一個男人的大衣下面有個很大的東西。'], ['You were scared, so you hid and said nothing.', '你很害怕，所以躲起來，什麼都沒說。']],
          f: [['I came back at nine twenty. I saw a man with something big under his coat.', '我九點二十分回來過，看到一個男人的大衣下面有很大的東西。'], ['I was scared, so I hid and said nothing.', '我很害怕，所以躲起來，什麼都沒說。']],
          m: [['Tell the truth only when someone asks, "Did you see anyone?"', '有人問「你有看到誰嗎？」的時候才說實話。'], ['Ask Professor Reed how he feels today.', '問 Professor Reed 今天身體怎麼樣。']] } }
    ],
    ev: [
      { id: 'copy', free: 1, n: ['the copy', '牆上的仿製品'], k: 'obj', b: [['The blue paint is still wet. It needs about a week to dry.', '藍色顏料還是濕的，大約要一個星期才會乾。'], ['There is a small letter "I" behind it, in the corner.', '背面的角落有一個小小的字母「I」。']] },
      { id: 'hours', free: 1, n: ['the museum’s day', '博物館的一天'], k: 'plan', h: 'YESTERDAY', t: [['6:00', 'The museum closes.', '博物館關門'], ['8:00', 'The painting lesson ends.', '畫畫課結束'], ['9:00', 'The night guard starts work.', '夜班警衛上班'], ['9:10', 'The power goes off.', '停電'], ['9:20', 'The power comes back.', '恢復供電']] },
      { id: 'guard', x: 14, y: 68, at: ['the guard’s desk', '警衛的桌子'], n: ['a photo of the guard', '警衛的照片'], k: 'photo', pic: 'guard', b: [['9:05 p.m. The museum camera', '晚上 9:05，博物館的攝影機', 'h'], ['Theo is asleep in his chair. There is half a piece of cake in his hand.', 'Theo 在椅子上睡著了，手上還有半塊蛋糕。'], ['A card says, "For our strong night guard."', '卡片上寫著「給我們強壯的夜班警衛」。']] },
      { id: 'notebook', x: 34, y: 60, at: ['the history room', '歷史教室'], n: ['Ivy’s notebook', 'Ivy 的筆記本'], k: 'book', h: 'Ivy', t: [['Mon.', 'Begin the copy of "The Girl in the Boat."', '開始畫〈船上的女孩〉的仿製品'], ['Fri.', 'Finish it! Put it in the history room to dry.', '畫完了！放在歷史教室晾乾'], ['!!', 'It is a surprise for the museum’s birthday. Don’t tell anyone!', '這是博物館生日的驚喜，不要告訴任何人！']] },
      { id: 'power', x: 84, y: 60, at: ['below the stairs', '樓梯下面'], n: ['a card near the power box', '電箱旁的卡片'], k: 'note', b: [['Someone turned off the power by hand and dropped this card:', '有人用手關掉電源，掉了這張卡片：', 'h'], ['HISTORY GROUP. Every Saturday. Bring your old family letters!', '歷史讀書會，每個星期六，帶你家的老信件來！']] },
      { id: 'taxi', x: 66, y: 74, at: ['the back door', '後門的地上'], n: ['a taxi receipt', '計程車收據'], k: 'slip', h: 'TOWN TAXI', t: [['9:25 p.m.', 'From the museum’s back door to 12 Hill Street', '從博物館後門到山丘街 12 號'], ['1 man', 'He had something flat and big, covered with a coat.', '一名男子，帶著一個又扁又大的東西，用大衣蓋著'], ['Note', 'He said, "Drive slowly. It’s my grandmother."', '他說：「開慢一點，這是我奶奶。」']] },
      { id: 'letter', x: 47, y: 82, at: ['the office desk', '辦公桌抽屜'], n: ['an old letter', '一封信'], k: 'letter', b: [['Professor Reed, 12 Hill Street', '山丘街 12 號，Reed 教授', 'h'], ['Thank you for your letter. The girl may be your grandmother, but the past is difficult to prove.', '謝謝您的來信。那個女孩也許是您的奶奶，但是過去的事很難證明。'], ['We cannot give you the painting. Please do not ask again.', '我們不能把畫給您，請不要再問了。'], ['Ms. Vance', 'Ms. Vance', 's']] }
    ],
    near: { 'reed|2|letter': '這封信說出他住在哪裡，也說出他為什麼想要那幅畫。可是要證明他昨晚不在床上，還要另一樣東西。', 'reed|2|power': '卡片說有讀書會的人去過電箱那裡，可是沒有寫是誰、哪一天掉的。' },
    lie: [
      { w: 'theo', any: [[2, ['guard']]], L: [['theo', 'All right, I fell asleep. Someone left a cake on my desk, and I love cake.', '好吧，我睡著了。有人在我桌上放了蛋糕，我最愛蛋糕了。'], ['theo', 'At nine fifteen, a heavy sound near the back door woke me up. It was dark, and I was scared.', '九點十五分，後門附近一個沉重的聲音把我吵醒。那時很暗，我好害怕。']], now: ['I was asleep until nine fifteen. Then I heard a heavy sound near the back door.', '我睡到九點十五分，然後聽到後門附近有沉重的聲音。'] },
      { w: 'ivy', any: [[2, ['notebook', 'copy']]], L: [['ivy', 'You found it! Yes, I painted the copy. But it was a birthday surprise for the museum!', '被你發現了！對，仿製品是我畫的，但那是給博物館的生日驚喜！'], ['ivy', 'I put it in the history room to dry. Anyone in that room could see it.', '我把它放在歷史教室晾乾，進去的人都看得到。']], now: ['I painted the copy and put it in the history room to dry.', '仿製品是我畫的，我放在歷史教室晾乾。'] },
      { w: 'reed', any: [[2, ['taxi']]], L: [['reed', 'The taxi... I forgot about the taxi.', '計程車……我忘了計程車。'], ['reed', 'OK, I was here last night. But I only came to pick up my books!', '好，我昨晚是在這裡，但我只是來拿書！']], now: ['I was here last night, but I only came to pick up my books.', '我昨晚在這裡，但我只是來拿書。'] }
    ],
    ask: [
      { q: ['Who took the real painting?', '誰拿走了真的畫？'], o: [['Ms. Vance', 'Ms. Vance', 0], ['Theo', 'Theo', 0], ['Ivy', 'Ivy', 0], ['Professor Reed', 'Reed 教授', 1], ['Ben', 'Ben', 0]] },
      { q: ['How?', '怎麼做的？'], o: [['He broke a window and ran away fast.', '他打破窗戶，很快跑掉', 0], ['He turned off the power and put the copy on the wall.', '他關掉電源，把仿製品掛到牆上', 1], ['He hid in the museum until morning.', '他躲在博物館裡直到早上', 0]] },
      { q: ['When?', '什麼時候？'], o: [['before the museum closed', '博物館關門之前', 0], ['when the lights were out', '停電的時候', 1], ['this morning, with the visitors', '今天早上，跟著遊客', 0]] },
      { q: ['Why?', '為什麼？'], o: [['The girl in the painting is his grandmother.', '畫裡的女孩是他奶奶', 1], ['He wanted to sell it to a famous person.', '他想把畫賣給有名的人', 0], ['He was angry with the painting teacher.', '他在生畫畫老師的氣', 0]] }
    ],
    end: [
      ['reed', 'Yes, it was me. The girl in the boat is my grandmother. She was twelve years old.', '對，是我。船上的女孩是我奶奶，那時候她十二歲。'],
      ['reed', 'My family was poor. They sold the painting to pay the hospital.', '我們家很窮，為了付醫藥費，把畫賣掉了。'],
      ['vance', 'I didn’t understand how much it meant to you. My letter was cold. I am sorry.', '我不知道這幅畫對你這麼重要。我的信太冷淡了，對不起。'],
      ['vance', 'I also forgot to lock the back door. But you can’t just take things in the dark, Professor.', '後門也是我忘了鎖。可是教授，你不能趁黑把東西拿走。'],
      ['reed', 'I know. I put her on my wall, but I couldn’t sleep. She looked at me all night.', '我知道。我把她掛在牆上，卻睡不著，她整晚看著我。'],
      ['ivy', 'I have an idea! You can take my copy home. The real one stays here, with her name and her story beside it.', '我有個主意！你把我的仿製品帶回家，真的留在這裡，旁邊寫上她的名字和故事。'],
      ['reed', 'Her name was Rose. She would be so proud.', '她叫 Rose，她一定會很驕傲。'],
      ['pup', 'Now every visitor will know her name. Case closed!', '以後每個來參觀的人都會知道她的名字。結案！']
    ],
    talk: [['Who should keep the painting, the museum or the family? Why?', '畫應該屬於博物館還是那個家庭？為什麼？'], ['What old thing is important to your family?', '你們家有什麼重要的老東西？'], ['How can you write "no" to someone in a kind way?', '要怎麼溫和地寫信拒絕別人？']] },

  // ───────────────────────── 3
  { id: 'ghost', n: '老屋裡的燈光', en: 'The Light in the Old House', d: [20, 29], lv: 2, room: 'oldhouse', s: '每天晚上九點，沒有人住的老屋會亮燈，還有聲音大喊。',
    tm: [['half past eight', '八點半'], ['nine last night', '昨晚九點'], ['three weeks ago', '三個星期前'], ['the end of last month', '上個月底']],
    open: [
      ['pup', 'This is a small, quiet village. But strange things are happening here.', '這是一個安靜的小村子，可是發生了奇怪的事。'],
      ['plum', 'Every night at nine, a light moves through my old house. Then a terrible voice shouts, "Get out!"', '每天晚上九點，有一道光在我的老屋裡移動，然後一個可怕的聲音大喊：「出去！」'],
      ['plum', 'I am so afraid! Who would play a trick on a poor old woman?', '我好害怕！誰會這樣捉弄一個可憐的老太太？'],
      ['pup', 'People say it is a ghost. But a ghost doesn’t need a machine, and I can smell a machine.', '大家說是鬼。但鬼不需要機器，而我聞到機器的味道。'],
      ['pup', 'Someone real is doing this. Let’s find out who!', '這是真人做的，我們來查出是誰！']
    ],
    cast: [
      { id: 'plum', n: 'Mrs. Plum', z: '茶屋老闆・老屋主人', c: '#8a4a7a', k: 1, a: { skin: 's2', hair: 'buns', hc: 'silver', body: 'chubby', top: 'apron', tc: 'purple', acc: 'flower', eyes: 'happy', cheek: 'blush', mouth: 'smile' },
        say: [
          ['I am the owner of the tea house and the old house across the street.', '茶屋和對街的老屋都是我的。'],
          ['The ghost is terrible for my business. Nobody visits my tea house now.', '那個鬼害慘了我的生意，現在沒有人來我的茶屋。'],
          ['I don’t know how to use a machine. Even my phone is too hard for me!', '我不會用機器，連手機對我來說都太難了！'],
          ['I always go to bed at half past eight.', '我總是八點半就上床睡覺。']
        ],
        me: { t: [['You did it. You are the ghost! Your tea house was almost empty, and you were going to close it.', '是你做的，你就是那個鬼！你的茶屋快沒有客人了，本來打算關門。'], ['You bought a sound machine and a moving light. Dan carried the box, but he doesn’t know what was inside.', '你買了聲音機器和會移動的燈。箱子是 Dan 載來的，但他不知道裡面是什麼。'], ['You also sent a story to the newspaper.', '你還投稿給報紙。']],
          f: [['I am the ghost! My tea house was almost empty, and I was going to close it.', '我就是那個鬼！我的茶屋快沒有客人了，本來打算關門。'], ['I bought a sound machine and a moving light. Dan carried the box.', '我買了聲音機器和會移動的燈，箱子是 Dan 載來的。'], ['I sent the story to the newspaper.', '是我投稿給報紙的。']],
          m: [['Act like a poor, scared old woman.', '演一個可憐又害怕的老太太。'], ['Make them think about Mr. Gold.', '讓大家懷疑 Mr. Gold。'], ['If they choose you, tell them why the village needs visitors.', '如果大家選了你，就說出村子為什麼需要遊客。']] } },
      { id: 'kai', n: 'Kai', z: '住隔壁的學生', c: '#2f6fb5', a: { skin: 's3', hair: 'messy', hc: 'black', body: 'slim', top: 'hoodie', tc: 'sky', eyes: 'big', cheek: 'band' },
        say: [
          ['I am a student. I live beside the old house.', '我是學生，住在老屋旁邊。'],
          ['I was at home every night. I was busy with my homework.', '我每天晚上都在家，忙著寫功課。'],
          ['I heard the voice from my room. It says the same thing at the same time every night.', '我在房間聽過那個聲音，每天晚上同一時間說同樣的話。'],
          ['I am not afraid of ghosts. I am afraid of math.', '我不怕鬼，我怕數學。']
        ],
        me: { t: [['You go to the old house every night, because you feed a hungry dog in the yard. Your mom hates dogs.', '你每天晚上都去老屋，因為你在院子裡餵一隻餓肚子的狗。你媽媽討厭狗。'], ['Once, you saw someone in the house with a light and a cup of tea.', '有一次你看到屋裡有人拿著燈，還端著一杯茶。']],
          f: [['I go to the old house every night. I feed a hungry dog in the yard.', '我每天晚上都去老屋，在院子裡餵一隻餓肚子的狗。'], ['Once, I saw someone in the house with a light and a cup of tea.', '有一次我看到屋裡有人拿著燈，還端著一杯茶。']],
          m: [['Keep the dog a secret, until someone shows you the homework.', '守住狗的祕密，直到有人拿出那張作業。'], ['Find out who drinks tea at night.', '查出誰晚上喝茶。']] } },
      { id: 'gold', n: 'Mr. Gold', z: '糖果工廠老闆', c: '#9a7a1a', a: { skin: 's2', hair: 'side', hc: 'black', body: 'big', top: 'suit', tc: 'black', deco: 'bowtie', acc: 'none', eyes: 'cool', mouth: 'grin' },
        say: [
          ['My factory makes the most delicious candy in the area.', '我的工廠做的糖果是這一帶最好吃的。'],
          ['I am a busy man. I have never been interested in that dirty old house.', '我很忙，我對那間又髒又舊的房子從來沒興趣。'],
          ['Do you smell something sweet at night? It is just my factory.', '晚上聞到甜甜的味道？那只是我的工廠。'],
          ['A ghost? What a stupid story!', '鬼？真是愚蠢的故事！']
        ],
        me: { t: [['You wanted to buy the old house, because your factory needs more land. Mrs. Plum said no.', '你想買老屋，因為工廠需要更多土地。Mrs. Plum 拒絕了。'], ['You gave up. But now you sell a lot of candy to the visitors.', '你放棄了，但現在你賣很多糖果給遊客。']],
          f: [['I wanted to buy the old house, but Mrs. Plum said no.', '我想買老屋，但 Mrs. Plum 拒絕了。'], ['I gave up. But now I sell a lot of candy to the visitors.', '我放棄了，但現在我賣很多糖果給遊客。']],
          m: [['Say that you never wanted the house, until someone shows you the letter.', '說你從來不想要那間房子，直到有人拿出那封信。'], ['Ask Mrs. Plum how many visitors she has.', '問 Mrs. Plum 她有多少客人。']] } },
      { id: 'elena', n: 'Elena', z: '外國旅客', c: '#2f7a7a', a: { skin: 's5', hair: 'long', hc: 'blonde', body: 'slim', top: 'jacket', tc: 'teal', acc: 'strawhat', eyes: 'lash', hold: 'camera' },
        say: [
          ['I am from a foreign country, and I am still learning your language.', '我來自外國，還在學你們的語言。'],
          ['I sleep at the tea house. Every room is full. I almost didn’t get one!', '我住在茶屋，每個房間都滿了，我差點訂不到！'],
          ['I opened my window at nine last night. Mrs. Plum’s room was empty, but her light was on.', '昨晚九點我打開窗戶，Mrs. Plum 的房間沒有人，燈卻亮著。'],
          ['The tea here has a wonderful taste. I drink three cups a day.', '這裡的茶很好喝，我一天喝三杯。']
        ],
        me: { t: [['You are a writer. You came here to write about the ghost, but you didn’t tell anyone.', '你是作家，來這裡是要寫那個鬼的故事，但你沒告訴任何人。'], ['You asked the newspaper, "Who sent you the story?" They said, "An old woman."', '你問過報社：「故事是誰投稿的？」他們說：「一位老太太。」']],
          f: [['I am a writer. I came here to write about the ghost.', '我是作家，我是來寫那個鬼的故事的。'], ['I asked the newspaper. They said an old woman sent them the story.', '我問過報社，他們說故事是一位老太太投稿的。']],
          m: [['Hide your real job as long as you can.', '盡量隱瞞你真正的工作。'], ['Tell them about the newspaper only when someone shows it to you.', '有人拿出報紙的時候，才說出你問到的事。']] } },
      { id: 'dan', n: 'Dan', z: '公車司機', c: '#4a5a7a', a: { skin: 's4', hair: 'short', hc: 'brown', body: 'sturdy', top: 'uniform', tc: 'navy', acc: 'sunglasses', deco: 'mustache', mouth: 'smile' },
        say: [
          ['I drive the only bus here. There is no traffic, so it is easy.', '我開這裡唯一的公車。沒什麼車，所以很輕鬆。'],
          ['A month ago, my bus was empty. Now every seat is taken.', '一個月前我的公車是空的，現在每個座位都有人。'],
          ['Three weeks ago, I brought a heavy box from the city for someone in the village.', '三個星期前，我從城裡載了一個很重的箱子給村裡的人。'],
          ['I can’t tell you who. A good driver doesn’t talk about other people’s things.', '我不能告訴你是誰。好司機不會說別人的事。']
        ],
        me: { t: [['The box was for the tea house. You think there was a new oven in it.', '那個箱子是給茶屋的，你以為裡面是新烤箱。'], ['You love the ghost! You were going to lose your job, but now your bus is full.', '你超愛那個鬼！你本來要失業了，現在公車都客滿。']],
          f: [['The box was for the tea house. I thought there was a new oven in it.', '那個箱子是給茶屋的，我以為裡面是新烤箱。'], ['I love the ghost! My bus is full now, so I can keep my job.', '我超愛那個鬼！現在公車都客滿，我不用失業了。']],
          m: [['Don’t say the name of the tea house. Say only, "It was for an old friend."', '不要說出茶屋的名字，只說「是給一個老朋友的」。'], ['Ask: "Who is happy that the visitors come?"', '問：「遊客來了，誰最高興？」']] } }
    ],
    ev: [
      { id: 'lamp', free: 1, n: ['a strange light', '奇怪的燈'], k: 'obj', b: [['A small light on a toy car. It crosses the room by itself at nine o’clock.', '一盞裝在玩具車上的小燈，九點會自己橫越房間。'], ['The house is dirty, but this machine is clean and new.', '房子很髒，但這台機器又乾淨又新。']] },
      { id: 'yard', free: 1, n: ['footprints in the yard', '院子裡的腳印'], k: 'obj', b: [['There are two kinds of footprints. One is small, with a dog’s beside it.', '有兩種腳印，一種小小的，旁邊有狗的腳印。'], ['The other comes from the street and goes straight to the front door.', '另一種從馬路過來，直直走到前門。']] },
      { id: 'work', x: 13, y: 72, at: ['the back yard', '後院門口'], n: ['a piece of homework', '一張作業'], k: 'note', b: [['Math homework. Name: Kai', '數學作業，姓名：Kai', 'h'], ['Someone found it last night in the yard of the old house. A dog bit the corner.', '昨晚有人在老屋的院子撿到，角落被狗咬過。'], ['Kai wrote, "Good boy! I will bring you more rice tomorrow."', 'Kai 寫著：「乖狗狗！明天我再帶飯來給你。」']] },
      { id: 'offer', x: 52, y: 65, at: ['the desk', '舊書桌'], n: ['a letter to Mrs. Plum', '給 Mrs. Plum 的信'], k: 'letter', b: [['Dear Mrs. Plum,', '親愛的 Mrs. Plum：', 'h'], ['I would like to buy your old house. My factory needs the land. Please make a quick decision.', '我想買您的老屋，我的工廠需要那塊地，請快點決定。'], ['Mr. Gold', 'Mr. Gold', 's'], ['(She wrote on it: "No! I will never sell my village.")', '（她在上面寫：「不！我絕不會賣掉我的村子。」）']] },
      { id: 'guests', x: 79, y: 67, at: ['the tea table', '茶桌'], n: ['the tea house book', '茶屋的帳本'], k: 'book', h: 'VISITORS', t: [['Week 1', '4 visitors', '第一週：4 位客人'], ['Week 2', '3 visitors. Maybe I should close.', '第二週：3 位。也許我該關門了'], ['Week 3', 'The ghost appears! 38 visitors', '第三週：鬼出現了！38 位'], ['Week 4', '61 visitors. Every room is full!', '第四週：61 位，房間全滿！']] },
      { id: 'machine', x: 36, y: 85, at: ['under the carpet', '地毯下面'], n: ['a shop receipt', '商店收據'], k: 'slip', h: 'CITY MACHINES', t: [['1', 'sound machine', '聲音機器一台'], ['1', 'small light on a car', '玩具車小燈一個'], ['1', 'lesson: "How to use your machine"', '教學課程：「怎麼使用你的機器」'], ['To', 'The tea house. Send it by bus.', '寄到茶屋，用公車載']] },
      { id: 'news', x: 88, y: 34, at: ['the shelf', '架子上'], n: ['a newspaper', '報紙'], k: 'news', h: 'THE GHOST VILLAGE', b: [['Is it real? Come and see it with your own eyes!', '是真的嗎？親眼來看看！'], ['A person from the village sent us this story. "Please don’t print my name," the letter said.', '村裡的一個人把故事寄給我們，信上說：「請不要登我的名字。」'], ['"The young people have left. We only want someone to visit us again."', '「年輕人都離開了，我們只是希望有人再來看看我們。」']] }
    ],
    near: { 'plum|1|news': '報紙說有人希望遊客來，可是要證明「沒有人來」這句是假的，找一個有數字的東西。', 'plum|3|machine': '收據說機器送到茶屋。那她說的哪一句，跟「機器」有關？' },
    lie: [
      { w: 'kai', any: [[1, ['work']]], L: [['kai', 'OK, OK! I go to the yard every night. I feed a hungry dog there.', '好啦好啦！我每天晚上都去那個院子，餵一隻餓肚子的狗。'], ['kai', 'I once saw someone in the house. That person was holding a light and a cup of tea!', '我有一次看到屋裡有人，手上拿著燈，還有一杯茶！']], now: ['I feed a dog in the yard every night. I once saw someone inside with a cup of tea.', '我每天晚上在院子餵狗，有一次看到裡面有人端著一杯茶。'] },
      { w: 'gold', any: [[1, ['offer']]], L: [['gold', 'Fine! I wanted the land for my factory. But she said no, so I stopped asking.', '好吧！我的工廠想要那塊地。但她拒絕了，我就沒再問。'], ['gold', 'I make candy, not ghosts!', '我做的是糖果，不是鬼！']], now: ['I wanted to buy the house, but Mrs. Plum said no.', '我想買那間房子，但 Mrs. Plum 拒絕了。'] },
      { w: 'plum', any: [[1, ['guests']], [2, ['machine']]], L: [['plum', 'Oh... You found that. Well, perhaps a few more people came.', '噢……被你找到了。嗯，也許客人是多了一點點。'], ['plum', 'But I am still a poor old woman! Would you like some tea?', '但我還是個可憐的老太太啊！要不要喝杯茶？']], now: ['Perhaps a few more people came. Would you like some tea?', '也許客人是多了一點點。要不要喝杯茶？'] }
    ],
    ask: [
      { q: ['Who is the ghost?', '鬼是誰？'], o: [['Kai', 'Kai', 0], ['Mr. Gold', 'Mr. Gold', 0], ['Elena', 'Elena', 0], ['Dan', 'Dan', 0], ['Mrs. Plum', 'Mrs. Plum', 1]] },
      { q: ['How does the ghost work?', '那個鬼是怎麼做出來的？'], o: [['with a sound machine and a light on a toy car', '用聲音機器和玩具車上的燈', 1], ['Someone shouts from the window every night.', '有人每天晚上從窗戶大喊', 0], ['A dog runs through the house with a light.', '一隻狗帶著燈跑過房子', 0]] },
      { q: ['Who helped, but didn’t know it?', '誰幫了忙，自己卻不知道？'], o: [['Kai fed the dog.', 'Kai 餵了狗', 0], ['Dan brought the box on his bus.', 'Dan 用公車載了箱子來', 1], ['Mr. Gold made the candy.', 'Mr. Gold 做了糖果', 0]] },
      { q: ['Why?', '為什麼？'], o: [['to sell the house for more money', '要把房子賣貴一點', 0], ['to bring visitors back to the village', '要讓遊客回到村子', 1], ['to keep Kai away from the yard', '不讓 Kai 靠近院子', 0]] }
    ],
    end: [
      ['plum', 'You are clever. Yes, I am the ghost. A month ago, I was going to close the tea house.', '你很聰明。對，我就是那個鬼。一個月前，我本來要把茶屋關掉了。'],
      ['plum', 'The young people left. The bus was empty. I didn’t want my village to die.', '年輕人都走了，公車空空的。我不想讓村子就這樣消失。'],
      ['plum', 'So I gave people a good story. Everyone likes to be a little afraid.', '所以我給大家一個好故事。每個人都喜歡被嚇一點點。'],
      ['elena', 'I must tell you something, too. I am a writer. I came here for the ghost.', '我也要說一件事。我是作家，我是為了那個鬼來的。'],
      ['elena', 'But your cakes, your stories, and this quiet village are more interesting than any ghost.', '可是你的蛋糕、你的故事，還有這個安靜的村子，比什麼鬼都有趣。'],
      ['kai', 'Can the dog stay in the old house? He is a real one!', '那隻狗可以住在老屋嗎？牠可是真的！'],
      ['plum', 'He can. And no more tricks. My new sign will say, "There is no ghost here. Come in for tea."', '可以。以後不騙人了，我的新招牌會寫：「這裡沒有鬼，進來喝杯茶吧。」'],
      ['pup', 'That is the best sign I have ever read. Case closed!', '這是我讀過最棒的招牌。結案！']
    ],
    talk: [['Mrs. Plum told a lie to help her village. Is that OK?', 'Mrs. Plum 為了村子說謊，這樣可以嗎？'], ['How would you bring visitors to a small village?', '你會怎麼吸引遊客來小村子？'], ['Are you afraid of ghosts? Why or why not?', '你怕鬼嗎？為什麼？']] },

  // ───────────────────────── 4
  { id: 'test', n: '消失的考卷', en: 'The Test That Disappeared', d: [30, 39], lv: 2, room: 'office', s: '考試當天早上，三十份考卷不見了，只留下一張拼錯字的紙條。',
    tm: [['half past six', '六點半'], ['seven o’clock', '七點'], ['seven fifteen', '七點十五分'], ['seven thirty', '七點半'], ['ten to eight', '七點五十分']],
    open: [
      ['pup', 'Good morning, detective. This school seems too quiet. Something is wrong.', '早安，偵探。這間學校好像太安靜了，有點不對勁。'],
      ['prin', 'There is a big test today. But this morning, all thirty test papers were gone!', '今天有大考，可是早上三十份考卷全都不見了！'],
      ['prin', 'There was only a note on the desk.', '桌上只有一張紙條。'],
      ['pup', '"No test today. Go outside and enjoy nature. You need a diffrent lesson."', '「今天不考試。到外面享受大自然。你們需要不一樣的一課。」'],
      ['pup', 'Wait. Is that how you spell "different"? Look at it carefully!', '等一下，different 是這樣拼的嗎？仔細看！']
    ],
    who: { prin: { n: 'The Principal', z: '校長', c: '#3a3a5a', a: { skin: 's3', hair: 'side', hc: 'silver', body: 'sturdy', top: 'suit', tc: 'navy', deco: 'bowtie', acc: 'glasses', eyes: 'round' } } },
    cast: [
      { id: 'rita', n: 'Rita', z: '第一名的學生', c: '#7a3a8a', a: { skin: 's1', hair: 'braid', hc: 'black', body: 'slim', top: 'uniform', tc: 'white', acc: 'glasses', eyes: 'round', mouth: 'flat', hold: 'book' },
        say: [
          ['I always get the best grade. I never make a spelling mistake.', '我總是拿最好的成績，我從來不會拼錯字。'],
          ['I came at seven fifteen and studied alone in the corner of the library.', '我七點十五分到，自己一個人在圖書館角落念書。'],
          ['I wanted to take the test. A test is a pleasure for me!', '我想考試，考試對我來說是一種樂趣！'],
          ['I saw Max at ten to eight. He seemed thirsty and tired.', '我七點五十分看到 Max，他看起來又渴又累。']
        ],
        me: { t: [['Last week, you made a mistake on a test. You erased it and told nobody.', '上星期你考試錯了一題，你把它擦掉，沒有告訴任何人。'], ['This morning, you saw Miss Cole near the garbage. She was carrying a heavy box.', '今天早上你看到 Miss Cole 在垃圾場附近，搬著一個很重的箱子。']],
          f: [['I made a mistake on a test last week. I told nobody.', '我上星期考試錯了一題，沒有告訴任何人。'], ['This morning, I saw Miss Cole near the garbage. She was carrying a heavy box.', '今天早上我看到 Miss Cole 在垃圾場附近，搬著一個很重的箱子。']],
          m: [['Never let anyone say that you make mistakes.', '不要讓任何人說你也會犯錯。'], ['Tell the group about the box only if someone asks, "What did you see before class?"', '有人問「你上課前看到什麼？」才說出箱子的事。']] } },
      { id: 'max', n: 'Max', z: '上次不及格的學生', c: '#2f7a4a', a: { skin: 's4', hair: 'spiky', hc: 'brown', body: 'athletic', top: 'jersey', tc: 'green', acc: 'sweatband', eyes: 'dot', cheek: 'band' },
        say: [
          ['I failed the last test, so I studied really hard this time.', '我上次考試不及格，所以這次非常用功。'],
          ['My bus was late. I reached school at ten to eight.', '我的公車遲到了，我七點五十分才到學校。'],
          ['The cheer team’s poster? I didn’t help with it. I can’t write English!', '啦啦隊的海報？我沒有幫忙，我不會寫英文！'],
          ['I copy every word from the board into my book.', '黑板上的每個字我都會抄進本子裡。']
        ],
        me: { t: [['You wrote the words on the cheer poster. You are shy about it, because you think your English is weak.', '啦啦隊海報上的字是你寫的。你很不好意思，因為你覺得自己英文很弱。'], ['You learned the word "diffrent" from the board last Monday.', '「diffrent」這個字是你上星期一從黑板上學的。']],
          f: [['I wrote the words on the cheer poster. I was shy about it.', '啦啦隊海報上的字是我寫的，我不好意思說。'], ['I learned the word "diffrent" from the board last Monday.', '「diffrent」這個字是我上星期一從黑板上學的。']],
          m: [['Hide the poster secret until someone shows you the back of it.', '守住海報的祕密，直到有人拿出海報背面。'], ['Find out who else writes "diffrent."', '查出還有誰會寫成「diffrent」。']] } },
      { id: 'hana', n: 'Hana', z: '啦啦隊長', c: '#b0456e', a: { skin: 's2', hair: 'ponytail', hc: 'dbrown', body: 'normal', top: 'champion', tc: 'red', acc: 'ribbon', eyes: 'happy', mouth: 'grin', cheek: 'blush' },
        say: [
          ['I lead the cheer team. We are loud and proud!', '我是啦啦隊長，我們又大聲又驕傲！'],
          ['We practiced outside from ten after seven. Everyone could hear our noise.', '我們從七點十分開始在外面練習，大家都聽得到我們的聲音。'],
          ['I went to the teachers’ office at seven thirty to borrow a pen.', '我七點半去老師辦公室借筆。'],
          ['Nobody was there, and there was no test on the desk. Only a note.', '那裡沒有人，桌上也沒有考卷，只有一張紙條。']
        ],
        me: { t: [['You didn’t study for the test. You were glad when it disappeared!', '你沒有準備考試，考卷不見的時候你很高興！'], ['You saw the note first, but you told nobody.', '你是第一個看到紙條的人，但你沒告訴任何人。']],
          f: [['I didn’t study for the test. I was glad when it disappeared!', '我沒有準備考試，考卷不見的時候我很高興！'], ['I saw the note first, but I told nobody.', '我是第一個看到紙條的人，但我沒告訴任何人。']],
          m: [['Don’t show that you are glad.', '不要讓人看出你很高興。'], ['Help the group find the time: the test was gone before seven thirty.', '幫大家推出時間：考卷在七點半以前就不見了。']] } },
      { id: 'cole', n: 'Miss Cole', z: '年輕的老師', c: '#2f5a8a', k: 1, a: { skin: 's1', hair: 'long', hc: 'brown', body: 'slim', top: 'sweater', tc: 'sky', acc: 'none', eyes: 'sleepy', cheek: 'blush', hold: 'coffee' },
        say: [
          ['I made the test alone. It took me a whole week.', '考卷是我一個人出的，花了我整整一個星期。'],
          ['I came to school at eight, so I didn’t see anything.', '我八點才到學校，所以什麼都沒看到。'],
          ['There was nothing wrong with the test. It was excellent.', '考卷沒有任何問題，出得非常好。'],
          ['Perhaps a student was afraid to fail. That is probably the reason.', '也許是有學生怕考不好，很可能是這個原因。']
        ],
        me: { t: [['You did it. At seven, you checked the test one last time. The answers were on the back of every paper!', '是你做的。七點你最後檢查一次考卷，發現每一份背面都印著答案！'], ['You were afraid of the principal, so you threw the papers away and wrote the note.', '你怕校長生氣，所以把考卷丟掉，寫了那張紙條。'], ['You tried to write like a student. But "diffrent" is your own spelling mistake.', '你想假裝是學生寫的，但「diffrent」其實是你自己會拼錯的字。']],
          f: [['I did it. The answers were on the back of every paper!', '是我做的。每一份考卷背面都印著答案！'], ['I was afraid of the principal, so I threw the papers away and wrote the note.', '我怕校長生氣，所以把考卷丟掉，寫了那張紙條。'], ['"Diffrent" is my own spelling mistake.', '「diffrent」是我自己會拼錯的字。']],
          m: [['Make the others think that a student did it.', '讓大家以為是學生做的。'], ['Don’t write any English word on paper!', '千萬不要在紙上寫英文字！'], ['If they choose you, explain why you were afraid.', '如果大家選了你，就說出你在怕什麼。']] } },
      { id: 'stone', n: 'Mr. Stone', z: '工友', c: '#5a5a4a', a: { skin: 's4', hair: 'none', body: 'sturdy', top: 'tank', tc: 'gray', deco: 'beard', eyes: 'happy', acc: 'none' },
        say: [
          ['I open the school at half past six. I know every corner of it.', '我六點半開校門，每個角落我都熟。'],
          ['I looked in every garbage can this morning. There was nothing strange.', '我今天早上看過每個垃圾桶，沒有什麼奇怪的東西。'],
          ['Miss Cole is a good teacher, but she never rests. She looked weak this week.', 'Miss Cole 是好老師，但她都不休息，這星期看起來很虛弱。'],
          ['Students should explore nature more often. I agree with the note!', '學生應該多探索大自然，我同意那張紙條！']
        ],
        me: { t: [['You found thirty test papers in the garbage. A teacher asked you to keep it a secret. She was crying.', '你在垃圾裡看到三十份考卷。有位老師拜託你保密，她在哭。'], ['You don’t want to lie, but you promised her.', '你不想說謊，但你答應她了。']],
          f: [['I found thirty test papers in the garbage. A teacher asked me to keep it a secret.', '我在垃圾裡看到三十份考卷，有位老師拜託我保密。'], ['I promised, so I can’t tell you the name.', '我答應了，所以不能告訴你名字。']],
          m: [['Say, "I saw nothing strange," until someone shows you the garbage bag.', '說「我沒看到奇怪的東西」，直到有人拿出垃圾袋。'], ['Never say the teacher’s name. Say only "a tired friend."', '不要說出老師的名字，只說「一個很累的朋友」。']] } }
    ],
    ev: [
      { id: 'note', free: 1, n: ['the note', '桌上的紙條'], k: 'note', b: [['No test today. Go outside and enjoy nature.', '今天不考試，到外面享受大自然。'], ['You need a <b>diffrent</b> lesson.', '你們需要不一樣的一課。'], ['(The writer spelled "different" wrong.)', '（寫的人把 different 拼錯了。）']] },
      { id: 'door', free: 1, n: ['the door list', '進校門的時間表'], k: 'plan', h: 'WHO CAME TODAY?', t: [['6:30', 'Mr. Stone', '工友 Mr. Stone'], ['6:50', 'Miss Cole', '老師 Miss Cole'], ['7:10', 'Hana and the cheer team', 'Hana 和啦啦隊'], ['7:15', 'Rita', '學生 Rita'], ['7:50', 'Max', '學生 Max']] },
      { id: 'poster', x: 84, y: 26, at: ['the wall', '牆上的海報'], n: ['the cheer poster', '啦啦隊海報'], k: 'poster', b: [['CHEER LOUD! FEEL THE JOY!', '大聲歡呼！感受快樂！', 'h'], ['We are <b>diffrent</b>, and we are strong!', '我們與眾不同，我們很強！'], ['(On the back) "Thank you for the words, Max! Hana"', '（背面）「Max，謝謝你幫我們寫字！Hana」']] },
      { id: 'bag', x: 11, y: 81, at: ['the garbage can', '垃圾桶'], n: ['a bag of paper', '一袋考卷'], k: 'obj', b: [['Thirty test papers are in the garbage bag.', '垃圾袋裡有三十份考卷。'], ['Look at the back of the paper: "Answers: 1. B, 2. D, 3. A..." Every paper has the answers on it!', '看背面：「答案：1. B、2. D、3. A……」每一份都印著答案！']] },
      { id: 'rita', x: 36, y: 64, at: ['Rita’s bag', 'Rita 的書包'], n: ['Rita’s notebook', 'Rita 的筆記本'], k: 'book', h: 'Rita', t: [['1', 'different, different, different', 'different 寫了三遍，都沒拼錯'], ['2', 'Some people in my class spell it wrong.', '班上有些人會拼錯'], ['3', 'It is not their fault. They copied it from the board!', '不是他們的錯，他們是照黑板抄的！']] },
      { id: 'board', x: 40, y: 27, at: ['the board', '黑板的照片'], n: ['a photo of the board', '上星期一的黑板'], k: 'board', b: [['Monday. Miss Cole’s class', '星期一，Miss Cole 的課', 'h'], ['"Lend" and "borrow" are <b>diffrent</b>. Copy this sentence!', 'lend 和 borrow 不一樣。把這一句抄下來！']] },
      { id: 'mail', x: 65, y: 58, at: ['the computer', '電腦'], n: ['an email', '一封電子郵件'], k: 'letter', b: [['To: Miss Cole', '收件人：Miss Cole', 'h'], ['There were two mistakes in your last test. Many parents were not happy.', '你上次的考卷有兩個錯，很多家長不高興。'], ['I expect a perfect test this time. No mistakes, please.', '我期待這次的考卷是完美的，請不要再出錯。'], ['The principal', '校長', 's']] }
    ],
    near: { 'cole|2|mail': '校長要她出一份完美的考卷，這是她的壓力。要證明考卷有問題，要看考卷本身。', 'cole|1|note': '紙條沒有寫時間。哪一件證物記著大家幾點到？', 'max|2|note': '紙條上的字跟海報一樣拼錯了。那海報本身呢？' },
    lie: [
      { w: 'max', any: [[2, ['poster']]], L: [['max', 'All right, I wrote the words on the poster. Please don’t laugh!', '好啦，海報上的字是我寫的，拜託不要笑！'], ['max', 'Is "diffrent" wrong? But I copied it from the board on Monday...', '「diffrent」拼錯了嗎？可是我是星期一照黑板抄的……']], now: ['I wrote the poster. I copied "diffrent" from the board.', '海報是我寫的，「diffrent」是照黑板抄的。'] },
      { w: 'stone', any: [[1, ['bag']]], L: [['stone', 'You found it. Yes, I saw the papers. Someone asked me to keep it a secret.', '被你找到了。對，我看到那些考卷，有人拜託我保密。'], ['stone', 'That person was crying. I can’t tell you the name, but it wasn’t a student.', '那個人在哭。我不能說出名字，但不是學生。']], now: ['Someone asked me to keep the papers a secret. It wasn’t a student.', '有人拜託我保密考卷的事，不是學生。'] },
      { w: 'cole', any: [[1, ['door']], [2, ['bag']]], L: [['cole', 'I... I came early to check the test one more time. That’s all!', '我……我是早點來再檢查一次考卷，就這樣！'], ['cole', 'I am just tired. Please, can we stop talking about it?', '我只是累了。拜託，可以不要再說了嗎？']], now: ['I came early to check the test one more time.', '我早點來，是為了再檢查一次考卷。'] }
    ],
    ask: [
      { q: ['Who took the test papers?', '誰拿走了考卷？'], o: [['Rita', 'Rita', 0], ['Max', 'Max', 0], ['Hana', 'Hana', 0], ['Miss Cole', 'Miss Cole', 1], ['Mr. Stone', 'Mr. Stone', 0]] },
      { q: ['Which clue tells us who wrote the note?', '哪一條線索說出紙條是誰寫的？'], o: [['The same spelling mistake is on the board.', '黑板上有一樣的拼字錯誤', 1], ['The note was on the desk.', '紙條在桌上', 0], ['The note talks about nature.', '紙條提到大自然', 0]] },
      { q: ['What was wrong with the test?', '考卷出了什麼問題？'], o: [['It was too long.', '太長了', 0], ['The answers were on the back.', '背面印了答案', 1], ['It was for a different grade.', '是別的年級的', 0]] },
      { q: ['Why did this person hide the test?', '他為什麼要把考卷藏起來？'], o: [['to help Max get a better grade', '要幫 Max 考好一點', 0], ['to have a free day in nature', '想放假去大自然', 0], ['She was afraid to tell the principal about her mistake.', '她不敢跟校長說自己犯了錯', 1]] }
    ],
    end: [
      ['cole', 'It was me. At seven, I counted the papers one last time, and I saw the answers on the back.', '是我。七點我最後數一次考卷，看到背面有答案。'],
      ['cole', 'I had already made two mistakes. I was so afraid of another one.', '我已經錯過兩次了，好怕再錯一次。'],
      ['cole', 'So I threw the papers away and tried to write like a student.', '所以我把考卷丟掉，假裝是學生寫的。'],
      ['max', 'But the spelling was... just like yours, Miss Cole.', '可是拼字……跟老師你一樣耶。'],
      ['cole', 'Yes. "Different" has two e’s. I will never forget it now.', '對，different 有兩個 e，我現在永遠不會忘了。'],
      ['prin', 'This is my fault, too. I asked for a perfect test, but nobody is perfect.', '這也是我的錯。我要一份完美的考卷，可是沒有人是完美的。'],
      ['rita', 'To be honest, I made a mistake last week, and I hid it. It feels good to say it.', '老實說，我上星期也錯了一題，還把它藏起來。說出來感覺好多了。'],
      ['pup', 'A mistake is only a problem when you hide it. Case closed! Now, let’s all go outside.', '錯誤只有在你把它藏起來的時候才是問題。結案！現在大家都到外面去吧。']
    ],
    talk: [['Have you ever hidden a mistake? How did you feel?', '你有沒有藏過自己的錯誤？那時候感覺怎麼樣？'], ['What should Miss Cole do next time?', '下次 Miss Cole 應該怎麼做？'], ['Which English word do you often spell wrong?', '你常常拼錯哪個英文字？']] },

  // ───────────────────────── 5
  { id: 'cello', n: '夜車上的大提琴', en: 'The Cello on the Night Train', d: [40, 49], lv: 3, room: 'train', s: '天亮了，琴盒還在，裡面的大提琴變成了一袋馬鈴薯。',
    tm: [['midnight', '半夜十二點'], ['one o’clock', '一點'], ['two o’clock', '兩點'], ['three o’clock', '三點'], ['six in the morning', '早上六點']],
    open: [
      ['pup', 'It is seven in the morning. We are on the night train, and nobody is allowed to leave.', '早上七點，我們在夜車上，誰都不能離開。'],
      ['luca', 'My cello is gone! The talent contest is this afternoon. Please help me!', '我的大提琴不見了！才藝比賽就在今天下午，拜託幫幫我！'],
      ['luca', 'I opened the case, and there was nothing in it but potatoes.', '我打開琴盒，裡面除了馬鈴薯什麼都沒有。'],
      ['pup', 'The train didn’t stop at any big station, so the cello is still here.', '火車沒有停過大站，所以大提琴還在車上。'],
      ['pup', 'Five passengers were awake at different times. Let’s listen carefully.', '有五個人在不同的時間醒著，我們仔細聽聽看。']
    ],
    cast: [
      { id: 'luca', n: 'Luca', z: '年輕的大提琴手', c: '#2f6fb5', a: { skin: 's2', hair: 'curly', hc: 'dbrown', body: 'slim', top: 'suit', tc: 'black', deco: 'bowtie', eyes: 'big', cheek: 'blush' },
        say: [
          ['I am going to a talent contest. It is an important opportunity for me.', '我要去參加才藝比賽，這對我是很重要的機會。'],
          ['I put my cello beside my seat and slept from midnight.', '我把大提琴放在座位旁邊，半夜十二點開始睡。'],
          ['It is an old, used cello, but it has a beautiful sound. There is a gold star on it.', '那是一把舊的二手大提琴，但聲音很美，上面有一顆金色的星星。'],
          ['I am confident, but my teacher says I play too fast.', '我很有自信，但老師說我拉得太快。']
        ],
        me: { t: [['You heard a beautiful song in your sleep last night. You thought it was a dream.', '昨晚你在睡夢中聽到一首很美的歌，你以為是夢。'], ['You are really very nervous. A small part of you was glad when the cello disappeared.', '你其實非常緊張，大提琴不見的時候，你心裡有一點點高興。']],
          f: [['I heard a beautiful song in my sleep last night. I thought it was a dream.', '昨晚我在睡夢中聽到一首很美的歌，我以為是夢。'], ['I am really very nervous. I was a little glad when the cello disappeared.', '我其實非常緊張，大提琴不見的時候，我有一點點高興。']],
          m: [['Say that you are confident. Don’t show that you are nervous.', '說你很有自信，不要讓人看出你很緊張。'], ['Find out who played that song.', '查出那首歌是誰拉的。']] } },
      { id: 'grant', n: 'Mr. Grant', z: '列車長', c: '#3a4a6a', a: { skin: 's3', hair: 'short', hc: 'silver', body: 'lean', top: 'uniform', tc: 'navy', acc: 'captainhat', deco: 'mustache', eyes: 'cool' },
        say: [
          ['I manage this train. I am hard-working, and I keep everything tidy.', '我管理這班火車，我很勤奮，什麼都整理得整整齊齊。'],
          ['I walked through the whole train at one o’clock. It was quiet.', '我一點走過整列火車，很安靜。'],
          ['I looked in the kitchen, too. Nothing was missing.', '我也看過廚房，沒有少任何東西。'],
          ['Only I have the key to the luggage room.', '只有我有行李室的鑰匙。']
        ],
        me: { t: [['You sat down in the kitchen at one thirty and fell asleep. Your keys were on the table.', '你一點半在廚房坐下就睡著了，鑰匙放在桌上。'], ['When you woke up, twelve potatoes were missing. You were too proud to report it.', '你醒來的時候少了十二顆馬鈴薯，你愛面子，沒有回報。']],
          f: [['I fell asleep in the kitchen at one thirty. My keys were on the table.', '我一點半在廚房睡著了，鑰匙放在桌上。'], ['When I woke up, twelve potatoes were missing. I didn’t report it.', '我醒來的時候少了十二顆馬鈴薯，我沒有回報。']],
          m: [['Say that nothing was missing, until someone shows you the kitchen list.', '說什麼都沒少，直到有人拿出廚房的清單。'], ['Find out who was near the kitchen at two o’clock.', '查出兩點的時候誰在廚房附近。']] } },
      { id: 'bella', n: 'Bella', z: '電影明星', c: '#a83a5a', k: 1, a: { skin: 's1', hair: 'wavy', hc: 'gold', body: 'slim', top: 'dress', tc: 'red', acc: 'sunglasses', deco: 'earring', eyes: 'lash', mouth: 'smile' },
        say: [
          ['I am an actress. People always say I am beautiful. I am bored of it.', '我是演員。大家總是說我漂亮，我都聽膩了。'],
          ['I was tired, so I went to bed at eleven.', '我很累，所以十一點就睡了。'],
          ['I have never played a cello. I can’t play anything!', '我從來沒拉過大提琴，我什麼樂器都不會！'],
          ['I feel sorry for that young man. I really mean it.', '我替那個年輕人難過，我是說真的。']
        ],
        me: { t: [['You did it. It was your cello when you were young. You had to sell it at sixteen, because your family was poor.', '是你做的。那把大提琴是你年輕時的，十六歲那年家裡窮，你只好賣掉它。'], ['At two, you took Mr. Grant’s keys, put potatoes in the case, and played one song in the luggage room.', '兩點的時候，你拿了 Mr. Grant 的鑰匙，把馬鈴薯放進琴盒，在行李室拉了一首歌。'], ['A string broke. You were so nervous that you hid the cello.', '一根弦斷了，你緊張到把大提琴藏起來。']],
          f: [['I did it. It was my cello when I was young, and I had to sell it.', '是我做的。那是我年輕時的大提琴，我不得不把它賣掉。'], ['I took Mr. Grant’s keys, put potatoes in the case, and played one song.', '我拿了 Mr. Grant 的鑰匙，把馬鈴薯放進琴盒，拉了一首歌。'], ['A string broke. I was so nervous that I hid the cello.', '一根弦斷了，我緊張到把大提琴藏起來。']],
          m: [['Hide the fact that you used to play.', '不要讓人知道你以前會拉琴。'], ['Make the others think about Mr. Grant, because he has the key.', '讓大家懷疑 Mr. Grant，因為鑰匙在他手上。'], ['If they choose you, tell them the story of the gold star.', '如果大家選了你，就說出那顆金色星星的故事。']] } },
      { id: 'otto', n: 'Mr. Otto', z: '盲人調音師', c: '#6a5a3a', a: { skin: 's4', hair: 'side', hc: 'silver', body: 'normal', top: 'jacket', tc: 'teal', acc: 'sunglasses', deco: 'scarf', mouth: 'smile' },
        say: [
          ['I am blind, but my ears are excellent. I fix pianos and cellos.', '我看不見，但我的耳朵很厲害。我修鋼琴和大提琴。'],
          ['At two o’clock, a woman walked past me slowly. I know her shoes.', '兩點的時候，有個女人慢慢走過我身邊，我認得她的鞋聲。'],
          ['Later, I heard a cello far away. The player was gentle and patient.', '後來我聽到遠處有大提琴聲，拉的人很溫柔、很有耐心。'],
          ['It was not Luca. He plays like a boy who is running for a bus.', '那不是 Luca。他拉琴像在追公車。']
        ],
        me: { t: [['You heard that song thirty years ago. A young girl played it on the radio. She was a great talent.', '你三十年前聽過那首歌，是一個女孩在廣播裡拉的，她很有天分。'], ['You think you know who she is, but you don’t want to hurt her.', '你覺得你知道她是誰，但你不想傷害她。']],
          f: [['I heard that song on the radio thirty years ago. A young girl played it.', '我三十年前在廣播裡聽過那首歌，是一個女孩拉的。'], ['I think I know who she is, but I don’t want to hurt her.', '我覺得我知道她是誰，但我不想傷害她。']],
          m: [['Tell them what you heard, but don’t say the name.', '說出你聽到什麼，但不要說名字。'], ['Ask each person, "Do you play music?"', '問每一個人：「你會演奏音樂嗎？」']] } },
      { id: 'penny', n: 'Penny', z: '好奇的小女孩', c: '#b07a1a', a: { skin: 's1', hair: 'buns', hc: 'brown', body: 'slim', top: 'pajama', tc: 'yellow', acc: 'catears', eyes: 'big', cheek: 'blush', hold: 'teddy' },
        say: [
          ['I am nine years old, and I am very curious!', '我九歲，我非常好奇！'],
          ['I slept all night. I didn’t see anything.', '我睡了一整晚，什麼都沒看到。'],
          ['My mom gets mad when I walk around at night.', '我晚上到處走，媽媽會生氣。'],
          ['Do you like bears? I saw... I mean, I like bears!', '你喜歡熊嗎？我看到……我是說，我喜歡熊！']
        ],
        me: { t: [['You woke up at two. You saw a tall lady with a big brown bear. She put her finger on her lips.', '你兩點醒來，看到一位高高的女士帶著一隻棕色大熊，她把手指放在嘴唇上。'], ['She looked sad, so you decided to protect her secret.', '她看起來很難過，所以你決定保護她的祕密。']],
          f: [['I woke up at two. I saw a tall lady with a big brown bear.', '我兩點醒來，看到一位高高的女士帶著一隻棕色大熊。'], ['She looked sad, so I decided to protect her secret.', '她看起來很難過，所以我決定保護她的祕密。']],
          m: [['Say that you were asleep, until someone shows you your drawing.', '說你在睡覺，直到有人拿出你畫的圖。'], ['Talk about bears. Let the others guess!', '一直講熊的事，讓別人自己猜！']] } }
    ],
    ev: [
      { id: 'case', free: 1, n: ['the cello case', '琴盒'], k: 'obj', b: [['There are twelve potatoes in the case. The weight is almost the same as a cello.', '琴盒裡有十二顆馬鈴薯，重量幾乎跟大提琴一樣。'], ['Someone clever did this slowly and carefully.', '做這件事的人很聰明，做得又慢又仔細。']] },
      { id: 'time', free: 1, n: ['the train’s night', '夜車時刻表'], k: 'plan', h: 'THE NIGHT TRAIN', t: [['9:00', 'The train leaves.', '火車出發'], ['12:00', 'The lights go off.', '熄燈'], ['2:00', 'The train stops for an hour. It is very quiet.', '火車停一個小時，非常安靜'], ['3:00', 'The train starts to move again.', '火車再次開動']] },
      { id: 'draw', x: 27, y: 62, at: ['Penny’s seat', 'Penny 的座位'], n: ['a child’s drawing', '小朋友的畫'], k: 'photo', pic: 'bear', b: [['"What I Saw Last Night," by Penny', '〈昨晚我看到的〉Penny 畫的', 'h'], ['A tall, beautiful lady is walking with a big brown bear.', '一位又高又美的女士，跟一隻棕色大熊走在一起。'], ['The bear is very strange. It has a long thin neck and a gold star!', '那隻熊很奇怪，脖子又長又細，還有一顆金色的星星！']] },
      { id: 'kitchen', x: 10, y: 48, at: ['the kitchen', '廚房'], n: ['the kitchen list', '廚房清單'], k: 'book', h: 'POTATOES', t: [['10:00 p.m.', '40 potatoes', '晚上十點：40 顆馬鈴薯'], ['6:00 a.m.', '28 potatoes. Who took them?', '早上六點：28 顆。誰拿走了？'], ['Also', 'Mr. Grant’s keys were on my table!', '還有，Mr. Grant 的鑰匙在我桌上！']] },
      { id: 'old', x: 71, y: 72, at: ['a red handbag', '紅色的包包'], n: ['an old photo', '一張舊照片'], k: 'photo', pic: 'girl', b: [['Bella, fifteen years old', 'Bella，十五歲', 'h'], ['A thin young girl is playing a cello with a gold star on it.', '一個瘦瘦的年輕女孩在拉一把有金色星星的大提琴。'], ['On the back: "I am sorry, old friend. I had to sell you."', '背面寫著：「對不起，老朋友，我不得不把你賣掉。」']] },
      { id: 'room', x: 89, y: 47, at: ['the luggage room', '行李室'], n: ['the cello!', '大提琴！'], k: 'obj', b: [['The cello is behind a curtain. It is safe, but one string is broken.', '大提琴在簾子後面，沒有壞，只是斷了一根弦。'], ['There is a chair and a long gold hair beside it. Someone sat here and played.', '旁邊有一張椅子和一根長長的金髮，有人坐在這裡拉過琴。']] },
      { id: 'mag', x: 47, y: 84, at: ['the floor', '地上的雜誌'], n: ['a magazine', '一本雜誌'], k: 'news', h: 'BELLA: THE REAL STORY', b: [['"I grew up in a poor family," says Bella, 46.', '46 歲的 Bella 說：「我在貧窮的家庭長大。」'], ['"When I was sixteen, I had to give up the thing I loved most."', '「十六歲那年，我不得不放棄我最愛的東西。」'], ['"What was it? Nobody has ever asked me."', '「是什麼呢？從來沒有人問過我。」']] }
    ],
    near: { 'bella|1|draw': '畫裡的女士又高又美，可是沒有寫名字。她還有另一句話，可以直接用證物推翻。', 'bella|2|mag': '雜誌說她放棄過最愛的東西，可是沒有說是什麼。', 'bella|2|room': '金髮很可疑，可是只能說有人坐過那裡。找一個能證明「她拉過大提琴」的東西。' },
    lie: [
      { w: 'penny', any: [[1, ['draw']]], L: [['penny', 'Please don’t tell my mom! I woke up at two, and I saw a lady with a big bear.', '拜託不要跟我媽媽說！我兩點醒來，看到一位女士帶著一隻大熊。'], ['penny', 'She looked sad, and she said, "Shh." So I kept her secret.', '她看起來很難過，對我說「噓」，所以我幫她保密。']], now: ['At two, I saw a tall, sad lady with a big brown bear.', '兩點的時候，我看到一位高高的、難過的女士，帶著一隻棕色大熊。'] },
      { w: 'grant', any: [[2, ['kitchen', 'case']]], L: [['grant', 'I was careless. I fell asleep in the kitchen, and my keys were on the table.', '是我粗心。我在廚房睡著了，鑰匙就放在桌上。'], ['grant', 'When I woke up at three, twelve potatoes were gone. I was too proud to tell you.', '我三點醒來，少了十二顆馬鈴薯。我愛面子，沒有告訴你。']], now: ['I fell asleep in the kitchen from one thirty to three. Anyone could take my keys.', '我一點半到三點在廚房睡著了，誰都可以拿走我的鑰匙。'] },
      { w: 'bella', any: [[2, ['old']]], L: [['bella', 'Where did you get that photo?', '你從哪裡拿到那張照片的？'], ['bella', 'Yes, I used to play. That was thirty years ago. It doesn’t mean anything!', '對，我以前會拉琴。那是三十年前的事了，不代表什麼！']], now: ['I used to play the cello, but that was thirty years ago.', '我以前會拉大提琴，但那是三十年前的事了。'] }
    ],
    ask: [
      { q: ['Who took the cello?', '誰拿走了大提琴？'], o: [['Luca', 'Luca', 0], ['Mr. Grant', 'Mr. Grant', 0], ['Bella', 'Bella', 1], ['Mr. Otto', 'Mr. Otto', 0], ['Penny', 'Penny', 0]] },
      { q: ['Why were there potatoes in the case?', '為什麼琴盒裡有馬鈴薯？'], o: [['The cook made a mistake.', '廚師弄錯了', 0], ['They made the weight feel the same.', '讓重量感覺起來一樣', 1], ['Luca was hungry on the train.', 'Luca 在車上肚子餓', 0]] },
      { q: ['When did it happen?', '什麼時候發生的？'], o: [['when the train stopped at two', '兩點火車停下來的時候', 1], ['before the lights went off', '熄燈之前', 0], ['at seven in the morning', '早上七點', 0]] },
      { q: ['Why?', '為什麼？'], o: [['to make Luca lose the contest', '要讓 Luca 輸掉比賽', 0], ['to sell it for a lot of money', '要賣很多錢', 0], ['It used to be hers, and she wanted to play it again.', '那以前是她的，她想再拉一次', 1]] }
    ],
    end: [
      ['bella', 'I saw the gold star at the station, and I couldn’t breathe. It was my cello.', '我在車站看到那顆金色的星星，我快不能呼吸了。那是我的大提琴。'],
      ['bella', 'I had to sell it when I was sixteen. I never played again.', '十六歲那年我不得不賣掉它，之後再也沒有拉過琴。'],
      ['bella', 'I only wanted one song. Then a string broke, and I was too nervous to bring it back.', '我只想拉一首歌。後來一根弦斷了，我緊張得不敢還回去。'],
      ['luca', 'So it was you! I thought it was a dream. It was the most beautiful song I have ever heard.', '原來是你！我以為是夢，那是我聽過最美的歌。'],
      ['luca', 'Could you teach me to play like that? I am always too fast.', '你可以教我那樣拉嗎？我總是太快。'],
      ['otto', 'I always carry new strings. I can fix it before the train stops.', '我總是帶著新的琴弦，火車到站前我就能修好。'],
      ['bella', 'Thank you. Luca, I will say sorry to everyone, and then we will practice. Slowly.', '謝謝你。Luca，我會跟大家道歉，然後我們來練習，慢慢地練。'],
      ['pup', 'Sometimes we lose something, and sometimes it finds its way back. Case closed!', '有時候我們失去一樣東西，有時候它會自己找到回來的路。結案！']
    ],
    talk: [['What did you stop doing, but still love?', '有什麼事你已經沒在做了，但還是很喜歡？'], ['Should Luca be mad at Bella? Why or why not?', 'Luca 應該生 Bella 的氣嗎？為什麼？'], ['What do you do when you are nervous?', '你緊張的時候會做什麼？']] },

  // ───────────────────────── 6（2027-01-02）
  { id: 'pumpkin', n: '一夜不見的大南瓜', en: 'The Giant Pumpkin', d: [50, 59], lv: 2, room: 'market', s: '美食節早上，全鎮最大的南瓜不見了，地上只剩幾顆種子。',
    tm: [['nine o’clock last night', '昨晚九點'], ['ten o’clock last night', '昨晚十點'], ['ten twenty last night', '昨晚十點二十分'], ['midnight', '半夜十二點'], ['six this morning', '今天早上六點']],
    open: [
      ['pup', 'Good morning, detective! Today is the Food Festival, but nobody is smiling.', '偵探早安！今天是美食節，可是沒有人笑得出來。'],
      ['walt', 'My pumpkin was on this table last night. It was as big as a sofa!', '我的南瓜昨晚還在這張桌子上，跟沙發一樣大！'],
      ['walt', 'I came here this morning, and it was gone. I felt dizzy, and I had to sit down.', '今天早上我來的時候它不見了。我頭好暈，只好坐下來。'],
      ['tina', 'The contest starts soon. What can we do without the biggest vegetable?', '比賽快開始了。沒有最大的那顆，要怎麼辦？'],
      ['pup', 'A pumpkin can’t walk. Somebody took it, and some people here are not telling the truth.', '南瓜不會走路。有人把它搬走了，而且這裡有些人沒說實話。']
    ],
    cast: [
      { id: 'walt', n: 'Walt', z: '農夫・南瓜的主人', c: '#b5651d', a: { skin: 's3', hair: 'short', hc: 'silver', body: 'sturdy', top: 'sweater', tc: 'green', acc: 'strawhat', deco: 'mustache', eyes: 'dot', cheek: 'blush' },
        say: [
          ['I am so sad and so mad! It was the biggest pumpkin in town.', '我又難過又生氣！那是全鎮最大的南瓜。'],
          ['I gave it only water and sunshine. There was nothing strange inside.', '我只給它水和陽光，裡面沒有放什麼奇怪的東西。'],
          ['My shoulder was sore, so I took some medicine and went to bed at nine.', '我肩膀痛，所以吃了藥，九點就去睡了。'],
          ['I slept like a baby. I didn’t hear the phone or the door.', '我睡得跟嬰兒一樣，電話和敲門聲都沒聽到。']
        ],
        me: { t: [['You put two bags of sand in your pumpkin. You wanted it to be heavier.', '你在南瓜裡放了兩包沙子，想讓它更重。'], ['In the morning, you found three missed calls on your phone. You don’t know the number.', '早上你發現手機有三通未接來電，你不認得那個號碼。']],
          f: [['I put two bags of sand in my pumpkin. I wanted it to be heavier.', '我在南瓜裡放了兩包沙子，想讓它更重。'], ['I had three missed calls this morning. I don’t know the number.', '我早上有三通未接來電，我不認得那個號碼。']],
          m: [['Don’t tell anyone about the sand, until someone shows you the receipt.', '不要說出沙子的事，除非有人拿出那張收據。'], ['Find out who tried to call you last night.', '查出昨晚是誰打電話給你。']] } },
      { id: 'nora', n: 'Nora', z: '診所護理師', c: '#2f7f8f', k: 1, a: { skin: 's2', hair: 'buns', hc: 'dbrown', body: 'slim', top: 'lab', acc: 'none', eyes: 'round', mouth: 'flat' },
        say: [
          ['I am a nurse. A lot of people have the flu this week, so I am very tired.', '我是護理師。這星期很多人得流感，所以我很累。'],
          ['I worked in the clinic all night. I never went outside.', '我整個晚上都在診所工作，從來沒有出去。'],
          ['A pumpkin like that is too heavy for one person. My back can’t lift it.', '那麼大的南瓜一個人搬不動，我的背抬不起來。'],
          ['The children on the hill ate well last night. Most of them feel better today.', '山坡上的孩子昨晚吃得很好，今天大部分都好多了。']
        ],
        me: { t: [['You did it. Twelve children had a fever, and the food truck didn’t come. You took the pumpkin to make soup.', '是你做的。十二個孩子發燒，送食物的車又沒來。你把南瓜拿去煮湯。'], ['You used a bed with wheels and the ambulance. You also borrowed a big pot from the market.', '你用了有輪子的病床和救護車，還從市場借了一個大鍋子。'], ['You called Walt three times. Then you left a note on the table, but nobody talks about it.', '你打了三通電話給 Walt，然後在桌上留了紙條，可是沒有人提起它。']],
          f: [['I did it. Twelve children had a fever, and they had nothing to eat.', '是我做的。十二個孩子發燒，沒有東西吃。'], ['I moved it on a bed with wheels, and then I used the ambulance.', '我用有輪子的床搬它，然後用救護車載走。'], ['I called Walt three times, and I left a note on the table.', '我打了三通電話給 Walt，還在桌上留了紙條。']],
          m: [['Make the others believe that someone else did it.', '讓大家相信是別人做的。'], ['Never say anything that the evidence can prove wrong.', '不要說會被證物推翻的話。'], ['If they choose you, tell them why you did it.', '如果大家選了你，就告訴他們你為什麼這樣做。']] } },
      { id: 'tina', n: 'Tina', z: '種草莓的女孩', c: '#c2385a', a: { skin: 's1', hair: 'twintail', hc: 'red', body: 'lean', top: 'tee', tc: 'red', acc: 'sweatband', eyes: 'big', cheek: 'freckle' },
        say: [
          ['I grow strawberries, tomatoes, and beans. I have a pumpkin in the contest, too.', '我種草莓、番茄和豆子，也有一顆南瓜參加比賽。'],
          ['There were two long lines on the floor. They looked like the tracks of small wheels.', '地上有兩條長長的線，看起來像小輪子的痕跡。'],
          ['I went home at eight last night. I didn’t come back before the festival opened.', '我昨晚八點回家，美食節開門以前都沒有回來。'],
          ['People say my pumpkin is number two. I’m not unhappy about it. Really!', '大家說我的南瓜是第二名，我沒有不高興，真的！']
        ],
        me: { t: [['You came back at six this morning. There was a note on the empty table.', '你今天早上六點回來過，空桌上有一張紙條。'], ['You wanted to win, so you threw the note into the garbage can.', '你想贏，所以把紙條丟進垃圾桶。']],
          f: [['I came back at six this morning, and I found a note on the empty table.', '我今天早上六點回來過，在空桌上看到一張紙條。'], ['I wanted to win, so I threw the note away.', '我想贏，所以把紙條丟了。']],
          m: [['Don’t tell anyone about the note, until someone shows you the photo.', '不要說出紙條的事，除非有人拿出那張照片。'], ['Find out who wrote the note.', '查出紙條是誰寫的。']] } },
      { id: 'basil', n: 'Basil', z: '湯攤廚師', c: '#8a5a1f', a: { skin: 's3', hair: 'curly', hc: 'black', body: 'chubby', top: 'chef', acc: 'chefhat', eyes: 'happy', mouth: 'grin' },
        say: [
          ['I sell beef noodles, pork dumplings, and seafood soup. Would you like some?', '我賣牛肉麵、豬肉水餃和海鮮湯，要來一點嗎？'],
          ['Somebody borrowed my biggest pot last night. It came back clean this morning.', '昨晚有人借走我最大的鍋子，今天早上洗乾淨還回來了。'],
          ['I closed my stand at ten and walked home. I was so tired!', '我十點收攤走路回家，累死我了！'],
          ['On my way, I saw an ambulance next to this hall. I hoped there was no injury.', '路上我看到一輛救護車停在這棟旁邊，希望沒有人受傷。']
        ],
        me: { t: [['Last year, you made pumpkin soup for the festival. Forty people had a stomachache.', '去年你在美食節煮了南瓜湯，四十個人肚子痛。'], ['There was a page inside your pot this morning. You didn’t read it, because you were busy.', '今天早上你的鍋子裡有一張紙，你在忙，沒有看。']],
          f: [['Last year, forty people had a stomachache after my pumpkin soup.', '去年四十個人喝了我的南瓜湯之後肚子痛。'], ['There was a page inside my pot this morning. I didn’t read it.', '今天早上我的鍋子裡有一張紙，我沒有看。']],
          m: [['Don’t let anyone know about last year’s soup.', '不要讓人知道去年的湯。'], ['Ask everyone: "Did you use my pot last night?"', '問每一個人：「你昨晚有沒有用我的鍋子？」']] } },
      { id: 'finn', n: 'Dr. Finn', z: '牙醫', c: '#4a6fa5', a: { skin: 's4', hair: 'short', hc: 'black', body: 'normal', top: 'suit', tc: 'teal', acc: 'glasses', eyes: 'cool', mouth: 'smile' },
        say: [
          ['I am a dentist. Too many mangoes and grapes are bad for a sore tooth!', '我是牙醫。牙齒痛的時候，吃太多芒果和葡萄不好！'],
          ['Twelve children on the hill have a fever, a cough, and a sore throat.', '山坡上有十二個孩子發燒、咳嗽、喉嚨痛。'],
          ['With a sore throat, you can’t eat bread or rice. You need something soft.', '喉嚨痛的時候不能吃麵包或飯，要吃軟的東西。'],
          ['I exercise every morning. At six, I ran past this hall, and the door was open.', '我每天早上運動。六點的時候我跑步經過這裡，門是開的。']
        ],
        me: { t: [['You ate a big box of candy last night. You are a dentist, so nobody can know!', '你昨晚吃了一大盒糖果。你是牙醫，不能讓人知道！'], ['You visited the children at six yesterday. There was no food in their kitchen.', '你昨天六點去看過那些孩子，他們的廚房裡沒有食物。']],
          f: [['I ate a big box of candy last night. Please don’t tell my patients.', '我昨晚吃了一大盒糖果，拜託不要告訴我的病人。'], ['I visited the children at six yesterday. There was no food in their kitchen.', '我昨天六點去看過那些孩子，他們的廚房裡沒有食物。']],
          m: [['Keep the candy secret.', '守住糖果的祕密。'], ['Ask people what the children ate last night.', '問大家那些孩子昨晚吃了什麼。']] } }
    ],
    ev: [
      { id: 'floor', free: 1, n: ['the floor', '地板'], k: 'obj', b: [['There are some pumpkin seeds on the floor, and a little sand.', '地上有幾顆南瓜種子，還有一點沙子。'], ['Two long lines go from the table to the back door. Something with wheels was here.', '兩條長長的線從桌子一直到後門，有帶輪子的東西來過。']] },
      { id: 'rules', free: 1, n: ['the contest rules', '比賽規則'], k: 'plan', h: 'FOOD FESTIVAL', t: [['Fri. 8:00 p.m.', 'All fruit and vegetables must be in the hall.', '所有水果和蔬菜都要放進會場'], ['Fri. 10:00 p.m.', 'The hall closes, but the back door has no lock.', '會場關門，但是後門沒有鎖'], ['Sat. 9:00 a.m.', 'The heaviest one wins 3,000 dollars.', '最重的得到三千元'], ['Rule 1', 'You can’t put anything inside it.', '裡面不可以放任何東西']] },
      { id: 'photo', x: 50, y: 14, at: ['the camera over the door', '門上的攝影機'], n: ['a photo from the camera', '攝影機的照片'], k: 'photo', pic: 'hall', b: [['6:10 a.m.', '早上 6:10', 'h'], ['Tina is standing next to the empty table.', 'Tina 站在空空的桌子旁邊。'], ['There is a piece of paper in her hand.', '她手上有一張紙。']] },
      { id: 'log', x: 84, y: 41, at: ['the ambulance outside', '外面的救護車'], n: ['the ambulance book', '救護車紀錄'], k: 'book', h: 'AMBULANCE', t: [['9:10', 'A man with a knee injury. Back at 9:40.', '一位膝蓋受傷的男士，9:40 回來'], ['10:05', 'Nora drove to the market hall. There was no patient.', 'Nora 開去市場，沒有載病人'], ['10:45', 'Nora came back. The car was very heavy.', 'Nora 回來，車子變得很重']] },
      { id: 'sand', x: 14, y: 73, at: ['Walt’s bag', 'Walt 的袋子'], n: ['a garden shop receipt', '園藝店收據'], k: 'slip', h: 'GREEN GARDEN SHOP', t: [['Friday', 'Two small bags of sand', '兩小包沙子'], ['Paid', '120 dollars', '付了 120 元'], ['Note', 'Walt needs small bags, because the hole in his pumpkin is small.', 'Walt 要小包的，因為他南瓜上的洞很小']] },
      { id: 'trash', x: 36, y: 82, at: ['the garbage can', '垃圾桶'], n: ['a wet note', '一張濕掉的紙條'], k: 'letter', b: [['Dear Walt, I called you three times, but you didn’t answer.', '親愛的 Walt：我打了三通電話，你都沒接。'], ['Twelve children are sick, and the food truck didn’t come.', '十二個孩子生病了，送食物的車沒有來。'], ['I need your pumpkin tonight. I will pay for it, I promise.', '我今晚需要你的南瓜，我一定會付錢。'], ['(The name is wet. You can’t read it.)', '（名字濕掉了，看不清楚。）', 's']] },
      { id: 'menu', x: 63, y: 76, at: ['the big pot', '大鍋子'], n: ['a page from a kitchen', '廚房的一頁'], k: 'note', b: [['Dinner for the house on the hill', '山坡上的晚餐', 'h'], ['No rice, no bread, no steak. Their throats are too sore.', '不要飯、麵包、牛排，他們喉嚨太痛了。'], ['Pumpkin soup! But take out the two bags of sand first. (Who did this?)', '南瓜湯！可是要先把兩包沙子拿出來。（這是誰做的？）'], ['Wash the pot and give it back to Basil before seven.', '把鍋子洗乾淨，七點以前還給 Basil。']] }
    ],
    lie: [
      { w: 'walt', any: [[1, ['sand', 'menu']]], L: [['walt', 'Oh no. OK, I did it. I put sand in my pumpkin to make it heavier.', '糟了。好吧，是我。我在南瓜裡放沙子，讓它變重。'], ['walt', 'I was afraid of losing. But I didn’t move it! I was asleep.', '我怕輸。可是我沒有搬走它！我在睡覺。']], now: ['I put two bags of sand in my pumpkin. Then I slept all night.', '我在南瓜裡放了兩包沙子，然後整晚都在睡覺。'] },
      { w: 'tina', any: [[2, ['photo']]], L: [['tina', 'You saw me? Fine. I came here at six. The table was already empty.', '你看到我了？好吧，我六點來過，那時候桌子已經空了。'], ['tina', 'There was a note on it. I wanted to win, so I threw it away.', '上面有一張紙條。我想贏，所以把它丟了。']], now: ['I was here at six. I found a note on the empty table and threw it away.', '我六點來過，在空桌上看到紙條，把它丟了。'] },
      { w: 'nora', any: [[1, ['log']]], L: [['nora', 'I... I forgot. Yes, I went out in the ambulance for a short time.', '我……我忘了。對，我有開救護車出去一下。'], ['nora', 'It was for work. A nurse is always busy, you know!', '那是為了工作。護理師總是很忙的！']], now: ['I drove the ambulance to the hall at ten. It was for work.', '我十點開救護車到會場，那是為了工作。'] }
    ],
    near: { 'walt|1|floor': '地上有沙子，可是不一定是從南瓜裡掉出來的。找一件寫著「沙子」和「南瓜」的證物。', 'nora|3|menu': '她說孩子們吃得很好，這句是真的。她還有另一句話，可以用時間推翻。', 'nora|1|menu': '這一頁寫了煮什麼，可是沒有寫是誰、幾點出去的。', 'tina|2|trash': '紙條在垃圾桶裡，可是要證明她回來過，還要一件看得到人的證物。', 'nora|2|floor': '她說一個人抬不動，這是真的。有輪子的東西就不用抬了。' },
    ask: [
      { q: ['Who took the pumpkin?', '誰拿走了南瓜？'], o: [['Walt', 'Walt', 0], ['Nora', 'Nora', 1], ['Tina', 'Tina', 0], ['Basil', 'Basil', 0], ['Dr. Finn', 'Finn 醫師', 0]] },
      { q: ['How did this person move it?', '他怎麼把它搬走的？'], o: [['on a bed with wheels and in an ambulance', '用有輪子的床和救護車', 1], ['on the shoulders of two men', '兩個男人扛在肩膀上', 0], ['one small piece at a time', '切成小塊，一次拿一點', 0]] },
      { q: ['When did it happen?', '什麼時候發生的？'], o: [['before the hall closed', '會場關門以前', 0], ['soon after ten at night', '晚上十點過後不久', 1], ['at about six in the morning', '早上六點左右', 0]] },
      { q: ['Why?', '為什麼？'], o: [['to win 3,000 dollars', '要贏三千元', 0], ['to make Walt unhappy', '要讓 Walt 不高興', 0], ['to cook soup for sick children', '要煮湯給生病的孩子', 1]] }
    ],
    end: [
      ['nora', 'Yes, it was me. Twelve children were hungry, and their throats hurt.', '對，是我。十二個孩子肚子餓，喉嚨又痛。'],
      ['nora', 'I called Walt, and I left a note. But nobody read it, so I got scared and lied.', '我打電話給 Walt，也留了紙條。可是沒有人看到，我很害怕，就說謊了。'],
      ['tina', 'I read it. I threw it away, because I wanted to win. I’m really sorry.', '我看到了。我把它丟掉，因為我想贏。真的很對不起。'],
      ['walt', 'And I put sand in it. So... three people did something wrong last night.', '我還在裡面放了沙子。所以……昨晚有三個人做錯事。'],
      ['finn', 'And twelve children are healthy again. They asked for more soup this morning!', '還有十二個孩子好起來了。他們早上說還要再喝湯！'],
      ['nora', 'I still took it without asking. I will pay you back, a little every month.', '但我還是沒有問過就拿走了。我會還你錢，每個月還一點。'],
      ['walt', 'Pay me with soup! Next time, knock louder. I will carry it for you.', '用湯還我就好！下次敲門大聲一點，我幫你搬。'],
      ['pup', 'A kind heart is good. A kind heart that asks first is even better. Case closed!', '有一顆善良的心很好，先問過別人的善良更好。結案！']
    ],
    talk: [['Is it OK to take something if you want to help people? Why or why not?', '為了幫助別人，可以先拿走別人的東西嗎？為什麼？'], ['Who did the worst thing in this story: Nora, Tina, or Walt?', '這個故事裡誰做的事最糟？Nora、Tina，還是 Walt？'], ['What food do you want when you have a fever?', '你發燒的時候想吃什麼？']] }
];
