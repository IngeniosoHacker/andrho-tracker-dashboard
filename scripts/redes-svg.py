"""Draws the social-selling illustrations (web/public/images/redes/*.svg).

Flat, minimal Corporate Memphis in space: small heads, long limbs, no
background, only the site's palette (web/src/index.css :root). The characters
are shared functions so they look the same in every piece.
Run: python3 scripts/redes-svg.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'web/public/images/redes'
M, ML, C, CS, B = '#00E6B8', '#6EE7B7', '#00B4FF', '#38D9FF', '#3B82F6'
V, VL, VD, I, W, S = '#8B5CF6', '#C084FC', '#7C3AED', '#0B1020', '#FFFFFF', '#CBD5E1'


def limb(d, c, w=15):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def line(d, c, w=3):
    return limb(d, c, w)


def dot(x, y, r, c):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'


def rect(x, y, w, h, r, c, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"{extra}/>'


def path(d, c, extra=''):
    return f'<path d="{d}" fill="{c}"{extra}/>'


def g(x, y, body, s=1, rot=0):
    t = f'translate({x} {y})' + (f' rotate({rot})' if rot else '') + (f' scale({s})' if s != 1 else '')
    return f'<g transform="{t}">{body}</g>'


# --- Props -------------------------------------------------------------------
def heart(x, y, s=1, c=VL, rot=0):
    return g(x, y, path('M0 9C-14 0-10-10-4-10-1-10 0-7 0-6 0-7 1-10 4-10 10-10 14 0 0 9Z', c), s, rot)


def star(x, y, s=1, c=CS):
    return g(x, y, path('M0-9 2.2-2.2 9 0 2.2 2.2 0 9-2.2 2.2-9 0-2.2-2.2Z', c), s)


def dots(x, y, c=CS, cols=4, rows=3, gap=9):
    return ''.join(dot(x + i * gap, y + j * gap, 1.8, c) for i in range(cols) for j in range(rows))


def zigzag(x, y, c=M, n=3):
    return line(f'M{x} {y}' + 'l8-8 8 8' * n, c, 3.5)


def bubble(x, y, w, h, c, lines=2, lc=W, flip=False):
    tail = f'M{w - 24} {h - 2}h14v13Z' if flip else f'M10 {h - 2}h14l-14 13Z'
    b = rect(0, 0, w, h, 11, c) + path(tail, c)
    gap = h / (lines + 1)
    for i in range(lines):
        b += line(f'M12 {gap * (i + 1):.1f}H{w - 12 - i * 14}', lc, 4)
    return g(x, y, b)


def box(x, y, s=1, c=V, tape=ML, rot=0):
    return g(x, y, rect(-24, -20, 48, 40, 4, c) + rect(-6, -20, 12, 40, 0, tape) + heart(14, 11, .5, W), s, rot)


def shirt(x, y, s=1, c=C, rot=0):
    return g(x, y, path('M-12-22-34-10-26 6-17 1V26H17V1L26 6 34-10 12-22C8-14-8-14-12-22Z', c) + dot(0, 4, 6, W), s, rot)


def tag(x, y, s=1, c=M, rot=0):
    return g(x, y, path('M-20-11H9L22 0 9 11H-20Z', c) + dot(9, 0, 3, I) + line('M-12-3H0M-12 4H-4', I, 2.6), s, rot)


def phone(x, y, w, h, body=I, screen=W, inner='', rot=0):
    return g(x, y, rect(0, 0, w, h, w * .16, S) + rect(3, 3, w - 6, h - 6, w * .13, body)
             + rect(7, 7, w - 14, h - 14, w * .09, screen) + inner, 1, rot)


# --- Characters ----------------------------------------------------------------
def alien_head(x, y, s=1, rot=0):
    b = limb('M0 14V29', ML, 11) + line('M-6-20C-8-32-14-36-18-38', ML, 3.5) + dot(-19, -39, 4.5, M)
    b += line('M6-20C8-32 14-36 18-38', ML, 3.5) + dot(19, -39, 4.5, M)
    b += path('M0-23C16-23 21-12 19-2 17 11 8 19 0 19S-17 11-19-2C-21-12-16-23 0-23Z', ML)
    b += '<ellipse cx="-8" cy="-3" rx="5" ry="7.5" fill="%s" transform="rotate(-14 -8 -3)"/>' % I
    b += '<ellipse cx="8" cy="-3" rx="5" ry="7.5" fill="%s" transform="rotate(14 8 -3)"/>' % I
    b += dot(-6.5, -5.5, 1.6, W) + dot(9.5, -5.5, 1.6, W) + line('M-4 10C-1.500 12.500 1.500 12.500 4 10', I, 2.2)
    return g(x, y, b, s, rot)


def astro_head(x, y, s=1, rot=0):
    b = limb('M0 18V28', C, 15) + dot(0, 0, 23, W) + rect(-27, -7, 7, 14, 3, C) + rect(20, -7, 7, 14, 3, C)
    b += rect(-17, -13, 34, 26, 13, I) + line('M-9-5C-7-8-4-8.500-1-8.500', CS, 3) + dot(7, 4, 2, M)
    return g(x, y, b, s, rot)


def hoodie(x, y, c=V, h=58):
    """Torso; (x, y) is the neck."""
    return g(x, y, path(f'M-14 0C-26 3-29 14-28 26L-23 {h}H23L28 26C29 14 26 3 14 0Z', c))


def feet(pts, c=W):
    return ''.join(path(f'M{x - 7} {y + 7}V{y - 4}H{x + 6}C{x + 15} {y - 3} {x + 18} {y + 2} {x + 18} {y + 7}Z', c) for x, y in pts)


def dino(x, y, s=1):
    """T-rex facing right, feet at (0, 0), with a phone in its tiny hand."""
    b = path('M-14-62C-40-58-58-36-84-34-60-14-36-12-22-20V0H-8L-4-20H8V0H22L18-34C24-46 24-58 22-70H52C60-70 62-76 62-82V-96C62-106 56-112 46-112H14C0-112-6-102-6-90Z', VL)
    b += dot(30, -97, 5, W) + dot(32, -97, 2.6, I) + line('M36-80H58', I, 2.6)
    b += limb('M18-54 34-50', V, 7) + g(33, -66, rect(0, 0, 13, 22, 3, I) + rect(2, 2.5, 9, 17, 1.5, CS), 1, 10)
    b += dot(-20, -44, 4, V) + dot(-34, -36, 3, V) + dot(-10, -52, 3, V)
    return g(x, y, b, s)


def saucer(x, y, s=1, crew=True):
    b = path('M-46-8C-46-86 46-86 46-8Z', CS, ' opacity=".45"')
    b += (alien_head(0, -29, .8) if crew else '')
    b += '<ellipse cx="0" cy="4" rx="100" ry="23" fill="%s"/>' % VD
    b += '<ellipse cx="0" cy="-3" rx="100" ry="17" fill="%s"/>' % M
    b += '<ellipse cx="0" cy="-8" rx="50" ry="7" fill="%s"/>' % ML
    b += ''.join(dot(i, 14 - abs(i) * .055, 4, W) for i in (-66, -33, 0, 33, 66))
    return g(x, y, b, s)


# --- Pieces --------------------------------------------------------------------
P = {}

# Conecta: an astronaut plugs a cable into the phone where the page lives.
page = dot(41, 40, 13, VL) + line('M26 64H56', S, 5) + line('M32 76H50', S, 5) + rect(20, 92, 42, 16, 8, M) + line('M34 100l5 5 9-9', I, 3)
P['conecta'] = ('0 0 320 220', 'Un astronauta conecta un cable a un teléfono gigante',
    path('M20 190A34 34 0 0 1 88 190Z', V) + dots(24, 28) + zigzag(262, 208) + star(150, 34, 1.3) + star(294, 26, .9, VL)
    + phone(204, 32, 82, 146, inner=page)
    + limb('M92 146 76 176 82 200', B) + limb('M108 146 130 172 122 200', B) + feet([(82, 203), (122, 203)])
    + rect(62, 90, 22, 44, 9, C)
    + limb('M84 104C64 112 58 128 66 142', B, 13) + dot(66, 143, 8, W)
    + hoodie(100, 90, B, 60) + rect(90, 112, 22, 14, 4, W) + dot(96, 119, 2.6, M) + dot(105, 119, 2.6, V)
    + line('M66 143C40 176 28 118 14 146', M, 5)
    + limb('M118 104C136 112 146 104 160 92', B, 13)
    + line('M66 143C96 190 150 160 166 92', M, 5)
    + rect(164, 80, 22, 22, 6, M) + line('M187 86H198M187 96H198', S, 4) + dot(163, 91, 8, W)
    + astro_head(102, 64))

# Publica: an alien with a megaphone; the posts come flying out.
def post(x, y, inner, rot):
    return g(x, y, rect(0, 0, 66, 78, 9, W) + rect(6, 6, 54, 44, 6, CS) + inner + heart(15, 64, .75, V) + line('M30 62H54', S, 4) + line('M30 69H46', S, 4), 1, rot)
P['publica'] = ('0 0 320 220', 'Un alien anuncia productos con un megáfono y salen publicaciones con corazones',
    '<circle cx="66" cy="164" r="34" fill="%s"/>' % B + dots(20, 84, ML) + zigzag(16, 40, VL) + star(186, 24, 1.2, M)
    + limb('M84 146 66 172 70 200', C) + limb('M100 146 120 172 114 200', C) + feet([(70, 203), (114, 203)])
    + limb('M76 104C54 112 52 130 66 140', V, 13) + dot(68, 141, 8, ML)
    + hoodie(92, 90, V, 60) + star(92, 122, 1, M)
    + limb('M110 104C124 116 136 112 146 100', V, 13)
    + path('M140 84 186 58V128L140 104Z', M) + rect(130, 82, 14, 24, 5, W) + '<ellipse cx="186" cy="93" rx="8" ry="35" fill="%s"/>' % ML
    + dot(147, 106, 8, ML)
    + line('M202 72 212 64M206 93H220M202 114 212 122', CS, 4)
    + post(226, 22, shirt(33, 27, .62, V), 8) + post(232, 116, box(33, 28, .7, VD), -7)
    + heart(214, 38, 1, VL, -12) + heart(306, 108, .9, M, 14)
    + alien_head(92, 64))

# Vende en vivo: phone on a tripod with a ring light; comments and hearts rise.
P['en-vivo'] = ('0 0 320 220', 'Un alien muestra una blusa en un live, con aro de luz, comentarios y corazones',
    path('M22 200 58 138 94 200Z', V) + dots(18, 30, VL) + zigzag(240, 24) + star(152, 26, 1.2)
    + line('M226 126V170M226 160 204 206M226 160 248 206', S, 5)
    + '<circle cx="226" cy="92" r="38" fill="none" stroke="%s" stroke-width="9"/>' % W + '<circle cx="226" cy="92" r="38" fill="none" stroke="%s" stroke-width="3"/>' % CS
    + phone(210, 62, 32, 60, inner=dot(16, 24, 7, M) + line('M11 40H21', V, 4))
    + limb('M92 146 80 174 84 200', B) + limb('M108 146 124 174 120 200', B) + feet([(84, 203), (120, 203)])
    + hoodie(100, 90, V, 60)
    + limb('M82 104C64 118 82 134 112 128', V, 13) + limb('M118 104C130 100 142 92 152 90', V, 13)
    + shirt(138, 122, 1, C) + dot(114, 118, 8, ML) + dot(156, 102, 8, ML)
    + bubble(254, 56, 56, 30, V, 2) + bubble(262, 106, 46, 24, B, 1) + bubble(272, 150, 38, 22, M, 1, I)
    + heart(184, 48, 1, VL, -10) + heart(262, 40, .8, M, 12) + heart(168, 28, .7, V)
    + alien_head(100, 64))

# Adapta: an astronaut juggles the notebook, the messages and the stock.
notebook = rect(-24, -30, 48, 60, 5, VD) + rect(-14, -30, 38, 60, 5, W) + line('M-5-14H15M-5-2H15M-5 10H6', S, 4) + ''.join(line(f'M-28 {k}H-18', C, 4) for k in (-18, 0, 18))
P['adapta'] = ('0 0 420 400', 'Un astronauta hace malabares con un cuaderno, mensajes, una blusa y cajas de envío',
    path('M70 352A74 74 0 0 1 218 352Z', V) + path('M334 352 366 296 398 352Z', M) + dots(26, 196, V, 5, 4, 11) + zigzag(330, 214, B, 4)
    + star(40, 60, 1.6, V) + star(384, 150, 1.4, C) + star(210, 24, 1.2, B)
    + line('M112 196C116 40 304 40 308 196', V, 3).replace('/>', ' stroke-dasharray="2 12"/>')
    + limb('M196 284 170 314 178 352', B, 22) + limb('M224 284 256 312 246 352', B, 22)
    + feet([(178, 357), (246, 357)], VD)
    + rect(158, 196, 104, 70, 18, C)
    + g(210, 184, path('M-20 0C-38 4-43 22-42 40L-35 104H35L42 40C43 22 38 4 20 0Z', B))
    + limb('M176 206C144 226 128 220 114 200', B, 19) + limb('M244 206C276 226 292 220 306 200', B, 19)
    + dot(112, 196, 12, VL) + dot(308, 196, 12, VL)
    + rect(192, 216, 36, 24, 6, W) + dot(202, 228, 4, M) + dot(217, 228, 4, V)
    + g(108, 146, notebook, 1, -14) + bubble(134, 50, 82, 46, M, 2, I) + shirt(268, 80, 1.15, V, 10) + box(322, 150, 1.1, C, W, 12)
    + tag(64, 268, 1.2, C, -18) + heart(232, 40, 1, VL, 12)
    + astro_head(210, 150, 1.45))

# La nave: the saucer beams the packed orders up; the T-rex films it.
P['nave'] = ('0 0 480 400', 'Un platillo sube con su rayo cajas de pedidos mientras un T-rex lo graba con su teléfono',
    path('M178 130H302L356 356H124Z', M, ' opacity=".28"') + '<ellipse cx="240" cy="358" rx="150" ry="16" fill="%s"/>' % VD
    + dots(404, 44, CS, 5, 4, 11) + zigzag(28, 214, M, 3) + star(60, 128, 1.5) + star(420, 180, 1.4, VL) + star(330, 30, 1.1, M)
    + line('M22 30 62 62M44 20 74 46M14 54 50 80', VL, 5) + dot(84, 78, 22, V) + dot(77, 72, 5, VD) + dot(91, 84, 4, VD) + dot(90, 68, 3, VD)
    + saucer(240, 118, 1.25)
    + box(214, 190, .9, V, ML, -14) + box(276, 226, 1, C, W, 10) + shirt(212, 262, .85, VL, -10) + box(262, 306, 1.1, B, ML, -6)
    + heart(286, 172, .9, VL, 10) + heart(168, 236, .8, W, -12) + tag(324, 280, .9, W, 14)
    + dino(90, 372, 1.05)
    + path('M400 372 436 306 472 372Z', B))

# Todo en una cuenta: everything orbits the same planet.
P['orbita'] = ('0 0 420 220', 'Un planeta con un teléfono, una caja, una blusa y mensajes en órbita',
    dots(20, 24) + zigzag(356, 196, VL) + star(110, 30, 1.3, M) + star(352, 36, 1.2)
    + '<ellipse cx="210" cy="112" rx="168" ry="52" fill="none" stroke="%s" stroke-width="3" stroke-dasharray="2 11" stroke-linecap="round" transform="rotate(-8 210 112)"/>' % CS
    + dot(210, 112, 62, V) + path('M160 76A62 62 0 0 0 151 132C178 128 196 104 160 76Z', VL) + dot(236, 86, 11, VD) + dot(228, 142, 15, VD) + dot(196, 154, 6, VL)
    + line('M150 139C190 146 252 134 270 101', M, 8)
    + phone(34, 84, 46, 84, inner=heart(23, 34, 1, V) + line('M14 56H32', S, 4), rot=-10)
    + shirt(136, 176, .85, C, -12) + box(372, 96, 1.05, B, ML, 10) + bubble(282, 26, 60, 34, M, 2, I) + tag(304, 172, 1, W, -10))

# IA con criterio: the alien approves the post on the laptop.
P['aprueba'] = ('0 0 420 220', 'Un alien revisa una publicación en su laptop y la aprueba',
    path('M36 200A44 44 0 0 1 124 200Z', B) + dots(376, 26, ML) + zigzag(30, 48, VL) + star(210, 26, 1.3)
    + rect(150, 156, 250, 10, 5, S) + line('M176 166 164 204M374 166 386 204', S, 6)
    + limb('M96 150 132 158 132 200', C) + limb('M108 150 154 164 156 200', C) + feet([(132, 203), (156, 203)])
    + hoodie(104, 90, V, 66) + star(104, 122, 1, M)
    + rect(196, 88, 108, 68, 7, S) + rect(202, 94, 96, 56, 4, I) + rect(184, 150, 132, 8, 4, W)
    + shirt(226, 122, .55, CS) + line('M252 110H286M252 122H280', VL, 4) + rect(252, 132, 34, 11, 5, M)
    + limb('M122 104C142 126 160 140 182 142', V, 13) + dot(184, 142, 8, ML)
    + limb('M86 104C64 120 70 142 92 146', V, 13) + dot(94, 146, 8, ML)
    + line('M312 96C322 90 326 84 330 76', CS, 3).replace('/>', ' stroke-dasharray="2 8"/>')
    + dot(352, 60, 27, M) + line('M340 60l9 9 16-17', I, 6)
    + rect(350, 128, 24, 28, 5, VL) + line('M374 134C386 134 386 148 374 148', VL, 4) + heart(396, 104, .8, V, 12)
    + alien_head(104, 64))

OUT.mkdir(parents=True, exist_ok=True)
for name, (box_, label, body) in P.items():
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box_}" role="img" aria-label="{label}">{body}</svg>\n', encoding='utf-8')
    print(name, len(body))
