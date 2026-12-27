from math import cos, exp, pi, sin, tau
from random import Random

from mathutils import Vector

import stage
from cut import between, mix
from library import star
from models import house, lathe, lens, ribbon_sky, toy_rig, twinkle
from stage import FRONT, ZERO, block, cylinder, lamp, material, mesh, orb, pivot, ring, wire
from toy import Toy

R = 4.8
COUNT = 12
START = 2.064
Y = -0.34


def striped_top(m, parent, mat, radius, height, z, segments):
    for j in range(segments):
        a, b = tau * j / segments, tau * (j + 1) / segments
        pts, faces = [], []
        profile = [(0.996, 0), (1.0, 0.09), (0.681, 0.37), (0.401, 0.64), (0.169, 0.918), (0.026, 1)]
        for u in range(9):
            t = u / 8
            angle = mix(a, b, t)
            for k, (r, h) in enumerate(profile):
                d = r * radius * (1 + 0.013 * sin(pi * t))
                drop = 0.071 * sin(pi * t) if k == 0 else 0
                pts.append((d * cos(angle), d * sin(angle), z + height * (h - drop)))
                if k and u:
                    i = len(pts) - 1
                    faces.append((i - 7, i - 1, i, i - 6))
        mesh('Scallop', pts, faces, m.ivory if j % 2 else mat, ZERO, parent, smooth=True)
    ring((0, 0, z), radius, radius * 0.028, m.gold, parent)
    orb((0, 0, z + height), (radius * 0.089,) * 3, m.brass, parent)


def gondola(m, xyz, mat, ride, lit):
    o = pivot('Cabin', xyz)
    cylinder((0, 0.652, 0), 0.06, 1.4, m.gold, o, FRONT, 0.009)
    cylinder((0, 0, -0.14), 0.032, 0.275, m.brass, o)
    orb(ZERO, (0.103,) * 3, m.brass, o)
    orb((0, -0.084, 0), (0.061,) * 3, lit, o)
    lathe(
        'Basket',
        [
            (0.003, -1.692),
            (0.269, -1.676),
            (0.38, -1.622),
            (0.444, -1.546),
            (0.514, -1.346),
            (0.505, -1.306),
            (0.464, -1.309),
            (0.428, -1.43),
            (0.001, -1.45),
        ],
        mat,
        parent=o,
        n=80,
    )
    cylinder((0, 0, -1.464), 0.44, 0.057, m.ink, o, r=0.017)
    for i in (-1, 1):
        for j in (-1, 1):
            x = 0.435 * i
            wire([(x, 0.185 * j, -1.355), (x, 0.185 * j, -0.512)], 0.026, m.brass, o)
            for z in (-0.566, -1.274):
                cylinder((x, 0.185 * j, z), 0.042, 0.087, m.gold, o, r=0.008, n=20)
    for r, z in [(0.514, -1.322), (0.473, -1.503), (0.375, -1.628)]:
        ring((0, 0, z), r, 0.019, m.brass, o, sides=10)
    for j in range(16):
        a = tau * j / 16
        orb((0.492 * cos(a), 0.492 * sin(a), -1.434), (0.032,) * 3, lit, o, n=14)
    striped_top(m, o, mat, 0.58, 0.255, -0.509, 14)
    cylinder((0, 0, -0.513), 0.568, 0.033, m.flour, o, r=0.013)
    if ride:
        for i in range(18):
            a = tau * i / 18
            orb((0.54 * cos(a), 0.54 * sin(a), -0.53), (0.021,) * 3, lit, o, n=12)
        cylinder((0, -0.498, -1.449), 0.15, 0.054, m.brass, o, FRONT, 0.017)
        cylinder((0, -0.523, -1.449), 0.125, 0.038, m.ink, o, FRONT, 0.016)
        star((0, -0.544, -1.449), 0.11, lit, o)
    return o


def frame(m, lit, green):
    axle = pivot('Wheel')
    for r, tube, mat in [
        (R, 0.09, m.brass),
        (R - 0.319, 0.061, m.gold),
        (R - 0.39, 0.026, m.light),
        (R - 1.229, 0.052, green),
        (1.77, 0.036, m.brass),
        (1.69, 0.029, lit),
    ]:
        ring((0, Y, 0), r, tube, mat, axle, FRONT, n=256)
    ring((0, 0.331, 0), R, 0.12, m.darkred, axle, FRONT, n=216)
    for i in range(COUNT):
        a = START + i * tau / COUNT
        support = pivot('Spoke', ZERO, axle, (0, -a, 0))
        block((R / 2, 0.114, 0), (R + 0.13, 0.31, 0.157), m.red, 0.04, support)
        block((R / 2, -0.101, 0), (R + 0.116, 0.108, 0.117), m.brass, 0.041, support)
        for s in (-1, 1):
            wire([(0.12, -0.139, s * 0.22), (3.54, -0.17, s * 0.31), (R, -0.228, 0)], 0.036, m.gold, support)
            wire(
                [(1.31, -0.241, 0), (3.396, -0.188, s * 0.916), (4.276, -0.21, s * 1.141)],
                0.018,
                m.brass,
                support,
            )
        for x in range(9):
            orb((1.03 + x * 0.432, -0.166, 0), (0.051,) * 3, lit, support, n=12)
        star((3.073 * cos(pi / 12), -0.212, 3.073 * sin(pi / 12)), 0.238, m.light, support)
        for k in range(7):
            a1, a2 = k * tau / COUNT / 7, (k + 0.5) * tau / COUNT / 7
            wire(
                [
                    (R * cos(a1), Y, R * sin(a1)),
                    ((R - 0.319) * cos(a2), Y, (R - 0.319) * sin(a2)),
                    (R * cos(a2 + pi / 84), Y, R * sin(a2 + pi / 84)),
                ],
                0.017,
                m.gold,
                support,
            )
            orb((R * cos(a1), Y - 0.089, R * sin(a1)), (0.053,) * 3, lit, support, n=16)
    for radius, y, mat in [(1.28, -0.408, m.ink), (1.16, -0.568, m.gold), (1.049, -0.672, m.red)]:
        cylinder((0, y, 0), radius, 0.297, mat, axle, FRONT, 0.064, n=112)
    for k in range(16):
        a = tau * k / 16
        orb((0.883 * cos(a), -0.826, 0.883 * sin(a)), (0.038,) * 3, lit, axle, n=16)
    ring((0, -0.817, 0), 0.77, 0.031, m.brass, axle, FRONT)
    for s in (0, pi / 4):
        star((0, -0.839 - s * 0.012, 0), 0.709 if s == 0 else 0.42, lit, axle, (pi / 2, s, 0))
    for i in (-1, 1):
        wire([(i * 3.274, 0.85, -7.454), (0, 0.85, 0)], 0.181, m.green)
        wire([(i * 3.274, 0.644, -7.454), (0, 0.644, 0)], 0.052, m.brass)
        for j in range(23):
            orb((i * 3.274 * j / 22, 0.547, -7.454 * j / 22), (0.051,) * 3, m.light, n=12)
    cylinder((0, 0.515, 0), 0.355, 1.24, m.gold, rot=FRONT, r=0.032)
    return axle


def midway(m, tall, lit, green):
    rng = Random(151)
    for k in range(-10, 11):
        house(
            m,
            (k * 1.262, 2.544, -5.811 + 0.21 * abs(k) + rng.uniform(-1, 0.49)),
            1.19,
            3.291,
            rng.choice([m.ink, m.blue, m.paper2, m.green]),
            m.darkred if k % 2 else m.blue,
            lit,
            217 + k,
        )
    lake = material('Lake', '113442', 0.206, 0.42, 0.316, grain=0.104)
    block((0, 0, -8.312), (33, 32, 0.633), lake, 0.16)
    for _ in range(79):
        x, y = rng.uniform(-9, 9), rng.uniform(-13, -4)
        block(
            (x, y, -7.995),
            (rng.uniform(0.117, 0.557), 0.028, 0.016),
            rng.choice([m.edge, m.blue, m.gold, m.green]),
            0.007,
            steps=2,
        )
    for i in (-1, 1):
        for j in range(3):
            x = i * (3.083 + j * 2.706)
            z = -6.014 + j * 0.81
            o = pivot('Carousel', (x, -1.34 - j * 0.595, z))
            cylinder((0, 0, -1.483), 1.163, 2.872, m.ink, o, r=0.148)
            striped_top(m, o, m.red if j != 1 else green, 1.509, 1.846, -0.153, 14)
            for k in range(14):
                a = tau * k / 14
                orb((1.461 * cos(a), 1.461 * sin(a), -0.171), (0.079,) * 3, lit, o, n=14)
                block(
                    (1.166 * cos(a), 1.166 * sin(a), -1.36),
                    (0.073, 0.311, 1.384),
                    m.light if k % 2 else m.gold,
                    0.034,
                    o,
                    (0, 0, a),
                )
            cylinder((0, 0, 2.055), 0.035, 0.655, m.brass, o)
            mesh('Pennant', [(0, 0, 2.373), (-0.701, 0, 2.222), (0, 0, 2.089)], [(0, 1, 2)], m.red, ZERO, o)
    for top in (True, False):
        side = 1 if top else -1
        base = (6.92 if tall else 4.621) if top else (6.01 if tall else 4.934)
        points = []
        for i in range(-110, 111):
            x = i * 0.118
            z = side * (base + 0.38 * cos(0.5 * x) - 0.061 * x * x)
            y = -3.921 if top else -5.31
            points.append((x, y, z))
            if i % 4 == 0:
                orb((x, y, z - 0.103), (0.071, 0.071, 0.104), lit if i % 8 else m.light, n=16)
                cylinder((x, y, z), 0.047, 0.116, m.gold, n=12)
        wire(points, 0.019, m.ink)


def demitasse(m, parent):
    o = pivot('A cup of moonlight', ZERO, parent)
    lathe(
        'Porcelain',
        [
            (0.002, -0.18),
            (0.117, -0.18),
            (0.145, -0.155),
            (0.191, -0.112),
            (0.239, -0.031),
            (0.265, 0.103),
            (0.263, 0.166),
            (0.259, 0.173),
            (0.238, 0.173),
            (0.236, 0.09),
        ],
        m.ivory,
        parent=o,
        n=72,
    )
    cylinder((0, 0, 0.127), 0.245, 0.035, m.darkred, o, n=72)
    ring((0, 0, 0.166), 0.26, 0.011, m.gold, o)
    grip = pivot('Loop', ZERO, o, (0, 0, -0.471))
    ring((0, 0.305, 0.019), 0.122, 0.036, m.brass, grip, (0, pi / 2, 0))
    badge = [(0, -0.268, 0.021)]
    for i in range(64):
        a = tau * i / 64
        x, z = 0.109 * cos(a) ** 3, 0.023 + 0.112 * sin(a) ** 3
        radius = 0.265 - 0.15 * (0.104 - z) - 0.85 * (0.104 - z) ** 2
        badge.append((x, -((radius * radius - x * x) ** 0.5) - 0.008, z))
    mesh('Red star', badge, [(0, i + 1, 1 + (i + 1) % 64) for i in range(64)], m.coral, ZERO, o)
    return o


class Ferris:
    def __init__(self, m, tall, close):
        self.tall = tall
        stage.ambient('767db3', 0.223)
        lit = material('Fairground', 'ffd28d', 0.25, 0.054, emission=6.19)
        gloss = m.red.node_tree.nodes['Principled BSDF'].inputs
        gloss['Specular IOR Level'].default_value = 0.22
        gloss['Coat Weight'].default_value = 0.16
        gloss['Metallic'].default_value = 0.021
        green = material('Lagoon', '168086', 0.245, 0.263, 0.36, grain=0.145)
        self.stars = ribbon_sky(m, tall, 352)
        self.axle = frame(m, lit, green)
        if not close:
            midway(m, tall, lit, green)
        self.cabins = []
        for i in range(COUNT):
            cabin = gondola(m, (0, -1.008, 0), green if not i % 2 else m.red, i == 0, lit)
            self.cabins.append(cabin)
        self.toy = Toy(m)
        self.toy.root.parent = self.cabins[0]
        self.toy.root.scale = (0.397,) * 3
        self.mug = demitasse(m, self.toy.body)
        self.moving = [self.axle, self.mug, *self.cabins, *toy_rig(self.toy), *self.stars]
        lamp((-4.33, -5.416, 7.28), (0, 0, 0), 726, 'ffcf91', 5.067, 3.54)
        lamp((5.76, -4.877, 2.394), (0, 0, 0), 173, 'ffdac2', 1.313, 5.771)
        lamp((-3.068, -2.216, 2.13), (-2.45, 2.769, 0.651), 490, 'ffe78e', 4.651, 0.871)
        lamp((4.19, 3.344, 2.375), (2.684, -1.36, -0.46), 1107, 'ffa24e', 3.45, 1.76)
        lamp((-8.32, -3.595, -0.866), (0, 0, 0), 767, '77d1ff', 3.26, 4.142)
        lamp((5.931, -3.713, 4.773), (4.2, -1.4, 1.395), 96, 'fff0c8', 1.36, 1.87)
        lamp((1.329, -3.489, -0.936), (3.728, -1.394, 1.575), 71, 'b8eafa', 2.14, 0.967)

    def position(self, t):
        angle = 0.0081 * t + 0.587 * (1 - exp(-0.044 * t))
        self.axle.rotation_euler.y = angle
        twinkle(self.stars, t)
        for i, c in enumerate(self.cabins):
            a = START + i * tau / COUNT - angle
            c.location.x = R * cos(a)
            c.location.z = R * sin(a)
            c.rotation_euler.y = 0.042 * sin(0.124 * t + i * 1.34)
        hi = between(68, 86, t)
        blink = max(0, 1 - abs(t - 76) / 2.5, 1 - abs(t - 122) / 2.6)
        self.toy.pose(
            z=-1.435,
            yaw=-0.174 + hi * 0.258,
            tilt=-0.103 * sin(t * 0.128),
            nod=-0.08 + 0.064 * sin(t * 0.213),
            blink=blink,
            key=t * 0.045,
            squash=1 + 0.017 * cos(t * 0.274),
        )
        self.toy.arms[0].rotation_euler.y = 0.42 + hi * (1.46 + 0.257 * sin(t * 0.315))
        cheers = between(82, 101, t) - 0.603 * between(114, 137, t)
        arm = self.toy.arms[1]
        arm.rotation_euler = (-1.052 - 1.049 * cheers, 0, 0.177)
        arm.scale.z = 1.415
        self.mug.location = arm.matrix_basis @ Vector((0.037, 0, -0.383)) + Vector((-0.134, -0.304, 0.028))
        self.mug.rotation_euler.x = 0.14
        self.toy.mouth.scale.z = 1.11 + 0.415 * hi
        return self.cabins[0].location + Vector((0, -0.13, -1.008))

    def wheel(self, f, u):
        target = self.position(f)
        d = 27.2
        p = between(0.46, 1.046, u)
        pos = Vector((0, Y - d + 1.42 * u, 0)).lerp(target + Vector((0.995, -9.54, -0.668)), p)
        dest = Vector(ZERO).lerp(target, p)
        stage.camera(
            pos,
            dest,
            mix(lens(self.tall, d, 0.695, R + 0.047), 80 if self.tall else 51, p),
            mix(1.021, 0.76, p),
            roll=0.021 * sin(pi * u),
        )
        stage.scene.camera.data.dof.focus_distance = (pos - dest).length - mix(0.53, 0.1, p)

    def ride(self, f, u):
        target = self.position(f + 63)
        pos = target + Vector((0.154 - 0.502 * u, -4.641 + 1.213 * u, -0.298 + 0.613 * u))
        focal = 97 if self.tall else 71
        stage.camera(pos, target, focal, 0.89, target + Vector((0, -0.115, -0.035)), roll=0.037 * cos(pi * u))
