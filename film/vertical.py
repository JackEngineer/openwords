from math import cos, pi, sin, tau

import numpy as np
from cut import between
from PIL import Image, ImageDraw
from printshop import COUNTS, INK, PAPER, RED, TERMS, URL, put
from titles import GOLD, crop, inked, lab, paper, paste, pull, reveal, scale, sparkle, wordmark

SIZE = 1080, 1920


def tick_paper(f):
    img = paper('light').transpose(Image.Transpose.ROTATE_270)
    d = ImageDraw.Draw(img)
    for side in (-1, 1):
        y = 960 + side * 1580
        for r in (899, 940):
            d.ellipse((540 - r, y - r, 540 + r, y + r), outline='#b79d6c', width=2)
        for i in range(69):
            a = i * 0.026 - 0.89 + f * 0.0012
            r = 931 if i % 5 == 0 else 914
            d.line(
                (540 + 901 * sin(a), y - 901 * side * cos(a), 540 + r * sin(a), y - r * side * cos(a)),
                fill='#b79d6c',
                width=3,
            )
        sparkle(d, 540, 960 + side * 638, 28, RED)
    return img


def ring(img, x, y, f, beat):
    t = (f - beat) / 12
    if not -0.42 < t < 1:
        return
    p = between(-0.42, 0, t) * (1 - t**2)
    r = 32 + 106 * max(0, t) ** 0.59
    halo = Image.new('RGBA', (300, 300))
    d = ImageDraw.Draw(halo)
    d.ellipse(
        (150 - r, 150 - r, 150 + r, 150 + r),
        fill=(164, 78, 36, int(38 * p)),
        outline=(208, 74, 36, int(255 * p)),
        width=6,
    )
    d.ellipse((133, 133, 167, 167), fill=(255, 237, 208, int(220 * p)))
    paste(img, halo, x - 150, y - 150)


def search(f):
    img = tick_paper(f)
    d = ImageDraw.Draw(img)
    settle = between(22, 48, f)
    y = round(692 - 107 * settle)
    wordmark(img, 142, y, 117)
    put(d, (540, y + 146), '开源专业词汇图鉴', 'zh', 51, '#534a3b', 'mm')
    k = sum(f >= t for t in (18, 23, 28, 33))
    bar = scale(crop(f'search{k}' if k else 'home', (26, 656, 418, 704)), 960)
    by = round(970 - 116 * settle)
    paste(img, bar, 60, by)
    if 0 < k and f < 39:
        x = round(60 + (44 + 14 * k) * 960 / 392)
        d.line((x, by + 41, x, by + 77), fill=RED, width=3)
    if f >= 36:
        t = between(36, 46, f)
        strip = Image.new('RGBA', (920, 320))
        dr = ImageDraw.Draw(strip)
        for row in (0, 313):
            dr.line((4, row, 916, row), fill='#baa77e', width=2)
        put(dr, (23, 107), TERMS[1]['zh'], 'song', 94)
        put(dr, (27, 223), TERMS[1]['en'], 'it', 72, RED)
        put(dr, (888, 107), '#001', 'mono', 50, '#716352', 'rm')
        strip.putalpha(strip.getchannel('A').point(lambda v: int(v * t)))
        paste(img, strip, 80, 1089 + 68 * (1 - t))
    ring(img, 418, 1237, f, 67)
    zoom = 0.069 * (1 - between(0, 25, f)) + 0.053 * between(61, 78, f)
    return pull(img, 1 + zoom, 540, 960 + 61 * between(61, 78, f))


def compare(f):
    img = tick_paper(68 + f)
    d = ImageDraw.Draw(img)
    mode, field = lab(f)
    live = mode == 'on'
    put(d, (540, 507), TERMS[1]['zh'], 'song', 122, INK, 'mm')
    put(d, (540, 633), TERMS[1]['en'], 'it', 72, RED, 'mm')
    field = scale(field, 1330)
    paste(img, field, (1080 - field.width) / 2, 767)
    bar = scale(crop(mode, (349, 572, 931, 632)), 1020)
    paste(img, bar, 30, 1241)
    ring(img, 300, 1291, f, 18)
    ring(img, 145, 1291, f, 85)
    status = '开启  /  多给 120 毫秒' if live else '关闭  /  没有宽限'
    if f < 18:
        status = '试试两种手感'
    put(d, (540, 1466), status, 'heavy', 54, ('#187553' if live else RED) if f >= 18 else INK, 'mm')
    zoom = 0.056 * (between(24, 62, f) - between(62, 79, f)) + 0.065 * between(94, 162, f)
    return pull(img, 1 + zoom, 540, 960)


def copy_prompt(f):
    img = tick_paper(228 + f)
    d = ImageDraw.Draw(img)
    put(d, (540, 549), '把这句话', 'song', 106, INK, 'mm')
    put(d, (540, 693), '发给 AI。', 'song', 106, INK, 'mm')
    y = int(861 + 91 * (1 - between(0, 12, f)))
    d.rounded_rectangle((65, y, 1015, y + 568), 48, fill='#f8f6f0', outline='#d3a497', width=3)
    source = 'copied' if f >= 30 else 'on'
    header = crop(source, (663, 689, 1090, 737))
    paste(img, scale(header, 876), 105, y + 26)
    text = TERMS[1]['promptExample']
    for i, line in enumerate(text.replace('coyote', '\ncoyote').replace('瞬间', '\n瞬间').splitlines()):
        put(
            d,
            (139, y + 222 + i * 90),
            ('“' if i == 0 else '') + line.strip() + ('”' if i == 2 else ''),
            'zh',
            52,
        )
    ring(img, 895, y + 79, f, 30)
    return pull(img, 1 + 0.043 * between(18, 59, f), 540, 960 + 22 * between(0, 59, f))


def prompt(f):
    img = paper('dark').transpose(Image.Transpose.ROTATE_270)
    d = ImageDraw.Draw(img)
    t = between(0, 36, f)
    for r in (459, 475, 508):
        d.ellipse((540 - r, 944 - r, 540 + r, 944 + r), outline='#a27f55', width=2)
    for i in range(120):
        a = (i / 120 + 0.53 * (1 - t)) * tau
        r = 416 if i % 5 == 0 else 434
        d.line(
            (540 + r * sin(a), 944 - r * cos(a), 540 + 455 * sin(a), 944 - 455 * cos(a)),
            fill=GOLD,
            width=5 if i % 5 == 0 else 2,
        )
    put(d, (540, 732), '让游戏等你', 'song', 76, PAPER, 'mm')
    put(d, (540, 973), f'{round(120*t):03}', 'num', 255, PAPER, 'mm')
    put(d, (540, 1182), 'ms', 'it', 124, GOLD, 'mm')
    for x in (347, 733):
        sparkle(d, x, 1190, 14, GOLD)
    put(d, (540, 1572), '离开平台后，晚按一下也能跳。', 'zh', 52, PAPER, 'mm')
    return pull(img, 1 + 0.051 * between(36, 65, f), 540, 960)


PAGES = {'search': search, 'compare': compare, 'copy': copy_prompt, 'prompt': prompt}


def gradient(img, values, alpha):
    mask = np.interp(np.linspace(0, 1, img.height), *zip(*values))
    matte = Image.fromarray((mask * 255 * alpha).astype('uint8')[:, None]).resize(SIZE)
    img.paste('#041118', (0, 0, *SIZE), matte)


def imprint(img, layer, alpha):
    if alpha < 1:
        layer.putalpha(layer.getchannel('A').point(lambda v: round(v * alpha)))
    paste(img, layer, 0, 0)


def endcard(img, f):
    t = between(-2, 12, f)
    gradient(img, [(0, 0.97), (0.224, 0.74), (0.319, 0), (0.618, 0), (0.731, 0.96), (1, 1)], 1)
    layer = Image.new('RGBA', SIZE)
    d = ImageDraw.Draw(layer)
    wordmark(layer, 173, 216 + 34 * (1 - t), 108, True)
    reveal(layer, '说不出的感觉，', 290, 369, 76, 'song', PAPER, f - 5, 1.7)
    reveal(layer, '原来有名字。', 330, 462, 76, 'song', GOLD, f - 14, 1.7)
    sub = f"{COUNTS['domains']} 个领域    /    {COUNTS['terms']} 个术语    /    {COUNTS['prompts']:,} 条提示词"
    put(d, (540, 1401), sub, 'zh', 35, PAPER, 'mm')
    qr = inked('visit.png')
    paste(layer, qr.resize((246, 246), Image.Resampling.NEAREST), 96, 1470)
    put(d, (390, 1549), '扫码打开开源词典', 'heavy', 50, PAPER)
    put(d, (390, 1633), URL.split('://')[1], 'mono', 28, GOLD)
    imprint(img, layer, t)


def decorate(img, shot, f):
    if shot == 'lost':
        p = between(-2, 9, f) * (1 - between(49, 61, f))
        gradient(img, [(0, 0.94), (0.25, 0.79), (0.48, 0)], p)
        layer = Image.new('RGBA', SIZE)
        reveal(layer, '我明明', 318, 384, 126, 'song', PAPER, f - 1, 2.1, 7)
        reveal(layer, '按了跳。', 344, 551, 135, 'song', GOLD, f - 12, 2.2, 7)
        imprint(img, layer, p)
    if shot == 'rewind':
        p = between(-1, 6, f) * (1 - between(27, 33, f))
        gradient(img, [(0, 0.95), (0.22, 0.8), (0.39, 0)], p)
        layer = Image.new('RGBA', SIZE)
        d = ImageDraw.Draw(layer)
        for x in (266, 325):
            x -= round(15 * sin(pi * (f + 3) / 10))
            d.polygon([(x, 328), (x + 51, 292), (x + 51, 364)], fill=GOLD)
        put(d, (426, 330), '同一次按键', 'song', 78, PAPER)
        imprint(img, layer, p)
    if shot == 'atlas' and f >= 85:
        gradient(img, [(0, 0), (0.16, 0.16), (0.209, 0.65), (0.272, 0)], between(85, 95, f))
        reveal(img, '片中还藏着这些词', 284, 417, 64, 'song', PAPER, f - 85, 1.25)
    if shot == 'brand':
        endcard(img, f)
    return img
