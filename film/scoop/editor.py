import argparse
import os
from contextlib import contextmanager
from pathlib import Path
import subprocess

from board import FPS, FULL, OUT, SHORT, TITLE, plate, shot_at, size, stem, version
from finish import flatten, grade, rgb8
from lettering import titles
from receipt import page


def layers(n, tall, short=False, titles_only=False):
    key, f = shot_at(n, short)
    if key in ('search', 'copy'):
        return page(key, f, tall, titles_only)
    base = None if titles_only else grade(plate(key, f, tall), tall, n)
    return base, titles(key, f, tall)


def render(n, tall=False, short=False):
    return rgb8(flatten(*layers(n, tall, short)))


def output_flags(master, clean):
    flags = ['-map', '0:v:0']
    if clean:
        flags += ['-an']
    else:
        flags += ['-map', '1:a:0', '-ar', '48000']
        flags += ['-c:a', 'pcm_s24le'] if master else ['-c:a', 'aac', '-b:a', '256k']
    flags += [
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,'
        'setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv',
    ]
    if master:
        flags += ['-c:v', 'prores_ks', '-profile:v', '3', '-pix_fmt', 'yuv422p10le']
    else:
        flags += [
            '-c:v',
            'libx264',
            '-crf',
            '13' if clean else '14',
            '-preset',
            'medium' if clean else 'slow',
            '-pix_fmt',
            'yuv420p',
            '-g',
            '25' if clean else '50',
            '-color_primaries',
            'bt709',
            '-color_trc',
            'bt709',
            '-colorspace',
            'bt709',
        ]
    return flags + ['-threads:v', '3', '-movflags', '+faststart', '-metadata', 'title=OpenWords · ' + TITLE]


@contextmanager
def encoder(tall, short, clean):
    w, h = size(tall)
    args = [
        'ffmpeg',
        '-hide_banner',
        '-v',
        'error',
        '-xerror',
        '-y',
        '-filter_threads',
        '2',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb48le',
        '-s',
        f'{w}x{h}',
        '-r',
        str(FPS),
        '-i',
        'pipe:0',
    ]
    if clean:
        outputs = [OUT / 'clean' / (version(tall, short) + '.mp4')]
    else:
        args += ['-i', OUT / 'sound' / ('short-mix.wav' if short else 'mix.wav')]
        outputs = [OUT / (stem(tall, short) + ext) for ext in ('.mp4', '.mov')]
    temps = [path.with_name('.' + path.name) for path in outputs]
    for tmp in temps:
        tmp.parent.mkdir(exist_ok=True, parents=True)
        args += output_flags(tmp.suffix == '.mov', clean) + [tmp]
    with subprocess.Popen(args, stdin=subprocess.PIPE) as process:
        yield process.stdin
    if process.returncode:
        raise subprocess.CalledProcessError(process.returncode, args)
    for tmp, path in zip(temps, outputs, strict=True):
        os.replace(tmp, path)


def save_title(folder, n, cap):
    temp = folder / f'.{n:04d}.png'
    cap.save(temp, compress_level=3)
    os.replace(temp, folder / temp.name[1:])


def export(tall, short, titles_only):
    folder = OUT / 'titles' / version(tall, short)
    folder.mkdir(exist_ok=True, parents=True)
    if titles_only:
        for n in range(SHORT if short else FULL):
            save_title(folder, n, layers(n, tall, short, True)[1])
        return
    with encoder(tall, short, clean=True) as background, encoder(tall, short, clean=False) as movie:
        for n in range(SHORT if short else FULL):
            if n % FPS == 0:
                print(version(tall, short), n // FPS, shot_at(n, short)[0], flush=True)
            base, cap = layers(n, tall, short)
            save_title(folder, n, cap)
            background.write(base.data)
            movie.write(flatten(base, cap).data)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--portrait', action='store_true')
    p.add_argument('--short', action='store_true')
    p.add_argument('--out', type=Path, default=OUT / 'preview')
    choice = p.add_mutually_exclusive_group()
    choice.add_argument('--frames', type=int, nargs='+')
    choice.add_argument('--titles-only', action='store_true')
    args = p.parse_args()
    tall = args.portrait or args.short
    if args.frames:
        args.out.mkdir(exist_ok=True, parents=True)
        for n in args.frames:
            render(n, tall, args.short).save(args.out / f'{n:04d}.jpg', quality=96)
    else:
        export(tall, args.short, args.titles_only)
