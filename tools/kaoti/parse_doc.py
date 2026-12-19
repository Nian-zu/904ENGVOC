# -*- coding: utf-8 -*-
"""把歷屆基測／會考的 Word 轉出文字解析成題目。

踩過的坑：
  1) s.strip() 會把全形空白（\u3000）當空白吃掉 —— 題幹跨行時空格在第二行
     （「　　　 doesn't.」），strip 完空格就不見了，整題被當成「沒有空格」。
     所以要先把空格符號換成 ＿＿ 再 strip。
  2) 空格符號不只一種：　　　（全形空白）、＿＿＿、ˉˉˉˉ（U+02C9），
     而且 ˉ 同時也被拿來當選項分隔符（(A) collectˉ(B) eat）。
  3) 看圖的題目在題幹裡會留下 pandoc 的 [] （圖片佔位），學生看不到圖，一律排除。
"""
import json, re, sys

BLANKCH = '\u3000\u02c9\uff3f_'
BLANK   = re.compile(r'[\u3000]{2,}|[\u02c9]{2,}|[\uff3f]{2,}|_{3,}')
NUM     = re.compile(r'^(\d+)\.\s+（\s*）(.*)$')
OPTS    = re.compile(r'\(A\)\s*(.*?)[\s\u3000\u02c9]*\(B\)\s*(.*?)[\s\u3000\u02c9]*'
                     r'\(C\)\s*(.*?)[\s\u3000\u02c9]*\(D\)\s*(.*)$')
ANS     = re.compile(r'^《答案》\s*([A-D])')
SRC     = re.compile(r'【([^】]*(?:會考|基測)[^】]*)】')
TOPIC   = re.compile(r'^主題\s*(\d+)\s+(\D+?)\s*$')

def norm(raw):
    """先把空格符號統一成 ＿＿，再去頭尾空白。順序不能顛倒。"""
    return BLANK.sub('＿＿', raw).strip().strip('\u02c9').strip()

def parse(path):
    out, cur, topic = [], None, None
    for raw in open(path, encoding='utf-8').read().split('\n'):
        s = norm(raw)
        if not s: continue
        m = TOPIC.match(s)
        if m: topic = f'主題{m.group(1)} {m.group(2).strip()}'; continue
        m = NUM.match(s)
        if m:
            if cur: out.append(cur)
            stem = m.group(2)
            src = SRC.search(stem)
            cur = {'n': int(m.group(1)), 'stem': stem, 'topic': topic,
                   'src': src.group(1) if src else None, 'opts': None, 'ans': None, 'why': ''}
            continue
        if cur is None: continue
        # 選項可能跨行：(A)…(B) 一行、(C)…(D) 下一行，或四個各佔一行。
        # 所以看到 (A) 就開始收，收到四個湊齊為止。
        if cur['opts'] is None and (re.search(r'\(A\)', s) or cur.get('_buf')):
            cur['_buf'] = (cur.get('_buf', '') + ' ' + s).strip()
            m = OPTS.search(cur['_buf'])
            if m:
                cur['opts'] = [g.strip().strip('\u02c9').strip() for g in m.groups()]
                cur.pop('_buf', None)
            continue
        m = ANS.match(s)
        if m: cur.pop('_buf', None); cur['ans'] = m.group(1); continue
        if s.startswith('詳解'):
            cur['why'] = re.sub(r'^詳解[：:]\s*', '', s); continue
        if cur['opts'] is None: cur['stem'] += ' ' + s      # 題幹跨行（對話題）
    if cur: out.append(cur)
    return out

if __name__ == '__main__':
    allq, rej = [], []
    for path in sys.argv[1:]:
        qs = parse(path)
        full = [q for q in qs if q['opts'] and q['ans']]
        ok   = [q for q in full if '＿＿' in q['stem']]
        good = [q for q in ok if '[]' not in q['stem']]
        print(f'{path.split("/")[-2]}： 抓到 {len(qs)} 題 → 選項＋答案齊全 {len(full)} '
              f'→ 有空格 {len(ok)} → 扣掉看圖題 {len(ok)-len(good)} → 可用 {len(good)}')
        for tag, v in (('選項或答案沒抓到', [q for q in qs if q not in full]),
                       ('沒有空格', [q for q in full if '＿＿' not in q['stem']])):
            if v: print(f'      {tag}：{len(v)} 題 {[q["n"] for q in v][:14]}')
        for q in good: q['file'] = path.split('/')[-2]
        allq += good; rej += [q for q in qs if q not in good]
    json.dump(allq, open('/home/claude/work/kparse/parsed.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(rej,  open('/home/claude/work/kparse/rejected.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'\n合計可用 {len(allq)} 題（排除 {len(rej)} 題）')
