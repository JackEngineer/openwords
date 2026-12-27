from board import FPS, FULL, OUT, SHORT, stem

INTRO = [
    (0, '［轻快的拨弦，瓷杯轻响］\n盯住这个圆。', '[Pizzicato, then a clink]\nWatch the circle.'),
    (50, '月亮、咖啡、唱片。\n这两刀，怎么剪的？', 'Moon. Coffee. Vinyl.\nHow did that work?'),
    (
        100,
        '［键响］在 OpenWords 里搜“形状”。\n匹配剪辑。',
        '[Keys tap] Look up 形状 (shape).\nOpenWords · Match cut',
    ),
    (175, '先把月亮和杯口调成一样大。', 'Make the moon and the rim\nof the cup the same size.'),
    (250, '把两个圆的圆心对齐。', 'Line up their centers.'),
    (300, '［咔嚓］\n从月亮直接切到咖啡。', '[Snip]\nCut straight from moon to coffee.'),
    (350, '［鼠标轻响］\n复制匹配剪辑的提示词。', '[Click]\nCopy the match cut prompt.'),
    (400, '填入自己的两个镜头。', 'Put your own shots in the prompt.'),
    (443, '“从黑胶唱片切到摩天轮，\n两个圆都要顺时针转。”', '“Record to Ferris wheel.\nBoth clockwise.”'),
    (500, '［唱针落下］\n镜头升到黑胶唱片正上方。', '[Crackle] A record\nseen from above.'),
    (
        550,
        '［弦乐扬起］\n转动的黑胶变成灯火通明的摩天轮。',
        '[Strings swell]\nThe record becomes a Ferris wheel.',
    ),
    (613, '［瓷杯轻碰］\n小红在车厢里举杯。', '[A cup clinks]\nThe little wind-up toy raises a cup.'),
]
TALL = [
    (
        688,
        'OpenWords，开源专业术语词典。\n下一刀，你会接什么？',
        'OpenWords, an open-source glossary.\nWhat would you cut to next?',
    ),
    (755, '［铃声］小红又望向月亮。', '[Chime] Back to the moon.'),
]
WIDE = [
    (688, 'OpenWords，开源专业术语词典。', 'OpenWords, an open-source glossary.'),
    (744, '［铃声］扫码看“匹配剪辑”。', '[Chime] Scan for “Match cut.”'),
]
FAST = [
    (
        0,
        '［拨弦，瓷杯轻响］\n月亮怎么剪进咖啡？',
        '[Pizzicato, then a clink]\nHow do you cut from moon to coffee?',
    ),
    (75, '［键响］OpenWords 搜“形状”。\n匹配剪辑。', '[Keys tap] 形状 (shape)\nOpenWords · Match cut'),
    (137, '［咔哒］大小相同，圆心对齐。', '[Snap] Same size. Same center.'),
    (200, '［唱针落下］再试试同向旋转。', '[Needle crackles]\nNow match the spin.'),
    (250, '［弦乐扬起］唱片变成摩天轮。', '[Strings swell]\nVinyl becomes a Ferris wheel.'),
    (313, '［瓷杯轻碰］小红举杯。', '[Clink] A toast!'),
    (358, '［铃声］月亮从咖啡里升起。\nOpenWords', '[Chime] Moonrise.\nOpenWords'),
]


def timestamp(frame, separator):
    s, ms = divmod(frame * 1000 // FPS, 1000)
    return f'00:00:{s:02}{separator}{ms:03}'


def render(tall, short, lang, vtt):
    cues = FAST if short else INTRO + (TALL if tall else WIDE)
    ends = [c[0] for c in cues[1:]] + [SHORT if short else FULL]
    lines = ['WEBVTT', ''] if vtt else []
    sep = '.' if vtt else ','
    for i, (cue, b) in enumerate(zip(cues, ends, strict=True), 1):
        a, text = cue[0], cue[lang]
        if a >= b or len(text.splitlines()) > 2:
            raise ValueError(cue)
        if not vtt:
            lines.append(str(i))
        lines.extend([f'{timestamp(a, sep)} --> {timestamp(b, sep)}', text, ''])
    return '\n'.join(lines)


if __name__ == '__main__':
    folder = OUT / 'captions'
    folder.mkdir(exist_ok=True, parents=True)
    for tall, short in [(True, True), (True, False), (False, False)]:
        for i, language in enumerate(['zh-Hans', 'en'], 1):
            for ext in ('vtt', 'srt'):
                file = folder / f'{stem(tall, short)}.{language}.{ext}'
                file.write_text(render(tall, short, i, ext == 'vtt'), encoding='utf-8')
                print(file.name)
