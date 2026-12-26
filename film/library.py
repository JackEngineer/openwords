import random
from math import cos, sin, tau

from stage import FRONT, ZERO, ambient, block, cylinder, label, lamp, mesh, orb, pivot, ring, wire


def star(xyz, radius, mat, parent=None, rot=FRONT):
    pts = []
    for i in range(48):
        t = tau * i / 48
        pts.append((radius * cos(t) ** 3, radius * sin(t) ** 3, 0))
    return mesh("Spark", pts, [tuple(range(len(pts)))], mat, xyz, parent, rot)


def book(m, xyz, w, h, color, title='', angle=0, seed=0, depth=3.1, details=True):
    o = pivot("Volume", xyz, rotation=(0, 0, angle))
    rng = random.Random(seed)
    cover = min(0.098, h * 0.13)
    z = -h / 2
    y = -depth / 2
    for i in (-1, 1):
        block((0, 0, z + i * (h - cover) / 2), (w, depth, cover), color, cover * 0.38, o)
        block((0, 0, z + i * (h * 0.5 - cover)), (w - 0.09, depth - 0.095, 0.019), m.edge, 0.007, o)
    block((0, 0.04, z), (w - 0.16, depth - 0.22, h - 2 * cover), m.paper, 0.025, o)
    if details:
        for i in range(int(h * 27)):
            block(
                (0, 0.04, -cover - rng.random() * (h - 2 * cover)),
                (w - 0.154, depth - 0.221, rng.uniform(0.003, 0.015)),
                m.paper2,
                0,
                o,
            )
    block((0, y + 0.045, z), (w - 0.045, 0.31, h - 0.012), color, min(0.148, h * 0.22), o, steps=8)
    for i in (-1, 1):
        for j, r in [(0, 0.027), (0.08, 0.013), (0.32, 0.037), (0.376, 0.009)]:
            block((i * (w / 2 - 0.29 - j), y + 0.041, z), (r, 0.326, h - 0.03), m.edge, 0.005, o)
        if details:
            star((i * (w / 2 - 0.49), y - 0.123, z), h * 0.106, m.brass, o)
            for a in [0, 0.037]:
                wire(
                    [(i * (w / 2 - 0.18), y + 0.18 + a, -0.002), (i * (w / 2 - 0.18), -y - 0.18 - a, -0.002)],
                    0.005,
                    m.edge,
                    o,
                )
    if title:
        label(title, (0, y - 0.115, z), min(h * 0.31, w / len(title) * 1.18), m.brass, o, space=1.35)
        for i in (-1, 1):
            block((0, y - 0.114, z + i * h * 0.253), (w - 1.61, 0.004, 0.009), m.edge, 0, o)
    return o


def shelves(m, day, portrait=False):
    rng = random.Random(101)
    palette = (
        (m.ink, m.blue, m.green, m.darkred, m.ink) if not day else (m.flour, m.paper, m.coral, m.green, m.flour)
    )
    for i in range(2):
        x = -27
        while x < 27:
            w = rng.uniform(0.33, 1.32)
            h = rng.uniform(8, 17)
            y = 9 + i * 3.0 + rng.uniform(-0.28, 0.35)
            o = pivot("Stacks", (x, y, -11.5 + h / 2), rotation=(0, 0, rng.uniform(-0.12, 0.12)))
            block(ZERO, (w, 2, h), rng.choice(palette), 0.1, o, steps=3)
            for s in (-1, 1):
                for a in [0.28, 0.51, 1.81, 1.94, 2.84]:
                    block((0, 0, s * (h / 2 - a)), (w + 0.005, 2.018, 0.064), m.edge, 0.029, o, steps=2)
            x += w + 0.047
    for i in range(33):
        x = rng.uniform(-15, 15)
        h = rng.uniform(0.08, 0.91)
        height = 20 if portrait else 8
        cylinder((x, 6.15, 1.1 + height / 2), 0.017, height, m.gold)
        orb((x, 6.15, rng.uniform(-5.2, 5.1)), (0.044, 0.044, h * 0.13), m.light)
    if portrait:
        block((0, 9.5, -11.86), (56, 4.1, 0.74), m.green, 0.18)
        for i in range(40):
            x, z = rng.uniform(-11, 11), rng.uniform(5.36, 14)
            star((x, 6.02, z), rng.uniform(0.028, 0.144), m.light)
    block((0, 17, 0), (90, 1, 70), m.ivory if day else m.ink)


def gear(m, xyz, outer, teeth, parent):
    o = pivot("Oscillator", xyz, parent)
    ring(ZERO, outer * 0.94, outer * 0.055, m.gold, o, FRONT)
    ring(ZERO, outer * 0.84, outer * 0.018, m.edge, o, FRONT)
    cylinder(ZERO, outer * 0.17, 0.19, m.gold, o, FRONT, 0.02)
    cylinder((0, -0.12, 0), outer * 0.097, 0.19, m.ink, o, FRONT, 0.02)
    for i in range(6):
        r = tau * i / 6
        block(
            (0.51 * outer * cos(r), 0, 0.51 * outer * sin(r)),
            (outer * 0.85, 0.092, outer * 0.069),
            m.gold,
            0.024,
            o,
            (0, -r, 0),
            2,
        )
    for i in range(teeth):
        a = tau * i / teeth
        block(
            (outer * cos(a), 0, outer * sin(a)),
            (0.21, 0.105, outer * 2.95 / teeth),
            m.gold,
            0.014,
            o,
            (0, -a, 0),
            2,
        )
    return o


def clock(m, xyz, scale, day):
    o = pivot("Chronometer", xyz)
    o.scale = (scale,) * 3
    dial = m.ivory if day else m.ink
    printmat = m.ink if day else m.brass
    cylinder((0, 0.27, 0), 4.34, 0.37, m.gold, o, FRONT, 0.076, 160)
    cylinder((0, 0.057, 0), 4.22, 0.154, dial, o, FRONT, 0.036, 160)
    for radius, tube, surface in [
        (4.29, 0.063, m.gold),
        (4.13, 0.035, m.light),
        (3.91, 0.016, m.gold),
        (3.57, 0.028, m.edge),
        (2.86, 0.023, m.edge),
        (2.8, 0.013, m.edge),
        (2.2, 0.019, m.gold),
    ]:
        ring((0, -0.031, 0), radius, tube, surface, o, FRONT, 160)
    for i in range(120):
        a = tau * i / 120
        big = i % 10 == 0
        radius = 3.75 if big else 3.83
        block(
            (sin(a) * radius, -0.04, cos(a) * radius),
            (0.066 if big else 0.023, 0.047, 0.27 if big else 0.115),
            printmat,
            0.009,
            o,
            (0, a, 0),
            2,
        )
        if big:
            label(str(i // 10 or 12), (sin(a) * 3.22, -0.044, cos(a) * 3.22), 0.424, printmat, o)
            star((sin(a) * 2.54, -0.057, cos(a) * 2.54), 0.119, printmat, o)
    cog1 = gear(m, (-0.68, -0.19, 0.5), 1.06, 30, o)
    cog2 = gear(m, (1.11, -0.194, 0.77), 0.65, 18, o)
    cog3 = gear(m, (0.51, -0.198, -0.95), 0.731, 20, o)
    hand = pivot("Seconds", (0, -0.42, 0), o)
    block((0, 0, 1.31), (0.045, 0.066, 4.3), m.red, 0.02, hand)
    ring((0, 0, -0.87), 0.195, 0.045, m.red, hand, FRONT)
    cylinder((0, 0, 0), 0.224, 0.18, m.gold, hand, FRONT, 0.032)
    cylinder((0, -0.102, 0), 0.136, 0.067, m.red, hand, FRONT, 0.029)
    return cog1, cog2, cog3, hand


def bridge(m, day):
    for i, side in enumerate((-1, 1)):
        edge = 0 if side < 0 else 5.7
        x = edge + side * 5.1
        book(
            m,
            (x, 0, 0),
            10.2,
            0.875,
            m.green if side < 0 else m.coral,
            'O P E N W O R D S' if side < 0 else "001    /    COYOTE TIME",
            seed=i,
        )
        book(
            m,
            (x + side * 0.37, 0, -0.875),
            10.55,
            1.01,
            m.darkred if side < 0 else m.blue,
            "THE ART OF PLAY",
            0.047 * side,
            5,
            3.25,
        )
        book(m, (x + side * 0.67, 0, -1.885), 11.16, 0.71, m.flour, '', -0.075 * side, 12, 3.44)
        for j in range(6):
            book(
                m,
                (x + side * (0.7 + 0.3 * sin(j * 4)), 0, -2.595 - 1.23 * j),
                10.64,
                1.23,
                [m.blue, m.ink, m.green, m.coral][(j + i) % 4],
                '',
                0.09 * sin(j * 11),
                42 + j,
                3.28,
                False,
            )
        for j in range(13):
            p = edge + side * (0.23 + j * 0.18)
            block((p, -1.14, 0.002), (0.023, 0.345 if j % 4 == 0 else 0.151, 0.006), m.brass, 0.002)
        for a in (0.12, 0.155):
            block((x, 1.55 - a, 0.003), (9.8, 0.009, 0.006), m.edge)
            block((x, -1.55 + a, 0.003), (9.8, 0.009, 0.006), m.edge)
        for j in range(5):
            star((edge + side * (0.44 + j * 1.23), 1, 0.007), 0.084, m.brass, None, ZERO)
    for x in (-7.8, 9.35):
        for y in (-1.23, 1.23):
            cylinder((x, y, 0.8), 0.053, 1.6, m.gold, r=0.017)
            for z, r in [(0.09, 0.148), (0.203, 0.098), (1.6, 0.093)]:
                cylinder((x, y, z), r, 0.15, m.gold, r=0.014)
            orb((x, y, 1.79), (0.135,) * 3, m.light)
    return clock(m, (2.35, 4.49, 0.69), 1.11, day)


def lights(day=False):
    if day:
        ambient("ffe6cc", 0.34)
        lamp((-2, -4, 8), (1, 0, 1), 884, "ffebce", 5, 1.5)
        lamp((8, 1.9, 5), (6, -1, 1), 1050, "ffe6af", 5)
        lamp((2, 3, 6), (2, 8, 3), 1280, "ffe8b3", 7)
        lamp((8, -5, 4), (4, 0, 1), 217, "acdfff", 1.1, 4)
    else:
        ambient("9cc1dc", 0.25)
        lamp((-4, -4, 6), (-2, 0, 1), 595, "ffe3be", 5, 2.5)
        lamp((3, -5, 2.8), (0, 0, 1), 310, "b6dcff", 1.25, 5)
        lamp((5, 1.9, 6), (3, 0, 1), 946, "ffcd91", 3)
        lamp((-4, 3.3, 5), (0, 0, 1), 1030, "ffa55c", 3, 2)
        lamp((0, 2.4, 4), (1, 8, 0), 255, "73bfff", 5)
    lamp((-7, 4, 0), (-7, 8, 3), 550, "ffb34b", 2, 4)
    lamp((9, 4.5, 0), (8, 9, 2), 730, "ff9f4a", 1, 4)
