from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from cut import NAME, PLATES, SCENES, stem

HERE = Path(__file__).resolve().parent
DIST = HERE / 'dist'
ROOT = HERE.parent
ARCHIVE = DIST / (NAME + '-制作工程.zip')


def sources():
    yield ROOT / 'LICENSE'
    yield ROOT / 'public/terms.json'
    yield ROOT / 'assets/logo.svg'
    yield HERE / 'README.md'
    yield HERE / 'capture.mjs'
    yield HERE / 'captions/zh-Hans.vtt'
    yield HERE / 'captions/en.vtt'
    yield from sorted(HERE.glob('*.py'))
    for tall in (False, True):
        yield DIST / (stem(tall) + '.mp4')
        yield DIST / (stem(tall) + '-剪辑.blend')
        yield DIST / 'covers' / (NAME + ('-竖版封面.png' if tall else '-封面.png'))
        style = 'tall' if tall else 'wide'
        for ext in ('png', 'blend'):
            yield DIST / 'covers' / (style + '.' + ext)
        for scene in SCENES:
            yield DIST / ('blend-tall' if tall else 'blend') / (scene + '.blend')
        for name in PLATES:
            yield DIST / ('plates-tall' if tall else 'plates') / (name + '.mp4')
    for name in ['score', 'foley', 'mix', 'music-bed', 'effects']:
        yield DIST / 'sound' / (name + '.wav')
    for name in ['left', 'right', 'logo', 'visit', 'still298', 'still144', 'still33']:
        yield DIST / 'press' / (name + '.png')
    yield DIST / 'ui/boxes.json'
    for name in ['home', 'search1', 'search2', 'search3', 'search4', 'on', 'off', 'copied', 'term']:
        yield DIST / 'ui' / (name + '.png')
    for mode in ['off', 'on']:
        for i in range(51):
            yield DIST / 'ui' / f'{mode}{i}.png'


if __name__ == '__main__':
    tmp = ARCHIVE.with_suffix('.tmp')
    with ZipFile(tmp, 'w', compression=ZIP_DEFLATED, compresslevel=3) as archive:
        for file in sources():
            if file.is_symlink() or not file.is_file():
                raise ValueError(file)
            archive.write(file, file.relative_to(ROOT))
    with ZipFile(tmp) as archive:
        assert archive.testzip() is None
        print(len(archive.namelist()), 'files')
    tmp.replace(ARCHIVE)
    print(ARCHIVE)
