#!/usr/bin/env python3
"""題庫完整性檢查（句子題＋克漏字）。有錯誤時結束碼為 1。

句子題：答案檔前 6061 筆一致、誘答變化題答案位置和原題相同、四個選項不重複、
        每題有中文翻譯、每個選項有中文解釋（動詞題有形態標示）。
克漏字：每篇 5 格、每格 4 個不重複選項、答案檔一致、每格有詳解、有全文翻譯、
        生字解釋不超過 5 個、全文不超過 250 字；答案不在單字表裡的列為提醒。
"""
import json, os, re, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
K = json.load(open(os.path.join(ROOT, 'docs', 'answer-key.json'), encoding='utf-8'))
bank, gl, labels = B['bank'], B.get('gl', {}), B['labels']
errs, warns = [], []
E = errs.append

_AUX = (r'(?:am|is|are|was|were|be|been|being|have|has|had|do|does|did'
        r'|will|would|can|could|shall|should|may|might|must)')
_AUX_NEG = re.compile(r'\b(' + _AUX + r")\s+(?:not|n't|never)\s+\1\b", re.I)
_HAVE_DO = {'have', 'has', 'had', 'do', 'does', 'did'}
_NUMWORD = {'hundred', 'thousand', 'million', 'billion', 'trillion', 'dozen'}
_IRR_PP_RAW = ('been done gone had made said seen come become run known taken given written '
               'found told thought left felt kept heard held brought bought caught sent '
               'spent built sold won lost met paid read put set cut let eaten drunk spoken '
               'broken chosen driven forgotten gotten gone grown ridden risen shown sung '
               'stolen swum worn torn beaten hidden')
IRR_PP_SET = set(_IRR_PP_RAW.split())


def prose_check(s, tag, E):
    """把答案填進空格之後，整段唸一次，抓組起來才看得見的錯。

    規則是照著 3,870 篇實際掃描的結果調出來的 —— 一開始用跟句子題一樣的規則，
    掃出 30 筆全是誤判（都是正確英文），所以每一條都加了排除條件。
    守門員誤報一多就會被當成雜訊、最後被改弱，那比沒有還糟。
    """
    s = re.sub(r'\s+', ' ', s)

    # 1) 助動詞隔著否定詞重複：They have not have received（學生回報的錯）
    #    但 had never had this problem 是對的 —— 前面是助動詞、後面是「擁有」的本動詞。
    #    be 動詞和情態動詞重複一定是錯的；have／do 這兩家要看後面接的是不是動詞。
    for m in _AUX_NEG.finditer(s):
        aux = m.group(1).lower()
        if aux in _HAVE_DO:
            nxt = s[m.end():].lstrip().split(' ')[0].strip('.,!?;:"\'').lower()
            if not (nxt.endswith(('ed', 'ing')) or nxt in IRR_PP_SET):
                continue          # had never had a concert：後面是名詞，正確
        E(f'{tag} 填完是「{m.group(0)}」（助動詞隔著否定詞重複）')

    # 3) to 接 to
    if re.search(r'\bto to\b', s, re.I): E(f'{tag} 填完出現「to to」')


def seam_check(before, ans, after, tag, E):
    """只檢查「底線接縫處」：答案的頭和前一個字、答案的尾和後一個字。

    「相鄰重複的字」（refused to to lend）這條規則，套在整段手寫文章上誤報率太高 ——
    掃過 3,870 篇克漏字，8 筆全是誤判：Busker Busker（團名）、teru teru bozu（日文）、
    Xiao Xiao／Lei Lei（熊貓名）、Gin Gin's（店名）、The Late Late Show（節目名）、
    thirty-seven million million（＝三十七兆）。疊字在人名、外來語、數字裡本來就合法。
    會「組起來才出錯」的地方只有接縫，所以只看接縫，誤報就歸零。
    """
    bw = re.findall(r"[A-Za-z']+", str(before))
    aw = re.findall(r"[A-Za-z']+", str(ans))
    fw = re.findall(r"[A-Za-z']+", str(after))
    if not aw: return
    head, tail = str(before).rstrip(), str(after).lstrip()
    # 兩個合法的重複，掃全庫只有這兩種：
    #   "Mirror, mirror on the wall"（隔著逗號的呼喚句）
    #   thirty-seven million million（＝三十七兆，數字單位疊用）
    def ok(w, gap):
        return ',' in gap or w.lower() in _NUMWORD
    if bw and bw[-1].lower() == aw[0].lower() and not ok(aw[0], head[-2:]):
        E(f'{tag} 底線前是「{bw[-1]}」，答案又是「{aw[0]}」開頭')
    if fw and aw[-1].lower() == fw[0].lower() and not tail.startswith('-') \
            and not ok(aw[-1], tail[:2]):
        E(f'{tag} 答案結尾是「{aw[-1]}」，底線後又是「{fw[0]}」')



def filled_check(q, tag):
    """把正確答案填進底線，檢查組出來的句子本身是不是通順的英文。

    複習頁和朗讀都是用 a＋o[c]＋b 組句子，所以這裡錯了學生一定看得到。
    這個檢查以前只掛在「句子題」迴圈裡，而那個迴圈開頭就把陷阱題 continue 掉，
    所以從來沒驗到陷阱題 —— 偏偏只有陷阱題的選項會自帶助動詞，這類錯誤全長在那裡。
    """
    _ans = q['o'][q['c']]
    _s = str(q['a']) + str(_ans) + str(q['b'])
    prose_check(_s, tag, E)
    seam_check(q['a'], _ans, q['b'], tag, E)
    # 「相鄰重複的字」只在題庫跑，不套到克漏字：題幹是短句、用字受控，掃 25,823 題
    # 誤報 0；克漏字是手寫散文，同一條規則 8 筆全是誤判（團名、日文、數字單位疊用），
    # 所以克漏字只驗接縫（seam_check）。
    for _m in re.finditer(r"\b([A-Za-z']+)\s+\1\b", _s, re.I):
        if _m.group(1).lower() in ('lang',) or _m.group(1).lower() in _NUMWORD: continue
        if ',' in _m.group(0): continue
        # 介系詞疊兩次、而且第二個後面接時間長度，是正確英文：
        #   the CD I was looking for for months（look for 的 for 被關係子句留在句尾，
        #   後面才是表時間的 for months）
        # 2026-12-22 併入的會考真題裡真的有這句，而且**原始試卷就是這樣寫的**
        # （用 soffice 轉出原檔核對過），不是解析程式弄重複的。改題目等於改考古題。
        if _m.group(1).lower() in ('for', 'in', 'on', 'at', 'to', 'about', 'with') and \
           re.match(r"\s+(?:a\s+(?:while|moment|day)|\d+|an?\s+)?\s*"
                    r"(?:second|minute|hour|day|week|month|year|time)s?\b",
                    _s[_m.end():], re.I):
            continue
        E(f'{tag} 題幹加答案組起來有重複的字「{_m.group(1)}」：{_s.strip()}')

# ---- 講義題（一字多義／片語／會考文法，tools/build_extra.py 產生；答案在 answer-key-extra.json）
EXTRA = ('sense', 'phrase', 'cap')
KX = json.load(open(os.path.join(ROOT, 'docs', 'answer-key-extra.json'), encoding='utf-8')) \
    if os.path.exists(os.path.join(ROOT, 'docs', 'answer-key-extra.json')) else {}
for i, q in enumerate(bank):
    if q['k'] not in EXTRA and not q.get('trap'): continue
    tag = f'講義題 #{i}（{labels[q["d"]]} {q["w"]}）'
    if len(q['o']) != 4 or len(set(q['o'])) != 4: E(f'{tag} 選項不是 4 個不重複')
    if not 0 <= q['c'] < len(q['o']): E(f'{tag} 答案位置錯誤')
    if KX.get(str(q.get('r'))) != [q['c'], q['w'], q['d']]: E(f'{tag} 答案檔不一致')
    if q['k'] not in ('cap', 'verb') and not q.get('m'): E(f'{tag} 沒有畫線的字')
    # 陷阱題本來被這個迴圈跳過去，所以「選項缺中文」從來沒驗到它們 ——
    # 線上實際有 1,809 個選項是空白的，學生看不到任何說明。
    if q['k'] == 'verb':
        for o in q['o']:
            if not gl.get('v|' + q['w'] + '|' + o): E(f'{tag} 選項「{o}」缺中文解釋')
    filled_check(q, tag)
    if i not in set(B['days'][q['d']]): E(f'{tag} 不在當天題目清單')

# ---- 句子題
for i, q in enumerate(bank):
    if q['k'] in EXTRA or q.get('trap'): continue
    tag = f'句子題 #{i}（{labels[q["d"]]} {q["w"]}）'
    if len(q['o']) != 4 or len(set(q['o'])) != 4: E(f'{tag} 選項不是 4 個不重複')
    if not 0 <= q['c'] < len(q['o']): E(f'{tag} 答案位置錯誤')
    if not q.get('z'): E(f'{tag} 缺中文翻譯')
    if '____' in q['a'] + q['b']: E(f'{tag} 題目裡多了空格')
    filled_check(q, tag)
    # r 在 base 區是「原題的索引」（誘答變化題），在 build_extra 產出的題目裡卻是全域 id
    # （4 萬多），拿去當索引會 IndexError。build_extra 的題目 g 一定長成 x<數字>，用這個分辨。
    if 'r' in q and not re.fullmatch(r'x\d+', str(q.get('g', ''))) and q['r'] < len(bank) \
            and q['c'] != bank[q['r']]['c']:
        E(f'{tag} 誘答變化題答案位置和原題不同')
    for o in q['o']:
        g = gl.get('v|' + q['w'] + '|' + o) if q['k'] == 'verb' else gl.get(o)
        if not g: E(f'{tag} 選項「{o}」缺中文解釋')
for i in range(min(6061, len(bank))):
    q = bank[i]
    if i >= len(K) or K[i] != [q['c'], q['w'], q['d']]: E(f'答案檔第 {i} 筆和題庫不一致')

# ---- 重複題
# build_dual.py 單獨跑會「累加」—— 它不會先清掉自己上一輪的產出，要靠接在後面的
# build_extra.py 做 cut 一起清。我這個 session 單獨跑了它好幾次，結果上線的題庫
# 多了 806 題一模一樣的雙重判斷題（1,784 題，正常是 978 題），而當時沒有任何檢查
# 擋得住。生成的題目（dual 或 build_extra 的 x 題號）不准有完全相同的；基礎題庫
# 本來就有 14 組重複，但它們的 g 相同，抽題會去重，學生不會在同一份考卷看到兩次。
def _dupkey(q):
    return (q['k'], str(q.get('a', '')), str(q.get('b', '')), tuple(q.get('o', [])), q.get('c'))


_seen = {}
_dup_gen, _dup_base = 0, 0
for i, q in enumerate(bank):
    k = _dupkey(q)
    if k in _seen:
        if q.get('dual') or re.fullmatch(r'x\d+', str(q.get('g', ''))):
            _dup_gen += 1
            if _dup_gen <= 3:
                E(f'生成的題目重複：#{i} 和 #{_seen[k]} 完全一樣（{str(q.get("a", ""))[:40]}）'
                  f'　← build_dual.py 要接 build_extra.py 才會清掉舊的')
        else:
            _dup_base += 1
    else:
        _seen[k] = i
if _dup_gen > 3: E(f'生成的題目還有 {_dup_gen - 3} 組重複（只列前 3 組）')
if _dup_base: warns.append(f'基礎題庫有 {_dup_base} 組完全相同的題目（g 相同，抽題會去重，不影響學生）')

# ---- 克漏字
vocab = set(w.lower() for day in B['words'] for w in day)
# 不規則動詞過去式／過去分詞 → 原形
IRR = {}
for base, forms in {
    'be': 'was were been', 'become': 'became', 'begin': 'began begun', 'break': 'broke broken', 'bring': 'brought',
    'build': 'built', 'buy': 'bought', 'catch': 'caught', 'choose': 'chose chosen', 'come': 'came', 'do': 'did done',
    'draw': 'drew drawn', 'drink': 'drank drunk', 'drive': 'drove driven', 'eat': 'ate eaten', 'fall': 'fell fallen',
    'feel': 'felt', 'fight': 'fought', 'find': 'found', 'fly': 'flew flown', 'forget': 'forgot forgotten',
    'forgive': 'forgave forgiven', 'get': 'got gotten', 'give': 'gave given', 'go': 'went gone', 'grow': 'grew grown',
    'have': 'had has', 'hear': 'heard', 'hide': 'hid hidden', 'hold': 'held', 'keep': 'kept', 'know': 'knew known',
    'lay': 'laid', 'lead': 'led', 'leave': 'left', 'lend': 'lent', 'lie': 'lay lain', 'lose': 'lost', 'make': 'made',
    'mean': 'meant', 'meet': 'met', 'pay': 'paid', 'ride': 'rode ridden', 'ring': 'rang rung', 'rise': 'rose risen',
    'run': 'ran', 'say': 'said', 'see': 'saw seen', 'sell': 'sold', 'send': 'sent', 'shake': 'shook shaken',
    'shine': 'shone', 'shoot': 'shot', 'show': 'showed shown', 'sing': 'sang sung', 'sit': 'sat', 'sleep': 'slept',
    'speak': 'spoke spoken', 'spend': 'spent', 'stand': 'stood', 'steal': 'stole stolen', 'swim': 'swam swum',
    'take': 'took taken', 'teach': 'taught', 'tell': 'told', 'think': 'thought', 'throw': 'threw thrown',
    'understand': 'understood', 'wake': 'woke woken', 'wear': 'wore worn', 'win': 'won', 'write': 'wrote written',
    'learn': 'learnt', 'feed': 'fed', 'bite': 'bit bitten', 'blow': 'blew blown', 'dig': 'dug', 'hang': 'hung',
    'sweep': 'swept', 'freeze': 'froze frozen', 'beat': 'beaten', 'bear': 'bore born', 'seek': 'sought',
    'stick': 'stuck', 'strike': 'struck', 'swing': 'swung', 'tear': 'tore torn', 'shut': 'shut', 'quit': 'quit',
    'tooth': 'teeth', 'foot': 'feet', 'child': 'children', 'man': 'men', 'woman': 'women', 'mouse': 'mice',
}.items():
    for f in forms.split(): IRR[f] = base
def known(w):
    w = w.lower()
    if w in vocab or IRR.get(w) in vocab: return True
    if w + 's' in vocab or w + 'es' in vocab: return True  # 單字表收複數（fireworks），答案用單數
    for suf in ('s', 'es', 'ed', 'd', 'ing', 'er', 'est', 'ly'):
        if w.endswith(suf) and (w[:-len(suf)] in vocab or w[:-len(suf)] + 'e' in vocab): return True
    if w.endswith('ied') and w[:-3] + 'y' in vocab: return True
    if w.endswith('ies') and w[:-3] + 'y' in vocab: return True
    if len(w) > 4 and w[-1] == w[-2] == w[-3]: return False
    if w.endswith(('ing', 'ed')) and w[:-4 if w.endswith('ing') else -3] in vocab: return True  # 重複子音 stopping
    return False

idx_path = os.path.join(ROOT, 'docs', 'cloze', 'index.json')
units = json.load(open(idx_path, encoding='utf-8'))['units'] if os.path.exists(idx_path) else {}
short = []
# 回次有兩種寫法：D<天數>（日曆版）和 JT<單元>／TB<單元>（寂天／單字書），
# 所以不能直接 int(u[1:])，要先照前綴分組再照數字排。
def _ukey(u):
    return (re.sub(r'\d+.*', '', u), -int(re.sub(r'\D', '', u) or 0))


for unit in sorted(units, key=_ukey):
    data = json.load(open(os.path.join(ROOT, 'docs', 'cloze', unit + '.json'), encoding='utf-8'))
    for p in data['passages']:
        tag = f'克漏字 {p["id"]}「{p["title"]}」'
        bl = p['blanks']
        if len(bl) != 5: E(f'{tag} 有 {len(bl)} 格，不是 5 格')
        marks = re.findall(r'\{(\d)\}', p['text'])
        if marks != [str(k) for k in range(1, len(bl) + 1)]: E(f'{tag} 空格編號不連續')
        if '[[' in p['text'] or ']]' in p['text']: E(f'{tag} 有沒處理到的 [[ ]]')
        full = p['text'].replace('a(n)', 'a')
        for k, b in enumerate(bl, 1):
            ans = b['o'][b['c']] if 0 <= b['c'] < len(b['o']) else ''
            full = full.replace('{%d}' % k, ans)
            if len(b['o']) != 4 or len(set(o.lower() for o in b['o'])) != 4: E(f'{tag} 第 {k} 格選項不是 4 個不重複')
            if not b.get('why'): E(f'{tag} 第 {k} 格缺詳解')
            if b['id'] >= len(K) or K[b['id']][0] != b['c'] or K[b['id']][1] != ans: E(f'{tag} 第 {k} 格答案檔不一致')
            if not all(known(w) for w in ans.split()): warns.append(f'{tag} 第 {k} 格答案「{ans}」不在單字表')
        prose_check(full, tag, E)
        for _k, _b in enumerate(bl, 1):
            _mk = '{%d}' % _k
            _i = p['text'].find(_mk)
            if _i < 0: continue
            seam_check(p['text'][max(0, _i - 60):_i],
                       _b['o'][_b['c']] if 0 <= _b['c'] < len(_b['o']) else '',
                       p['text'][_i + len(_mk):][:60], f'{tag} 第 {_k} 格', E)
        n = len(re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", full))
        if n > 250: E(f'{tag} 全文 {n} 字，超過 250 字')
        if len(p['gloss']) > 5: E(f'{tag} 生字解釋 {len(p["gloss"])} 個，超過 5 個')
        for w, z in p['gloss']:
            if not w or not z: E(f'{tag} 生字解釋「{w}」不完整')
        if not re.search(r'[一-鿿]', p.get('zh', '')): E(f'{tag} 缺全文翻譯')
        if not p.get('title'): E(f'{tag} 缺標題')
    if len(data['passages']) < 30: short.append(f'{unit} {len(data["passages"])} 篇')

# ===== 題號撞號：最重要的一關 =====
# Apps Script 的 loadKey_() 是「主檔 → 附加 → 寂天 → 課本」依序覆蓋同一個 map，
# 兩種題目撞到同一個題號時後載的會蓋掉先載的，學生選對也會被判錯，而且錯得無聲無息。
# 2026-12-19 真的發生過：附加題型沒有配號上限，從 40000 配到 50949 撞進寂天，
# 950 題拿錯答案判，其中 700 題正解位置不同 → 12/20、12/21 兩天 45 次確定誤判。
# 這一關就是當時沒有、所以沒擋下來的那一關。
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import idspace
spaces = {'main': set(range(6061)), 'cloze': set(range(6061, len(K)))}
for nm, fn in (('extra', 'answer-key-extra.json'), ('jt', 'answer-key-jt.json'), ('tb', 'answer-key-tb.json')):
    fp = os.path.join(ROOT, 'docs', fn)
    if os.path.exists(fp):
        spaces[nm] = {int(x) for x in json.load(open(fp, encoding='utf-8'))}
spaces['read'] = {x for x in spaces.get('extra', ()) if 79000 <= x <= 79999}; spaces['extra'] = spaces.get('extra', set()) - spaces['read']   # 閱讀測驗的答案跟附加題型放同一個檔案
_J = lambda f: json.load(open(os.path.join(ROOT, 'docs', f), encoding='utf-8'))
_rd = {q['r']: q for p in _J('reading.json')['p'] for q in p['q']}; _rd.update({q['r']: q for q in _J('listen.json')['q']})
if set(_rd) != spaces['read'] or any(KX[str(r)][0] != q['c'] for r, q in _rd.items()): E('閱讀、聽力的題目和答案檔對不起來：跑 python3 tools/build_reading.py 和 build_listen.py')
for e in idspace.check(spaces):
    E(e)

# ===== 量詞用錯 =====
# 2026-12-21 學生回報「選到的答案是一塊紙」—— 片語 a piece of 的中譯寫成
# 「他把號碼寫在一塊紙上」，紙的量詞是「張」不是「塊」。
#
# 這一關調校過兩次，寫法很重要：
# 1) 第一版用「名詞 → 只能配這個量詞」，在全庫誤報 30 筆、真錯只有 1 筆。
#    因為容器／集合量詞本來就對：一堆毛巾、一串鑰匙、一盒蛋糕、一壺水、
#    一碗魚、一塊魚（魚肉）、一杯湯、一根麵（一根麵條）、一顆巧克力都是正確中文。
#    所以改成「名詞 → 絕對不能配的量詞」，只列不可能的組合。
# 2) 量詞後面必須接「完整的名詞」，否則會把複合名詞的第一個字當成名詞：
#    「那位歌手」被讀成「位歌」、「兩支球拍」被讀成「支球」、
#    「那家麵包店」被讀成「家麵包」、「一塊蛋糕」被讀成「塊蛋」。
#    所以名詞後面要接句尾或虛詞才算數（FOLLOW）。
# 兩條都不要拿掉，拿掉這一關就會變成雜訊來源。
BAD_MW = {
    '紙': '塊條根顆隻匹頭棵朵',
    '書': '張條顆隻匹頭棵朵',
    '魚': '棵朵件棟座',
    '車': '隻朵顆棵匹頭',
    '狗': '張朵棵棟座件',
    '貓': '張朵棵棟座件',
    '褲子': '塊顆隻棵朵',
    '鞋': '棵朵棟座',
    '歌': '隻朵棵匹頭棟',
    '樹': '隻匹頭輛艘',
    '花': '隻匹頭輛艘棟',
    '蛋': '棵朵匹頭輛艘',
    '傘': '隻匹頭棵朵',
    '信': '隻匹頭棵朵輛',
}
# 注意：「的」不在這裡 —— 名詞後面接「的」代表它是修飾語、不是被數的主體
# （「一張貓的圖片」是算圖片，不是算貓），放進來會誤報。
_FOLLOW = set('。，、！？；：…「」『』（）()了是在上中裡內外很也都就會把被和跟與而且但所可嗎呢吧啊'
              '給拿放寫看吃喝買賣送丟掉下來去還又\n\t"\',.!?')
_MWCH = '個件塊張片條根支枝把本份杯碗盤瓶罐包盒串群套道則首部台架輛艘匹頭隻朵棵株粒顆滴束堆排層間所棟座家位名封只枚雙對盆桶班列頓壺疊捲'
_NUMCH = '[一二兩三四五六七八九十幾這那每半]'


def mw_check(texts):
    for noun, bad in BAD_MW.items():
        pat = re.compile(_NUMCH + '([%s])%s' % (_MWCH, re.escape(noun)))
        for label, s in texts:
            for m in pat.finditer(s):
                nxt = s[m.end()] if m.end() < len(s) else '\n'
                if nxt not in _FOLLOW:
                    continue                      # 後面還有字 → 多半是複合名詞
                if m.group(1) not in bad:
                    continue
                E('%s：量詞用錯「%s%s」—— %s 不能用「%s」。…%s…'
                  % (label, m.group(1), noun, noun, m.group(1),
                     s[max(0, m.start() - 20):m.end() + 10]))


_zh = []
for i, q in enumerate(bank):
    for f in ('z', 'y', 'zh'):
        if isinstance(q.get(f), str):
            _zh.append(('題號 %s' % q.get('r', i), q[f]))
for _u in sorted(units, key=_ukey):
    _d = json.load(open(os.path.join(ROOT, 'docs', 'cloze', _u + '.json'), encoding='utf-8'))
    for _p in _d['passages']:
        _lbl = '克漏字 %s「%s」' % (_p['id'], _p['title'])
        _st = [_p.get('zh', '')] + [str(_b.get('why', '')) for _b in _p['blanks']]
        for _s in _st:
            if isinstance(_s, str) and _s: _zh.append((_lbl, _s))
mw_check(_zh)

# 克漏字：詳解必須是「這一格」的詳解。只認「英文引句「中文」。A、B、C 都不…」這種寫法，
# 其他寫法（文法說明、中文敘述）不判斷，不然會誤報 35 筆。抓兩種真的發生過的錯：
#   1) A、B、C 裡點名了正解   → 詳解錯位（2026-12-22 修了 5 篇）
#   2) 引句裡只有誘答、沒有正解 → 正解標錯（D66-01 的 outdoors 被標成 online）
import re as _re
def _hasw(s, w): return _re.search(r'(?<![A-Za-z])' + _re.escape(w) + r'(?![A-Za-z])', s, _re.I)
for _u in sorted(units, key=_ukey):
    for _p in json.load(open(os.path.join(ROOT, 'docs', 'cloze', _u + '.json'), encoding='utf-8'))['passages']:
        for _j, _b in enumerate(_p['blanks'], 1):
            _m = _re.match(r"([A-Za-z][^「」一-鿿]*)「[^」]*」[。，,；;]?\s*([A-Za-z][A-Za-z' \-]*(?:、[A-Za-z][A-Za-z' \-]*)+)", str(_b.get('why', '')))
            if not _m: continue
            _ans = _b['o'][_b['c']]
            if _ans.lower() in [x.strip().lower() for x in _m.group(2).split('、')]:
                errs.append('克漏字 %s 第 %d 格：詳解把正解 %s 說成錯的（詳解錯位？）' % (_p['id'], _j, _ans))
            elif not _hasw(_m.group(1), _ans) and any(_hasw(_m.group(1), x) for x in _b['o'] if x != _ans):
                errs.append('克漏字 %s 第 %d 格：詳解引的句子裡是別的選項，不是正解 %s' % (_p['id'], _j, _ans))

# 兩個時間詞疊在一起（The number of students increased this year yesterday.）。自動補時間詞的時候沒看原句，
# 2026/12 前前後後抓到 3 句。every day this week 這種是對的，開頭是 every 的不算。
_TIME = r"(?:yesterday|tomorrow|(?:last|next|this) (?:night|week|month|year|summer|winter|weekend|semester))"
_DT = _re.compile(r'\b(?<!every )(' + _TIME + r')[ ,]+(' + _TIME + r')\b', _re.I)
for _i, _q in enumerate(bank):
    _m = _DT.search((_q.get('a') or '') + (_q.get('m') or '＿') + (_q.get('b') or ''))
    if _m: errs.append('題號 %s：時間詞疊在一起「%s」' % (_q.get('r', _i), _m.group(0)))

# BOSS 戰：規則在網頁和伺服器各有一份，不同就會「網頁說贏、伺服器說輸」。順便看每一隻的圖、台詞、掉落物有沒有缺
def _read(*p): return open(os.path.join(ROOT, *p), encoding='utf-8').read()
def _rules(t):
    _a, _b = t.find('// BOSS-RULES-START'), t.find('// BOSS-RULES-END')
    return t[_a:_b] if 0 <= _a < _b else None
_gs, _web, _art = _read('apps-script', 'Code.gs'), _read('docs', 'index.html'), _read('docs', 'avatar.js')
if not _rules(_gs) or _rules(_gs) != _rules(_web): errs.append('BOSS 規則：docs/index.html 和 apps-script/Code.gs 的 BOSS-RULES 不一樣')
_items = {c['key'] + ':' + i['id']: i for c in json.loads(_read('docs', 'avatar-items.json'))['cats'] for i in c['items']}
_boss = _re.findall(r"\{ id: '(\w+)', name: '([^']+)'.*?items: \[([^\]]*)\]", _gs[_gs.find('const BOSSES = ['):_gs.find('// BOSS-RULES-START')], _re.S)
if len(_boss) < 5: errs.append('BOSS：讀不到 BOSSES 設定')
_ra = _gs.find('const RAIDS = [')
_raid = _re.findall(r"\{ id: '(\w+)', name: '([^']+)'.*?items: \[([^\]]*)\]", _gs[_ra:_gs.find('];', _ra)], _re.S) if _ra >= 0 else []   # 三人團的 BOSS 也一起看
if len(_raid) < 3: errs.append('三人團：讀不到 RAIDS 設定')
for _id, _hp in _re.findall(r"\{ id: '(\w+)'[^}]*?trait: 'part', hp: (\d+)", _gs[_ra:_gs.find('];', _ra)]):
    if int(_hp) % 3: errs.append('三人團 %s：血量 %s 不能平分成三個零件' % (_id, _hp))
_bsx, _bos = _web[_web.find('const BSX = {'):_web.find('const HEAD3')], _art[_art.find('const BOS = (function'):_art.find('AV.boss =')]
for _id, _nm, _it in _boss + _raid:
    if not _re.search(r'^  %s: \{c:' % _id, _bsx, _re.M): errs.append('BOSS %s：網頁的 BSX 沒有台詞和配色' % _nm)
    if not _re.search(r'^      %s\(o\) \{' % _id, _bos, _re.M): errs.append('BOSS %s：avatar.js 沒有圖' % _nm)
    for _k in _re.findall(r"'([^']+)'", _it):
        if _items.get(_k, {}).get('b') != _id: errs.append('BOSS %s：掉落物 %s 不在 avatar-items.json，或 b 不是 %s' % (_nm, _k, _id))
# 造型、寵物、聖獸衣櫥：清單和圖對不對得上（要有 node；沒有就跳過，只提醒）
import shutil as _sh, subprocess as _sp
if _sh.which('node'):
    _r = _sp.run(['node', os.path.join(ROOT, 'tools', 'check_art.js')], capture_output=True, text=True)
    if _r.returncode: errs.append('tools/check_art.js 跑不起來：' + _r.stderr.strip()[:200])
    else:
        _j = json.loads(_r.stdout)
        errs.extend('造型：' + x for x in _j['bad'])
        if not _j['bad']: print(_j['note'])
else: warns.append('沒有 node，這次沒有檢查造型的圖（tools/check_art.js）')
# 圖和網頁要一起換：index.html 用 avatar.js?v=指紋 載入，改了圖卻沒換指紋，學生的瀏覽器會拿舊圖配新網頁
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from split_bank import stamp as _stamp
if 'src="avatar.js?v=%s"' % _stamp() not in _web: errs.append('avatar.js 或 avatar-items.json 改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
# 網頁送的 type，伺服器都要認得，而且只能有一個地方處理。12/29 把「探險」的 seen 改名改錯，新裝置的探險卡片整個消失，沒有任何錯誤訊息
_want = set(_re.findall(r"[{(]\s*type: '([a-z]+)'", _web)) - {'warn'}
_have = _re.findall(r"body\.type === '([a-z]+)'", _gs)
for _t in sorted(_want - set(_have)): errs.append("網頁會送 type: '%s'，Code.gs 沒有處理" % _t)
for _t in sorted({x for x in _have if _have.count(x) > 1}): errs.append("Code.gs 有兩個地方處理 type '%s'，後面那個永遠不會執行" % _t)
# 回憶盒的升級規則兩邊要一樣（網頁先算給學生看，伺服器之後會蓋過去；不一樣的話學生會看到剛升級的字又掉回來）
if _re.search(r'BXGAP = (\[[\d, ]+\])', _web).group(1) != _re.search(r'BOX_GAP = (\[[\d, ]+\])', _gs).group(1): errs.append('回憶盒：index.html 的 BXGAP 和 Code.gs 的 BOX_GAP 不一樣')
# 單字接龍的字表：網頁和 Apps Script 都讀這一份
from chain_words import words as _chain
_ch = json.load(open(os.path.join(ROOT, 'docs', 'chain.json'), encoding='utf-8')) if os.path.exists(os.path.join(ROOT, 'docs', 'chain.json')) else {}
if _ch != _chain(): errs.append('單字接龍的字表 docs/chain.json 是舊的：先跑 python3 tools/split_bank.py')
if "const CSV = '%s'" % _stamp(['case.js']) not in _web: errs.append('case.js 改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
if "const WDV = '%s'" % _stamp(['world.js']) not in _web: errs.append('world.js 改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
if "const ISV = '%s'" % _stamp(['isle.js']) not in _web: errs.append('isle.js 改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
if "const V3V = '%s'" % _stamp(['stage3d.js']) not in _web: errs.append('stage3d.js 改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
for _v, _f in (('STV', 'story.js'), ('GMV', 'grammar.js'), ('LKV', 'dict.json')):
    if "const %s = '%s'" % (_v, _stamp([_f])) not in _web: errs.append('%s 改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py' % _f)
def _chunks_ok():   # 切開的題目（docs/items/）拼回來要跟 bank.json 一字不差，不然學生看到的題目和計分的答案會對不起來
    from split_bank import unchunk
    b = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))['bank']; meta = json.load(open(os.path.join(ROOT, 'docs', 'meta.json'), encoding='utf-8')); cd = os.path.join(ROOT, 'docs', 'items')
    fs = [json.load(open(os.path.join(cd, x), encoding='utf-8')) for x in os.listdir(cd)]
    m2 = json.load(open(os.path.join(ROOT, 'docs', 'meta2.json'), encoding='utf-8'))
    for o, want in zip(m2['dz'], meta['days']):
        L, p = [], 0
        for a in range(0, len(o), 2): L += range(p + o[a], p + o[a] + o[a + 1]); p += o[a] + o[a + 1]
        if L != sorted(want): return False
    return m2['v'] == meta['v'] and meta.get('n') == len(b) and all(c['v'] == meta['v'] for c in fs) and unchunk(fs, len(b)) == b
if not _chunks_ok(): errs.append('docs/items/ 拼起來跟 bank.json 不一樣：先跑 python3 tools/split_bank.py；還是不行就是 chunks 的規則壞了')
if "const MKV = '%s'" % _stamp(['mock.js']) not in _web: errs.append('會考模擬卷改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
if "const TRV = '%s'" % _stamp(['tour.js']) not in _web: errs.append('寒假環島改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
if "const MYV = '%s'" % _stamp(['mystery.js', 'mystery-cases.js', 'mystery-room.js']) not in _web: errs.append('劇本殺改過了，index.html 還是舊的版本：先跑 python3 tools/split_bank.py')
from split_bank import page_ver as _pv
_pg = _pv(_web, json.load(open(os.path.join(ROOT, 'docs', 'meta.json'), encoding='utf-8'))['v'])
if "const PGV = '%s'" % _pg not in _web or open(os.path.join(ROOT, 'docs', 'ver.txt')).read().strip() != _pg: errs.append('index.html 改過了，網頁版本（PGV、ver.txt）還是舊的：先跑 python3 tools/split_bank.py')
# 選項會洗牌，詳解不可以講「選項 (A)」「答案 B」（12/30 課本有 6 題這樣寫）
_let = _re.compile(r'(?:答案|故選|選項)\s*[（(]?[A-D](?![A-Za-z])|[（(][A-D][)）]')
for _n, _L in (('題庫', bank), ('寂天', json.load(open(os.path.join(ROOT, 'docs', 'jitian.json'), encoding='utf-8'))['items']), ('課本', json.load(open(os.path.join(ROOT, 'docs', 'textbook.json'), encoding='utf-8'))['items'])):
    for _q in _L:
        if _let.search(_q.get('y') or ''): errs.append('%s 題號 %s 的詳解提到選項的字母，學生看到的順序不一樣：%s' % (_n, _q.get('r'), _q['y'][:40]))
print('BOSS %d 隻＋三人團 %d 隻，規則兩邊一致' % (len(_boss), len(_raid)) if _rules(_gs) == _rules(_web) else 'BOSS 規則不一致')

print(f'句子題 {len(bank)} 題；克漏字 {sum(units.values())} 篇（{len(units)} 回）')
print('題號號段：' + '／'.join('%s %d 筆' % (k, len(v)) for k, v in spaces.items()))
if short: print('未滿 30 篇的回：', '、'.join(short))
missing = [l for l in labels if l not in units]
if missing: print(f'還沒有克漏字的回：{len(missing)} 回（{missing[0]} … {missing[-1]}）')
for w in warns[:30]: print('提醒：', w)
if len(warns) > 30: print(f'提醒：另有 {len(warns) - 30} 則')
for e in errs[:100]: print('錯誤：', e)
print('結果：', '有錯誤 %d 項' % len(errs) if errs else '全部通過')
sys.exit(1 if errs else 0)
