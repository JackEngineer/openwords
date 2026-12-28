from math import cos, sin, pi, tau
from random import Random

from board import PRICES
from mathutils import Vector, noise
from stage import (
    ZERO,
    block,
    cylinder,
    label,
    material,
    mesh,
    orb,
    pivot,
    ring,
    rgb,
    wire,
)


def pigment(name, tones):
    mat = material(name, tones[1], 0.49, coat=0.07)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    surf = nodes['Principled BSDF'].inputs
    coord = nodes.new('ShaderNodeTexCoord')
    cloud = nodes.new('ShaderNodeTexNoise')
    cloud.inputs['Scale'].default_value = 3.8
    cloud.inputs['Detail'].default_value = 6
    cloud.inputs['Roughness'].default_value = 0.64
    cloud.inputs['Distortion'].default_value = 1.9
    links.new(coord.outputs['Generated'], cloud.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements.new(0.52)
    for stop, point, color in zip(ramp.color_ramp.elements, (0.31, 0.52, 0.68), tones):
        stop.position = point
        stop.color = (*rgb(color), 1)
    links.new(cloud.outputs['Fac'], ramp.inputs[0])
    links.new(ramp.outputs[0], surf['Base Color'])
    tex = nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = 55
    tex.inputs['Detail'].default_value = 4.5
    tex.inputs['Roughness'].default_value = 0.68
    links.new(coord.outputs['Object'], tex.inputs['Vector'])
    frost = nodes.new('ShaderNodeBump')
    frost.inputs['Strength'].default_value = 0.41
    frost.inputs['Distance'].default_value = 0.014
    links.new(tex.outputs['Fac'], frost.inputs['Height'])
    links.new(frost.outputs[0], surf['Normal'])
    return mat


def palette(m):
    m.berry = pigment('Strawberry ripple', ('b31634', 'fa6c82', 'ffc2bb'))
    m.milk = pigment('Milk', ('cc8448', 'ffdda1', 'fff9da'))
    m.cherry = material('Cherry', 'b70418', 0.19, coat=0.53)
    m.leaf = material('Mint leaf', '5b9939', 0.48)
    m.stem = material('Cherry stem', '5a461b', 0.4)
    m.claret = material('Cherry blossom', 'dd2748', 0.28, 0.03, 0.18, grain=0.07)
    m.creme = material('Custard', 'fff0ce', 0.37, coat=0.09, grain=0.26)
    m.jade = material('Menu', '064047', 0.36, 0.12, 0.26)
    m.chip = material('Chocolate', '6b2816', 0.38, coat=0.23)
    m.confetti = [m.creme, m.chip, m.claret, m.berry, m.brass, m.creme]


def cherry(parent, m):
    joint = pivot('Maraschino', (0, 0, 0.455), parent, (0, -0.27, 0))
    orb((0, 0, 0.098), (0.138, 0.134, 0.13), m.cherry, joint, n=40)
    wire(
        [(0.145 * t * t - 0.109 * t, 0.02 * t, 0.20 + 0.30 * t) for t in [i / 24 for i in range(25)]],
        0.009,
        m.stem,
        joint,
    )
    verts = []
    faces = []
    for j in range(18):
        t = j / 17
        x = 0.025 + 0.25 * t
        for z in (-1, 0, 1):
            w = sin(pi * t) ** 0.73
            verts.append(
                (x, 0.057 * z * w, 0.335 + 0.067 * t + 0.045 * w + 0.054 * z * w - 0.021 * abs(z) * w)
            )
        if j:
            for i in (0, 1):
                k = (j - 1) * 3 + i
                faces.append((k, k + 3, k + 4, k + 1))
    mesh('Leaf', verts, faces, m.leaf, (-0.038, 0, 0), joint, smooth=True)


def scoop(m, parent, pos, seed, top, dairy=False):
    rng = Random(seed)
    food = pivot('Ice cream', pos, parent)
    color = m.milk if dairy else m.berry
    offset = Vector([rng.uniform(0, 23) for _ in range(3)])

    def surface(a, b):
        point = Vector((cos(b) * cos(a), cos(b) * sin(a), sin(b)))
        grain = noise.fractal(point * 3 + offset, 0.72, 2.1, 4)
        edge = max(0, 1 - abs(b + 0.46) * 4.3) ** 1.4
        groove = sin(51 * b + 0.85 * sin(a * 5 + b * 10) + grain * 4 + seed) * 0.004 * max(0, cos(b))
        r = 0.507 + grain * 0.037 + edge * 0.052 + groove
        return point * r

    verts, faces = [], []
    n, rows = 132, 77
    for j in range(rows + 1):
        for i in range(n):
            a, b = tau * i / n, pi * (j / rows - 0.5)
            verts.append(surface(a, b))
            if j:
                p = (j - 1) * n + i
                q = (j - 1) * n + (i + 1) % n
                faces.append((p, q, q + n, p + n))
    mesh('Gelato', verts, faces, color, ZERO, food, smooth=True)
    for i in range(26):
        a = tau * i / 26
        x, y, z = surface(a, rng.uniform(-0.65, -0.42))
        r = rng.uniform(0.056, 0.103)
        orb((x * 0.954, y * 0.954, z), (r * 0.83, r, r * 0.74), color, food, (0, 0, a), 14)
    for _ in range(36):
        a, b = rng.uniform(-pi - 0.1, 0.2), rng.uniform(-0.28, 1.25 if top else 0.80)
        at = surface(a, b)
        u = Vector((-sin(a), cos(a), 0))
        v = at.normalized().cross(u)
        g = rng.uniform(0, pi)
        tangent = cos(g) * u + sin(g) * v
        length = rng.uniform(0.021, 0.049)
        orb(
            at * 1.012,
            (length, 0.012, 0.013),
            rng.choice(m.confetti),
            food,
            tangent.to_track_quat('X', 'Y').to_euler(),
            12,
        )
    if top:
        cherry(food, m)
    return food


def shell(m, parent, height=0.86, radius=0.606):
    n = 120
    verts, faces = [], []
    profile = [
        (0.76, 0.012),
        (0.80, 0.04),
        (0.806, 0.082),
        (0.988, 0.934),
        (0.986, 0.986),
        (0.94, 0.986),
        (0.75, 0.13),
    ]
    for j, (r, z) in enumerate(profile):
        for i in range(n):
            a = tau * i / n
            verts.append((radius * r * cos(a), radius * r * sin(a), z * height))
            if j:
                p = (j - 1) * n + i
                q = (j - 1) * n + (i + 1) % n
                faces.append((p, q, q + n, p + n))
    o = mesh('Candy stripe', verts, faces, m.creme, ZERO, parent, smooth=True)
    o.data.materials.append(m.claret)
    for i, p in enumerate(o.data.polygons):
        p.material_index = (i // 5) % 2 if i < 3 * n else 0
    for r, z, tube, color in [
        (radius * 0.79, 0.045, 0.034, m.gold),
        (radius, 0.969, 0.038, m.creme),
        (radius * 0.988, 0.925, 0.012, m.gold),
        (radius * 0.966, 0.846, 0.012, m.creme),
    ]:
        ring((0, 0, z * height), r, tube, color, parent, n=96)
    cylinder((0, 0, 0.056), radius * 0.77, 0.082, m.creme, parent, r=0.016)


def tag(m, root, price, w=1.04):
    sign = pivot('Price', (0, -0.569, 0.436), root, (-0.115, 0, 0))
    block((0, 0, 0), (w, 0.146, 0.508), m.brass, 0.066, sign, steps=9)
    block((0, -0.016, 0), (w - 0.035, 0.149, 0.473), m.jade, 0.067, sign, steps=9)
    label('¥', (-0.246 if price == 18 else -0.16, -0.096, -0.014), 0.296, m.spark, sign)
    label(str(price), (0.099, -0.096, 0.0), 0.438, m.spark, sign, space=0.952)
    for s in (-1, 1):
        orb((s * (w * 0.5 - 0.062), -0.093, 0), (0.015,) * 3, m.gold, sign, n=14)


class Sundae:
    def __init__(self, m, count):
        self.root = pivot(f'{count} scoops')
        shell(m, self.root)
        tag(m, self.root, PRICES[count])
        self.balls = []
        for i in range(count):
            pos = (0.058 * sin(i * 4.2), 0, 1.032 + 0.788 * i)
            ball = scoop(m, self.root, pos, 27 * count + i, i == count - 1, i == 1)
            self.balls.append((ball, pos))

    def settle(self, x, y=0, z=0, yaw=0, hit=-100, sway=0):
        from math import exp

        self.root.location = (x, y, z)
        self.root.rotation_euler.z = yaw
        for i, (ball, (u, _, w)) in enumerate(self.balls):
            t = max(0, hit - i * 0.9)
            wobble = sin(1.05 * t) * exp(-0.219 * t)
            ball.location = (u + sway * (i + 1) ** 1.2 * 0.022, 0, w - wobble * 0.097 * (i + 1))
            ball.scale = (1 + wobble * 0.047, 1 + wobble * 0.047, 1 - wobble * 0.109)
            ball.rotation_euler.y = 0.046 * sway * (i + 1) + 0.053 * wobble

    @property
    def rig(self):
        return [self.root, *(o for o, _ in self.balls)]
