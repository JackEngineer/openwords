import argparse
import math
from pathlib import Path

import numpy as np
import soundfile as sf
from cut import END, FPS
from scipy import signal
from scipy.ndimage import maximum_filter1d

DIR = Path(__file__).resolve().parent / 'dist' / 'sound'
RATE = 48000
N = END * RATE // FPS
rng = np.random.default_rng(120)


def read(stem):
    data, rate = sf.read(DIR / (stem + '.wav'), always_2d=True)
    assert rate == RATE and data.shape[1] == 2
    return data


def gain(db):
    return np.power(10.0, db / 20)


def cosine(t):
    return 0.5 - 0.5 * np.cos(np.pi * np.clip(t, 0, 1))


def fade(samples, tin=0.002, tout=0.02):
    t = np.arange(len(samples)) / RATE
    env = cosine(t / tin) * cosine((t[-1] - t) / tout)
    return samples * (env[:, None] if samples.ndim == 2 else env)


def band(x, low, high):
    filt = signal.butter(2, [low, high], btype='bandpass', fs=RATE, output='sos')
    return signal.sosfilt(filt, x, axis=0)


def music():
    raw = read('score')
    assert len(raw) == N
    rides = [
        (0, 23),
        (1.8, 22),
        (3.2, 17),
        (4.1, 12),
        (5, 7),
        (5.68, 3),
        (6.8, 3),
        (7.7, 10),
        (8.4, 12),
        (9.8, 10),
        (10.6, 10),
        (11.4, 17),
        (13.7, 16),
        (14.4, 14),
        (15.9, 13),
        (16.6, 16),
        (17.8, 12),
        (20, 12),
        (21.6, 11),
        (22.1, 5),
        (24.4, 5),
        (25.5, 3.5),
        (27.6, 2.5),
        (28.52, 1),
        (28.93, -1.5),
        (35, -1.6),
        (39, -2.3),
        (41.9, -2.3),
        (42.5, 6),
        (43.5, 13),
        (45.3, 12),
        (46.5, 15),
        (47.65, 9),
        (48, -36),
    ]
    db = np.interp(np.arange(N) / RATE, *zip(*rides))
    return fade(raw * gain(db)[:, None], 0.032, 0.28)


class Foley:
    def __init__(self):
        self.tape = read('foley')
        self.fx = np.zeros((N, 2))

    def add(self, frame, x, peak, pan=0, offset=0):
        if x.ndim == 1:
            x = np.repeat(x[:, None], 2, axis=1)
        v = gain(peak) / np.max(abs(x))
        start = round(frame * RATE / FPS - offset)
        l, r = max(start, 0), min(N, start + len(x))
        stereo = np.sqrt([1 - pan, 1 + pan])
        self.fx[l:r] += x[l - start : r - start] * (stereo * v)

    def sync(self, frame, source, level, pitch=1.0, pan=0, reverse=False):
        a, b = source
        sample = self.tape[round(a * RATE) : round(b * RATE)]
        if reverse:
            sample = sample[::-1]
        if pitch != 1:
            sample = signal.resample(sample, round(len(sample) / pitch), axis=0)
        sample = fade(band(sample, 77, 14200))
        center = np.argmax(abs(sample).max(axis=1))
        self.add(frame, sample, level, pan, center)

    def rush(self, frame, length, level, lo=100, hi=1500, pan=0, apex=0.54):
        x = rng.normal(0, 1, round(length * RATE))
        t = np.linspace(0, 1, len(x))
        a = cosine(t / apex) * cosine((1 - t) / (1 - apex))
        x = band(x, lo, hi) * (1 - a * 0.72) + band(x, lo * 1.68, hi * 1.8) * a * 0.7
        self.add(frame, x * a**1.57, level, pan, len(t) * apex)

    def pop(self, frame, start, end, length, level, pan=0):
        t = np.arange(round(length * RATE)) / RATE
        decay = np.exp(-t / length * 5.75)
        phase = math.tau * np.cumsum(end + (start - end) * decay) / RATE
        x = np.sin(phase) + 0.19 * np.sin(phase * 2.046) + 0.106 * np.sin(phase * 3.71)
        self.add(frame, fade(x * decay**0.79, 0.0025, 0.04), level, pan)

    def cues(self):
        a, b = (0.16, 0.535), (0.545, 0.94)
        taps = [
            (3.42, 3.52),
            (3.54, 3.63),
            (3.68, 3.78),
            (3.79, 3.89),
            (4.03, 4.12),
            (4.13, 4.29),
            (4.35, 4.5),
            (4.51, 4.68),
        ]
        keys = [(10.22, 10.37), (10.39, 10.57), (10.58, 10.78), (10.8, 11), (11, 11.18), (11.2, 11.44)]
        click = (7.23, 7.76)
        release = (8.82, 9.43)
        bump = (13.074, 13.67)
        paper = (15.39, 16.27)
        self.sync(3, a, -9, 0.76, -0.12)
        self.sync(14, b, -8, 0.72, 0.09)
        self.sync(21, taps[4], -13, 1.16)
        self.pop(22, 1050, 1420, 0.117, -27, 0.02)
        self.sync(31, taps[2], -21, 0.88)
        for i in range(12):
            f = 40 + i * 8.4
            pan = -0.16 + 0.3 * i / 11
            self.sync(f, taps[i % 8], -11 - i * 0.45, 0.82 + (i % 3) * 0.073, pan)
            self.pop(f, 201 + 22 * (i % 3), 89, 0.128, -18 - i * 0.51, pan)
            self.sync(f + 3, taps[(i + 4) % 8], -26, 0.96, pan)
        self.rush(105, 0.74, -26, 110, 782)
        for f, pitch in [(138, 1), (710, 0.69)]:
            self.sync(f, click, -7, pitch)
            self.pop(f, 141, 55, 0.285, -13)
            self.sync(f + round(5 / pitch), release, -16, pitch * 1.1)
        self.rush(169, 1.58, -21, 94, 822, 0.11, 0.77)
        self.rush(181, 1.9, -27, 280, 2600, 0.19, 0.26)
        self.pop(185, 206, 70, 0.406, -24, 0.19)
        for f in [187, 211, 230]:
            self.sync(f, taps[6], -24, 1.28, 0.41)
        for i, f in enumerate([185, 189, 193, 196, 199, 202]):
            self.sync(f, taps[i % 8], -23, 0.82 + i * 0.019, -0.27)
        self.rush(252, 1.08, -17, 138, 1496, 0, 0.76)
        self.sync(254, paper, -16, 1.42)
        for i, f in enumerate([268, 273, 278, 283]):
            self.sync(f, keys[i], -12.6, 0.95 - i * 0.066, -0.2 + 0.064 * i)
            self.pop(f, 539, 296, 0.098, -24, -0.1)
        self.sync(287, taps[4], -17, 1.21)
        self.pop(290, 850, 1322, 0.198, -24, 0.04)
        for f, p in [(317, -0.24), (346, -0.2), (413, -0.33), (518, 0.38)]:
            self.sync(f, click, -10.8, 1.34, p)
            self.sync(f + 2, release, -17, 1.4, p)
        for f in (328, 488):
            self.rush(f, 0.513, -21, 134, 2120)
            self.sync(f, paper, -16, 1.4)
        for f in [346, 413]:
            for j in range(4):
                self.sync(f + 4 + j * 4, taps[j], -22, 1.21, -0.24 + 0.059 * j)
        self.pop(370, 704, 119, 0.44, -24)
        self.sync(399, bump, -16, 0.94, 0.12)
        self.pop(399, 136, 72, 0.175, -24)
        self.pop(443, 290, 989, 0.26, -24)
        self.rush(452, 0.57, -28, 155, 1120, 0.098)
        self.sync(470, bump, -15, 1.57, 0.279)
        self.pop(470, 333, 186, 0.18, -24, 0.28)
        self.pop(520, 1041, 1517, 0.163, -24, 0.39)
        self.rush(550, 0.85, -19, 108, 981, 0, 0.71)
        self.sync(550, bump, -13, 0.53)
        for k in range(13):
            self.sync(552 + k * 2.5, taps[k % 8], -23, 0.88 + 0.039 * k)
        self.sync(586, keys[1], -13, 0.63)
        self.rush(615, 0.74, -20, 83, 830)
        for j in range(3):
            self.sync(619 + 9 * j, [a, b, a][j], -14, 1.1 - 0.073 * j, -0.28 + 0.22 * j)
        self.sync(646, release, -9, 0.819, 0.19)
        self.sync(653, keys[2], -16, 1.28, 0.267)
        self.pop(653, 446, 313, 0.139, -24, 0.267)
        self.rush(667, 0.91, -16, 108, 1710)
        for j in range(3):
            self.sync(673 + j * 10, (10.19, 11.46), -16, 2.96 - j * 0.38, 0.16 - j * 0.14, True)
        self.rush(695, 1.36, -18, 51, 780, 0, 0.83)
        self.sync(698, keys[3], -12, 0.46)
        self.rush(726, 0.47, -21, 452, 6030)
        self.pop(725, 1362, 893, 0.5, -24, -0.21)
        self.sync(734, bump, -9, 0.72, -0.2)
        self.pop(734, 149, 54, 0.382, -10, -0.2)
        self.rush(743, 1.06, -14, 120, 1334, -0.1, 0.38)
        self.rush(755, 1.74, -21, 1230, 6241, 0.25)
        self.rush(800, 1.79, -20, 101, 1417, 0.16, 0.76)
        for f, pan, trim in [(812, 0.25, 0), (913, 0.16, 0), (1088, 0.38, -5)]:
            self.sync(f, bump, -9 + trim, 0.69, pan)
            self.pop(f, 186, 57, 0.28, -12 + trim, pan)
            self.sync(f + 2, taps[4], -14 + trim, 1.03, pan)
        self.sync(826, keys[2], -12, 1.36, 0.22)
        self.sync(862, b, -15, 0.92, 0.1)
        self.sync(875, keys[4], -13, 0.78)
        self.pop(879, 276, 772, 0.26, -21)
        self.rush(885, 0.828, -14, 110, 1606, 0.08, 0.4)
        self.sync(896, paper, -13, 0.64)
        self.sync(918, paper, -16, 0.96, 0.14)
        self.sync(936, taps[0], -17, 0.71, 0.33)
        self.rush(974, 1.09, -15, 147, 1084)
        for j in range(3):
            pan = (j - 1) * 0.46
            self.sync(983 + 6 * j, paper, -10, 1.14 + j * 0.129, pan)
            self.sync(983 + 6 * j, bump, -13, 1.64 - 0.143 * j, pan)
        self.rush(1050, 0.714, -22, 157, 2589)
        self.sync(1050, bump, -13, 0.91)
        self.sync(1075, keys[2], -16, 1.29, 0.28)
        self.pop(1084, 1447, 1611, 0.338, -27, 0.49)
        self.sync(1124, taps[2], -24, 1.01, 0.26)
        self.sync(1176, a, -24, 0.98, 0.46)
        self.pop(1191, 1871, 1830, 0.286, -30, 0.49)
        return self.room()

    def room(self):
        dry = self.fx
        echoes = np.zeros_like(dry)
        for ms, level in [(23, -20), (37, -22), (65, -24), (97, -26), (145, -29), (210, -32)]:
            d = round(ms * RATE / 1000)
            echoes[d:] += dry[:-d, ::-1] * gain(level)
        return fade(dry + band(echoes, 203, 6580), 0.015, 0.05)


def master(a, trim):
    signal_lr = a * gain(trim)
    peaks = maximum_filter1d(np.max(abs(signal_lr), axis=1), size=round(0.017 * RATE))
    ceiling = gain(-1.8)
    env = np.minimum(1, ceiling / np.maximum(peaks, 1e-7))
    window = np.hanning(round(RATE * 0.014) + 1)
    env = signal.fftconvolve(np.pad(env, len(window) // 2, mode='edge'), window / window.sum(), mode='valid')
    print('Peak reduction', round(-20 * np.log10(env.min()), 2), 'dB')
    return signal_lr * env[:, None]


def save(name, a):
    assert a.shape == (N, 2) and np.isfinite(a).all() and np.max(abs(a)) < 1
    v = a.reshape(END // FPS, RATE, 2)
    print(name, '1s RMS', np.round(10 * np.log10(np.mean(v * v, axis=(1, 2)))).astype(int))
    sf.write(DIR / (name + '.wav'), a, RATE, subtype='PCM_24')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--gain', type=float, default=2.7)
    args = parser.parse_args()
    score = music()
    fx = Foley().cues()
    save('music-bed', score)
    save('effects', fx)
    save('mix', master(score + fx, args.gain))
