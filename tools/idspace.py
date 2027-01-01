#!/usr/bin/env python3
"""題號號段：哪一種題目可以用哪些題號，全專案只有這一份。

為什麼需要這支：題號是跨年度的身分證 —— 成績和作答明細都只記題號，
答案檔（answer-key*.json）也只用題號對答案。Apps Script 的 loadKey_() 是
「主檔 → 附加 → 寂天 → 課本」依序覆蓋同一個 map，所以**兩種題目撞到同一個題號時，
後載的會把先載的蓋掉**，學生選對也會被判錯，而且錯得無聲無息。

2026-12-19 真的發生過：附加題型的配號器只有 `max(已用)+1`，沒有上限，
附加題長到 10,950 題就從 40000 一路配到 50949，跨進寂天的 50000 號段。
12/20 GitHub Pages 發布後，950 題一律拿寂天的答案去判，其中 700 題正解位置不同
→ 選對也判錯。學生看到前端自己算的 80 分，成績卻被寫成 75 分。

所以配號器一定要有「用完這一段就跳下一段」，而不是繼續往上長。
每一種題目都預留第二段，長大了也不必動到已經發出去的題號。

克漏字特別容易爆：一回 30 篇 × 5 格 ＝ 150 格，183 回就是 27,450 格，
再加寂天／單字書的克漏字（52 單元 × 50 篇 × 5 格 ＝ 13,000 格），
第一段 33,939 個號一定不夠用，所以第二段開在 100000。
"""

# 每一種題目的保留區間（含頭含尾）。要加新段就往後加，不要改既有的段。
BLOCKS = {
    'main':  [(0, 6060)],                        # 最早的句子題，凍結不再配號
    'cloze': [(6061, 39999), (100000, 199999)],
    'extra': [(40000, 49999), (70000, 78999)],   # 動詞變化／一字多義／片語／介系詞／會考文法
    'read':  [(79000, 79999)],                   # 閱讀測驗 79000 起、聽力 79500 起（build_reading.py、build_listen.py），答案跟 extra 放同一個檔案
    'jt':    [(50000, 59999), (80000, 89999)],   # 寂天 Reading Success
    'tb':    [(60000, 69999), (90000, 99999)],   # 學校課本／單字書
}


def allocator(kind, used=()):
    """回傳一個 next_id()，從 kind 的號段裡發還沒用過的題號。

    used 是已經發過的題號，會被跳過，所以重建時不會把舊題號重發給新題目。
    一段用完就跳下一段；全部用完就丟例外 —— 寧可建置失敗，也不要悄悄撞號。
    """
    blocks = BLOCKS[kind]
    used = set(used)
    state = {'bi': 0, 'n': blocks[0][0]}

    def next_id():
        while True:
            if state['bi'] >= len(blocks):
                raise RuntimeError(
                    '%s 的題號用完了（%s）。請在 tools/idspace.py 的 BLOCKS 裡'
                    '**往後加一段新的**，不要改既有的段 —— 改了會動到已經發出去的題號，'
                    '歷史成績就算錯了。' % (kind, blocks))
            lo, hi = blocks[state['bi']]
            n = max(state['n'], lo)
            if n > hi:                       # 這一段滿了，跳下一段
                state['bi'] += 1
                state['n'] = blocks[state['bi']][0] if state['bi'] < len(blocks) else 0
                continue
            state['n'] = n + 1
            if n not in used:
                used.add(n)
                return n

    return next_id


def owner(qid):
    """這個題號屬於誰；不在任何號段裡就回 None。"""
    for kind, blocks in BLOCKS.items():
        for lo, hi in blocks:
            if lo <= qid <= hi:
                return kind
    return None


def check(spaces):
    """spaces = {kind: 題號集合}。回傳問題字串清單，空的代表沒問題。

    抓兩件事：兩種題目撞到同一個題號、題號跑到自己號段外面。
    """
    errs = []
    kinds = sorted(spaces)
    for i, a in enumerate(kinds):
        for b in kinds[i + 1:]:
            both = sorted(set(spaces[a]) & set(spaces[b]))
            if both:
                errs.append('題號撞號：%s 和 %s 共用 %d 個題號（%d ~ %d）—— '
                            '後載的答案檔會蓋掉先載的，學生選對也會判錯'
                            % (a, b, len(both), both[0], both[-1]))
    for kind, ids in spaces.items():
        out = sorted(q for q in ids if owner(q) != kind)
        if out:
            errs.append('%s 有 %d 個題號不在自己的號段裡（%d ~ %d）'
                        % (kind, len(out), out[0], out[-1]))
    return errs
