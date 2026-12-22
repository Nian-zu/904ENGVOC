# -*- coding: utf-8 -*-
"""收外部寫回來的 JSONL → 驗證 → 併進 u4_cap.json／u4_explain.json。

用法：python3 tools/kaoti/merge_spec.py received/kaoti01.jsonl [--write]
不加 --write 只驗證不寫檔。
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'tools', 'extra')
LETTER = re.compile(r'\([A-D]\)|選項\s*[A-D]\b|[（(][A-D][)）]')
CJK = re.compile(r'[\u4e00-\u9fff]')

def main(path, write):
    pend = json.load(open(os.path.join(ROOT, 'tools', 'kaoti', 'pending.json'), encoding='utf-8'))
    cap = json.load(open(os.path.join(SRC, 'u4_cap.json'), encoding='utf-8'))
    exp = json.load(open(os.path.join(SRC, 'u4_explain.json'), encoding='utf-8'))
    done = {c['stem'] for c in cap}

    rows, errs, skipped = [], [], []
    for ln, line in enumerate(open(path, encoding='utf-8'), 1):
        line = line.strip().strip(',')
        if not line or line.startswith(('#', '```')): continue
        try: r = json.loads(line)
        except Exception as e: errs.append('第 %d 行不是合法 JSON：%s' % (ln, e)); continue
        if 'skipped' in r: skipped = r['skipped']; continue
        rows.append((ln, r))

    seen = set()
    ok = []
    for ln, r in rows:
        tag = 'id %s（第 %d 行）' % (r.get('id'), ln)
        i = r.get('id')
        if not isinstance(i, int) or not 0 <= i < len(pend):
            errs.append('%s id 不在 0～%d' % (tag, len(pend) - 1)); continue
        if i in seen: errs.append('%s id 重複' % tag); continue
        seen.add(i)
        x = pend[i]
        stem = (x['a'] + '＿＿' + x['b']).strip()
        if stem in done: errs.append('%s 這題已經在題庫裡了' % tag); continue
        bad = False
        for f in ('zh', 'why', 'no', 'tip'):
            v = str(r.get(f, '')).strip()
            if not v: errs.append('%s %s 是空的' % (tag, f)); bad = True; continue
            if not CJK.search(v): errs.append('%s %s 裡沒有中文' % (tag, f)); bad = True
            if LETTER.search(v):
                errs.append('%s %s 用了選項字母「%s」—— 選項會洗牌，必須改成指名單字'
                            % (tag, f, LETTER.search(v).group(0))); bad = True
        # no 必須講到三個錯選項
        wrong = [o for k, o in enumerate(x['o']) if k != x['c']]
        # 比對時要把選項的句尾標點拿掉：會考的對話題選項常常自帶句點
        # （「Since yesterday.」「To the park.」），而詳解裡自然是寫
        # 「Since yesterday 是『從昨天起』」不會把句點也抄進去。
        # 不處理的話，講得好好的詳解會被退回（2026-12-22 退了 id 528、548 兩筆）。
        _nos = str(r.get('no', '')).lower()
        miss = [o for o in wrong if o.lower().rstrip(' .!?,;:').strip() not in _nos]
        if miss: errs.append('%s no 沒講到：%s' % (tag, '、'.join(miss))); bad = True
        if not bad: ok.append((i, r))

    print('讀到 %d 筆，通過 %d 筆，退回 %d 筆' % (len(rows), len(ok), len(rows) - len(ok)))
    if skipped: print('對方主動跳過：%s' % skipped)
    for e in errs[:30]: print('  退回：%s' % e)
    if len(errs) > 30: print('  …另有 %d 項' % (len(errs) - 30))

    if write and ok:
        for i, r in ok:
            x = pend[i]
            tag = x['t'] if x['t'] else '會考'
            cap.append({'topic': x['p'], 'tag': tag,
                        'stem': (x['a'] + '＿＿' + x['b']).strip(), 'o': x['o'], 'c': x['c']})
            exp.append({'tag': tag, 'zh': r['zh'].strip(), 'why': r['why'].strip(),
                        'no': r['no'].strip(), 'tip': r['tip'].strip()})
        json.dump(cap, open(os.path.join(SRC, 'u4_cap.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
        json.dump(exp, open(os.path.join(SRC, 'u4_explain.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
        print('已併入：u4_cap.json %d 筆' % len(cap))
        print('接著跑：bash tools/build.sh && python3 tools/check_bank.py && python3 tools/split_bank.py')

if __name__ == '__main__':
    main(sys.argv[1], '--write' in sys.argv)
