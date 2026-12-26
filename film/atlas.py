import random
from math import cos, pi, sin, tau
from pathlib import Path

import bpy
import stage
from cut import between, clamp, mix
from library import book, gear, star
from shots import blink
from stage import ZERO, ambient, block, camera, cylinder, lamp, material, mesh, pivot, ring, wire
from toy import Toy

PRESS = Path(__file__).resolve().parent / 'dist' / 'press'


def stock(file):
    mat = material(file, 'fff4e2', 0.69, grain=0.18)
    surface = mat.node_tree
    pic = surface.nodes.new('ShaderNodeTexImage')
    pic.image = bpy.data.images.load(str(PRESS / file))
    pic.image.pack()
    inputs = surface.nodes.get('Principled BSDF').inputs
    surface.links.new(pic.outputs['Color'], inputs['Base Color'])
    inputs['Specular IOR Level'].default_value = 0.18
    return mat


def sheet(parent, mat, w, h, point, n=45):
    verts = []
    faces = []
    coords = []
    for i in range(n + 1):
        for j in (0, 1):
            u = i / n
            x, z = point(u, w)
            verts.append((x, h * (j - 0.5), z))
            coords.append((u, j))
        k = i * 2
        if i:
            faces.append((k - 2, k, k + 1, k - 1))
    o = mesh("Leaf", verts, faces, mat, ZERO, parent, smooth=True)
    uv = o.data.uv_layers.new()
    for loop in o.data.loops:
        uv.data[loop.index].uv = coords[loop.vertex_index]
    return o


def spread(m):
    for s in (-1, 1):
        block((s * 2.25, 0, 0.109), (4.55, 6.251, 0.184), m.coral, 0.066)
        block((s * 2.22, 0, 0.214), (4.36, 6.047, 0.037), m.gold, 0.014)
        block((s * 2.191, 0, 0.329), (4.327, 5.981, 0.206), m.paper, 0.042)
        for p in range(27):
            file = 'right.png' if s > 0 else 'left.png'
            surface = stock(file) if p == 26 else m.paper2 if p % 4 == 1 else m.paper

            def profile(u, w):
                t = u if s > 0 else 1 - u
                return (
                    s * t * w,
                    0.436
                    + 0.0084 * p
                    + (0.014 * p) * (1 - t**0.42 - (1 - t) ** 4)
                    + 0.44 * (1 - (1 - t) ** 6) * (1 - 0.42 * t) * p / 26,
                )

            sheet(None, surface, 4.32 - 0.0059 * p, 5.991, profile)
        block((s * 2.167, 0, 0.53), (4.19, 5.96, 0.194), m.paper, 0.016)
    cylinder((0, 0, 0.218), 0.224, 6.22, m.darkred, rot=(pi / 2, 0, 0), r=0.045)
    wire([(0, -3.067, 0.54), (0, -3.22, 0.224), (-0.34, -3.55, 0.046), (-0.921, -3.66, 0.037)], 0.041, m.coral)
    star((-0.914, -3.633, 0.041), 0.196, m.gold, None, ZERO)


def tray(m, portrait):
    block((0, -4, -0.42), (76, 198 if portrait else 68, 0.84), m.ink, 0.27)
    for r, w in [
        (6.781, 0.012),
        (6.861, 0.004),
        (7.131, 0.008),
        (9.35, 0.008),
        (9.398, 0.007),
        (9.712, 0.017),
        (9.796, 0.007),
    ]:
        ring((0, 0.019, 0), r, w, m.edge, n=288, sides=5)
    for i in range(180):
        t = i * tau / 180
        block(
            (6.993 * cos(t), 6.993 * sin(t), 0.001),
            (0.192 if i % 5 == 0 else 0.073, 0.014, 0.005),
            m.edge,
            0,
            None,
            (0, 0, t),
        )
        if i % 5 == 0:
            star((9.546 * cos(t), 9.546 * sin(t), 0.011), 0.126, m.edge, None, ZERO)
    gear(m, (-6.24, 1.92, 0.244), 1.128, 36, None).rotation_euler.x = -pi / 2
    gear(m, (-5.41, 3.706, 0.244), 0.742, 24, None).rotation_euler.x = -pi / 2
    gear(m, (6.61, -3.32, 0.25), 1.17, 36, None).rotation_euler.x = -pi / 2
    gear(m, (7.061, -1.486, 0.25), 0.595, 19, None).rotation_euler.x = -pi / 2
    book(m, (6.81, 2.141, 0.87), 3.21, 0.77, m.green, '', 0.24, 316, 4.66)
    book(m, (-9.41, -8.13, 0.735), 3.65, 0.729, m.coral, '', -0.52, 628, 5.27)
    for i in range(3):
        angle = 0.49 + 0.09 * i
        pos = (-5.68 - i * 0.37, -1.836, 0.143)
        o = pivot("Pencil", pos, rotation=(0, 0, -angle))
        cylinder(ZERO, 0.119, 3.76, [m.coral, m.gold, m.green][i], o, (pi / 2, 0, 0), 0.006, 8)
        cylinder((0, -1.6, 0), 0.128, 0.23, m.brass, o, (pi / 2, 0, 0), 0.008)
        cylinder((0, -1.882, 0), 0.121, 0.328, m.ivory, o, (pi / 2, 0, 0), 0.015)
    rng = random.Random(17)
    for i in range(96):
        x = rng.uniform(-8, 8)
        y = rng.uniform(-12, 5)
        if abs(x) > 4.8 or y < -3.53:
            star((x, y, 0.009), rng.uniform(0.02, 0.108), m.gold, None, ZERO)


class Atlas:
    def __init__(self, m, portrait=False):
        self.portrait = portrait
        ambient("dfe7fd", 0.42)
        lamp((-5, -3, 8), (0, 0, 0), 526, 'ffdeaa', 4)
        lamp((5, 1, 7), (1, 0, 0.5), 465, 'fff4da', 3, 4)
        lamp((2, 4, 3), (3, 0, 1), 400, 'ffda87', 2, 1.3)
        lamp((-7, -8, 7), (0, -7, 0), 805, 'ffefdb', 6)
        lamp((6, -12, 7), (1, -7, 0), 654, 'c2ecff', 3)
        self.lights = [o for o in stage.scene.objects if o.type == 'LIGHT']
        tray(m, portrait)
        spread(m)
        t = self.toy = Toy(m)
        self.moving = [t.root, t.body, t.key, *t.eyes, t.mouth, *t.arms, *(o for pair in t.legs for o in pair)]
        self.slips = []
        for term in (298, 144, 33):
            o = pivot("Contact print")
            w, h = 3.994, 3.812
            block((0, 0, -0.044), (w, h, 0.068), m.paper, 0.019, o, steps=3)
            sheet(o, stock(f'still{term}.png'), w, h, lambda u, w: ((u - 0.5) * w, 0), 1)
            self.moving.append(o)
            self.slips.append(o)

    def atlas(self, f, u):
        pull = between(3, 51, f)
        pan = between(59, 91, f)
        fall = clamp((f - 1) / 16)
        land = between(14, 18, f) - between(18, 24, f)
        wave = between(21, 28, f) - between(48, 57, f)
        height = 0.904 + 3.06 * (1 - fall**2)
        x = 2.973
        self.toy.pose(
            x=x,
            y=-0.835,
            z=height,
            leap=0.8 * (1 - between(11, 18, f)),
            cheer=0.228 * wave,
            squash=1 - 0.191 * land,
            tilt=-0.12 + 0.114 * sin(0.19 * f),
            nod=-0.39 * (1 - fall) + 0.19 * land - 0.714 * between(20, 55, f),
            yaw=-0.67 + 0.676 * between(14, 35, f),
            key=-29.1 - 0.178 * min(f, 36),
            blink=blink(f, 17, 40, 61),
        )
        self.toy.arms[1].rotation_euler.y -= wave * (1.58 + 0.431 * cos(0.63 * f))
        for j, o in enumerate(self.slips):
            side = j - 1
            show = between(62 + j * 6, 87 + j * 6, f)
            settle = sin(pi * show)
            o.location = (
                4.337 * side + side * (1 - show) * 4.61,
                -7.294 - (1 - show) * (6.24 if j == 1 else 4.145) - 0.117 * side,
                0.137 + 0.836 * settle,
            )
            o.rotation_euler = (
                0.237 * settle,
                0.194 * side * settle,
                [0.086, -0.046, -0.072][j] + (1 - show) * (0.52 - 0.834 * side),
            )
            if self.portrait:
                x, y, a = [(-1.99, -7.19, 0.071), (1.99, -9.64, -0.078), (-1.87, -11.82, 0.063)][j]
                o.location = (x + (1 - show) * x * 3, y - 3.1 * (1 - show), 0.17 + 0.936 * settle + 0.029 * j)
                o.rotation_euler.z = a + (1 - show) * (0.4 - x * 0.5)
                o.scale = (1.014,) * 3
        lookx = mix(2.842, 0, pull)
        dist = 6.82 + 8.79 * pull + 3.07 * pan - 0.463 * between(97, 153, f)
        ang = 0.489 + 0.808 * pull + 0.212 * pan
        aimz = 1.873 - 0.984 * pull - 0.822 * pan
        y = -0.589 + 0.59 * pull - 6.503 * pan
        if self.portrait:
            ang += 0.177 * (1 - pull)
            y -= 2.641 * pan
            dist -= 2.32 * pan
        camera(
            (lookx - 1.012 + 1.012 * pull, y - dist * cos(ang), aimz + dist * sin(ang)),
            (lookx, y, aimz),
            47,
            1.83 + 2 * pull,
            (3, -0.824, 1.87) if f < 32 else (0, y, aimz),
            0.142 * (1 - pull) + 0.024 * sin(pi * pan),
        )
