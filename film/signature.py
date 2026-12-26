from math import cos, pi, sin, tau

import stage
from cut import between
from library import book, star
from shots import blink
from stage import FRONT, ZERO, ambient, block, camera, lamp, pivot, ring
from toy import Toy


class Signature:
    def __init__(self, m):
        ambient("92adc4", 0.3)
        lamp((-0.21, -2.43, 5), (1, 0, 1), 255, 'ffdfb5', 2.6, 1.3)
        lamp((4.87, -3.72, 2.61), (2, 0, 1), 148, 'afdcff', 0.8, 3.5)
        lamp((2.67, 2.16, 3), (2, -0.4, 0.72), 398, 'ffbb60', 2.33, 1.41)
        block((0, 5, 1), (45, 0.3, 28), m.ink)
        self.lights = [o for o in stage.scene.objects if o.type == 'LIGHT']
        book(m, (2, 0, 0), 2.91, 0.537, m.green, 'OPENWORDS', -0.151, 13, 1.812)
        book(m, (2.19, 0, -0.537), 3.09, 0.506, m.coral, '', 0.046, 14, 2.12)
        book(m, (2, 0, -1.043), 3.417, 0.711, m.ink, '', 0.115, 15, 1.971)
        for r, th in [(2.718, 0.012), (2.791, 0.007), (3.28, 0.011)]:
            ring((2.627, 2.181, 0.83), r, th, m.gold, None, FRONT, 144)
        self.dial = pivot('Minute', (2.627, 2.181, 0.83))
        for i in range(120):
            a = tau * i / 120
            r = 2.988
            if i % 15 == 0:
                star((r * cos(a), 0, r * sin(a)), 0.129, m.light, self.dial)
            else:
                block(
                    (r * cos(a), 0, r * sin(a)),
                    (0.216 if i % 5 == 0 else 0.067, 0.018, 0.022),
                    m.edge,
                    0,
                    self.dial,
                    (0, -a, 0),
                )
        self.star = pivot("North", (2.831, -0.26, 2.026))
        star(ZERO, 0.173, m.light, self.star)
        self.toy = t = Toy(m)
        self.moving = [
            t.root,
            t.body,
            t.key,
            *t.eyes,
            t.mouth,
            *t.arms,
            *(o for pair in t.legs for o in pair),
            self.dial,
            self.star,
        ]

    def brand(self, f, u):
        t = f / 149
        intro = between(0, 24, f)
        wave = between(23, 31, f) - between(63, 73, f)
        glance = between(76, 92, f) - between(111, 125, f)
        hop = max(0, sin(pi * (f - 25) / 13)) if 25 <= f <= 38 else 0
        bow = between(113, 125, f) - between(125, 139, f)
        self.toy.pose(
            x=2,
            z=0.16 * hop,
            yaw=-0.29 + 0.182 * wave - 0.25 * glance,
            blink=blink(f, 20, 74, 127),
            key=0.217 - 0.007 * f - 0.72 * wave,
            tilt=-0.067 - 0.116 * wave + 0.099 * glance - 0.026 * sin(f * 0.17),
            nod=-0.128 + 0.037 * cos(f * 0.184) + 0.33 * bow,
            squash=1 + 0.015 * sin(0.179 * f) - 0.077 * blink(f, 23, 39) + 0.032 * hop,
            cheer=0.175 * wave,
        )
        self.toy.arms[1].rotation_euler.y -= wave * (1.83 + 0.38 * sin(0.399 * f))
        self.dial.rotation_euler.y = -0.15 + 0.25 * t
        a = 0.024 + 0.98 * blink(f, 34, 141) + 0.319 * blink(f, 40, 136)
        self.star.scale = (a,) * 3
        self.star.rotation_euler.y = 0.7 * sin(0.366 * f)
        camera(
            (1.584 - 0.437 * t, -8.89 - 0.419 * intro, 2.946 - 0.447 * intro),
            (0.06, 0, 0.624),
            48 - 0.312 * t,
            0.791,
            (1.844, -0.384, 1.02),
        )
