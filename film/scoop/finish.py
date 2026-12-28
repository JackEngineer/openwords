from functools import lru_cache

import cv2
import numpy as np
from PIL import Image

from board import size

cv2.setNumThreads(2)


@lru_cache(maxsize=2)
def optics(w, h):
    x = (np.arange(w, dtype='f') + 0.5) / w - 0.5
    y = (np.arange(h, dtype='f') + 0.5) / h - 0.5
    return (1.009 - 0.442 * (x**2 + y[:, None] ** 2) ** 1.45)[:, :, None]


def grade(file, tall, seed, *, dimensions=None):
    frame = cv2.imread(str(file), cv2.IMREAD_UNCHANGED)
    if frame is None:
        raise FileNotFoundError(file)
    w, h = dimensions or size(tall)
    if frame.shape != (h, w, 3) or frame.dtype != 'uint16':
        raise ValueError((file, frame.shape, frame.dtype))
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB).astype('f') / 257
    small = cv2.resize(rgb, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    high = np.maximum(small - np.float32([190, 179, 177]), 0)
    near = cv2.GaussianBlur(high, (0, 0), 2.6) * np.float32([0.12, 0.095, 0.071])
    far = cv2.GaussianBlur(high, (0, 0), 11) * np.float32([0.186, 0.144, 0.097])
    rgb *= optics(w, h)
    rgb += cv2.resize(near + far, (w, h), interpolation=cv2.INTER_CUBIC)
    rgb -= np.maximum(0, rgb - 224) ** 2 * 0.0057
    rgb += np.maximum(0, 1 - rgb / 61) * np.float32([1.6, 3.6, 5.1])
    rgb += np.random.default_rng(284 + seed).standard_normal((h, w, 1), dtype='f') * 0.744
    return np.rint(np.clip(rgb, 0, 255, out=rgb) * 257).astype('<u2')


def flatten(base, titles):
    if not (box := titles.getbbox()):
        return base
    x, y, right, bottom = box
    result = base.copy()
    colour = np.asarray(titles.crop(box), dtype='uint32')
    alpha = colour[:, :, 3:]
    background = base[y:bottom, x:right]
    result[y:bottom, x:right] = (background * (255 - alpha) + colour[:, :, :3] * 257 * alpha + 127) // 255
    return result


def rgb8(pixels):
    return Image.fromarray(cv2.convertScaleAbs(pixels, alpha=1 / 257))
