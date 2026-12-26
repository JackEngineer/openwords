from math import cos, sin

from mathutils import Vector
from stage import FRONT, SIDE, block, cylinder, label, orb, pivot, ring, wire


class Toy:
    def __init__(self, m):
        self.root = pivot("01 / Fleck")
        body = self.body = pivot("Carapace", (0, 0, 1), self.root)
        block((0, 0, 0), (1.28, 1.02, 1.15), m.red, 0.245, body, steps=14)
        self.key = pivot("Key", (0, 0.04, 0.57), body)
        cylinder((0, 0.04, 0.58), 0.137, 0.046, m.darkred, body, r=0.015)
        cylinder((0, 0.04, 0.604), 0.108, 0.044, m.gold, body, r=0.01)
        cylinder((0, 0, 0.111), 0.048, 0.19, m.gold, self.key, r=0.009)
        cylinder((0, 0, 0.187), 0.072, 0.034, m.brass, self.key, r=0.009)
        self.eyes = []
        self.legs = []
        self.arms = []
        for side in (-1, 1):
            ring((side * 0.139, 0, 0.303), 0.133, 0.038, m.gold, self.key, FRONT)
            orb((side * 0.049, 0, 0.221), (0.047, 0.036, 0.068), m.gold, self.key, (0, side * 0.6, 0))
            eye = pivot("Eye", (side * 0.237, -0.504, 0.039), body)
            self.eyes.append(eye)
            orb((0, 0, 0), (0.073, 0.032, 0.131), m.coal, eye, n=48)
            orb((-0.017, -0.028, 0.052), (0.016, 0.008, 0.019), m.spark, eye)
            for j in range(3):
                block(
                    (side * 0.336 + (j - 1) * 0.036, -0.511, -0.134),
                    (0.015, 0.006, 0.047),
                    m.ivory,
                    0.002,
                    body,
                    (0, 0.29, 0),
                )
            for z in (-0.25, 0.25):
                cylinder((side * 0.633, 0.078, z), 0.037, 0.021, m.gold, body, SIDE, 0.004, 32)
                block((side * 0.645, 0.078, z), (0.002, 0.052, 0.009), m.ink, 0, body, (0.67, 0, 0))
            arm = pivot("Shoulder", (side * 0.644, -0.05, -0.095), body)
            self.arms.append(arm)
            cylinder((0, 0, 0), 0.135, 0.065, m.darkred, arm, SIDE, 0.02)
            cylinder((side * 0.032, 0, 0), 0.104, 0.057, m.gold, arm, SIDE, 0.014)
            cylinder((side * 0.037, 0, -0.17), 0.049, 0.295, m.rubber, arm, r=0.016, n=28)
            cylinder((side * 0.037, 0, -0.282), 0.081, 0.064, m.brass, arm, r=0.012)
            orb((side * 0.037, 0, -0.383), (0.102, 0.107, 0.119), m.rubber, arm)
            orb((side * 0.037, -0.082, -0.354), (0.053, 0.064, 0.051), m.rubber, arm)
            ankle = pivot("Boot", (0, 0, 0), self.root)
            link = cylinder((side * 0.23, 0, 0.3), 0.066, 0.35, m.rubber, self.root, r=0.013, n=32)
            self.legs.append((ankle, link))
            cylinder((0, 0, 0.23), 0.096, 0.092, m.gold, ankle, r=0.02)
            block((0, -0.041, 0.135), (0.267, 0.407, 0.202), m.rubber, 0.098, ankle, steps=9)
            block((0, -0.041, 0.044), (0.268, 0.402, 0.078), m.darkred, 0.038, ankle)
            block((0, -0.041, 0.078), (0.272, 0.408, 0.031), m.ivory, 0.015, ankle)
        self.mouth = pivot("Chin", (0, -0.509, -0.142), body)
        wire(
            [(t * 0.075, -0.004, t * t * 0.035) for t in (k / 10 for k in range(-10, 11))],
            0.013,
            m.coal,
            self.mouth,
        )
        for i in (-1, 1):
            orb((i * 0.075, -0.004, 0.035), (0.013,) * 3, m.coal, self.mouth)
        label("O W   /   0 0 1", (0, -0.507, -0.308), 0.046, m.ivory, body)
        for i in range(5):
            block(((i - 2) * 0.072, 0.51, -0.042), (0.029, 0.006, 0.27), m.darkred, 0.003, body)

    def pose(
        self,
        x=0,
        z=0,
        phase=0,
        run=0,
        leap=0,
        fear=0,
        tilt=0,
        yaw=0.58,
        nod=0,
        blink=0,
        key=0,
        squash=1,
        cheer=0,
        y=0,
    ):
        self.root.location = (x, y, z)
        self.root.rotation_euler.z = yaw
        bob = run * (0.05 - 0.088 * cos(phase * 2))
        self.body.location.z = 0.95 + bob + (squash - 1) * 0.74
        self.body.scale = (squash**-0.45, squash**-0.45, squash)
        self.body.rotation_euler = (
            nod + 0.145 * run + 0.045 * run * cos(phase * 2 + 0.4),
            tilt + 0.063 * run * cos(phase),
            0.112 * run * sin(phase),
        )
        self.key.rotation_euler.z = key
        for i, s in enumerate((-1, 1)):
            self.eyes[i].scale.z = max(0.07, 1 - blink)
            arm = self.arms[i]
            arm.rotation_euler = (
                s * (run * 1.02 * sin(phase) + leap * 0.95) + 0.2 * cheer,
                -s * (0.23 + leap * 0.89 + fear * 1.91 + cheer * 2.21),
                0,
            )
            foot, link = self.legs[i]
            foot.location = (
                s * (0.241 + 0.105 * leap),
                -s * (run * 0.34 * sin(phase) + 0.322 * leap),
                run * (0.14 * max(0, s * cos(phase)) + 0.062 * sin(phase) ** 2)
                + leap * (0.132 - 0.092 * s)
                + 0.032 * fear,
            )
            foot.rotation_euler.x = -s * (0.34 * run * sin(phase) + 0.44 * leap) + 0.37 * fear
            foot.rotation_euler.z = s * (0.14 + 0.13 * leap)
            hip = self.body.matrix_basis @ Vector((s * 0.232, 0, -0.41))
            sock = foot.matrix_basis @ Vector((0, 0, 0.21))
            link.location = (hip + sock) * 0.5
            link.scale.z = ((hip - sock).length + 0.08) / 0.35
            link.rotation_euler = (hip - sock).to_track_quat('Z', 'Y').to_euler()
        self.mouth.scale = (1 - 0.53 * fear, 0.95, 1 - 1.98 * fear + cheer * 0.25)
