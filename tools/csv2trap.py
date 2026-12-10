#!/usr/bin/env python3
"""把外部交回來的「文法陷阱題」CSV 併進 tools/extra/u5_traps.json。

用法：
  python3 tools/csv2trap.py traps.csv --dry-run   # 只檢查
  python3 tools/csv2trap.py traps.csv             # 檢查通過才寫檔
之後再跑：python3 tools/build_extra.py && python3 tools/check_bank.py

CSV 欄位（第一列必須是表頭，順序固定）：
  word,stem,opt1,opt2,opt3,opt4,answer,zh,why,trap
選項在題庫裡會重新洗牌，所以 CSV 裡的先後順序不影響出題。
"""
import csv, json, os, re, sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_extra import forms                                            # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'extra')
COLS = ['word', 'stem', 'opt1', 'opt2', 'opt3', 'opt4', 'answer', 'zh', 'why', 'trap']
AUX = {'be', 'am', 'is', 'are', 'was', 'were', 'been', 'being', 'have', 'has', 'had',
       'to', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'may', 'might',
       'must', 'should', 'not', "n't", 'get', 'gets', 'got'}


def norm(s):
    return ' '.join(re.sub(r'[^a-z ]', ' ', s.lower()).split())


def shape(ans, word, left=''):
    """把「空格前的字＋答案」歸類成一種文法形式，用來看整份檔案的文法有沒有變化。

    助動詞常常在題幹裡（has ＿＿、is ＿＿、has to ＿＿），所以要連左邊的字一起看。
    """
    a = ans.lower().split()
    w = word.lower()
    head = a[-1]
    pre = set(a[:-1])
    lt = re.findall(r"[a-z']+", left.lower())[-3:]
    pp = head != w and (head.endswith(('ed', 'en')) or head in ('written', 'done', 'gone', 'seen',
                                                               'taken', 'given', 'known', 'flown'))
    ing = head.endswith('ing')
    MOD = {'will', 'would', 'can', 'could', 'may', 'might', 'must', 'should', 'do', 'does', 'did'}

    def by_aux(aux, nxt=''):
        if aux in ('am', 'is', 'are'):
            return 'be現在＋p.p.' if pp and not ing else 'be現在＋V-ing'
        if aux in ('was', 'were'):
            return 'be過去＋p.p.' if pp and not ing else 'be過去＋V-ing'
        if aux in ('have', 'has', 'had'):
            return 'have＋to＋原形' if nxt == 'to' or 'to' in pre else 'have＋p.p.'
        if aux == 'to':
            return 'to＋原形'
        if aux in MOD:
            return '助動詞＋原形'
        return ''
    for i, tk in enumerate(a[:-1]):                      # 助動詞寫在答案裡
        s = by_aux(tk, a[i + 1] if i + 1 < len(a) - 1 else '')
        if s: return s
    for i in range(len(lt) - 1, -1, -1):                 # 助動詞寫在題幹裡
        s = by_aux(lt[i], lt[i + 1] if i + 1 < len(lt) else '')
        if s: return s
    if ing: return 'V-ing'
    if head == w: return '原形'
    if head in (w + 's', w + 'es') or (w.endswith('y') and head == w[:-1] + 'ies'):
        return '第三人稱單數'
    return '過去式／過去分詞'


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    dry = '--dry-run' in sys.argv
    if not args:
        print(__doc__); sys.exit(2)
    rows = list(csv.DictReader(open(args[0], encoding='utf-8-sig')))
    if not rows:
        print('錯誤：CSV 沒有資料列'); sys.exit(1)
    miss = [c for c in COLS if c not in rows[0]]
    if miss:
        print('錯誤：缺欄位', miss); sys.exit(1)

    u5 = json.load(open(os.path.join(SRC, 'u5_traps.json'), encoding='utf-8'))
    u6 = json.load(open(os.path.join(SRC, 'u6_double.json'), encoding='utf-8'))
    have = {norm(x['stem'].replace('＿＿', ' ')) for x in u5 + u6}
    B = json.load(open(os.path.join(ROOT, 'docs', 'bank.json'), encoding='utf-8'))
    VOCAB = {w.lower() for ws in B['words'] for w in ws}
    for x in B['bank']:
        have.add(norm(x.get('a', '') + ' ' + x.get('b', '')))

    errs, warns, out = [], [], []
    bywd = defaultdict(list)
    seen = set()
    shapes = Counter()
    for i, r in enumerate(rows, 2):
        w = r['word'].strip().lower()
        stem = r['stem'].strip()
        opts = [r[f'opt{k}'].strip() for k in range(1, 5)]
        ans = r['answer'].strip()
        tag = f'第 {i} 列（{w}）'
        if not (w and stem and all(opts) and ans and r['zh'].strip() and r['why'].strip() and r['trap'].strip()):
            errs.append(f'{tag} 有欄位是空的'); continue
        if any('\n' in v or '\r' in v for v in [stem, ans, r['zh'], r['why'], r['trap']] + opts):
            errs.append(f'{tag} 欄位裡有換行')
        if stem.count('＿＿') != 1:
            errs.append(f'{tag} 題幹要有剛好一個全形 ＿＿（目前 {stem.count("＿＿")} 個）'); continue
        if w not in VOCAB:
            warns.append(f'{tag}「{w}」不在每日 5 字清單裡，題目會被分到題數最少的那一天')
        if len({o.lower() for o in opts}) != 4:
            errs.append(f'{tag} 四個選項有重複')
        if ans not in opts:
            errs.append(f'{tag} answer「{ans}」和四個選項都不一樣（大小寫、空白要完全相同）'); continue
        f = forms(w)
        for o in opts:
            toks = [t for t in re.findall(r"[a-z']+", o.lower())]
            if not any(t in f for t in toks):
                errs.append(f'{tag} 選項「{o}」不是 {w} 的任何形式，誘答必須是同一個字的其他形式')
            bad = [t for t in toks if t not in f and t not in AUX]
            if bad:
                errs.append(f'{tag} 選項「{o}」裡有多餘的字 {bad}，只能用 be／have／to／助動詞搭配')
        n = len(re.findall(r"[A-Za-z']+", stem))
        # 題幹＋正確答案組起來不能有連續重複的字（複習頁和朗讀是用這個組句子的）。
        _s = stem.replace('＿＿', ans)
        _m = re.search(r"\b([A-Za-z']+)\s+\1\b", _s, re.I)
        if _m:
            errs.append(f'{tag} 題幹加答案組起來有重複的字「{_m.group(1)}」：{_s}'
                        '（題幹裡已經有這個字了，答案不要再帶一次）')
        if n < 6: errs.append(f'{tag} 題幹只有 {n} 個字，太短')
        elif n > 22: warns.append(f'{tag} 題幹 {n} 個字，偏長')
        if not re.search(r'[一-鿿]', r['zh']): errs.append(f'{tag} zh 不是中文')
        if not re.search(r'[一-鿿]', r['why']): errs.append(f'{tag} why 不是中文')
        if not re.search(r'[一-鿿]', r['trap']): errs.append(f'{tag} trap 不是中文')
        key = norm(stem.replace('＿＿', ' '))
        if key in seen: errs.append(f'{tag} 題幹在這個檔案裡重複')
        if key in have: errs.append(f'{tag} 題幹和現有題庫重複：{stem}')
        ks = set(key.split()) - AUX
        # 近似重複：換一兩個字不算新題。
        # 原本用 min(len) 當分母，但題庫裡有大量超短題幹（Stop ＿＿! / Does he ＿＿?），
        # 只要共用一個 he 就算 80% 相似，結果每批跳 20 幾則誤報，真的重複反而被埋掉。
        # 改成 Jaccard（交集／聯集），而且兩邊都要有 4 個以上實詞才比。
        if len(ks) >= 4:
            for old_key in have:
                os_ = set(old_key.split()) - AUX
                if len(os_) < 4:
                    continue
                if len(ks & os_) >= 0.6 * len(ks | os_):
                    warns.append(f'{tag} 題幹和現有題庫很像，建議換一個情境：{stem}')
                    break
        seen.add(key)
        sh = shape(ans, w, stem.split('＿＿')[0])
        shapes[sh] += 1
        bywd[w].append(sh)
        out.append({'v': w, 'stem': stem, 'o': opts, 'c': opts.index(ans),
                    'zh': r['zh'].strip(), 'why': r['why'].strip(), 'trap': r['trap'].strip()})

    for w, shs in bywd.items():
        if len(shs) < 3:
            errs.append(f'「{w}」只有 {len(shs)} 題，對照組至少要 3 題（同一個字、答案形式不同）')
        if len(set(shs)) < max(2, len(shs) - 1):
            errs.append(f'「{w}」這組 {len(shs)} 題裡只有 {len(set(shs))} 種答案形式（{sorted(set(shs))}）；'
                        f'對照組的重點就是形式要不一樣')
    if shapes:
        need = 5 if len(out) >= 20 else 3
        if len(shapes) < need:
            errs.append(f'整份檔案只用到 {len(shapes)} 種文法形式（{sorted(shapes)}），至少要 {need} 種')
        elif len(out) >= 20 and len(shapes) < 7:
            warns.append(f'整份檔案只用到 {len(shapes)} 種文法形式（{sorted(shapes)}），建議 7 種以上')
        top, cnt = shapes.most_common(1)[0]
        if cnt > len(out) * 0.4:
            warns.append(f'「{top}」佔了 {cnt}/{len(out)} 題，偏集中')

    for x in warns: print('提醒：', x)
    for e in errs: print('錯誤：', e)
    if errs:
        print(f'結果： 有 {len(errs)} 項錯誤，沒有寫出任何檔案'); sys.exit(1)
    print('文法形式分布：', dict(shapes.most_common()))
    if dry:
        print(f'結果： 全部通過（{len(bywd)} 個字、{len(out)} 題），--dry-run 未寫檔'); return
    u5 += out
    json.dump(u5, open(os.path.join(SRC, 'u5_traps.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=0)
    print(f'結果： 全部通過，已併入 {len(bywd)} 個字、{len(out)} 題'
          f'（u5_traps.json 現有 {len(u5)} 筆）。接著跑 tools/build_extra.py')


if __name__ == '__main__':
    main()
