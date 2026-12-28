from functools import lru_cache
from math import copysign, cos, exp, pi, sin, tau

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from board import OUT, printer, size, version
from cut import between
from marks import CHERRY, PINE, TEXT, brand, fade
from printshop import font, put
from titles import cursor, scale, sparkle

RED = '#be3722'
TAN = '#ae7e57'
WARM = '#fff7e3'


@lru_cache(maxsize=32)
def clip(name, width, box=None, ink=False):
    with Image.open(OUT / 'ui' / (name + '.png')) as source:
        image = source.crop(box) if box else source.copy()
        image = scale(image, width).convert('RGBA')
    if ink:
        dark = Image.new('RGBA', image.size, PINE)
        dark.putalpha(image.convert('L').point(lambda v: min(255, (255 - v) * 1.088)))
        return dark
    return image


def place(image, part, x, y):
    image.alpha_composite(part, (round(x - part.width / 2), round(y - part.height / 2)))


def divider(draw, x0, x1, y):
    for x in range(x0, x1, 23):
        draw.line((x, y, min(x + 12, x1), y), fill=TAN, width=3)


@lru_cache(maxsize=2)
def paper(tall):
    w, h, _ = printer(tall)
    image = Image.new('RGBA', (w, h), WARM)
    d = ImageDraw.Draw(image)
    for i in range(0, w + 24, 24):
        d.polygon([(i - 12, h), (i, h - 13), (i + 12, h)], (0, 0, 0, 0))
    for x in (0, w):
        for y in range(69, h - 42, 51):
            d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(0, 0, 0, 0))
    for x in (22, w - 22):
        d.line((x, 13, x, h - 43), fill='#e9bb8e', width=2)
    if tall:
        divider(d, 58, w - 58, 239)
        divider(d, 58, w - 58, 877)
    else:
        for y in range(85, h - 88, 25):
            d.line((w // 2, y, w // 2, y + 12), fill=TAN, width=3)
    for s in (-1, 1):
        x = w // 2 + s * 98
        d.line((x, h - 74, w // 2 + s * (w // 2 - 50), h - 74), fill=TAN, width=2)
        sparkle(d, w / 2 + s * 48, h - 74, 9, TAN)
    sparkle(d, w / 2, h - 74, 21, RED)
    return image


def ring(image, x, y, rx, ry, amount):
    if amount <= 0:
        return
    d = ImageDraw.Draw(image)
    pts = []
    for i in range(round(amount * 169) + 1):
        a = pi * 0.822 + i * tau / 151
        u = rx * cos(a) * (1 + 0.012 * cos(4 * a)) + (i - 79) * 0.029
        v = (
            ry * copysign(abs(sin(a)) ** 0.79, sin(a)) * (1 + 0.013 * sin(5 * a))
            - u * 0.033
            + (i - 79) * 0.095
        )
        pts.append((x + u, y + v))
    for i in range(1, len(pts)):
        width = round(6 + 4 * sin(i * 0.032) + 2 * cos(i * 0.074))
        d.line(pts[i - 1 : i + 1], fill=RED, width=max(width, 3))


def note(image, lines, x, y, f, start, widths):
    for i, (text, pt) in enumerate(zip(lines, widths, strict=True)):
        q = between(start + 4 * i, start + 6 + 4 * i, f)
        if not q:
            continue
        line = Image.new('RGBA', (820, 157))
        if font('song', pt).getlength(text) > line.width - 20:
            raise ValueError(text)
        put(ImageDraw.Draw(line), (410, 78), text, 'song', pt, PINE if i == 0 else CHERRY, 'mm')
        place(image, fade(line, q), x, y + (1 - q) * 19 + i * (widths[1] + 21))


def search(base, cap, f, tall):
    left, right = (454, 454) if tall else (379, 1111)
    brand(base, left, 100 if tall else 229, 85 if tall else 83, PINE)
    i = 1 + int(f >= 9) + int(f >= 14)
    query = clip('query' + str(i), 744 if tall else 618)
    place(base, query, left, 364 if tall else 433)
    if f >= 7:
        put(
            ImageDraw.Draw(cap),
            (left, 192 if tall else 622),
            TEXT['site'],
            'heavy',
            43 if tall else 50,
            PINE,
            'mm',
        )
    if f >= 15:
        t = between(15, 21, f)
        result = clip('result', 578 if tall else 539, (0, 12, 369, 133), True)
        english = clip('result', 337 if tall else 328, (0, 143, 369, 220), True)
        y = 608 if tall else 227
        place(base, fade(result.copy(), t), right, y + 26 * (1 - t))
        place(base, fade(english.copy(), t), right, y + (167 if tall else 165) + 26 * (1 - t))
        ring(cap, right, y - 4, 356 if tall else 327, 122, between(21, 36, f))
    note(cap, TEXT['search'], right, 999 if tall else 531, f, 26, (83, 103) if tall else (76, 89))


def copying(base, cap, f, tall):
    left, right = (454, 454) if tall else (379, 1111)
    brand(base, left, 132 if tall else 147, 94 if tall else 77, PINE)
    t = between(20, 30, f)
    d = ImageDraw.Draw(cap)
    ink = (179, 56, 40, round(255 * between(4, 8, f)))
    put(d, (left, 330 if tall else 322), TEXT['copy'][0], 'song', 83 if tall else 81, ink, 'mm')
    if not tall:
        panel = (
            clip('before', 617, (95, 796, 1705, 1761))
            if f < 16
            else clip('copied' if f >= 56 else 'panel', 617)
        )
        place(base, panel, right, 321 + 16 * (1 - between(3, 13, f)))
    if t < 1:
        options = clip('before' if f < 16 else 'bank', 768 if tall else 647, (0, 0, 1800, 798))
        cy = 609 if tall else 527
        place(base, fade(options.copy(), 1 - t), left, cy - 50 * t)
        if 4 <= f <= 23:
            action = between(4, 16, f)
            cursor(
                base, left - 82 + 227 * (1 - action), cy + (126 if tall else 103) + 90 * (1 - action), f, 16
            )
    if t > 0:
        choice = clip('choice', 742 if tall else 611)
        place(base, fade(choice.copy(), t), left, (501 if tall else 491) + 29 * (1 - t))
        if tall:
            snippet = clip('panel', 692, (66, 256, 733, 346), True)
            place(base, fade(snippet.copy(), t), left, 674 + 26 * (1 - t))
            put(d, (left, 781), '···', 'roman', 64, (160, 108, 74, round(t * 255)), 'mm')
    q = between(26, 35, f)
    if not q:
        return
    pos = 995 if tall else 641
    button = clip('success' if f >= 56 else 'button', 346 if f >= 56 else 293)
    if 52 <= f < 60:
        button = scale(button, button.width * (1 - 0.119 * (1 - abs(56 - f) / 4)))
    place(base, fade(button.copy(), q), left, pos + (1 - q) * 27)
    if 39 <= f <= 72:
        move = between(39, 56, f)
        exit_ = between(60, 72, f)
        approach, depart = (-79, 12) if tall else (97, 69)
        cursor(
            base,
            left + 81 + 217 * (1 - move) + 211 * exit_,
            pos + 31 + approach * (1 - move) + depart * exit_,
            f,
            56,
        )
    note_y = 1184 if tall else 591
    caption = Image.new('RGBA', (804, 131))
    put(ImageDraw.Draw(caption), (402, 64), TEXT['copy'][1], 'song', 76 if tall else 67, PINE, 'mm')
    place(cap, fade(caption, q), right, note_y + (1 - q) * 22)
    if f > 57:
        line = between(57, 71, f)
        start = right - (336 if tall else 301)
        d.line((start, note_y + 63, start + (right - start) * 2 * line, note_y + 59), fill=CHERRY, width=6)


@lru_cache(maxsize=2)
def enamel(tall):
    with Image.open(OUT / 'press' / ('printer-' + version(tall) + '.png')) as image:
        return image.convert('RGBA')


@lru_cache(maxsize=2)
def fibres(tall):
    w, h, _ = printer(tall)
    rng = np.random.default_rng(284)
    texture = rng.normal(0, 1.53, (h, w)).astype('f')
    y, x = np.ogrid[:h, :w]
    texture -= 1.49 * (2 * x / w - 1) ** 2
    texture -= 4.7 * np.cos(2 * pi * y / h + 0.1)
    return texture


def page(shot, f, tall, titles_only=False):
    w, h, slot = printer(tall)
    pw, ph = size(tall)
    base = paper(tall).copy()
    cap = Image.new('RGBA', (w, h))
    if shot == 'search':
        search(base, cap, f, tall)
    elif shot == 'copy':
        copying(base, cap, f, tall)
    else:
        raise ValueError(shot)
    age = max(0, f - 9)
    tension = sin(age * 0.785) * exp(-age * 0.194)
    feed = 1 - between(-2, 9, f)
    cut = round(h * (0.49 * feed - 0.008 * tension + 0.009 - 0.009 * sin(f * 0.079)))
    x = (pw - w) // 2
    y = slot - cut
    titles = Image.new('RGBA', (pw, ph))
    titles.alpha_composite(cap.crop((0, max(0, cut), w, h)), (x, max(y, slot)))
    if titles_only:
        return None, titles
    canvas = enamel(tall).copy()
    shadow = Image.new('RGBA', (pw, ph))
    shadow.paste((16, 12, 8, 154), (x + 8, slot + 19, x + w + 8, y + h + 20))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(17)))
    rgb = np.array(base)
    v = np.arange(h)[:, None]
    roll = np.maximum(v - cut, 0)
    shade = fibres(tall) - 142 * np.exp(-roll / 21) - 6.8 * np.exp(-(((roll - 67) / 41) ** 2))
    shade -= 8.4 * np.exp(-(((v - h + 81 + sin(f * 0.177) * 59) / 61) ** 2))
    rgb[:, :, :3] = np.clip(rgb[:, :, :3] + shade[:, :, None], 0, 255)
    sheet = Image.fromarray(rgb)
    canvas.alpha_composite(sheet.crop((0, max(0, cut), w, h)), (x, max(y, slot)))
    return np.asarray(canvas.convert('RGB'), dtype='<u2') * 257, titles
