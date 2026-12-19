#!/usr/bin/env python3
"""把單字句子題 CSV 併進 tools/extra/u9_sentences.json。

為什麼需要這個：抽題現在會依單字去重（同一個字一份考卷只出一次），所以
「同一天重考時看到的題目不一樣」靠的是**每個字有幾個不同句子**，不是總題數。
量過 1,140 個每日單字：中位數只有 6 句，551 個字只有 4–5 句，學生考個幾次
就會撞到同一個句子。這個工具就是用來加句子的。

用法：
  python3 tools/csv2word.py words.csv --dry-run   # 只檢查
  python3 tools/csv2word.py words.csv             # 檢查通過才寫檔
之後再跑：python3 tools/build_extra.py && python3 tools/check_bank.py && python3 tools/split_bank.py

CSV 欄位（第一列必須是表頭，順序固定）：
  word,stem,opt1,opt2,opt3,opt4,answer,zh
`word` 決定這題掛在哪一天（用每日 5 字清單查）。`answer` 必須就是 word 本身
或它的變化形。選項在題庫裡會重新洗牌，CSV 裡的順序不影響出題。

硬性規則（違反就不寫檔）：
- 四個選項都必須在題庫的單字中文對照表（gl）裡查得到，否則學生看不到選項的意思。
  查不到的字請先加進 tools/extra/tb_gloss.json。
- 誘答不可以和答案同義或可互換 —— 這題只能有一個答案。
- 題幹 5–18 個字，剛好一個全形 ＿＿，不可以和現有題庫重複或太像。
- zh 是整句中文翻譯，不可以有英文字母（學生看得到）。
"""
import csv, json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inflect import forms


def is_form_of(ans, w):
    """ans 是不是 w 的變化形。

    以前這裡是自己寫的前綴比對（取前幾個字母相同就算），結果把一整批正確的
    不規則變化全擋掉：blew／broke／caught／mice／teeth，連規則的 y→ied
    （cried、tried、fried）都過不了。變化形的判斷只有 tools/inflect.py 這一份
    權威實作，不要在這裡重寫第二份。
    forms() 會多產一些不存在的拼法（blowd、mouseing），對這個檢查無所謂 ——
    寧可放過一個怪答案，也不要擋掉一整批正確的題目。
    """
    a, b = ans.lower().strip(), w.lower().strip()
    if a == b or a in forms(b): return True
    # 片語動詞只變化第一個字：hang out → hung out、give up → gave up
    aw, bw = a.split(), b.split()
    if len(aw) == len(bw) > 1 and aw[1:] == bw[1:] and aw[0] in forms(bw[0]):
        return True
    return False
SRC = os.path.join(ROOT, 'tools', 'extra')
COLS = ['word', 'stem', 'opt1', 'opt2', 'opt3', 'opt4', 'answer', 'zh']
STOP = {'a', 'an', 'the', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
        'to', 'of', 'in', 'on', 'at', 'for', 'with', 'it', 'he', 'she', 'they', 'we',
        'you', 'i', 'his', 'her', 'their', 'my', 'your', 'this', 'that', 'these', 'those'}


def norm(s):
    return ' '.join(re.sub(r'[^a-z ]', ' ', s.lower()).split())


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    path, dry = sys.argv[1], '--dry-run' in sys.argv
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    if not rows:
        print('錯誤：檔案是空的'); sys.exit(1)
    miss = [c for c in COLS if c not in rows[0]]
    if miss:
        print('錯誤：缺欄位', miss); sys.exit(1)

    u9f = os.path.join(SRC, 'u9_sentences.json')
    u9 = json.load(open(u9f, encoding='utf-8')) if os.path.exists(u9f) else []
    B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    VOCAB = {w.lower() for ws in B['words'] for w in ws}
    CANON = {w.lower(): w for ws in B['words'] for w in ws}   # 小寫 → 單字表原本的寫法
    GL = dict(B.get('gl', {}))
    for extra in ('tb_gloss.json', 'u7_gloss.json', 'u9_gloss.json'):
        p = os.path.join(SRC, extra)
        if os.path.exists(p):
            GL.update(json.load(open(p, encoding='utf-8')))
    have = {norm(x['stem'].replace('＿＿', ' ')) for x in u9}
    for x in B['bank']:
        have.add(norm(str(x.get('a') or '') + ' ' + str(x.get('b') or '')))

    errs, warns, out, seen = [], [], [], set()
    wc = Counter()
    for i, r in enumerate(rows, 2):
        # 大小寫要照每日單字表，不能一律轉小寫 —— MRT 變成 mrt、Christmas 變成
        # christmas 之後，在題庫裡就成了「另一個字」：抽題的「同一個字一份考卷只出
        # 一次」會把兩者當兩個字，學生可能在同一份考卷看到同一個字的兩題。
        # 9 個專有名詞共 90 題就是這樣被拆開的。
        w = CANON.get(r['word'].strip().lower(), r['word'].strip())
        stem = r['stem'].strip()
        opts = [r[f'opt{k}'].strip() for k in range(1, 5)]
        ans = r['answer'].strip()
        zh = r['zh'].strip()
        tag = f'第 {i} 列（{w}）'
        if not (w and stem and all(opts) and ans and zh):
            errs.append(f'{tag} 有欄位是空的'); continue
        if any('\n' in v or '\r' in v for v in [stem, ans, zh] + opts):
            errs.append(f'{tag} 欄位裡有換行')
        if stem.count('＿＿') != 1:
            errs.append(f'{tag} 題幹要有剛好一個全形 ＿＿（目前 {stem.count("＿＿")} 個）'); continue
        if w not in VOCAB:
            warns.append(f'{tag}「{w}」不在每日 5 字清單裡，題目會被分到題數最少的那一天')
        if len({o.lower() for o in opts}) != 4:
            errs.append(f'{tag} 四個選項有重複')
        if ans not in opts:
            errs.append(f'{tag} answer「{ans}」和四個選項都不一樣（大小寫、空白要完全相同）'); continue
        nogl = [o for o in opts if not GL.get(o)]
        if nogl:
            errs.append(f'{tag} 選項 {nogl} 在單字中文對照表裡查不到，'
                        f'學生會看到沒有中文的選項。請先加進 tools/extra/tb_gloss.json')
        # 答案必須是 word 本身或它的變化形，不然這題掛錯單字
        if not is_form_of(ans, w):
            errs.append(f'{tag} answer「{ans}」看起來不是「{w}」的形式，這題會掛在錯的單字下')
        if re.search(r'[A-Za-z]', zh):
            errs.append(f'{tag} zh 裡有英文字母（zh 是整句中文翻譯，學生看得到）')
        if not re.search(r'[一-鿿]', zh):
            errs.append(f'{tag} zh 不是中文')
        n = len(re.findall(r"[A-Za-z']+", stem))
        # 反過來也要擋：英文題幹／選項裡混進中文，學生會看到「nobody在 the family」
        for lab, txt in [('題幹', stem)] + [(f'選項{i+1}', o) for i, o in enumerate(opts)]:
            if re.search(r'[\u3000-\u303f\u4e00-\u9fff\uff01-\uff5e]', txt.replace('＿＿', '')):
                errs.append(f'{tag} {lab}裡有中文字：{txt}')
        if n < 5: errs.append(f'{tag} 題幹只有 {n} 個字，太短')
        elif n > 18: warns.append(f'{tag} 題幹 {n} 個字，偏長')
        # 題幹填進答案後不能有連續重複的字（和 check_bank 同一條規則）
        s = stem.replace('＿＿', ans)
        m = re.search(r"\b([A-Za-z']+)\s+\1\b", s, re.I)
        if m:
            errs.append(f'{tag} 題幹加答案組起來有重複的字「{m.group(1)}」：{s}')
        key = norm(stem.replace('＿＿', ' '))
        if key in seen: errs.append(f'{tag} 題幹在這個檔案裡重複')
        if key in have: errs.append(f'{tag} 題幹和現有題庫重複：{stem}')
        seen.add(key)
        ks = set(key.split()) - STOP
        if len(ks) >= 4:
            for old in have:
                os_ = set(old.split()) - STOP
                if len(os_) >= 4 and len(ks & os_) >= 0.6 * len(ks | os_):
                    warns.append(f'{tag} 題幹和現有題庫很像，建議換一個情境：{stem}')
                    break
        wc[w] += 1
        out.append({'w': w, 'stem': stem, 'o': opts, 'c': opts.index(ans), 'zh': zh})

    for x in warns[:40]: print('提醒：', x)
    if len(warns) > 40: print(f'提醒：另有 {len(warns) - 40} 則')
    if errs:
        for e in errs[:40]: print('錯誤：', e)
        print(f'結果： 有 {len(errs)} 個錯誤，沒有寫檔'); sys.exit(1)
    print(f'涵蓋 {len(wc)} 個單字，每個字 {min(wc.values())}–{max(wc.values())} 題')
    print(f'結果： 全部通過（{len(out)} 題）', end='')
    if dry:
        print('，--dry-run 未寫檔'); return
    u9.extend(out)
    json.dump(u9, open(u9f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'，已併入（u9_sentences.json 現有 {len(u9)} 筆）。接著跑 tools/build_extra.py')


if __name__ == '__main__':
    main()
