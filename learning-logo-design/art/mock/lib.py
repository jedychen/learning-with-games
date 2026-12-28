# Shared parts for the mockup renders. Orthographic camera: every flat face maps onto the picture by an exact affine transform, so the game can lay any artwork on it.
import bpy, math, json, os, sys
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
# reset() puts Blender back to its factory state, and Blender then clears the unpacked packages of the add-ons in its user folder. So a render needs a folder of its own.
if not os.environ.get('BLENDER_USER_RESOURCES'): sys.exit('Set BLENDER_USER_RESOURCES to an empty folder first, so that your own Blender add-ons are left alone.')
OUT = os.environ.get('MOCK_OUT', '/tmp/mock'); os.makedirs(OUT, exist_ok=True)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    sc.cycles.device = 'GPU'; sc.cycles.samples = int(os.environ.get('SAMPLES', 96)); sc.cycles.use_denoising = True
    try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    sc.cycles.max_bounces = 8; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.93, .95, 1, 1); bg.inputs[1].default_value = .55
    return sc
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
def mat(name, color='#FFFFFF', rough=.6, metal=0, spec=.5, bump=None, coat=0, trans=0, ior=1.45, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for k, v in (('Specular IOR Level', spec), ('Coat Weight', coat), ('Transmission Weight', trans), ('IOR', ior), ('Sheen Weight', sheen)):
        if k in b.inputs: b.inputs[k].default_value = v
    if bump:   # (scale, strength, kind)
        tc = nt.nodes.new('ShaderNodeTexCoord'); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump[1]; bp.inputs['Distance'].default_value = bump[3] if len(bump) > 3 else .002
        if bump[2] == 'weave':
            w1 = nt.nodes.new('ShaderNodeTexWave'); w2 = nt.nodes.new('ShaderNodeTexWave'); w1.bands_direction = 'X'; w2.bands_direction = 'Z'
            for w in (w1, w2): w.inputs['Scale'].default_value = bump[0]; w.inputs['Distortion'].default_value = .6; w.inputs['Detail Scale'].default_value = 3; nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
            mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; nt.links.new(w1.outputs['Fac'], mx.inputs[0]); nt.links.new(w2.outputs['Fac'], mx.inputs[1]); nt.links.new(mx.outputs[0], bp.inputs['Height'])
        else:
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump[0]; n.inputs['Detail'].default_value = 6; nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m
def area(loc, target, size, power, color=(1, 1, 1), size_y=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = color; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); return o
def camera(target, az, el, width, res, dist=30):
    a, e = math.radians(az), math.radians(el); t = Vector(target)
    loc = t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = width if res[0] >= res[1] else width * res[1] / res[0]; c.clip_end = 200; c.clip_start = .01
    o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (t - loc).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    sc = bpy.context.scene; sc.camera = o; sc.render.resolution_x, sc.render.resolution_y = res; return o
def link(me, name='o', m=None):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def mesh(verts, faces, name='m', m=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return link(me, name, m)
def box(cx, cy, cz, sx, sy, sz, m, bevel=.01, seg=3):
    x, y, z = sx / 2, sy / 2, sz / 2; v = [(cx + a * x, cy + b * y, cz + c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    o = mesh(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], 'box', m)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; w = o.modifiers.new('w', 'WEIGHTED_NORMAL')
    for p in o.data.polygons: p.use_smooth = True
    return o
def lathe(profile, m, seg=160, name='l', cap=False):   # profile [(r, z)] from bottom to top
    v, f = [], []
    for r, z in profile:
        for i in range(seg): a = 2 * math.pi * i / seg; v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(profile) - 1):
        for i in range(seg): k = (i + 1) % seg; f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    o = mesh(v, f, name, m, True); return o
def catcher(z=0, size=60):
    o = mesh([(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [(0, 1, 2, 3)], 'catch', mat('catch', '#FFFFFF', .9)); o.is_shadow_catcher = True; return o
def ground(color, z=0, size=60, rough=.7, bump=None): return mesh([(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [(0, 1, 2, 3)], 'ground', mat('ground', color, rough, bump=bump))
def px(p):
    sc = bpy.context.scene; bpy.context.view_layer.update(); v = world_to_camera_view(sc, sc.camera, Vector(p)); return [round(v.x * sc.render.resolution_x, 2), round((1 - v.y) * sc.render.resolution_y, 2)]
def face(o, u, v):   # the affine map of a flat face: o its top left corner, u its top right corner, v its bottom left corner
    a, b, c = px(o), px(u), px(v); return {'k': 'flat', 'q': round((Vector(v) - Vector(o)).length / (Vector(u) - Vector(o)).length, 4), 'o': a, 'u': [round(b[0] - a[0], 2), round(b[1] - a[1], 2)], 'v': [round(c[0] - a[0], 2), round(c[1] - a[1], 2)]}
def round_face(r0, z0, r1, z1, a0, a1, n=24, cx=0, cy=0):   # a band round a cone, from angle a0 to a1 (degrees, 0 = towards -Y, positive to the right); r1, z1 = top; r0, z0 = bottom
    P = lambda r, z, a: px((cx + r * math.sin(math.radians(a)), cy - r * math.cos(math.radians(a)), z)); s = []
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; s.append(P(r1, z1, a) + P(r0, z0, a))
    return {'k': 'round', 's': s, 'ratio': round((math.radians(a1 - a0) * (r0 + r1) / 2) / math.hypot(z1 - z0, r1 - r0), 4)}
def render(name, faces, extra=None):
    sc = bpy.context.scene; sc.render.filepath = os.path.join(OUT, name + '.png'); (None if os.environ.get('NORENDER') else bpy.ops.render.render(write_still=True))
    faces = {k: (v() if callable(v) else v) for k, v in faces.items()}; json.dump({'w': sc.render.resolution_x, 'h': sc.render.resolution_y, 'faces': faces, **(extra or {})}, open(os.path.join(OUT, name + '.json'), 'w')); print('DONE', name)
def curve(pts, r, m, cyc=False, res=12):
    c = bpy.data.curves.new('cu', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_endpoint_u = not cyc; s.use_cyclic_u = cyc; s.order_u = 4; s.resolution_u = res; return link(c, 'cu', m)
def studio(key=900, fill=260, rim=300, az=-50):
    a = math.radians(az); area((9 * math.sin(a), -9 * math.cos(a), 11), (0, 0, 1), 7, key, (1, .98, .95)); area((9, -8, 5), (0, 0, 1), 8, fill, (.93, .96, 1)); area((2, 9, 9), (0, 0, 1), 5, rim)
