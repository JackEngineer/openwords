import random
from math import cos, pi, sin, tau

import stage
from cut import FPS, between, clamp, ease
from library import bridge, lights, shelves, star
from stage import block, camera, pivot, ring
from toy import Toy


def blink(t, *beats):
    return max(1 - between(0, 2.3, abs(t - b)) for b in beats)


class Crossing:
    def __init__(self, m, shot, portrait=False):
        day = shot in ('leap', 'home', 'again')
        self.toy = Toy(m)
        if day:
            coat = m.red.node_tree.nodes["Principled BSDF"].inputs
            coat["Coat Weight"].default_value = 0.28
            coat["Roughness"].default_value = 0.31
        self.gears = bridge(m, day)
        shelves(m, day, portrait)
        lights(day)
        self.lights = [o for o in stage.scene.objects if o.type == 'LIGHT']
        self.base = [o.data.energy for o in self.lights]
        self.moving = [
            self.toy.root,
            self.toy.body,
            self.toy.key,
            *self.toy.eyes,
            self.toy.mouth,
            *self.toy.arms,
            *self.gears,
            *(o for pair in self.toy.legs for o in pair),
        ]
        if shot == 'save':
            self.grace = pivot("120 milliseconds")
            for i in range(10):
                for j in (-1, 1):
                    block((0.081 + 0.162 * i, j * 1.535, 0), (0.111, 0.052, 0.047), m.light, 0.012, self.grace)
                    if i < 9:
                        block(
                            (1.589, j * (0.091 + i * 0.171), 0),
                            (0.049, 0.092, 0.049),
                            m.light,
                            0.012,
                            self.grace,
                        )
                block(
                    (0.081 + 0.162 * i, -1.167, 0),
                    (0.023, 0.34 if i % 4 == 0 else 0.167, 0.033),
                    m.light,
                    0,
                    self.grace,
                )
            for r in (1, 0.71):
                ring((0.67, 0, 0.015), r * 0.696, 0.018, m.light, self.grace)
            self.moving.append(self.grace)
        if day:
            self.flight = []
            rng = random.Random(601)
            for j in range(104):
                x, y, z = rng.uniform(-2, 11), rng.uniform(0.7, 4.1), rng.uniform(-3, 9)
                if j % 6 == 0:
                    y = rng.uniform(-3.8, -2.3)
                a = rng.uniform(0.025, 0.134)
                if j % 4 == 0:
                    obj = star((x, y, z), a * 1.52, m.light)
                else:
                    obj = block(
                        (x, y, z), (a * 1.13, a * 1.71, 0.006), rng.choice([m.brass, m.paper, m.coral, m.flour])
                    )
                self.flight.append((obj, x, y, z, j))
                self.moving.append(obj)

    def confetti(self, frame):
        t = frame / FPS
        for obj, x, y, z, i in self.flight:
            obj.location = (
                x + 0.47 * sin(t * 1.64 + i * 3),
                y + 0.29 * sin(t * 1.83 + i),
                z - t * (0.451 + 0.083 * (i % 7)) + 0.3 * cos(i + 2 * t),
            )
            obj.rotation_euler = (
                pi * 0.5 if i % 4 == 0 else t * 2.5 + i,
                0.31 * t + i,
                0.52 * sin(t + i) if i % 4 == 0 else t * 1.15 - i,
            )

    def set_time(self, t):
        for o, speed in zip(self.gears, [0.031, -0.051, -0.046, 0.011]):
            o.rotation_euler.y = t * speed + 0.53

    def run(self, f):
        d = f - 36
        x = -6.7 + max(0, d) * 0.073
        stride = (d - 4) * pi / 8.4
        flash = blink(f, 31, 82, 131)
        self.toy.pose(
            x=x,
            phase=stride,
            run=between(35, 42, f),
            yaw=0.85 + 0.054 * sin(stride),
            key=2.23 - d * 0.12,
            blink=flash,
            nod=0.14 * between(110, 129, f),
        )
        return x

    def wind(self, f, u):
        self.set_time(f)
        open_eyes = between(19, 25, f) - blink(f, 31)
        start = between(21, 35, f)
        x = -6.7
        key = -0.51 + pi * (between(-3, 7, f) + between(9, 20, f)) - 0.45 * start
        self.toy.pose(
            x=x,
            yaw=0.77,
            key=key,
            blink=1 - open_eyes,
            nod=0.183 - 0.26 * between(18, 32, f),
            squash=1 - 0.073 * between(29, 35, f),
            tilt=0.033 * sin(f * 0.34),
        )
        t = between(8, 35, f)
        camera(
            (x + 1.38 + 0.44 * u, -2.04 - 1.99 * t, 2.98 - 1.21 * t),
            (x + 0.14 * u, 0, 1.818 - 0.814 * t),
            67 - 21 * t,
            0.92,
            (x + 0.05 + 0.228 * t, -0.07 - 0.27 * t, 1.82 - 0.93 * between(11, 27, f)),
            0.074 * (1 - t),
        )

    def step(self, f, u):
        self.set_time(36 + f)
        x = self.run(36 + f)
        camera(
            (x + 0.251 + 0.46 * u, -2.48, 0.258 + 0.23 * u),
            (x + 0.129, 0, 0.271 + 0.108 * u),
            48,
            0.79,
            (x, -0.133, 0.255),
            -0.057 + 0.049 * u,
        )

    def track(self, f, u):
        self.set_time(64 + f)
        x = self.run(64 + f)
        camera(
            (x + 2.81 - 1.94 * u, -4.74 - 0.528 * u, 1.73 - 0.69 * u),
            (x + 0.39 + 0.051 * u, 0, 1.025),
            41 - 0.92 * u,
            0.356,
            (x + 0.15, -0.294, 1),
            0.036 - 0.09 * u,
        )

    def edge(self, f, u):
        self.set_time(105 + f)
        x = self.run(105 + f)
        camera(
            (-0.49 + 1.48 * u, -14.51 + 1.19 * u, 3.37 - 0.54 * u),
            (1.52 + 0.88 * u, 0, 0.64),
            39.6,
            0.221,
            (x, -0.095, 1),
        )

    def fall(self, f, u):
        self.set_time(133 + 0.32 * f)
        fright = between(-2, 7, f)
        drop = max(0, (f - 9) / 23) ** 2
        x = 0.381 + f * 0.042
        self.toy.pose(
            x=x,
            z=-0.134 - 0.19 * u - drop * 4.65,
            phase=0.2 + f * 0.31,
            run=0.29 * fright,
            fear=fright,
            tilt=-0.22 * u,
            nod=0.35 * fright - 0.51 * u,
            yaw=0.85 - 0.67 * fright + 0.19 * sin(f * 0.29),
            blink=blink(f, 3, 25),
            key=-9.4 - 0.16 * f,
        )
        camera(
            (1.03 + 0.53 * u, -12.9 + 2.91 * u, 2.74 - 1.97 * u),
            (2.45 - 0.64 * u, 0, 0.64 - 1.81 * drop),
            39.6,
            0.27,
            (x, 0, 0.8 - 4.65 * drop),
            -0.063 * u,
        )

    def rewind(self, f, u):
        v = 1 - 0.56 * u - 0.44 * ease(u)
        self.fall(35 * v, v)

    def lost(self, f, u):
        self.set_time(145 + f)
        x = 2.91 - 0.51 * u
        z = -3.47 - 5.01 * u
        tilt = 0.22 * sin(f * 0.152) - 0.14
        self.toy.pose(
            x=x,
            z=z,
            phase=f * 0.42,
            run=0.23,
            fear=0.9 + 0.11 * sin(f * 0.55),
            tilt=tilt,
            nod=-0.22 + 0.184 * sin(f * 0.165),
            yaw=-0.34 + 0.25 * cos(f * 0.13),
            blink=blink(f, 5, 29, 48),
            key=0.25 - f * 0.22,
        )
        self.lights[1].location.z = z + 2.71
        stage.aim(self.lights[1], (x, 0, z + 0.54))
        self.lights[1].data.energy = 395
        self.lights[3].location = (3.7, 2.45, z + 2.36)
        stage.aim(self.lights[3], (x, 0, z + 0.6))
        self.lights[3].data.energy = 535
        self.lights[0].data.energy = 112
        lunge = between(54, 69, f)
        camera(
            (x - 0.82, -6.63 + 0.73 * u + 4.82 * lunge, z + 1.32),
            (x - 1.32 + 1.063 * lunge, 0, z + 0.99 + 0.158 * lunge),
            44 + 3 * u + 20 * lunge,
            0.61,
            (x - 0.18, -0.31, z + 1.02),
            0.095 * u,
        )

    def save(self, f, u):
        jump = clamp((f - 9) / 20) * 0.247
        self.set_time(133 + 0.32 * f)
        x = 0.38 + 0.016 * min(9, f) + jump * 5.91
        z = -0.131 + 4 * 3.21 * jump * (1 - jump)
        charge = sin(pi * clamp(f / 14))
        launch = between(7, 19, f)
        self.grace.scale = (max(0.001, between(-4, 7, f)), 1, 1)
        self.grace.location.z = -0.163
        self.toy.pose(
            x=x,
            z=z,
            leap=launch,
            tilt=-0.184 * launch,
            yaw=0.84 - 0.218 * u,
            blink=blink(f, 7),
            key=-9.4 - 0.13 * f,
            nod=0.2 * charge - 0.18 * launch,
            squash=1 - 0.133 * charge + 0.079 * sin(pi * clamp((f - 9) / 20)),
        )
        camera(
            (0.95 + 1.65 * u, -10.6 + 3.69 * u, 2.44 - 0.97 * u),
            (1.951 + 0.438 * u, 0, 0.622 + z * 0.91),
            39.6,
            0.273,
            (x, 0, z + 0.88),
            -0.081 * u,
        )
        for o, power in zip(self.lights, self.base):
            o.data.energy = power * (1 + 2.04 * between(11, 29, f) ** 3)

    def leap(self, f, u):
        self.confetti(f)
        self.set_time(143 + f * 0.46)
        q = 0.247 + 0.651 * (u + 0.047 * sin(tau * u))
        x = 0.524 + q * 5.91
        z = -0.131 + 4 * 3.21 * q * (1 - q)
        peak = sin(pi * u)
        self.toy.pose(
            x=x,
            z=z,
            leap=1 - 0.28 * u,
            cheer=0.364 * peak,
            yaw=0.62 - 0.37 * peak - 0.274 * u,
            nod=-0.22 + 0.39 * u,
            tilt=-0.15 + 0.407 * sin(pi * 1.21 * u),
            key=-13.17 - 0.19 * f,
            blink=blink(f, 36),
        )
        camera(
            (x + 1.19 - 2.16 * u, -6.46 + 0.846 * peak, z + 0.35 + 2.19 * u),
            (x + 0.318, 0, z + 0.969),
            43 + 4 * peak,
            0.34,
            (x + 0.12, -0.355, z + 0.99),
            -0.08 + 0.172 * u,
        )

    def home(self, f, u):
        self.confetti(49 + f)
        self.set_time(166 + f * 0.7)
        q = 0.898 + 0.102 * clamp(f / 8)
        x = 0.524 + q * 5.91 + 0.246 * between(8, 17, f)
        z = max(0, 4 * 3.21 * q * (1 - q) - 0.131)
        land = between(4, 9, f) - between(9, 14, f)
        cheer = between(14, 23, f) - between(30, 46, f)
        self.toy.pose(
            x=x,
            z=z + 0.169 * max(0, sin((f - 13) * pi / 10)) * (13 <= f <= 23),
            leap=0.72 * (1 - between(0, 8, f)),
            cheer=cheer,
            tilt=-0.103 + 0.213 * cheer,
            yaw=0.35 - 0.69 * between(6, 30, f),
            nod=0.31 * land - 0.1 * cheer + 0.25 * between(32, 48, f),
            squash=1 - 0.215 * land + 0.093 * (between(9, 14, f) - between(14, 18, f)),
            key=-22.29 - 2.64 * between(0, 24, f),
            blink=blink(f, 9, 37),
        )
        camera(
            (4.55 + 0.849 * u, -9.85 + 3.94 * ease(u), 3.515 - 0.97 * u),
            (5.26 + 1.12 * ease(u), 0, 1.031 + 0.164 * z),
            42,
            0.359,
            (x - 0.086, -0.226, z + 0.97),
            0.029 * (1 - u),
        )

    def again(self, f, u):
        self.confetti(98 + f)
        self.set_time(200 + f)
        charge = between(13, 24, f) - between(24, 29, f)
        spring = clamp((f - 26) / 26)
        x = 6.68 - 0.85 * spring
        z = spring * 4.27 * (2 - spring)
        self.toy.pose(
            x=x,
            z=z,
            y=-spring * 1.69,
            cheer=between(25, 31, f) * 0.71,
            leap=between(23, 31, f) * 0.69,
            tilt=-0.23 * between(0, 9, f) + 0.3 * spring,
            nod=0.122 - 0.38 * between(4, 13, f) + 0.402 * charge - 0.24 * spring,
            yaw=-0.34 + 0.167 * between(0, 14, f),
            key=-24.93 - 0.09 * f,
            blink=blink(f, 22),
            squash=1 - 0.19 * charge + 0.09 * sin(spring * pi),
        )
        camera(
            (5.952, -4.92 - 0.456 * u, 2.341 - 1.36 * u),
            (6.58, 0, 1.066 + z * 0.29),
            44,
            0.553,
            (x - 0.07, -0.42 - spring * 1.69, z + 1.04),
            0.034 - 0.082 * u,
        )
