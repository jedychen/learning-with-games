import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lib import *
import random
SC = {}
def scene(f): SC[f.__name__] = f; return f
def soft(k=1, az=-48, world=.36, sun=2.2, el=44, ang=7):
    for n in bpy.context.scene.world.node_tree.nodes:
        if n.type == 'BACKGROUND': n.inputs[1].default_value = world
    studio(130 * k, 30 * k, 110 * k, az); l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun * k; l.angle = math.radians(ang); l.color = (1, .975, .94); o = bpy.data.objects.new('sun', l); bpy.context.collection.objects.link(o)
    a, e = math.radians(az), math.radians(el); d = Vector((-math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), -math.sin(e))); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
PAPER = lambda: mat('paper', '#F4F3F0', .62, bump=(140, .05, 'noise', .006))
def quad(a, b, c, d, m, th=.012):   # a sheet of paper with thickness, corners in order
    o = mesh([a, b, c, d], [(0, 1, 2, 3)], 'quad', m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; s.offset = 0; return o
@scene
def cup():
    catcher(); soft(); paper = PAPER(); lid = mat('lid', '#F2F1EE', .34)
    r0, r1, h, n = .60, .90, 2.2, 24; lathe([(0, .06), (r0 - .05, .06), (r0 - .04, 0), (r0, 0), (r0 + .005, .03)] + [(r0 + (r1 - r0) * i / n, .03 + (h - .03) * i / n) for i in range(1, n + 1)], paper)
    lathe([(r1 + .005, h - .1), (r1 + .05, h - .1), (r1 + .055, h - .06), (r1 + .045, h - .02), (r1 + .04, h + .02), (r1 + .01, h + .05), (r1 - .05, h + .10), (r1 - .09, h + .22), (r1 - .11, h + .27), (r1 - .14, h + .285), (r1 - .18, h + .27), (r1 - .21, h + .2), (0, h + .2)], lid)
    camera((0, 0, 1.26), 0, 14, 3.5, (840, 900)); q = round_face(r0 + .004, .035, r1 + .004, h - .1, -88, 88, 28); l = [px((.0, 0, h))]
    render('cup', {'wall': q})
@scene
def tin():
    catcher(); soft(); p = PAPER(); m = mat('metal', '#D9D9D6', .3, metal=1); r, h = .82, 1.9
    lathe([(0, 0), (r - .03, 0), (r, .03), (r, h)], p); R = r + .025; lathe([(R - .02, h - .32), (R, h - .32), (R, h + .02), (R - .015, h + .045), (R - .05, h + .055), (R - .09, h + .04), (0, h + .04)], m)
    camera((0, 0, .98), 0, 17, 3.2, (840, 860)); render('tin', {'wall': round_face(r + .002, .035, r + .002, h - .32, -88, 88, 28)})
@scene
def mug():
    catcher(); soft(); c = mat('glaze', '#F6F5F1', .16, coat=.6); r, h = .8, 1.7
    lathe([(0, .05), (r - .14, .05), (r - .13, 0), (r - .08, 0), (r - .03, .06), (r, .16), (r, h - .03), (r - .012, h), (r - .05, h + .005), (r - .075, h - .03), (r - .075, .2), (r - .2, .12), (0, .12)], c)
    pts = [(r - .04, 0, 1.36), (r + .2, 0, 1.44), (r + .5, 0, 1.3), (r + .55, 0, .92), (r + .42, 0, .55), (r + .15, 0, .4), (r - .04, 0, .42)]; a = math.radians(12); curve([(x * math.cos(a), -x * math.sin(a), z) for x, y, z in pts], .085, c)
    camera((.22, 0, .86), 0, 15, 3.1, (900, 800)); render('mug', {'wall': round_face(r + .003, .2, r + .003, h - .06, -80, 72, 26)})
@scene
def bag():
    catcher(); soft(1, -30); p = mat('kraft', '#F3F2EE', .7, bump=(60, .1, 'noise', .01)); rope = mat('rope', '#E9E6DE', .9, bump=(40, .5, 'weave', .02)); w, d, h = 2.3, .95, 2.9; x, y = w / 2, d / 2; g = .13
    v = [(-x, -y, 0), (x, -y, 0), (x, -y, h), (-x, -y, h), (x, y, 0), (x, y, h), (-x, y, 0), (-x, y, h), (x - g * .2, 0, 0), (x - g, 0, h), (-x + g * .2, 0, 0), (-x + g, 0, h)]
    o = mesh(v, [(0, 1, 2, 3), (1, 8, 9, 2), (8, 4, 5, 9), (6, 7, 5, 4), (0, 3, 11, 10), (10, 11, 7, 6), (0, 6, 4, 1)], 'bag', p); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .014
    fold = mesh([(-x, -y - .012, h - .3), (x, -y - .012, h - .3), (x, -y - .012, h + .002), (-x, -y - .012, h + .002)], [(0, 1, 2, 3)], 'fold', p); s = fold.modifiers.new('s', 'SOLIDIFY'); s.thickness = .01
    for sy in (-y - .03, y + .02): curve([(-.5, sy, h - .18), (-.5, sy, h + .1), (-.47, sy - .02, h + .5), (-.25, sy - .05, h + .78), (.25, sy - .05, h + .78), (.47, sy - .02, h + .5), (.5, sy, h + .1), (.5, sy, h - .18)], .032, rope)
    camera((.1, 0, 1.75), 27, 11, 4.5, (920, 1040)); F = -y - .02
    render('bag', {'front': face((-x, F, h), (x, F, h), (-x, F, 0)), 'side': face((x, -y - .02, h), (x - .02, 0, h), (x, -y - .02, 0)), 'side2': face((x - g, 0, h), (x, y, h), (x - g, 0, 0))})
@scene
def pack():
    catcher(); soft(1, -30); p = PAPER(); w, d, h = 1.5, .82, 2.2; x, y = w / 2, d / 2; box(0, 0, h / 2, w, d, h, p, .018, 3)
    camera((.05, 0, 1.13), 29, 20, 3.4, (860, 900)); render('pack', {'front': face((-x, -y, h), (x, -y, h), (-x, -y, 0)), 'side': face((x, -y, h), (x, y, h), (x, -y, 0)), 'top': face((-x, y, h), (x, y, h), (-x, -y, h))})
def turned(cx, cy, z, w, h, a):   # corners of a flat sheet on the table: top left, top right, bottom left, bottom right
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); q = lambda u, v: (cx + u * c - v * s, cy + u * s + v * c, z); return q(-w / 2, h / 2), q(w / 2, h / 2), q(-w / 2, -h / 2), q(w / 2, -h / 2)
def flat(cx, cy, z, w, h, a, m, th):
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); o = box(0, 0, 0, w, h, th, m, min(.006, th / 3), 2); o.location = (cx, cy, z + th / 2); o.rotation_euler = (0, 0, math.radians(a)); A, B, C, D_ = turned(cx, cy, z + th, w, h, a); return lambda: face(A, B, C)
@scene
def cards():
    catcher(); soft(1, -60, .5, 2.4, 36, 4); p = PAPER(); f = {}
    random.seed(4); z = 0
    for i in range(14): a = 14 + random.uniform(-1.6, 1.6); r = flat(-.55 + random.uniform(-.02, .02), .35, z, 1.75, 1.1, a, p, .02); z += .0205
    f['a'] = r; f['b'] = flat(.78, -.62, 0, 1.75, 1.1, -9, p, .022)
    camera((.1, -.14, .1), 0, 52, 4.1, (960, 700)); render('cards', f)
@scene
def desk():
    catcher(); soft(1, -60, .56, 2.3, 30, 4); p = PAPER(); f = {}
    f['letter'] = flat(-.95, .0, 0, 2.1, 2.97, 0, p, .02); f['env'] = flat(1.4, .93, 0, 2.2, 1.1, 0, p, .05); f['card'] = flat(.73, -.24, 0, .85, .55, 0, p, .035); f['card2'] = flat(1.77, -.24, 0, .85, .55, 0, p, .035)
    pen = mat('pen', '#2A2B2F', .35); o = lathe([(0, 0), (.02, .06), (.045, .16), (.045, 1.5), (.035, 1.52), (0, 1.52)], pen, 48); o.rotation_euler = (math.radians(90), 0, math.radians(-90)); o.location = (.55, -1.05, .046)
    camera((.22, .0, 0), 0, 89.9, 5.2, (1100, 760)); render('desk', f)
@scene
def phone():
    catcher(); soft(.8, -60); b = mat('body', '#1B1C1F', .3, metal=.6); g = mat('glass', '#050506', .06, spec=.6); w, h, t, r = 1.5, 3.2, .16, .24
    def rr(w, h, r, z, n=14):
        out = []
        for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
            for i in range(n + 1): a = math.radians(a0 + 90 * i / n); out.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
        return out
    a, c = rr(w, h, r, 0), rr(w, h, r, t); n = len(a); o = mesh(a + c, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], 'ph', b); m = o.modifiers.new('b', 'BEVEL'); m.width = .03; m.segments = 4; m.limit_method = 'ANGLE'
    s = rr(w - .07, h - .07, r - .03, t + .001); mesh(s, [tuple(range(n))], 'scr', g); a = 24
    for o in list(bpy.data.objects):
        if o.name.startswith(('ph', 'scr')): o.rotation_euler = (0, 0, math.radians(a))
    W, H = w - .11, h - .11; A, B, C_, D_ = turned(0, 0, t + .002, W, H, a); camera((0, .02, 0), 0, 58, 4.0, (900, 860)); render('phone', {'screen': {**face(A, B, C_), 'r': .115}})
def plaster(): return mat('wall', '#E9E7E2', .9, bump=(9, .25, 'noise', .02))
@scene
def sign():
    soft(1.0, 38, .42, 2.6, 40, 2); wall = plaster(); iron = mat('iron', '#1D1E20', .45, metal=.7); p = mat('enamel', '#F5F4F1', .3, coat=.3)
    mesh([(0, -6, -4), (0, 9, -4), (0, 9, 6), (0, -6, 6)], [(0, 1, 2, 3)], 'wall', wall)
    R, t, cx = 1.05, .2, 1.65; n = 128; v = [(cx + R * math.cos(2 * math.pi * i / n), y, R * math.sin(2 * math.pi * i / n)) for y in (-t / 2, t / 2) for i in range(n)]
    o = mesh(v, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)], 'disc', p); m = o.modifiers.new('b', 'BEVEL'); m.width = .025; m.segments = 4; m.limit_method = 'ANGLE'
    box(1.0, 0, R + .28, 2.0, .06, .06, iron, .01); box(.02, 0, R + .1, .04, .22, .8, iron, .01); curve([(.04, 0, R - .22), (.4, 0, R - .2), (.75, 0, R + .02), (.9, 0, R + .27)], .025, iron)
    for x in (1.2, 1.95): box(x, 0, R + .13, .03, .03, .3, iron, .005)
    camera((1.25, 0, .15), 24, 4, 4.6, (1080, 900)); y = -t / 2 - .002; render('sign', {'disc': {**face((cx - R, y, R), (cx + R, y, R), (cx - R, y, -R)), 'r': .5}})
def pane():   # window glass: seen through, with a thin reflection of the sky
    m = bpy.data.materials.new('pane'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); g = nt.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02; x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = .07
    t.inputs[0].default_value = (.95, .97, .96, 1); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(g.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); return m
def glow(c, k):
    m = bpy.data.materials.new('glow'); m.use_nodes = True; e = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); e.inputs['Emission Color'].default_value = c; e.inputs['Emission Strength'].default_value = k; e.inputs['Base Color'].default_value = (.9, .8, .65, 1); return m
def room():   # what is behind the glass: a tiled wall, shelves with jars, a counter, three lamps. Warm and neutral, so that it suits any brand
    wall = mat('inwall', '#E9DFCC', .8); wood = mat('inwood', '#A98A66', .5, bump=(18, .1, 'noise', .01)); dark = mat('incounter', '#86705A', .5, bump=(18, .1, 'noise', .01)); fl = mat('infloor', '#C6AE8C', .5); random.seed(11)
    box(0, 3.5, 1.5, 7, .1, 3.4, wall, 0); box(-3.3, 1.8, 1.5, .1, 3.4, 3.4, wall, 0); box(3.3, 1.8, 1.5, .1, 3.4, 3.4, wall, 0); box(0, 1.85, .02, 6.6, 3.3, .06, fl, 0); box(0, 1.95, 3.1, 6.6, 3.3, .08, wall, 0)
    cs = [mat('jar%d' % k, c, .35) for k, c in enumerate(['#E2DACA', '#D8CBB2', '#B58E62', '#6F5A46', '#E6E1D6', '#A79A82'])]; cap = mat('cap', '#5E4630', .5)
    for z in (1.12, 1.56, 2.0, 2.44):
        box(-.2, 3.22, z, 5.6, .42, .05, wood, .006); x = -2.85
        while x < 2.4:
            r = random.choice((.09, .1, .12)); h = random.choice((.2, .26, .3)); m = random.choice(cs); n = random.choice((1, 2, 3, 3))
            for k in range(n):
                if x > 2.45: break
                o = lathe([(0, 0), (r, 0), (r, h), (r * .9, h + .01)], m, 32); o.location = (x, 3.16, z + .025); q = lathe([(r * .94, 0), (r * .94, .035), (0, .04)], cap, 32); q.location = (x, 3.16, z + .035 + h); x += 2 * r + .035
            x += random.choice((.06, .14, .22))
    for x in (-3.0, -1.12, .76, 2.6): box(x, 3.22, 1.75, .05, .42, 1.7, wood, .006)
    box(-.75, 2.15, .52, 3.7, .6, 1.0, dark, .012); box(-.75, 2.13, 1.04, 3.86, .74, .06, wood, .01)
    for k in range(9): box(-2.4 + k * .41, 1.84, .5, .02, .02, .86, wood, .004)
    st = mat('steel', '#D6D3CC', .25, metal=1); box(-2.1, 2.2, 1.27, .5, .4, .4, st, .03); o = lathe([(0, 0), (.13, 0), (.17, .12), (.15, .24), (.05, .29), (0, .3)], mat('pot', '#B9A88E', .3), 48); o.location = (.55, 2.1, 1.07)
    for x in (-2.25, -1.05, .15, 1.95):
        curve([(x, 1.55, 3.1), (x, 1.55, 2.8), (x, 1.55, 2.06)], .008, cap); o = lathe([(0, 0), (.07, .015), (.12, .07), (.13, .13), (.1, .2), (.04, .235), (0, .24)], glow((1, .86, .64, 1), 1.5), 48); o.location = (x, 1.55, 1.84)
    for x in (-2.0, 0, 2.0): area((x, 1.7, 2.95), (x, 2.6, .8), 1.4, 52, (1, .9, .76))
    area((-1, .55, 2.75), (-1, 3.4, 1.6), 3.4, 46, (1, .93, .82), .5)
@scene
def shop():
    soft(.74, -34, .56, 3.0, 48, 2); wd = mat('wood', '#F1F0EC', .45, bump=(30, .06, 'noise', .008)); st = mat('stone', '#DEDAD2', .9, bump=(12, .3, 'noise', .02)); gl = pane(); X = 3.1
    box(0, .35, 4.6, 9, .5, 2.4, st, 0); box(-4.0, .35, 1.7, 1.6, .5, 3.6, st, 0); box(4.0, .35, 1.7, 1.6, .5, 3.6, st, 0)
    box(0, 0, 3.02, 6.6, .34, .72, wd, .015); box(0, -.12, 3.44, 6.8, .56, .1, wd, .02); box(0, -.05, 2.62, 6.7, .42, .07, wd, .015)
    for x in (-X, X): box(x, 0, 1.3, .36, .3, 2.6, wd, .015); box(x, -.02, .12, .42, .36, .24, wd, .015)
    box(-1.05, .06, .32, 3.75, .16, .64, wd, .01); box(-1.05, .02, .66, 3.8, .3, .06, wd, .01)
    for x in (-2.0, -1.05, -.1): box(x, -.03, .33, .8, .03, .4, wd, .008)
    for x in (-2.9, -1.68, -.42, .82): box(x, .08, 1.62, .07, .12, 1.9, wd, .008)
    box(-1.05, .08, 2.2, 3.75, .1, .06, wd, .008); mesh([(-2.95, .14, .68), (.85, .14, .68), (.85, .14, 2.6), (-2.95, .14, 2.6)], [(0, 1, 2, 3)], 'gl', gl)
    for x in (1.52, 2.38): box(x, .3, 1.16, .2, .08, 2.3, wd, .01); box(x + (-.3 if x < 2 else .3), .36, 1.3, .44, .08, 2.6, wd, .006)   # the door: two posts, a panel below, a rail above, glass between
    box(1.95, .3, .43, .7, .08, .84, wd, .01); box(1.95, .3, 2.2, .7, .08, .2, wd, .01); mesh([(1.62, .3, .85), (2.28, .3, .85), (2.28, .3, 2.1), (1.62, .3, 2.1)], [(0, 1, 2, 3)], 'gl2', gl); box(1.95, .24, .45, .5, .03, .5, wd, .008); curve([(1.56, .2, .95), (1.56, .16, 1.0), (1.56, .16, 1.3), (1.56, .2, 1.35)], .016, mat('brass', '#C9A55C', .3, metal=1))
    for x in (.95, 2.9): box(x, .2, 1.3, .24, .3, 2.6, wd, .01)
    box(1.95, .2, 2.42, 1.7, .2, .24, wd, .01); room()
    fl = mat('floor', '#CFCAC0', .85, bump=(14, .3, 'noise', .02)); random.seed(3)   # pavement of large slabs, a kerb, the road
    for r in range(3):
        for k in range(-5, 6): box(k * 1.05 + (r % 2) * .5, -.72 - r * .72, -.05 + random.uniform(-.004, .004), 1.044, .714, .1, fl, .003)
    box(0, -2.62, -.2, 12, .3, .4, mat('kerb', '#BDB8AE', .85, bump=(10, .4, 'noise', .02)), .02); mesh([(-20, -40, -.17), (20, -40, -.17), (20, -2.7, -.17), (-20, -2.7, -.17)], [(0, 1, 2, 3)], 'road', mat('road', '#9B9994', .95, bump=(40, .5, 'noise', .01)))
    box(0, -.2, -.03, 9, .5, .1, fl, 0)
    camera((0, 0, 1.86), 0, 6, 7.5, (1080, 900)); y = -.172
    P = lambda x0, x1, z0, z1, d: [(x0, d, z1), (x1, d, z1), (x1, d, z0), (x0, d, z0)]
    render('shop', {'fascia': face((-3.3, y, 3.38), (3.3, y, 3.38), (-3.3, y, 2.66)), 'glass': face((-1.65, .14, 2.17), (-.45, .14, 2.17), (-1.65, .14, .72)), 'door': face((1.62, .3, 2.1), (2.28, .3, 2.1), (1.62, .3, .85))},
        {'paint': [[px(p) for p in q] for q in ([(-3.42, -.4, 3.5), (3.42, -.4, 3.5), (3.42, -.4, 2.57), (-3.42, -.4, 2.57)], [(-3.32, -.2, 2.6), (3.32, -.2, 2.6), (3.32, -.2, 0), (-3.32, -.2, 0)])],
         'panes': [[px(p) for p in q] for q in (P(-2.865, -1.715, .69, 2.17, .1), P(-1.645, -.455, .69, 2.17, .1), P(-.385, .785, .69, 2.17, .1), P(-2.865, -1.715, 2.23, 2.56, .1), P(-1.645, -.455, 2.23, 2.56, .1), P(-.385, .785, 2.23, 2.56, .1), P(1.62, 2.28, .85, 2.1, .27))]})
@scene
def tote():
    soft(1.05, -52, .45, 2.4, 40, 4); wall = plaster(); mesh([(-8, .12, -8), (8, .12, -8), (8, .12, 8), (-8, .12, 8)], [(0, 1, 2, 3)], 'wall', wall); cl = mat('canvas', '#F0ECE2', .95, bump=(34, .35, 'weave', .006), sheen=.2); w, h = 2.3, 2.5; N = 90; v, f = [], []; random.seed(2)
    def dz(u, t):   # soft folds: hanging from two straps
        return .05 * math.sin(math.pi * u) * math.sin(math.pi * t) + .028 * math.sin(7 * u + 2.2 * t) * (1 - t) ** .6 + .016 * math.sin(15 * u - 5 * t) * t + .02 * math.exp(-((u - .28) / .08) ** 2) * (1 - t) + .02 * math.exp(-((u - .72) / .08) ** 2) * (1 - t)
    for j in range(N + 1):
        for i in range(N + 1): u, t = i / N, j / N; v.append((-w / 2 + w * u + .02 * math.sin(3 * t) * (u - .5), -dz(u, t) - .02, h / 2 - h * t - .05 * math.sin(math.pi * u) * (1 - t) ** 2))
    for j in range(N):
        for i in range(N): a = j * (N + 1) + i; f.append((a, a + 1, a + N + 2, a + N + 1))
    o = mesh(v, f, 'tote', cl, True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    for y, z0 in ((-.09, 0),):
        for sx in (-1, 1):
            rib = []; P_ = [(sx * .52, h / 2 - .35), (sx * .5, h / 2 + .3), (sx * .3, h / 2 + .95), (sx * .06, h / 2 + 1.42)]
            vv = []; ww = .1
            for x, z in P_: vv += [(x - ww, y, z), (x + ww, y, z)]
            r = mesh(vv, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(3)], 'strap', cl, True); s = r.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = 3; s = r.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03
    hook = mat('hook', '#2A2A2C', .4, metal=.8); o = lathe([(0, 0), (.07, 0), (.07, .3), (.1, .32), (.1, .38), (0, .4)], hook, 48); o.rotation_euler = (math.radians(90), 0, 0); o.location = (0, .1, h / 2 + 1.42)
    camera((0, 0, .72), 0, 0, 5.3, (1080, 900)); y = -.05; render('tote', {'front': face((-w / 2, y, h / 2), (w / 2, y, h / 2), (-w / 2, y, -h / 2))})
@scene
def poster():
    soft(1.15, -42, .45, 2.6, 42, 3); con = mat('concrete', '#D8D7D3', .85, bump=(7, .45, 'noise', .03)); fr = mat('frame', '#2B2D30', .4, metal=.8); p = mat('pp', '#F4F3F1', .5); mesh([(-9, .2, -6), (9, .2, -6), (9, .2, 8), (-9, .2, 8)], [(0, 1, 2, 3)], 'wall', con); fl = mat('floor', '#A9A8A4', .8, bump=(9, .3, 'noise', .02)); mesh([(-9, .2, -2.35), (9, .2, -2.35), (9, -9, -2.35), (-9, -9, -2.35)], [(0, 1, 2, 3)], 'floor', fl)
    w, h, t = 2.4, 3.6, .09
    for x in (-w / 2 - t / 2, w / 2 + t / 2): box(x, .1, 0, t, .2, h + 2 * t, fr, .01)
    for z in (-h / 2 - t / 2, h / 2 + t / 2): box(0, .1, z, w + 2 * t, .2, t, fr, .01)
    mesh([(-w / 2, .1, -h / 2), (w / 2, .1, -h / 2), (w / 2, .1, h / 2), (-w / 2, .1, h / 2)], [(0, 1, 2, 3)], 'p', p)
    camera((0, 0, -.12), 22, 3, 5.7, (1080, 900)); render('poster', {'front': face((-w / 2, .098, h / 2), (w / 2, .098, h / 2), (-w / 2, .098, -h / 2))})
@scene
def book():
    catcher(); soft(1, -40); cv = mat('cloth', '#F2F0EB', .8, bump=(60, .25, 'weave', .004)); pg = mat('pages', '#EFEBE0', .9); w, d, h = 1.7, .34, 2.4; x, y = w / 2, d / 2
    box(0, -y + .02, h / 2, w, .04, h, cv, .008); box(0, y - .02, h / 2, w, .04, h, cv, .008); box(-x + .02, 0, h / 2, .04, d, h, cv, .012); box(.0, 0, h / 2, w - .1, d - .08, h - .08, pg, 0)
    camera((-.02, 0, 1.2), -31, 16, 3.3, (820, 860)); render('book', {'front': face((-x, -y, h), (x, -y, h), (-x, -y, 0)), 'spine': face((-x, y, h), (-x, -y, h), (-x, y, 0))})
@scene
def spread():
    catcher(); soft(1, -65, .52, 2.4, 34, 4); p = PAPER(); w, h = 2.15, 2.9; N = 60; bend = lambda u: .2 * (1 - math.exp(-7 * u)) * (1 - .55 * u) ; 
    for sx in (-1, 1):
        for k in range(3):
            v, f = [], []; ex = k * .018
            for j in (0, 1):
                for i in range(N + 1): u = i / N; v.append((sx * (w + ex) * u, (h + 0) * (j - .5), max(.004, bend(u) - k * .035)))
            for i in range(N): f.append((i, i + 1, N + 2 + i, N + 1 + i) if sx > 0 else (i + 1, i, N + 1 + i, N + 2 + i))
            mesh(v, f, 'pg', p, True)
    camera((0, 0, 0), 0, 89.9, 5.0, (1100, 780)); render('spread', {'left': face((-w, h / 2, .1), (0, h / 2, .1), (-w, -h / 2, .1)), 'right': face((0, h / 2, .1), (w, h / 2, .1), (0, -h / 2, .1))})
@scene
def pylon():
    catcher(); soft(1, -35); p = mat('coat', '#F1F1EF', .35); b = mat('base', '#3A3C40', .5, metal=.5); w, d, h = 1.1, .2, 3.5; x, y = w / 2, d / 2; box(0, 0, .06, w + .1, d + .1, .12, b, .01); box(0, 0, h / 2 + .12, w, d, h, p, .012)
    camera((0, 0, 1.78), 28, 8, 4.0, (640, 1000)); z = .12; render('pylon', {'front': face((-x, -y - .001, h + z), (x, -y - .001, h + z), (-x, -y - .001, z)), 'side': face((x, -y, h + z), (x, y, h + z), (x, -y, z))})
@scene
def hang():
    soft(1.05, -30, .5, 2.2, 20, 8); ce = mat('ceil', '#D5D7D9', .8); p = mat('coat', '#F1F1EF', .35); rd = mat('rod', '#6A6D72', .35, metal=.9)
    for i in range(-9, 10): box(i * .62, 1, 2.05, .5, 14, .12, ce, .01)
    w, h, d = 4.6, .82, .16; box(0, 0, 0, w, d, h, p, .012)
    for x in (-1.6, 1.6): box(x, 0, 1.2, .05, .05, 1.6, rd, .005)
    area((0, -3, -5), (0, 0, 0), 8, 260); camera((0, 0, .1), 17, -9, 5.5, (1080, 900)); mesh([(-12, 9, -6), (12, 9, -6), (12, 9, 2.4), (-12, 9, 2.4)], [(0, 1, 2, 3)], 'bk', mat('bk', '#C3C8CD', .9)); x, y, z = w / 2, -d / 2 - .001, h / 2; render('hang', {'front': face((-x, y, z), (x, y, z), (-x, y, -z))})
@scene
def bottle():
    catcher(); soft(1, -50); g = mat('amber', '#5A2A0C', .08, spec=.6, coat=.5); lb = PAPER(); cp = mat('cap', '#1D1D1F', .4); r, h = .62, 1.6
    lathe([(0, 0), (r - .06, 0), (r, .06), (r, h - .1), (r - .03, h + .06), (r - .14, h + .2), (.26, h + .3), (.24, h + .36), (.24, h + .45)], g); lathe([(.28, h + .38), (.3, h + .4), (.3, h + .82), (.28, h + .85), (0, h + .85)], cp); lathe([(r + .006, .2), (r + .006, h - .24)], lb)
    camera((0, 0, 1.24), 0, 12, 3.1, (760, 900)); render('bottle', {'wall': round_face(r + .008, .2, r + .008, h - .24, -80, 80, 26)})
def juice(name, cap):   # a juice carton: a square body, a folded roof with a fin, a cap on the front slope. cap(m0) adds the cap at the middle of the slope
    catcher(); soft(1, -30); p = mat('coated', '#F6F6F3', .42, bump=(90, .05, 'noise', .004), coat=.12); w, d, h = 1.3, 1.2, 2.286; x, y = w / 2, d / 2; R, F = .46, .2
    box(0, 0, h / 2, w, d, h, p, .016, 3)
    g = .34   # how far the side of the roof is folded in
    mesh([(-x, -y, h), (x, -y, h), (x, -.012, h + R), (-x, -.012, h + R)], [(0, 1, 2, 3)], 'slope', p); mesh([(-x, y, h), (x, y, h), (x, .012, h + R), (-x, .012, h + R)], [(3, 2, 1, 0)], 'slope2', p)
    for sx in (-1, 1): mesh([(sx * x, -y, h), (sx * x, y, h), (sx * (x - g), 0, h + R * .8), (sx * x, -.012, h + R), (sx * x, .012, h + R)], [(0, 1, 2), (0, 2, 3), (1, 4, 2)], 'fold', p)
    box(0, 0, h + R + F / 2, w, .03, F, p, .006, 2); box(0, -.017, h + R + .035, w, .008, .012, p, .002, 1)
    a = math.atan2(R, y); o = bpy.data.objects.new('capbase', None); bpy.context.collection.objects.link(o); o.location = (0, -y / 2, h + R / 2); o.rotation_euler = (a, 0, 0); cap(o)
    camera((.04, 0, 1.42), 24, 11, 3.75, (820, 960)); q = 1 / .98
    render(name, {'front': face((-x, -y, h), (x, -y, h), (-x, -y, 0)), 'side': face((x, -y, h), (x, y, h), (x, -y, 0)), 'roof': face((-x, -.012, h + R), (x, -.012, h + R), (-x, -y, h))})
def put(o, base): o.parent = base; return o
@scene
def carton():
    def cap(b):
        g = mat('green', '#1F8A45', .35); put(lathe([(.25, 0), (.25, .03), (.235, .035)], mat('collar', '#F2F2EE', .4), 96), b); put(lathe([(.2, .02), (.2, .15), (.19, .165), (0, .168)], g, 96), b)
        for i in range(40): t = 2 * math.pi * i / 40; r = box(0, 0, 0, .012, .012, .11, g, .004, 1); r.location = (.2 * math.cos(t), .2 * math.sin(t), .085); r.rotation_euler = (0, 0, t); put(r, b)
    juice('carton', cap)
@scene
def carton2():
    def cap(b):   # half an orange
        put(lathe([(.25, 0), (.25, .03), (.235, .035)], mat('collar', '#F2F2EE', .4), 96), b); o = mat('peel', '#F28A12', .38, bump=(38, .55, 'noise', .012)); put(lathe([(.215, .02), (.215, .05)] + [(.215 * math.cos(t * math.pi / 40), .05 + .185 * math.sin(t * math.pi / 40)) for t in range(1, 21)], o, 96), b)
    juice('carton2', cap)
@scene
def parcels():   # six parcels on a hall floor: every one can be painted. a .. e behind and beside, k the one that matters, in front
    camera((.12, 0, .78), 24, 20, 5.3, (1100, 880)); catcher(); soft(1, -34, .5, 2.6, 40, 4); p = mat('board', '#F4F2EE', .62, bump=(70, .12, 'noise', .006)); f = {}
    P = {'a': (-1.45, .75, 0, 1.25, 1.1, 1.0), 'b': (.05, .85, 0, 1.45, 1.2, 1.3), 'c': (1.52, .8, 0, 1.15, 1.1, .85), 'd': (-1.42, .72, 1.0, .95, .85, .72), 'e': (1.5, .78, .85, .9, .85, .8), 'k': (.12, -.72, 0, 1.2, 1.05, 1.0)}
    for n, (cx, cy, z, w, d, h) in P.items():
        box(cx, cy, z + h / 2, w, d, h, p, .02, 3); x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - d / 2, cy + d / 2
        f[n + 'F'] = face((x0, y0, z + h), (x1, y0, z + h), (x0, y0, z)); f[n + 'S'] = face((x1, y0, z + h), (x1, y1, z + h), (x1, y0, z)); f[n + 'T'] = face((x0, y1, z + h), (x1, y1, z + h), (x0, y0, z + h))
    render('parcels', f)
@scene
def tag():
    catcher(); soft(1, -65, .52, 2.4, 34, 4); p = mat('board', '#F3F1EC', .7, bump=(80, .15, 'noise', .008)); st = mat('string', '#D9D3C4', .9); f = flat(0, -.2, 0, 1.3, 2.3, -11, p, .035)
    a = math.radians(-11); hx, hy = -.0 - (.92) * math.sin(a) * 1, -.2 + .92 * math.cos(a); hole = mat('hole', '#77736A', .9); o = lathe([(0, .0365), (.07, .0365)], hole, 48); o.location = (hx, hy, 0); eye = lathe([(.07, .036), (.075, .05), (.105, .05), (.112, .036)], mat('eye', '#C9A55C', .3, metal=1), 48); eye.location = (hx, hy, 0)
    curve([(hx, hy, .06), (hx + .1, hy + .3, .06), (hx + .5, hy + .55, .03), (hx + 1.0, hy + .5, .03), (hx + 1.5, hy + .75, .03)], .016, st); curve([(hx, hy, .06), (hx + .02, hy + .35, .05), (hx + .35, hy + .72, .03), (hx + .9, hy + .72, .03), (hx + 1.5, hy + .95, .03)], .016, st)
    camera((.22, .1, 0), 0, 89.9, 3.6, (860, 860)); render('tag', {'front': f})
@scene
def plate():
    catcher(); soft(1, -60, .52, 2.2, 36, 5); c = mat('glaze', '#F4F2EC', .2, coat=.5); lathe([(0, .06), (.95, .06), (1.05, .09), (1.5, .2), (1.56, .215), (1.58, .2), (1.55, .185), (1.1, .05), (0, .02)], c); camera((0, 0, 0), 0, 78, 3.7, (860, 820)); s = .7; render('plate', {'well': face((-s, s, .062), (s, s, .062), (-s, -s, .062))})
if __name__ == '__main__':
    for n in ((sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else SC)): reset(); SC[n]()
