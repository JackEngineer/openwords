from pathlib import Path
import sys
import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from cut import FPS, END, SHOTS, PLATES, stem

OUT = HERE / 'dist'
BEATS = (
    '上弦',
    '脚步',
    '奔跑',
    '断崖',
    '按键',
    '失足',
    '我明明按了跳',
    '搜索',
    '互动实验室',
    '复制提示词',
    '宽限窗口',
    '仪表',
    '倒带',
    '同一次按键',
    '踩住时间',
    '飞跃',
    '落地',
    '跳出游戏',
    '词典与照片',
    '谢幕',
)


def video(se, file, label, channel, start, end, origin=0):
    strip = se.strips.new_movie(label, str(file), channel, origin)
    assert strip.content_duration == (END if channel == 2 else end - start)
    strip.left_handle = start
    strip.right_handle = end
    strip.blend_type = 'REPLACE'
    strip.color_tag = 'COLOR_04' if channel == 1 else 'COLOR_05'
    if start >= 250 and start < 615:
        strip.color_tag = 'COLOR_03'
    strip.select = False
    assert (strip.channel, strip.left_handle, strip.right_handle) == (channel, start, end)
    strip.filepath = '//' + str(file.relative_to(OUT))
    return strip


def build(tall):
    bpy.ops.wm.read_factory_settings(app_template='Video_Editing')
    scene = bpy.context.scene
    scene.name = '等你 120 毫秒'
    scene.render.fps = FPS
    scene.render.fps_base = 1
    scene.frame_start, scene.frame_end = 0, END - 1
    scene.render.resolution_x, scene.render.resolution_y = (1080, 1920) if tall else (1920, 1080)
    scene.render.resolution_percentage = 100
    scene.render.filepath = '//exports/' + stem(tall) + '-'
    scene.render.ffmpeg.audio_bitrate = 256
    scene.render.ffmpeg.constant_rate_factor = 'HIGH'
    scene.render.ffmpeg.audio_mixrate = 48000
    se = scene.sequence_editor_create()
    plates = OUT / ('plates-tall' if tall else 'plates')
    for i, ((key, (a, b)), label) in enumerate(zip(SHOTS.items(), BEATS, strict=True), 1):
        video(se, OUT / (stem(tall) + '.mp4'), f'{i:02}  {label}', 2, a, b)
        scene.timeline_markers.new(label, frame=a)
        if key in PLATES:
            video(se, plates / (key + '.mp4'), label + ' · 无字', 1, a, b, a)
    for track, name, title in [(3, 'mix', '终混'), (4, 'music-bed', '配乐'), (5, 'effects', '拟音与音效')]:
        source = 'sound/' + name + '.wav'
        strip = se.strips.new_sound(title, str(OUT / source), track, 0)
        strip.sound.filepath = '//' + source
        strip.show_waveform = True
        strip.color_tag = 'COLOR_02' if track == 3 else 'COLOR_07'
        strip.select = False
        assert strip.duration == END
    for channel, name in enumerate(['无字备选', '正片', '终混', '配乐', '拟音与音效'], 1):
        se.channels[channel].name = name
        se.channels[channel].mute = channel > 3
    scene.frame_set(34)
    path = OUT / (stem(tall) + '-剪辑.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True, relative_remap=False)


if __name__ == '__main__':
    build('--portrait' in sys.argv)
