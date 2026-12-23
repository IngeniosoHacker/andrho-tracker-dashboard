"""Draws AndRho's illustrations: web/public/images/redes/*.svg (the social-selling
landing) and web/public/images/registro/*.svg (the signup's scenes).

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


def dino(x, y, s=1, phone_=True):
    """T-rex facing right, feet at (0, 0): round body, two clear legs with
    feet, a small arm (with a phone, it films everything)."""
    b = path('M-14-58C-50-56-80-40-104-14-76-22-48-28-18-34Z', VL)
    b += '<ellipse cx="0" cy="-52" rx="36" ry="27" fill="%s" transform="rotate(-18 0 -52)"/>' % VL
    b += limb('M12-66 22-96', VL, 26) + rect(8, -126, 56, 34, 15, VL) + rect(30, -104, 32, 9, 4, VL)
    b += line('M38-100H60', VD, 2.5) + dot(28, -112, 5, W) + dot(30, -112, 2.5, I)
    b += dot(-16, -58, 4, V) + dot(-30, -48, 3, V) + dot(-4, -42, 3, V)
    b += limb('M-14-34-18-14-12-4', VL, 15) + limb('M14-36 20-16 16-4', VL, 15)
    b += rect(-24, -8, 26, 9, 4.5, VD) + rect(8, -8, 26, 9, 4.5, VD)
    b += limb('M24-70 38-62', V, 7)
    if phone_:
        b += g(36, -76, rect(0, 0, 11, 19, 3, I) + rect(2, 2, 7, 15, 1.5, CS), 1, 12)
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


# --- The signup's scenes (web/public/images/registro/) -------------------------
# One per screen of the signup (SurveyArt.jsx, survey.js `art`): what each
# one asks, drawn. Same cast as the landing: the alien, the astronaut, the
# saucer (AndRho), the T-rex and the meteor (being left behind).
REG_OUT = OUT.parent / 'registro'
EDGE = ' stroke="%s" stroke-width="2.5"' % S


def beam(x, top, w_top, w_bot, bottom, o='.28'):
    return path(f'M{x - w_top / 2} {top}H{x + w_top / 2}L{x + w_bot / 2} {bottom}H{x - w_bot / 2}Z', M, f' opacity="{o}"')


def meteor(x, y, s=1):
    b = line('M-62-44-20-10M-44-58-10-24M-70-20-30 4', VL, 5) + dot(0, 0, 22, V) + dot(-7, -6, 5, VD) + dot(7, 6, 4, VD) + dot(6, -9, 3, VD)
    return g(x, y, b, s)


def hill(x, y, r, c):
    return path(f'M{x - r} {y}A{r} {r} 0 0 1 {x + r} {y}Z', c)


def tri(x, y, w, c):
    return path(f'M{x - w / 2} {y}L{x} {y - w * .9}L{x + w / 2} {y}Z', c)


def ground(x, y, w, c=VD):
    return f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{w * .1:.1f}" fill="{c}"/>'



def coin(x, y, s=1):
    return g(x, y, dot(0, 0, 13, CS) + '<circle r="8" fill="none" stroke="%s" stroke-width="3"/>' % C + line('M3 3 7 7', C, 3), s)



def bag(x, y, s=1, c=VL):
    return g(x, y, '<path d="M-9-14a9 9 0 0 1 18 0" fill="none" stroke="%s" stroke-width="3.500"/>' % VD + rect(-16, -14, 32, 30, 5, c) + heart(0, 2, .5, W), s)



def checklist(x, y, done=(1, 1, 1, 0), s=1):
    b = rect(0, 0, 120, 30 + 28 * len(done), 12, W, ' stroke="%s" stroke-width="2.5"' % S)
    for i, d in enumerate(done):
        cy = 30 + i * 28
        b += rect(14, cy - 10, 20, 20, 6, M if d else S)
        if d:
            b += line(f'M19 {cy} 23 {cy + 4} 30 {cy - 4}', I, 3)
        b += line(f'M44 {cy}H{100 - i % 2 * 18}', S, 6)
    return g(x, y, b, s)



def window(x, y, w, h, inner=''):
    b = rect(0, 0, w, h, 12, W, ' stroke="%s" stroke-width="2.5"' % S) + rect(0, 0, w, 24, 12, S) + rect(0, 12, w, 12, 0, S)
    b += dot(14, 12, 4, V) + dot(28, 12, 4, M) + dot(42, 12, 4, CS)
    return g(x, y, b + inner)



def piece(x, y, c, rot=0, s=1):
    b = rect(-26, -26, 52, 52, 8, c) + dot(0, -26, 10, c) + dot(26, 0, 10, c)
    return g(x, y, b, s, rot)



def ticket(x, y, rot=0, s=1):
    b = rect(-60, -32, 120, 64, 10, W, ' stroke="%s" stroke-width="2.5"' % S) + rect(-60, -32, 120, 18, 10, M) + rect(-60, -22, 120, 8, 0, M)
    b += line('M-46 0H6M-46 14H-10', S, 5) + ''.join(line(f'M{x0} -4V24', I, w) for x0, w in [(22, 3), (28, 2), (33, 4), (40, 2), (45, 3), (51, 2)])
    b += dot(-60, 2, 7, CS) + dot(60, 2, 7, CS)
    return g(x, y, b, s, rot)



def deco(*items):
    return ''.join(items)


def figure(x, y, s, head, torso, limbs, hand, l, r, chest='', props=''):
    """A standing figure, feet at (x, y). l and r are where its hands are,
    relative to the feet (the arms bend to reach them)."""
    b = limb('M-8-52-12-26-10 0', limbs, 14) + limb('M8-52 12-26 10 0', limbs, 14) + feet([(-12, 3), (8, 3)])
    b += hoodie(0, -110, torso, 60) + chest
    for sx, (hx, hy) in ((-20, l), (20, r)):
        mx, my = (sx + hx) / 2 + (-10 if sx < 0 else 10), (-98 + hy) / 2
        b += limb(f'M{sx}-98Q{mx:.0f} {my:.0f} {hx} {hy}', torso, 12) + dot(hx, hy, 7.5, hand)
    return g(x, y, b + head + props, s)


def alien(x, y, s=1, l=(-34, -58), r=(34, -58), shirt=V, props=''):
    return figure(x, y, s, alien_head(0, -136, .9), shirt, C, ML, l, r, star(0, -80, .9, M), props)


def astro(x, y, s=1, l=(-34, -58), r=(34, -58), props=''):
    return figure(x, y, s, astro_head(0, -138, 1), B, B, VL, l, r, rect(-11, -90, 22, 14, 4, W) + dot(-4, -83, 3, M) + dot(5, -83, 3, V), props)


def calendar(x, y, w=120, marks=(), s=1):
    b = rect(0, 0, w, w * .9, 12, W, EDGE) + rect(0, 0, w, 26, 12, V) + rect(0, 14, w, 12, 0, V)
    b += line(f'M{w * .28:.0f}-8V10M{w * .72:.0f}-8V10', VD, 5)
    cell = (w - 24) / 4
    for i in range(12):
        cx, cy = 12 + (i % 4) * cell + cell / 2, 38 + (i // 4) * cell * .8
        b += dot(cx, cy, 9, M) + line(f'M{cx - 4} {cy} {cx - 1} {cy + 3} {cx + 5} {cy - 4}', I, 2.5) if i in marks else dot(cx, cy, 4, S)
    return g(x, y, b, s)


def gear(x, y, r, c, s=1):
    teeth = ''.join(rect(-r * .22, -r * 1.25, r * .44, r * .5, 3, c).replace('/>', f' transform="rotate({k * 45})"/>') for k in range(8))
    return g(x, y, teeth + dot(0, 0, r, c) + dot(0, 0, r * .4, W), s)


def truck(x, y, s=1):
    b = rect(-90, -70, 110, 60, 8, C) + path('M20-52H52L70-30V-10H20Z', B) + rect(30, -46, 22, 14, 3, CS)
    b += box(-36, -40, .7, V, ML) + dot(-56, -6, 14, I) + dot(-56, -6, 6, S) + dot(46, -6, 14, I) + dot(46, -6, 6, S)
    return g(x, y, b, s)


def pin(x, y, c=M, s=1):
    return g(x, y, path('M0 0C-18-22-22-30-22-40A22 22 0 0 1 22-40C22-30 18-22 0 0Z', c) + dot(0, -40, 8, W), s)


def laptop(x, y, w=150, inner=''):
    h = w * .62
    b = rect(0, 0, w, h, 10, S) + rect(6, 6, w - 12, h - 12, 6, I) + inner + path(f'M-14 {h}H{w + 14}L{w + 4} {h + 12}H-4Z', S)
    return g(x, y, b)


def folder(x, y, c=CS, s=1, inner=''):
    return g(x, y, path('M0 0H34L42 10H90V70H0Z', c) + rect(6, 16, 78, 50, 4, W, EDGE) + inner, s)


def cross(x, y, c=M, s=1):
    return g(x, y, rect(-8, -22, 16, 44, 4, c) + rect(-22, -8, 44, 16, 4, c), s)


def thought(x, y, w=110, inner=''):
    b = f'<ellipse cx="{w / 2}" cy="0" rx="{w / 2}" ry="{w * .32:.0f}" fill="{W}"{EDGE}/>' + dot(w * .2, w * .42, 8, W) + dot(w * .08, w * .58, 5, W)
    return g(x, y, b + inner)


def rocket(x, y, s=1, c=C):
    b = path('M0-110C22-86 26-46 20-14H-20C-26-46-22-86 0-110Z', c) + dot(0, -64, 11, W) + dot(0, -64, 6, CS)
    b += path('M-20-40-36-6-20-14Z', V) + path('M20-40 36-6 20-14Z', V) + path('M-12-14 0 18 12-14Z', M)
    return g(x, y, b, s)


def coins(x, y, n=4, s=1):
    return g(x, y, ''.join(f'<ellipse cx="0" cy="{-i * 10}" rx="26" ry="9" fill="{CS if i % 2 else C}"/>' for i in range(n)) + coin(0, -n * 10 - 4, .9), s)


def shelf(x, y, s=1):
    b = rect(0, 0, 170, 10, 4, VD) + rect(0, 70, 170, 10, 4, VD) + rect(0, -4, 10, 154, 4, VD) + rect(160, -4, 10, 154, 4, VD) + rect(0, 140, 170, 10, 4, VD)
    b += box(40, -22, .9, V, ML) + box(96, -22, .9, C, W) + box(140, -18, .6, B, ML) + box(50, 48, .9, B, ML) + box(120, 48, .9, VL, W) + box(84, 118, .9, C, ML)
    return g(x, y, b, s)


def store(x, y, s=1):
    b = rect(0, 30, 180, 110, 8, W, EDGE) + ''.join(rect(i * 30, 0, 30, 34, 4, M if i % 2 else CS) for i in range(6))
    b += rect(24, 60, 60, 80, 6, B) + rect(100, 60, 60, 46, 6, CS) + box(130, 92, .5, V, ML)
    return g(x, y, b, s)


def stamp(x, y, s=1):
    return g(x, y, rect(-18, -50, 36, 30, 8, VD) + rect(-8, -24, 16, 14, 2, VD) + rect(-30, -12, 60, 14, 5, V), s)


def key(x, y, c=M, s=1, rot=0):
    return g(x, y, rect(-30, -20, 60, 40, 8, c) + rect(-20, -10, 16, 12, 3, W) + line('M4-6H22M4 6H16', W, 3), s, rot)


def palette(x, y, s=1):
    b = path('M0-60C50-60 80-30 76 6 72 40 40 46 26 30 16 18 0 26 0 44 0 60-36 60-56 30-80-6-54-60 0-60Z', W, EDGE)
    b += dot(-34, -24, 11, V) + dot(-6, -40, 11, M) + dot(28, -34, 11, C) + dot(48, -6, 11, VL) + dot(-40, 10, 11, B)
    return g(x, y, b, s)


def flag(x, y, s=1):
    return g(x, y, line('M0 0V-150', VD, 6) + path('M0-150H92L76-124 92-98H0Z', M) + star(40, -124, 1.3, W), s)


def browser(x, y, w=200, h=140, inner=''):
    return window(x, y, w, h, inner)


def wand(x, y, s=1):
    return g(x, y, limb('M0 0 60-60', VD, 8) + star(68, -68, 2.6, M) + star(30, -84, 1, CS) + star(84, -30, .9, VL), s)


def ticket_pen(x, y):
    return ticket(x, y, -6, 1.3) + g(x + 70, y - 10, limb('M0 0 34-40', V, 9) + path('M-4 4 0 14 8 6Z', I))


REG = {}
add = lambda name, label, body, box_='0 0 480 400': REG.__setitem__(name, (box_, label, body))

# The signup's own screens
add('elegir', 'Un alien elige entre armar su cuenta rápido o pieza por pieza',
    deco(hill(240, 370, 110, V), dots(40, 60, CS), zigzag(400, 60, M), star(80, 300, 1.3, VL))
    + g(110, 130, rect(0, 0, 96, 110, 16, M) + path('M54 22 34 58H50L42 88 64 48H48Z', I))
    + g(274, 130, rect(0, 0, 96, 110, 16, C) + ''.join(line(f'M18 {28 + i * 26}H78', W, 5) + dot(30 + i * 20, 28 + i * 26, 8, I) for i in range(3)))
    + alien(240, 368, .95, (-70, -170), (70, -170)))
add('rapida', 'Un alien escribe en su teléfono un párrafo sobre su negocio',
    deco(tri(400, 370, 90, M), dots(40, 70, VL), zigzag(40, 340, CS), star(420, 80, 1.3, VL))
    + g(210, 40, rect(0, 0, 230, 120, 18, W, EDGE) + path('M40 118H70L40 146Z', W, EDGE) + ''.join(line(f'M22 {28 + i * 22}H{208 - (i % 2) * 40 - (i == 3) * 60}', S, 7) for i in range(4)))
    + alien(150, 370, .95, (-20, -60), (26, -70), props=phone(14, -100, 30, 54, inner=line('M9 18H21M9 28H19', V, 3), rot=8)))
add('marca', 'Un astronauta clava una bandera con la estrella de su marca',
    deco(hill(240, 370, 130, VD), dots(400, 70, CS), zigzag(40, 70, VL), star(80, 250, 1.4, M), star(420, 220, 1.1, C))
    + flag(300, 362, 1.1) + astro(200, 370, .95, (-30, -60), (96, -120)))
add('logo', 'Un alien presenta su logo en un gran círculo, con un lápiz',
    deco(dots(40, 60, VL), zigzag(400, 340, M), star(420, 80, 1.4, CS), tri(70, 370, 80, C))
    + dot(320, 170, 92, V) + dot(320, 170, 70, W) + star(320, 170, 5.5, M)
    + g(400, 290, limb('M0 0 40-50', B, 11) + path('M-4 4 0 16 10 6Z', I), 1)
    + alien(150, 370, .95, (-30, -60), (90, -110)))
add('colores', 'Un astronauta con su paleta y muestras de color de su marca',
    deco(hill(150, 372, 100, VL), dots(400, 60, CS), zigzag(40, 70, M), star(420, 260, 1.3, V))
    + palette(330, 200, 1.1) + ''.join(rect(270 + i * 46, 300, 38, 56, 8, c) for i, c in enumerate([V, M, C, B]))
    + astro(140, 370, .95, (-30, -60), (60, -120)))
add('datos', 'Tus archivos suben en orden por el rayo del platillo',
    beam(300, 96, 70, 200, 350) + saucer(300, 84, .8) + deco(dots(40, 60, VL), zigzag(40, 340, M), star(90, 200, 1.3, CS))
    + ''.join(g(x, y, rect(-30, -38, 60, 76, 8, W, EDGE) + rect(-30, -38, 60, 18, 8, c) + line('M-16-4H16M-16 8H16M-16 20H6', S, 4), 1, r)
              for x, y, r, c in [(300, 300, -6, M), (270, 220, 8, C), (326, 160, -10, V)])
    + alien(110, 370, .85, (-30, -60), (40, -80)))
add('personas', 'Un equipo de aliens y astronautas de distintos tamaños',
    deco(hill(240, 372, 190, VD), dots(40, 60, CS), zigzag(400, 60, M), star(240, 50, 1.4, VL))
    + astro(110, 370, .7) + alien(200, 370, .9, (-34, -58), (34, -58), B) + astro(290, 370, .82) + alien(370, 370, .72, (-34, -58), (34, -58), C))
add('accesos', 'Un astronauta reparte las llaves de acceso a su equipo',
    deco(dots(400, 330, VL), zigzag(40, 60, M), star(420, 80, 1.3, CS), tri(60, 370, 70, V))
    + key(300, 130, M, 1.1, -12) + key(380, 190, C, 1, 10) + key(310, 250, VL, 1, -4)
    + line('M200 200C240 170 260 150 290 140M200 210C260 210 320 200 360 194M200 220C240 240 270 250 290 250', CS, 3).replace('/>', ' stroke-dasharray="2 10"/>')
    + astro(150, 370, .95, (-30, -60), (50, -130)))
add('paquetes', 'Tres cohetes de distinto tamaño listos para despegar',
    deco(dots(40, 60, CS), zigzag(400, 60, VL), star(240, 40, 1.4, M), line('M40 372H440', VD, 6))
    + rocket(110, 350, .7, VL) + rocket(240, 350, 1, C) + rocket(370, 350, 1.3, V))
add('complementos', 'Al platillo se le suman piezas nuevas: más funciones a tu medida',
    deco(dots(40, 320, VL), zigzag(400, 360, M), star(70, 80, 1.3, CS), star(420, 90, 1.2, VL))
    + saucer(240, 210, 1.1) + ''.join(g(x, y, rect(-24, -24, 48, 48, 12, c) + rect(-4, -14, 8, 28, 3, W) + rect(-14, -4, 28, 8, 3, W)) for x, y, c in [(110, 120, M), (370, 120, C), (130, 320, V), (350, 320, B)])
    + line('M134 136 180 180M346 136 300 180M152 302 190 250M328 302 290 250', CS, 3).replace('/>', ' stroke-dasharray="2 10"/>'))
add('cuenta', 'El platillo sube tu pase de abordaje mientras el T-rex corre hacia la nave',
    beam(330, 110, 90, 240, 400) + saucer(330, 96, 1) + meteor(90, 90, 1.1) + deco(dots(520, 330, CS), zigzag(500, 60, M), star(470, 200, 1.4, VL), star(160, 260, 1.1, M))
    + ticket(330, 250, -10, 1.3) + dino(150, 404, .85), '0 0 620 440')
add('final', 'El T-rex lo logró: va en la cúpula del platillo mirando su teléfono',
    dot(410, 330, 60, VL) + meteor(330, 280, .7) + deco(dots(40, 60, CS), zigzag(40, 360, M), star(400, 70, 1.4, M), star(100, 300, 1.1, VL))
    + g(200, 210, path('M-60-10C-60-110 60-110 60-10Z', CS, ' opacity=".4"') + dino(-6, -8, .62, True))
    + saucer(200, 210, 1.1, False))

# The questions (survey.js)
add('sectores', 'Un planeta lleno de negocios distintos y el platillo en camino',
    deco(dots(40, 300, CS), zigzag(388, 340, VL), star(70, 70, 1.4), star(420, 260, 1.2, M))
    + dot(270, 250, 96, V) + path('M194 194A96 96 0 0 0 184 290C228 284 256 246 194 194Z', VL)
    + store(226, 200, .45) + g(300, 250, rect(0, 0, 46, 36, 4, W) + path('M-4 0H50L23-18Z', C) + rect(17, 16, 12, 20, 2, VD)) + gear(250, 300, 14, M)
    + line('M114 132C150 150 170 170 186 196', CS, 3).replace('/>', ' stroke-dasharray="2 10"/>') + saucer(98, 110, .62))
add('tamano', 'Una gráfica de tripulantes que crece hacia el rayo del platillo',
    beam(340, 96, 70, 130, 330) + saucer(340, 84, .78) + deco(dots(40, 60, VL), zigzag(400, 300, M), star(70, 200, 1.3, CS))
    + ''.join(rect(x, 330 - h, 44, h, 8, c) for x, h, c in [(80, 60, VL), (150, 110, C), (220, 160, B), (290, 210, V)]) + line('M60 332H400', S, 4)
    + astro(102, 268, .42) + astro(172, 218, .42) + astro(242, 168, .42) + astro(312, 118, .42, (-30, -60), (30, -120)))
add('como-vendes', 'Una tienda, un teléfono con carrito y una caja de envío: todas las formas de vender',
    deco(dots(400, 60, CS), zigzag(40, 60, VL), star(240, 40, 1.3, M))
    + store(40, 180, .9) + phone(250, 160, 76, 140, inner=rect(14, 30, 48, 34, 6, VL) + line('M14 80H58M14 92H46', S, 5) + rect(14, 104, 48, 16, 8, M))
    + truck(410, 360, .8))
add('vencimientos', 'Un astronauta revisa en el calendario qué productos vencen pronto',
    deco(dots(40, 60, VL), zigzag(400, 360, M), star(420, 60, 1.3, CS))
    + calendar(250, 90, 150, (1, 6, 10)) + g(420, 260, dot(0, 0, 30, W, ) + '<circle r="30" fill="none" stroke="%s" stroke-width="5"/>' % V + line('M0-16V0L12 8', I, 4))
    + g(300, 320, rect(-20, -40, 40, 60, 6, CS) + path('M-20-40 0-58 20-40Z', C)) + g(360, 330, rect(-26, -24, 52, 44, 14, VL))
    + astro(130, 370, .95, (-30, -60), (70, -150)))
add('pedidos', 'Los pedidos llegan de todos lados a la bandeja de la cocina',
    deco(dots(40, 60, CS), zigzag(400, 60, VL), star(240, 40, 1.3, M), hill(240, 380, 120, VD))
    + bubble(60, 80, 70, 38, V, 2) + bubble(350, 70, 70, 38, M, 2, I, True) + phone(40, 180, 50, 90, inner=dot(25, 40, 9, M), rot=-10) + g(390, 200, rect(0, 0, 60, 76, 6, W, EDGE) + line('M12 18H48M12 32H40M12 46H44', S, 4))
    + line('M130 130 200 220M100 240 190 270M360 120 290 220M390 250 300 270', CS, 3).replace('/>', ' stroke-dasharray="2 10"/>')
    + rect(170, 270, 140, 14, 7, S) + path('M190 270C190 230 290 230 290 270Z', C) + dot(240, 226, 7, M))
add('inventario', 'Un alien cuenta las cajas de su estante con una lista en la mano',
    deco(dots(420, 60, CS), zigzag(40, 60, M), star(60, 200, 1.3, VL))
    + shelf(220, 200, 1) + alien(130, 370, .95, (-30, -60), (50, -90), props=g(42, -122, rect(0, 0, 40, 52, 6, W, EDGE) + line('M8 14H32M8 26H28M8 38H24', S, 4))))
add('agenda', 'Un calendario con citas marcadas, un mensaje y tus clientes',
    deco(dots(40, 320, VL), zigzag(400, 360, M), star(70, 70, 1.3, CS))
    + calendar(150, 80, 180, (0, 3, 5, 9)) + bubble(350, 70, 80, 44, M, 2, I, True)
    + ''.join(dot(x, 340, 22, c) + dot(x, 334, 9, W) + path(f'M{x - 14} 356C{x - 14} 344 {x + 14} 344 {x + 14} 356Z', W) for x, c in [(150, V), (210, C), (270, B), (330, VL)]))
add('produccion', 'Una banda de producción con engranes que saca cajas listas',
    deco(dots(40, 60, CS), zigzag(400, 60, VL), star(240, 50, 1.3, M))
    + gear(150, 150, 40, V) + gear(220, 112, 26, C) + gear(290, 160, 32, VL)
    + rect(50, 270, 380, 20, 10, VD) + ''.join(dot(70 + i * 48, 280, 8, S) for i in range(8))
    + box(110, 244, .9, C, ML) + box(230, 244, .9, B, ML) + box(350, 244, .9, V, ML) + line('M60 340H420', VD, 4))
add('envios', 'Un camión de reparto sigue su ruta marcada hasta el destino',
    deco(dots(400, 330, VL), zigzag(40, 60, M), star(420, 60, 1.3, CS))
    + line('M70 250C120 120 260 220 300 120S380 80 410 110', CS, 4).replace('/>', ' stroke-dasharray="2 12"/>') + pin(410, 110, M, 1.1) + pin(70, 250, VL, .8)
    + truck(250, 360, 1.1))
add('expedientes', 'Una carpeta de expedientes con una cruz médica y la agenda de citas',
    deco(dots(40, 60, CS), zigzag(400, 360, VL), star(420, 70, 1.3, M))
    + folder(70, 160, CS, 1.6, cross(45, 44, M, .9)) + calendar(280, 100, 130, (2, 5))
    + g(250, 300, rect(0, 0, 170, 60, 14, W, EDGE) + line('M14 32H50L62 12 76 50 88 22 98 32H156', V, 5)) + heart(390, 270, 1.2, M))
add('tu-negocio', 'Un alien cuenta a qué se dedica su negocio, con un foco encendido',
    deco(dots(40, 60, VL), zigzag(400, 360, M), star(80, 200, 1.3, CS))
    + thought(250, 100, 170, dot(85, 0, 26, M) + rect(76, 24, 18, 14, 4, S) + line('M85-40V-34M48-22 54-18M122-22 116-18', M, 4))
    + alien(170, 370, .95, (-30, -60), (30, -120)))
add('no-se-vende', 'Lo que no se vendió vuelve a ofrecerse: una prenda sube con su etiqueta al platillo',
    beam(330, 96, 60, 160, 330) + saucer(330, 84, .76) + deco(dots(40, 60, CS), zigzag(40, 360, M), star(430, 250, 1.3, VL))
    + box(110, 330, 1.1, VD, V) + box(170, 330, 1.1, VD, V) + box(140, 278, 1.1, VD, V)
    + shirt(330, 230, 1.1, C, -8) + tag(372, 182, 1.1, M, -16) + line('M180 260C230 240 270 230 300 230', CS, 3).replace('/>', ' stroke-dasharray="2 10"/>'))
add('sitio-web', 'Tu sitio web, con un alien que saluda desde adentro',
    deco(dots(40, 60, CS), zigzag(400, 360, VL), star(420, 60, 1.3, M), hill(240, 380, 150, VD))
    + browser(90, 80, 300, 220, rect(18, 40, 120, 160, 10, VL) + line('M158 60H280M158 84H260M158 108H240', S, 7) + rect(158, 150, 100, 30, 15, M))
    + g(150, 270, alien_head(0, 0, .9) + limb('M26-10 44-40', V, 10) + dot(44, -40, 7, ML)))
add('redes', 'Un teléfono con un video y los corazones, comentarios y vistas que suben',
    deco(dots(40, 320, VL), zigzag(400, 360, M), star(70, 70, 1.3, CS))
    + phone(170, 50, 140, 260, inner=rect(14, 24, 112, 150, 10, VD) + g(70, 100, path('M-12-18 18 0-12 18Z', W)) + line('M18 200H110M18 220H80', S, 6))
    + heart(360, 120, 1.6, VL, 10) + heart(390, 200, 1.1, V, -8) + bubble(80, 140, 64, 36, M, 2, I) + g(90, 260, dot(0, 0, 22, C) + path('M-8-10 10 0-8 10Z', W)))
add('mensajeria', 'Dos teléfonos se mandan mensajes de un lado a otro',
    deco(dots(400, 330, VL), zigzag(40, 60, M), star(240, 40, 1.3, CS))
    + phone(50, 90, 100, 190, inner=bubble(16, 30, 64, 34, V, 2) + bubble(20, 90, 56, 30, M, 1, I, True), rot=-8)
    + phone(330, 90, 100, 190, inner=bubble(16, 40, 60, 30, B, 1) + bubble(20, 100, 60, 34, M, 2, I, True), rot=8)
    + line('M170 150C210 120 260 120 310 150M310 220C260 250 210 250 170 220', CS, 4).replace('/>', ' stroke-dasharray="2 10"/>'))
add('administras', 'Un escritorio con cuaderno, calculadora y laptop: cómo administras hoy',
    deco(dots(40, 60, CS), zigzag(400, 60, VL), star(240, 40, 1.3, M))
    + rect(40, 300, 400, 16, 8, VD) + line('M80 316V380M400 316V380', VD, 10)
    + g(70, 220, rect(0, 0, 90, 80, 8, W, EDGE) + rect(0, 0, 14, 80, 6, V) + line('M26 20H76M26 36H70M26 52H60', S, 5), 1, -6)
    + g(190, 220, rect(0, 0, 60, 80, 10, B) + rect(8, 8, 44, 18, 4, CS) + ''.join(dot(16 + (k % 3) * 14, 40 + (k // 3) * 14, 5, W) for k in range(6)))
    + laptop(280, 210, 130, rect(18, 18, 94, 12, 4, M) + line('M18 44H90M18 58H74', S, 5)))
add('software', 'Una laptop con varias aplicaciones abiertas, cada una por su lado',
    deco(dots(40, 320, VL), zigzag(400, 360, M), star(70, 70, 1.3, CS))
    + laptop(110, 150, 260, '') + ''.join(g(x, y, rect(0, 0, 90, 62, 8, W, EDGE) + rect(0, 0, 90, 14, 8, c) + line('M10 30H70M10 44H54', S, 5), 1, r)
                                        for x, y, c, r in [(130, 172, V, -4), (220, 186, M, 3), (176, 230, C, -2)]))
add('satisfaccion', 'Un astronauta mira un medidor cuya aguja empuja hacia el verde',
    deco(dots(40, 60, VL), zigzag(400, 360, CS), star(420, 80, 1.3, M))
    + '<path d="M190 280A110 110 0 0 1 240 186" fill="none" stroke="%s" stroke-width="30" stroke-linecap="round"/>' % V
    + '<path d="M252 178A110 110 0 0 1 348 178" fill="none" stroke="%s" stroke-width="30" stroke-linecap="round"/>' % CS
    + '<path d="M360 186A110 110 0 0 1 410 280" fill="none" stroke="%s" stroke-width="30" stroke-linecap="round"/>' % M
    + limb('M300 280 376 222', VD, 9) + dot(300, 280, 18, VD) + dot(300, 280, 7, W)
    + astro(110, 370, .9, (-30, -60), (40, -110)))
add('por-que', 'Un alien piensa en voz alta por qué',
    deco(dots(400, 330, CS), zigzag(40, 60, M), star(420, 70, 1.3, VL), tri(400, 370, 80, V))
    + thought(230, 80, 180, dot(56, 0, 10, V) + dot(90, 0, 10, M) + dot(124, 0, 10, C))
    + alien(170, 370, .95, (-30, -60), (24, -112)))
add('te-frena', 'Un astronauta enredado en una maraña de cables',
    deco(dots(40, 60, VL), zigzag(400, 360, M), star(420, 70, 1.3, CS))
    + astro(240, 370, .95, (-50, -70), (50, -70))
    + '<path d="M120 300C180 200 320 380 360 250S200 140 160 230 300 330 340 190 180 120 140 200" fill="none" stroke="%s" stroke-width="7" stroke-linecap="round"/>' % VL)
add('mejorar', 'Un alien levanta una varita y una estrella: lo que más quieres mejorar',
    deco(dots(40, 60, CS), zigzag(400, 360, VL), hill(170, 372, 110, VD))
    + wand(250, 170, 1.2) + star(380, 100, 1.6, CS) + star(420, 200, 1, M)
    + alien(170, 370, .95, (-30, -60), (80, -170)))
add('modulos', 'Piezas de rompecabezas que encajan bajo el platillo',
    beam(240, 92, 70, 200, 330) + saucer(240, 80, .8) + deco(dots(40, 300, VL), zigzag(400, 360, CS), star(70, 90, 1.3, M), star(420, 200, 1.2, VL))
    + piece(210, 260, V) + piece(272, 260, C, 0) + piece(240, 196, M, -14, .9) + piece(310, 170, B, 22, .7))
add('esperas', 'Una flecha en el centro de la diana',
    deco(dots(400, 60, CS), zigzag(40, 360, VL), star(80, 80, 1.3, M), saucer(400, 330, .45, False))
    + ''.join(dot(x, y, r, c) for x, y, r, c in [(240, 200, 100, V), (240, 200, 70, W), (240, 200, 44, VL), (240, 200, 18, M)])
    + dot(90, 250, 34, B) + dot(90, 250, 18, W) + dot(400, 170, 30, C) + dot(400, 170, 14, W)
    + limb('M240 200 330 110', VD, 6) + path('M330 110 352 96 346 118 338 116Z', M))
add('presupuesto', 'Monedas apiladas que suben de a poco hacia el platillo',
    beam(330, 96, 60, 150, 330) + saucer(330, 84, .76) + deco(dots(40, 60, VL), zigzag(40, 360, M), star(420, 250, 1.3, CS))
    + coins(100, 340, 2) + coins(170, 340, 4) + coins(240, 340, 6) + coin(330, 220, 1.3) + coin(340, 150, 1))
add('hasta-donde', 'Un cohete sigue su ruta hacia planetas cada vez más lejos',
    deco(dots(40, 320, VL), zigzag(400, 360, CS), star(240, 40, 1.3, M))
    + line('M90 330C160 260 240 230 300 170S400 90 430 70', CS, 4).replace('/>', ' stroke-dasharray="2 12"/>')
    + dot(190, 250, 22, VL) + dot(300, 170, 32, C) + '<ellipse cx="300" cy="170" rx="50" ry="10" fill="none" stroke="%s" stroke-width="4" transform="rotate(-14 300 170)"/>' % M
    + dot(420, 80, 44, V) + g(110, 320, rocket(0, 0, .6, B), 1, 40))
add('contacto', 'Un alien firma su pase de abordaje',
    deco(dots(40, 60, CS), zigzag(400, 360, VL), star(420, 70, 1.3, M), hill(160, 372, 100, VD))
    + ticket_pen(300, 200) + stamp(410, 330, 1)
    + alien(150, 370, .95, (-30, -60), (80, -110)))

# The signup also shows these elsewhere (articles, industries, welcome back).
for old, new in {'orbit': 'sectores', 'crew': 'tamano', 'channels': 'como-vendes', 'scan': 'elegir', 'beacon': 'sitio-web', 'paper': 'administras',
                 'gauge': 'satisfaccion', 'tangle': 'te-frena', 'puzzle': 'modulos', 'target': 'esperas', 'fleet': 'paquetes', 'aboard': 'final', 'boarding': 'cuenta'}.items():
    REG[old] = REG[new]

REG_OUT.mkdir(parents=True, exist_ok=True)
for name, (box_, label, body) in REG.items():
    (REG_OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box_}" role="img" aria-label="{label}">{body}</svg>\n', encoding='utf-8')
print('registro', len(REG))


OUT.mkdir(parents=True, exist_ok=True)
for name, (box_, label, body) in P.items():
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box_}" role="img" aria-label="{label}">{body}</svg>\n', encoding='utf-8')
    print(name, len(body))
