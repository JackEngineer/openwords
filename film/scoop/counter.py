from math import cos, exp, sin, pi, tau

from cut import between, mix
from flavours import Sundae
from parlour import Host, shop, star
from stage import FRONT, block, camera, cylinder, orb, pivot, ring, wire


def blink(f, at):
    return max(0, 1 - abs(f - at) / 2.41) ** 1.23


def layout(tall, spread, nudge=0):
    if tall:
        w = mix(4.39, 5.31, spread)
        look = (mix(0.163, 0.197, spread), 0, mix(1.62, 1.52, spread))
    else:
        w = mix(8.24, 8.79, spread)
        look = (mix(-1.34, -1.265, spread), 0, 1.611)
    camera(
        (look[0] + nudge, -10.95 - 0.093 * nudge, 2.73 + 0.07 * nudge),
        look,
        36 * 10.99 / w,
        0.54 if tall else 0.197,
        focus=(0, -0.144, 1.052),
    )


class Counter:
    def __init__(self, tall, shot):
        m = shop()
        self.tall = tall
        counts = (2, 3) if shot == 'twins' else (1, 2, 3)
        self.cups = {i: Sundae(m, i) for i in counts}
        self.moving = [o for c in self.cups.values() for o in c.rig]
        if shot == 'compare':
            self.turntable = carousel(m)
            self.moving.append(self.turntable)
        elif shot != 'twins':
            self.host = Host(m)
            self.moving.extend(self.host.rig)

    def order(self, f):
        self.serve(f - 50)

    def offer(self, f):
        self.serve(f)

    def serve(self, f):
        spread = between(-6, 10, f)
        enter = between(-4, 12, f)
        landing = max(0, f - 17)
        wave = sin(1.143 * landing) * exp(-landing * 0.209)
        gap = mix(1.022, 1.475, spread)
        z = 7.9 * (1 - (min(1, max(0, f / 17))) ** 2) + max(0, wave) * 0.072
        self.cups[2].settle(0, z=z, hit=f - 17, sway=wave)
        for sign, n in [(-1, 1), (1, 3)]:
            self.cups[n].settle(
                gap * sign,
                yaw=sign * (-0.044 - 0.053 * spread),
                hit=(f + (49 if sign < 0 else 38)) if f < 0 else f - 11,
                sway=sign * (sin(pi * spread) * 0.92 - 0.55 * wave),
            )
        look = between(-49, -33, f) - 2 * between(-30, -13, f) + 1.618 * enter
        pose = sin(f * 0.153)
        self.host.pose(
            x=mix(-0.046 if self.tall else 0.187, -1.162, enter),
            z=0.027 + 1.737 * enter,
            yaw=0.284 * look,
            key=0.013 * (f + 50) + 1.77 * spread,
            tilt=0.121 * look + 0.026 * pose,
            blink=max(blink(f, -27), blink(f, 18), blink(f, 51)),
            nod=-0.049 + 0.067 * pose + 0.255 * enter,
            squash=1 + 0.023 * pose - 0.101 * wave + 0.031 * sin(pi * enter),
            cheer=0.17 + 0.48 * enter + 0.086 * pose,
            fear=0.081 * enter,
        )
        layout(self.tall, spread, 0.17 * sin((f + 50) * 0.053) + wave * 0.08)

    def twins(self, f):
        t = between(3, 37, f)
        travel = between(0, 67, f)
        self.cups[2].settle(-0.819, yaw=0.069)
        self.cups[3].settle(0.696, yaw=-0.066, sway=0.4 * sin(pi * between(24, 63, f)))
        x = mix(-0.793, 0.082, between(2, 24, f)) if self.tall else mix(-0.87, -1.427, t)
        z = mix(0.337, 1.636, t) if self.tall else mix(0.732, 1.694, t)
        w = mix(1.74, 3.976, between(2, 32, f)) if self.tall else mix(5.03, 8.10, t)
        y = mix(-7.12, -10.04, t) - 0.25 * travel
        orbit = 0.432 - 0.873 * travel
        camera(
            (x + orbit, y, 1.134 + 2.107 * t),
            (x, 0, z),
            36 * (-y) / w,
            0.79 if self.tall else 0.271,
            focus=(x if self.tall else 0.042, -0.655 + 0.525 * t, 0.468 + 1.11 * t),
        )

    def compare(self, f):
        turn = between(17, 43, f)
        spin = pi * turn + sin(max(0, f - 43) * 0.90) * exp(-max(0, f - 43) * 0.24) * 0.032
        self.turntable.rotation_euler.z = -spin
        for i, sign in ((1, -1), (2, 1)):
            self.cups[i].settle(
                -1.055 + sign * 0.938 * sin(spin),
                0.637 + sign * 0.938 * cos(spin),
                z=0.20,
                yaw=0.067,
                hit=f - 43,
                sway=-sign * sin(spin) * 0.82,
            )
        self.cups[3].settle(1.337, -0.301, z=0.20, yaw=-0.08)
        x = 0.022 if self.tall else -1.465
        t = f / 74
        y = -11.1 - 0.56 * sin(t * pi)
        w = 5.669 if self.tall else 9.143
        camera(
            (x + 0.397 - 0.813 * t, y, 2.317 + 1.158 * sin(t * pi)),
            (x, 0, 1.773),
            36 * 11.104 / w,
            0.624 if self.tall else 0.241,
            focus=(0.079, -0.469, 1.22),
        )

    def hide(self, f):
        if f <= 57:
            n = 37 - f - 30 * between(29, 57, f)
            self.serve(n)
        else:
            self.serve(-50)
            toy = self.host.toy
            t = between(57, 97, f)
            toy.root.rotation_euler.z = -0.416 * t
            self.host.lift.location.x -= 0.161 * t
            toy.root.location.x -= 0.161 * t
            toy.body.rotation_euler.y -= 0.178 * t
            toy.arms[0].rotation_euler.y += 1.663 * t + 0.21 * sin(f * 0.67) * t
            toy.key.rotation_euler.z += 0.84 * t
            for eye in toy.eyes:
                eye.scale.z = max(0.074, 1 - blink(f, 77))
            layout(self.tall, 0, 0.393 * t)


def carousel(m):
    root = pivot('Choice drum', (-1.055, 0.637, 0))
    for base, r in [(root, 1.625), (pivot('Fixed price', (1.337, -0.301, 0)), 0.814)]:
        cylinder((0, 0, 0.094), r, 0.187, m.jade, base, r=0.043, n=128)
        cylinder((0, 0, 0.184), r - 0.028, 0.032, m.brass, base, r=0.012, n=128)
        ring((0, 0, 0.048), r, 0.013, m.gold, base, n=128)
        ring((0, 0, 0.16), r, 0.012, m.brass, base, n=128)
        for i in range(56):
            a = tau * i / 56
            orb((r * cos(a), r * sin(a), 0.103), (0.019,) * 3, m.bulb, base, n=12)
    block((0, 0, 1.066), (2.62, 0.096, 1.76), m.lacquer, 0.039, root)
    cylinder((0, 0, 1.909), 1.312, 0.093, m.lacquer, root, FRONT, r=0.03, n=104)
    for side in (-1, 1):
        for r in (1.235, 1.29):
            pts = [(r, 0.055 * side, 0.2)]
            pts.extend((r * cos(pi * j / 60), 0.055 * side, 1.91 + r * sin(pi * j / 60)) for j in range(61))
            pts.append((-r, 0.055 * side, 0.2))
            wire(pts, 0.012, m.brass, root)
        for s in (-1, 1):
            star((s * 0.878, 0.071 * side, 1.919), 0.139, m.brass, root)
            for h in (-1, 1):
                star((s * 0.878, 0.071 * side, 1.919 + h * 0.341), 0.048, m.brass, root)
        for i in range(13):
            a = i * pi / 12
            orb((1.128 * cos(a), 0.079 * side, 1.91 + 1.128 * sin(a)), (0.032,) * 3, m.bulb, root, n=16)
    return root
