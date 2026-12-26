FPS = 25
END = 48 * FPS
NAME = "OpenWords-等你120毫秒"
URL = 'https://jackengineer.github.io/openwords/'
PLATES = ('lost', 'rewind', 'atlas', 'brand')
SHOTS = {
    "wind": (0, 36),
    "step": (36, 64),
    "track": (64, 105),
    "edge": (105, 133),
    "press": (133, 146),
    "fall": (146, 182),
    "lost": (182, 250),
    "search": (250, 328),
    "compare": (328, 488),
    "copy": (488, 550),
    "prompt": (550, 615),
    "dial": (615, 667),
    "rewind": (667, 700),
    "repeat": (700, 725),
    "save": (725, 755),
    "leap": (755, 804),
    "home": (804, 853),
    "again": (853, 896),
    "atlas": (896, 1050),
    "brand": (1050, END),
}
SCENES = tuple(s for s in SHOTS if s not in ('search', 'compare', 'copy', 'prompt'))


def clamp(x):
    return min(1, max(0, x))


def ease(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def between(a, b, x):
    return ease((x - a) / (b - a))


def mix(a, b, t):
    return a + (b - a) * t


def locate(frame):
    return next((k, frame - a, b - a) for k, (a, b) in SHOTS.items() if a <= frame < b)


def stem(tall):
    return NAME + ('-竖屏' if tall else '')
