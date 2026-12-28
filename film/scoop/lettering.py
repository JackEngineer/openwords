from functools import lru_cache
from math import exp, sin

import numpy as np
import qrcode
from PIL import Image, ImageDraw, ImageFilter

from board import URL, size
from cut import between
from marks import CREAM, GOLD, TEXT, brand, fade
from printshop import font, put
from titles import sparkle

QR_START = 33


@lru_cache(maxsize=10)
def shade(tall, zone):
    w, h = size(tall)
    color = (3, 22, 25)
    if tall:
        if zone == 'price':
            points = [(1220, 0), (1350, 128), (1438, 227), (1514, 204), (1650, 0)]
        elif zone == 'high':
            points = [(0, 80), (185, 137), (276, 203), (357, 190), (415, 0)]
        elif zone == 'ending':
            points = [(0, 218), (243, 223), (384, 219), (486, 195), (692, 0)]
        elif zone == 'double':
            points = [(0, 136), (190, 173), (323, 197), (432, 202), (536, 0)]
        else:
            points = [(0, 0), (193, 71), (292, 181), (374, 199), (447, 136), (512, 0)]
    elif zone == 'ending':
        points = [(0, 255), (365, 254), (590, 248), (730, 195), (866, 0)]
    else:
        points = [(0, 247), (243, 235), (432, 221), (581, 189), (712, 57), (835, 0)]
    strength = np.interp(np.arange(h if tall else w), *zip(*points))
    line = np.rint(strength).astype('uint8')
    mask = Image.fromarray(line[:, None] if tall else line[None, :])
    result = Image.new('RGBA', (w, h), color)
    result.putalpha(mask.resize((w, h)))
    return result


def words(d, x, y, line, pts, highlight, max_width):
    family = font('song', pts)
    width = family.getlength(line)
    if width > max_width:
        raise ValueError((line, width, max_width))
    left = x - width / 2 + (pts * 0.157 if line.endswith(('？', '。')) else 0)
    for part, ink in zip(line.partition(highlight), (CREAM, GOLD, CREAM), strict=True):
        put(d, (left, y), part, 'song', pts, ink)
        left += family.getlength(part)


def twins(d, x, y, offset, f):
    for s in (-1, 1):
        r = 1 + 0.22 * sin(0.231 * f + s * 0.64)
        sparkle(d, x + s * offset, y, 22 * r, GOLD)
        sparkle(d, x + s * (offset + 34), y - 18, 9 / r, CREAM)


def drop_shadow(canvas, letters):
    bbox = letters.getbbox()
    if not bbox:
        return
    x, y, w, h = bbox
    x -= 39
    y -= 39
    area = letters.crop((x, y, w + 39, h + 39))
    dark = Image.new('RGBA', area.size, (0, 9, 16))
    dark.putalpha(area.getchannel('A').filter(ImageFilter.GaussianBlur(12)))
    canvas.alpha_composite(dark, (x + 1, y + 9))
    canvas.alpha_composite(area, (x, y))


def single(tall, text, accent, pts, clock, enter=1, *, zone='main', row=355, alpha=1):
    if enter * alpha <= 0:
        return Image.new('RGBA', size(tall))
    canvas = shade(tall, zone).copy()
    line = Image.new('RGBA', canvas.size)
    d = ImageDraw.Draw(line)
    x, y = (540, row) if tall else (397, 507)
    y += round((1 - enter) * 27)
    p = pts if tall else min(pts, round(611 / len(text)))
    words(d, x, y, text, p, accent, 782 if tall else 631)
    if tall:
        twins(d, x, y, 330 if zone == 'price' else 403, clock)
    else:
        for s in (-1, 1):
            d.line((x + s * 54, y + 124, x + s * 217, y + 124), fill=(228, 172, 105, 191), width=2)
        sparkle(d, x, y + 124, 25 + 6 * sin(clock * 0.169), GOLD)
        sparkle(d, x - 34, y + 124, 6, CREAM)
        sparkle(d, x + 34, y + 124, 6, CREAM)
    drop_shadow(canvas, line)
    return fade(canvas, alpha * enter)


def answer(tall, shot, f):
    text = TEXT[shot]
    canvas = shade(tall, 'double').copy()
    front = Image.new('RGBA', size(tall))
    d = ImageDraw.Draw(front)
    hit = 15 if shot == 'pause' else 19
    t = between(hit - 4, hit + 2, f)
    x, y = (540, 277) if tall else (387, 407)
    put(d, (x, y), text[0], 'song', 94 if tall else 92, CREAM, 'mm')
    if t:
        second = Image.new('RGBA', (814, 209))
        pts = 132 if tall else 115
        leap = sin(max(0, f - hit - 2) * 0.67) * exp(-max(0, f - hit - 2) * 0.192)
        pts += round(5 * leap)
        put(ImageDraw.Draw(second), (407, 101), text[1], 'song', pts, GOLD, 'mm')
        front.alpha_composite(
            fade(second, t), (x - 407, round(y + (126 if tall else 149) - 101 + 27 * (1 - t)))
        )
        twins(d, x, y, 281, f)
    drop_shadow(canvas, front)
    return canvas


@lru_cache(maxsize=1)
def ticket():
    code = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_Q, box_size=9, border=4, mask_pattern=2
    )
    code.add_data(URL)
    code.make(fit=True)
    return code.make_image(fill_color='#0d2222', back_color='#fff9eb').convert('RGBA')


def endcard(tall, f):
    words_only = 1 - between(41 if tall else 24, 49 if tall else QR_START, f)
    if words_only:
        return single(tall, TEXT['treat'], '一球', 121, f, alpha=words_only)
    layer = shade(tall, 'ending').copy()
    x = 540 if tall else 403
    start = 49 if tall else QR_START
    rise = between(start, start + 8, f)
    y = (307 if tall else 189) + round(17 * (1 - rise))
    brand(layer, x, y, 108 if tall else 90, CREAM)
    d = ImageDraw.Draw(layer)
    put(d, (x, y + (149 if tall else 126)), TEXT['site'], 'heavy', 63 if tall else 51, CREAM, 'mm')
    twins(d, x, y + (150 if tall else 128), 325 if tall else 275, f)
    if tall:
        return fade(layer, 0.3 + 0.7 * rise)
    qr = ticket()
    layer.alpha_composite(qr, (x - qr.width // 2, 608 - qr.height // 2))
    put(d, (x, 911), TEXT['visit'], 'song', 52, GOLD, 'mm')
    return layer


def titles(shot, f, tall):
    if shot == 'order':
        return single(tall, TEXT['order'], '哪杯？', 138, f, alpha=1 - between(42, 49, f))
    if shot == 'offer':
        return single(tall, TEXT[shot], '换吗？', 120, f, between(14, 20, f), row=387)
    if shot == 'twins':
        if f < 24:
            return single(
                tall, TEXT[shot][0], '18元', 129, f, zone='price', row=1440, alpha=1 - between(19, 24, f)
            )
        start = 28 if tall else 24
        return single(
            tall, TEXT[shot][1], '免费？', 118, f, between(start, start + 5, f), zone='high', row=291
        )
    if shot in ('pause', 'bill'):
        return answer(tall, shot, f)
    if shot == 'compare':
        if f < 31:
            return single(tall, TEXT[shot][0], '没降价', 127, f, row=392, alpha=1 - between(25, 31, f))
        return single(tall, TEXT[shot][1], '跟谁比', 119, f, between(31, 37, f), row=392)
    if shot == 'hide':
        if f < 24:
            return single(tall, TEXT[shot], '中杯', 121, f, row=387, alpha=1 - between(17, 24, f))
        return single(tall, TEXT['order'], '哪杯？', 138, f - 57, between(34, 41, f))
    if shot == 'treat':
        return endcard(tall, f)
    raise ValueError(shot)
