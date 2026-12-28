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
        (0, '［咚］中杯来了。两球18元。\n现在想换吗？', '[Thud] Two scoops for ¥18.\nWould you switch?'),
    ],
    'twins': [
        (0, '两球和三球同价。\n第三球免费？', 'Two or three for ¥18.\nIs one scoop free?'),
    ],
    'pause': [
        (0, '小红举起勺子。\n“可我只想吃一球啊。”', '[Clink] “But I only want one!”'),
    ],
    'bill': [
        (0, '［收银机响］从一球改成三球，\n得多花9元。', '[Ding] Three cost ¥9 more than one.'),
    ],
    'search': [
        (0, '在 OpenWords 搜“性价比”。\n诱饵效应。', 'Look up 性价比 in OpenWords.\nDecoy effect.'),
        (50, '中杯一来，三球显得更值。', 'Now three scoops look like a deal.'),
    ],
    'compare': [
        (
            0,
            '［转台咔咔转动］三球一直是18元。\n变的是拿哪杯跟它比。',
            'Three still cost ¥18.\nOnly the comparison has changed.',
        ),
    ],
    'copy': [
        (0, '在实战提示词库里，选第5条。', 'Select prompt 05 and copy it.'),
        (48, '［咔嗒］复制这条提示词，\n查查定价有没有误导。', '[Click] Could your prices mislead?'),
    ],
    'hide': [
        (0, '拿掉中杯呢？', 'Take away the middle cup.'),
        (41, '再选一次，你点哪杯？', 'Which would you pick now?'),
    ],
    'treat': [
        (0, '“我就要一球。”', '“Just one scoop for me.”'),
        (
            45,
            '小红尝了一口，嘴边沾了点草莓。\nOpenWords，开源专业术语词典。',
            'A dab of strawberry.\nOpenWords, an open-source glossary.',
        ),
    ],
}

SHORT_CUES = {
    'search': [
        (
            0,
            'OpenWords 搜“性价比”。诱饵效应。\n中杯一来，三球显得更值。',
            'OpenWords · Decoy effect\nNow three look like a deal.',
        ),
    ],
    'hide': [(0, '中杯拿掉了。你点哪杯？', 'Two choices again. Which one now?')],
}
SCAN = (
    45,
    'OpenWords，开源专业术语词典。\n扫码看“诱饵效应”。',
    'OpenWords, an open-source glossary.\nScan for “decoy effect.”',
)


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
