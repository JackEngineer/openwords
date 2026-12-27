from functools import lru_cache

import cv2
import numpy as np
from PIL import Image, ImageDraw

from board import MATCHES, OUT, crop, side
from cut import between

cv2.setNumThreads(3)


@lru_cache(maxsize=2)
def lens_mask(w, h):
    y, x = np.mgrid[:h, :w].astype('f')
    radius = (x / w - 0.5) ** 2 + (y / h - 0.5) ** 2
    return (1.025 - 0.435 * radius**1.32)[:, :, None]


@lru_cache(maxsize=4)
def plate(n, tall):
    file = OUT / 'frames' / side(tall) / f'{n:04d}.png'
    return grade(file, tall, n)


def grade(file, tall, seed):
    frame = cv2.imread(str(file), cv2.IMREAD_UNCHANGED)
    if frame is None:
        raise FileNotFoundError(file)
    w, h = crop(tall)
    if frame.shape != (h, w, 3) or frame.dtype != 'uint16':
        raise ValueError((file, frame.shape, frame.dtype))
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB).astype('f') / 257
    small = cv2.resize(rgb, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    brights = np.maximum(small - np.float32([160, 162, 169]), 0)
    detail = cv2.GaussianBlur(brights, (0, 0), 2.3)
    veil = cv2.GaussianBlur(brights, (0, 0), 10)
    bloom = detail * np.float32([0.16, 0.116, 0.081]) + veil * np.float32([0.19, 0.122, 0.082])
    rgb *= lens_mask(w, h)
    rgb += cv2.resize(bloom, (w, h), interpolation=cv2.INTER_CUBIC)
    rgb += (1 - np.minimum(rgb / 64, 1)) * np.float32([0.5, 2, 4])
    rgb += np.random.default_rng(seed + 151).standard_normal((h, w, 1), dtype='f') * 0.83
    return np.rint(np.clip(rgb, 0, 255, out=rgb) * 257).astype('<u2')


def flatten(base, titles):
    if titles is None or not (box := titles.getbbox()):
        return base
    x, y, right, bottom = box
    result = base.copy()
    color = np.asarray(titles.crop(box), dtype='uint32')
    alpha = color[:, :, 3:]
    background = base[y:bottom, x:right]
    result[y:bottom, x:right] = (background * (255 - alpha) + color[:, :, :3] * 257 * alpha + 127) // 255
    return result


def rgb8(pixels):
    return Image.fromarray(cv2.convertScaleAbs(pixels, alpha=1 / 257))


def split(f, tall):
    w, h = crop(tall)
    cx, cy = w // 2, h // 2
    reframe = between(8, 60, f)
    slide = between(73, 108, f)
    zoom = 1.19 - f * 0.00041
    lift = (1 - slide) * (121 if tall else 61)
    offset = round(lift)
    factor = zoom + (0.255 if tall else 0.156) * (1 - reframe)
    frame = np.empty((h, w, 3), dtype='<u2')
    for n, z, x, dy in [(24, zoom, 0, 0), (25, factor, cx, offset)]:
        a = cv2.getRotationMatrix2D((cx, cy), 0, z)
        a[:, 2] += (-x, dy)
        frame[:, x : x + cx] = cv2.warpAffine(
            plate(n, tall), a, (cx, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE
        )
    guide = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(guide)
    d.line((cx, 0, cx, h), fill=(252, 230, 186, 227), width=4)
    for side_id, dy, k in [(-1, 0, zoom), (1, offset, factor)]:
        r = min(w, h) * MATCHES[25] / 2 * k
        y = cy + dy
        start = 90 if side_id < 0 else -90
        for j in range(40):
            a = (j * 4.5 + f * 0.136) % 180 + start
            d.arc(
                (cx - r - 3, y - r - 3, cx + r + 3, y + r + 3),
                a,
                min(a + 2.72, start + 180),
                fill='#102d39',
                width=8,
            )
            d.arc(
                (cx - r - 2, y - r - 2, cx + r + 2, y + r + 2),
                a,
                min(a + 2.72, start + 180),
                fill='#fff4cd',
                width=4,
            )
        for width, color in [(9, '#142e3d'), (4, '#fff3ca')]:
            d.line((cx + 9 * side_id, y, cx + side_id * r, y), fill=color, width=width)
            for z in (0, r):
                dx = cx + side_id * z
                d.line((dx, y - 19, dx, y + 19), fill=color, width=width)
        d.ellipse((cx - 14, y - 14, cx + 14, y + 14), fill='#d74625', outline='#ffefba', width=4)
    if 105 <= f <= 124:
        r = 23 + (f - 105) * 5
        d.ellipse(
            (cx - r, cy - r, cx + r, cy + r), outline=(255, 240, 185, round(250 * (124 - f) / 19)), width=6
        )
    return flatten(frame, guide)
