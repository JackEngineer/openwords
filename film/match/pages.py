from functools import lru_cache
from math import cos, pi, sin

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from board import OUT, crop
from cut import between, mix
from printshop import INK, RED, put
from titles import cursor, paste, scale, sparkle
from typecase import TERM, TEXT, center, mark, opacity, orbit

UI = OUT / 'ui'


@lru_cache(maxsize=2)
def sheet(tall):
    w, h = crop(tall)
    y, x = np.mgrid[:h, :w].astype('f')
    v = np.random.default_rng(214).standard_normal((h, w), dtype='f') * 1.97
    v -= 17 * (((x - 0.42 * w) / w) ** 2 + ((y - 0.34 * h) / h) ** 2)
    return Image.fromarray(np.clip(v[:, :, None] + np.float32([252, 248, 239]), 0, 255).astype('uint8'))


@lru_cache(maxsize=12)
def ui(name):
    with Image.open(UI / (name + '.png')) as image:
        return image.convert('RGB')


def centered(image, part, x, y):
    paste(image, part, x - part.width / 2, y - part.height / 2)


def search(image, titles, f, tall):
    x, y = (520, 347) if tall else (471, 363)
    mark(titles, x, y, 95)
    center(ImageDraw.Draw(titles), x, y + 114, TEXT['site'], 45, INK, 'zh')
    enter_bar = between(1, 8, f)
    bar = scale(ui('query1' if f < 14 else 'query2'), 737 if tall else 637).convert('RGBA')
    y_bar = (685 if tall else 661) + 31 * (1 - enter_bar)
    image.alpha_composite(opacity(bar, enter_bar), (round(x - bar.width / 2), round(y_bar - bar.height / 2)))
    enter = between(14, 24, f)
    if enter <= 0:
        return
    result = Image.new('RGBA', image.size)
    dx, dy = (522, 967) if tall else (1348, 324)
    dy += round(51 * (1 - enter))
    d = ImageDraw.Draw(result)
    center(d, dx, dy, TERM['zh'], 136 if tall else 128, INK)
    center(d, dx, dy + 135, TERM['en'], 71, RED, 'it')
    p = between(26, 38, f)
    if p:
        d.arc((dx - 319, dy - 103, dx + 319, dy + 103), 168, 168 + 346 * p, fill=RED, width=4)
    track = ui('track' + str(max(0, (f - 16) // 2)))
    track = scale(track, 903 if tall else 846)
    strip = Image.new('RGBA', image.size)
    centered(strip, track, dx, dy + (400 if tall else 387))
    image.alpha_composite(opacity(strip, enter))
    titles.alpha_composite(opacity(result, enter))


@lru_cache(maxsize=2)
def loupe(copied):
    disc = Image.new('RGBA', (1000, 1000))
    d = ImageDraw.Draw(disc)
    d.ellipse((31, 39, 980, 988), fill=(40, 19, 8, 64))
    disc = disc.filter(ImageFilter.GaussianBlur(15))
    d = ImageDraw.Draw(disc)
    d.ellipse((22, 22, 972, 972), fill='white', outline=RED, width=12)
    d.ellipse((45, 45, 949, 949), outline='#cfaa6a', width=4)
    button = ui('copied' if copied else 'template').crop((932 if copied else 977, 53, 1238, 179))
    centered(disc, scale(button, 806 if copied else 688), 497, 497)
    for y in (122, 872):
        sparkle(d, 497, y, 43, RED)
    return disc


def copy_form(image, titles, f, tall):
    t = between(2, 32, f)
    pos = (525, 350) if tall else (443, 276)
    mark(titles, *pos, 76 if tall else 73)
    d = ImageDraw.Draw(titles)
    center(d, pos[0], pos[1] + 172, TEXT['copy'], 99 if tall else 89, INK, emphasis='提示词', accent=RED)
    select = scale(ui('library').crop((26, 38, 1414, 704)), 872 if tall else 633)
    centered(image, select, pos[0], (800 if tall else 669) - round(16 * t))
    width = round(mix(887, 953, t)) if tall else round(mix(898, 984, t))
    card = scale(ui('copied' if f >= 43 else 'template'), width)
    x, y = (523, 1273) if tall else (1321, 527)
    centered(image, card, x, y)
    show = between(20, 36, f)
    bx = mix(x + card.width * 0.36, 746 if tall else 1580, show)
    by = mix(y - card.height * 0.33, 1097 if tall else 407, show)
    if show > 0:
        circle = scale(loupe(f >= 43), 201 + 284 * show - 28 * between(39, 43, f) * (1 - between(43, 47, f)))
        circle = opacity(circle, between(20, 28, f))
        image.alpha_composite(circle, (round(bx - circle.width / 2), round(by - circle.height / 2)))
    if 4 <= f <= 62:
        p = between(5, 38, f)
        q = between(48, 62, f)
        px = mix(x + card.width * 0.087, bx + 82, p) + 35 * q
        py = mix(y + card.height * 0.257, by + 46, p) + 125 * q
        layer = Image.new('RGBA', image.size)
        cursor(layer, px, py, f, 43)
        image.alpha_composite(opacity(layer, between(4, 11, f) * (1 - q)))


def prompt(image, titles, f, tall):
    d = ImageDraw.Draw(titles)
    dx, top = (517, 401) if tall else (493, 284)
    mark(titles, dx, top, 76)
    center(d, dx, top + 149, TEXT['fill'], 64 if tall else 61, INK, 'heavy')
    origin, y = (194, 787) if tall else (1069, 285)
    put(d, (origin - 37, y - 93), '“', 'roman', 143, RED)
    for j, line in enumerate(TEXT['prompt']):
        value = between(j * 3 - 5, j * 3 + 4, f)
        if value == 0:
            continue
        size = 102 if tall else 98
        baseline = y + j * (151 if tall else 159) + round((1 - value) * 28)
        entry = Image.new('RGBA', image.size)
        pen = ImageDraw.Draw(entry)
        term = ('黑胶唱片', '摩天轮', '', '顺时针')[j]
        prefix, word, suffix = line.partition(term) if term else (line, '', '')
        x = origin
        for k, color in [(prefix, INK), (word, RED), (suffix, INK)]:
            put(pen, (x, baseline), k, 'song', size, color)
            x += size * len(k)
        if j == 3:
            put(pen, (x - 21, baseline), '”', 'roman', 133, RED)
        titles.alpha_composite(opacity(entry, value))
    d = ImageDraw.Draw(image)
    cx, cy = (520, 1515) if tall else (493, 705)
    for j in range(3):
        x = cx + (j - 1) * 151
        r = 56
        d.ellipse((x - r, cy - r, x + r, cy + r), outline='#a68a50', width=3)
        a = f * 0.074 - j * pi / 2
        sparkle(d, x + r * cos(a), cy + r * sin(a), 17, RED)


def page(name, f, tall):
    image = sheet(tall).convert('RGBA')
    titles = Image.new('RGBA', image.size)
    orbit(image, f, tall)
    {'search': search, 'copy': copy_form, 'brief': prompt}[name](image, titles, f, tall)
    return image.convert('RGB'), titles
