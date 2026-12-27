import argparse
import hashlib
from zipfile import ZIP_DEFLATED, ZipFile

from board import HERE, NAME, OUT, STAGES, edit_list, has_title, side, stem, version

ROOT = HERE.parent.parent
COPY = HERE / '小红书文案.md'


def cover(label):
    return OUT / 'covers' / f'{NAME}-{label}.png'


def social():
    for short in [True, False]:
        yield OUT / (stem(True, short) + '.mp4')
    for label in ('3x4-对齐', '3x4-杯中月', '竖屏封面'):
        yield cover(label)
    yield COPY


def project():
    yield from social()
    yield cover('横屏封面')
    yield OUT / (stem(False) + '.mp4')
    yield ROOT / 'LICENSE'
    yield ROOT / 'public/terms.json'
    yield ROOT / 'data/prompts/graphics-cinema.json'
    yield ROOT / 'assets/logo.svg'
    for module in ['check', 'cut', 'library', 'mix', 'printshop', 'stage', 'titles', 'toy']:
        yield HERE.parent / (module + '.py')
    for script in ['README.md', 'capture.mjs', 'lines.json']:
        yield HERE / script
    yield from sorted(HERE.glob('*.py'))
    for tall, short in [(True, True), (True, False), (False, False)]:
        name = stem(tall, short)
        code = version(tall, short)
        yield OUT / (name + '-剪辑.blend')
        yield OUT / 'clean' / (code + '.mp4')
        for lang in ['zh-Hans', 'en']:
            for suffix in ['vtt', 'srt']:
                yield OUT / 'captions' / f'{name}.{lang}.{suffix}'
        for key, a, b, _ in edit_list(short):
            if has_title(key, short):
                for f in range(a, b):
                    yield OUT / 'titles' / code / f'{f:04d}.png'
    for tall in (True, False):
        for scene in (*STAGES, 'rise') if tall else STAGES:
            yield OUT / 'scenes' / side(tall) / (scene + '.blend')
        for ext in ('png', 'blend'):
            yield OUT / 'art' / f'latte-{side(tall)}.{ext}'
    yield OUT / 'art/match.png'
    yield OUT / 'press/logo.png'
    for source in [
        'score',
        'foley',
        'mix',
        'music-bed',
        'effects',
        'short-mix',
        'short-music-bed',
        'short-effects',
    ]:
        yield OUT / 'sound' / (source + '.wav')
    yield OUT / 'ui/source.json'
    for state in ['query0', 'query1', 'query2', 'result', 'template', 'library', 'copied']:
        yield OUT / 'ui' / (state + '.png')
    for f in range(40):
        yield OUT / 'ui' / f'track{f}.png'


def pack(social_only):
    kind = '小红书发布包' if social_only else '制作工程'
    path = OUT / f'{NAME}-{kind}.zip'
    temp = path.with_suffix('.tmp')
    manifest = {}
    with ZipFile(temp, 'w', compression=ZIP_DEFLATED, compresslevel=3) as archive:
        for file in social() if social_only else project():
            item = file.name if social_only else file.relative_to(ROOT).as_posix()
            if file.resolve() != file or not file.is_file() or not file.stat().st_size or item in manifest:
                raise ValueError(item)
            with file.open('rb') as data:
                manifest[item] = hashlib.file_digest(data, 'sha256').hexdigest()
            archive.write(file, item)
        if not social_only:
            archive.writestr('SHA256SUMS', ''.join(f'{sha}  {file}\n' for file, sha in manifest.items()))
    with ZipFile(temp) as archive:
        for item, sha in manifest.items():
            with archive.open(item) as data:
                if hashlib.file_digest(data, 'sha256').hexdigest() != sha:
                    raise ValueError(item)
    temp.replace(path)
    print(path.name, len(manifest), 'source files', path.stat().st_size, 'bytes')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--social-only', action='store_true')
    args = p.parse_args()
    pack(True)
    if not args.social_only:
        pack(False)
