from board import FPS, FULL, OUT, SHORT, edit_list, stem

SHOT_CUES = {
    'order': [
        (
            0,
            '［拨弦，杯子轻响］一球9元，三球18元。\n你点哪杯？',
            '[Pop] One scoop for ¥9\nor three for ¥18?',
        ),
    ],
    'offer': [
        (17, '［咚］两球18元。\n现在想换吗？', '[Thud] Two scoops for ¥18.\nSwitch?'),
    ],
    'twins': [
        (0, '两球和三球同价。\n第三球免费？', 'Two or three for ¥18.\nIs one scoop free?'),
    ],
    'pause': [
        (16, '［勺子轻响］“可我只想吃一球啊。”', '[Clink] “I only want one!”'),
    ],
    'bill': [
        (0, '改点三球呢？', 'What about three?'),
        (25, '［叮］得多花9元。', '[Ding] ¥9 more.'),
    ],
    'search': [
        (0, '在 OpenWords 搜“性价比”。', 'Search OpenWords for 性价比.'),
        (35, '诱饵效应。\n中杯让三球显得更值。', 'Decoy effect.\nThree scoops look like a deal.'),
    ],
    'compare': [
        (0, '三球一直是18元。', 'Three still cost ¥18.'),
        (36, '［咔咔］现在拿三球跟两球比。', '[Click] Compare two with three.'),
    ],
    'copy': [
        (0, '在实战提示词库里，选第5条。', 'Select pricing prompt 05.'),
        (56, '［咔嗒］复制提示词，\n查查定价有没有误导。', '[Click] Is the price misleading?'),
    ],
    'hide': [
        (0, '拿掉中杯呢？', 'Remove the middle cup?'),
        (41, '再选一次，你点哪杯？', 'Which would you pick now?'),
    ],
    'treat': [
        (0, '“我就要一球。”', '“Just one scoop for me.”'),
        (
            51,
            '小红尝了一口，嘴边沾了点草莓。\nOpenWords，开源专业术语词典。',
            'A dab of strawberry.\nOpenWords, an open-source glossary.',
        ),
    ],
}

SHORT_CUES = {
    'search': [
        (0, 'OpenWords 搜“性价比”', 'OpenWords · Search 性价比'),
        (29, '诱饵效应。\n中杯让三球显得更值。', 'Decoy effect.\nThree seem worth it.'),
    ],
    'hide': [(0, '如果拿掉中杯，你点哪杯？', 'Without the middle cup,\nwhich would you pick?')],
}
SCAN = (33, 'OpenWords · 扫码看“诱饵效应”', 'OpenWords · Scan for “decoy effect.”')


def cues(tall, short):
    for shot, start, end, _, _ in edit_list(short):
        items = SHORT_CUES.get(shot, SHOT_CUES[shot]) if short else SHOT_CUES[shot]
        if shot == 'treat' and not tall:
            items = [items[0], SCAN]
        for f, zh, en in items:
            if start + f >= end:
                raise ValueError(shot)
            yield start + f, zh, en


def timestamp(frame, sep):
    seconds, ms = divmod(frame * 1000 // FPS, 1000)
    return f'00:00:{seconds:02}{sep}{ms:03}'


def render(tall, short, lang, vtt):
    items = list(cues(tall, short))
    ends = [c[0] for c in items[1:]] + [SHORT if short else FULL]
    lines = ['WEBVTT', ''] if vtt else []
    sep = '.' if vtt else ','
    for i, (cue, b) in enumerate(zip(items, ends, strict=True), 1):
        a, text = cue[0], cue[lang]
        if a >= b or len(text.splitlines()) > 2 or any(len(s) > 42 for s in text.splitlines()):
            raise ValueError(cue)
        if len(text) * FPS > (b - a) * (14 if lang == 1 else 20):
            raise ValueError(('字幕过密', a, text))
        if not vtt:
            lines.append(str(i))
        lines.extend([f'{timestamp(a,sep)} --> {timestamp(b,sep)}', text, ''])
    return '\n'.join(lines)


if __name__ == '__main__':
    folder = OUT / 'captions'
    folder.mkdir(exist_ok=True, parents=True)
    for tall, short in [(True, True), (True, False), (False, False)]:
        for i, language in enumerate(['zh-Hans', 'en'], 1):
            for ext in ('vtt', 'srt'):
                file = folder / f'{stem(tall,short)}.{language}.{ext}'
                file.write_text(render(tall, short, i, ext == 'vtt'), encoding='utf-8')
                print(file.name)
