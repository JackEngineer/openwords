from pathlib import Path
from typing import NamedTuple
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(1, str(HERE.parent))
import cut

FPS = cut.FPS

OUT = HERE / 'dist'
TITLE = '第三球免费吗'
NAME = 'OpenWords-' + TITLE
URL = 'https://jackengineer.github.io/openwords/?term=decoy-effect'
PRICES = {1: 9, 2: 18, 3: 18}


class Take(NamedTuple):
    frames: int
    short_range: tuple[int, int] | None
    label: str


class Cut(NamedTuple):
    shot: str
    start: int
    end: int
    inpoint: int
    label: str


class Paper(NamedTuple):
    width: int
    height: int
    slot: int


TAKES = {
    'order': Take(50, (0, 50), '选一杯'),
    'offer': Take(60, (0, 60), '加上中杯'),
    'twins': Take(65, (0, 58), '同样十八元'),
    'pause': Take(60, (0, 52), '只想吃一球'),
    'bill': Take(65, (0, 50), '差九元'),
    'search': Take(100, (0, 72), '查性价比'),
    'compare': Take(75, None, '换个比较对象'),
    'copy': Take(100, None, '复制定价审查提示词'),
    'hide': Take(100, (0, 58), '拿掉中杯'),
    'treat': Take(125, None, '小红的选择'),
}
STAGES = tuple(k for k in TAKES if k not in ('search', 'copy'))


def edit_list(short):
    start = 0
    for key, take in TAKES.items():
        if short and take.short_range is None:
            continue
        a, b = take.short_range if short else (0, take.frames)
        end = start + b - a
        yield Cut(key, start, end, a, take.label)
        start = end


FULL, SHORT = [list(edit_list(short))[-1].end for short in (False, True)]


def shot_at(n, short=False):
    for key, start, end, offset, _ in edit_list(short):
        if start <= n < end:
            return key, n - start + offset
    raise IndexError(n)


def version(tall, short=False):
    return 'short' if short else 'tall' if tall else 'wide'


def stem(tall, short=False):
    return NAME + ('-短剪' if short else '-竖屏' if tall else '-横屏')


def size(tall):
    return (1080, 1920) if tall else (1920, 1080)


def plate(key, f, tall, mode='frames'):
    return OUT / mode / version(tall) / key / f'{f:04d}.png'


def printer(tall) -> Paper:
    return Paper(908, 1386, 186) if tall else Paper(1490, 848, 132)


ART = {
    'duet': (1080, 1440, '3x4-选一杯'),
    'trio': (1080, 1440, '3x4-第三球'),
    'tall': (1080, 1920, '竖屏封面'),
    'wide': (1920, 1080, '横屏封面'),
}


def cover(code):
    return OUT / 'covers' / f'{NAME}-{ART[code][2]}.png'
