import argparse
import os
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from board import OUT, STAGES, TAKES, crop, side
import stage


def build(shot, args):
    w, h = crop(args.portrait)
    stage.setup(w, args.samples, not args.proof)
    scene = stage.scene
    scene.render.resolution_y = h
    scene.render.resolution_percentage = args.percent
    scene.render.use_motion_blur = not args.proof
    scene.render.motion_blur_shutter = 0.32
    scene.render.image_settings.color_depth = '16' if not args.proof else '8'
    scene.cycles.adaptive_threshold = 0.022 if not args.proof else 0.06
    scene.cycles.sample_clamp_indirect = 4
    scene.cycles.seed = 151
    scene.name = shot
    m = stage.Paint()
    if shot == 'rise':
        from cupshot import Rise

        return Rise(m)
    if shot in ('moon', 'night'):
        from observatory import Observatory

        return Observatory(m, args.portrait)
    if shot == 'cup':
        from coffee import Counter

        return Counter(m, args.portrait)
    if shot in ('disc', 'needle'):
        from record import Player

        return Player(m, args.portrait)
    from fair import Ferris

    return Ferris(m, args.portrait, shot == 'ride')


def animate(actor, shot, start, end):
    cam = stage.scene.camera
    for f in range(start, end):
        getattr(actor, shot)(f - start, (f - start) / (end - start - 1))
        for obj in (*actor.moving, cam):
            for field in ('location', 'rotation_euler', 'scale'):
                obj.keyframe_insert(data_path=field, frame=f)
        for prop in ('lens', 'shift_x', 'shift_y'):
            cam.data.keyframe_insert(data_path=prop, frame=f)
        for prop in ('focus_distance', 'aperture_fstop'):
            cam.data.dof.keyframe_insert(data_path=prop, frame=f)


def shoot(shot, args, folder):
    start, end, title = TAKES[shot]
    queue = [f for f in range(start, end) if not args.frames or f in args.frames]
    if not args.force:
        queue = [f for f in queue if not (folder / f'{f:04d}.png').is_file()]
    if not queue and not args.blend:
        return
    actor = build(shot, args)
    scene = stage.scene
    scene.frame_start, scene.frame_end = start, end - 1
    render_keys = args.blend or not args.proof
    if render_keys:
        animate(actor, shot, start, end)
    print(title, scene.cycles.device, len(scene.objects), 'objects', len(queue), 'frames', flush=True)
    if args.blend:
        scene.frame_set(start)
        scene.render.filepath = '//retake/'
        for screen in bpy.context.screen.areas:
            if screen.type == 'VIEW_3D':
                view = screen.spaces.active
                view.region_3d.view_perspective = 'CAMERA'
                view.overlay.show_overlays = False
                view.shading.color_type = 'MATERIAL'
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(folder / (shot + '.blend')), compress=True)
        return
    for f in queue:
        if render_keys:
            scene.frame_set(f)
        else:
            getattr(actor, shot)(f - start, (f - start) / (end - start - 1))
        tmp = folder / f'.{f:04d}.png'
        scene.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, folder / f'{f:04d}.png')
        print('frame', f, flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('shots', nargs='+', choices=(*STAGES, 'rise', 'all'))
    p.add_argument('--frames', nargs='+', type=int)
    p.add_argument('--portrait', action='store_true')
    p.add_argument('--proof', action='store_true')
    p.add_argument('--blend', action='store_true')
    p.add_argument('--force', action='store_true')
    p.add_argument('--out', type=Path)
    p.add_argument('--percent', type=int, default=100)
    p.add_argument('--samples', type=int, default=24)
    args = p.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    mode = 'scenes' if args.blend else 'proof' if args.proof or args.percent != 100 else 'frames'
    folder = (args.out or OUT / mode / side(args.portrait)).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    if 'rise' in args.shots and not args.portrait:
        p.error('杯中月片尾只用于竖屏短剪，请加 --portrait。')
    stages = (*STAGES, 'rise') if args.portrait else STAGES
    for shot in stages if 'all' in args.shots else args.shots:
        shoot(shot, args, folder)
