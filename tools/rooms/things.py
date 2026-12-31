# The little things that can stand on a shelf between the books, each on a clear background, at its real size.
import sys
from kit import *
import rooms as RM
W = lin
SIZES = {"cat": (22, 10), "plant": (16, 18), "cactus": (9, 13), "lantern": (11, 16), "photo": (13, 16), "globe": (16, 20), "mug": (11, 9.5), "capsule": (7, 7), "daruma": (10, 11), "bookend": (8, 14), "candle": (8, 11), "clock": (12, 14), "robot": (12, 18)}
c = .01
def ball(x, y, z, r, m, sx=1, sy=1, sz=1, rot=(0, 0, 0), n=28): return soft(2 * r * sx * c, 2 * r * sy * c, 2 * r * sz * c, m, (x * c, y * c, z * c), rot, e=1, n=n)
def cat():
    f = mat("fur", W("#c97a35"), .95, sheen=.7, bump=.9, bscale=900, var=.25, vscale=60); d = mat("fur2", W("#8f4c1c"), .95, sheen=.6, bump=.9, bscale=900); w = mat("furw", W("#efe3d0"), .95, sheen=.6, bump=.8, bscale=900); k = mat("nose", W("#3a2018"), .5)
    ball(1.2, 0, 4.2, 4.3, f, 2.05, 1.5, .98); ball(5.6, .3, 4.4, 3.9, f, 1.1, 1.35, 1.02)
    for i in range(6): tube([((-.8 + i * 1.75) * c, -5.3 * c * (1 - abs(i - 3) * .05), 5.4 * c), ((-1 + i * 1.75) * c, -4.0 * c, 7.5 * c), ((-1.1 + i * 1.75) * c, -1 * c, 8.45 * c)], .0032, d)
    ball(-6.6, -2.6, 3.6, 3.0, f, 1.1, 1.0, .95); ball(-7.4, -5.1, 2.7, 1.25, w, 1.25, .8, .8); ball(-7.5, -6.0, 3.0, .3, k, 1.2, .7, .8)
    for q in (-1, 1): o = lathe([(1.25 * c, 0), (.75 * c, 1.1 * c), (.05 * c, 2.1 * c)], f, ((-6.6 + q * 1.75) * c, -2.4 * c, 5.6 * c), 20, (.1, q * .28, 0)); o.scale = (1, .5, 1); tube([((-7.2 + q * 1.35 - .45) * c, -5.25 * c, 3.85 * c), ((-7.2 + q * 1.35) * c, -5.55 * c, 3.6 * c), ((-7.2 + q * 1.35 + .45) * c, -5.35 * c, 3.85 * c)], .0009, k)
    tube([(8.6 * c, -3 * c, 1.6 * c), (5 * c, -6.2 * c, 1.3 * c), (-1 * c, -6.6 * c, 1.25 * c), (-4.6 * c, -5.9 * c, 1.3 * c)], .0118, f); ball(-4.5, -5.9, 1.3, 1.25, d); ball(-3.6, -5.6, 1.1, 1.2, w, 1.7, .9, .75)
def plant(): glb("DiffuseTransmissionPlant", (0, 0, 0), height=.175, rot=.5)
def cactus():
    lathe([(.001, 0), (2.4 * c, 0), (3.1 * c, 4 * c), (3.5 * c, 4 * c), (3.5 * c, 5 * c), (3.0 * c, 5 * c), (2.9 * c, 4.4 * c), (.001, 4.4 * c)], mat("terracotta", W("#b9623c"), .85, bump=.3, bscale=300)); cyl(0, 0, .043, .0445, .029, mat("soil", (.05, .035, .025), 1, bump=1, bscale=400)); g = mat("cactus", W("#4f8a4c"), .55, var=.15, vscale=60); n = 120; k = 30
    def body(x, z0, r, h): 
        v = []
        for i in range(k + 1): t = i / k; q = r * math.sin(math.pi * (.12 + .88 * t) ** .8) ** .55 if t < 1 else .0; [v.append((x + q * (1 + .11 * math.cos(12 * a)) * math.cos(a), q * (1 + .11 * math.cos(12 * a)) * math.sin(a), z0 + h * t)) for a in [2 * math.pi * j / n for j in range(n)]]
        obj("cactus", v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k) for j in range(n)], g, smooth=True); r_ = random.Random(2); sp = mat("spine", (.85, .8, .62), .5)
        for i in range(3, k - 1, 2):
            t = i / k; q = r * math.sin(math.pi * (.12 + .88 * t) ** .8) ** .55 * 1.1
            for j in range(12):
                a = 2 * math.pi * j / 12
                if math.sin(a) < .35: [tube([(x + q * math.cos(a), q * math.sin(a), z0 + h * t), (x + (q + .0032) * math.cos(a + e), (q + .0032) * math.sin(a + e), z0 + h * t + u)], .00016, sp, smooth=False, res=1) for e, u in ((.12, .0016), (-.12, .0016), (0, -.0016))]
    body(0, .042, .021, .078); body(-.024, .066, .0085, .028); ball(0, 0, 12.3, .75, mat("bloom", W("#ef6f8e"), .6), 1, 1, .7)
def lantern():
    p = shade("paperred", W("#c4200f"), .5); n = 9; prof = []
    for i in range(n * 6 + 1): t = i / (n * 6); r = 4.9 * math.sin(math.pi * (.13 + .74 * t)) ** .6; prof.append(((r - .16 * abs(math.sin(math.pi * n * t)) + .1) * c, (1.4 + 12.6 * t) * c))
    lathe(prof[:9], mat("band", (.02, .015, .012), .6), n=64); lathe(prof[8:-8], p, n=64); lathe(prof[-9:], mat("band", (.02, .015, .012), .6), n=64); b = mat("lacq", (.02, .015, .012), .3, coat=.6); lathe([(2.4 * c, .2 * c), (2.5 * c, 1.5 * c), (2.2 * c, 1.5 * c)], b); lathe([(2.4 * c, 15.3 * c), (2.5 * c, 13.9 * c), (2.2 * c, 13.9 * c)], b); cyl(0, 0, 15.2 * c, 15.35 * c, 2.3 * c, b); bulb((0, 0, 7.6 * c), .2, (1, .72, .45), .012)
def photo():
    fr = wood("walnut", W("#3a2114"), W("#7a4c2e"), .4, "z", 6, coat=.2); T = Matrix.Rotation(-.1, 4, "X"); before = set(bpy.data.objects); frame(-6.2 * c, 6.2 * c, 0, 15.6 * c, fr, picture("p1", RM.art("hills"), rough=.4), mount=.012, bar=.011); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o not in before]: o.matrix_world = T @ o.matrix_world
def globe_():
    br = mat("brass", (.6, .4, .15), .25, 1); globe(0, 0, 11.6 * c, 6.9 * c, None, picture("earth", f"{AS}/earth.jpg", rough=.35, tint=(1, .93, .8))); tube([(math.sin(a) * 7.6 * c, 0, 11.6 * c + math.cos(a) * 7.6 * c) for a in [-.15 + i * .33 for i in range(11)]], .0022, br); lathe([(.001, 0), (4.6 * c, 0), (4.6 * c, .5 * c), (3.8 * c, 1.1 * c), (1 * c, 1.6 * c), (.6 * c, 2.4 * c), (.55 * c, 4.2 * c), (.001, 4.2 * c)], wood("walnut", W("#3a2114"), W("#7a4c2e"), .35, "x", 5, coat=.4)); ball(1.05, 0, 19.1, .35, br)
def mug():
    m = mat("mug", W("#3c6187"), .22, coat=.8, bump=.05, bscale=200); lathe([(.001, 0), (3.3 * c, 0), (3.6 * c, .4 * c), (3.75 * c, 8.6 * c), (3.65 * c, 8.9 * c), (3.4 * c, 8.7 * c), (3.3 * c, 1 * c), (.001, .8 * c)], m, (-1.1 * c, 0, 0), 64); tube([(2.4 * c, 0, 7.4 * c), (4.4 * c, 0, 7.2 * c), (4.7 * c, 0, 4.6 * c), (3.9 * c, 0, 2.6 * c), (2.3 * c, 0, 1.9 * c)], .0052, m); cyl(-1.1 * c, 0, 7.8 * c, 7.9 * c, 3.4 * c, mat("coffee", W("#2a150a"), .1))
def capsule():
    import numpy as np
    A = [i * math.pi / 40 for i in range(21)]; r = 3.3; lathe([(max(.0002, r * math.sin(a)) * c, (3.45 - r * math.cos(a)) * c) for a in A], mat("cap", W("#e2ab26"), .25, coat=.8)); lathe([(max(.0002, r * math.cos(a)) * c, (3.55 + r * math.sin(a)) * c) for a in A], glassy("dome", (.97, .99, 1), .02)); lathe([(3.42 * c, 3.3 * c), (3.42 * c, 3.7 * c), (3.2 * c, 3.7 * c)], mat("cap", W("#e2ab26"), .25, coat=.8), n=64); p = mat("toy", W("#e4607c"), .4, coat=.5); ball(0, 0, 4.4, 1.35, p); [ball(q * .85, 0, 5.7, .5, p) for q in (-1, 1)]; [ball(q * .45, -1.25, 4.6, .16, mat("eye", (.01, .01, .012), .2)) for q in (-1, 1)]
def daruma():
    red = mat("red", W("#b81f1c"), .35, coat=.6, bump=.08, bscale=120); lathe([(.001, 0), (2.6 * c, .05 * c), (4.2 * c, 1.4 * c), (4.7 * c, 3.8 * c), (4.4 * c, 6.4 * c), (3.4 * c, 8.9 * c), (1.8 * c, 10.3 * c), (.001, 10.7 * c)], red, n=64); face = mat("face", W("#f1dcc0"), .5, coat=.2); ball(0, -2.35, 6.4, 2.75, face, 1.05, .74, .84); k = mat("inkk", (.012, .01, .01), .4); w = mat("eyew", (.92, .9, .86), .35)
    for q in (-1, 1): ball(q * 1.05, -4.05, 6.6, .72, w, 1, .5, 1); ball(q * 1.0, -4.38, 6.6, .3, k, 1, .5, 1); tube([(q * .35 * c, -4.42 * c, 7.45 * c), (q * 1.2 * c, -4.3 * c, 8.0 * c), (q * 2.1 * c, -3.75 * c, 7.5 * c)], .0021, k); tube([(q * .25 * c, -4.48 * c, 5.2 * c), (q * 1.2 * c, -4.25 * c, 5.3 * c), (q * 1.9 * c, -3.8 * c, 4.7 * c)], .0014, k)
    tube([(-.35 * c, -4.45 * c, 4.75 * c), (0, -4.48 * c, 4.68 * c), (.35 * c, -4.45 * c, 4.75 * c)], .0009, k); g = mat("gold", (.75, .52, .16), .3, 1); [tube([(q * 1.6 * c, -4.15 * c, 3.6 * c), (q * 2.6 * c, -3.95 * c, 2.6 * c), (q * 1.9 * c, -4.05 * c, 1.7 * c)], .0014, g) for q in (-1, 1)]; tube([((.15 + .11 * a) * math.cos(a) * c, (-4.72 + .05 * (.15 + .11 * a) ** 2) * c, (2.7 + (.15 + .11 * a) * math.sin(a)) * c) for a in [k * .5 for k in range(20)]], .0012, g)
def bookend():
    m = mat("castiron", (.035, .037, .042), .42, .8, bump=.25, bscale=260); b = mat("brass", (.6, .4, .15), .22, 1); box(-3.8 * c, -3.3 * c, -4.5 * c, 4.5 * c, 0, 13.6 * c, m, .001); box(-3.8 * c, 3.8 * c, -4.5 * c, 4.5 * c, 0, .45 * c, m, .001); lathe([(6.0 * c, -1.0 * c), (6.35 * c, -1.0 * c), (6.35 * c, 1.0 * c), (6.0 * c, 1.0 * c), (6.0 * c, -1.0 * c)], b, (-3.3 * c, 0, .45 * c), 96, (math.pi / 2, 0, 0)); box(-20 * c, -3.8 * c, -9 * c, 9 * c, -20 * c, 20 * c, mat("h", (0, 0, 0)), 0).is_holdout = True; box(-20 * c, 20 * c, -9 * c, 9 * c, -20 * c, 0, mat("h", (0, 0, 0)), 0).is_holdout = True
def candle_():
    g = glassy("jar", (.93, .95, .95)); lathe([(.001, 0), (3.4 * c, 0), (3.6 * c, .4 * c), (3.6 * c, 8.2 * c), (3.4 * c, 8.3 * c), (3.4 * c, .7 * c), (.001, .7 * c)], g, n=64); lathe([(.001, .75 * c), (3.35 * c, .75 * c), (3.35 * c, 5.6 * c), (.001, 5.5 * c)], mat("wax", W("#efe2c6"), .5, sub=.4, emit=(1, .55, .2), strength=.35), n=64); box(-2.2 * c, 2.2 * c, -3.72 * c, -3.62 * c, 2 * c, 4.8 * c, mat("label", W("#f4efe4"), .8), 0); words("rainy day", (0, -3.75 * c, 3.4 * c), .85 * c, mat("lk", (.05, .04, .04), .7), deep=.0001, font=RM.FONT2); tube([(0, 0, 5.5 * c), (0, 0, 6.2 * c)], .0006, mat("wick", (.02, .02, .02), 1), smooth=False); lathe([(.0002, 0), (.36 * c, .5 * c), (.45 * c, 1.1 * c), (.24 * c, 2.1 * c), (.0002, 3.1 * c)], glow("flame", (1, .55, .16), 26), (0, 0, 6.1 * c), 16); bulb((0, 0, 7.4 * c), .16, (1, .6, .28), .006)
def clock_():
    m = mat("teal", W("#a6382d"), .3, coat=.7); st = mat("chrome", (.7, .7, .72), .15, 1); k = mat("inkk", (.012, .01, .01), .4); lathe([(.001, 2.4 * c), (4.7 * c, 2.4 * c), (5.0 * c, 2.0 * c), (5.0 * c, -2.0 * c), (4.6 * c, -2.4 * c), (4.4 * c, -2.2 * c), (4.4 * c, -1.9 * c), (.001, -1.9 * c)], m, (0, 0, 6.2 * c), 72, (-math.pi / 2, 0, 0)); 
    before = set(bpy.data.objects); RM.clock(0, 0); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o not in before]: o.matrix_world = Matrix.Translation((0, -.0195, 6.2 * c)) @ Matrix.Diagonal((.272, .1, .272, 1)) @ o.matrix_world
    for q in (-1, 1): lathe([(1.9 * c, 0), (1.8 * c, .8 * c), (1.2 * c, 1.5 * c), (.001, 1.75 * c)], st, (q * 3.0 * c, 0, 10.7 * c), 40, (0, q * .5, 0)); tube([(q * 2.6 * c, 0, 9.8 * c), (q * 3.1 * c, 0, 11 * c)], .002, st, smooth=False); tube([(q * 2.8 * c, 0, 2.3 * c), (q * 3.9 * c, 0, 0.1 * c)], .0028, st, smooth=False)
    tube([(-1.6 * c, 0, 12.6 * c), (0, 0, 13.7 * c), (1.6 * c, 0, 12.6 * c)], .0017, st); tube([(0, 0, 11.1 * c), (0, 0, 12.4 * c)], .0014, st, smooth=False); ball(0, 0, 12.4, .5, st)
def robot():
    t = mat("tin", W("#5f8fa3"), .3, .55, coat=.5); r = mat("tinr", W("#c23b2b"), .3, .3, coat=.5); y = mat("tiny", W("#dfae35"), .3, .3, coat=.5); s = mat("chrome", (.7, .7, .72), .18, 1); k = mat("inkk", (.012, .01, .01), .3); e = glow("eyeglow", (1, .75, .2), 5)
    box(-3.1 * c, 3.1 * c, -2 * c, 2 * c, 5.2 * c, 11 * c, t, .003, seg=4); box(-2.4 * c, 2.4 * c, -1.8 * c, 1.8 * c, 11.6 * c, 15.2 * c, t, .004, seg=4); cyl(0, 0, 11 * c, 11.7 * c, .9 * c, s); tube([(0, 0, 15.2 * c), (0, 0, 17.1 * c)], .0012, s, smooth=False); ball(0, 0, 17.3, .5, r)
    for q in (-1, 1): lathe([(.001, 0), (.75 * c, 0), (.75 * c, .3 * c), (.5 * c, .4 * c)], s, (q * 1.05 * c, -1.8 * c, 13.7 * c), 28, (math.pi / 2, 0, 0)); ball(q * 1.05, -2.1, 13.7, .5, e, 1, .6, 1); lathe([(.001, 0), (.8 * c, 0), (.8 * c, .7 * c), (.001, .7 * c)], r, (q * 2.4 * c, 0, 13.4 * c), 28, (0, q * math.pi / 2, 0)); lathe([(.001, 0), (.9 * c, 0), (.9 * c, .8 * c), (.001, .8 * c)], y, (q * 3.1 * c, 0, 9.9 * c), 28, (0, q * math.pi / 2, 0)); tube([(q * 4.2 * c, 0, 9.9 * c), (q * 4.5 * c, -.3 * c, 8 * c), (q * 4.4 * c, -.9 * c, 6.4 * c)], .0062, s); tube([(q * 4.4 * c - .008, -.012, 5.2 * c), (q * 4.4 * c - .009, -.012, 6 * c), (q * 4.4 * c + .009, -.012, 6 * c), (q * 4.4 * c + .008, -.012, 5.2 * c)], .0022, r, smooth=False); box(q * 1.6 * c - .011, q * 1.6 * c + .011, -.012, .012, 1.4 * c, 5.3 * c, s, .003); box(q * 1.65 * c - .0145, q * 1.65 * c + .0145, -.026, .018, 0, 1.6 * c, r, .004, seg=4)
    box(-2.2 * c, 2.2 * c, -2.12 * c, -1.95 * c, 6.4 * c, 10.0 * c, mat("panel", W("#e9e2d0"), .4, coat=.3), .001); lathe([(.001, 0), (.95 * c, 0), (.95 * c, .1 * c), (.001, .1 * c)], k, (-.95 * c, -2.1 * c, 8.6 * c), 32, (math.pi / 2, 0, 0)); tube([(-.95 * c, -2.25 * c, 8.6 * c), (-.5 * c, -2.25 * c, 9.2 * c)], .0006, y, smooth=False); [ball(1.1, -2.15, z, .36, m, 1, .5, 1) for z, m in ((9.3, r), (8.3, y), (7.3, t))]; box(-1.3 * c, 1.3 * c, -1.95 * c, -1.8 * c, 12.0 * c, 12.7 * c, k, .001)
if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in sys.argv[2:] or SIZES:
        s = reset(); globals().get(n + "_", globals().get(n))(); w, h = SIZES[n]; air((.95, .97, 1), .3)
        area((-.5, -.7, .75), (.5, .5), 6.2, (1, .97, .92), (0, 0, h * c * .5), hide=True); area((.6, -.6, .4), (.5, .5), 1.5, (.9, .95, 1), (0, 0, h * c * .5)); area((0, .1, .8), (.7, .3), 2.4, (1, 1, 1), (0, 0, 0))
        cd = bpy.data.cameras.new("c"); cd.type = "ORTHO"; cd.ortho_scale = max(w, h) * c; o = bpy.data.objects.new("c", cd); s.collection.objects.link(o); o.location = (0, -2, h * c / 2 + .12); o.rotation_euler = (math.pi / 2 - .06, 0, 0); s.camera = o
        k = 24; s.render.resolution_x, s.render.resolution_y = round(w * k), round(h * k); s.render.film_transparent = True; s.cycles.samples = 64; s.cycles.use_denoising = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.view_settings.exposure = .1
        s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.filepath = f"{out}/{n}.png"; bpy.ops.render.render(write_still=True)
