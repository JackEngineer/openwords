import argparse
import json
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from board import ART, HERE, OUT
from flavours import Sundae
from parlour import Host, shop, star
from shoot import save_scene
import stage
from stage import FRONT, SIDE, block, camera, cylinder, label, material, orb, pivot, ring

LINES = json.loads((HERE / 'lines.json').read_text())['covers']


def sign_letters(root):
    font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Songti.ttc')
    ivory = material('Lettering', 'ffefc7', 0.36, 0.06, 0.108, emission=0.682)
    text = label(LINES['trio'], (0.074, -0.204, 0), 0.54, ivory, root, font=font)
    text.data.extrude = 0.014
    text.data.bevel_depth = 0.002
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(text.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    letters = stage.obj('Letterpress', mesh, tuple(text.location), root, FRONT)
    curve = text.data
    bpy.data.objects.remove(text, do_unlink=True)
    bpy.data.curves.remove(curve, do_unlink=False)
    bpy.data.fonts.remove(font, do_unlink=True)
    bpy.context.view_layer.update()
    x = [v.co.x for v in mesh.vertices]
    z = [v.co.y for v in mesh.vertices]
    scale = 3.61 / (max(x) - min(x))
    letters.scale = (scale, scale, scale)
    letters.location.x = -(min(x) + max(x)) * 0.5 * scale
    letters.location.z = -(min(z) + max(z)) * 0.5 * scale
    if (max(z) - min(z)) * scale > 0.59:
        raise ValueError('牌面文字超出版心')


def marquee(m):
    root = pivot('Shop sign', (0.049, -0.13, 4.681), rotation=(-0.126, -0.034, -0.015))
    matte = material('Painted enamel', 'a6190c', 0.54, 0.012, grain=0.071)
    matte.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.119
    for w, h, y, c in [
        (4.52, 1.041, 0, m.darkred),
        (4.49, 1.012, -0.036, m.brass),
        (4.429, 0.952, -0.071, m.red),
        (4.383, 0.901, -0.089, m.gold),
        (4.348, 0.878, -0.11, matte),
    ]:
        block((0, y, 0), (w, 0.148, h), c, 0.072, root, steps=10)
    for s in (-1, 1):
        cylinder((s * 1.652, 0.051, 0.599), 0.022, 0.352, m.brass, root, r=0.009)
        for j in range(9):
            ring(
                (s * 1.652, 0.05, 0.647 + j * 0.083),
                0.056,
                0.013,
                m.brass,
                root,
                FRONT if j % 2 else SIDE,
                n=32,
            )
        star((s * 1.975, -0.205, 0), 0.138, m.brass, root)
        for k in range(-2, 3):
            orb((s * 2.093, -0.184, k * 0.158), (0.026, 0.019, 0.026), m.light, root)
    sign_letters(root)


def window(kind):
    m = shop()
    two = kind == 'duet'
    portrait = kind == 'tall'
    wide = kind == 'wide'
    if two:
        host = Host(m, 1.018)
        host.pose(x=-0.886, y=1.134, z=1.278, yaw=0.254, tilt=-0.159, cheer=0.738, key=0.247)
        host.toy.arms[0].rotation_euler = (-0.294, 2.516, -0.211)
        host.toy.arms[1].rotation_euler = (-0.188, -2.277, 0.214)
        Sundae(m, 1).settle(-1.192, -0.152, yaw=0.063)
        Sundae(m, 3).settle(1.192, -0.148, yaw=-0.113, sway=1.026)
        look = (0, 0, 1.985)
        w = 4.304
        for x, z, r in [
            (-1.688, 2.932, 0.131),
            (-1.529, 3.068, 0.049),
            (0.599, 3.381, 0.091),
            (-1.789, 2.748, 0.051),
        ]:
            star((x, -0.042, z), r, m.brass)
    else:
        host = Host(m, 0.953 if wide else 0.958)
        host.pose(x=-1.253, y=1.228, z=2.143, yaw=0.24, tilt=0.149, cheer=0.617, key=-0.106, nod=0.068)
        host.toy.arms[1].rotation_euler = (-0.162, -2.441, -0.183)
        host.toy.arms[0].rotation_euler = (-0.126, 1.228, 0.113)
        host.lift.scale = (0.92, 0.92, 1)
        for i in range(3):
            Sundae(m, i + 1).settle((i - 1) * 1.526, -0.134, yaw=(1 - i) * 0.093, sway=0.499 * (1 - i))
        look = (-1.431, 0, 1.821) if wide else (0.124, 0, 2.069 if portrait else 2.143)
        w = 8.812 if wide else 5.227 if portrait else 5.52
        for x, z, r in [
            (0.145, 3.43, 0.166),
            (0.412, 3.694, 0.07),
            (-2.103, 2.261, 0.052),
            (-2.108, 2.48, 0.103),
        ]:
            star((x, 0.006, z), r, m.brass)
        if kind == 'trio':
            marquee(m)
    camera(
        (look[0] + (0.136 if two else -0.127), -11.775, 3.047),
        look,
        36 * 11.775 / w,
        0.406 if wide else 0.832,
        focus=(-0.12, 0.048, 1.621),
    )


def build(kind, proof):
    w, h, _ = ART[kind]
    stage.setup(w, 5 if proof else 52, not proof)
    sc = stage.scene
    sc.name = kind
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 39 if proof else 100
    sc.render.image_settings.color_depth = '8' if proof else '16'
    sc.cycles.seed = 284
    sc.cycles.adaptive_threshold = 0.066 if proof else 0.013
    sc.frame_end = 1
    if proof:
        sc.cycles.device = 'CPU'
    window(kind)
    dest = OUT / ('proof' if proof else 'art')
    dest.mkdir(parents=True, exist_ok=True)
    sc.render.filepath = str(dest / (kind + '.png'))
    bpy.ops.render.render(write_still=True)
    if not proof:
        save_scene(dest / (kind + '.blend'))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--proof', action='store_true')
    p.add_argument('shots', nargs='*')
    args = p.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    for code in args.shots or ART:
        build(code, args.proof)
