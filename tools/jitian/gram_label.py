#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""單字文法題的選項標籤：標「這是哪一個形式」，不是標字義。

為什麼不能用 inflect.form_label：那一支是為動詞寫的，名詞丟進去會標錯 ——
profiles 會變成「第三人稱單數現在式」。文法題四個選項都是同一個字，
標籤要是形式名稱，而形式名稱取決於詞性，所以一定要看 rs3.json 的 p 欄。
"""
import os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from inflect import form_label as _verb_label


def _kinds(p):
    """詞性字串 → 詞性清單。兼用詞((n./v.))兩個都要試 ——

    只取第一個的話，war 標成名詞就認不得 warred／warring，
    一次 692 個選項裡有 38 個（5%）標不出來，全是這個原因。
    """
    out = [t for t in re.findall(r'[a-z]+', (p or '').lower())
           if t in ('n', 'v', 'a', 'adv', 'phr', 'prep', 'conj', 'pron')]
    return out or ['']


def gram_label(w, p, form):
    """標不出來就回空字串 —— 寧可沒有標籤，也不要標錯誤導學生。"""
    for k in _kinds(p):
        lab = _one(w, k, form)
        if lab: return lab
    # 詞性表寫名詞、句子裡當動詞用的字（age → aged／aging）要補救
    lab = _one(w, 'v', form)
    if lab: return lab
    # 片語動詞只變第一個字：break out → broke out、go together → goes together
    pw, fw = w.strip().lower().split(), form.strip().lower().split()
    if len(pw) > 1 and len(fw) == len(pw) and fw[1:] == pw[1:]:
        return _one(pw[0], 'v', fw[0])
    return ''


def _one(w, k, form):
    lo, wl = form.strip().lower(), w.strip().lower()
    if lo == wl: return {'n': '單數原形', 'a': '原級', 'v': '原形'}.get(k, '原形')
    m = re.fullmatch(r'(?:a|an)\s+(.+)', lo)
    if m and m.group(1) == wl: return '單數（加冠詞）'
    if lo in (wl + "'s", wl + "s'") or re.fullmatch(re.escape(wl) + r'e?s\'', lo):
        return '所有格'
    if lo == 'more ' + wl: return '比較級'
    if lo == 'most ' + wl: return '最高級'
    if k == 'v': return _verb_label(w, form) or ''
    if lo in _plural(wl): return '複數' if k == 'n' else '複數（當名詞用）'
    if k in ('a', 'adv'):
        # y → i（happy→happier）、字尾 e 要去掉（simple→simpler，不是 simpleer）
        y = wl[:-1] + 'i' if re.search(r'[^aeiou]y$', wl) else wl
        e = wl[:-1] if wl.endswith('e') else wl
        if lo in (y + 'er', e + 'er', wl + wl[-1] + 'er'): return '比較級'
        if lo in (y + 'est', e + 'est', wl + wl[-1] + 'est'): return '最高級'
        # -ic 結尾加 -ally（basic→basically）、-le 結尾去 le 加 ly（simple→simply）
        if lo in (y + 'ly', wl + 'ly', wl[:-2] + 'ly' if wl.endswith('le') else '',
                  wl + 'ally' if wl.endswith('ic') else ''):
            return '副詞'
    return ''


def _plural(wl):
    out = {wl + 's', wl + 'es'}
    if re.search(r'[^aeiou]y$', wl): out.add(wl[:-1] + 'ies')
    if re.search(r'(s|x|z|ch|sh)$', wl): out.add(wl + 'es')
    if wl.endswith('f'): out.add(wl[:-1] + 'ves')
    if wl.endswith('fe'): out.add(wl[:-2] + 'ves')
    return out
