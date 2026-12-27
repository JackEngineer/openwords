import argparse
import json
import re
import subprocess
from fractions import Fraction
from pathlib import Path

import cv2
import numpy as np
from board import FPS, FULL, MATCHES, SHORT, URL, crop, edit_list
from check import frames


def circle(bgr, diameter, *, outer=False):
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape
    radius = min(w, h) * diameter / 2
    angles = np.linspace(0, np.pi * 2, 360, endpoint=False)
    radii = np.arange(round(radius) - 17, round(radius) + 18)[:, None]
    x = w / 2 + radii * np.cos(angles)
    y = h / 2 + radii * np.sin(angles)
    a = cv2.remap(gray, x.astype('f'), y.astype('f'), cv2.INTER_LINEAR).astype('f')
    delta = a[:-4] - a[4:]
    contrast = np.maximum(delta, 0) if outer else np.abs(delta)
    edge = np.minimum(contrast, 65).mean(axis=1)
    best = int(np.argmax(edge))
    offset = best + 2 + radii[0, 0] - radius
    coverage = float((contrast[best] > 12).mean())
    if abs(offset) > 9 or coverage < 0.40:
        raise ValueError(f'圆周偏差 {offset:+.1f} px，可见边缘 {coverage:.0%}')
    return f'{offset:+.1f} px {coverage:.0%}'


def rotation(first, last, radius):
    h, w = first.shape[:2]
    center = (w // 2, h // 2)
    mask = np.zeros((h, w), 'uint8')
    cv2.circle(mask, center, radius, 255, -1)
    cv2.circle(mask, center, round(radius * 0.285), 0, -1)
    a, b = [cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY) for frame in (first, last)]
    points = cv2.goodFeaturesToTrack(a, 384, 0.009, 5, mask=mask, blockSize=5)
    if points is None:
        raise ValueError('未找到旋转参照点')
    dest, found, error = cv2.calcOpticalFlowPyrLK(a, b, points, None, winSize=(21, 21), maxLevel=2)
    ok = (found.ravel() == 1) & (error.ravel() < 18)
    if ok.sum() < 30:
        raise ValueError('有效参照点不足')
    x, y = (points[ok, 0] - center).T
    u, v = (dest[ok, 0] - center).T
    return float(np.median(np.degrees(np.arctan2(x * v - y * u, x * u + y * v))))


def check_turn(outgoing, incoming):
    print(f'唱片 {outgoing:+.2f}°/帧，摩天轮 {incoming:+.2f}°/帧')
    if min(outgoing, incoming) <= 0 or abs(outgoing - incoming) > 0.45:
        raise ValueError('切点转速或方向不匹配')


def sound(file):
    r = subprocess.run(
        [
            'ffmpeg',
            '-xerror',
            '-nostats',
            '-hide_banner',
            '-i',
            file,
            '-map',
            '0:a:0',
            '-af',
            'ebur128=peak=true',
            '-f',
            'null',
            '-',
        ],
        stderr=subprocess.PIPE,
        text=True,
        check=True,
    )
    stats = r.stderr.split('Summary:')[-1]
    loud = float(re.search(r'I:\s+([-\d.]+) LUFS', stats)[1])
    peak = float(re.search(r'Peak:\s+([-\d.]+) dBFS', stats)[1])
    print(f'{loud:.1f} LUFS, {peak:.1f} dBTP')
    if not (-17 < loud < -15 and peak <= -1):
        raise ValueError('音量或峰值超限')


def scan(frame, index):
    qr = cv2.QRCodeDetector()
    for size in (1920, 1280, 960, 640):
        small = cv2.resize(frame, (size, size * 9 // 16), interpolation=cv2.INTER_AREA)
        url = qr.detectAndDecode(small)[0]
        if url != URL:
            raise ValueError(f'第 {index} 帧缩至 {size} 像素宽时，二维码读为 {url!r}，预期 {URL!r}')


def inspect(file, tall, short, output):
    n = SHORT if short else FULL
    w, h = crop(tall)
    data = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file])
    video, audio = json.loads(data)['streams']
    expected = ('prores', 'pcm_s24le') if file.suffix == '.mov' else ('h264', 'aac')
    if (video['codec_name'], audio['codec_name']) != expected:
        raise ValueError(expected)
    if (video['width'], video['height']) != (w, h) or Fraction(video['avg_frame_rate']) != FPS:
        raise ValueError((w, h, FPS))
    colors = tuple(
        video.get(key) for key in ('color_space', 'color_primaries', 'color_transfer', 'color_range')
    )
    if colors != ('bt709', 'bt709', 'bt709', 'tv') or (audio['channels'], audio['sample_rate']) != (
        2,
        '48000',
    ):
        raise ValueError('色彩或声道不符')
    if video['pix_fmt'] != ('yuv422p10le' if file.suffix == '.mov' else 'yuv420p'):
        raise ValueError(video['pix_fmt'])
    if file.suffix == '.mov' and video['profile'] != 'HQ':
        raise ValueError('母版需要 ProRes 422 HQ')
    for s in [video, audio]:
        if Fraction(s['duration']) != Fraction(n, FPS):
            raise ValueError(f"{s['codec_type']} 预期 {n/FPS} 秒，实际 {s['duration']} 秒")
    if output:
        output.mkdir(exist_ok=True, parents=True)
    cuts = MATCHES if not short else {25: MATCHES[25], 50: MATCHES[50], 250: MATCHES[550]}
    samples = {i: d for k, d in cuts.items() for i in (k - 1, k)}
    if tall:
        samples.update({0: 0.557, n - 1: 0.557})
    marked = {i for _, a, b, _ in edit_list(short) for i in (a, b - 1)}
    qr = set() if tall else {709, 720, 743, 762, 775, 787}
    wheel = 250 if short else 550
    turns = {}
    count, previous, motion, light = 0, None, [], []
    for i, frame in enumerate(frames(file, w, h)):
        if i in samples:
            print('圆', i, circle(frame, samples[i], outer=i == wheel))
        if wheel - 2 <= i <= wheel + 1:
            turns[i] = frame
        if i in qr:
            scan(frame, i)
        small = cv2.resize(frame, (w // 6, h // 6), interpolation=cv2.INTER_AREA)
        light.append(cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).mean())
        if previous is not None:
            motion.append(cv2.absdiff(previous, small).mean())
        previous = small
        if output and (i % 12 == 0 or i in marked or i in samples or i in qr or i == n - 1):
            if not cv2.imwrite(
                str(output / f'{i:04d}.jpg'),
                cv2.resize(frame, (w // 2, h // 2), interpolation=cv2.INTER_AREA),
            ):
                raise OSError(output)
        count += 1
    if count != n or min(light) < 8 or max(light) > 251:
        raise ValueError((count, n, min(light), max(light)))
    check_turn(
        rotation(turns[wheel - 2], turns[wheel - 1], 122), rotation(turns[wheel], turns[wheel + 1], 330)
    )
    average = np.convolve(motion, np.ones(10) / 10, 'valid')
    if average.min() < 0.008:
        raise ValueError(f'连续静止，起点 {average.argmin()}')
    print(
        file,
        f'{w}x{h} {count}/{n} 帧',
        '10 帧最小平均变化',
        round(average.min(), 3),
        '亮度范围',
        np.round([min(light), max(light)], 1),
        '扫码',
        4 * len(qr),
    )
    sound(file)


def controls():
    for x, r, ok in [(540, 349, True), (568, 349, False), (540, 368, False), (540, 0, False)]:
        image = np.zeros((1920, 1080, 3), 'uint8')
        cv2.circle(image, (x, 960), r, (255, 255, 255), -1)
        try:
            print('基准', x, r, circle(image, 0.646))
        except ValueError as e:
            if ok:
                raise
            print('如期拒绝', x, r, e)
        else:
            if not ok:
                raise ValueError('未识别错误对齐')
    test = np.zeros((512, 512, 3), 'uint8')
    rng = np.random.default_rng(151)
    for x, y in rng.integers(48, 464, size=(270, 2)):
        cv2.circle(test, (x, y), 3, (255, 255, 255), -1)
    affine = cv2.getRotationMatrix2D((256, 256), -1.9, 1)
    next_frame = cv2.warpAffine(test, affine, (512, 512))
    angle = rotation(test, next_frame, 205)
    check_turn(angle, 1.9)
    for wrong in [rotation(next_frame, test, 205), angle + 0.65]:
        try:
            check_turn(angle, wrong)
        except ValueError as e:
            print('如期拒绝', e)
        else:
            raise ValueError('未识别反转或加速')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('file', type=Path, nargs='?')
    p.add_argument('--portrait', action='store_true')
    p.add_argument('--short', action='store_true')
    p.add_argument('--frames', type=Path)
    args = p.parse_args()
    if args.file:
        inspect(args.file, args.portrait or args.short, args.short, args.frames)
    else:
        controls()
