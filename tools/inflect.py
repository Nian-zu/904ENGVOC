#!/usr/bin/env python3
"""單字變化形：全專案共用一份。

為什麼要有這個檔：原本 build_extra.py、build_dual.py、cloze/check_new.py、
cloze/csv2txt.py 各自寫了一份 forms()，而且愈是把關的工具版本愈弱 ——
cloze/check_new.py 那份不認 mice、teeth、won、jogged、smartest，
結果把 45 篇其實合格的克漏字報成「本回單字不足 3 格」。
差點就照著那份錯誤清單去改 45 篇好文章。

所以變化形只能有一份實作。要加字就加在這裡，所有工具一起受惠。
"""
import re

IRR = {
    'be': ['am', 'is', 'are', 'was', 'were', 'been', 'being'], 'bite': ['bit', 'bitten'], 'fly': ['flew', 'flown'],
    'fall': ['fell', 'fallen'], 'ring': ['rang', 'rung'], 'slide': ['slid'], 'break': ['broke', 'broken'],
    'catch': ['caught'], 'leave': ['left'], 'lose': ['lost'], 'mean': ['meant'], 'tell': ['told'],
    'get': ['got', 'gotten'], 'keep': ['kept'], 'learn': ['learnt'], 'pay': ['paid'], 'shake': ['shook', 'shaken'],
    'take': ['took', 'taken'], 'throw': ['threw', 'thrown'], 'wake': ['woke', 'woken'], 'eat': ['ate', 'eaten'],
    'hold': ['held'], 'hear': ['heard'], 'find': ['found'], 'give': ['gave', 'given'], 'go': ['went', 'gone', 'goes'],
    'burn': ['burnt'], 'make': ['made'], 'run': ['ran'], 'show': ['shown'], 'stand': ['stood'],
    'write': ['wrote', 'written'], 'feed': ['fed'], 'lead': ['led'], 'deal': ['dealt'], 'dream': ['dreamt'],
    'swing': ['swung'], 'have': ['has', 'had'], 'do': ['did', 'done', 'does'], 'put': [], 'set': [], 'cut': [],
    'hit': [], 'hurt': [], 'half': ['halves'], 'cost': [], 'wear': ['wore', 'worn'], 'sit': ['sat'], 'come': ['came'],
    # 以下是每日 5 字清單裡本來漏掉的不規則動詞。沒有這些，forms() 只會生出 sended、
    # winned、forgetted 這種不存在的字，陷阱題的選項檢查就過不了，等於整批動詞沒辦法出題。
    'become': ['became'], 'begin': ['began', 'begun'], 'blow': ['blew', 'blown'], 'bring': ['brought'],
    'build': ['built'], 'choose': ['chose', 'chosen'], 'draw': ['drew', 'drawn'], 'drive': ['drove', 'driven'],
    'feel': ['felt'], 'fight': ['fought'], 'forget': ['forgot', 'forgotten'], 'forgive': ['forgave', 'forgiven'],
    'grow': ['grew', 'grown'], 'hang': ['hung'], 'hide': ['hid', 'hidden'], 'lay': ['laid'], 'lend': ['lent'],
    'lie': ['lain', 'lying'], 'light': ['lit'], 'mistake': ['mistook', 'mistaken'], 'ride': ['rode', 'ridden'],
    'rise': ['rose', 'risen'], 'sell': ['sold'], 'send': ['sent'], 'sing': ['sang', 'sung'], 'sleep': ['slept'],
    'smell': ['smelt'], 'spell': ['spelt'], 'spend': ['spent'], 'steal': ['stole', 'stolen'], 'sweep': ['swept'],
    'swim': ['swam', 'swum'], 'teach': ['taught'], 'understand': ['understood'], 'win': ['won'],
    # 這幾個不一定在每日 5 字清單裡，但常出現在例句和片語的第一個字（think of、see off…），
    # 漏掉會讓 phrase_span 在 She thought of… 這種句子裡找不到片語。
    # 其餘常見不規則動詞（用 tools/check_irr.py 掃出來的）。
    # bear／bind／grind／wind 故意不收：它們的過去式 bore／bound／ground／wound 同時是
    # 很常見的別的字（無聊、界線、地面、傷口），收進來會讓 word_re('grind') 去匹配
    # 「on the ground」這種句子，反而製造誤判。這四個字真的要出題時再個案處理。
    'arise': ['arose', 'arisen'], 'awake': ['awoke', 'awoken'], 'beat': ['beaten'],
    'bend': ['bent'], 'bleed': ['bled'], 'breed': ['bred'], 'cling': ['clung'],
    'creep': ['crept'], 'flee': ['fled'], 'forbid': ['forbade', 'forbidden'],
    'kneel': ['knelt'], 'overcome': ['overcame'], 'sew': ['sewn'], 'shine': ['shone'],
    'shrink': ['shrank', 'shrunk'], 'spit': ['spat'], 'spring': ['sprang', 'sprung'],
    'sting': ['stung'], 'swear': ['swore', 'sworn'], 'weave': ['wove', 'woven'],
    'weep': ['wept'], 'withdraw': ['withdrew', 'withdrawn'],
    'think': ['thought'], 'say': ['said'], 'see': ['saw', 'seen'], 'know': ['knew', 'known'],
    'drink': ['drank', 'drunk'], 'speak': ['spoke', 'spoken'], 'meet': ['met'], 'buy': ['bought'],
    'seek': ['sought'], 'shoot': ['shot'], 'stick': ['stuck'], 'strike': ['struck'],
    # 字尾 ie 的動詞，V-ing 要把 ie 改成 y（die→dying），forms() 的規則會生出 diing。
    'die': ['dying'], 'tie': ['tying'], 'tear': ['tore', 'torn'], 'speed': ['sped'],
    'dig': ['dug'], 'feed': ['fed'], 'freeze': ['froze', 'frozen'], 'swing': ['swung'], 'sink': ['sank', 'sunk'], 'spin': ['spun'], 'slide': ['slid'],
}

# 不規則複數：IRR 是動詞表，名詞的複數要另外列。
# cloze 的 D74（pet/puppy/rabbit/mouse/monkey）、D131（finger/toe/tooth/lip/skin）、
# D82（singer/actor/businessman/soldier/pilot）就是栽在 mice／teeth／businessmen。
PLURAL = {
    'mouse': ['mice'], 'tooth': ['teeth'], 'foot': ['feet'], 'goose': ['geese'],
    'man': ['men'], 'woman': ['women'], 'child': ['children'], 'person': ['people'],
    'businessman': ['businessmen'], 'businesswoman': ['businesswomen'],
    'policeman': ['policemen'], 'fireman': ['firemen'], 'mailman': ['mailmen'],
    'fish': ['fish'], 'sheep': ['sheep'], 'deer': ['deer'],
    'knife': ['knives'], 'leaf': ['leaves'], 'life': ['lives'], 'wife': ['wives'],
    'wolf': ['wolves'], 'shelf': ['shelves'], 'half': ['halves'], 'thief': ['thieves'],
    'loaf': ['loaves'], 'scarf': ['scarves'],
    'potato': ['potatoes'], 'tomato': ['tomatoes'], 'hero': ['heroes'], 'echo': ['echoes'],
    'mango': ['mangoes', 'mangos'], 'mosquito': ['mosquitoes', 'mosquitos'],
    # 單字表本身就是複數形的，要認得它的單數（D68 的 fireworks／文章寫 firework 就栽在這）。
    # 只收單數形不會撞到別的字的：glasses→glass（玻璃）、shorts→short（短的）、
    # jeans→jean、news→new 都會誤判，所以不收。
    'fireworks': ['firework'], 'chopsticks': ['chopstick'],
    'scissors': ['scissor'], 'sneakers': ['sneaker'],
}


def forms(w):
    """w 的所有變化形（小寫）。規則變化＋不規則動詞＋不規則複數。"""
    w = w.lower()
    f = {w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w + 'er', w + 'est'}
    # e 結尾：比較級／最高級要去 e（gentle→gentlest，不是 gentleest）
    if w.endswith('e'): f |= {w[:-1] + 'ing', w[:-1] + 'ed', w[:-1] + 'er', w[:-1] + 'est'}
    if w.endswith('y'): f |= {w[:-1] + 'ies', w[:-1] + 'ied', w[:-1] + 'ier', w[:-1] + 'iest'}
    if re.search(r'[^aeiou][aeiou][bdgklmnprt]$', w):
        f |= {w + w[-1] + 'ing', w + w[-1] + 'ed', w + w[-1] + 'er', w + w[-1] + 'est'}
    f |= set(IRR.get(w, []))
    f |= set(PLURAL.get(w, []))
    return f


def word_re(w):
    return r"\b(?:%s)\b" % '|'.join(sorted(map(re.escape, forms(w)), key=len, reverse=True))
