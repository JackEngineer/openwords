import argparse
import json
import re
import subprocess
from fractions import Fraction
from pathlib import Path

import cv2
import numpy as np
from cut import END, FPS, SHOTS, URL

cv2.setNumThreads(2)


def frames(file, w, h):
    command = [
        'ffmpeg',
        '-v',
        'error',
        '-xerror',
        '-i',
        file,
        '-map',
        '0:v:0',
        '-vf',
        'scale=in_color_matrix=bt709:in_range=tv:out_range=pc',
        '-pix_fmt',
        'bgr24',
        '-f',
        'rawvideo',
        'pipe:1',
    ]
    with subprocess.Popen(command, stdout=subprocess.PIPE) as process:
        while data := process.stdout.read(w * h * 3):
            yield np.frombuffer(data, np.uint8).reshape(h, w, 3)
    if process.returncode:
        raise subprocess.CalledProcessError(process.returncode, command)


def inspect(file, folder):
    probe = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file])
    video, audio = json.loads(probe)['streams']
    master = file.suffix == '.mov'
    assert video['codec_name'] == ('prores' if master else 'h264')
    assert audio['codec_name'] == ('pcm_s24le' if master else 'aac')
    assert Fraction(video['avg_frame_rate']) == FPS
    assert video['color_space'] == 'bt709'
    assert audio['channels'] == 2 and int(audio['sample_rate']) == 48000
    assert all(float(s['duration']) == END / FPS for s in [video, audio])
    w, h = video['width'], video['height']
    assert sorted([w, h]) == [1080, 1920]
    luma, delta = [], []
    n = 0
    previous = None
    sample = {a for a, b in SHOTS.values()} | {b - 1 for a, b in SHOTS.values()}
    qr = cv2.QRCodeDetector()
    for_check = [1072, 1084, 1100, 1135, 1160, 1199]
    for frame in frames(file, w, h):
        small = cv2.resize(frame, (w // 6, h // 6), interpolation=cv2.INTER_AREA)
        grey = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        luma.append(grey.mean())
        if previous is not None:
            delta.append(cv2.absdiff(small, previous).mean())
        previous = small
        if n in for_check:
            found = {}
            for k in (1, 2 / 3, 0.5, 1 / 3):
                target = (round(w * k), round(h * k))
                im = cv2.resize(frame, target, interpolation=cv2.INTER_AREA)
                url = qr.detectAndDecode(im)[0]
                if not url:
                    url = qr.detectAndDecode(
                        cv2.resize(im, (target[0] * 2, target[1] * 2), interpolation=cv2.INTER_CUBIC)
                    )[0]
                    found[target] = '2x'
                else:
                    found[target] = 'direct'
                if url != URL:
                    raise ValueError((n, target, url))
            print('QR', n, found, url, flush=True)
        if folder and (n % FPS == 12 or n in sample or n in for_check):
            name = folder / f'{n:04d}.jpg'
            if not cv2.imwrite(str(name), cv2.resize(frame, (w // 2, h // 2), interpolation=cv2.INTER_AREA)):
                raise IOError(name)
        n += 1
    assert n == END and min(luma) > 8 and max(luma) < 251
    short = np.convolve(np.asarray(delta), np.ones(10) / 10, mode='valid')
    print(
        file.name,
        w,
        h,
        'frames',
        n,
        'luma',
        np.round([min(luma), max(luma)], 2),
        'min motion over 10 transitions',
        round(short.min(), 4),
        'at',
        short.argmin(),
    )
    assert short.min() > 0.008
    result = subprocess.run(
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
    stats = result.stderr.split('Summary:')[-1]
    print(stats.strip())
    loud = float(re.search(r'I:\s+([-\d.]+) LUFS', stats)[1])
    peak = float(re.search(r'Peak:\s+([-\d.]+) dBFS', stats)[1])
    assert -17 < loud < -15 and peak <= -1


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('file', type=Path)
    p.add_argument('--frames', type=Path)
    args = p.parse_args()
    if args.frames:
        args.frames.mkdir(parents=True, exist_ok=True)
    inspect(args.file, args.frames)
