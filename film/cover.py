from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
OUT = HERE / 'dist'
STILLS = OUT / 'covers'


def pose(tall):
    from math import pi
    from random import Random
    import stage
    from stage import ambient, lamp, camera, block, orb
    from library import star, book, clock, shelves
    from toy import Toy

    rng = Random(731)
    m = stage.Paint()
    ambient('839bb5', 0.38)
    shelves(m, False, True)
    x = 0 if tall else 1.323
    dials = clock(m, (x * 1.57, 3.419, 1.079), 0.59 if tall else 0.672, False)
    dials[-1].rotation_euler.y = 2.36
    for i in (-1, 1):
        origin = x + i * 3.19
        y = -0.53 if i == -1 else 0.54
        for j, mat in enumerate([m.green if i < 0 else m.coral, m.ink, m.darkred, m.flour, m.green]):
            book(
                m,
                (origin, y, -0.43 - 0.71 * j - (0.14 if i == 1 else 0)),
                3.593,
                0.71,
                mat,
                'OPENWORDS' if j == 0 else '',
                i * 0.139 + j * 0.05,
                j,
                2.04,
            )
    t = Toy(m)
    t.root.name = 'Jump'
    t.pose(x=x, y=-1.02, z=0.11, tilt=-0.21, yaw=-0.249, leap=0.889, cheer=0.36, nod=-0.038, key=0.617)
    t.arms[1].rotation_euler.y -= 0.357
    for j in range(19):
        a = j / 18
        h = -0.417 + 2.854 * a * (1.31 - a)
        orb((x - 1.52 + 2.494 * a, -1.062, h), (0.024,) * 3, m.light)
    for i in range(85):
        pos = (x + rng.uniform(-4.29, 4.29), rng.uniform(0.18, 2.78), rng.uniform(-3.5, 5.86))
        if i % 3 == 0:
            star(pos, rng.uniform(0.03, 0.138), m.light)
        else:
            r = rng.uniform(0.013, 0.083)
            block(
                pos,
                (r, r * 1.631, 0.008),
                rng.choice([m.brass, m.coral, m.paper, m.edge]),
                0,
                None,
                (rng.uniform(0, pi), rng.uniform(0, pi), rng.uniform(0, pi)),
            )
    for dx, z, r in [(-1.18, 1.62, 0.114), (1.194, 2.181, 0.135), (0.984, 2.359, 0.048), (0.852, 0.133, 0.067)]:
        star((x + dx, -0.968, z), r, m.light)
    target = (x, -0.81, 1.11)
    lamp((x - 2, -3.3, 4.83), target, 347, 'ffe5bd', 3.13, 1.87)
    lamp((x + 0.27, -4.49, 1.22), target, 46, 'c9e7ff', 3.5)
    lamp((x + 2.87, -1.318, 2.471), target, 195, '94d9ff', 0.7, 2.35)
    lamp((x + 0.41, 2.066, 3.91), target, 673, 'ffd790', 2.8, 0.877)
    lamp((x - 2.27, 2.44, 3.12), (x * 1.4, 3.52, 1.25), 277, 'ffd7a8', 1.87, 2.6)
    lamp((-1, 3.1, 7), (0, 9, 2), 1229, 'ebb877', 4)
    camera(
        (0.09, -8.48, 1.59),
        (0, 0, 1.11),
        74 if tall else 47,
        0.507,
        (x, -1.535, 1.18),
        0.081 if tall else -0.057,
    )
    if tall:
        stage.scene.camera.data.shift_y = 0.226


def shoot(proof, folder):
    import bpy
    import stage

    for tall in [False, True]:
        width = (405 if tall else 720) if proof else (1080 if tall else 1920)
        stage.setup(width, 5 if proof else 36, not proof)
        scene = stage.scene
        scene.render.resolution_y = round(width * (16 / 9 if tall else 9 / 16))
        pose(tall)
        name = 'tall' if tall else 'wide'
        scene.render.filepath = str(folder / f'{name}.png')
        bpy.ops.render.render(write_still=True)
        if not proof:
            from shoot import save_camera_view

            save_camera_view(scene, name, folder)


def typeset(tall, folder):
    import numpy as np
    from PIL import Image, ImageDraw
    from editor import finish
    from cut import NAME
    from printshop import put, PAPER
    from titles import GOLD, wordmark, sparkle

    path = folder / ('tall.png' if tall else 'wide.png')
    size = (1080, 1920) if tall else (1920, 1080)
    with Image.open(path) as raw:
        img = finish(raw.resize(size), 719)
    d = ImageDraw.Draw(img)
    if tall:
        shade = [(0, 0.96), (0.21, 0.86), (0.375, 0.61), (0.532, 0), (0.814, 0.04), (0.91, 0.79), (1, 0.9)]
    else:
        shade = [(0, 0.95), (0.146, 0.92), (0.33, 0.779), (0.399, 0.53), (0.541, 0), (1, 0)]
    mask = np.interp(np.linspace(0, 1, 1920), *zip(*shade))
    fade = (mask * 255).astype('uint8')
    img.paste('#03121a', (0, 0, *size), Image.fromarray(fade[:, None] if tall else fade[None, :]).resize(size))
    if tall:
        wordmark(img, 311, 166, 68, True)
        put(d, (540, 342), '等你', 'song', 155, PAPER, 'mm')
        for x in (298, 782):
            sparkle(d, x, 342, 22, GOLD)
        put(d, (427, 555), '120', 'num', 237, GOLD, 'mm')
        put(d, (665, 594), '毫秒', 'song', 99, PAPER)
        put(d, (540, 1752), '说不出的感觉，原来有名字。', 'song', 51, PAPER, 'mm')
    else:
        wordmark(img, 133, 167, 76, True)
        put(d, (126, 423), '等你', 'song', 171, PAPER)
        put(d, (115, 669), '120', 'num', 265, GOLD)
        put(d, (581, 717), '毫秒', 'song', 100, PAPER)
        put(d, (143, 906), '说不出的感觉，原来有名字。', 'song', 48, PAPER)
        sparkle(d, 554, 403, 38, GOLD)
    img.save(folder / (NAME + ('-竖版封面.png' if tall else '-封面.png')))


if __name__ == '__main__':
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=STILLS)
    parser.add_argument('--proof', action='store_true')
    blender = '--' in sys.argv
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :] if blender else None)
    folder = args.out.resolve()
    folder.mkdir(exist_ok=True, parents=True)
    if blender:
        shoot(args.proof, folder)
    else:
        for tall in [False, True]:
            typeset(tall, folder)
