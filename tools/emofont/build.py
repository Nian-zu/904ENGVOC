#!/usr/bin/env python3
"""舊手機、舊電腦沒有的表情符號（2020 年以後才有的，例如代幣 🪙）會變成空白方塊。這裡做一個只有這幾個字的彩色小字型，塞進 index.html。

用法：python3 tools/emofont/build.py    → 直接改 docs/index.html 裡 EMOFONT 那一段
畫法：每個字一疊單色圖形（由下往上），座標是 48×48、y 往下。用的是 COLR v0，Chrome、Safari、Firefox 都看得懂。
要加新的字：在 G 加一筆，再跑一次。
"""
import base64, io, math, os, re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INK = '#4a3214'


def C(x, y, r): return E(x, y, r, r)
def E(x, y, a, b): return f'M{x-a} {y}A{a} {b} 0 1 1 {x+a} {y}A{a} {b} 0 1 1 {x-a} {y}Z'
def star(x, y, r, k=.45): return 'M' + 'L'.join('%.2f %.2f' % (x + (r if i % 2 == 0 else r * k) * math.sin(math.pi * i / 5), y - (r if i % 2 == 0 else r * k) * math.cos(math.pi * i / 5)) for i in range(10)) + 'Z'


G = {
    0x1FA99: [(C(24, 24, 21.5), INK), (C(24, 24, 19.3), '#e0a01c'), (C(23, 22.6, 17.8), '#ffcf3f'), (C(24, 24, 14.6), '#c98d10'), (C(24.6, 24.8, 13.4), '#ffdf7a'), (star(24, 24.4, 10.6, .5), '#c98d10'), (star(24, 24.2, 8.4, .5), '#fff7d2'), ('M8.500 19Q12 9.500 21 7.200Q14 12 11.500 20Z', '#fff3bf')],   # 代幣
    0x1FAA4: [('M4 36L12 26H44L38 40H6Z', INK), ('M6.500 35L13 28H41L36.500 37.500H8Z', '#c98848'), ('M14 30L22 12L26 13.500L19 31Z', '#8d9aa8'), (C(32, 31.500, 4), '#ffcf3f'), ('M22 12Q34 8 37 18L34 20Q31 13 24 16Z', '#6b7886')],   # 陷阱
    0x1FAB6: [('M40 4Q18 6 12 26L6 44H9.500L15 33Q38 32 42 12Z', INK), ('M38 7Q20 9 14.500 27Q15 28.500 16 30Q35 29 39.500 12Z', '#6fb7e8'), ('M37 8Q24 18 15 30L16.500 31Q28 20 37 8Z', '#eaf6ff')],   # 羽毛
    0x1FAA6: [('M10 40V18Q10 5 24 5Q38 5 38 18V40H43V45H5V40Z', INK), ('M12.500 41V18Q12.500 7.500 24 7.500Q35.500 7.500 35.500 18V41Z', '#aab4be'), ('M29 8.500Q35.500 10.500 35.500 18V41H31V18Q31 12 29 8.500Z', '#8b96a2'), ('M22.300 15H25.700V20H30.500V23.300H25.700V33H22.300V23.300H17.500V20H22.300Z', '#5b6672')],   # 墓碑
    0x1FAE7: [(C(18, 28, 14), '#4aa6d8'), (C(18, 28, 12), '#cdeefc'), (C(36, 13, 8.5), '#4aa6d8'), (C(36, 13, 6.8), '#dff5fe'), (C(38, 36, 6), '#4aa6d8'), (C(38, 36, 4.500), '#dff5fe'), ('M9.500 25Q11 19.500 17 18.500Q13 21.500 12 26Z', '#ffffff'), (C(34, 10.8, 1.8), '#ffffff')],   # 泡泡
    0x1FA9E: [(E(24, 19, 15.5, 17.5), INK), ('M16 38H32L34 45H14Z', INK), (E(24, 19, 13.4, 15.4), '#e0a93f'), (E(24, 19, 10, 12), '#a9dcf4'), ('M17.500 40H30.500L31.500 43H16.500Z', '#e0a93f'), ('M17 17Q18 10.500 24 9L27 9.500L17 23Z', '#ffffff')],   # 鏡子
    0x1F6DF: [(C(24, 24, 21), INK), (C(24, 24, 19), '#f0574a'), ('M19 5.500H29V42.500H19Z', '#ffffff'), ('M5.500 19H42.500V29H5.500Z', '#ffffff'), (C(24, 24, 9.8), INK), (C(24, 24, 7.8), '#8fd0f5')],   # 游泳圈
    0x1F977: [(C(24, 24, 20.5), INK), (C(24, 24, 18.4), '#3b4560'), ('M8.500 19Q24 13.500 39.500 19V28Q24 32 8.500 28Z', '#ffdcb8'), (E(17, 23.500, 2.300, 3), INK), (E(31, 23.500, 2.300, 3), INK), ('M7 15.500Q24 9 41 15.500V18.500Q24 12.500 7 18.500Z', '#e8604f')],   # 忍者
    0x1FAA7: [('M21.500 26H26.500V46H21.500Z', INK), ('M4 6H44V30H4Z', INK), ('M6.200 8.200H41.800V27.800H6.200Z', '#f0d7a4'), ('M11 13H37V15.500H11ZM11 19.500H31V22H11Z', '#8a5a34')],   # 告示牌
    0x1FA86: [('M24 3Q35 3 35 15Q43 22 41 34Q39 45 24 45Q9 45 7 34Q5 22 13 15Q13 3 24 3Z', INK), ('M24 5.200Q32.800 5.200 32.800 16Q40.500 23 38.800 33.500Q37 42.800 24 42.800Q11 42.800 9.200 33.500Q7.500 23 15.200 16Q15.200 5.200 24 5.200Z', '#e8604f'), (C(24, 14, 6.500), '#ffe2c4'), (E(24, 32, 9, 7.500), '#ffcf3f'), (C(24, 32, 3), '#e8604f'), (C(21.700, 14, 1), INK), (C(26.300, 14, 1), INK)],   # 娃娃
}

U = 1000; S = U / 48


def glyph(d):
    pen = TTGlyphPen(None); q = Cu2QuPen(pen, 1.0, reverse_direction=True)
    parse_path(d, TransformPen(q, (S, 0, 0, -S, 0, 860))); return pen.glyph()


def main():
    order = ['.notdef']; gl = {'.notdef': TTGlyphPen(None).glyph()}; cmap = {}; colr = {}; pal = []; adv = {'.notdef': (0, 0)}
    for cp, layers in G.items():
        n = 'e%X' % cp; order.append(n); gl[n] = glyph(layers[0][0]); cmap[cp] = n; adv[n] = (1080, 0); L = []
        for i, (d, c) in enumerate(layers):
            m = f'{n}_{i}'; order.append(m); gl[m] = glyph(d); adv[m] = (1080, 0); rgb = tuple(int(c[j:j + 2], 16) / 255 for j in (1, 3, 5)) + (1,)
            if rgb not in pal: pal.append(rgb)
            L.append((m, pal.index(rgb)))
        colr[n] = L
    order += ['vs16']; gl['vs16'] = TTGlyphPen(None).glyph(); cmap[0xFE0F] = 'vs16'; adv['vs16'] = (0, 0)
    fb = FontBuilder(U, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
    g = fb.font['glyf']; fb.setupHorizontalMetrics({k: (a, getattr(g[k], 'xMin', 0) if g[k].numberOfContours else 0) for k, (a, _) in adv.items()})
    fb.setupHorizontalHeader(ascent=900, descent=-200); fb.setupNameTable({'familyName': 'Emo', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-200, usWinAscent=900, usWinDescent=200); fb.setupPost(keepGlyphNames=False)
    fb.setupCOLR(colr, version=0); fb.setupCPAL([pal]); fb.font.flavor = 'woff2'; b = io.BytesIO(); fb.font.save(b); data = base64.b64encode(b.getvalue()).decode()
    # 代幣一律用我們畫的（Emo 排在字型最前面）；其他的系統有就用系統的，沒有才輪到我們（Emo2 排在表情符號字型後面）
    p = os.path.join(ROOT, 'docs', 'index.html'); s = open(p, encoding='utf-8').read(); src = f"src:url(data:font/woff2;base64,{data}) format('woff2')"
    css = f"/*EMOFONT*/@font-face{{font-family:Emo;{src};unicode-range:U+1FA99}}@font-face{{font-family:Emo2;{src};unicode-range:{','.join('U+%X' % c for c in G if c != 0x1FA99)}}}/*EMOEND*/"
    s2 = re.sub(r'/\*EMOFONT\*/.*?/\*EMOEND\*/', lambda m: css, s, flags=re.S)
    assert '/*EMOFONT*/' in s, 'index.html 沒有 EMOFONT 那一段'
    open(p, 'w', encoding='utf-8').write(s2); print('emofont：%d 個字，%d bytes' % (len(G), len(data)))


if __name__ == '__main__': main()
