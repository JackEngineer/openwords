import math
from math import cos, pi, sin, tau

import bpy
from cut import FPS
from mathutils import Vector

scene = bpy.context.scene
D = bpy.data
ZERO = (0, 0, 0)
SIDE = (0, pi / 2, 0)
FRONT = (pi / 2, 0, 0)


def setup(width, samples, quality):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global scene
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    if any(code == 'METAL' for code, *_ in prefs.get_device_types(bpy.context)):
        prefs.compute_device_type = 'METAL'
        prefs.refresh_devices()
        for dev in prefs.devices:
            dev.use = dev.type == 'METAL'
        if any(dev.use for dev in prefs.devices):
            scene.cycles.device = 'GPU'
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width * 9 / 16)
    scene.render.fps = FPS
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.compression = 12
    scene.render.use_persistent_data = True
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5 if quality else 3
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.sample_clamp_indirect = 6
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.032 if quality else 0.06
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = D.worlds.new('Ambient')
    scene.world.use_nodes = True
    cam = D.cameras.new("Macro")
    cam.clip_start = 0.03
    cam.dof.use_dof = True
    cam.dof.aperture_blades = 8
    scene.camera = obj("Camera", cam, ZERO)
    cam.sensor_width = 36
    cam.sensor_fit = 'HORIZONTAL'


def obj(name, data, xyz, parent=None, rotation=ZERO):
    o = D.objects.new(name, data)
    scene.collection.objects.link(o)
    o.parent = parent
    o.location = xyz
    o.rotation_euler = rotation
    return o


def pivot(name, xyz=ZERO, parent=None, rotation=ZERO):
    return obj(name, None, xyz, parent, rotation)


def aim(o, target):
    delta = Vector(target) - o.location
    o.rotation_euler = delta.to_track_quat('-Z', 'Y').to_euler()
    return delta.length


def camera(xyz, look, lens, fstop=1.2, focus=None, roll=0):
    c = scene.camera
    c.location = xyz
    aim(c, look)
    c.rotation_euler.rotate_axis("Z", roll)
    c.data.lens = lens
    c.data.dof.aperture_fstop = fstop
    c.data.dof.focus_distance = (Vector(focus or look) - c.location).length


def rgb(hexcolor):
    def linear(v):
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return tuple(linear(int(hexcolor[i : i + 2], 16) / 255) for i in (0, 2, 4))


def ambient(color, power):
    env = scene.world.node_tree.nodes.get('Background')
    env.inputs[0].default_value = (*rgb(color), 1)
    env.inputs[1].default_value = power


def lamp(xyz, target, power, color, w, h=None, spread=160):
    d = D.lights.new("Softbox", "AREA")
    d.color = rgb(color)
    d.energy = power
    d.shape = 'RECTANGLE' if h else 'DISK'
    d.size = w
    if h:
        d.size_y = h
    d.spread = math.radians(spread)
    o = obj("Softbox", d, xyz)
    aim(o, target)
    return o


def material(name, color, rough=0.5, metal=0, coat=0, emission=0, grain=0):
    mat = D.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    inputs = nodes["Principled BSDF"].inputs
    base = (*rgb(color), 1)
    mat.diffuse_color = base
    inputs["Base Color"].default_value = base
    inputs["Roughness"].default_value = rough
    inputs["Metallic"].default_value = metal
    inputs["Coat Weight"].default_value = coat
    inputs["Coat Roughness"].default_value = 0.18
    if emission:
        inputs["Emission Color"].default_value = base
        inputs["Emission Strength"].default_value = emission
    if grain:
        tex = nodes.new("ShaderNodeTexNoise")
        tex.inputs["Scale"].default_value = 125
        tex.inputs["Detail"].default_value = 2.5
        coord = nodes.new('ShaderNodeTexCoord')
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.007
        links.new(coord.outputs['Object'], tex.inputs['Vector'])
        links.new(tex.outputs['Fac'], bump.inputs['Height'])
        links.new(bump.outputs[0], inputs['Normal'])
    return mat


def mesh(name, verts, faces, mat, xyz, parent, rot=ZERO, smooth=False):
    data = D.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.materials.append(mat)
    if smooth:
        data.polygons.foreach_set('use_smooth', [True] * len(faces))
    return obj(name, data, xyz, parent, rot)


def bevel(o, width, steps=5):
    if width:
        b = o.modifiers.new("Fillet", "BEVEL")
        b.width = width
        b.segments = steps
        b.harden_normals = True
        o.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return o


def block(xyz, size, mat, r=0, parent=None, rot=ZERO, steps=5):
    x, y, z = (e * 0.5 for e in size)
    verts = [(i * x, j * y, k * z) for k in (-1, 1) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return bevel(mesh(mat.name, verts, faces, mat, xyz, parent, rot), r, steps)


def cylinder(xyz, radius, length, mat, parent=None, rot=ZERO, r=0, n=64):
    pts = [
        (radius * cos(tau * i / n), radius * sin(tau * i / n), z)
        for z in (-length / 2, length / 2)
        for i in range(n)
    ]
    faces = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    faces.extend([tuple(reversed(range(n))), tuple(range(n, 2 * n))])
    o = mesh(mat.name, pts, faces, mat, xyz, parent, rot, True)
    o.data.polygons[-2].use_smooth = o.data.polygons[-1].use_smooth = False
    return bevel(o, r, 4)


def orb(xyz, dims, mat, parent=None, rot=ZERO, n=32):
    import bmesh

    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n // 2, radius=1)
    data = D.meshes.new(mat.name)
    bm.to_mesh(data)
    bm.free()
    data.polygons.foreach_set("use_smooth", [True] * len(data.polygons))
    data.materials.append(mat)
    o = obj(mat.name, data, xyz, parent, rot)
    o.scale = dims
    return o


def ring(xyz, radius, tube, mat, parent=None, rot=ZERO, n=64, sides=14):
    pts = []
    faces = []
    for i in range(n):
        a = tau * i / n
        for j in range(sides):
            b = tau * j / sides
            w = radius + tube * cos(b)
            pts.append((w * cos(a), w * sin(a), tube * sin(b)))
            q = (i + 1) % n
            k = (j + 1) % sides
            faces.append((i * sides + j, q * sides + j, q * sides + k, i * sides + k))
    return mesh(mat.name, pts, faces, mat, xyz, parent, rot, True)


def wire(pts, radius, mat, parent=None, cyclic=False):
    data = D.curves.new("Cable", "CURVE")
    data.dimensions = '3D'
    data.bevel_depth = radius
    data.bevel_resolution = 3
    s = data.splines.new('POLY')
    s.points.add(len(pts) - 1)
    for p, v in zip(s.points, pts):
        p.co = (*v, 1)
    s.use_cyclic_u = cyclic
    data.materials.append(mat)
    return obj(mat.name, data, ZERO, parent)


def label(text, xyz, size, mat, parent=None, rot=FRONT, space=1, font=None):
    data = D.curves.new(text, "FONT")
    data.body = text
    if font:
        data.font = font
    data.align_x = 'CENTER'
    data.align_y = 'CENTER'
    data.size = size
    data.space_character = space
    data.extrude = 0.0006
    data.materials.append(mat)
    return obj(text, data, xyz, parent, rot)


class Paint:
    def __init__(self):
        self.red = material('Poppy', 'e63a1a', 0.24, 0.14, 0.42, grain=0.039)
        self.darkred = material('Oxblood', '862513', 0.32, 0.24, 0.24)
        self.gold = material('Satin bronze', 'eab568', 0.255, 0.86, 0.14, grain=0.045)
        self.brass = material('Gold leaf', 'ffd480', 0.21, 0.76, 0.18, 0.045)
        self.rubber = material('Rubber', '192328', 0.39, 0.08, 0.13)
        self.coal = material('Black glass', '0a1018', 0.155, 0.08, 0.3)
        self.ink = material('Ink', '122832', 0.44, grain=0.16)
        self.ivory = material('Bakelite', 'ffedc2', 0.32, 0.12, 0.21)
        self.paper = material('Vellum', 'ffe9c4', 0.63, grain=0.28)
        self.spark = material('Glint', 'fff7df', 0.21, 0, 0.2, 0.7)
        self.light = material('Tungsten', 'ffbf69', 0.21, 0, 0.2, 4.5)
        self.green = material('Viridian', '226066', 0.46, grain=0.17)
        self.blue = material('Slate', '365463', 0.55, grain=0.22)
        self.coral = material('Cloth', 'ba402c', 0.62, grain=0.24)
        self.flour = material('Buckram', 'e7bf87', 0.58, grain=0.21)
        self.paper2 = material('Old edges', 'd0a370', 0.6, grain=0.26)
        self.edge = material('Foil', 'c69853', 0.36, 0.62, emission=0.055)
