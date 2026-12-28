import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from scenes import *; import scenes
SH = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shapes.json'))); SC = {}
def scene(f): SC[f.__name__] = f; return f
def shape(name, size, depth, bevel, m, at=(0, 0, 0), rot=(0, 0, 0), offset=0, polys=None, cx=50, cy=50):   # outline standing in its own XY plane, 100 units = size
    c = bpy.data.curves.new('sh', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth / 2; c.bevel_depth = bevel; c.bevel_resolution = 4; c.offset = offset; k = size / 100
    for l in (polys or SH[name]):
        if len(l) > 1 and l[0] == l[-1]: l = l[:-1]
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, l): p.co = ((q[0] - cx) * k, (cy - q[1]) * k, 0, 1)
    o = link(c, name, m); o.location = at; o.rotation_euler = [math.radians(a) for a in rot]; return o
def wood(name, a, b, scale=1.2):
    m = mat(name, a, .55, spec=.35); nt = m.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 2.6, 2.6); w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Y'; w.inputs['Scale'].default_value = scale; w.inputs['Distortion'].default_value = 5.5; w.inputs['Detail'].default_value = 3; w.inputs['Detail Scale'].default_value = 1.1
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = srgb(a); r.color_ramp.elements[1].color = srgb(b); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], w.inputs['Vector']); nt.links.new(w.outputs['Fac'], r.inputs[0]); nt.links.new(r.outputs[0], bs.inputs['Base Color']); return m
def letters3d(name, size, depth, bevel, m, at, rot=(0, 0, 0), cx=0, cy=-50, pre=None):   # letters whose outlines overlap: one solid for each outline, holes given to the outline they lie in
    ls = [l[:-1] if l[0] == l[-1] else l for l in SH[name]]
    if pre: ls = [[pre(p) for p in l] for l in ls]
    ar = lambda l: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(l, l[1:] + l[:1])) / 2
    big = max(ls, key=lambda l: abs(ar(l))); sg = 1 if ar(big) > 0 else -1; solid = [l for l in ls if ar(l) * sg > 0]; hole = [l for l in ls if ar(l) * sg <= 0]
    def inside(p, l):
        c = False
        for a, b in zip(l, l[1:] + l[:1]):
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]: c = not c
        return c
    for i, l in enumerate(solid): shape(name, size, depth, bevel, m, at, rot, polys=[l] + [h for h in hole if inside(h[0], l)], cx=cx, cy=cy)
@scene
def bear():
    catcher(); soft(1, -38); A = wood('beech', '#E3BE8E', '#CDA06B'); P_ = mat('lac', '#5B2A86', .32, coat=.4)
    shape('lumby', 2.5, .62, .035, A, (-.55, .2, 1.25 - .3 + .0), (90, 0, 0), cy=50); shape('lumby', 1.15, .34, .022, P_, (1.42, -.55, .437), (90, 0, 0))
    camera((.1, 0, .95), 20, 13, 4.5, (1080, 900)); render('bear', {})
@scene
def emboss():
    soft(1.05, -68, .42, 2.6, 24, 3); p = mat('pap', '#F3F1EB', .85, bump=(55, .35, 'noise', .012)); mesh([(-4, -4, 0), (4, -4, 0), (4, 4, 0), (-4, 4, 0)], [(0, 1, 2, 3)], 'g', p); shape('morrowleaf', 2.5, .012, .032, p, (0, 0, 0), cy=47)
    camera((0, 0, 0), 0, 89.9, 3.9, (1080, 900)); render('emboss', {})
@scene
def foil():
    soft(.8, -40, .28, 1.4, 50, 5); p = mat('dark', '#1D1B22', .9, bump=(60, .5, 'noise', .015)); g = mat('gold', '#D9AE62', .24, metal=1, bump=(200, .04, 'noise', .003)); mesh([(-5, -5, 0), (5, -5, 0), (5, 5, 0), (-5, 5, 0)], [(0, 1, 2, 3)], 'g', p); W = max(q[0] for l in SH['w_solenne'] for q in l); area((-1.5, 4, 3.4), (0, 0, 0), 3.4, 90, (1, .95, .88))
    letters3d('w_solenne', .62, .004, .003, g, (0, 0, .003), cx=W / 2); camera((0, .05, 0), -14, 52, 5.0, (1080, 900)); render('foil', {})
@scene
def letters():
    soft(1.0, -42, .5, 2.6, 48, 1.5); st = mat('stone', '#DDD8CD', .9, bump=(16, .5, 'noise', .02)); br = mat('brass', '#C39A54', .3, metal=1, bump=(150, .05, 'noise', .003)); mesh([(-8, .0, -5), (8, .0, -5), (8, .0, 5), (-8, .0, 5)], [(0, 1, 2, 3)], 'w', st)
    for z in (-1.5, 0, 1.5): box(0, .0, z + .75, 16, .012, .02, mat('joint', '#A9A49A', .95), 0)
    W = max(q[0] for l in SH['w_northwick'] for q in l); s = .62; letters3d('w_northwick', s, .06, .008, br, (.72, -.13, 0), (90, 0, 0), cx=W / 2); shape('northwick', 1.12, .06, .008, br, (-(W * s / 200) - .15, -.13, .0), (90, 0, 0))
    camera((-.1, 0, 0), 14, 6, 6.3, (1080, 900)); render('letters', {})
@scene
def neon():
    soft(.12, -40, .05, .05); w = mat('dk', '#3A2C2A', .8, bump=(5, .5, 'noise', .03)); mesh([(-8, 0, -5), (8, 0, -5), (8, 0, 5), (-8, 0, 5)], [(0, 1, 2, 3)], 'w', w); tube = bpy.data.materials.new('t'); tube.use_nodes = True; e = next(n for n in tube.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); e.inputs['Emission Color'].default_value = (1, .13, .06, 1); e.inputs['Emission Strength'].default_value = 2.6; e.inputs['Base Color'].default_value = (1, .3, .2, 1)
    nan = [[(7, 17.5), (93, 17.5)], [(50, 2), (50, 34)], [(11.5, 97), (11.5, 36.5), (88.5, 36.5), (88.5, 92.5), (76, 92.5)], [(34, 45), (39, 55)], [(66, 45), (61, 55)], [(25, 62.5), (75, 62.5)], [(21, 78.5), (79, 78.5)], [(50, 62.5), (50, 97)]]; bei = [[(39.5, 5), (39.5, 95)], [(7, 33.5), (37, 33.5)], [(5, 83), (36, 70)], [(60.5, 5), (60.5, 90.5), (90.5, 90.5), (90.5, 70)], [(63, 43), (92, 26)]]
    clip = mat('clip', '#1A1A1A', .4, metal=.8)
    for ox, S_ in ((-1.42, nan), (.12, bei)):
        for l in S_:
            c = bpy.data.curves.new('n', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .032; c.bevel_resolution = 5; s = c.splines.new('POLY'); s.points.add(len(l) - 1)
            for q, p in zip(s.points, l): q.co = (ox + p[0] * .013, -.16, .65 - p[1] * .013, 1)
            c.use_fill_caps = True; link(c, 'n', tube)
            for p in (l[0], l[-1]): o = lathe([(0, 0), (.02, 0), (.02, .13), (0, .13)], clip, 24); o.rotation_euler = (math.radians(90), 0, 0); o.location = (ox + p[0] * .013, 0, .65 - p[1] * .013)
    camera((0, 0, 0), 12, 0, 4.2, (1080, 900)); render('neon', {})
@scene
def seal():
    soft(.95, -55, .4, 2.0, 32, 4); p = mat('xuan', '#F3EEE2', .95, bump=(26, .35, 'noise', .012)); mesh([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [(0, 1, 2, 3)], 'g', p); red = mat('ink', '#BE2A1E', .8, bump=(70, .4, 'noise', .01)); st = mat('stone', '#C9B28C', .22, coat=.35, bump=(3, .1, 'noise', .02)); s = 1.35
    sq = [[(4, 4), (96, 4), (96, 96), (4, 96)]]; shape('sq', s, .001, 0, red, (-.95, -.5, .003), (0, 0, 3), polys=sq)
    for n, x0 in (('nan', 12), ('bei', 51)): letters3d(n, s, .001, 0, p, (-.95, -.5, .007), (0, 0, 3), cx=50, cy=50, pre=lambda p, x0=x0: (x0 + p[0] * .37, 31 + p[1] * .37))
    b = box(0, 0, .95, .92 * s, .92 * s, 1.9, st, .035, 4); b.location = (1.12, .55, 0); b.rotation_euler = (0, 0, math.radians(-14)); rl = box(0, 0, .02, .925 * s, .925 * s, .035, mat('r2', '#A82318', .6), .01); rl.location = (1.12, .55, 0); rl.rotation_euler = (0, 0, math.radians(-14))
    camera((.1, .1, .5), 0, 46, 5.0, (1080, 900)); render('seal', {})
@scene
def pin():
    soft(.95, -55, .4, 2.0, 38, 4); d = mat('cloth', '#3B4A5C', .95, bump=(30, .8, 'weave', .012), sheen=.2); mesh([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [(0, 1, 2, 3)], 'g', d); g = mat('gold', '#D8B36A', .22, metal=1)
    for n, c, x, a, s in (('pedalo', '#E0431B', -1.35, -8, 1.25), ('lumby', '#5B2A86', .05, 5, 1.3), ('kestrel', '#C2172D', 1.42, -4, 1.1)): shape(n, s, .05, .012, g, (x, 0, .05), (0, 0, a), offset=.022); shape(n, s, .02, .008, mat(n, c, .12, coat=.8), (x, 0, .092), (0, 0, a), offset=-.012)
    camera((0, 0, 0), 0, 66, 4.7, (1080, 900)); render('pin', {})
if __name__ == '__main__':
    for n in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else SC): reset(); SC[n](); sys.stdout.flush()
