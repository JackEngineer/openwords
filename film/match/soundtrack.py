import re
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

from board import FPS, FULL, OUT, SHORT, SHOTS, TRAILER
from mix import Foley, N, RATE, band, cosine, fade, gain

AUDIO = OUT / 'sound'
SAMPLES = RATE // FPS
BLENDER_BUFFER = 1024


def load(name, seconds):
    data, rate = sf.read(AUDIO / (name + '.wav'), always_2d=True)
    if rate != RATE or data.shape != (seconds * RATE, 2):
        raise ValueError((name, data.shape, rate))
    return data


def edit(score, start, seconds, source, lead, tail):
    start, end, source = (round(t * RATE) for t in (start, start + seconds, source))
    pad = round(lead * RATE)
    a, b = start - pad, start + round(tail * RATE)
    k = cosine(np.linspace(0, 1, b - a))[:, None]
    track = score[source - pad : source + end - start].copy()
    track[: b - a] = score[a:b] * (1 - k) + track[: b - a] * k
    score[a:end] = track


def music(short):
    raw = load('score', FULL // FPS)
    if short:
        edit(raw, 6, 8, 18, 0.059, 0)
        edit(raw, 13, 3, 29, 0.18, 0.24)
        raw = raw[: SHORT * SAMPLES]
        rides = [
            (0, -0.9),
            (2, -0.5),
            (3, 0),
            (5, 0),
            (7.5, 0.3),
            (8, -1.3),
            (10, -1.6),
            (12, -1.9),
            (12.98, -1.1),
            (13.26, 0.4),
            (16, 0),
        ]
    else:
        rides = [
            (0, -0.9),
            (2, -0.5),
            (4, 0),
            (7, 0),
            (9, 0.6),
            (12.75, 0.2),
            (14, 0),
            (17, 0.7),
            (19.5, 0.2),
            (20.1, -1.4),
            (22, -1.6),
            (25, -2.2),
            (26.5, -0.8),
            (27.5, 0),
            (30.1, 0.9),
            (32, 0),
        ]
    db = np.interp(np.arange(len(raw)) / RATE, *zip(*rides))
    return fade(raw * gain(db[:, None]), 0.007, 0.15)


class Actions(Foley):
    def __init__(self):
        self.fx = np.zeros((N, 2))
        self.tape = load('foley', 20)
        self.noise = np.random.default_rng(151)

    def vinyl(self, frame, length):
        samples = length * SAMPLES
        dust = self.noise.normal(0, 1, (samples, 2))
        transient = np.zeros(samples)
        taps = self.noise.integers(0, samples, length * 3)
        transient[taps] = self.noise.laplace(size=len(taps))
        hiss = band(dust, 210, 4990) * 0.095
        crackle = band(transient, 400, 7580)
        self.add(frame, fade(hiss + crackle[:, None], 0.002, 0.164), -23)
        self.sync(frame, (5.94, 6.26), -11.8, 0.57, 0.17)
        self.pop(frame + 0.12, 162, 57, 0.201, -14.5, 0.15)

    def search(self, f):
        self.rush(f, 0.317, -20, 134, 1200)
        for offset, key, pitch in [(8, (7.94, 8.28), 1.09), (14, (8.46, 8.8), 1.18)]:
            self.sync(f + offset, key, -12.2, pitch, -0.13)
        self.pop(f + 19, 351, 828, 0.179, -23, 0.09)
        self.rush(f + 31, 0.483, -24, 325, 3700, 0.11)
        self.sync(f + 36, (5.9, 6.3), -19, 1.35, 0.14)

    def fit(self, f, speed):
        self.sync(f, (6.43, 6.81), -11.2, 0.79)
        self.rush(f + 38 / speed, 1.34 / speed, -22.5, 157, 896, 0.16)
        self.sync(f + 60 / speed, (7.94, 8.26), -13, 0.83, 0.09)
        self.pop(f + 60 / speed, 228, 91, 0.162, -18)
        self.rush(f + 94 / speed, 0.774 / speed, -22, 184, 984, 0.10)
        self.sync(f + 108 / speed, (8.44, 8.84), -11.4, 1.11)
        self.pop(f + 108 / speed, 151, 69, 0.174, -15)
        self.sync(f + 110 / speed, (0.297, 0.628), -19, 1.35)

    def example(self):
        self.rush(299, 0.51, -20.7, 153, 983)
        self.sync(300, (5.94, 6.24), -12, 0.9)
        self.sync(325, (6.42, 6.84), -11.3)
        self.sync(325.6, (0.661, 0.98), -12.8, 0.799)
        self.rush(350, 0.49, -19.6, 125, 1342)
        copy = SHOTS['copy'][0]
        self.pop(copy + 25, 282, 659, 0.262, -20, 0.11)
        self.sync(copy + 43, (10.9, 11.33), -9.8, 1.31, 0.17)
        self.pop(copy + 45, 661, 1424, 0.189, -24, 0.17)
        self.rush(425, 0.398, -20.4, 80, 1247)
        for i in range(4):
            self.sync(426 + i * 3, (5.95, 6.16), -19 - i, 1.251 + 0.08 * i, -0.21 + 0.14 * i)

    def fair(self, shots, short):
        start = shots['needle'][0]
        wheel, ride, night = (shots[key][0] for key in ('wheel', 'ride', 'rise' if short else 'night'))
        self.vinyl(start, wheel - start)
        self.rush(start + 22, 1.627, -20.3, 120, 840, -0.08)
        self.rush(wheel - 0.6, 0.673, -18.5, 135, 2050, 0.02, 0.74)
        self.pop(wheel, 109, 55, 0.313, -14)
        self.sync(wheel, (16, 16.665), -20, 0.69)
        self.sync(wheel + 34, (14, 15.965), -18.5, 0.97, -0.07)
        self.rush(wheel + 54, 0.97, -20, 103, 1228, 0.11)
        self.sync(ride, (10.93, 11.4), -18.2, 0.72)
        clink = ride + (21 if short else 38)
        self.rush(clink - 7, 0.392, -25, 136, 1670, 0.20)
        self.sync(clink, (1, 1.39), -10.6, 0.916, 0.2)
        self.sync(clink + 1, (16.695, 17.98), -19.8, 1.09, 0.22)
        self.rush(night, 0.588, -20.3, 155, 1440, -0.06)
        self.sync(night, (0.304, 0.633), -16.7, 0.771, -0.06)
        if not short:
            self.sync(night + 21, (10.94, 11.4), -17, 0.79, 0.03)
            self.sync(night + 65, (14.15, 15.76), -21, 1.48, -0.04)
            self.rush(766, 1.7, -23.6, 178, 1058, 0, 0.51)
            self.sync(777, (16.694, 17.952), -19.2, 1.24)
        else:
            self.sync(night + 9, (3.72, 3.971), -18.4, 0.98, -0.09)
            self.rush(374, 1.548, -25, 154, 1097)
            self.sync(376, (16.68, 17.976), -20, 1.336)

    def cues(self, short):
        shots = TRAILER if short else SHOTS
        self.sync(2, (10.9, 11.47), -12.6, 0.83, -0.1)
        self.rush(21, 0.649, -21.7, 142, 979, -0.08)
        self.sync(25, (0.653, 0.973), -10.1, 0.942, 0.08)
        self.sync(28, (3.718, 3.97), -17.5, 1.19, -0.12)
        self.sync(49.8, (6.423, 6.852), -11.3, 0.849)
        self.vinyl(56, shots['search'][0] - 56)
        self.search(shots['search'][0])
        self.fit(shots['align'][0] if short else shots['diameter'][0], 2 if short else 1)
        if not short:
            self.example()
        self.fair(shots, short)
        n = SHORT if short else FULL
        return fade(self.room()[: n * SAMPLES], 0.005, 0.069)


def loudness(data):
    r = subprocess.run(
        [
            'ffmpeg',
            '-hide_banner',
            '-nostats',
            '-f',
            'f32le',
            '-ar',
            str(RATE),
            '-ac',
            '2',
            '-i',
            '-',
            '-af',
            'ebur128=peak=true',
            '-f',
            'null',
            '-',
        ],
        input=data.astype('<f4').tobytes(),
        stderr=subprocess.PIPE,
        check=True,
    )
    stats = r.stderr.decode().split('Summary:')[-1]
    return float(re.search(r'I:\s+([-\d.]+) LUFS', stats)[1])


def export(short):
    score, fx = music(short), Actions().cues(short)
    raw = score + fx
    peaks = np.maximum.reduce([abs(s).max(axis=1) for s in (raw, score, fx)])
    peaks = maximum_filter1d(peaks, size=round(RATE * 0.019))
    window = np.hanning(round(RATE * 0.015) + 1)
    trim = -16 - loudness(raw)
    for _ in range(3):
        env = np.minimum(gain(trim), gain(-2) / np.maximum(peaks, 1e-8))
        padded = np.pad(env, len(window) // 2, mode='edge')
        curve = signal.fftconvolve(padded, window / window.sum(), mode='valid')[:, None]
        measured = loudness(raw * curve)
        if abs(measured + 16) <= 0.15:
            break
        trim += -16 - measured
    prefix = 'short-' if short else ''
    reduction = trim - 20 * np.log10(curve.min())
    curve[-2 * BLENDER_BUFFER :, 0] *= cosine(np.linspace(1, -1, 2 * BLENDER_BUFFER))
    for name, stem in [('music-bed', score), ('effects', fx), ('mix', raw)]:
        track = stem * curve
        if not np.isfinite(track).all() or np.max(abs(track)) >= 1:
            raise ValueError(name)
        sf.write(AUDIO / (prefix + name + '.wav'), track, RATE, subtype='PCM_24')
    print(
        prefix + 'mix',
        measured,
        'LUFS, gain',
        round(trim, 2),
        'dB, maximum reduction',
        round(reduction, 2),
        'dB',
    )


if __name__ == '__main__':
    export(False)
    export(True)
