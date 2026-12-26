import json
from functools import lru_cache
from math import cos, pi, sin, tau

import cv2
import numpy as np
from cut import between
from PIL import Image, ImageDraw, ImageFilter
from printshop import COUNTS, INK, OUT, PAPER, PRESS, RED, TERMS, URL, put

W, H = 1920, 1080
GOLD = '#f1c175'
DARK = '#12252b'
UI = OUT / 'ui'


@lru_cache(maxsize=1)
def geo():
    return json.loads((UI / 'boxes.json').read_text())


@lru_cache(maxsize=8)
def inked(file):
    with Image.open(PRESS / file) as src:
        return src.convert('RGBA')


@lru_cache(maxsize=16)
def crop(file, box):
    dpr = geo()['dpr']
    with Image.open(UI / f'{file}.png') as src:
        return src.crop(tuple(round(v * dpr) for v in box)).convert('RGB')


def paste(img, part, x, y):
    img.paste(part, (round(x), round(y)), part if part.mode == 'RGBA' else None)


def scale(img, w):
    return img.resize((round(w), round(img.height * w / img.width)), Image.Resampling.LANCZOS)


def sparkle(d, x, y, r, color):
    d.polygon([(x + r * cos(tau * j / 48) ** 3, y + r * sin(tau * j / 48) ** 3) for j in range(48)], fill=color)


def wordmark(canvas, x, y, h, light=False):
    mark = scale(inked('logo.png'), h)
    paste(canvas, mark, x, y - h * 0.5)
    d = ImageDraw.Draw(canvas)
    put(d, (x + h * 1.209, y - 1), 'OpenWords', 'roman', round(h * 0.976), PAPER if light else INK)


@lru_cache(maxsize=3)
def paper(base):
    y, x = np.mgrid[0:H, 0:W].astype('float32')
    r = ((x - W * 0.412) / W) ** 2 + ((y - H * 0.2) / H) ** 2 * 0.44
    v = np.random.default_rng(581).normal(0, 1.64, (H, W)).astype('float32')
    if base == 'light':
        rgb = [252, 249, 240]
        v += -19 * r + 1.88 * np.cos(x * 0.004 + y * 0.002)
    else:
        rgb = [20, 41, 48]
        v += -22 * r + 4 * np.cos(x * 0.006 - y * 0.001)
    return Image.fromarray(np.clip(np.add(v[:, :, None], np.float32(rgb)), 0, 255).astype('uint8'))


def folio(img, f, offset=0):
    d = ImageDraw.Draw(img)
    for s in (-1, 1):
        cx = 960 + s * 1620 + offset
        for r in (851, 859):
            d.ellipse((cx - r, 540 - r, cx + r, 540 + r), outline='#d6c3a1', width=2)
        for j in range(122):
            a = s * (j * pi / 120 + f * 0.0017)
            sz = 17 if j % 6 == 0 else 7
            d.line(
                (cx + 869 * cos(a), 540 + 869 * sin(a), cx + (869 + sz) * cos(a), 540 + (869 + sz) * sin(a)),
                fill='#c9ad78',
                width=2,
            )


def cursor(img, x, y, frame, hit):
    ang = -0.084
    x, y = round(x), round(y)
    p = max(0, 1 - abs(frame - hit) / 3)
    factor = 1.19 * (1 - 0.258 * p)
    layer = Image.new('RGBA', (208, 208))
    d = ImageDraw.Draw(layer)
    if 0 <= frame - hit < 11:
        t = (frame - hit) / 11
        r = 19 + 68 * (1 - (1 - t) ** 2)
        d.ellipse((97 - r, 97 - r, 97 + r, 97 + r), outline=(217, 72, 37, int(238 * (1 - t))), width=5)
    arrow = [
        (97 + (a * cos(ang) - b * sin(ang)) * factor, 97 + (a * sin(ang) + b * cos(ang)) * factor)
        for a, b in [(0, 0), (2, 54), (15, 42), (25, 61), (36, 55), (25, 36), (44, 34), (0, 0)]
    ]
    d.line(arrow, fill='#fffefa', width=9, joint='curve')
    d.polygon(arrow, fill=INK)
    shade = Image.new('RGBA', layer.size, (30, 25, 10, 0))
    shade.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(6)).point(lambda v: v * 0.23))
    paste(img, shade, x - 94, y - 88)
    paste(img, layer, x - 97, y - 97)


def pull(img, z, x=960, y=540, roll=0):
    mat = cv2.getRotationMatrix2D((x, y), roll, z)
    mat[:, 2] += (img.width / 2 - x, img.height / 2 - y)
    return Image.fromarray(
        cv2.warpAffine(np.asarray(img), mat, img.size, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    )


def reveal(img, text, x, y, size, face, color, f, interval=2.2, delay=8):
    for j, c in enumerate(text):
        t = between(0, delay, f - j * interval)
        if t > 0:
            cell = Image.new('RGBA', (size * 2, size * 2))
            put(ImageDraw.Draw(cell), (size * 0.5, size), c, face, size, color)
            if t < 1:
                cell.putalpha(cell.getchannel('A').point(lambda v: round(v * t)))
            paste(img, cell, x + j * size - size * 0.5, y - size + (1 - t) * size * 0.39)


def search(f):
    img = paper('light').copy()
    folio(img, f)
    d = ImageDraw.Draw(img)
    home = between(22, 48, f)
    y = round(287 - 53 * home)
    wordmark(img, 535, y, 121)
    put(d, (960, y + 131), '开源专业词汇图鉴', 'zh', 44, '#534a3b', 'mm')
    k = sum(f >= t for t in (18, 23, 28, 33))
    bar = crop(f'search{k}' if k else 'home', (26, 656, 418, 704))
    bar = scale(bar, 1344)
    paste(img, bar, 288, round(492 - 71 * home))
    if k:
        cx = round(288 + (44 + 14 * k) * 1344 / 392)
        cy = round(574 - 71 * home)
        if f < 39:
            d.line((cx, cy - 24, cx, cy + 24), fill=RED, width=4)
    ty = int(750 + (1 - between(36, 46, f)) * 68)
    if f >= 36:
        result = Image.new('RGBA', (1320, 253))
        dr = ImageDraw.Draw(result)
        dr.line((16, 26, 1304, 26), fill='#baac94', width=2)
        dr.ellipse((48, 115, 74, 141), fill=RED)
        put(dr, (115, 127), TERMS[1]['zh'], 'song', 79)
        put(dr, (476, 133), TERMS[1]['en'], 'it', 57, RED)
        put(dr, (1243, 133), '#001', 'mono', 43, '#746d60', 'rm')
        dr.line((16, 226, 1304, 226), fill='#baac94', width=2)
        result.putalpha(result.getchannel('A').point(lambda v: v * between(36, 46, f)))
        paste(img, result, 300, ty - 100)
    if f >= 41:
        t = between(41, 63, f)
        cursor(img, 1647 - 1027 * t, 601 + 201 * t - 126 * sin(t * pi), f, 67)
    z = between(63, 78, f)
    return pull(
        img,
        1 + 0.114 * (1 - between(0, 23, f)) + 0.179 * z,
        960 - 97 * z,
        540 + 67 * z,
        1.8 * (1 - between(0, 26, f)),
    )


def lab(f):
    mode = 'off' if 18 <= f < 85 else 'on'
    offset = 18 if mode == 'off' else 85
    k = min(50, max(0, round((f - offset) * 50 / 61)))
    with Image.open(UI / f'{mode}{k}.png') as sprite:
        return mode, sprite.convert('RGB')


def demonstration(f):
    img = paper('light').copy()
    d = ImageDraw.Draw(img)
    x = 212
    put(d, (x, 143), TERMS[1]['zh'], 'song', 111)
    put(d, (694, 153), TERMS[1]['en'], 'it', 75, RED)
    if f < 18:
        put(d, (1697, 156), '#001', 'mono', 55, RED, 'rm')
    else:
        live = f >= 85
        color = '#187553' if live else '#ac3825'
        size = 12 + 8 * (1 - between(0, 6, f - (85 if live else 18)))
        d.ellipse((1510 - size, 151 - size, 1510 + size, 151 + size), fill=color)
        put(d, (1697, 151), '开启' if live else '关闭', 'heavy', 62, color, 'rm')
    d.line((215, 241, 1705, 241), fill=INK, width=3)
    mode, sprite = lab(f)
    box = (323, 326, 957, 651)
    field = crop(mode, box).copy()
    rect = geo()['clip']
    r = geo()['dpr']
    field.paste(sprite, (r * (rect['x'] - box[0]), r * (rect['y'] - box[1])))
    field = scale(field, 1492)
    mask = Image.new('L', field.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, field.width - 1, field.height - 1), 32, fill=255)
    img.paste(field, (214, 264), mask)

    def target(name):
        a = geo()[name]
        return (
            214 + (a['x'] + 0.57 * a['width'] - box[0]) * 1492 / 634,
            264 + (a['y'] + 0.63 * a['height'] - box[1]) * 1492 / 634,
        )

    ux, uy = target('off')
    vx, vy = target('on')
    if f <= 37:
        t = between(0, 14, f)
        cursor(img, ux + 383 * (1 - t), uy + 249 * (1 - t) + 204 * between(22, 37, f), f, 18)
    if 64 <= f <= 108:
        t = between(64, 81, f)
        leave = between(91, 108, f)
        cursor(img, vx + 213 * (1 - t) - 156 * leave, vy + 207 * (1 - t) + 241 * leave, f, 85)
    zoom = 0.086 * between(24, 62, f) - 0.086 * between(62, 79, f) + 0.091 * between(94, 162, f)
    return pull(img, 1 + zoom, 960, 540 + zoom * 208)


def copy_prompt(f):
    img = paper('light').copy()
    d = ImageDraw.Draw(img)
    folio(img, 160 + f, 85)
    put(d, (960, 233), '把这句话发给 AI。', 'song', 107, INK, 'mm')
    f2 = f - 3
    source = 'copied' if f2 >= 27 else 'on'
    sub = (650, 680, 1101, 825)
    area = scale(crop(source, sub), 1476)
    x, y = 222, int(396 + 114 * (1 - between(-3, 12, f)))
    mask = Image.new('L', area.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, area.width - 1, area.height - 1), 54, fill=255)
    img.paste(area, (x, y), mask)
    t = between(1, 24, f2)
    cursor(
        img,
        1534 - 452 * (1 - t) - 118 * between(36, 58, f2),
        y + 124 + 512 * (1 - t) + 397 * between(36, 58, f2),
        f2,
        27,
    )
    return pull(img, 1 + 0.068 * between(19, 55, f), 960, 540 + 15 * between(0, 51, f))


def prompt(f):
    img = paper('dark').copy()
    d = ImageDraw.Draw(img)
    sweep = between(0, 36, f)
    for r in (845, 861, 895):
        d.ellipse((960 - r, 963 - r, 960 + r, 963 + r), outline='#936d43', width=2)
    for i in range(161):
        a = (i - 80) * 0.018 + 0.613 * (1 - sweep)
        r = 807 if i % 5 == 0 else 824
        d.line(
            (960 + r * sin(a), 963 - r * cos(a), 960 + 841 * sin(a), 963 - 841 * cos(a)),
            fill='#d3a963',
            width=4 if i % 5 == 0 else 2,
        )
    value = round(120 * sweep)
    put(d, (960, 341), '让游戏等你', 'song', 86, PAPER, 'mm')
    put(d, (1093, 613), f'{value:03}', 'num', 329, PAPER, 'rm')
    put(d, (1130, 660), 'ms', 'it', 148, GOLD)
    put(d, (960, 913), '离开平台后，晚按一下也能跳。', 'zh', 50, PAPER, 'mm')
    for x in (512, 1408):
        sparkle(d, x, 913, 16, GOLD)
    return pull(img, 1 + 0.074 * between(36, 65, f), 960, 540 + 18 * between(36, 65, f))


def brand(img, f):
    layer = Image.new('RGBA', img.size)
    d = ImageDraw.Draw(layer)
    t = between(-2, 12, f)
    wordmark(layer, 121, round(255 + 38 * (1 - t)), 101, True)
    reveal(layer, '说不出的感觉，', 123, 457, 78, 'song', PAPER, f - 5, 1.7)
    reveal(layer, '原来有名字。', 123, 563, 78, 'song', GOLD, f - 14, 1.7)
    info = f"{COUNTS['domains']} 个领域   /   {COUNTS['terms']} 个术语   /   {COUNTS['prompts']:,} 条提示词"
    put(d, (127, 667), info, 'zh', 33, '#f9ead2')
    qr = inked('visit.png')
    side = 287
    paste(layer, qr.resize((side, side), Image.Resampling.NEAREST), 120, 721)
    put(d, (443, 828), '扫码打开开源词典', 'heavy', 38, PAPER)
    put(d, (443, 898), URL.split('://')[1], 'mono', 27, GOLD)
    if t < 1:
        layer.putalpha(layer.getchannel('A').point(lambda v: int(v * t)))
    paste(img, layer, 0, 0)
    return img
