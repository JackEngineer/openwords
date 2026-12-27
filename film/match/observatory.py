from math import cos, sin, sqrt, tau
from random import Random
from mathutils import Vector

import stage
from cut import between, mix
from models import house, lens, ribbon_sky, toy_rig, twinkle
from stage import SIDE, ZERO, block, cylinder, lamp, material, orb, pivot, wire
from toy import Toy

R = 2.4


def moon_glaze():
    mat = material('Porcelain moon', 'ffdca2', 0.7, emission=0.79, grain=0.24)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    p = nodes['Principled BSDF'].inputs
    tex = nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = 5.6
    tex.inputs['Detail'].default_value = 6
    tex.inputs['Roughness'].default_value = 0.72
    colors = nodes.new('ShaderNodeValToRGB')
    for i, (level, color) in enumerate([(0.34, 'a65d28'), (0.66, 'ffeaab'), (0.49, 'ffc675')]):
        e = colors.color_ramp.elements[i] if i < 2 else colors.color_ramp.elements.new(level)
        e.position = level
        e.color = (*stage.rgb(color), 1)
    links.new(tex.outputs['Fac'], colors.inputs[0])
    for key in ('Base Color', 'Emission Color'):
        links.new(colors.outputs[0], p[key])
    return mat


def relief():
    from math import exp

    rng = Random(151)
    mat = moon_glaze()
    cells = []
    for i in range(240):
        x, z = rng.uniform(-0.94, 0.94), rng.uniform(-0.94, 0.94)
        r = 0.024 + 0.194 * (1 - i / 240) ** 6
        if x * x + z * z > 0.977**2 or any((x - a) ** 2 + (z - b) ** 2 < (k + r) ** 2 for a, b, k in cells):
            continue
        cells.append((x, z, r))
    root = pivot('Moon')
    body = orb(ZERO, (R,) * 3, mat, root, n=392)
    for v in body.data.vertices:
        x, y, z = v.co
        if y > -0.17:
            continue
        d = 0
        for a, b, r in cells:
            if abs(x - a) < r * 1.1 and abs(z - b) < r * 1.1:
                t = sqrt((x - a) ** 2 + (z - b) ** 2) / r
                d += r * (0.091 * exp(-(((t - 0.81) / 0.12) ** 2)) - 0.28 * (1 - between(0.29, 0.75, t)))
        v.co *= 1 + d * between(0.18, 0.56, -y)
    body.data.update()
    return root


def scope(m, parent):
    body = pivot('Telescope', (0, 0, 1.135), parent)
    for x, size, r, mat in [
        (0.36, 1.19, 0.137, m.ink),
        (-0.457, 0.41, 0.069, m.rubber),
        (-0.281, 0.13, 0.102, m.gold),
        (-0.655, 0.081, 0.094, m.brass),
        (-0.131, 0.026, 0.149, m.edge),
        (0.04, 0.11, 0.153, m.gold),
        (0.64, 0.05, 0.146, m.edge),
        (0.849, 0.22, 0.178, m.gold),
        (1.0, 0.11, 0.211, m.brass),
        (1.067, 0.045, 0.167, m.coal),
    ]:
        cylinder((x, 0, 0), r, size, mat, body, SIDE, min(size * 0.15, 0.012))
    orb((1.08, 0, 0), (0.045, 0.148, 0.148), m.blue, body)
    for i in range(3):
        a = tau * i / 3
        wire([(0.41 * cos(a), 0.41 * sin(a), 0), (0, 0, 1.043)], 0.037, m.gold, parent)
        cylinder((0.41 * cos(a), 0.41 * sin(a), 0.021), 0.053, 0.068, m.ink, parent, r=0.019)
    orb((0, 0, 1.051), (0.108,) * 3, m.brass, parent)
    return body


class Observatory:
    def __init__(self, m, tall):
        self.tall = tall
        stage.ambient('7687c4', 0.25)
        self.stars = ribbon_sky(m, tall, 1327)
        self.orb = relief()
        self.toy = Toy(m)
        self.x, self.z = (-0.88, -3.36) if tall else (-3.125, -2.407)
        self.y = -3.33
        self.toy.root.scale = (0.83,) * 3
        x, z, y = self.x, self.z, self.y
        self.stand = pivot('Lookout', (x + 1.247, y - 0.193, z), rotation=(0, 0, 0.188))
        self.scope = scope(m, self.stand)
        self.moving = [self.orb, self.scope, *self.stars, *toy_rig(self.toy)]
        rng = Random(1041)
        roof = material('Azure tiles', '1a475c', 0.32, 0.23, grain=0.16)
        red = material('Tuscan roofs', '872537', 0.43, 0.31)
        honey = material('Lamplit windows', 'ff9b40', 0.42, emission=3.5)
        for i in range(-10, 11):
            h = (-4.75 if tall else -3.59) + rng.uniform(-0.6, 0.59) + 0.18 * abs(i)
            house(
                m,
                (i * 0.949, rng.uniform(0.71, 1.312), h),
                0.907,
                3.6,
                rng.choice([m.green, m.ink, m.blue]),
                red if i % 3 else roof,
                honey,
                i + 10,
            )
        for i in range(-7, 8):
            h = (-4.53 if tall else -3.61) + rng.uniform(-0.32, 0.57) + abs(i) * 0.193
            house(
                m,
                (i * 1.075, -1.43, h),
                1.052,
                3.37,
                rng.choice([m.ink, m.green, m.blue]),
                roof,
                m.light,
                i + 9,
            )
        center = x + 0.51
        block((center, y, z - 0.145), (3.78, 1.55, 0.29), m.green, 0.109)
        block((center, y, z - 0.208), (3.83, 1.587, 0.051), m.brass, 0.023)
        block((center, y, z - 1.933), (3.57, 1.31, 3.41), m.ink, 0.029)
        for i in range(14):
            for j in range(3):
                block(
                    (center - 1.772 + i * 0.27, y - 0.64 - j * 0.235, z - 0.364 - j * 0.211),
                    (0.268, 0.49, 0.112),
                    roof,
                    0.054,
                    rot=(0.732, 0, 0),
                )
        for k in range(5):
            xx = center + 0.68 * (k - 2)
            block((xx, y - 0.673, z - 1.457), (0.42, 0.095, 0.772), honey, 0.046)
            block((xx, y - 0.732, z - 1.457), (0.025, 0.018, 0.787), m.brass)
            block((xx, y - 0.732, z - 1.313), (0.425, 0.018, 0.028), m.brass)
        ice = material('Cloud edge', '5684a2', 0.78, grain=0.29)
        mist = material('Cloud flock', '386383', 0.79, grain=0.28)
        self.clouds = []
        for i, (xx, yy, zz, size) in enumerate(
            [
                (-3.395, -0.837, -1.295, 0.77),
                (3.42, -1.256, 1.16, 0.59),
                (2.772, -0.59, -1.73, 0.611),
                (-2.83, 1.42, 1.89, 0.51),
                (-1.644, 0.2, 5.263, 0.48),
                (2.86, 0.9, 4.47, 0.76),
            ]
        ):
            cloud = pivot('Cloud', (xx, yy, zz))
            self.clouds.append((cloud, xx))
            cloud.scale = (size,) * 3
            flock = ice if i % 2 else mist
            for u, r in [(-1.12, 0.324), (-0.64, 0.61), (-0.01, 0.849), (0.731, 0.49), (1.07, 0.328)]:
                orb((u, u * 0.025, r * 0.68 - 0.243), (r, r * 0.66, r * 0.746), flock, cloud, n=48)
            for u in (-0.57, 0.29, 0.76):
                orb((u, -0.32, -0.04), (0.53, 0.313, 0.294), flock, cloud)
            wire([(-1.45, -0.261, -0.347), (1.39, -0.261, -0.347)], 0.014, m.edge, cloud)
        for side in (-1, 1):
            for j in range(24):
                xx = side * (1.734 + j * 0.047 + (0 if tall else 2.842))
                zz = (-3.6 if tall else -1.98) + j * 0.063 - 0.2 * sin(j * 0.281)
                yy = -6.2 + rng.uniform(-0.44, 0.76)
                r = rng.uniform(0.035, 0.156)
                orb((xx, yy, zz), (r,) * 3, rng.choice([m.ink, m.green, m.light, honey]), n=14)
        self.moving.extend(o for o, _ in self.clouds)
        lamp((-4.6, -2.63, 4.86), (0, 0, 0), 1115, 'ffe6b1', 3.98)
        lamp((3.842, -1.42, 2.01), (0, 0, -1), 432, '88cfff', 2.6)
        target = (x + 0.417, y, z + 0.91)
        lamp((x - 2.2, y - 2.63, z + 3.14), target, 135, 'ffe6bd', 1.98, 2.61)
        lamp((x + 2.55, y - 0.891, z + 1.573), target, 65, 'bce1ff', 0.4, 1.65)
        lamp((x + 0.59, y + 1.849, z + 2.19), target, 505, 'ffc073', 2.07, 0.558)
        lamp((4.668, -3.86, 0.295), (3.99, -1.64, -3), 306, 'eaa26a', 4.4)

    def pose(self, t):
        u = between(-51, -3, t)
        self.orb.rotation_euler = (0.04 * sin(t * 0.023), 0.0016 * t, 0.088 * sin(t * 0.015))
        twinkle(self.stars, t)
        for i, (o, x) in enumerate(self.clouds):
            o.location.x = x + 0.36 * sin(i + t * 0.019)
        self.scope.rotation_euler.y = -0.43 - 0.067 * cos(0.12 * t)
        blink = max(0, 1 - abs(t + 81) / 2.5, 1 - abs(t - 8) / 2.6)
        self.toy.pose(
            y=self.y,
            x=self.x,
            z=self.z,
            tilt=0.038 * cos(t * 0.138),
            nod=-0.07 - u * 0.096 + 0.038 * cos(t * 0.152),
            yaw=0.09 + u * 1.047,
            blink=blink,
            key=0.45 * sin(0.11 * t),
            cheer=0.057,
        )
        self.toy.arms[0].rotation_euler.y += (1 - u) * (1.714 + 0.331 * sin(0.278 * t))
        self.toy.arms[0].rotation_euler.x = -0.19 * (1 - u)
        self.toy.arms[1].rotation_euler.x = 0.544 * u

    def moon(self, f, u):
        self.pose(f)
        diameter = 0.646 - 0.068 * (1 - u) - 0.019 * (1 - u) ** 2
        d = 16.0 - 1.77 * u
        stage.camera((0, -d, 0), ZERO, lens(self.tall, sqrt(d * d - R * R), diameter, R), 0.46, (0, -2.67, 0))

    def night(self, f, u):
        t = f - 112
        self.pose(t)
        pull = between(-58, -1, t) if self.tall else 0
        start = Vector((self.x + 0.417, -9.82 + u * 0.89, self.z + 1.062))
        target = Vector(
            (self.x + (0.247 if self.tall else -1.08), self.y, self.z + (1.55 if self.tall else 0.98))
        )
        pos = start.lerp(Vector((0, -16.08, 0)), pull)
        look = target.lerp(Vector(ZERO), pull)
        final = lens(self.tall, sqrt(16.08**2 - R * R), 0.555, R)
        focal = mix(75 if self.tall else 38, final, pull)
        stage.camera(pos, look, focal, 0.46)
        stage.scene.camera.data.dof.focus_distance = mix(
            (start - Vector((self.x, self.y - 0.32, self.z + 0.91))).length, 13.41, pull
        )
