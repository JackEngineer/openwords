from math import cos, exp, pi, sin, tau
from random import Random

import stage
from cut import between
from library import star
from models import lathe, lens
from stage import ZERO, block, cylinder, label, lamp, material, mesh, orb, pivot, ring, wire

RIM = 1.62
LEVEL = 1.67


def marble(name, dark, light, scale, roughness, grain):
    m = material(name, dark, roughness, grain=grain)
    nodes, links = m.node_tree.nodes, m.node_tree.links
    pattern = nodes.new('ShaderNodeTexNoise')
    pattern.inputs['Scale'].default_value = scale
    pattern.inputs['Detail'].default_value = 5.6
    pattern.inputs['Distortion'].default_value = 0.82
    ramp = nodes.new('ShaderNodeValToRGB')
    for e, color, level in zip(ramp.color_ramp.elements, (dark, light), (0.23, 0.77)):
        e.position = level
        e.color = (*stage.rgb(color), 1)
    links.new(pattern.outputs['Fac'], ramp.inputs[0])
    links.new(ramp.outputs[0], nodes['Principled BSDF'].inputs['Base Color'])
    return m


def rosetta(root, cream, crema):
    for i in range(17):
        k = i / 16
        r = 1.13 - 0.85 * k
        dy = -0.031 + 0.457 * k
        pts = []
        for j in range(240):
            a = tau * j / 240
            x = r * sin(a) ** 3
            y = r * (0.748 * cos(a) - 0.326 * cos(a * 2) - 0.143 * cos(3 * a) - 0.048 * cos(4 * a))
            y += dy - 0.04 * (1 - k) * cos(6 * a)
            x += 0.031 * sin(3 * y + 2 * x) + 0.018 * y + 0.008 * sin(17 * y)
            y += 0.009 * sin(16 * x + 0.84 * y) + 0.034 * sin(5 * x)
            pts.append((x, y, LEVEL - 0.055 + i * 0.00051))
        mesh('Tulip', pts, [tuple(reversed(range(len(pts))))], cream if i % 2 == 0 else crema, ZERO, root)
    stalk = []
    for i in range(50):
        t = i / 49
        y = 0.301 - 1.51 * t
        x = 0.035 * sin(3.09 * y) + 0.014 * y
        width = 0.06 * sin(t * pi) ** 0.53
        stalk.append((x - width, y, LEVEL - 0.045))
        stalk.insert(0, (x + width, y, LEVEL - 0.045))
    mesh('Pour', stalk, [tuple(range(len(stalk)))], cream, ZERO, root)


def latte(m, cup):
    shell = material('Blood orange glaze', 'c32614', 0.17, 0.04, 0.4, grain=0.075)
    china = material('Ivory glaze', 'fff6dc', 0.19, 0.02, 0.41, grain=0.064)
    root = pivot('Porcelain', (0, 0, 0), cup)
    lathe(
        'Cup',
        [
            (0.01, 0.18),
            (0.62, 0.18),
            (0.674, 0.21),
            (0.707, 0.28),
            (0.89, 0.33),
            (1.127, 0.48),
            (1.341, 0.69),
            (1.5, 0.98),
            (1.574, 1.2),
            (1.619, 1.56),
            (1.619, 1.65),
            (1.564, LEVEL),
            (1.46, 1.53),
            (1.387, 1.12),
            (0.1, 0.346),
        ],
        shell,
        parent=root,
    )
    lathe(
        'Lip',
        [
            (1.618, 1.621),
            (1.62, 1.664),
            (1.607, 1.69),
            (1.579, 1.7),
            (1.531, 1.7),
            (1.502, 1.674),
            (1.5, 1.586),
        ],
        china,
        parent=root,
    )
    ring((0, 0, 1.69), 1.602, 0.012, m.brass, root, n=160)
    handle = pivot('Handle', ZERO, root, rotation=(0, 0, -0.451))
    wire(
        [
            (1.574 + 0.623 * cos(t), 0, 1.082 + 0.38 * sin(t))
            for t in [-2.05 + i * 3.64 / 67 for i in range(68)]
        ],
        0.128,
        shell,
        handle,
    )
    for a in (-0.27, 0.287):
        cylinder((2.17, 0, 1.082 + 0.38 * sin(a)), 0.132, 0.052, m.brass, handle, (0, -a * 1.4, 0), 0.009)
    cream = marble('Microfoam', 'efd19a', 'fff9dc', 49, 0.51, 0.32)
    crema = marble('Crema', '632603', 'c06b29', 8.4, 0.432, 0.34)
    espresso = marble('Espresso', '361408', 'a44612', 7, 0.21, 0.13)
    cylinder((0, 0, 1.56), 1.505, 0.106, crema, root, n=196)
    ring((0, 0, 1.597), 1.463, 0.035, espresso, root, n=180)
    froth = pivot('Foam', ZERO, root, rotation=(0, 0, 0.054))
    rosetta(froth, cream, crema)
    rng = Random(157)
    for j in range(8):
        pts = []
        for i in range(81):
            a = j * 2.39 + 0.03 * i
            r = 1.43 - 0.016 * j - 0.026 * sin(3 * a + j)
            pts.append((cos(a) * r, sin(a) * r, 1.607))
        wire(pts, 0.007 + 0.0033 * (j % 3), cream if j % 2 else espresso, froth)
    for i in range(282):
        a = rng.uniform(0, tau)
        r = rng.uniform(1.2, 1.5) if i % 4 else rng.uniform(0.58, 1.43)
        s = 0.003 + rng.random() ** 2 * 0.019
        orb(
            (cos(a) * r, sin(a) * r, 1.612),
            (s, s, s * 0.75),
            rng.choice((crema, espresso, cream)),
            froth,
            n=10,
        )
    return froth


def saucer(m):
    jade = material('Jade ceramic', '114449', 0.185, 0.01, 0.61, grain=0.044)
    lathe(
        'Saucer',
        [
            (0, 0.04),
            (0.84, 0.033),
            (1.34, 0.053),
            (1.765, 0.09),
            (2.104, 0.183),
            (2.24, 0.251),
            (2.258, 0.306),
            (2.22, 0.344),
            (2.113, 0.33),
            (1.825, 0.245),
            (1.63, 0.207),
            (1.27, 0.164),
            (0, 0.161),
        ],
        jade,
    )
    for r, z, tube in [(2.222, 0.337, 0.015), (2.139, 0.334, 0.006), (1.864, 0.264, 0.005)]:
        ring((0, 0, z), r, tube, m.brass, n=192)
    for j in range(42):
        a = tau * j / 42
        star(
            (1.997 * cos(a), 1.997 * sin(a), 0.302),
            0.062 if j % 3 == 0 else 0.026,
            m.brass,
            rot=(0, -0.285, a),
        )


def spoon(m, pos, angle):
    handle = pivot('Teaspoon', pos, rotation=(0, 0, angle))
    shell = lathe(
        'Spoon bowl',
        [
            (0.01, 0.037),
            (0.29, 0.05),
            (0.62, 0.098),
            (0.87, 0.156),
            (1.0, 0.213),
            (0.98, 0.225),
            (0.79, 0.163),
            (0.52, 0.109),
            (0.01, 0.066),
        ],
        m.brass,
        parent=handle,
        n=80,
    )
    shell.scale = (0.273, 0.416, 1)
    block((0, -1.177, 0.19), (0.105, 1.67, 0.066), m.brass, 0.03, handle)
    block((0, -1.72, 0.19), (0.154, 1.58, 0.106), m.ivory, 0.051, handle)
    for j in (-1.02, -1.09, -2.35):
        block((0, j, 0.19), (0.164, 0.031, 0.115), m.brass, 0.013, handle)
    star((0, -2.166, 0.247), 0.057, m.edge, handle, ZERO)


def shortbread(m, pos, angle):
    o = pivot('Butter biscuit', pos, rotation=(0, 0, angle))
    toasted = marble('Baked edges', 'ae5520', 'eeaf53', 11, 0.82, 0.63)
    for i in range(16):
        a = tau * i / 16
        cylinder((0.425 * cos(a), 0.425 * sin(a), 0), 0.121, 0.183, toasted, o, r=0.045, n=24)
    cylinder(ZERO, 0.478, 0.213, toasted, o, r=0.046, n=80)
    ring((0, 0, 0.106), 0.391, 0.015, m.flour, o)
    star((0, 0, 0.108), 0.31, m.darkred, o, ZERO)
    for j in range(12):
        a = tau * j / 12
        orb((0.35 * cos(a), 0.35 * sin(a), 0.104), (0.02, 0.02, 0.013), m.darkred, o, n=12)


class Counter:
    def __init__(self, m, tall):
        self.tall = tall
        stage.ambient('ffe3c6', 0.34)
        rng = Random(42)
        timber = marble('Walnut', '60311a', 'a3542e', 5, 0.47, 0.17)
        plank = pivot('Table', (0, 0, -0.135), rotation=(0, 0, -0.211))
        for i in range(-4, 5):
            block((i * 1.66, 0, 0), (1.648, 18, 0.251), timber, 0.022, plank)
        linen = pivot('Napkin', (-0.085, -0.356, 0.01), rotation=(0, 0, 0.47))
        block(ZERO, (4.461, 13, 0.04), m.paper, 0.017, linen)
        thread = material('Oxford cloth', '386771', 0.84, grain=0.59)
        for side in (-1, 1):
            for j, w in [(1.86, 0.025), (1.938, 0.084), (2.042, 0.028)]:
                block((j * side, 0, 0.021), (w, 13, 0.006), thread, 0, linen)
        saucer(m)
        self.mug = pivot('Latte')
        self.foam = latte(m, self.mug)
        self.moving = [self.mug, self.foam]
        spoon(m, (-2.22, -1.595, 0.043) if tall else (-2.937, 1.176, 0.018), 0.978 if tall else -0.224)
        shortbread(m, (1.087, 2.38, 0.119) if tall else (2.513, 1.256, 0.123), 0.28)
        shortbread(m, (1.773, 2.95, 0.301) if tall else (3.139, 0.985, 0.316), 0.51)
        cloth = material('Coffee skin', '442012', 0.35, grain=0.41)
        for i in range(68):
            x, y = rng.uniform(-4.7, 4.7), rng.uniform(-4.9, 4.9)
            if (
                x * x + y * y < 6.8
                or (x > 0 and y > 0)
                or (x < -1.2 and -2.9 < y < 1.52)
                or (tall and x < 0.98 and (y > 2.73 or -3.31 < y < -1.67))
                or (not tall and x > 2.3 and y < 0.06)
            ):
                continue
            a = pivot(
                'Coffee bean', (x, y, 0.109), rotation=(0, rng.uniform(-0.22, 0.22), rng.uniform(-pi, pi))
            )
            for side in (-1, 1):
                orb((side * 0.04, 0, 0), (0.064, 0.151, 0.065), cloth, a, (0, 0, 0.078 * side), 20)
            wire([(0.012 * sin(k * pi / 5), 0.012 * k, 0.056) for k in range(-9, 10)], 0.006, m.edge, a)
        letter = pivot(
            'Note',
            (-1.462, 3.992, 0.113) if tall else (4.17, -1.537, 0.045),
            rotation=(0, 0, 0.181 if tall else 0.552),
        )
        block(ZERO, (3.55, 1.967, 0.047), m.green, 0.021, letter)
        block((0, 0, 0.026), (3.471, 1.88, 0.017), m.paper, 0.006, letter)
        label('C a f é   d e   L u n e', (0, 0.379, 0.038), 0.227, m.ink, letter, ZERO)
        for k in range(6):
            block((0, -0.074 - k * 0.115, 0.038), (2.706, 0.01, 0.003), m.paper2, 0, letter)
        star((0, 0.674, 0.038), 0.144, m.edge, letter, ZERO)
        lamp((-4.6, 3.6, 6.25), ZERO, 682, 'ffe2ba', 2.44, 3.234)
        lamp((4.917, -1.07, 4.85), ZERO, 206, 'ffe6cf', 1.16, 4.3)
        lamp((-1.32, -3.71, 6.99), (0, 0, 1.6), 156, 'bddeff', 4.4, 1.4)

    def cup(self, f, u):
        d = 13.9 - 1.366 * u
        diameter = 0.646 + 0.064 * u
        stage.camera(
            (0, 0, LEVEL + d),
            (0, 0, LEVEL),
            lens(self.tall, d, diameter, RIM),
            1.156,
            (0, 0, LEVEL - 0.049),
            roll=0.042 * u,
        )
        self.mug.rotation_euler.z = -0.14 * between(0, 19, f) - 0.019 * sin(0.75 * f) * exp(-0.17 * f)
        self.foam.rotation_euler.z = 0.25 - 0.254 * u * u
