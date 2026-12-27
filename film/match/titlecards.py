import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from board import NAME, OUT, side
from finish import grade, plate, rgb8
from printshop import PAPER, put
from titles import sparkle
from typecase import GOLD, center, mark


def wash(image, stops, horizontal=False):
    w, h = image.size
    strength = np.interp(np.linspace(0, 1, w if horizontal else h), *zip(*stops))
    x = (strength * 255).astype('uint8')
    matte = Image.fromarray(x[None, :] if horizontal else x[:, None]).resize(image.size)
    image.paste('#041623', (0, 0, w, h), matte)


def comparison():
    moon, cup = (rgb8(plate(i, True)) for i in (24, 25))
    moon.paste(cup.crop((540, 0, 1080, 1920)), (540, 0))
    return moon


def match_card(base):
    image = base.crop((0, 241, 1080, 1681))
    d = ImageDraw.Draw(image)
    d.line((539, 0, 539, 1440), '#ffe6a6', width=4)
    wash(image, [(0, 0.97), (0.093, 0.916), (0.177, 0.859), (0.216, 0.772), (0.271, 0.025), (0.34, 0)])
    center(d, 540, 110, '月亮怎么', 128)
    center(d, 578, 253, '剪进咖啡？', 147, GOLD)
    for x in (191, 889):
        sparkle(d, x, 110, 22, GOLD)
    for y in (365, 1073):
        sparkle(d, 540, y, 20, PAPER)
    return image


def poster(base, feed=False):
    image = base.crop((0, 196, 1080, 1636)) if feed else base.copy()
    d = ImageDraw.Draw(image)
    if feed:
        wash(image, [(0, 0.93), (0.12, 0.745), (0.257, 0.51), (0.41, 0)])
        mark(image, 540, 93, 55, True)
        y = 222
    else:
        wash(
            image,
            [(0, 0.952), (0.14, 0.813), (0.286, 0.49), (0.41, 0), (0.82, 0), (0.908, 0.895), (1, 0.965)],
        )
        mark(image, 540, 206, 67, True)
        y = 373
        center(d, 540, 1749, '匹配剪辑', 65)
        center(d, 540, 1831, 'Match cut', 53, GOLD, 'it')
    center(d, 540, y, '把月亮', 144)
    center(d, 540, y + 174, '剪进咖啡', 168, GOLD)
    for x in (239, 841):
        sparkle(d, x, y, 24, GOLD)
    return image


def horizontal(base):
    image = base.copy()
    wash(image, [(0, 0.98), (0.235, 0.928), (0.367, 0.764), (0.488, 0)], True)
    d = ImageDraw.Draw(image)
    mark(image, 326, 191, 70, True)
    put(d, (117, 411), '把月亮', 'song', 152, PAPER)
    put(d, (117, 614), '剪进咖啡', 'song', 168, GOLD)
    sparkle(d, 652, 411, 34, GOLD)
    put(d, (132, 860), '匹配剪辑', 'zh', 55, PAPER)
    put(d, (389, 860), 'Match cut', 'it', 60, GOLD)
    return image


def make(folder, draft=None):
    folder.mkdir(exist_ok=True, parents=True)
    art = {}
    for tall in [True, False]:
        file = (draft or OUT / 'art') / ('latte-' + side(tall) + '.png')
        if draft:
            with Image.open(file) as image:
                art[tall] = image.convert('RGB').resize(
                    (1080, 1920) if tall else (1920, 1080), Image.Resampling.LANCZOS
                )
        else:
            art[tall] = rgb8(grade(file, tall, 577))
    split = comparison()
    for label, image in [
        ('3x4-对齐', match_card(split)),
        ('3x4-杯中月', poster(art[True], True)),
        ('竖屏封面', poster(art[True])),
        ('横屏封面', horizontal(art[False])),
    ]:
        image.save(folder / f'{NAME}-{label}.png')
    if not draft:
        split.save(OUT / 'art/match.png')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--draft', type=Path)
    p.add_argument('--out', type=Path)
    args = p.parse_args()
    make(args.out or OUT / ('proof' if args.draft else 'covers'), args.draft)
