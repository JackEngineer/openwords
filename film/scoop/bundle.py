import argparse
import hashlib
from zipfile import ZIP_DEFLATED, ZipFile

from board import ART, FULL, HERE, NAME, OUT, SHORT, STAGES, cover, stem, version

ROOT = HERE.parent.parent
COPY = HERE / '小红书文案.md'
NOTE = OUT / f'{NAME}-标题和正文.txt'
PIN = OUT / f'{NAME}-置顶评论.txt'


def plain_text():
    sections = {}
    for block in COPY.read_text(encoding='utf-8').split('\n## ')[1:]:
        heading, text = block.split('\n', 1)
        sections[heading] = text.strip()
    note = sections['标题'] + '\n\n' + sections['正文']
    pin = sections['可选置顶评论'].replace('```text\n', '').removesuffix('\n```')
    NOTE.write_text(note + '\n', encoding='utf-8')
    PIN.write_text(pin + '\n', encoding='utf-8')


def social():
    for short in [True, False]:
        yield OUT / (stem(True, short) + '.mp4')
    for code in ('duet', 'trio', 'tall'):
        yield cover(code)
    yield NOTE
    yield PIN
    yield COPY


def project():
    yield from social()
    yield cover('wide')
    yield OUT / (stem(False) + '.mp4')
    yield ROOT / 'LICENSE'
    yield ROOT / 'public/terms.json'
    yield ROOT / 'data/prompts/content-growth.json'
    yield ROOT / 'assets/logo.svg'
    for module in ['check', 'cut', 'mix', 'printshop', 'stage', 'titles', 'toy']:
        yield HERE.parent / (module + '.py')
    for script in ['README.md', 'capture.mjs', 'lines.json']:
        yield HERE / script
    for script in [
        'board',
        'bundle',
        'captions',
        'counter',
        'editor',
        'finish',
        'flavours',
        'lettering',
        'marks',
        'parlour',
        'press',
        'receipt',
        'sequence',
        'shoot',
        'soundtrack',
        'spoon',
        'till',
        'titlecards',
        'verify',
        'windows',
    ]:
        yield HERE / (script + '.py')
    for tall, short in [(True, True), (True, False), (False, False)]:
        name = stem(tall, short)
        code = version(tall, short)
        yield OUT / (name + '-剪辑.blend')
        yield OUT / 'clean' / (code + '.mp4')
        for lang in ['zh-Hans', 'en']:
            for suffix in ['vtt', 'srt']:
                yield OUT / 'captions' / f'{name}.{lang}.{suffix}'
        for n in range(SHORT if short else FULL):
            yield OUT / 'titles' / code / f'{n:04d}.png'
    for code in ('tall', 'wide'):
        for shot in STAGES:
            yield OUT / 'scenes' / code / (shot + '.blend')
        for ext in ('png', 'blend'):
            yield OUT / 'press' / f'printer-{code}.{ext}'
    for code in ART:
        for ext in ('png', 'blend'):
            yield OUT / 'art' / f'{code}.{ext}'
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
    for state in (
        'query0',
        'query1',
        'query2',
        'query3',
        'result',
        'record',
        'before',
        'bank',
        'choice',
        'panel',
        'button',
        'success',
        'copied',
    ):
        yield OUT / 'ui' / (state + '.png')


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
    plain_text()
    pack(True)
    if not args.social_only:
        pack(False)
