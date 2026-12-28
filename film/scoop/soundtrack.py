import re
import subprocess

import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d

from board import FPS, FULL, OUT, SHORT, edit_list
from mix import Foley, N, RATE, band, cosine, fade, gain

AUDIO = OUT / 'sound'
SAMPLES = RATE // FPS
BLENDER_BUFFER = 1024


def load(name, seconds):
    raw, rate = sf.read(AUDIO / (name + '.wav'), always_2d=True)
    if rate != RATE or raw.shape != (seconds * RATE, 2):
        raise ValueError((name, raw.shape, rate))
    return raw


def short_score(score):
    crossfade = round(0.16 * RATE)
    cut = 12 * RATE
    length = SHORT * SAMPLES
    weight = cosine(np.linspace(0, 1, crossfade))[:, None]
    tail_start = len(score) - (length - cut)
    incoming = score[tail_start - crossfade : tail_start]
    bed = score[:length].copy()
    outgoing = bed[cut - crossfade : cut]
    outgoing += weight * (incoming - outgoing)
    bed[cut:] = score[tail_start:]
    return bed


def music(short):
    score = load('score', FULL // FPS)
    if short:
        score = short_score(score)
    points = [(0, 0), (1.6, 1), (2.26, 3), (2.59, 0.4), (3.16, 2.7), (4.16, 0)]
    levels = {
        'pause': [(0, 0), (15, -1.6), (37, 0)],
        'bill': [(0, 0), (12, -1.45), (26, -3.18), (46, -0.4)],
        'search': [(0, -1.9), (15, -2.91), (37, -0.43), (62, 0)],
        'copy': [(0, 0), (12, -1.4), (42, 0), (56, -2.34), (73, 0)],
        'hide': [(0, 0), (20, -1.75), (53, -0.5)],
        'treat': [(0, -0.51), (18, -1.66), (42, 0.34), (57, 0.67), (76, 0)],
    }
    for key, start, _, _, _ in edit_list(short):
        points.extend(((start + f) / FPS, db) for f, db in levels.get(key, ()))
    curve = np.interp(np.arange(len(score)) / RATE, *zip(*points))
    return fade(score * gain(curve[:, None]), 0.006, 0.13)


CUP = (0.553, 0.969)
DOUBLE = (1.667, 2.197)
THUD = (5.113, 5.57)
METAL = (17.82, 18.241)
CLINK = (18.297, 19.026)
SWITCH = (11.94, 12.31)
RATCHET = (15.223, 16.542)
BELL = (9.62, 10.594)
TAP = (11.015, 11.261)


class Actions(Foley):
    def __init__(self):
        self.fx = np.zeros((N, 2))
        self.tape = load('foley', 20)
        self.noise = np.random.default_rng(284)

    def order(self, a):
        self.sync(a + 2, CUP, -15, 0.9, -0.29)
        self.pop(a + 2, 217, 88, 0.18, -20, -0.25)
        self.sync(a + 13, DOUBLE, -14.6, 0.96, 0.27)
        self.pop(a + 13, 175, 72, 0.207, -19, 0.24)
        self.sync(a + 28, (15.109, 15.866), -25, 1.13)
        self.sync(a + 39, TAP, -23, 1.16, 0.08)

    def offer(self, a):
        self.rush(a + 2, 0.483, -23.1, 116, 2010, -0.12)
        self.sync(a + 4, (16.167, 16.934), -18, 1.41, -0.24)
        self.pop(a + 5, 127, 472, 0.327, -22, -0.23)
        self.rush(a + 14, 0.475, -19.7, 86, 1246, 0.04, 0.68)
        self.sync(a + 17, THUD, -10.9, 0.93)
        self.pop(a + 17, 144, 57, 0.29, -13)
        self.sync(a + 18, DOUBLE, -18.6, 1.22)
        self.pop(a + 21, 570, 202, 0.113, -22.8)
        self.sync(a + 25, (5.963, 6.194), -22, 1.19, 0.14)
        self.sync(a + 35, (6.86, 7.178), -19.8, 1.2, 0.17)
        self.sync(a + 51, TAP, -25, 1.18, -0.18)

    def twins(self, a):
        self.sync(a, CUP, -15.4, 0.88, -0.13)
        self.rush(a + 13, 0.961, -24.6, 96, 1076, 0.07)
        self.sync(a + 27, (6.909, 7.684), -18, 1.14, 0.225)
        self.rush(a + 32, 0.411, -28, 822, 3110, 0.24)

    def pause(self, a):
        self.rush(a + 8, 0.368, -26, 234, 1831, 0.188)
        self.sync(a + 16, CLINK, -17.9, 1.13, 0.166)
        self.sync(a + 30, (16.049, 16.86), -23, 0.98, -0.07)
        self.pop(a + 38, 425, 271, 0.174, -23)

    def bill(self, a, drawer):
        self.sync(a + 11, (12.662, 12.984), -11, 0.847, 0.129)
        self.pop(a + 11, 217, 129, 0.086, -18.3)
        self.rush(a + 17, 0.384, -24.4, 81, 1921)
        self.sync(a + 20, (3.762, 4.323), -19.2, 0.881)
        self.sync(a + 24, CUP, -14.3, 0.761)
        self.sync(a + 25, BELL, -13.7, 0.944, 0.131)
        self.sync(a + 28, (8.883, 9.592), -16, 1.098, -0.114)
        self.pop(a + 31, 108, 69, 0.143, -18)
        if drawer:
            self.rush(a + 55, 0.498, -25, 105, 970)
            self.sync(a + 60, THUD, -18, 1.25)

    def feed(self, a):
        self.rush(a + 3, 0.391, -21, 128, 3215)
        self.sync(a + 4, (3.721, 4.148), -18, 1.03)
        self.sync(a + 8, (16.583, 17.165), -21, 1.324)
        self.sync(a + 10, TAP, -20.1, 0.92)

    def search(self, a):
        self.feed(a)
        for f, clip in [(4, SWITCH), (9, (12.669, 12.956)), (14, (13.35, 13.631))]:
            self.sync(a + f, clip, -14.8, 1 + f * 0.009, -0.068)
        self.pop(a + 17, 261, 518, 0.172, -21)
        self.rush(a + 24, 0.383, -26, 610, 4271, 0.091)
        self.rush(a + 32, 0.361, -27, 563, 3064, -0.083)
        self.sync(a + 36, CUP, -20, 1.16, 0.117)

    def compare(self, a):
        self.sync(a + 17, TAP, -15, 0.697, -0.18)
        self.sync(a + 36, RATCHET, -15, 1.242, -0.24)
        self.rush(a + 31, 1.08, -21, 112, 932, -0.16)
        self.sync(a + 43, THUD, -17, 1.17, -0.186)
        self.sync(a + 44, SWITCH, -15, 0.823, -0.2)
        self.pop(a + 43, 197, 88, 0.192, -21.4, -0.21)

    def copy(self, a):
        self.feed(a)
        self.sync(a + 16, SWITCH, -13.3, 0.969, -0.107)
        self.rush(a + 26, 0.352, -25, 107, 1412)
        self.sync(a + 56, TAP, -11.6, 1.213, 0.07)
        self.sync(a + 59, (5.904, 6.737), -17.5, 1.225, 0.117)
        self.rush(a + 64, 0.397, -29, 736, 4939)
        self.pop(a + 58, 361, 695, 0.123, -23)

    def hide(self, a, short):
        self.sync(a + 1, SWITCH, -17.7, 0.771)
        self.sync(a + 20, DOUBLE, -12.8, 1.104)
        self.pop(a + 20, 165, 611, 0.251, -22.7)
        self.rush(a + 24, 0.462, -22, 117, 1570, 0.051)
        self.sync(a + 31, (15.817, 16.941), -21, 1.62, -0.132, True)
        self.sync(a + 36, THUD, -19, 1.19, -0.098)
        if not short:
            self.sync(a + 76, (16.339, 17.129), -20.7, 1.041, -0.145)
            self.sync(a + 93, CUP, -17, 1.191, -0.21)

    def treat(self, a):
        self.sync(a + 3, (2.91, 3.648), -19.1, 0.84, -0.141)
        self.sync(a + 13, METAL, -15, 1.155, -0.076)
        self.rush(a + 33, 0.43, -29, 152, 1440)
        self.sync(a + 48, DOUBLE, -16, 1.252, 0.188)
        self.pop(a + 50, 431, 194, 0.109, -23, 0.184)
        self.sync(a + 69, CLINK, -20.9, 0.861)
        self.sync(a + 83, (16.185, 16.928), -24.2, 1.06, 0.247)
        self.sync(a + 91, (5.948, 6.172), -21, 1.196, 0.249)
        self.rush(a + 107, 0.373, -34.5, 129, 1572, 0.211)

    def cues(self, short):
        for key, start, _, _, _ in edit_list(short):
            if key == 'bill':
                self.bill(start, drawer=not short)
            elif key == 'hide':
                self.hide(start, short)
            else:
                getattr(self, key)(start)
        count = (SHORT if short else FULL) * SAMPLES
        room = band(self.noise.normal(size=(count, 2)), 91, 1120)
        return fade(self.fx[:count] + room * gain(-48), 0.012, 0.171)


def loudness(data):
    process = subprocess.run(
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
    report = process.stderr.decode().split('Summary:')[-1]
    return float(re.search(r'I:\s+([-\d.]+) LUFS', report)[1])


def level(score, fx):
    raw = score + fx
    peaks = np.maximum.reduce([abs(s).max(axis=1) for s in (raw, score, fx)])
    peaks = maximum_filter1d(peaks, size=round(RATE * 0.021))
    window = np.hanning(round(RATE * 0.016) + 1)
    trim = -16 - loudness(raw)
    for _ in range(4):
        env = np.minimum(gain(trim), gain(-2.1) / np.maximum(peaks, 1e-8))
        padded = np.pad(env, len(window) // 2, mode='edge')
        curve = signal.fftconvolve(padded, window / window.sum(), mode='valid')[:, None]
        curve[-2 * BLENDER_BUFFER :, 0] *= cosine(np.linspace(1, -1, 2 * BLENDER_BUFFER))
        measured = loudness(raw * curve)
        if abs(measured + 16) <= 0.15:
            return curve, measured
        trim += -16 - measured
    raise ValueError(('响度', measured))


def pcm24(stem, curve):
    return np.rint(stem * curve * 2**23).astype('int32')


def export(short):
    score, fx = music(short), Actions().cues(short)
    curve, lufs = level(score, fx)
    prefix = 'short-' if short else ''
    bed, fx = pcm24(score, curve), pcm24(fx, curve)
    for name, track in [('music-bed', bed), ('effects', fx), ('mix', bed + fx)]:
        if np.max(abs(track)) >= 2**23:
            raise ValueError(name)
        sf.write(AUDIO / (prefix + name + '.wav'), track << 8, RATE, subtype='PCM_24')
    print(prefix + 'mix', lufs, 'LUFS')


if __name__ == '__main__':
    export(False)
    export(True)
