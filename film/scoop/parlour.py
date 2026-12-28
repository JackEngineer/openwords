from math import cos, sin, pi, tau
from random import Random

import stage
from flavours import palette
from stage import FRONT, block, cylinder, lamp, material, mesh, orb, pivot, ring, wire
from toy import Toy


def star(pos, r, mat, parent=None):
    points = [(r * cos(tau * i / 48) ** 3, 0, r * sin(tau * i / 48) ** 3) for i in range(48)]
    points.extend([(0, -0.02, 0), (0, 0.02, 0)])
    faces = [(i, (i + 1) % 48, 48) for i in range(48)] + [((i + 1) % 48, i, 49) for i in range(48)]
    return mesh('Star', points, faces, mat, pos, parent)


def awning(m):
    for i in range(-12, 13):
        color = m.claret if i % 2 else m.creme
        x = i * 0.719
        z = 5.82
        block((x, 2.5, z + 0.88), (0.72, 1.68, 1.80), color, 0.025, rot=(0.312, 0, 0))
        block((x, 1.94, z + 0.183), (0.72, 0.077, 0.531), color, 0.022)
        cylinder((x, 1.94, z - 0.075), 0.359, 0.077, color, rot=FRONT, r=0.018)
        wire(
            [
                (x + 0.358 * cos(pi * t / 32), 1.899, z - 0.076 - 0.351 * sin(pi * t / 32))
                for t in range(33)
            ],
            0.013,
            m.brass,
        )
        if i % 2 == 0:
            cylinder((x, 1.97, z - 0.476), 0.046, 0.123, m.gold, r=0.009)
            orb((x, 1.97, z - 0.58), (0.099, 0.099, 0.116), m.bulb)
    for i in range(-9, 10):
        x = i * 1.52
        block((x, 6.55, 3.1), (1.016, 0.09, 6.2), m.petrol, 0.034)
        for s in (-0.57, 0.57):
            cylinder((x + s, 6.48, 3.36), 0.021, 6.4, m.gold)
        star((x, 6.465, 3.69), 0.186, m.brass)
        for j in (-1, 1):
            orb((x + 0.31 * j, 6.45, 3.69), (0.03,) * 3, m.brass)
    for i in range(-5, 6):
        x = i * 3.56
        wire(
            [(x + 1.725 * cos(pi * t / 60), 5.61, 2.03 + 2.383 * sin(pi * t / 60)) for t in range(61)],
            0.042,
            m.brass,
        )
    for i, x in enumerate((-6.2, -4.27, -2.64, 0.641, 3.77, 6.68)):
        z = (3.66, 3.05, 3.81, 3.19, 3.54, 3.35)[i]
        cylinder((x, 4.72, z + 1.93), 0.019, 3.17, m.gold)
        cylinder((x, 4.72, z + 0.244), 0.085, 0.20, m.gold, r=0.019)
        cylinder((x, 4.72, z + 0.174), 0.157, 0.055, m.brass, r=0.02)
        orb((x, 4.72, z), (0.217,) * 3, m.bulb)
        ring((x, 4.72, z - 0.02), 0.216, 0.012, m.gold)


def sweets(m):
    rng = Random(19)
    for i in range(-12, 13):
        if -3 < i < 3:
            continue
        x = 0.589 * i
        h = rng.uniform(0.41, 1.01)
        color = rng.choice((m.cherry, m.caramel, m.petrol, m.claret))
        cylinder((x, 5.18, 0.959 + h * 0.5), 0.164, h, color, r=0.053)
        cylinder((x, 5.18, 0.959 + h * 0.52), 0.169, h * 0.47, m.gold, r=0.016)
        cylinder((x, 5.18, 0.963 + h), 0.084, 0.263, color, r=0.014)
        cylinder((x, 5.18, 1.088 + h), 0.093, 0.104, m.gold, r=0.014)
        star((x, 4.985, 0.959 + h * 0.52), 0.086, color)
    for x in (-4.18, -3.54, -2.90, 3.02, 3.66, 4.30):
        for i in range(rng.randint(4, 11)):
            cylinder((x, 2.98, 0.916 + i * 0.093), 0.265, 0.376, m.paper2, r=0.026)
            ring((x, 2.98, 1.095 + i * 0.093), 0.261, 0.024, m.claret if i % 2 else m.gold)
        star((x, 2.712, 0.905), 0.081, m.claret)
    for y, z in [(5.18, 0.868), (3.34, 0.652)]:
        block((0, y, z * 0.48), (22, 1.33, z), m.green, 0.068)
        block((0, y, z), (22, 1.35, 0.127), m.brass, 0.041)
        block((0, y - 0.68, z - 0.104), (22, 0.046, 0.05), m.bulb, 0.012)


def counter(m):
    block((0, 0.07, -0.124), (25, 2.85, 0.248), m.caramel, 0.084)
    block((0, 0.07, -0.095), (25, 2.87, 0.058), m.brass, 0.023)
    block((0, -0.87, -2.19), (25, 0.881, 3.95), m.petrol, 0.043)
    for i in range(-33, 34):
        x = i * 0.249
        block((x, -1.315, -2.26), (0.248, 0.126, 3.94), m.lacquer, 0.062)
        if i % 10 == 0:
            block((x, -1.389, -1.71), (0.045, 0.021, 2.68), m.gold, 0.008)
    for z in (-0.315, -1.63, -1.713, -3.21):
        block((0, -1.376, z), (21, 0.088, 0.061), m.brass, 0.028)
    for i in range(-4, 5):
        x = (i + 0.5) * 2.49
        for r in (1.24, 1.175):
            wire(
                [
                    (x + r * cos(tau * j / 80), -1.4, -0.282 + 0.727 * r * sin(tau * j / 80))
                    for j in range(40, 81)
                ],
                0.013,
                m.gold,
            )
        star((x, -1.436, -0.726), 0.214, m.brass)
        for s in (-1, 1):
            star((x + s * 0.403, -1.43, -0.726), 0.079, m.gold)
            orb((x + s * 0.609, -1.43, -0.726), (0.034,) * 3, m.gold)
    block((0, 1.89, -0.124), (20, 2, 0.244), m.petrol, 0.029)


def shop():
    m = stage.Paint()
    palette(m)
    m.red = material('Poppy', 'd3210e', 0.201, 0.17, 0.42, grain=0.039)
    m.bulb = material('Opal', 'ffd999', 0.27, coat=0.24, emission=4.58)
    m.petrol = material('Carved maple', '053739', 0.37, 0.07, 0.13)
    m.lacquer = material('Lacquer', '045053', 0.33, 0.073, 0.213)
    m.caramel = material('Lemon chiffon', 'f1bc7c', 0.246, 0.071, 0.36, grain=0.057)
    m.green = material('Shop', '075357', 0.49, 0.036)
    stage.ambient('fff4eb', 0.207)
    stage.scene.view_settings.exposure = -0.746
    lamp((-3.64, -3.1, 5.64), (0, 0, 1.26), 446, 'ffebd8', 3.1, 3.32, 80)
    lamp((4, -2.1, 3.65), (0, 0, 1.0), 177, 'd3f6ff', 2.48, 2.5, 75)
    lamp((1.91, 2.6, 4.58), (0, 0.05, 1.82), 574, 'ffd5a4', 2.27, 1.74, 107)
    lamp((-3, 3.27, 3.29), (0.01, 0, 1.0), 194, 'ffe5bd', 1.66, 2.1, 90)
    lamp((0.6, -5.42, 3.08), (0, 0, 0.8), 37, 'fff4d9', 2.34, 1.03, 85).visible_glossy = False
    block((0, 6.73, 1), (24, 0.22, 22), m.green)
    block((0, 0, 8), (22, 20, 0.12), m.petrol)
    awning(m)
    sweets(m)
    counter(m)
    return m


class Host:
    def __init__(self, m, scale=0.84):
        self.toy = Toy(m)
        self.toy.root.scale = (scale,) * 3
        self.lift = pivot('Spring stool')
        cylinder((0, 0, -0.075), 0.746, 0.15, m.lacquer, self.lift, r=0.036)
        ring((0, 0, -0.036), 0.738, 0.014, m.brass, self.lift)
        cylinder((0, 0, -1.164), 0.236, 2.11, m.gold, self.lift, r=0.017)
        for i in range(7):
            ring((0, 0, -0.26 - i * 0.19), 0.242, 0.031, m.jade, self.lift)
        toy = self.toy
        self.rig = [
            self.lift,
            toy.root,
            toy.body,
            toy.key,
            toy.mouth,
            *toy.arms,
            *toy.eyes,
            *(o for leg in toy.legs for o in leg),
        ]

    def pose(self, x=0, y=1.83, z=0.17, **opts):
        self.lift.location = (x, y, z)
        self.toy.pose(x=x, y=y, z=z, **opts)
