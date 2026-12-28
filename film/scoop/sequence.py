from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from board import FPS, FULL, OUT, SHORT, TITLE, edit_list, size, stem, version


def build(tall, short):
    bpy.ops.wm.read_factory_settings(app_template='Video_Editing')
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.name = TITLE + (' · 短剪' if short else '')
    scene.render.fps, scene.render.fps_base = FPS, 1
    length = SHORT if short else FULL
    scene.frame_start, scene.frame_end = 0, length - 1
    scene.render.resolution_x, scene.render.resolution_y = size(tall)
    scene.render.resolution_percentage = 100
    scene.render.filepath = '//exports/' + stem(tall, short) + '-'
    scene.render.ffmpeg.audio_codec = 'AAC'
    scene.render.ffmpeg.audio_bitrate = 256
    scene.render.ffmpeg.constant_rate_factor = 'HIGH'
    scene.render.ffmpeg.audio_mixrate = 48000
    scene.view_settings.view_transform = 'Standard'
    se = scene.sequence_editor_create()
    code = version(tall, short)
    bg = f'clean/{code}.mp4'
    folder = f'titles/{code}/'
    for i, (key, a, b, _, label) in enumerate(edit_list(short), 1):
        title = f'{i:02}  {label}'
        scene.timeline_markers.new(label, frame=a)
        clip = se.strips.new_movie(title, str(OUT / bg), 1, 0)
        if clip.content_duration != length:
            raise ValueError((bg, length, clip.content_duration))
        clip.left_handle, clip.right_handle = a, b
        clip.blend_type = 'REPLACE'
        clip.filepath = '//' + bg
        clip.color_tag = 'COLOR_03' if key in ('search', 'copy') else 'COLOR_04'
        clip.select = False
        if (clip.channel, clip.left_handle, clip.right_handle) != (1, a, b):
            raise ValueError(label)
        names = [f'{n:04d}.png' for n in range(a, b)]
        for name in names:
            if not (OUT / folder / name).is_file():
                raise FileNotFoundError(folder + name)
        strip = se.strips.new_image(title + ' · 字幕', str(OUT / folder / names[0]), 2, a)
        for name in names[1:]:
            strip.elements.append(name)
        strip.directory = '//' + folder
        strip.blend_type = 'ALPHA_OVER'
        strip.alpha_mode = 'STRAIGHT'
        strip.color_tag = 'COLOR_05'
        strip.select = False
        if (strip.channel, strip.left_handle, strip.right_handle) != (2, a, b):
            raise ValueError((label, strip.channel, strip.left_handle, strip.right_handle, a, b))
    finished = stem(tall, short) + '.mp4'
    ref = se.strips.new_movie('成片对照 · 打开后盖住画面和字幕', str(OUT / finished), 3, 0)
    ref.filepath = '//' + finished
    ref.blend_type = 'REPLACE'
    ref.color_tag = 'COLOR_06'
    ref.select = False
    if ref.content_duration != length:
        raise ValueError(finished)
    for i, (name, title) in enumerate([('mix', '终混'), ('music-bed', '配乐'), ('effects', '动作声')], 4):
        file = 'sound/' + ('short-' if short else '') + name + '.wav'
        strip = se.strips.new_sound(title, str(OUT / file), i, 0)
        strip.sound.filepath = '//' + file
        strip.show_waveform = True
        strip.select = False
        strip.color_tag = 'COLOR_02' if i == 4 else 'COLOR_07'
        if strip.duration != length:
            raise ValueError((file, strip.duration))
    for i, title in enumerate(['底片与实录', '透明字幕', '成片对照', '终混', '配乐', '动作声'], 1):
        se.channels[i].name = title
        se.channels[i].mute = i in (3, 5, 6)
    scene.frame_set(0)
    file = str(OUT / (stem(tall, short) + '-剪辑.blend'))
    bpy.ops.wm.save_as_mainfile(filepath=file, compress=True, relative_remap=False)
    bpy.ops.file.make_paths_relative()
    if any(p and not p.startswith('//') for p in bpy.utils.blend_paths(absolute=False, packed=False)):
        raise ValueError('时间线含有绝对路径')
    bpy.ops.wm.save_as_mainfile(filepath=file, compress=True, relative_remap=False)


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1 :]
    if '--all' in argv:
        for portrait, short in ((True, True), (True, False), (False, False)):
            build(portrait, short)
    else:
        short = '--short' in argv
        build(short or '--portrait' in argv, short)
