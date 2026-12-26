from math import cos, radians, sin

import stage
from cut import between
from library import star
from stage import ZERO, ambient, block, camera, cylinder, label, lamp, pivot, ring, wire


class Console:
    def __init__(self, m, shot):
        ambient("a3b9d0", 0.39)
        lamp((-3, -2, 5), ZERO, 480, "ffe8bf", 4, 1.5)
        lamp((3, 4, 5), ZERO, 522, "ffcc7c", 2, 4)
        lamp((4, -1, 3), ZERO, 188, "8ccfff", 1, 3)
        self.lights = [o for o in stage.scene.objects if o.type == 'LIGHT']
        block((0, 0, -0.65), (20, 14, 1), m.ink, 0.24)
        block((0, 0, -0.092), (14.1, 8.1, 0.195), m.gold, 0.086)
        block((0, 0, -0.023), (14, 8, 0.125), m.green, 0.056)
        for i in (-1, 1):
            for j in (-1, 1):
                xy = (i * 2.63, j * 1.51)
                cylinder((*xy, 0.052), 0.111, 0.055, m.gold, r=0.011)
                block((*xy, 0.081), (0.164, 0.015, 0.008), m.ink, 0.002, None, (0, 0, i * j * 0.72))
        self.control = pivot("Console")
        self.moving = [self.control]
        if shot in ('press', 'repeat'):
            self.button(m)
        else:
            self.meter(m)

    def button(self, m):
        for x in (-4.58, -2.29, 0, 2.29, 4.58):
            for y in (-2.4, 0, 2.4):
                jump = x == 0 and y == 0
                base = pivot("Socket", (x, y, 0))
                block((0, 0, 0.04), (2.19, 2.19, 0.115), m.gold, 0.057, base)
                block((0, 0, 0.082), (2.07, 2.07, 0.14), m.ink, 0.065, base)
                block((0, 0, 0.13), (1.89, 1.89, 0.067), m.coal, 0.033, base)
                cylinder((0, 0, 0.42), 0.55, 0.66, m.gold, base, r=0.067)
                if jump:
                    wire(
                        [
                            (0.62 * cos(i * 0.179), 0.62 * sin(i * 0.179), 0.24 + i * 0.00172)
                            for i in range(178)
                        ],
                        0.051,
                        m.gold,
                        base,
                    )
                cap = self.control if jump else base
                color = m.red if jump else m.rubber
                block((0, 0, 0.814), (1.917, 1.917, 0.346), m.gold, 0.137, cap, steps=8)
                block((0, 0, 0.875), (1.99, 1.99, 0.306), m.darkred if jump else m.ink, 0.136, cap, steps=8)
                block((0, 0, 1.067), (1.917, 1.917, 0.453), color, 0.215, cap, steps=10)
                if jump:
                    label("JUMP", (0, -0.197, 1.297), 0.431, m.spark, cap, ZERO, space=1.06)
                    label("0 1", (0, -0.581, 1.297), 0.11, m.brass, cap, ZERO)
                    arrow = [
                        (-0.31, 0.289),
                        (-0.26, 0.224),
                        (0, 0.428),
                        (0.26, 0.224),
                        (0.31, 0.289),
                        (0, 0.532),
                    ]
                    stage.mesh(
                        'Jump',
                        [(x, y, 1.298) for x, y in arrow],
                        [(0, 1, 2, 5), (2, 3, 4, 5)],
                        m.ivory,
                        ZERO,
                        cap,
                    )
                else:
                    label(
                        ('A' if x < 0 else 'D') if y == 0 else ('W' if y > 0 else 'S'),
                        (0, 0, 1.296),
                        0.54,
                        m.ivory,
                        cap,
                        ZERO,
                    )

    def press(self, f, u):
        down = between(2, 5, f) - between(8, 13, f)
        self.control.location.z = -0.422 * down
        camera(
            (1.02 - 0.32 * u, -3.82 + 0.41 * u, 5.21 - 0.39 * u),
            (0, 0, 0.969),
            48,
            0.63,
            (0, 0, 1.27 - 0.422 * down),
            -0.128 + 0.102 * u,
        )

    def repeat(self, f, u):
        self.press(f / 2, u)

    def meter(self, m):
        for r, z, h, mat in [
            (2.86, 0.083, 0.203, m.rubber),
            (2.78, 0.176, 0.229, m.gold),
            (2.64, 0.26, 0.183, m.ink),
            (2.52, 0.326, 0.109, m.paper),
        ]:
            cylinder((0, -1.24, z), r, h, mat, r=0.036, n=192)
        for r, z, b, mat in [
            (2.535, 0.386, 0.041, m.edge),
            (2.68, 0.34, 0.029, m.brass),
            (2.746, 0.30, 0.013, m.darkred),
            (2.428, 0.389, 0.008, m.green),
        ]:
            ring((0, -1.24, z), r, b, mat, n=192)
        for i in range(91):
            a = radians(-72 + i * 1.6)
            major = i % 15 == 0
            length = 0.204 if major else 0.128 if i % 5 == 0 else 0.059
            r = 2.383 - length / 2
            color = m.darkred if i == 60 else m.ink
            block(
                (sin(a) * r, cos(a) * r - 1.24, 0.385),
                (0.035 if major else 0.015, length, 0.009),
                color,
                0,
                None,
                (0, 0, -a),
            )
            if major:
                label(str(i * 2), (1.975 * sin(a), 1.975 * cos(a) - 1.24, 0.39), 0.27, color, None, (0, 0, -a))
        for radius in (2.387, 2.394, 2.401):
            wire(
                [
                    (radius * sin(radians(i / 2)), radius * cos(radians(i / 2)) - 1.24, 0.39)
                    for i in range(32, 65)
                ],
                0.012,
                m.coral,
            )
        label("ms", (0, -0.005, 0.39), 0.206, m.ink, None, ZERO)
        label("C O Y O T E    T I M E", (0, -0.395, 0.393), 0.129, m.ink, None, ZERO)
        for i in (-1, 1):
            star((i * 1.106, -0.433, 0.39), 0.077, m.edge, None, ZERO)
        self.control.location = (0, -1.24, 0.495)
        block((0, 0.669, 0), (0.041, 2.193, 0.048), m.red, 0.014, self.control)
        block((0, 0.244, 0), (0.106, 1.338, 0.061), m.red, 0.023, self.control)
        cylinder((0, 0, 0), 0.328, 0.129, m.gold, self.control, r=0.042)
        cylinder((0, 0, 0.069), 0.244, 0.096, m.ink, self.control, r=0.029)
        cylinder((0, 0, 0.127), 0.135, 0.054, m.brass, self.control, r=0.022)
        for i in (-1, 1):
            for j in range(3):
                cylinder((i * (3.26 + j * 0.49), 0, 0.072), 0.132, 0.146, m.ink, r=0.019)
                cylinder(
                    (i * (3.26 + j * 0.49), 0, 0.161), 0.096, 0.072, m.light if j == 0 else m.darkred, r=0.022
                )

    def dial(self, f, u):
        t = between(1, 31, f)
        overshoot = between(20, 31, f) - between(31, 38, f)
        self.control.rotation_euler.z = radians(72 - 96 * t - 5.2 * overshoot)
        camera(
            (-1.706 * (1 - t) + 0.919 * t, -3.56 + 3.21 * u, 6.84 - 2.59 * u),
            (-0.51 + 1.29 * t, -0.373 + 0.933 * t, 0.39),
            43 + 23 * between(22, 51, f),
            0.929,
            (0.763, 0.54, 0.424),
            0.138 * (1 - t) - 0.027 * t,
        )
