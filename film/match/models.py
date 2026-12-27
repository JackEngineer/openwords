from math import cos, sin, tau
from random import Random

import stage
from stage import FRONT, ZERO, block, cylinder, mesh, orb, pivot, wire
from library import star


def lens(tall, depth, diameter, radius):
    return 36 * (1 if tall else 9 / 16) * depth * diameter / (2 * radius)


def toy_rig(toy):
    return [
        toy.root,
        toy.body,
        toy.key,
        toy.mouth,
        *toy.eyes,
        *toy.arms,
        *(o for pair in toy.legs for o in pair),
    ]


def lathe(name, profile, mat, origin=ZERO, parent=None, n=144):
    vertices, faces = [], []
    for j, (radius, z) in enumerate(profile):
        for i in range(n):
            a = tau * i / n
            vertices.append((radius * cos(a), radius * sin(a), z))
            if j:
                p, q = j * n + i, j * n + (i + 1) % n
                faces.append((p - n, q - n, q, p))
    return mesh(name, vertices, faces, mat, origin, parent, smooth=True)


def ribbon_sky(m, tall, seed, *, near=False):
    rng = Random(seed)
    midnight = stage.material('Prussian blue', '102743', 0.9, emission=0.32)
    block((0, 9, 0), (70, 0.4, 55), midnight)
    stage.lamp((-3, 4.6, -0.8), (0, 9, -0.34), 2051, '53ddff', 8.5)
    stage.lamp((5.9, 4.8, -6), (4, 9, -3.9), 1632, 'f19aab', 5.3)
    stage.lamp((3.5, 5.8, 4), (3.5, 9, 5.7), 442, '5f72df', 4)
    gold = stage.material('Gilt sky', 'fec78a', 0.42, 0.69, emission=0.34)
    stars = []
    for i in range(325):
        x, y, z = rng.uniform(-11, 11), rng.uniform(2.3, 7), rng.uniform(-10, 10)
        s = rng.uniform(0.009, 0.034)
        if x**2 + z**2 < 8 or (tall and abs(x) > 5.7) or (not tall and abs(z) > 5.7):
            continue
        if i % 6:
            orb((x, y, z), (s,) * 3, m.light if i % 3 else m.spark, n=10)
        else:
            stars.append(star((x, y, z), s * rng.uniform(3.6, 6.2), m.light))
    for i, radius in enumerate((4.5, 4.57, 6.4, 7.9)):
        pts = []
        for j in range(241):
            a = tau * j / 240
            pts.append((cos(a) * radius, 3.6 + i * 0.1, sin(a) * radius + 0.15))
        wire(pts, 0.009 if i == 0 else 0.004, gold)
    for i in range(9):
        x = (-1) ** i * rng.uniform(1.9, 6.1)
        z = rng.uniform(2.4, 6.8)
        y = rng.uniform(-2, 2) if near else rng.uniform(0, 3.1)
        wire([(x, y, z), (x, y, 13)], 0.005, gold)
        s = rng.uniform(0.058, 0.174)
        star((x, y, z), s * 1.37, m.brass)
        orb((x, y, z + s * 1.73), (0.033,) * 3, m.light)
    return stars


def twinkle(stars, t):
    for i, s in enumerate(stars):
        a = 0.76 + 0.32 * sin(i * 2.55 + t * (0.077 + i % 5 * 0.012))
        s.scale = (a, a, a * 1.26)
        s.rotation_euler.y = 0.14 * cos(i + t * 0.078)


def house(m, xyz, width, height, color, roof, lit, seed):
    rng = Random(seed)
    o = pivot('House', xyz, rotation=(0, 0, rng.uniform(-0.28, 0.28)))
    w = width
    block((0, 0, -height / 2), (w, w * 0.93, height), color, 0.027, o, steps=2)
    block((0, 0, -0.035), (w * 1.1, w, 0.093), m.edge, 0.019, o, steps=2)
    if seed % 3:
        for side in (-1, 1):
            block(
                (side * 0.26 * w, 0, 0.21 * w),
                (0.785 * w, 1.09 * w, 0.092 * w),
                roof,
                0.026,
                o,
                (0, side * 0.71, 0),
                steps=2,
            )
        block((0, 0, 0.45 * w), (0.1, 1.14 * w, 0.1), m.edge, 0.03, o, steps=2)
        mesh(
            'Gable',
            [(-w / 2, -0.464 * w, 0), (w / 2, -0.464 * w, 0), (0, -0.464 * w, w * 0.44)],
            [(0, 1, 2)],
            color,
            ZERO,
            o,
        )
        cylinder((0, -w * 0.468, 0.142 * w), w * 0.075, 0.022, lit, o, FRONT, n=16)
    else:
        block((0, 0, 0.1), (w * 0.97, w * 0.95, 0.23), roof, 0.043, o, steps=2)
        block((0.27 * w, 0, 0.27), (0.17, 0.19, 0.35), color, 0.014, o, steps=2)
    for row in range(min(6, int(height / 0.39))):
        for s in (-1, 1):
            x, z = s * w * 0.22, -0.32 - row * 0.41
            glass = lit if rng.random() > 0.3 else m.ink
            block((x, -0.47 * w, z), (w * 0.21, 0.04, 0.21), glass, 0.01, o, steps=2)
            block((x, -0.494 * w, z), (0.014, 0.013, 0.245), color, 0, o)
            block((x, -0.494 * w, z - 0.125), (w * 0.253, 0.054, 0.022), m.gold, 0, o)
    return o
