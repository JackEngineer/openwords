import argparse
from math import atan2, cos, pi, sin, sqrt, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from board import OUT, side
from cut import between, mix
import stage
from coffee import latte, saucer
from library import star
from models import lens, ribbon_sky, twinkle
from observatory import R, relief
from stage import cylinder, lamp, material, orb, pivot, ring, wire
from toy import Toy


def coffee_splash(m):
    rng = Random(571)
    drops = []
    foam = material('Steamed milk', 'fff0c3', 0.42, coat=0.11, grain=0.17)
    caramel = material('Golden coffee', 'bb5017', 0.19, coat=0.15)
    for j, (r, size) in enumerate([(0.942, 0.027), (1.04, 0.011), (1.13, 0.008)]):
        path = []
        for i in range(301):
            a = tau * i / 300
            u = r + 0.024 * cos(7 * a + j)
            x, y = -0.336 + u * cos(a), 0.17 + u * sin(a)
            path.append((x, y, 1.614 + 0.006 * sin(19 * a + j)))
        wire(path, size, foam)
    for i in range(52):
        a = rng.uniform(-pi, pi)
        d = rng.uniform(0.941, 1.261)
        x, y = -0.336 + d * cos(a), 0.17 + d * sin(a)
        if x * x + y * y > 1.44**2:
            continue
        z = rng.random() ** 4 * (0.4 if y < -0.38 else 0.67)
        radius = rng.uniform(0.018, 0.065)
        drop = orb(
            (x, y, 1.626 + z),
            (radius, radius, radius * 1.38),
            caramel if i % 3 else foam,
            rot=(0, 0.27 * x, 0),
        )
        drops.append((drop, z, radius))
    for a, x, y, z in [
        (0.244, -1.823, 0, 2.073),
        (0.127, 0.648, -0.684, 2.947),
        (0.152, -0.966, -1.077, 1.853),
    ]:
        star((x, y, z), a, m.light)
    return drops


def sitter(m):
    toy = Toy(m)
    toy.root.scale = (0.91,) * 3
    toy.pose(1.045, 1.372, y=-1.273, yaw=-0.214, nod=-0.253, tilt=0.103, cheer=0.169, key=0.169)
    toy.arms[1].rotation_euler.y = -2.406
    toy.arms[0].rotation_euler = (-0.749, 0.413, 0)
    for sign, (foot, link) in zip((-1, 1), toy.legs, strict=True):
        foot.location = (sign * 0.276, -0.632, 0.042 + sign * 0.089)
        foot.rotation_euler = (-0.625 - sign * 0.17, 0, 0.26 * sign)
        hip = toy.body.matrix_basis @ Vector((sign * 0.232, 0, -0.412))
        toe = foot.matrix_basis @ Vector((0, 0, 0.21))
        link.location = (hip + toe) * 0.5
        link.scale.z = ((hip - toe).length + 0.08) / 0.35
        link.rotation_euler = (hip - toe).to_track_quat('Z', 'Y').to_euler()
    return toy


def cafe(m, tall):
    rng = Random(75)
    stars = ribbon_sky(m, tall, 1165)
    stage.ambient('8694c3', 0.272)
    for i in range(80):
        x, y, z = rng.uniform(-5, 5), rng.uniform(1.89, 6), rng.uniform(0.4, 6.514)
        size = rng.uniform(0.007, 0.022)
        orb((x, y, z), (size,) * 3, m.light if i % 2 else m.ivory, n=12)
    jade = material('Lacquer', '132e38', 0.357, 0.26, 0.32, grain=0.2)
    cylinder((0, 0, -0.158), 3.57, 0.25, jade, r=0.053, n=192)
    for r, z, tube in [
        (3.522, -0.09, 0.056),
        (3.574, -0.225, 0.021),
        (3.216, -0.03, 0.009),
        (3.266, -0.03, 0.006),
        (2.781, -0.031, 0.006),
    ]:
        ring((0, 0, z), r, tube, m.brass, n=192)
    for i in range(64):
        a = tau * i / 64
        star((3.022 * cos(a), 3.022 * sin(a), -0.027), 0.127 if i % 4 == 0 else 0.043, m.brass, rot=(0, 0, a))
    saucer(m)
    cup = pivot('Cup')
    latte(m, cup)
    glaze = bpy.data.materials['Blood orange glaze']
    glaze.diffuse_color = (*stage.rgb('006975'), 1)
    glaze.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = glaze.diffuse_color
    cup.rotation_euler.z = 0.643
    moon = relief()
    moon.scale = (0.993 / R,) * 3
    moon.location = (-0.399, 0.174, 2.201)
    moon.rotation_euler = (-0.363, -0.143, 0.241)
    body = moon.children[0]
    for vertex in body.data.vertices:
        vertex.co *= 1 + (vertex.co.length - 1) * 1.33
    body.data.update()
    nodes = body.data.materials[0].node_tree.nodes
    nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.63
    ramp = nodes['Color Ramp'].color_ramp
    ramp.elements[0].position = 0.392
    ramp.elements[0].color = (*stage.rgb('b88239'), 1)
    ramp.elements[1].color = (*stage.rgb('ffd574'), 1)
    drops = coffee_splash(m)
    toy = sitter(m)
    for x, y, z, size in [
        (-2.22, 0.7, 3.64, 0.18),
        (-1.386, 0.87, 3.124, 0.099),
        (0.409, 1.4, 3.255, 0.188),
        (2.417, 1.08, 2.887, 0.103),
        (-1.967, -1.4, 1.536, 0.113),
    ]:
        star((x, y, z), size, m.light)
    lamp((-4.567, -1.94, 6.212), (0, 0, 1.7), 393, 'ffe2c0', 2.562, 1.17)
    lamp((4.66, -1.95, 4.51), (1, 0, 1.92), 169, 'aee3ff', 0.808, 3.26)
    lamp((1.18, 3.492, 5.2), (0, 0, 1.784), 576, 'ffa454', 2.968, 0.633)
    lamp((-1.14, -3.47, 1.934), (0, 0, 1.15), 44, 'fff1db', 1.038, 1.667)
    lamp((-2.93, 0.659, 1.413), (-1, 0, 1.08), 68, '7ac5ff', 0.825, 1.834)
    lamp((-2.536, -0.216, 2.879), (-0.42, 0.09, 2.12), 51, 'ffcf58', 0.39, 0.76)
    lamp((1.751, -3.58, 3.04), (1, -1.34, 2.32), 19, 'ffd598', 1.14, 1.04)
    x, z = (0.131, 2.389) if tall else (-1.472, 1.578)
    stage.camera((x, -12.816, z + 4.19), (x, 0, z), 89 if tall else 54, 1.17, (0.281, -0.666, 2.395))
    return moon, toy, stars, drops


class Rise:
    def __init__(self, m):
        self.moon, self.toy, self.stars, self.drops = cafe(m, True)
        self.moving = [
            self.moon,
            self.toy.body,
            self.toy.key,
            *self.toy.arms,
            *self.toy.eyes,
            *self.stars,
            *(drop for drop, _, _ in self.drops),
        ]

    def rise(self, f, u):
        pan = between(2, 43, f)
        lift = between(5, 42, f)
        self.moon.location.z = 2.201 + 0.926 * lift - 0.036 * sin(u * tau)
        twinkle(self.stars, f)
        for i, (drop, height, size) in enumerate(self.drops):
            t = f / 25
            drop.location.z = max(1.594, 1.626 + height + (i % 4) * 0.275 * t - 3.86 * t * t)
            drop.scale.z = size * mix(1.38, 0.4, between(1.637, 1.599, drop.location.z))
        watch = between(8, 32, f)
        kid = self.toy
        kid.key.rotation_euler.z = 0.169 + 0.59 * sin(0.132 * f)
        angle = 0.422 * pan
        kid.body.rotation_euler = (
            -0.253 - watch * 0.268,
            0.103 - watch * 0.237,
            -watch * 0.563 + angle * 0.89,
        )
        kid.arms[1].rotation_euler.y = -2.406 - 0.331 * sin(f * 0.453) + watch * 1.42
        for eye in kid.eyes:
            eye.scale.z = 1 - 0.92 * max(0, 1 - abs(f - 10) / 2.3)
        depth, elevation = 9.39, 3.26
        travel = 0.909 * pan + 0.091 * u
        self.moon.rotation_euler = (
            mix(-0.363, -atan2(elevation, depth), travel),
            -0.143 * (1 - travel),
            0.241 * (1 - travel) + angle,
        )
        target = Vector((0.131, 0, 2.389)).lerp(self.moon.location, travel)
        radius = mix(12.816, depth, travel)
        offset = Vector((radius * sin(angle), -radius * cos(angle), mix(4.19, elevation, travel)))
        focal = lens(True, sqrt(depth * depth + elevation * elevation - 0.993**2), 0.556, 0.993)
        focus = Vector((0.281, -0.666, 2.395)).lerp(target + offset.normalized() * 0.823, travel)
        stage.camera(target + offset, target, mix(89, focal, travel), 1.17, focus)


def capture(tall, proof, directory):
    directory.mkdir(exist_ok=True, parents=True)
    stage.setup(1080 if tall else 1920, 6 if proof else 52, not proof)
    scene = stage.scene
    scene.name = '杯中月'
    scene.render.resolution_y = 1920 if tall else 1080
    scene.render.resolution_percentage = 43 if proof else 100
    scene.render.image_settings.color_depth = '8' if proof else '16'
    scene.cycles.adaptive_threshold = 0.05 if proof else 0.014
    scene.cycles.seed = 151
    cafe(stage.Paint(), tall)
    path = directory / ('latte-' + side(tall))
    if not proof:
        scene.render.filepath = '//' + path.name
        bpy.context.preferences.filepaths.save_version = 0
        for area in bpy.context.screen.areas:
            if area.type == 'VIEW_3D':
                area.spaces.active.region_3d.view_perspective = 'CAMERA'
                area.spaces.active.overlay.show_overlays = False
                area.spaces.active.shading.color_type = 'MATERIAL'
        bpy.ops.wm.save_as_mainfile(filepath=str(path.with_suffix('.blend')), compress=True)
    scene.render.filepath = str(path.with_suffix('.png'))
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--proof', action='store_true')
    p.add_argument('--out', type=Path)
    args = p.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    directory = args.out or OUT / ('proof' if args.proof else 'art')
    for tall in (True, False):
        capture(tall, args.proof, directory)
