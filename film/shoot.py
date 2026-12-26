import argparse
from pathlib import Path
import sys
import os

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy
import stage
from cut import SHOTS, SCENES, between
from shots import Crossing


def create(shot, args):
    width = args.width or (1080 if args.portrait else 1920)
    stage.setup(width, args.samples, not args.proof)
    if args.portrait:
        stage.scene.render.resolution_y = round(width * 16 / 9)
    m = stage.Paint()
    if shot in ('press', 'dial', 'repeat'):
        from controls import Console

        return Console(m, shot)
    if shot == 'brand':
        from signature import Signature

        return Signature(m)
    if shot == 'atlas':
        from atlas import Atlas

        return Atlas(m, args.portrait)
    return Crossing(m, shot, args.portrait)


def portrait(shot, f, u):
    push = between(58, 67, f)
    pull = between(3, 51, f)
    center_x, center_y, k = {
        'wind': (0.5, 0.52, 1.73 - 0.119 * u),
        'step': (0.5, 0.5, 1.59),
        'track': (0.426, 0.5, 2.01),
        'edge': (0.5, 0.48, 1.29 + 0.146 * u),
        'press': (0.5, 0.5, 1.7),
        'repeat': (0.5, 0.5, 1.7),
        'rewind': (0.453, 0.43, 1.68 - 0.26 * u),
        'fall': (0.453, 0.43, 1.42 + 0.26 * u),
        'lost': (0.754 + 0.047 * between(23, 55, f) - 0.431 * push, 0.314 + 0.241 * push, 1.83 - 0.32 * push),
        'dial': (0.511, 0.5, 1.31 + 0.51 * u),
        'save': (0.405 + 0.045 * u, 0.49, 1.55 + 0.45 * u),
        'leap': (0.419, 0.47, 1.886),
        'home': (0.593 - 0.06 * u, 0.518, 1.578 + 0.483 * u),
        'again': (0.482, 0.518, 1.966),
        'atlas': (0.644 - 0.144 * pull, 0.49, 1.57 - 0.55 * pull + 0.243 * between(59, 91, f)),
        'brand': (0.76, 0.48, 1.84),
    }[shot]
    cam = stage.scene.camera.data
    cam.lens *= k
    cam.shift_x = (center_x - 0.5) * k
    cam.shift_y = (0.5 - center_y) * k * 9 / 16


def key(actor, frame):
    cam = stage.scene.camera
    for obj in (*actor.moving, cam):
        for attr in ('location', 'rotation_euler', 'scale'):
            obj.keyframe_insert(data_path=attr, frame=frame)
    cam.data.keyframe_insert(data_path='lens', frame=frame)
    cam.data.keyframe_insert(data_path='shift_x', frame=frame)
    cam.data.keyframe_insert(data_path='shift_y', frame=frame)
    cam.data.dof.keyframe_insert(data_path='focus_distance', frame=frame)
    cam.data.dof.keyframe_insert(data_path='aperture_fstop', frame=frame)
    for o in actor.lights:
        o.keyframe_insert(data_path='location', frame=frame)
        o.keyframe_insert(data_path='rotation_euler', frame=frame)
        o.data.keyframe_insert(data_path='energy', frame=frame)


def save_camera_view(scene, shot, folder):
    scene.name = shot
    scene.render.filepath = "//retakes/"
    for img in bpy.data.images:
        if img.packed_file:
            img.filepath_raw = "//../press/" + img.name
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active
            view.region_3d.view_perspective = 'CAMERA'
            view.overlay.show_overlays = False
            view.shading.color_type = 'MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / f'{shot}.blend'), compress=True, relative_remap=False)


def shoot(shot, args, folder):
    start, end = SHOTS[shot]
    count = end - start
    frames = [
        f
        for f in range(start, end)
        if (not args.frames or f in args.frames)
        and (not args.stride or f == end - 1 or (f - start) % args.stride == 0)
    ]
    frames = [f for f in frames if args.force or not (folder / f'{f:04d}.png').is_file()]
    if not frames and not args.blend:
        return
    actor = create(shot, args)
    scene = stage.scene
    scene.render.use_motion_blur = not args.proof
    scene.render.motion_blur_shutter = 0.34
    scene.frame_start, scene.frame_end = start, end - 1
    action = getattr(actor, shot)

    def compose(f):
        u = (f - start) / (count - 1)
        action(f - start, u)
        if args.portrait:
            portrait(shot, f - start, u)

    animated = args.blend or not args.proof
    if animated:
        for f in range(start, end):
            compose(f)
            key(actor, f)
        scene.frame_set(start)
        if args.blend:
            save_camera_view(scene, shot, folder)
            return
    print(shot, 'frames', len(frames), 'device', scene.cycles.device, flush=True)
    for f in frames:
        if animated:
            scene.frame_set(f)
        else:
            compose(f)
        tmp = folder / f'.{f:04d}.png'
        scene.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, folder / f'{f:04d}.png')
        print('frame', f, flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('shots', nargs='+', choices=(*SCENES, 'all'))
    parser.add_argument('--out', type=Path)
    parser.add_argument('--width', type=int)
    parser.add_argument('--portrait', action='store_true')
    parser.add_argument('--samples', type=int, default=14)
    parser.add_argument('--frames', type=int, nargs='*')
    parser.add_argument('--stride', type=int)
    parser.add_argument('--proof', action='store_true')
    parser.add_argument('--force', action='store_true')
    parser.add_argument('--blend', action='store_true')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1 :])
    output = 'portrait' if args.portrait else 'frames'
    if args.blend:
        output = 'blend-tall' if args.portrait else 'blend'
    elif args.proof or args.width:
        output = 'proof-' + output
    folder = (args.out or HERE / 'dist' / output).resolve()
    folder.mkdir(exist_ok=True, parents=True)
    for shot in SCENES if 'all' in args.shots else args.shots:
        shoot(shot, args, folder)


if __name__ == '__main__':
    main()
