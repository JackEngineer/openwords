import json
from functools import lru_cache
from math import cos, pi, sin

import numpy as np
import qrcode
from PIL import Image, ImageDraw, ImageFilter

from board import HERE, OUT, URL, crop
from cut import between
from printshop import INK, PAPER, RED, TERMS, font, put
from titles import paste, scale, sparkle

GOLD = '#ffce7c'
BLUE = '#081d2e'
TEXT = json.loads((HERE / 'lines.json').read_text())
TERM = TERMS[151]


@lru_cache(maxsize=1)
def logo():
    with Image.open(OUT / 'press/logo.png') as image:
        return image.convert('RGBA')


@lru_cache(maxsize=1)
def visit():
    qr = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_Q, box_size=9, border=4, mask_pattern=2
    )
    qr.add_data(URL)
    qr.make(fit=True)
    return qr.make_image(fill_color=INK, back_color=PAPER).convert('RGB')


def mark(image, cx, cy, height, light=False):
    text = 'OpenWords'
    size = round(height * 0.977)
    dx = height * 1.207
    left = cx - (font('roman', size).getlength(text) + dx) / 2
    paste(image, scale(logo(), height), left, cy - height / 2)
    put(ImageDraw.Draw(image), (left + dx, cy), text, 'roman', size, PAPER if light else INK)


def opacity(image, value):
    if value < 1:
        image.putalpha(image.getchannel('A').point(lambda p: round(p * value)))
    return image


def center(d, x, y, line, size, color=PAPER, face='song', emphasis='', accent=GOLD):
    family = font(face, size)
    width = family.getlength(line)
    if width > 1610:
        raise ValueError(line)
    a = x - width / 2
    if not emphasis:
        put(d, (x, y), line, face, size, color, 'mm')
        return
    prefix, focus, suffix = line.partition(emphasis)
    for text, ink in [(prefix, color), (focus, accent), (suffix, color)]:
        put(d, (a, y), text, face, size, ink)
        a += family.getlength(text)


@lru_cache(maxsize=6)
def shade(tall, dense, end=False):
    w, h = crop(tall)
    layer = Image.new('RGBA', (w, h), BLUE)
    if tall:
        levels = [(0, 0.61), (0.099, 0.75), (0.183, 0.81), (0.231, 0.62), (0.325, 0)]
        if end:
            levels = [(0, 0.8), (0.18, 0.92), (0.276, 0.8), (0.418, 0)]
    elif end:
        levels = [(0, 0.98), (0.23, 0.97), (0.41, 0.91), (0.47, 0.68), (0.573, 0)]
    else:
        levels = [(0, 0.974), (0.155, 0.92), (0.226, 0.785), (0.32, 0.16), (0.351, 0)]
    v = np.interp(np.linspace(0, 1, h if tall else w), *zip(*levels))
    strength = 254 if dense or end else 169
    a = np.round(v * strength).astype('uint8')
    mask = Image.fromarray(a[:, None] if tall else a[None, :]).resize((w, h))
    if not tall and not end:
        y = np.interp(np.linspace(0, 1, h), [0, 0.3, 0.53, 0.79], [1, 1, 0.69, 0])
        mask = Image.fromarray((y[:, None] * a[None, :]).astype('uint8'))
    layer.putalpha(mask)
    return layer


def headline(tall, key, age):
    emphasis = {
        'watch': '圆',
        'hook': '两刀',
        'fast': '咖啡',
        'cut': '切',
        'resize': '一样大',
        'center': '圆心',
        'align': '圆心',
        'turn': '同向',
    }
    text = TEXT[key]
    layer = shade(tall, key != 'watch' or age >= 25).copy()
    writing = Image.new('RGBA', layer.size)
    d = ImageDraw.Draw(writing)
    rise = 13 * (1 - between(0, 8, age)) - 6 * between(11, 72, age)
    if tall:
        size = min(115, 872 // len(text))
        y = round(338 + rise)
        center(d, 521, y, text, size, emphasis=emphasis[key])
    else:
        split = dict(watch=2, hook=3, resize=3, center=2, cut=0, turn=3)[key]
        lines = [text[:split], text[split:].lstrip('，')] if split else [text]
        size = min(111, 421 // max(map(len, lines)))
        for j, line in enumerate(lines):
            focus = emphasis[key] if emphasis[key] in line else ''
            center(d, 297, round(243 + rise + j * size * 1.246), line, size, emphasis=focus)
    shadow = Image.new('RGBA', writing.size, BLUE)
    shadow.putalpha(writing.getchannel('A').filter(ImageFilter.GaussianBlur(8)).point(lambda a: a * 0.52))
    layer.alpha_composite(shadow, (0, 5))
    layer.alpha_composite(writing)
    return layer


def ending(f, tall, short=False):
    if tall and short:
        image = shade(True, True, True).copy()
        mark(image, 515, 319, 91, True)
        center(ImageDraw.Draw(image), 514, 445, TEXT['site'], 46, PAPER, 'zh')
        return opacity(image, between(-2, 4, f) * (1 - between(35, 41, f)))
    image = shade(tall, True, True).copy()
    d = ImageDraw.Draw(image)
    if tall:
        mark(image, 521, 309 - round(13 * between(0, 66, f)), 83, True)
        center(d, 521, 421, TEXT['site'], 43, PAPER, 'zh')
        center(d, 524, 588 - round(12 * between(6, 41, f)), TEXT['next'], 82, emphasis='下一刀')
        return opacity(image, between(-2, 7, f) * (1 - between(58, 68, f)))
    mark(image, 460, 202, 99, True)
    center(d, 460, 346, TEXT['site'], 49, GOLD, 'zh')
    d.line((121, 441, 781, 441), fill='#bca47b', width=2)
    sparkle(d, 452 + 175 * sin(f * 0.018), 441, 14, GOLD)
    qr = visit()
    paste(image, qr, 108, 510)
    put(d, (539, 596), 'Match cut', 'it', 59, GOLD)
    put(d, (539, 701), TEXT['qr'][0], 'song', 58, PAPER)
    put(d, (510, 796), TEXT['qr'][1], 'song', 54, PAPER)
    return opacity(image, between(-3, 6, f))


def orbit(image, f, tall):
    w, h = image.size
    draw = ImageDraw.Draw(image)
    r = 1016 if tall else 1399
    for s in (-1, 1):
        x = w / 2 + s * 61
        y = h / 2 + s * (h / 2 + r - (177 if tall else 76))
        for width in (r, r + 10):
            draw.ellipse((x - width, y - width, x + width, y + width), outline='#c7a470', width=2)
        for i in range(54):
            a = -s * pi / 2 + (i - 27) * 0.032 + f * 0.000879
            p = r - (26 if i % 4 == 0 else 11)
            draw.line(
                (x + p * cos(a), y + p * sin(a), x + r * cos(a), y + r * sin(a)), fill='#bfa071', width=2
            )
            if i % 14 == 0:
                sparkle(draw, x + r * cos(a), y + r * sin(a), 17, RED)
