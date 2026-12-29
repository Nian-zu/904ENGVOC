#!/usr/bin/env python3
"""單字變化形：全專案共用一份。

為什麼要有這個檔：原本 build_extra.py、build_dual.py、cloze/check_new.py、
cloze/csv2txt.py 各自寫了一份 forms()，而且愈是把關的工具版本愈弱 ——
cloze/check_new.py 那份不認 mice、teeth、won、jogged、smartest，
結果把 45 篇其實合格的克漏字報成「本回單字不足 3 格」。
差點就照著那份錯誤清單去改 45 篇好文章。

所以變化形只能有一份實作。要加字就加在這裡，所有工具一起受惠。
"""
import os, re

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


# ---------------------------------------------------------------------------
# 動詞形式標籤（「原形」「過去分詞 p.p.」…）
# 本來只存在 add_zh.py 裡，build_extra.py 產出的 u5／u6 陷阱題因此完全沒寫入
# v|<動詞>|<形式> 的中文對照，1,809 個選項在學生畫面上是空白的。
# 和 forms() 一樣的教訓：同一套規則不要留第二份。
# ---------------------------------------------------------------------------
IRR_PP = {'get':'gotten','give':'given','find':'found','keep':'kept','mean':'meant','show':'shown','become':'become','leave':'left','lose':'lost',
 'sell':'sold','hurt':'hurt','fight':'fought','hit':'hit','choose':'chosen','hear':'heard','spend':'spent','rise':'risen','catch':'caught',
 'build':'built','understand':'understood','grow':'grown','wear':'worn','forget':'forgotten','hide':'hidden','send':'sent','throw':'thrown',
 'begin':'begun','break':'broken','deal':'dealt','cost':'cost','drive':'driven','teach':'taught','bite':'bitten','hold':'held','draw':'drawn',
 'blow':'blown','feed':'fed','lead':'led','lend':'lent','wake':'woken','take':'taken','put':'put','run':'run','bring':'brought','sleep':'slept',
 'sweep':'swept','hang':'hung','swim':'swum','win':'won','sing':'sung','ride':'ridden','forgive':'forgiven','steal':'stolen','lay':'laid',
 'fit':'fit','hang out':'hung out','pay':'paid','feel':'felt','say':'said','tell':'told','learn':'learned','dream':'dreamed','burn':'burned',
 'smell':'smelled','spell':'spelled','lie':'lied','fly':'flown','eat':'eaten',
 'be':'been','buy':'bought','dig':'dug','do':'done','drink':'drunk','freeze':'frozen',
 'go':'gone','have':'had','know':'known','make':'made','meet':'met','read':'read',
 'see':'seen','speak':'spoken','write':'written'}

_VB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'verbs.txt')
VB = {}
if os.path.exists(_VB_PATH):
    for _l in open(_VB_PATH, encoding='utf-8'):
        _p = [x.strip() for x in _l.split('|')]
        if len(_p) >= 3: VB[_p[0]] = (_p[1].lower(), _p[2].lower())


def regular_s3(w):
    """規則變化的第三人稱單數現在式。"""
    if re.search(r'(s|x|z|ch|sh|o)$', w): return w + 'es'
    if re.search(r'[^aeiou]y$', w): return w[:-1] + 'ies'
    return w + 's'


def _one_syllable(w):
    """只有一組母音 —— stop／plan／jog 這種才重複字尾。"""
    return len(re.findall(r'[aeiouy]+', w)) <= 1


def regular_ed(w):
    """規則變化的過去式（＝過去分詞）。美式拼法。"""
    if w.endswith('e'): return w + 'd'
    if re.search(r'[^aeiou]y$', w): return w[:-1] + 'ied'
    # fasten／label／visit／open 是多音節，美式不重複字尾（labeled 不是 labelled）
    if _one_syllable(w) and re.search(r'[^aeiou][aeiou][bdgklmnprt]$', w):
        return w + w[-1] + 'ed'
    return w + 'ed'


def verb_table(w):
    """(第三人稱單數, 過去式, 過去分詞)；查不到可靠來源的欄位是 None。

    IRR 只是「這個字所有變化形的集合」，不是標好順序的表 —— have 的第一個
    是 has（第三人稱），be 是一整袋 am/is/are/was/were/been/being。所以不規則
    動詞的標籤只能來自 verbs.txt＋IRR_PP 這兩張權威表，絕不能從 IRR 猜。
    """
    if w in VB:
        s3, past = VB[w]
        return s3 or None, past or None, (IRR_PP.get(w) or past or None)
    if IRR.get(w):                    # 真的不規則又不在權威表裡 —— 不猜
        return None, None, IRR_PP.get(w)   # IRR[w] 是空清單代表規則變化，往下走
    return regular_s3(w), regular_ed(w), IRR_PP.get(w) or regular_ed(w)


_TENSE = {
    ('is', 'ing'): '現在進行式（am/is/are＋V-ing：現在正在做）',
    ('are', 'ing'): '現在進行式（am/is/are＋V-ing：現在正在做）',
    ('am', 'ing'): '現在進行式（am/is/are＋V-ing：現在正在做）',
    ('was', 'ing'): '過去進行式（was/were＋V-ing：過去某時正在做）',
    ('were', 'ing'): '過去進行式（was/were＋V-ing：過去某時正在做）',
    ('is', 'pp'): '現在式被動（am/is/are＋p.p.：被…）',
    ('are', 'pp'): '現在式被動（am/is/are＋p.p.：被…）',
    ('am', 'pp'): '現在式被動（am/is/are＋p.p.：被…）',
    ('was', 'pp'): '過去式被動（was/were＋p.p.：被…）',
    ('were', 'pp'): '過去式被動（was/were＋p.p.：被…）',
    ('has', 'pp'): '現在完成式（has/have＋p.p.：已經…／一直…）',
    ('have', 'pp'): '現在完成式（has/have＋p.p.：已經…／一直…）',
    ('had', 'pp'): '過去完成式（had＋p.p.：更早發生的事）',
    ('will', 'base'): '未來式（will＋原形：將要…）',
    ('be', 'pp'): '被動的原形（be＋p.p.，用在 will／to 之後）',
    ('be', 'ing'): '進行式的原形（be＋V-ing，用在 will／to 之後）',
    ('will be', 'pp'): '未來式被動（will be＋p.p.：將被…）',
    ('will be', 'ing'): '未來進行式（will be＋V-ing）',
    ('has been', 'ing'): '現在完成進行式（has/have been＋V-ing：一直在做）',
    ('have been', 'ing'): '現在完成進行式（has/have been＋V-ing：一直在做）',
    ('has been', 'pp'): '完成式被動（has/have been＋p.p.）',
    ('have been', 'pp'): '完成式被動（has/have been＋p.p.）',
    ('do', 'base'): '疑問／否定句用的 do＋原形',
    ('does', 'base'): '疑問／否定句用的 does＋原形',
    ('did', 'base'): '過去式疑問／否定句用的 did＋原形',
    ('been', 'pp'): '完成式被動（have been＋p.p.）',
}
_BE = {'am', 'is', 'are', 'was', 'were'}


def phrase_label(w, o):
    """「has driven」「will be announced」這種助動詞＋動詞的時態標籤。看不懂就回 ''。

    u6 雙重判斷題的選項是整個動詞片語，不是單一形式，所以 verb_label 的
    「原形／過去式／p.p.」那套標籤對它們沒有意義。build_dual.py 本來就有這套
    分類，但 build_extra.py 產出的同類題從來沒寫進 gl，學生那邊是空白的。
    """
    parts = o.lower().split()
    if len(parts) < 2: return ''
    w = w.lower()
    # will be announced／has been raining：助動詞可以疊兩層
    aux = parts[0]
    rest = parts[1:]
    if len(rest) >= 2 and rest[0] in ('be', 'been'):
        aux, rest = aux + ' ' + rest[0], rest[1:]
    rest = ' '.join(rest)
    # hang out 這種片語動詞：變化的是第一個字，後面的介副詞要原封不動
    whead, _, wtail = w.partition(' ')
    rhead, _, rtail = rest.partition(' ')
    if rtail != wtail: return ''
    _, past, pp = verb_table(whead)
    # 一個形式可能同時符合多種（become 的 p.p. 就等於原形），全部試一遍
    kinds = []
    if pp and rhead == pp.lower().partition(' ')[0]: kinds.append('pp')
    if past and rhead == past.lower().partition(' ')[0]: kinds.append('pp')
    if rhead.endswith('ing') and rhead != whead: kinds.append('ing')
    if rhead == whead: kinds.append('base')
    if not kinds: return ''
    if aux in _BE and 'base' in kinds and len(kinds) == 1:
        return '錯誤用法：be 動詞後面不能直接接原形動詞'
    for k in kinds:
        lab = _TENSE.get((aux, k))
        if lab: return lab
    return ''


_AUX = {'do': '助動詞 do（現在式、原形主詞）', 'does': '助動詞 does（現在式、第三人稱單數）',
        'did': '助動詞 did（過去式）', 'is': '現在式 be 動詞（第三人稱單數）',
        'am': '現在式 be 動詞（第一人稱）', 'are': '現在式 be 動詞（複數／you）',
        'was': '過去式 be 動詞（單數）', 'were': '過去式 be 動詞（複數／you）',
        'has': '第三人稱單數 has（有；也當完成式助動詞）', 'have': '原形 have（有；也當完成式助動詞）',
        'had': '過去式 had（也當過去分詞、過去完成式助動詞）', 'will': '未來式助動詞 will',
        'be': 'be 動詞原形', 'been': 'be 動詞的過去分詞 been'}


def _strip_neg(o):
    """去掉否定成分，回 (去掉後的片語, 是否為否定)。"""
    s = re.sub(r"n't\b", '', o, flags=re.I)
    s = re.sub(r'\b(?:not|never)\b', '', s, flags=re.I)   # never 也是否定，漏掉它「are never mixed」就標不出形式
    return ' '.join(s.split()), s != o


def form_label(w, o):
    """選項 o 的中文說明：單字形式用 verb_label，助動詞片語用 phrase_label。"""
    # 選項本身就是一個助動詞（Is／Did／Was …？這種疑問句開頭）
    if ' ' not in o.strip() and o.strip().lower() in _AUX:
        return _AUX[o.strip().lower()]
    lab = verb_label(w, o) or phrase_label(w, o)
    if lab: return lab
    bare, neg = _strip_neg(o)
    if neg:
        lab = verb_label(w, bare) or phrase_label(w, bare)
        if lab: return '否定句：' + lab
    return ''


_BE_FORMS = {'am': '現在式 be 動詞（第一人稱）', 'is': '現在式 be 動詞（第三人稱單數）',
             'are': '現在式 be 動詞（複數／you）', 'was': '過去式 be 動詞（單數）',
             'were': '過去式 be 動詞（複數／you）', 'been': '過去分詞 p.p.',
             'being': '現在分詞 V-ing'}


def verb_label(w, o):
    """選項 o 是 w 的哪個形式。判斷不出來就回 ''（寧願空白，不要標錯文法）。"""
    lo, w = o.lower(), w.lower()
    if w == 'be' and lo in _BE_FORMS: return _BE_FORMS[lo]
    head = lo.split(' ')[0]
    s3, past, pp = verb_table(w)
    labs = []
    if lo == w: labs.append('原形')
    if lo == 'to ' + w: labs.append('不定詞 to V')
    if s3 and lo == s3.lower(): labs.append('第三人稱單數現在式')
    if past and lo == past.lower(): labs.append('過去式')
    if pp and lo == pp.lower(): labs.append('過去分詞 p.p.')
    if head.endswith('ing') and lo != w: labs.append('現在分詞 V-ing')
    return '、'.join(labs)
