// 本週案件（12/29）：嫌疑犯的圖、口供、案情、線索的句子都在這裡，改這個檔案不用重新部署 Apps Script（改完跑 split_bank.py 換版本）。
// 規則（誰拿到哪一條、犯人是誰）在 Code.gs「本週案件」。線索代號三個數字：第幾種特徵、「不是」哪一種、第幾種說法。
// 寫線索的規則：一句話一定剛好排除「那一種」的四個人，不多也不少。不要寫「可能」「好像」，也不要提到別的特徵（會讓學生多刪或少刪）。
// tools/check_art.js 會檢查 6×3×3＝54 句都有、每個人都有圖和名字。
(function () {
  const C = window.CASEJS = {};
  C.who = [   // 名字、動物、認罪的話
    { n: 'Mr. Stripe', zh: '浣熊', say: 'OK, it was me. Everyone always thinks I did it. This time, you are right.' },
    { n: 'Miss Rusty', zh: '狐狸', say: 'You are smarter than I thought. Next time, I will wear a better disguise.' },
    { n: 'Professor Hoot', zh: '貓頭鷹', say: 'I only wanted to see if my students can read clues. You passed!' },
    { n: 'Captain Waddle', zh: '企鵝', say: 'I tried to run away, but my legs are too short.' },
    { n: 'Chef Truffle', zh: '小豬', say: 'I was hungry, and then I made a bad decision. Would you like some soup?' },
    { n: 'Dr. Nibble', zh: '老鼠', say: 'I am very small. I thought nobody would notice me.' },
    { n: 'Lady Whisker', zh: '貓', say: 'I am not sorry. I am a cat.' },
    { n: 'Coach Bounce', zh: '兔子', say: 'I was just doing some exercise... with something heavy in my hands.' },
    { n: 'Farmer Honey', zh: '熊', say: 'I should have stayed home and slept until spring.' },
    { n: 'Singer Ribbit', zh: '青蛙', say: 'Please do not tell my fans! I will sing you a song if you keep quiet.' },
    { n: 'Mrs. Fluff', zh: '綿羊', say: 'I could not sleep, so I counted people instead of sheep. Then I got bored.' },
    { n: 'Sleepy Leaf', zh: '無尾熊', say: 'I did it at night, so I have been sleeping all day. Can I go back to bed now?' }
  ];
  C.trait = ['頭上', '脖子和臉', '手上', '昨晚去了哪裡', '怎麼回家', '晚餐吃什麼'];
  C.said = [   // 口供：昨晚去哪、怎麼回家、吃什麼
    ['I was reading at the library last night.', 'I was sitting by the river last night.', 'I was at the night market last night.'],
    ['I went home by bike.', 'I took the bus home.', 'I walked home.'],
    ['I had noodles for dinner.', 'I ate fish for dinner.', 'I had pizza for dinner.']
  ];
  C.story = [   // 每星期輪一個
    ['The Missing Trophy', 'The basketball trophy was on the shelf at five o’clock. This morning, it was gone. The window was open, and there was a cookie on the floor.', '籃球獎盃不見了', 'trophy 獎盃'],
    ['Who Ate the Birthday Cake?', 'It was the principal’s birthday. Her cake was in the kitchen last night. Now there is only an empty plate and one candle.', '校長的生日蛋糕被吃掉了', 'principal 校長'],
    ['The Silent Bell', 'The school bell did not ring this morning because someone took it away. Everyone was late, and nobody knew when to eat lunch.', '學校的鐘被拿走了', 'silent 安靜無聲的'],
    ['No Music Today', 'The music teacher opened her guitar case before class. There was no guitar inside, only a big orange pumpkin.', '吉他變成了南瓜', 'pumpkin 南瓜'],
    ['The Goldfish in the Teapot', 'The class goldfish is safe, but its glass tank is gone. The poor fish is swimming in a teapot now, and it looks angry.', '金魚的魚缸不見了', 'tank 魚缸'],
    ['The Chalk Mystery', 'Every piece of chalk in the school disappeared in one night. The teachers have to write on the board with carrots.', '全校的粉筆都不見了', 'disappear 消失'],
    ['The Golden Spoon', 'Grandma’s soup won first prize in the cooking contest. After the party, she could not find her golden spoon.', '奶奶的金湯匙不見了', 'contest 比賽'],
    ['The Clock Without Hands', 'Someone climbed up to the big clock and took both of its hands. Now nobody in town can tell the time.', '大鐘的指針被拆走了', 'hands（時鐘的）指針'],
    ['One Shoe Each', 'The basketball team went to practice this afternoon. Every player had only one shoe. All the left shoes were gone.', '左腳的鞋子全部不見了', 'left 左邊的'],
    ['The Quiet Parrot', 'The library parrot always says “Good morning!” Today its cage was open, and there was only a note: “Gone on vacation.”', '圖書館的鸚鵡不見了', 'cage 籠子']
  ];
  // C.clue[特徵][不是哪一種][說法] = [英文, 中文, 可能不會的字]
  C.clue = [
    [ // 頭上：0 沒戴、1 紅色鴨舌帽、2 黑色高帽子
      [['The thief was wearing a hat.', '小偷戴著帽子。'], ['We couldn’t see the top of the thief’s head because of a hat.', '因為有帽子，我們看不到小偷的頭頂。', 'top 頂端'], ['Anyone without a hat can go home now. You didn’t do it.', '沒戴帽子的人可以回家了，不是你們做的。', 'without 沒有']],
      [['The thief was not wearing a red cap.', '小偷沒有戴紅色的鴨舌帽。'], ['A boy saw the thief’s head. He is sure there was nothing red on it.', '有個男孩看到小偷的頭，他確定上面沒有紅色的東西。'], ['If you see someone in a red cap, that is not our thief.', '如果你看到戴紅色鴨舌帽的人，那不是小偷。']],
      [['The thief doesn’t have a tall black hat.', '小偷沒有黑色的高帽子。'], ['The door is very low. Nobody in a tall hat could walk through it.', '那扇門很矮，戴高帽子的人走不過去。', 'low 矮的'], ['People with tall black hats were on the stage all night. They didn’t do it.', '戴黑色高帽子的人整晚都在台上，不是他們。', 'stage 舞台']]
    ],
    [ // 脖子和臉：0 眼鏡、1 圍巾、2 領結
      [['The thief doesn’t wear glasses.', '小偷沒有戴眼鏡。'], ['The thief had nothing in front of his or her eyes.', '小偷的眼睛前面沒有東西。', 'in front of 在…前面'], ['The people with glasses are telling the truth. It wasn’t them.', '戴眼鏡的人說的是實話，不是他們。', 'truth 實話']],
      [['The thief wasn’t wearing a scarf.', '小偷沒有圍圍巾。', 'scarf 圍巾'], ['It was cold, but the thief didn’t have a scarf.', '天氣很冷，但是小偷沒有圍巾。', 'scarf 圍巾'], ['Everyone with a scarf was home before nine, so they couldn’t do it.', '圍圍巾的人九點以前都到家了，不可能是他們。', 'scarf 圍巾']],
      [['The thief wasn’t wearing a bow tie.', '小偷沒有打領結。', 'bow tie 領結'], ['The thief thinks bow ties look silly and never wears one.', '小偷覺得領結很蠢，從來不戴。', 'bow tie 領結'], ['The ones with bow ties were singing in a show. It can’t be them.', '打領結的人在表演唱歌，不可能是他們。', 'bow tie 領結']]
    ],
    [ // 手上：0 雨傘、1 籃子、2 手電筒
      [['The thief wasn’t carrying an umbrella.', '小偷沒有帶雨傘。'], ['It was raining, and the thief got wet without an umbrella.', '那時在下雨，小偷沒有傘，全身都濕了。', 'wet 濕的'], ['Forget the people with umbrellas. None of them is the thief.', '帶雨傘的人不用查了，小偷不在裡面。', 'none 沒有一個']],
      [['The thief didn’t bring a basket.', '小偷沒有帶籃子。'], ['The thief had no basket, so everything went into a pocket.', '小偷沒有籃子，所以東西都塞進口袋。', 'pocket 口袋'], ['Anyone with a basket was shopping at that time. It wasn’t them.', '帶籃子的人那時候在買東西，不是他們。']],
      [['The thief walked in the dark without a flashlight.', '小偷沒有手電筒，摸黑走路。', 'flashlight 手電筒'], ['The thief hit a chair because he or she had no flashlight.', '小偷沒有手電筒，所以撞到椅子。', 'flashlight 手電筒'], ['It isn’t anyone with a flashlight.', '不是拿手電筒的人。', 'flashlight 手電筒']]
    ],
    [ // 昨晚：0 圖書館、1 河邊、2 夜市
      [['The thief was not at the library last night.', '小偷昨晚不在圖書館。'], ['The people at the library stayed there until ten. It wasn’t them.', '在圖書館的人待到十點，不是他們。', 'until 直到'], ['The thief didn’t read any books at the library last night.', '小偷昨晚沒有在圖書館看書。']],
      [['The thief was not by the river last night.', '小偷昨晚不在河邊。'], ['The people by the river were watching the moon together all night, so they didn’t do it.', '在河邊的人整晚一起看月亮，不是他們。'], ['The thief’s shoes were dry and clean. He or she didn’t go near the river.', '小偷的鞋子又乾又乾淨，沒有靠近河邊。', 'dry 乾的']],
      [['The thief didn’t go to the night market.', '小偷沒有去夜市。'], ['Everyone at the night market was in the same photo at that time. It wasn’t them.', '在夜市的人那時候都在同一張照片裡，不是他們。'], ['The thief thinks the night market is too noisy and didn’t go there.', '小偷覺得夜市太吵，沒有去。', 'noisy 吵的']]
    ],
    [ // 回家：0 腳踏車、1 公車、2 走路
      [['The thief can’t ride a bike.', '小偷不會騎腳踏車。'], ['The thief didn’t go home by bike.', '小偷不是騎腳踏車回家。'], ['We checked all the bikes. None of the riders is the thief.', '我們查過所有腳踏車，騎車的人都不是小偷。', 'none 沒有一個']],
      [['The thief didn’t take the bus.', '小偷沒有搭公車。'], ['The bus driver remembers everyone on the bus. The thief wasn’t there.', '公車司機記得車上每個人，小偷不在裡面。'], ['The thief missed the last bus and went home another way.', '小偷錯過最後一班公車，用別的方法回家。', 'miss 錯過']],
      [['The thief didn’t walk home.', '小偷不是走路回家。'], ['The thief lives too far away to walk home.', '小偷住太遠，沒辦法走路回家。', 'far away 很遠'], ['Anyone who walked home left too early. It wasn’t them.', '走路回家的人太早就離開了，不是他們。']]
    ],
    [ // 晚餐：0 麵、1 魚、2 披薩
      [['The thief didn’t eat noodles for dinner.', '小偷晚餐沒有吃麵。'], ['The thief doesn’t like noodles and never eats them.', '小偷不喜歡麵，從來不吃。'], ['The noodle shop was full last night, but the thief wasn’t there.', '麵店昨晚坐滿了人，但小偷不在裡面。', 'full 滿的']],
      [['The thief didn’t have fish for dinner.', '小偷晚餐沒有吃魚。'], ['The thief hates the smell of fish and never eats it.', '小偷討厭魚的味道，從來不吃。', 'smell 味道'], ['The people who ate fish got sick last night, so they couldn’t do it.', '吃魚的人昨晚都生病了，不可能是他們。']],
      [['The thief didn’t have pizza for dinner.', '小偷晚餐沒有吃披薩。'], ['The thief can’t eat cheese, so there was no pizza for him or her.', '小偷不能吃起司，所以沒有吃披薩。', 'cheese 起司'], ['All the pizza lovers were eating together until midnight. It wasn’t any of them.', '吃披薩的人一起吃到半夜，不是他們。', 'midnight 半夜']]
    ]
  ];
  C.of = id => ((C.clue[id[0]] || [])[id[1]] || [])[id[2]] || ['?', '?'];

  // ---- 圖：動物的頭＋三樣東西（帽子、脖子和臉、手上）
  const F = [   // 毛、深一點、嘴邊、耳朵
    ['#8b93a3', '#5b6272', '#f1f2f5', 'round'], ['#ef8b45', '#c9632a', '#fff3e4', 'point'], ['#a97c50', '#7a5532', '#f3dcb5', 'tuft'], ['#3b4a66', '#27334a', '#ffffff', 'none'], ['#f7a8b8', '#e07f95', '#fbc9d3', 'flop'], ['#b9bccb', '#8f93a6', '#f3f3f8', 'big'],
    ['#f3c65f', '#cf9b34', '#fff6dc', 'point'], ['#f5efe8', '#d9c9ba', '#ffffff', 'long'], ['#9a6b43', '#734a2b', '#e6c9a2', 'round'], ['#7cc26a', '#549a45', '#c6eaa9', 'frog'], ['#fffaf0', '#e2d5bd', '#e9b99a', 'wool'], ['#a3adb9', '#7b8794', '#dfe5ea', 'fluffy']];
  const ear = (f, i) => { const [a, b, m, k] = f, two = (x, y, r, r2) => `<circle cx="${60 - x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${60 + x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${60 - x}" cy="${y}" r="${r2}" fill="${b}"/><circle cx="${60 + x}" cy="${y}" r="${r2}" fill="${b}"/>`;
    return k === 'round' ? two(25, 38, 10, 5) : k === 'big' ? two(29, 38, 15, 9) : k === 'fluffy' ? two(31, 46, 15, 8) : k === 'point' ? `<path d="M30 52 L27 24 L50 34Z M90 52 L93 24 L70 34Z" fill="${a}"/><path d="M33 44 L31 31 L43 36Z M87 44 L89 31 L77 36Z" fill="${b}"/>`
      : k === 'tuft' ? `<path d="M34 46 L28 26 L52 34Z M86 46 L92 26 L68 34Z" fill="${b}"/>` : k === 'flop' ? `<path d="M32 40 Q20 36 24 56 Q36 54 42 38Z M88 40 Q100 36 96 56 Q84 54 78 38Z" fill="${b}"/>` : k === 'long' ? `<ellipse cx="33" cy="26" rx="8" ry="23" fill="${a}" transform="rotate(-20 33 26)"/><ellipse cx="87" cy="26" rx="8" ry="23" fill="${a}" transform="rotate(20 87 26)"/><ellipse cx="33" cy="26" rx="4" ry="16" fill="#f6bcc4" transform="rotate(-20 33 26)"/><ellipse cx="87" cy="26" rx="4" ry="16" fill="#f6bcc4" transform="rotate(20 87 26)"/>`
      : k === 'frog' ? `<circle cx="42" cy="36" r="11" fill="${a}"/><circle cx="78" cy="36" r="11" fill="${a}"/>` : k === 'wool' ? `<ellipse cx="29" cy="60" rx="10" ry="6" fill="${m}"/><ellipse cx="91" cy="60" rx="10" ry="6" fill="${m}"/>` : ''; };
  const face = (f, i) => { const [a, b, m] = f, eye = (x, y, r) => `<circle cx="${60 - x}" cy="${y}" r="${r}" fill="#22252e"/><circle cx="${60 + x}" cy="${y}" r="${r}" fill="#22252e"/><circle cx="${60 - x + 1.4}" cy="${y - 1.4}" r="1.3" fill="#fff"/><circle cx="${60 + x + 1.4}" cy="${y - 1.4}" r="1.3" fill="#fff"/>`, nose = c => `<ellipse cx="60" cy="66" rx="4.6" ry="3.4" fill="${c}"/><path d="M60 69 Q60 75 54 75 M60 69 Q60 75 66 75" fill="none" stroke="#22252e" stroke-width="2" stroke-linecap="round"/>`;
    const head = i === 10 ? `<g fill="${a}" stroke="${b}" stroke-width="1.5">${[[38, 40], [50, 32], [62, 31], [74, 34], [84, 43], [34, 54], [87, 56], [36, 68], [85, 69]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="11"/>`).join('')}</g><ellipse cx="60" cy="60" rx="22" ry="24" fill="${m}"/>` : `<ellipse cx="60" cy="58" rx="32" ry="29" fill="${a}"/>`;
    if (i === 0) return head + `<path d="M30 54 Q44 46 58 58 Q50 70 34 66Z M90 54 Q76 46 62 58 Q70 70 86 66Z" fill="${b}"/><ellipse cx="60" cy="70" rx="13" ry="10" fill="${m}"/>` + `<circle cx="47" cy="58" r="5.4" fill="#fff"/><circle cx="73" cy="58" r="5.4" fill="#fff"/>` + eye(13, 58, 3.4) + nose('#22252e');
    if (i === 2) return head + `<circle cx="47" cy="56" r="13" fill="${m}"/><circle cx="73" cy="56" r="13" fill="${m}"/><circle cx="47" cy="56" r="7.5" fill="#f2b632"/><circle cx="73" cy="56" r="7.5" fill="#f2b632"/>` + eye(13, 56, 4) + `<path d="M55 64 L65 64 L60 74Z" fill="#e58a2c"/>`;
    if (i === 3) return head + `<path d="M60 48 Q48 36 38 50 Q34 74 60 84 Q86 74 82 50 Q72 36 60 48Z" fill="${m}"/>` + eye(11, 58, 3.6) + `<path d="M52 65 Q60 60 68 65 Q60 75 52 65Z" fill="#f0a030"/>`;
    if (i === 4) return head + eye(14, 54, 3.4) + `<ellipse cx="60" cy="67" rx="11" ry="8" fill="${b}"/><circle cx="56" cy="67" r="2" fill="#8c3d52"/><circle cx="64" cy="67" r="2" fill="#8c3d52"/><path d="M53 78 Q60 83 67 78" fill="none" stroke="#8c3d52" stroke-width="2" stroke-linecap="round"/>`;
    if (i === 9) return head + `<circle cx="42" cy="37" r="7.5" fill="#fff"/><circle cx="78" cy="37" r="7.5" fill="#fff"/><circle cx="42" cy="37" r="4" fill="#22252e"/><circle cx="78" cy="37" r="4" fill="#22252e"/><ellipse cx="60" cy="74" rx="24" ry="11" fill="${m}"/><path d="M40 68 Q60 82 80 68" fill="none" stroke="#2f5f28" stroke-width="2.4" stroke-linecap="round"/><circle cx="56" cy="61" r="1.4" fill="#2f5f28"/><circle cx="64" cy="61" r="1.4" fill="#2f5f28"/>`;
    if (i === 11) return head + eye(15, 56, 3.4) + `<ellipse cx="60" cy="64" rx="7.5" ry="10" fill="#3a4048"/><path d="M53 77 Q60 82 67 77" fill="none" stroke="#22252e" stroke-width="2" stroke-linecap="round"/>`;
    const wh = i === 5 || i === 6 ? `<g stroke="#8a8072" stroke-width="1.3" stroke-linecap="round"><path d="M40 66 L24 62 M40 69 L24 71 M80 66 L96 62 M80 69 L96 71"/></g>` : '';
    return head + (i === 1 ? `<path d="M30 62 Q44 60 60 70 Q76 60 90 62 Q84 86 60 87 Q36 86 30 62Z" fill="${m}"/>` : i === 10 ? '' : `<ellipse cx="60" cy="70" rx="14" ry="11" fill="${m}"/>`) + eye(13, 56, 3.4) + wh + nose(i === 7 || i === 5 || i === 6 ? '#e58a99' : '#22252e') + (i === 7 ? '<rect x="56.5" y="75" width="7" height="6" rx="1.5" fill="#fff" stroke="#cbbdb0" stroke-width=".8"/>' : ''); };
  const HAT = ['', '<path d="M36 38 Q38 16 60 16 Q82 16 84 38Z" fill="#d8402f"/><path d="M32 38 Q60 30 98 40 Q96 46 84 43 Q58 37 34 43Z" fill="#a82a1d"/><circle cx="60" cy="16" r="3" fill="#a82a1d"/>', '<rect x="42" y="0" width="36" height="34" rx="3" fill="#23262f"/><rect x="42" y="24" width="36" height="7" fill="#7a4fbf"/><rect x="28" y="32" width="64" height="7" rx="3.5" fill="#23262f"/>'];
  const NECK = ['<g fill="rgba(255,255,255,.35)" stroke="#1d2a6b" stroke-width="3"><circle cx="47" cy="EY" r="10.5"/><circle cx="73" cy="EY" r="10.5"/></g><path d="M57.5 EY H62.5 M36.5 EY L29 EQ M83.5 EY L91 EQ" stroke="#1d2a6b" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M34 84 Q60 98 86 84 L88 95 Q60 109 32 95Z" fill="#2f9e8f"/><path d="M42 96 L38 122 L52 122 L54 100Z" fill="#2f9e8f"/><path d="M39 115 H52 M41 108 H53" stroke="#f3e08a" stroke-width="3"/>', '<path d="M60 95 L42 86 L42 105Z M60 95 L78 86 L78 105Z" fill="#c2306a"/><circle cx="60" cy="95" r="5" fill="#8d1c49"/>'];
  const HOLD = ['<path d="M101 66 V116 Q101 123 95 121" fill="none" stroke="#6b4a2f" stroke-width="3" stroke-linecap="round"/><path d="M82 82 Q84 58 101 58 Q118 58 120 82 Q113 77 107.500 82 Q101 77 94.500 82 Q88 77 82 82Z" fill="#3f7fd6"/>', '<path d="M86 104 Q101 78 116 104" fill="none" stroke="#8a5a2b" stroke-width="3.500"/><path d="M83 102 H119 L114 124 H88Z" fill="#c98f4a"/><path d="M85 109 H117 M87 116 H115" stroke="#8a5a2b" stroke-width="2"/><circle cx="95" cy="100" r="4.500" fill="#d8402f"/><circle cx="105" cy="99" r="4.500" fill="#7cc26a"/>',
    '<path d="M97 92 L82 58 L118 58 L105 92Z" fill="#ffe27a" opacity=".75"/><path d="M94 90 H108 L105 100 V122 H97 V100Z" fill="#4a505e"/><rect x="99" y="105" width="4" height="7" rx="2" fill="#d8402f"/>'];
  const lit = g => window.AV && AV.vol ? AV.rim(AV.vol(g), '#33263a', 2.4) : g;   // 立體感和外框（avatar.js）
  C.pic = (i, s, size, out) => { const f = F[i], ey = i === 9 ? 37 : i === 4 ? 54 : i === 0 ? 58 : 56, h = +s[0], n = +s[1], g = +s[2];
    const glass = n === 0 ? NECK[0].replace(/EY/g, ey).replace(/EQ/g, ey - 2).replace(/cx="47"/, i === 9 ? 'cx="42"' : 'cx="47"').replace(/cx="73"/, i === 9 ? 'cx="78"' : 'cx="73"') : '';
    return `<svg viewBox="0 0 122 126" width="${size}" height="${size * 126 / 122}" role="img" aria-label="${C.who[i].n}"${out ? ' style="opacity:.35;filter:grayscale(1)"' : ''}>${lit(`${ear(f, i)}<path d="M28 126 Q28 86 60 86 Q92 86 92 126Z" fill="${i === 3 ? f[0] : f[1]}"/><ellipse cx="60" cy="116" rx="17" ry="20" fill="${f[2]}"/>${face(f, i)}${HAT[h]}${glass || NECK[n]}${HOLD[g]}<circle cx="101" cy="${g === 1 ? 86 : g === 0 ? 104 : 112}" r="7" fill="${f[0]}" stroke="${f[1]}" stroke-width="1.5"/>`)}</svg>`; };
})();
