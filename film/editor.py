import argparse
import os
import subprocess
from functools import lru_cache
from math import pi, sin
from pathlib import Path

import cv2
import numpy as np
import vertical
from cut import END, FPS, PLATES, SHOTS, between, locate, stem
from PIL import Image, ImageDraw
from printshop import OUT, PAPER, put
from titles import GOLD, H, W, brand, copy_prompt, demonstration, paste, prompt, pull, reveal, search

cv2.setNumThreads(2)
PAGES = {"search": search, "compare": demonstration, "copy": copy_prompt, "prompt": prompt}
SIZE = (W, H)


@lru_cache(maxsize=6)
def take(n, tall=False):
    with Image.open(OUT / ('portrait' if tall else 'frames') / f'{n:04d}.png') as img:
        if img.size != (SIZE[::-1] if tall else SIZE):
            raise ValueError(f'Frame {n} is {img.size}')
        return img.convert('RGB')


@lru_cache(maxsize=1)
def glass(width, height):
    y, x = np.mgrid[0:height, 0:width].astype(np.float32)
    radius = ((x - width / 2) / width) ** 2 + ((y - height / 2) / height) ** 2
    grain = np.random.default_rng(144).normal(0, 0.94, (height, width)).astype(np.float32)
    return 1.016 - 0.37 * radius**1.4, grain


def finish(img, n):
    a = np.array(img)
    field, grain = glass(*img.size)
    small = cv2.resize(a, (img.width // 8, img.height // 8), interpolation=cv2.INTER_AREA)
    light = cv2.subtract(small, (159, 161, 168, 0))
    halo = cv2.GaussianBlur(light, (0, 0), 4.5)
    value = a.astype(np.float32)
    value *= field[:, :, None]
    value += cv2.resize(halo, img.size) * np.float32([0.115, 0.088, 0.078])
    value += np.roll(grain, (n * 79, n * 229), axis=(0, 1))[:, :, None] + 0.5
    return Image.fromarray(np.clip(value, 0, 255, out=value).astype('uint8'))


@lru_cache(maxsize=3)
def shade(axis):
    if axis == 'left':
        stops = [(0, 0.88), (0.18, 0.81), (0.32, 0.65), (0.51, 0.05), (0.61, 0)]
    elif axis == 'bottom':
        stops = [(0, 0), (0.4, 0), (0.68, 0.28), (0.83, 0.75), (1, 0.86)]
    else:
        stops = [(0, 0), (0.084, 0.02), (0.18, 0.55), (0.218, 0.56), (0.32, 0.28), (0.39, 0)]
    a = np.interp(np.linspace(0, 1, W), *zip(*stops))
    line = (a * 255).astype('uint8')
    return Image.fromarray(line[None, :] if axis == 'left' else line[:, None]).resize(SIZE)


def scrim(img, axis, alpha=1):
    mask = shade(axis)
    if alpha < 1:
        mask = mask.point(lambda p: round(p * alpha))
    img.paste('#05141d', (0, 0, W, H), mask)


def lost(img, f):
    opacity = between(-2, 9, f) * (1 - between(49, 61, f))
    scrim(img, 'left', opacity)
    layer = Image.new('RGBA', SIZE)
    reveal(layer, '我明明', 166, 415, 127, 'song', PAPER, f - 1, 2.1, 7)
    reveal(layer, '按了跳。', 166, 607, 152, 'song', GOLD, f - 12, 2.2, 7)
    if opacity < 1:
        layer.putalpha(layer.getchannel('A').point(lambda p: round(p * opacity)))
    paste(img, layer, 0, round((1 - f / 68) * 27))
    return img


def reflection(page, f, tall):
    p = between(-1, 9, f)
    w, h = page.size
    cx, cy = (458, 1025) if tall else (615, 665)
    x, y = cx + (w / 2 - cx) * p, cy + (h / 2 - cy) * p
    radius = 58 + 1210 * p
    matte = np.zeros((h // 4, w // 4), np.uint8)
    cv2.circle(matte, (round(x / 4), round(y / 4)), round(radius / 4), 255, -1)
    matte = cv2.GaussianBlur(matte, (0, 0), 1.6 + 6 * sin(p * pi))
    matte = Image.fromarray(cv2.resize(matte, page.size))
    eye = pull(
        take(249, tall),
        1.125 + p * 2.4,
        529 - 71 * p if tall else 915 - 300 * p,
        968 + 57 * p if tall else 558 + 107 * p,
    )
    return Image.composite(page, eye, matte)


def turn(n, cut, before, after, pages):
    t = between(cut - 5, cut + 5, n)
    left = pages[before](min(n, cut - 1) - SHOTS[before][0])
    right = pages[after](max(0, n - cut))
    y = round(left.height * (1 - t))
    spread = Image.new('RGB', left.size)
    spread.paste(left, (0, y - left.height))
    spread.paste(right, (0, y))
    blur = int(12 * sin(t * pi) ** 2)
    if blur:
        spread = Image.fromarray(cv2.blur(np.asarray(spread), (1, 2 * blur + 1)))
    return spread


def rewind(img, f):
    p = between(-1, 6, f) * (1 - between(27, 33, f))
    scrim(img, 'bottom', p)
    layer = Image.new('RGBA', SIZE)
    d = ImageDraw.Draw(layer)
    for x in (670, 730):
        x -= round(15 * sin(pi * (f + 3) / 10))
        d.polygon([(x, 861), (x + 50, 822), (x + 50, 900)], fill=GOLD)
    put(d, (831, 862), '同一次按键', 'song', 85, PAPER)
    layer.putalpha(layer.getchannel('A').point(lambda v: int(v * p)))
    paste(img, layer, 0, 0)
    return img


def render(n, tall=False):
    shot, f, _ = locate(n)
    pages = vertical.PAGES if tall else PAGES
    if shot in PAGES:
        for cut, prev, nxt in [(328, 'search', 'compare'), (488, 'compare', 'copy')]:
            if abs(cut - n) < 5:
                return turn(n, cut, prev, nxt, pages)
        img = pages[shot](f)
        return reflection(img, f, tall) if shot == 'search' and f < 9 else img
    img = finish(take(n, tall), n)
    if tall:
        return vertical.decorate(img, shot, f)
    if shot == 'rewind':
        return rewind(img, f)
    if shot == 'lost':
        return lost(img, f)
    if shot == 'atlas' and f >= 85:
        scrim(img, 'top', between(85, 95, f))
        reveal(img, '片中还藏着这些词', 656, 241, 76, 'song', PAPER, f - 85, 1.25)
    if shot == 'brand':
        return brand(img, f)
    return img


def encode(dest, master=False, tall=False, plate=None):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_name('.' + dest.name)
    video = (
        ['-c:v', 'prores_ks', '-profile:v', '3', '-pix_fmt', 'yuv422p10le']
        if master
        else ['-c:v', 'libx264', '-crf', '15', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-g', '50']
    )
    codec = ['-c:a', 'pcm_s24le'] if master else ['-c:a', 'aac', '-b:a', '256k']
    streams = (
        ['-map', '0:v:0']
        if plate
        else ['-i', str(OUT / 'sound' / 'mix.wav'), '-map', '0:v:0', '-map', '1:a:0', *codec, '-ar', '48000']
    )
    cmd = [
        'ffmpeg',
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        '-s',
        f'{H}x{W}' if tall else f'{W}x{H}',
        '-r',
        str(FPS),
        '-i',
        'pipe:0',
        *streams,
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv',
        '-color_primaries',
        'bt709',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        *video,
        '-threads:v',
        '5',
        '-movflags',
        '+faststart',
        '-metadata',
        'title=OpenWords · 等你 120 毫秒',
        str(tmp),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        a, b = SHOTS[plate] if plate else (0, END)
        for f in range(a, b):
            if f % FPS == 0:
                print(f // FPS, locate(f)[0], flush=True)
            img = finish(take(f, tall), f) if plate else render(f, tall)
            encoder.stdin.write(img.tobytes())
    if encoder.returncode:
        raise subprocess.CalledProcessError(encoder.returncode, cmd)
    os.replace(tmp, dest)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--frames', nargs='+', type=int)
    ap.add_argument('--master', action='store_true')
    ap.add_argument('--portrait', action='store_true')
    ap.add_argument('--plates', action='store_true')
    ap.add_argument('--out', type=Path)
    args = ap.parse_args()
    if args.frames:
        folder = args.out or OUT / 'proof'
        folder.mkdir(exist_ok=True, parents=True)
        for n in args.frames:
            render(n, args.portrait).save(folder / f'{n:04d}.png', compress_level=2)
    elif args.plates:
        folder = args.out or OUT / ('plates-tall' if args.portrait else 'plates')
        for name in PLATES:
            encode(folder / (name + '.mp4'), tall=args.portrait, plate=name)
    else:
        movie = OUT / (stem(args.portrait) + '.mp4')
        encode(args.out or (movie.with_suffix('.mov') if args.master else movie), args.master, args.portrait)
