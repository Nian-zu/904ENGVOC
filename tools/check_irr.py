#!/usr/bin/env python3
"""檢查 build_extra.py 的 IRR 表有沒有漏掉常見不規則動詞的三態。

用法：python3 tools/check_irr.py

為什麼需要這支：IRR 表漏掉一個字，forms() 就會按規則生出不存在的形式
（sended、winned、digged、diing），於是
  - 陷阱題的選項被判定「不是這個字的形式」而退件；
  - 片語題的例句被判定「找不到片語」而退件。
而且這種漏洞不會自己浮現，是出題出到那個字才會撞到。這一輪就被卡了三次
（send／dig／freeze），其中 freeze 不在每日 5 字清單裡，用「清單缺哪些字」
的方式掃完全抓不到，所以這份表是獨立維護的。

故意不收的字見 build_extra.py 裡 IRR 的註解（bear／bind／grind／wind）。
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_extra import forms, IRR                                       # noqa: E402

# 原形: [過去式, 過去分詞]，同形者留空
T = {
 'arise': ['arose', 'arisen'], 'awake': ['awoke', 'awoken'], 'beat': ['beaten'],
 'become': ['became'], 'begin': ['began', 'begun'], 'bend': ['bent'], 'bet': [],
 'bite': ['bit', 'bitten'], 'bleed': ['bled'], 'blow': ['blew', 'blown'],
 'break': ['broke', 'broken'], 'breed': ['bred'], 'bring': ['brought'], 'broadcast': [],
 'build': ['built'], 'burst': [], 'buy': ['bought'], 'cast': [], 'catch': ['caught'],
 'choose': ['chose', 'chosen'], 'cling': ['clung'], 'come': ['came'], 'cost': [],
 'creep': ['crept'], 'cut': [], 'deal': ['dealt'], 'dig': ['dug'], 'do': ['did', 'done'],
 'draw': ['drew', 'drawn'], 'drink': ['drank', 'drunk'], 'drive': ['drove', 'driven'],
 'eat': ['ate', 'eaten'], 'fall': ['fell', 'fallen'], 'feed': ['fed'], 'feel': ['felt'],
 'fight': ['fought'], 'find': ['found'], 'flee': ['fled'], 'fly': ['flew', 'flown'],
 'forbid': ['forbade', 'forbidden'], 'forget': ['forgot', 'forgotten'],
 'forgive': ['forgave', 'forgiven'], 'freeze': ['froze', 'frozen'], 'get': ['got', 'gotten'],
 'give': ['gave', 'given'], 'go': ['went', 'gone'], 'grow': ['grew', 'grown'],
 'hang': ['hung'], 'have': ['had'], 'hear': ['heard'], 'hide': ['hid', 'hidden'], 'hit': [],
 'hold': ['held'], 'hurt': [], 'keep': ['kept'], 'kneel': ['knelt'], 'know': ['knew', 'known'],
 'lay': ['laid'], 'lead': ['led'], 'leave': ['left'], 'lend': ['lent'], 'let': [],
 'light': ['lit'], 'lose': ['lost'], 'make': ['made'], 'mean': ['meant'], 'meet': ['met'],
 'mistake': ['mistook', 'mistaken'], 'overcome': ['overcame'], 'pay': ['paid'], 'put': [],
 'quit': [], 'read': [], 'ride': ['rode', 'ridden'], 'ring': ['rang', 'rung'],
 'rise': ['rose', 'risen'], 'run': ['ran'], 'say': ['said'], 'see': ['saw', 'seen'],
 'seek': ['sought'], 'sell': ['sold'], 'send': ['sent'], 'set': [], 'sew': ['sewn'],
 'shake': ['shook', 'shaken'], 'shine': ['shone'], 'shoot': ['shot'], 'show': ['shown'],
 'shrink': ['shrank', 'shrunk'], 'shut': [], 'sing': ['sang', 'sung'],
 'sink': ['sank', 'sunk'], 'sit': ['sat'], 'sleep': ['slept'], 'slide': ['slid'],
 'speak': ['spoke', 'spoken'], 'speed': ['sped'], 'spend': ['spent'], 'spin': ['spun'],
 'spit': ['spat'], 'split': [], 'spread': [], 'spring': ['sprang', 'sprung'],
 'stand': ['stood'], 'steal': ['stole', 'stolen'], 'stick': ['stuck'], 'sting': ['stung'],
 'strike': ['struck'], 'swear': ['swore', 'sworn'], 'sweep': ['swept'],
 'swim': ['swam', 'swum'], 'swing': ['swung'], 'take': ['took', 'taken'],
 'teach': ['taught'], 'tear': ['tore', 'torn'], 'tell': ['told'], 'think': ['thought'],
 'throw': ['threw', 'thrown'], 'understand': ['understood'], 'upset': [],
 'wake': ['woke', 'woken'], 'wear': ['wore', 'worn'], 'weave': ['wove', 'woven'],
 'weep': ['wept'], 'win': ['won'], 'withdraw': ['withdrew', 'withdrawn'],
 'write': ['wrote', 'written'],
}
# 故意不收，原因見 build_extra.py 的 IRR 註解
SKIP = {'bear', 'bind', 'grind', 'wind'}

missing = {}
for w, fs in T.items():
    if w in SKIP:
        continue
    lack = [f for f in fs if f not in forms(w)]
    if lack:
        missing[w] = lack
print(f'檢查 {len(T) - len(SKIP)} 個不規則動詞（另有 {len(SKIP)} 個故意不收）')
if not missing:
    print('結果： 全部都在 IRR 表裡 ✅')
    sys.exit(0)
print(f'結果： 有 {len(missing)} 個缺形式，出到這些字會退件：')
for w, lack in sorted(missing.items()):
    print(f'  {w:12s} 缺 {lack}  （IRR 裡{"有" if w in IRR else "沒有"}這個字）')
sys.exit(1)
