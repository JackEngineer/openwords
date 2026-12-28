import json
from functools import lru_cache

from PIL import Image, ImageDraw

from board import HERE, OUT
from printshop import font, put
from titles import scale

TEXT = json.loads((HERE / 'lines.json').read_text())
CREAM = '#fff4d8'
GOLD = '#ffd376'
PINE = '#0b3738'
CHERRY = '#b33828'


@lru_cache(maxsize=6)
def logo(height):
    with Image.open(OUT / 'press/logo.png') as image:
        return scale(image.convert('RGBA'), height)


def brand(canvas, cx, cy, height, color):
    name = 'OpenWords'
    width = font('roman', height).getlength(name)
    gap = round(height * 0.177)
    x = round(cx - (width + height + gap) / 2)
    px = logo(height)
    canvas.alpha_composite(px, (x, round(cy - height / 2)))
    put(ImageDraw.Draw(canvas), (x + height + gap, cy), name, 'roman', height, color)


def fade(image, value):
    if value < 1:
        image.putalpha(image.getchannel('A').point(lambda c: round(c * value)))
    return image
