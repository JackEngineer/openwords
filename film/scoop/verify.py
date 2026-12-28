import argparse
import json
import re
import subprocess
from fractions import Fraction
from pathlib import Path

import cv2
import numpy as np
import soundfile as sf

from board import FPS, FULL, OUT, PRICES, SHORT, URL, edit_list, shot_at, size
from captions import cues
from check import frames
from lettering import QR_START


def metadata(file, tall, short):
    data = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file])
    video, audio = json.loads(data)['streams']
    master = file.suffix == '.mov'
    spec = {
        'codec_name': 'prores' if master else 'h264',
        'width': size(tall)[0],
        'height': size(tall)[1],
        'pix_fmt': 'yuv422p10le' if master else 'yuv420p',
        'color_space': 'bt709',
        'color_primaries': 'bt709',
        'color_transfer': 'bt709',
        'color_range': 'tv',
    }
    if master:
        spec['profile'] = 'HQ'
    sound = dict(codec_name='pcm_s24le' if master else 'aac', channels=2, sample_rate='48000')
    duration = Fraction(SHORT if short else FULL, FPS)
    for stream, expected in [(video, spec), (audio, sound)]:
        for key, value in expected.items():
            if stream.get(key) != value:
                raise ValueError((key, value, stream.get(key)))
        if Fraction(stream['duration']) != duration:
            raise ValueError(('时长', stream['duration'], duration))
    if Fraction(video['avg_frame_rate']) != FPS:
        raise ValueError(video['avg_frame_rate'])


def loudness(file):
    report = subprocess.run(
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
    ).stderr.split('Summary:')[-1]
    loud = float(re.search(r'I:\s+([-\d.]+) LUFS', report)[1])
    peak = float(re.search(r'Peak:\s+([-\d.]+) dBFS', report)[1])
    print(f'{loud:.1f} LUFS, {peak:.1f} dBTP')
    if not (-17 < loud < -15 and peak <= -1):
        raise ValueError('音量或峰值超限')


def interior_holes(component):
    count, labels, stats, centres = cv2.connectedComponentsWithStats(
        1 - np.pad(component, 1), connectivity=4
    )
    outside = labels[0, 0]
    return tuple(
        sorted(
            (centres[i, 1] - 1) / component.shape[0]
            for i in range(1, count)
            if i != outside and stats[i, cv2.CC_STAT_AREA] > 0.019 * component.size
        )
    )


def glyphs(bgr, box):
    x, y, w, h = box
    gray = cv2.cvtColor(bgr[y : y + h, x : x + w], cv2.COLOR_BGR2GRAY)
    left = round(w * 0.077)
    band = gray[round(h * 0.05) : round(h * 0.95), left : round(w * 0.923)]
    count, labels, stats, _ = cv2.connectedComponentsWithStats((band > 178).astype('uint8'))
    shapes = []
    for i in sorted(range(1, count), key=lambda j: stats[j, 0]):
        u, v, a, b, _ = stats[i]
        if b <= 0.34 * h or a >= 0.36 * w:
            continue
        component = (labels[v : v + b, u : u + a] == i).astype('uint8')
        holes = interior_holes(component)
        shapes.append((a / b, holes, (x + left + u + a) / bgr.shape[1]))
    return shapes


def price_boxes(bgr, register=False):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, (76, 72, 20), (101, 255, 162))
    h, w = mask.shape
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    result = []
    for box in map(cv2.boundingRect, contours):
        x, y, a, b = box
        if not (
            0.09 * w < a < (0.63 if register else 0.44) * w and 1.74 < a / b < 2.82 and x > 0 and x + a < w
        ):
            continue
        if not ((0.03 < y / h < 0.44) if register else (0.52 < y / h < 0.83)):
            continue
        enamel = cv2.inRange(hsv[y : y + b, x : x + a], (72, 20, 42), (110, 255, 178))
        if cv2.countNonZero(enamel) < 0.6 * a * b:
            continue
        shapes = glyphs(bgr, box)
        if shapes:
            result.append((box, shapes))
    return sorted(result)


def match_digit(digit, aspect, holes):
    if digit == '1':
        return aspect < 0.57 and not holes
    if digit == '9':
        return aspect > 0.42 and len(holes) == 1 and 0.14 < holes[0] < 0.404
    if digit == '8':
        return aspect > 0.42 and len(holes) == 2 and 0.14 < holes[0] < 0.45 and 0.51 < holes[1] < 0.88
    raise ValueError(digit)


def prices(bgr, wanted, register=False):
    boxes = price_boxes(bgr, register)
    if len(boxes) != len(wanted):
        raise ValueError(('价签数量', wanted, [b for b, _ in boxes]))
    for (box, shapes), price in zip(boxes, wanted, strict=True):
        if len(shapes) != len(str(price)) + 1:
            raise ValueError(('价签字形数', price, len(shapes), box))
        for digit, (aspect, holes, edge) in zip(str(price), shapes[1:], strict=True):
            if not match_digit(digit, aspect, holes):
                raise ValueError(('数字轮廓', digit, box, aspect, holes))
            if bgr.shape[0] > bgr.shape[1] and edge > 0.857:
                raise ValueError(('右侧按钮可能遮住价格', price, edge))
    return boxes


def expected(shot, f):
    if shot == 'order' or (shot == 'hide' and f >= 41):
        return [9, 18]
    if (shot == 'offer' and f >= 25) or (shot == 'hide' and f <= 17):
        return [9, 18, 18]
    if shot == 'twins' and f >= 38:
        return [18, 18]
    if shot == 'bill':
        if f <= 10:
            return [9]
        if f >= 30:
            return [18]
    if shot == 'compare':
        if f <= 16:
            return [9, 18]
        if f >= 49:
            return [18, 18]
    if shot == 'treat':
        return [9]
    return None


def sample(labels):
    img = np.zeros((1920, 1080, 3), 'uint8')
    for x, s in zip((70, 391, 712), labels, strict=True):
        cv2.rectangle(img, (x, 1100), (x + 232, 1218), (86, 89, 18), -1)
        cv2.putText(
            img,
            '$' + s,
            (x + (48 if len(s) == 1 else 16), 1186),
            cv2.FONT_HERSHEY_SIMPLEX,
            3,
            (240, 255, 255),
            11,
        )
    return img


def controls():
    if (FULL, SHORT, PRICES) != (800, 400, {1: 9, 2: 18, 3: 18}):
        raise ValueError('镜头表或定价变化')
    for short, total in [(True, 400), (False, 800)]:
        if sum(b - a for _, a, b, _, _ in edit_list(short)) != total:
            raise ValueError('镜头长度')
        for key, a, b, offset, _ in edit_list(short):
            if shot_at(a, short) != (key, offset) or shot_at(b - 1, short) != (key, offset + b - a - 1):
                raise ValueError(('剪点', key))
    img = sample(['9', '18', '18'])
    prices(img, [9, 18, 18])
    reflection = img.copy()
    glare = reflection[1100:1188, 90:283]
    glare[glare[:, :, 2] == 18] = (140, 146, 118)
    prices(reflection, [9, 18, 18])
    shadow = img.copy()
    shadow[1370:1489, 70:303] = 86, 89, 18
    shadow[1370:1451, 90:303] = 0
    shadow[1387:1446, 171:189] = 255
    prices(shadow, [9, 18, 18])
    extra = img.copy()
    extra[1370:1489, 70:303] = img[1100:1219, 70:303]
    for wanted, altered, reason in [
        ([9, 18], img, '价签数量'),
        ([9, 18, 18], extra, '价签数量'),
        ([9, 9, 18], img, '价签字形数'),
        ([9, 18, 18], img * 0, '价签数量'),
        ([9, 18, 18], sample(['8', '18', '18']), '数字轮廓'),
        ([9, 18, 18], sample(['9', '13', '18']), '数字轮廓'),
        ([9, 18, 18], sample(['6', '18', '18']), '数字轮廓'),
    ]:
        try:
            prices(altered, wanted)
        except ValueError as exc:
            if reason not in str(exc):
                raise
            print('拦截', exc)
        else:
            raise ValueError(('错误价签', reason))
    print('已检查定价、剪点、两个时长、正例、高光、标题阴影与七组反例')


def read_qr(frame, index):
    detector = cv2.QRCodeDetector()
    for w in (1920, 1280, 960, 640):
        scaled = cv2.resize(frame, (w, w * 9 // 16), interpolation=cv2.INTER_AREA)
        link = detector.detectAndDecode(scaled)[0]
        if link != URL:
            raise ValueError(('二维码', index, w, link))


def inspect(path, tall, short, out):
    metadata(path, tall, short)
    n = SHORT if short else FULL
    w, h = size(tall)
    marked = {j for _, a, b, _, _ in edit_list(short) for j in (a, b - 1)}
    if out:
        out.mkdir(parents=True, exist_ok=True)
    first = prev = None
    motion, light = [], []
    labels = qr = count = 0
    for i, frame in enumerate(frames(path, w, h)):
        shot, f = shot_at(i, short)
        small = cv2.resize(frame, (w // 6, h // 6), interpolation=cv2.INTER_AREA)
        light.append(cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).mean())
        if prev is None:
            first = small
        else:
            motion.append(cv2.absdiff(prev, small).mean())
        prev = small
        if wanted := expected(shot, f):
            try:
                labels += len(prices(frame, wanted, shot == 'bill'))
            except ValueError as err:
                raise ValueError((path.name, i, shot, f, err)) from err
        if not tall and shot == 'treat' and f >= QR_START:
            read_qr(frame, i)
            qr += 1
        if out and (i % 12 == 0 or i in marked or f in (17, 24, 33, 43, 56)):
            if not cv2.imwrite(
                str(out / f'{i:04d}.jpg'), cv2.resize(frame, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
            ):
                raise OSError(out)
        count += 1
    if count != n or min(light) < 8 or max(light) > 251:
        raise ValueError((count, n, min(light), max(light)))
    if short:
        loop = cv2.absdiff(first, prev).mean()
        if loop > 3:
            raise ValueError(('首尾差', loop))
        print(f'首尾平均通道差 {loop:.3f} / 255')
    avg = np.convolve(motion, np.ones(10) / 10, 'valid')
    if avg.min() < 0.008:
        raise ValueError(('连续静止', avg.argmin(), avg.min()))
    print(
        path.name,
        f'{w}x{h} {count}/{n} 帧',
        '10 帧最小平均变化',
        round(avg.min(), 3),
        '平均亮度范围',
        np.round([min(light), max(light)], 1),
        '价签',
        labels,
        '二维码',
        4 * qr,
    )
    loudness(path)


def check_sound_captions(effects, short):
    peaks = np.abs(effects.reshape(-1, 48000 // FPS, 2)).max(axis=(1, 2))
    sounds = {
        'offer': ('［咚］', '[Thud]'),
        'pause': ('［勺子轻响］', '[Clink]'),
        'bill': ('［叮］', '[Ding]'),
        'compare': ('［咔咔］', '[Click]'),
        'copy': ('［咔嗒］', '[Click]'),
    }
    editions = [(True, '短剪')] if short else [(True, '竖屏'), (False, '横屏')]
    for tall, label in editions:
        titles = {f: (zh, en) for f, zh, en in cues(tall, short)}
        for shot, start, end, _, _ in edit_list(short):
            if shot not in sounds:
                continue
            sound_start = start + 19 if shot == 'bill' else start
            frame = sound_start + int(peaks[sound_start:end].argmax())
            pair = titles.get(frame, ('', ''))
            if not all(text.startswith(tag) for text, tag in zip(pair, sounds[shot], strict=True)):
                raise ValueError(('字幕未对齐动作声', shot, frame, sounds[shot], pair))
            print(label, shot, '动作声与中英字幕起点', frame)


def stems():
    for short, count in ((True, SHORT), (False, FULL)):
        prefix = 'short-' if short else ''
        total = np.zeros((count * 48000 // FPS, 2), dtype='int64')
        for stem in ('music-bed', 'effects', 'mix'):
            src = OUT / 'sound' / (prefix + stem + '.wav')
            stream = sf.info(src)
            if (stream.subtype, stream.channels, stream.samplerate, stream.frames) != (
                'PCM_24',
                2,
                48000,
                len(total),
            ):
                raise ValueError((src, stream))
            samples, _ = sf.read(src, dtype='int32')
            if np.max(np.abs(samples)) < 2**23 or samples[-1024:].any():
                raise ValueError((src, '分轨过弱或尾部未归零'))
            if stem == 'effects':
                check_sound_captions(samples, short)
            if stem == 'mix':
                if not np.array_equal(samples, total):
                    raise ValueError((src, '分轨与终混不一致'))
                print(src.name, '分轨叠加和终混逐采样点一致')
                loudness(src)
            else:
                total += samples


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('file', type=Path, nargs='?')
    parser.add_argument('--portrait', action='store_true')
    parser.add_argument('--short', action='store_true')
    parser.add_argument('--frames', type=Path)
    parser.add_argument('--sound', action='store_true')
    args = parser.parse_args()
    if args.file:
        inspect(args.file, args.portrait or args.short, args.short, args.frames)
    else:
        controls()
    if args.sound:
        stems()
