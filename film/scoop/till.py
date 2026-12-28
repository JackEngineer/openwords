from math import exp, pi, sin

from board import PRICES
from cut import between, mix
from parlour import shop, star
from stage import FRONT, SIDE, ZERO, block, camera, cylinder, label, orb, pivot


def enamel_box(pos, dims, colour, gold, r, parent=None):
    x, y, z = pos
    a, b, c = dims
    block(pos, dims, colour, r, parent, steps=11)
    block((x, y, z - c * 0.289), (a + 0.012, b + 0.012, c * 0.19), gold, 0.034, parent)


def drawer(m, body):
    box = pivot('Cash drawer', (0, 0.014, 0.37), body)
    enamel_box(ZERO, (2.506, 1.864, 0.386), m.darkred, m.brass, 0.066, box)
    block((0, -0.926, 0), (2.497, 0.128, 0.375), m.red, 0.058, box)
    block((0, -1.008, 0), (2.298, 0.061, 0.295), m.brass, 0.027, box)
    block((0, -1.022, 0), (2.261, 0.06, 0.26), m.jade, 0.028, box)
    for s in (-1, 1):
        cylinder((0.295 * s, -1.09, 0), 0.046, 0.157, m.brass, box, FRONT, 0.011)
        cylinder((0.295 * s, -1.062, 0), 0.082, 0.042, m.gold, box, FRONT, 0.007)
        for j in range(4):
            star(((0.575 + j * 0.136) * s, -1.066, 0), 0.055 - j * 0.007, m.brass, box)
    cylinder((0, -1.163, 0), 0.051, 0.718, m.brass, box, SIDE, 0.022)
    for j in range(5):
        x = (j - 2) * 0.474
        block((x, 0, 0.20), (0.411, 1.57, 0.014), m.ink, 0.006, box)
        for k in range(4):
            cylinder((x, -0.663 + k * 0.348, 0.22), 0.147, 0.038, m.gold, box, r=0.009, n=48)
    return box


def keys(m, body):
    board = pivot('Keyboard', (0, -0.222, 0.965), body, (0.361, 0, 0))
    block(ZERO, (2.633, 1.764, 0.24), m.red, 0.113, board, steps=11)
    block((0, 0, 0.116), (2.497, 1.596, 0.068), m.brass, 0.033, board)
    block((0, 0, 0.133), (2.455, 1.554, 0.075), m.jade, 0.031, board)
    price_key = None
    for i in range(3):
        for j in range(4):
            n = i * 4 + j
            x, y = (j - 1.5) * 0.532, (i - 1) * 0.467
            cylinder((x, y, 0.171), 0.193, 0.014, m.rubber, board, r=0.003)
            key = pivot('Key ' + str(n + 1), (x, y, 0.235), board)
            cylinder((0, 0, -0.013), 0.082, 0.193, m.brass, key, r=0.018)
            cylinder((0, 0, 0.102), 0.192, 0.082, m.brass, key, r=0.016)
            disk = m.claret if n == 2 else m.creme if j != 3 else m.lacquer
            cylinder((0, 0, 0.158), 0.175, 0.073, disk, key, r=0.019)
            label(
                '123+456-789='[n], (0, 0, 0.196), 0.209, m.jade if disk == m.creme else m.spark, key, ZERO
            )
            if n == 2:
                price_key = key
    return price_key


def display(m, housing):
    body = pivot("Till sign", (0, 0.359, 0.178), housing)
    block((0, 0.522, 1.61), (2.526, 0.604, 0.445), m.red, 0.206, body, steps=12)
    block((0, 0.169, 1.472), (2.465, 0.121, 0.389), m.brass, 0.058, body)
    block((0, 0.138, 1.472), (2.428, 0.108, 0.348), m.jade, 0.041, body)
    label('OPENWORDS', (0, 0.078, 1.467), 0.181, m.brass, body, space=1.307)
    for s in (-1, 1):
        star((s * 0.944, 0.071, 1.47), 0.083, m.brass, body)
        cylinder((s * 1.117, 0.375, 1.98), 0.086, 1.01, m.brass, body, r=0.022)
        cylinder((s * 1.106, 0.375, 2.267), 0.139, 0.233, m.gold, body, SIDE, 0.024)
    block((0, 0.947, 2.267), (2.447, 0.157, 1.131), m.red, 0.078, body, steps=9)
    wheel = pivot('Total', (0, 0.375, 2.267), body)
    block(ZERO, (2.154, 0.191, 0.977), m.brass, 0.088, wheel, steps=9)
    for i, price in enumerate([PRICES[1], PRICES[3]]):
        sign = pivot(str(price), ZERO, wheel, (i * pi, 0, 0))
        block((0, -0.073, 0), (2.076, 0.097, 0.908), m.jade, 0.047, sign, steps=8)
        for s in (-1, 1):
            orb((s * 0.945, -0.124, 0), (0.038, 0.014, 0.038), m.brass, sign)
        label('¥', (-0.456 if i else -0.311, -0.128, -0.035), 0.546, m.spark, sign)
        label(str(price), (0.167, -0.128, 0), 0.913, m.spark, sign, space=0.97)
    return wheel


class Till:
    def __init__(self, tall):
        m = shop()
        self.tall = tall
        body = pivot('Register', (0, 0.055, 0))
        enamel_box((0, 0.08, 0.081), (2.84, 2.079, 0.162), m.jade, m.gold, 0.077, body)
        block((0, 0.452, 0.646), (2.735, 1.533, 0.091), m.red, 0.037, body)
        for i in (-1, 1):
            block((1.329 * i, 0.081, 0.436), (0.127, 2.045, 0.571), m.red, 0.052, body)
            block((1.329 * i, 0.081, 0.238), (0.135, 2.057, 0.057), m.brass, 0.021, body)
        block((0, 1.016, 0.41), (2.709, 0.144, 0.504), m.red, 0.062, body)
        block((0, 0.911, 1.025), (2.659, 1.04, 1.24), m.red, 0.214, body, steps=12)
        for s in (-1, 1):
            for i in range(5):
                block((1.33 * s, 0.511 + i * 0.117, 1.018), (0.029, 0.052, 0.368), m.darkred, 0.014, body)
            cylinder((1.353 * s, 0.817, 1.273), 0.123, 0.204, m.brass, body, SIDE, 0.017)
            cylinder((1.441 * s, 0.817, 1.273), 0.084, 0.086, m.jade, body, SIDE, 0.023)
        self.drawer = drawer(m, body)
        self.key = keys(m, body)
        self.wheel = display(m, body)
        self.moving = [self.drawer, self.key, self.wheel]

    def bill(self, f):
        bounce = max(0, f - 24)
        spring = sin(bounce * 1.223) * exp(-bounce * 0.241)
        self.key.location.z = 0.235 - 0.101 * (between(7, 12, f) - between(16, 22, f))
        self.wheel.rotation_euler.x = pi * between(12, 24, f) + 0.102 * spring
        self.drawer.location.y = 0.014 - 0.461 * between(19, 31, f) + 0.46 * between(48, 61, f)
        t = between(2, 51, f)
        slide = between(0, 64, f)
        x = 0.146 if self.tall else -1.203
        w = mix(4.48, 3.978, t) if self.tall else mix(7.81, 7.71, t)
        y = -8.1 - 0.071 * slide
        camera(
            (x + 2.47 - 2.133 * slide, y, 5.031 - 1.189 * t),
            (x, 0.151, 1.421 + 0.075 * t if self.tall else 1.336),
            36 * 8.55 / w,
            0.86 if self.tall else 0.417,
            focus=(0, 0.457, 2.131),
        )
