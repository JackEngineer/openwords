from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(1, str(HERE.parent))
from cut import FPS

OUT = HERE / 'dist'
TITLE = '把月亮剪进咖啡'
NAME = 'OpenWords-' + TITLE
URL = 'https://jackengineer.github.io/openwords/?term=match-cut'
SIZE = (1920, 1080)
FULL = 32 * FPS
SHORT = 16 * FPS
SHOTS = {
    'moon': (0, 25, '月亮'),
    'cup': (25, 50, '咖啡'),
    'disc': (50, 100, '唱片'),
    'search': (100, 175, '查形状'),
    'diameter': (175, 250, '调大小'),
    'align': (250, 300, '对圆心'),
    'before': (300, 325, '对齐后 · 月亮'),
    'after': (325, 350, '直接切 · 杯口'),
    'copy': (350, 425, '复制分镜模板'),
    'brief': (425, 500, '替换两个场景'),
    'needle': (500, 550, '唱针'),
    'wheel': (550, 613, '摩天轮'),
    'ride': (613, 688, '小红的车厢'),
    'night': (688, FULL, '下一刀'),
}
STAGES = ('moon', 'cup', 'disc', 'needle', 'wheel', 'ride', 'night')
MATCHES = {25: 0.646, 50: 0.71, 325: 0.646, 550: 0.695}
TRAILER = {
    'moon': (0, 25, 0),
    'cup': (25, 50, 25),
    'disc': (50, 75, 50),
    'search': (75, 137, 100),
    'align': (137, 200, 175),
    'needle': (200, 250, 500),
    'wheel': (250, 313, 550),
    'ride': (313, 358, 630),
    'rise': (358, SHORT, FULL),
}
TAKES = SHOTS | {'rise': (FULL, FULL + SHORT - TRAILER['rise'][0], '杯中月')}


def shot_at(n):
    return next((k, n - a, b - a) for k, (a, b, _) in TAKES.items() if a <= n < b)


def footage(n, short):
    if not short:
        return n
    name, a, _, source = next((k, *v) for k, v in TRAILER.items() if v[0] <= n < v[1])
    if name == 'align':
        return source + (n - a) * 2
    return source + n - a


def side(tall):
    return 'tall' if tall else 'wide'


def stem(tall, short=False):
    return NAME + ('-短剪' if short else '-竖屏' if tall else '-横屏')


def crop(tall):
    return SIZE[::-1] if tall else SIZE


def edit_list(short):
    for key, (a, b, _) in (TRAILER if short else SHOTS).items():
        label = '调大小、对圆心' if key == 'align' and short else TAKES[key][2]
        yield key, a, b, label


def has_title(key, short):
    return key not in ('wheel', 'ride') and (key != 'needle' or short)


def version(tall, short):
    return 'short' if short else side(tall)
