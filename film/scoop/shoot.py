import argparse
import os
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from board import OUT, STAGES, TAKES, size, version
import stage


def build(key, args):
    w, h = size(args.portrait)
    stage.setup(w, args.samples, not args.proof)
    sc = stage.scene
    sc.name = key
    if args.cpu:
        sc.cycles.device = 'CPU'
    sc.render.resolution_y = h
    sc.render.resolution_percentage = args.percent
    sc.render.use_motion_blur = not args.proof
    sc.render.motion_blur_shutter = 0.298
    sc.render.image_settings.color_depth = '8' if args.proof else '16'
    sc.cycles.seed = 284
    sc.cycles.adaptive_threshold = 0.06 if args.proof else 0.021
    sc.cycles.sample_clamp_indirect = 4
    sc.frame_start = 0
    sc.frame_end = TAKES[key].frames - 1
    if key == 'bill':
        from till import Till

        return Till(args.portrait)
    if key in ('pause', 'treat'):
        from spoon import SundaeBar

        return SundaeBar(args.portrait, key)
    from counter import Counter

    return Counter(args.portrait, key)


def keyframes(actor, key):
    sc = stage.scene
    cam = sc.camera
    for f in range(sc.frame_start, sc.frame_end + 1):
        getattr(actor, key)(f)
        for obj in [cam, *actor.moving]:
            for field in ('location', 'rotation_euler', 'scale'):
                obj.keyframe_insert(data_path=field, frame=f)
        for field in ('lens', 'shift_x', 'shift_y'):
            cam.data.keyframe_insert(data_path=field, frame=f)
        for field in ('focus_distance', 'aperture_fstop'):
            cam.data.dof.keyframe_insert(data_path=field, frame=f)


def save_scene(file):
    sc = stage.scene
    sc.frame_set(sc.frame_start)
    sc.render.filepath = '//retake/'
    if paths := bpy.utils.blend_paths(absolute=False, packed=False):
        raise ValueError((file.name, '场景仍引用外部文件', paths))
    bpy.context.preferences.filepaths.save_version = 0
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            v = area.spaces.active
            v.region_3d.view_perspective = 'CAMERA'
            v.overlay.show_overlays = False
            v.shading.color_type = 'MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(file), compress=True)


def shoot(key, args):
    mode = 'scenes' if args.blend else 'proof' if args.proof or args.percent != 100 else 'frames'
    dest = (args.out or OUT / mode) / version(args.portrait)
    folder = dest / key
    queue = [f for f in range(TAKES[key].frames) if not args.frames or f in args.frames]
    if not args.force:
        queue = [f for f in queue if not (folder / f'{f:04d}.png').is_file()]
    if not queue and not args.blend:
        return
    actor = build(key, args)
    sc = stage.scene
    print(key, sc.cycles.device, len(sc.objects), 'objects', len(queue), 'frames', flush=True)
    if args.blend or not args.proof:
        keyframes(actor, key)
    if args.blend:
        dest.mkdir(exist_ok=True, parents=True)
        save_scene(dest / (key + '.blend'))
        return
    folder.mkdir(exist_ok=True, parents=True)
    for f in queue:
        if args.proof:
            getattr(actor, key)(f)
        else:
            sc.frame_set(f)
        tmp = folder / f'.{f:04d}.png'
        sc.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, folder / f'{f:04d}.png')
        print('frame', key, f, flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('shots', nargs='+', choices=(*STAGES, 'all'))
    parser.add_argument('--portrait', action='store_true')
    parser.add_argument('--cpu', action='store_true')
    parser.add_argument('--proof', action='store_true')
    parser.add_argument('--blend', action='store_true')
    parser.add_argument('--force', action='store_true')
    parser.add_argument('--out', type=Path)
    parser.add_argument('--frames', nargs='+', type=int)
    parser.add_argument('--percent', default=100, type=int)
    parser.add_argument('--samples', default=24, type=int)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    for shot in STAGES if 'all' in args.shots else args.shots:
        shoot(shot, args)
