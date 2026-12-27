from math import atan2, cos, hypot, pi, sin, tau

from mathutils import Vector

import stage
from cut import between, mix
from library import star
from models import lens
from stage import ZERO, block, cylinder, label, lamp, material, mesh, pivot, ring, wire

VINYL = 2.35
HEIGHT = 0.462


def grooves():
    m = material('Grooved lacquer', '111820', 0.296, 0.46, 0.096)
    nodes, links = m.node_tree.nodes, m.node_tree.links
    bsdf = nodes['Principled BSDF'].inputs
    bsdf['Anisotropic'].default_value = 0.88
    tangent = nodes.new('ShaderNodeTangent')
    tangent.direction_type = 'RADIAL'
    tangent.axis = 'Z'
    links.new(tangent.outputs[0], bsdf['Tangent'])
    tex = nodes.new('ShaderNodeTexWave')
    tex.wave_type = 'RINGS'
    tex.rings_direction = 'Z'
    tex.inputs['Scale'].default_value = 13.2
    tex.inputs['Distortion'].default_value = 0.053
    coord = nodes.new('ShaderNodeTexCoord')
    links.new(coord.outputs['Object'], tex.inputs[0])
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.091
    bump.inputs['Distance'].default_value = 0.009
    links.new(tex.outputs['Fac'], bump.inputs['Height'])
    links.new(bump.outputs[0], bsdf['Normal'])
    return m


def album(m):
    root = pivot('Side A')
    cylinder((0, 0, HEIGHT - 0.055), VINYL, 0.11, grooves(), root, r=0.023, n=288)
    for r in (0.777, 0.857, 0.903, 1.35, 1.363, 1.689, 1.702, 2.05, 2.067, 2.279, 2.307):
        ring((0, 0, HEIGHT - 0.0028), r, 0.0063, m.coal, root, n=200, sides=8)
    sticker = material('Vermilion', 'd63116', 0.487, grain=0.42)
    cylinder((0, 0, 0.464), 0.745, 0.013, sticker, root, n=144)
    for r in (0.729, 0.669, 0.65, 0.159):
        ring((0, 0, 0.472), r, 0.0054, m.ivory, root, n=128, sides=7)
    for j in range(40):
        a = tau * j / 40
        star(
            (cos(a) * 0.699, sin(a) * 0.699, 0.472), 0.019 if j % 5 == 0 else 0.009, m.ivory, root, (0, 0, a)
        )
    for i in (-1, 1):
        for j in range(3):
            block(
                (i * (0.4 + 0.012 * j), -0.08 + j * 0.041, 0.473),
                (0.311 - 0.045 * j, 0.008, 0.001),
                m.ivory,
                0,
                root,
            )
    label('OpenWords', (0, 0.292, 0.472), 0.203, m.ivory, root, ZERO)
    label('M O O N     R E C O R D S', (0, 0.416, 0.472), 0.061, m.ivory, root, ZERO)
    label('N o.   1 5 1', (0, -0.266, 0.472), 0.117, m.ivory, root, ZERO)
    label('S I D E    A', (0, -0.398, 0.472), 0.06, m.ivory, root, ZERO)
    for y in (-0.521, 0.521):
        star((0, y, 0.472), 0.069, m.brass, root, ZERO)
    cylinder((0, 0, 0.51), 0.116, 0.102, m.gold, root, r=0.025)
    cylinder((0, 0, 0.563), 0.069, 0.168, m.brass, root, r=0.025)
    return root


def deck(m, tall):
    velvet = material('Forest velvet', '062b32', 0.813, grain=0.41)
    block((0, 0, -0.89), (28, 28, 0.29), velvet)
    case = material('Tomato enamel', 'b52319', 0.242, 0.185, 0.51, grain=0.075)
    inset = material('Burgundy', '74241c', 0.34, grain=0.132)
    block((0.17, 0, -0.31), (8.33, 6.824, 0.763), case, 0.232, steps=12)
    block((0.17, 0, -0.19), (8.34, 6.836, 0.062), m.brass, 0.031)
    block((0.17, 0, 0.064), (7.991, 6.507, 0.075), m.gold, 0.035)
    block((0.17, 0, 0.092), (7.915, 6.432, 0.055), inset, 0.025)
    block((0.17, 0, 0.124), (7.87, 6.384, 0.062), case, 0.029)
    cylinder((0, 0, 0.243), 2.46, 0.176, m.gold, r=0.046, n=192)
    cylinder((0, 0, 0.32), 2.392, 0.089, m.rubber, n=192, r=0.026)
    for i in (-1, 1):
        for j in (-1, 1):
            x, y = i * 3.657 + 0.17, j * 2.943
            cylinder((x, y, 0.172), 0.093, 0.068, m.brass, r=0.016)
            block((x, y, 0.206), (0.116, 0.018, 0.003), m.ink, rot=(0, 0, x * y))
    for j in range(24):
        y = 1.858 - j * 0.127
        block((-3.098, y, 0.154), (0.808, 0.067, 0.027), m.darkred, 0.013)
        block((-3.098, y - 0.011, 0.165), (0.741, 0.032, 0.017), m.rubber, 0.008)
    for i, x in enumerate((-3.04, -2.18)):
        pos = (x, -2.166, 0.211)
        cylinder(pos, 0.356, 0.117, m.brass, r=0.03)
        cylinder((x, pos[1], 0.332), 0.312, 0.182, m.ivory, r=0.035)
        for k in range(15):
            a = pi * (k / 11 - 0.135)
            block(
                (x + 0.459 * cos(a), pos[1] + 0.459 * sin(a), 0.159),
                (0.061 if k % 7 else 0.123, 0.015, 0.006),
                m.brass,
                rot=(0, 0, a),
            )
        angle = (i + 1) * 0.939
        block(
            (x + 0.193 * cos(angle), pos[1] + 0.193 * sin(angle), 0.426),
            (0.194, 0.021, 0.015),
            m.ink,
            rot=(0, 0, angle),
        )
    block((0, 2.757, 0.197), (2.32, 0.507, 0.109), m.gold, 0.04)
    block((0, 2.757, 0.245), (2.188, 0.41, 0.041), m.ink, 0.02)
    label('O P E N W O R D S', (0, 2.757, 0.269), 0.178, m.ivory, rot=ZERO)
    for i in range(5):
        x = (i - 2) * 0.516
        block((x, -2.757, 0.222), (0.482, 0.552, 0.14), m.rubber, 0.065)
        height = 0.267 if i == 2 else 0.337
        block((x, -2.757, height), (0.444, 0.511, 0.184), m.gold if i == 2 else m.ivory, 0.059)
        if i == 2:
            mesh(
                'Play',
                [(-0.084, -0.117, 0), (0.124, 0, 0), (-0.084, 0.117, 0)],
                [(0, 1, 2)],
                m.ink,
                (x, -2.757, height + 0.095),
                None,
            )
        elif i in (1, 3):
            for shift in (-0.06, 0.06):
                s = i - 2
                mesh(
                    'Skip',
                    [(-s * 0.06, -0.106, 0), (s * 0.069, 0, 0), (-s * 0.06, 0.106, 0)],
                    [(0, 1, 2)],
                    m.ink,
                    (x + shift, -2.757, height + 0.095),
                    None,
                )
        else:
            for shift in [0] if i == 0 else [-0.065, 0.065]:
                block((x + shift, -2.757, height + 0.096), (0.175 if i == 0 else 0.058, 0.19, 0.004), m.ink)
    block((2.829, -2.706, 0.17), (1.585, 0.225, 0.079), m.rubber, 0.037)
    for i in range(10):
        block((2.214 + i * 0.137, -2.706, 0.215), (0.081, 0.119, 0.047), m.light if i < 7 else m.coral, 0.021)
    if tall:
        for i in (-1, 1):
            for j in range(3):
                wire(
                    [(x / 5, i * (3.49 + j * 0.327 + 0.23 * cos(x / 7)), -0.713) for x in range(-25, 26)],
                    0.009,
                    m.edge,
                )
            for j in range(11):
                x = j * 0.8 - 4
                star((x, i * (4.585 + 0.23 * cos(x / 1.4)), -0.711), 0.123, m.gold, rot=ZERO)
    else:
        for a in (-1, 1):
            for j in range(2):
                wire(
                    [(a * (4.77 + 0.266 * j + 0.051 * k), k * 0.19, -0.7) for k in range(-23, 24)],
                    0.015,
                    m.gold,
                )


def arm(m):
    x, y = 2.751, 1.968
    cylinder((x, y, 0.303), 0.452, 0.292, m.ink, r=0.062)
    cylinder((x, y, 0.453), 0.361, 0.153, m.gold, r=0.033)
    cylinder((x, y, 0.622), 0.239, 0.263, m.rubber, r=0.048)
    o = pivot('Tonearm', (x, y, 0.793))
    silver = material('Chrome', 'd8e5ef', 0.213, 0.941, 0.192)
    wire([(0.202, 0.643, 0), (-0.646, -2.08, 0), (-1.184, -2.802, 0)], 0.071, silver, o)
    for j, mat in [(0.062, m.ink), (0.133, m.brass), (0.185, m.rubber)]:
        cylinder((0, 0, j), 0.214 - 0.303 * j, 0.128, mat, o, r=0.02)
    block((0.154, 0.49, 0), (0.349, 0.453, 0.341), m.coal, 0.069, o, (0, 0, -0.306))
    block((0.154, 0.49, 0.136), (0.366, 0.074, 0.076), m.brass, 0.032, o, (0, 0, -0.306))
    head = pivot('Cartridge', (-1.138, -2.721, 0), o, (0, 0, -0.637))
    block(ZERO, (0.324, 0.721, 0.237), m.ivory, 0.054, head)
    block((0, -0.204, 0), (0.332, 0.168, 0.249), m.gold, 0.031, head)
    block((0, -0.193, -0.143), (0.239, 0.298, 0.133), m.darkred, 0.029, head)
    for dx in (-0.081, 0.081):
        cylinder((dx, 0.187, 0.118), 0.038, 0.024, m.coal, head, r=0.007, n=16)
    wire([(0, -0.28, -0.162), (0, -0.251, -0.331)], 0.016, m.brass, head)
    wire([(0.1, 0, 0), (0.26, 0, 0.071), (0.398, 0, 0.08)], 0.031, m.gold, head)
    return o


class Player:
    def __init__(self, m, tall):
        self.tall = tall
        stage.ambient('d4deee', 0.391)
        deck(m, tall)
        self.album = album(m)
        self.arm = arm(m)
        self.moving = [self.album, self.arm]
        lamp((-4.67, 4.29, 7.494), ZERO, 623, 'ffe1ac', 3.08, 4.498)
        lamp((4.85, 0.274, 4.918), ZERO, 215, 'ffd6b8', 0.417, 4.232)
        lamp((-4.18, -3.742, 5.6), ZERO, 271, '7fc5f7', 1.383, 2.021)
        lamp((0.8, 4.071, 1.756), ZERO, 119, 'ffe5c9', 3.647, 0.324)

    def disc(self, f, u):
        phase = between(0, 49, f)
        self.album.rotation_euler.z = 0.481 - f * tau / 45
        self.arm.rotation_euler = (-0.032 * between(9, 3, f), 0, 0.054 - 0.07 * phase)
        d = 17.24 - 0.8 * u
        target = (0, 0, HEIGHT)
        diameter = 0.71 + 0.07 * (1 - (1 - u) ** 3) - 0.023 * between(0.54, 1, u)
        stage.camera(
            (0, 0, HEIGHT + d), target, lens(self.tall, d, diameter, VINYL), 0.941, roll=0.07 * phase
        )

    def needle(self, f, u):
        self.album.rotation_euler.z = -0.08 + 1.63 * (1 - u) + 2.12 * (1 - u) ** 2
        self.arm.rotation_euler.z = -0.013 - 0.019 * u
        t = between(0.08, 0.989, u)
        d = 14.53
        target = Vector((1.295, -0.899, 0.593)).lerp(Vector((0, 0, HEIGHT)), t)
        dx, dy = 1.275 * (1 - t) ** 2, 4.031 * (1 - t)
        dz = mix(2.551, d, t)
        pos = target + Vector((dx, -dy, dz))
        end = lens(self.tall, d, 0.695, VINYL)
        stage.camera(pos, target, mix(92 if self.tall else 69, end, t), mix(1.87, 1.175, t))
        cam = stage.scene.camera
        cam.rotation_euler = (atan2(hypot(dx, dy), dz), 0, atan2(1.275 * (1 - t), 4.031))
        cam.rotation_euler.rotate_axis('Z', -0.132 * (1 - t))
