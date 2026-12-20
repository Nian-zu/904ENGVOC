#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""驗外部交回來的寂天 txt，把所有問題一次列出來。

build_jitian.py 用的是 assert，碰到第一個錯就整個停掉，一次只能修一題；
委外收稿要的是「一次看完全部」，所以這支把同樣的規則改成逐行收集。

用法：
  python3 tools/jitian/check_new.py jt08_sent.txt …            # 例句（6 欄）
  python3 tools/jitian/check_new.py jt08_gram.txt … --gram      # 單字文法（7 欄）
"""
import json, os, re, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from inflect import forms

GRAM_OK = {'過去式', '現在完成式', '現在分詞', '過去分詞', '被動語態', '比較級', '最高級',
           '複數', '不定詞', '動名詞', '第三人稱單數', '所有格', '副詞', '原形',
           '現在進行式', '過去進行式'}


def load():
    W = json.load(open(os.path.join(ROOT, 'tools', 'jitian', 'rs3.json'), encoding='utf-8'))['words']
    byw = {}
    for x in W: byw.setdefault(x['w'].lower(), x)
    p2 = os.path.join(ROOT, 'tools', 'jitian', 'rs2.json')
    if os.path.exists(p2):
        for x in json.load(open(p2, encoding='utf-8'))['words']: byw.setdefault(x['w'].lower(), x)
    have = collections.Counter()
    for line in open(os.path.join(ROOT, 'tools', 'jitian', 'sentences.txt'), encoding='utf-8'):
        if line.strip() and not line.startswith('#'):
            p = line.rstrip('\n').split('|')
            if len(p) >= 3: have[(p[0], p[1])] += 1
    return W, byw, have


def main(paths, gram):
    W, byw, have = load()
    ncol = 7 if gram else 6
    key = {(str(x['u']), x['w']) for x in W}
    total = ok = 0
    for path in paths:
        errs, seen, n = [], set(), 0
        for ln, line in enumerate(open(path, encoding='utf-8'), 1):
            line = line.rstrip('\n')
            if not line.strip() or line.lstrip().startswith('#'): continue
            n += 1
            p = line.split('|')
            T = '第 %d 行' % ln
            if len(p) != ncol:
                errs.append('%s 欄位數 %d，應該是 %d' % (T, len(p), ncol)); continue
            u, w, sent, ans, ds, zh = p[0].strip(), p[1].strip(), p[2], p[3].strip(), p[4], p[5]
            gp = p[6].strip() if gram else ''
            if (u, w) not in key: errs.append('%s 找不到這個字：U%s %s' % (T, u, w)); continue
            if sent.count('___') != 1:
                errs.append('%s ___ 有 %d 個，只能有一個' % (T, sent.count('___')))
            if not re.search(r'[\u4e00-\u9fff]', zh): errs.append('%s 中文翻譯沒有中文' % T)
            if re.search(r'[A-Za-z]{3,}', zh): errs.append('%s 中文翻譯裡有英文：%s' % (T, zh[:30]))
            ops = [ans]
            for d in ds.split(','):
                f, _, base = d.strip().partition('=')
                base = base or f
                if gram:
                    # 文法題：四個選項必須是同一個字的變化形
                    if base.lower() != w.lower():
                        errs.append('%s 誘答「%s」的原形是 %s，文法題必須是「%s」自己的變化形'
                                    % (T, f, base, w))
                elif base.lower() not in byw:
                    errs.append('%s 誘答「%s」不在 RS2＋RS3 的字表裡' % (T, base))
                if f.lower() == ans.lower(): errs.append('%s 誘答「%s」和答案一樣' % (T, f))
                ops.append(f)
            if len(ops) != 4: errs.append('%s 選項 %d 個，應該是 4 個' % (T, len(ops)))
            if len({o.lower() for o in ops}) != len(ops): errs.append('%s 選項有重複' % T)
            if gram and gp not in GRAM_OK:
                errs.append('%s 文法點「%s」不在允許的名稱裡' % (T, gp))
            k = (u, w, re.sub(r'\s+', ' ', sent.strip()).lower())
            if k in seen: errs.append('%s 和同檔前面的句子重複' % T)
            seen.add(k)
        total += n; ok += n - len({e.split(' ')[1] for e in errs})
        print('%s：%d 題，%d 個問題' % (os.path.basename(path), n, len(errs)))
        for e in errs[:25]: print('    %s' % e)
        if len(errs) > 25: print('    …另有 %d 項' % (len(errs) - 25))
    print('\n合計 %d 題' % total)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    main(a, '--gram' in sys.argv)
