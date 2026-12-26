import json
import math
import os
import subprocess
from functools import lru_cache
from pathlib import Path

import qrcode
from cut import URL
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent
OUT = BASE / 'dist'
PRESS = OUT / 'press'
DATA = json.loads((BASE.parent / 'public' / 'terms.json').read_text())
TERMS = {t['id']: t for t in DATA['terms']}
COUNTS = DATA['counts']
CINEMA = [(298, 8, '音频设计'), (144, 47, '影视摄影'), (33, 813, '游戏手感')]
FONTS = Path('/System/Library/Fonts')
SUP = FONTS / 'Supplemental'
SANS = (
    Path(os.environ['PINGFANG'])
    if 'PINGFANG' in os.environ
    else next(
        Path('/System/Library/AssetsV2').glob('com_apple_MobileAsset_Font*/*/AssetData/PingFang.ttc'),
        FONTS / 'PingFang.ttc',
    )
)
FACES = {
    'zh': (SANS, 7),
    'heavy': (SANS, 11),
    'song': (SUP / 'Songti.ttc', 0),
    'roman': (SUP / 'Iowan Old Style.ttc', 1),
    'it': (SUP / 'Iowan Old Style.ttc', 2),
    'book': (SUP / 'Iowan Old Style.ttc', 0),
    'mono': (FONTS / 'Menlo.ttc', 0),
    'num': (FONTS / 'HelveticaNeue.ttc', 1),
}
RED = '#c84b31'
INK = '#15191a'
PAPER = '#f9f5ea'


@lru_cache(maxsize=120)
def font(face, size):
    path, i = FACES[face]
    return ImageFont.truetype(str(path), size, index=i)


def put(draw, xy, string, face, size, color=INK, anchor='lm'):
    draw.text(xy, string, fill=color, font=font(face, size), anchor=anchor)


def paper(right):
    img = Image.new('RGB', (1536, 2048), PAPER)
    draw = ImageDraw.Draw(img)
    t = TERMS[1]
    put(draw, (139, 156), 'OpenWords', 'roman', 57)
    put(draw, (1396, 161), '游戏开发与手感' if not right else '互动实验室', 'heavy', 39, INK, 'rm')
    for y in (229, 1810):
        draw.line((138, y, 1398, y), fill=INK, width=3)
    if not right:
        put(draw, (118, 616), '001', 'book', 537, RED)
        put(draw, (127, 1117), t['zh'], 'song', 238)
        put(draw, (141, 1345), t['en'], 'it', 119, RED)
        put(draw, (143, 1637), t['demo']['caption'], 'heavy', 56)
        draw.ellipse((1340, 330, 1395, 385), fill=RED)
    else:
        for i in range(43):
            x = 136 + i * 30
            draw.line((x, 285, x, 285 + (57 if i % 6 == 0 else 24)), fill=INK, width=4)
        for i in range(20):
            x = 537 + i * 33
            y = 1235 - 518 * math.sin(math.pi * i / 20)
            draw.ellipse((x - 8, y - 8, x + 8, y + 8), fill=RED)
        draw.rounded_rectangle((140, 1297, 564, 1408), 18, fill=INK)
        draw.rounded_rectangle((969, 1297, 1397, 1408), 18, fill=INK)
        draw.rounded_rectangle((572, 1297, 756, 1408), 18, fill='#f8cabb', outline=RED, width=5)
        put(draw, (667, 1512), '120 ms', 'mono', 53, RED, 'mm')
    put(draw, (139, 1898), 'GAME FEEL     /     01', 'mono', 37)
    put(draw, (1395, 1898), 'A' if not right else 'B', 'mono', 42, RED, 'rm')
    img.save(PRESS / ('right.png' if right else 'left.png'))


def still(term, frame, category):
    t = TERMS[term]
    img = Image.new('RGB', (1320, 1260), PAPER)
    draw = ImageDraw.Draw(img)
    put(draw, (68, 88), 'OpenWords', 'roman', 46)
    put(draw, (1252, 91), category, 'heavy', 37, RED, 'rm')
    draw.line((66, 145, 1254, 145), fill=INK, width=2)
    take = OUT / 'frames' / f'{frame:04d}.png'
    with Image.open(take) as cel:
        img.paste(cel.resize((1184, 666), Image.Resampling.LANCZOS), (68, 188))
    put(draw, (64, 1002), t['zh'], 'song', min(135, 927 // len(t['zh'])))
    put(draw, (72, 1154), t['en'], 'it', 64, RED)
    put(draw, (1254, 1162), f"#{t['id']:03}", 'mono', 48, INK, 'rm')
    img.save(PRESS / f'still{term}.png')


def make():
    PRESS.mkdir(exist_ok=True, parents=True)
    assert TERMS[1]['slug'] == 'coyote-time'
    assert COUNTS['terms'] == len(TERMS) and COUNTS['domains'] == len(DATA['domains'])
    for side in (True, False):
        paper(side)
    for args in CINEMA:
        still(*args)
    subprocess.run(
        [
            'magick',
            '-background',
            'none',
            '-density',
            '864',
            str(BASE.parent / 'assets/logo.svg'),
            '-strip',
            str(PRESS / 'logo.png'),
        ],
        check=True,
    )
    code = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, box_size=12, border=4)
    code.add_data(URL)
    code.make(fit=True)
    code.make_image(fill_color=INK, back_color=PAPER).convert('RGB').save(PRESS / 'visit.png')


if __name__ == '__main__':
    make()
