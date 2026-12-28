import argparse

import numpy as np
from PIL import Image, ImageDraw

from board import ART, OUT, cover
from finish import grade, rgb8
from lettering import drop_shadow, twins, words
from marks import CREAM, GOLD, TEXT, brand
from printshop import TERMS, put


def vignette(size, levels, side):
    w, h = size
    src = np.arange(w if side else h)
    strip = np.interp(src, *zip(*levels)).astype('uint8')
    mask = Image.fromarray(strip[None, :] if side else strip[:, None])
    overlay = Image.new('RGBA', (w, h), (3, 23, 27))
    overlay.putalpha(mask.resize((w, h)))
    return overlay


def titles(code, frame):
    size = frame.size
    titles = TEXT['covers']
    overlay = Image.new('RGBA', size)
    d = ImageDraw.Draw(overlay)
    if code in ('duet', 'trio'):
        top = [(0, 164), (222, 193), (301, 148), (405, 0)] if code == 'duet' else [(0, 0)]
        frame.alpha_composite(
            vignette(size, top + [(1170, 0), (1252, 96), (1328, 232), (1440, 223)], False)
        )
        if code == 'duet':
            words(d, 540, 259, titles[code], 139, '哪杯？', 936)
            twins(d, 540, 259, 424, 0)
        brand(overlay, 540, 1332, 68, CREAM)
        if code == 'trio':
            twins(d, 540, 1331, 306, 0)
    else:
        vertical = code == 'tall'
        if vertical:
            levels = [
                (0, 38),
                (161, 207),
                (365, 223),
                (483, 192),
                (578, 0),
                (1432, 0),
                (1542, 202),
                (1920, 192),
            ]
        else:
            levels = [(0, 254), (311, 249), (509, 221), (634, 176), (795, 0)]
        frame.alpha_composite(vignette(size, levels, not vertical))
        x = 540 if vertical else 371
        brand(overlay, x, 1573 if vertical else 209, 82 if vertical else 73, CREAM)
        top, bottom = titles['title']
        put(d, (x, 232 if vertical else 421), top, 'song', 179 if vertical else 132, CREAM, 'mm')
        twins(d, x, 230 if vertical else 418, 329 if vertical else 268, 0)
        put(d, (x + 28, 428 if vertical else 597), bottom, 'song', 197 if vertical else 153, GOLD, 'mm')
        term = TERMS[284]
        put(d, (x, 1712 if vertical else 801), term['zh'], 'song', 69 if vertical else 63, CREAM, 'mm')
        put(d, (x, 1809 if vertical else 889), term['en'], 'it', 63 if vertical else 57, GOLD, 'mm')
    drop_shadow(frame, overlay)


def card(code, proof):
    w, h, _ = ART[code]
    if proof:
        with Image.open(OUT / 'proof' / (code + '.png')) as img:
            frame = img.resize((w, h), Image.Resampling.BICUBIC).convert('RGBA')
        target = OUT / 'proof' / cover(code).name
    else:
        frame = rgb8(grade(OUT / 'art' / (code + '.png'), code != 'wide', 284, dimensions=(w, h))).convert(
            'RGBA'
        )
        target = cover(code)
    titles(code, frame)
    target.parent.mkdir(parents=True, exist_ok=True)
    frame.convert('RGB').save(target)
    print(target.name, frame.size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--proof', action='store_true')
    args = parser.parse_args()
    for code in ART:
        card(code, args.proof)
