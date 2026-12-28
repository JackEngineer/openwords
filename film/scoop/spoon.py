from math import cos, sin, tau, pi

from mathutils import Matrix, Quaternion, Vector
from counter import blink
from cut import between, mix
from flavours import Sundae
from parlour import Host, shop
from stage import ZERO, camera, cylinder, mesh, orb, pivot, ring, wire


def spoon(m, parent):
    root = pivot('Gold teaspoon', ZERO, parent)
    cylinder((0, 0, 0.183), 0.018, 0.63, m.brass, root, r=0.012)
    cylinder((0, 0, -0.046), 0.035, 0.313, m.claret, root, r=0.03)
    for z in (-0.173, 0.093, 0.132, 0.422):
        ring((0, 0, z), 0.033 if z < 0.11 else 0.023, 0.008, m.brass, root)
    orb((0, 0, -0.207), (0.035, 0.035, 0.064), m.gold, root)
    verts, faces = [], []
    rim = []
    for j in range(17):
        r = j / 16
        for i in range(48):
            a = tau * i / 48
            x = 0.122 * r * cos(a) * (1 + 0.128 * r * sin(a))
            y = 0.061 * (r * r - 1)
            z = 0.639 + 0.185 * r * sin(a)
            verts.append((x, y, z))
            if j:
                k = (j - 1) * 48 + i
                l = (j - 1) * 48 + (i + 1) % 48
                faces.append((k, k + 48, l + 48, l))
            if j == 16:
                rim.append((x, y, z))
    bowl = mesh('Bowl', verts, faces, m.brass, ZERO, root, smooth=True)
    bowl.modifiers.new('Gold', 'SOLIDIFY').thickness = 0.006
    wire(rim, 0.007, m.brass, root, True)
    return root


class SundaeBar:
    def __init__(self, tall, shot):
        m = shop()
        self.tall = tall
        self.host = Host(m, 1)
        toy = self.host.toy
        self.spoon = spoon(m, toy.body)
        self.moving = [*self.host.rig, self.spoon]
        if shot == 'treat':
            self.dessert = Sundae(m, 1)
            self.dessert.settle(-0.954, -0.29, yaw=0.063)
            self.bite = orb((0, 0.032, 0.629), (0.117, 0.106, 0.126), m.berry, self.spoon)
            self.smudge = pivot('Strawberry kiss', (-0.091, -0.516, -0.164), toy.body)
            for x, z, r in [
                (-0.019, 0.005, 0.034),
                (0.014, 0, 0.022),
                (-0.02, -0.029, 0.023),
                (-0.033, -0.071, 0.011),
            ]:
                orb((x, 0, z), (r, r * 0.51, r), m.berry, self.smudge, n=20)
            self.moving.extend((self.bite, self.smudge))

    def grip(self, side, axis, normal):
        arm = self.host.toy.arms[side]
        self.spoon.location = arm.matrix_basis @ Vector((0.037 if side else -0.037, -0.057, -0.373))
        z = Vector(axis).normalized()
        x = Vector(normal).cross(z).normalized()
        self.spoon.rotation_euler = (
            Matrix([x, z.cross(x), z]).transposed().to_euler('XYZ', self.spoon.rotation_euler)
        )

    def pause(self, f):
        t = between(0, 59, f)
        raised = between(3, 19, f)
        doubt = between(19, 35, f)
        turn = between(27, 49, f)
        head = sin(f * 0.184)
        self.host.pose(
            x=-0.164,
            y=0.016,
            z=0.15,
            yaw=0.408 - 0.571 * turn,
            tilt=-0.105 + 0.234 * doubt,
            key=0.78 * t + 0.128 * head,
            nod=-0.164 + 0.139 * turn + 0.044 * head,
            blink=max(blink(f, 16), blink(f, 42)),
            fear=0.042 + 0.4 * doubt,
            squash=1 + 0.034 * head,
        )
        toy = self.host.toy
        toy.arms[1].rotation_euler = (-0.758 - 0.651 * raised, -0.28, 0)
        toy.arms[0].rotation_euler = (-0.358, 0.598 - 0.331 * turn, 0.076)
        self.grip(1, (0.201 - 0.34 * raised + 0.386 * turn, -0.27, 0.93), (0.29, -0.91, 0.08))
        x = 0.012 if self.tall else -0.836
        w = mix(2.791, 2.588, t) if self.tall else mix(4.907, 4.432, t)
        camera(
            (x + 0.637 - 1.253 * t, -6.11 + 0.291 * t, 1.544 - 0.277 * t),
            (x, 0, 1.137),
            36 * 6.11 / w,
            0.88 if self.tall else 0.439,
            focus=(0, -0.42, 1.128),
        )

    def treat(self, f):
        t = f / 124
        lift = between(6, 29, f)
        taste = between(26, 49, f)
        finish = between(50, 76, f)
        wave = between(68, 89, f)
        sway = sin(f * 0.127)
        yum = between(42, 48, f) - between(61, 68, f)
        self.host.pose(
            x=0.667,
            y=0.119,
            z=0.164,
            yaw=-0.294 + 0.413 * finish,
            tilt=-0.106 - 0.098 * lift + 0.129 * finish + wave * 0.106 * sway,
            key=0.17 + 1.089 * lift + 1.833 * wave,
            nod=0.035 - 0.142 * lift + 0.167 * taste - 0.154 * yum + 0.038 * sway,
            blink=max(blink(f, 12), yum, blink(f, 103)),
            cheer=0.146 + 0.53 * finish,
            squash=1 + 0.028 * sway - 0.094 * yum,
        )
        toy = self.host.toy
        toy.arms[0].rotation_euler = (
            -1.055 - 0.428 * taste + 0.341 * finish - 0.353 * sin((taste - finish) * pi),
            0.072 + 0.082 * sway,
            0,
        )
        toy.arms[1].rotation_euler = (-0.067, -0.224 - 1.926 * wave + 0.276 * sin(f * 0.599) * wave, 0)
        arm = toy.arms[0]
        grip = arm.matrix_basis @ Vector((-0.037, -0.057, -0.373))
        lips = Vector((-0.031, -0.618, -0.139))
        flight = Vector((-0.601 + 0.615 * lift - 0.207 * finish, -0.32, 0.53 + 0.49 * lift))
        direction = flight.normalized().lerp((lips - grip).normalized(), taste - finish)
        direction.y -= 0.861 * sin((taste - finish) * pi)
        direction.z -= 0.561 * sin((taste - finish) * pi)
        normal = Vector((0, -0.53 * between(0.4, 1, taste - finish), 0.851))
        normal = Quaternion(direction.normalized(), 2.723 * between(77, 103, f)) @ normal
        self.grip(0, direction, normal)
        self.bite.scale = Vector((0.117, 0.106, 0.126)) * (1 - 0.999 * between(45, 52, f))
        self.smudge.scale = (0.002 + 0.998 * between(46, 51, f),) * 3
        x = 0.092 if self.tall else -1.16
        w = mix(3.962, 4.342, t) if self.tall else mix(5.962, 6.422, t)
        pan = between(0, 124, f)
        camera(
            (x - 0.821 + 1.393 * pan, -7.317 - 0.177 * t, 2.471 - 0.749 * pan),
            (x, 0, 1.097),
            36 * 7.39 / w,
            0.57 if self.tall else 0.304,
            focus=(0.093, -0.32, 1.16),
        )
