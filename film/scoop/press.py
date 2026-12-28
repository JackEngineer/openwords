import argparse
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))

from board import OUT, printer, size, version
import stage
from parlour import star
from shoot import save_scene
from stage import FRONT, SIDE, ZERO, block, cylinder, lamp, material, orb, pivot


def screw(x, z, angle, m):
    stud = pivot('Rosette', (x, -0.122, z), rotation=(0, angle, 0))
    cylinder(ZERO, 0.064, 0.035, m.rubber, stud, FRONT, 0.012)
    cylinder((0, -0.019, 0), 0.057, 0.042, m.brass, stud, FRONT, 0.012)
    block((0, -0.04, 0), (0.075, 0.009, 0.01), m.darkred, 0.003, stud)


def printer_body(tall):
    w, h = size(tall)
    width, height, top = printer(tall)
    scale = 300
    x = w / (2 * scale)
    y = h / (2 * scale)
    a = width / (2 * scale)
    z = y - top / scale
    k = z - height / scale
    sc = stage.scene
    stage.camera((0, -12, 0), ZERO, 55)
    sc.camera.data.type = 'ORTHO'
    sc.camera.data.ortho_scale = x * 2
    sc.camera.data.dof.use_dof = False
    m = stage.Paint()
    jade = material('Enamel', '064448', 0.246, 0.234, 0.34, grain=0.046)
    marine = material('Shell', '083036', 0.393, 0.072, 0.187, grain=0.053)
    block((0, 0.167, 0), (2 * x + 0.352, 0.481, 2 * y + 0.552), marine, 0.168)
    block((0, 0.024, 0), (2 * a + 0.165, 0.148, 2 * y + 0.216), jade, 0.068)
    for s in (-1, 1):
        for i in range(3 if tall else 10):
            xx = s * (a + 0.095 + i * 0.074)
            block((xx, -0.071, 0), (0.075, 0.08, 2 * y + 0.153), jade, 0.037, steps=9)
        for xx in (a + 0.024, x - 0.048):
            cylinder((xx * s, -0.099, 0), 0.012, 2 * y + 0.174, m.brass)
        if not tall:
            for zz in (y * 0.614, -y * 0.614):
                for r, d, color in (
                    (0.254, 0.098, m.darkred),
                    (0.234, 0.142, m.red),
                    (0.179, 0.166, m.gold),
                    (0.156, 0.181, jade),
                ):
                    cylinder((s * (x - 0.341), -0.101, zz), r, d, color, rot=FRONT, r=0.022, n=96)
                star((s * (x - 0.341), -0.196, zz), 0.118, m.brass)
            for index in range(-3, 4):
                zz = index * 0.195
                cylinder((s * (x - 0.341), -0.085, zz), 0.067, 0.127, m.gold, rot=FRONT, r=0.007)
                orb((s * (x - 0.341), -0.165, zz), (0.053, 0.034, 0.053), m.light)
    lid = pivot('Cutter', (0, 0, z))
    block((0, -0.133, 0.202), (2 * a + 0.392, 0.248, 0.682), m.darkred, 0.087, lid)
    block((0, -0.246, 0.215), (2 * a + 0.393, 0.187, 0.605), m.red, 0.09, lid, steps=12)
    block((0, -0.316, 0.007), (2 * a + 0.187, 0.138, 0.139), m.brass, 0.056, lid)
    block((0, -0.357, 0.004), (2 * a + 0.115, 0.114, 0.088), m.coal, 0.041, lid)
    cylinder((0, -0.384, 0.061), 0.053, 2 * a + 0.184, m.gold, lid, SIDE, 0.016, n=96)
    cylinder((0, -0.348, 0.32), 0.023, 2 * a + 0.165, m.brass, lid, SIDE)
    star((0, -0.351, 0.202), 0.119, m.brass, lid)
    for s in (-1, 1):
        for j in range(3):
            star((s * (0.187 + j * 0.146), -0.351, 0.202), 0.049 - j * 0.009, m.brass, lid)
        for zz in (0.177, 0.219):
            length = a - 0.761
            block((s * (0.624 + length / 2), -0.341, zz), (length, 0.019, 0.013), m.brass, 0.006, lid)
        cylinder((s * (a + 0.089), -0.342, 0.188), 0.076, 0.067, m.brass, lid, FRONT, 0.013)
        cylinder((s * (a + 0.089), -0.377, 0.188), 0.044, 0.012, m.darkred, lid, FRONT, 0.003)
        orb((s * (a + 0.089), -0.39, 0.188), (0.036, 0.019, 0.036), m.light, lid)
    panel = pivot('Foot', (0, 0, k - 0.043))
    for dz in (0, 0.052):
        cylinder((0, -0.101, -dz), 0.015, 2 * a, m.gold, panel, SIDE)
    bottom = -y
    tuck = 0.46 if tall else 0.171
    for s in (-1, 1):
        screw(s * (a - 0.102), k - tuck, 0.612 * s, m)
    if tall:
        for j in range(-10, 11):
            xx = j * 0.112
            for width, depth, material_ in ((0.083, -0.093, m.gold), (0.066, -0.101, m.rubber)):
                block(
                    (xx, depth, bottom + 0.617),
                    (width, 0.066, 0.207 + 0.23 * (1 - (abs(j) / 10) ** 1.73)),
                    material_,
                    0.031,
                )
        for s in (-1, 1):
            for j in range(2):
                block((s * 0.97, -0.088, bottom + 0.181 + j * 0.045), (1.029, 0.027, 0.017), m.brass, 0.008)
            star((0.217 * s, -0.111, bottom + 0.204), 0.061, m.brass)
        star((0, -0.111, bottom + 0.204), 0.122, m.brass)
    else:
        for i in range(-2, 3):
            star((i * 0.154, -0.111, bottom + 0.122), 0.081 - abs(i) * 0.021, m.brass)
    stage.ambient('ffe3cc', 0.271)
    sc.view_settings.exposure = -0.67
    lamp((-0.89, -4.687, 1.772), ZERO, 218, 'fff1d8', 3.7, 1.907).visible_glossy = False
    lamp((-3.094, -2.393, 3.847), ZERO, 256, 'ffdcad', 1.273, 4.18)
    lamp((3.552, -2.731, 0.488), ZERO, 193, 'dff9ff', 0.859, 5.86)
    lamp((-0.62, -1.072, -3.51), (0, 0, -y), 27, 'ffbe7b', 3.26, 0.537)


def shoot(tall, proof):
    w, h = size(tall)
    stage.setup(w, 5 if proof else 48, not proof)
    sc = stage.scene
    sc.name = 'Printer'
    sc.render.resolution_y = h
    sc.render.image_settings.color_depth = '8' if proof else '16'
    sc.cycles.device = 'CPU'
    sc.cycles.adaptive_threshold = 0.016
    sc.frame_end = 1
    sc.render.resolution_percentage = 40 if proof else 100
    printer_body(tall)
    folder = OUT / ('proof' if proof else 'press')
    folder.mkdir(exist_ok=True, parents=True)
    path = folder / ('printer-' + version(tall))
    sc.render.filepath = str(path.with_suffix('.png'))
    bpy.ops.render.render(write_still=True)
    if not proof:
        save_scene(path.with_suffix('.blend'))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--proof', action='store_true')
    args = p.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    for portrait in (True, False):
        shoot(portrait, args.proof)
