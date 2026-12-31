# The pieces every room is built from, for Blender (pip install bpy). Meters: x to the right, y into the back wall (the wall
# is at y=0, the room in front of it is minus), z up. The camera looks straight at the wall, so whatever is flat against the
# front of the bookcases keeps its true shape: that's where the app puts the books.
import bpy, math, random, os
from mathutils import Vector, Matrix, Euler

AS = os.environ.get("ROOM_ASSETS", "/tmp/as")   # (furniture models and pictures: see README.md here)
D, EYE, DEEP = 5.6, 1.45, 0.28                  # how far the camera is from the front of the bookcases, and how high
WIDE, LOW, HIGH = 9.6, -1.10, 3.10              # what the picture covers, at the front of the bookcases
R = random.Random(7)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    w = bpy.data.worlds.new("w"); s.world = w
    w.use_nodes = True
    vl = s.view_layers[0]
    for n in ("sky", "sun", "lamp", "view"): vl.lightgroups.add(name=n)
    w.lightgroup = "sky"
    return s

def camera(s, px=2400):
    c = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", c); s.collection.objects.link(o); s.camera = o
    c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.lens = 36 * D / WIDE
    c.shift_y = ((LOW + HIGH) / 2 - EYE) / WIDE
    c.clip_end = 200
    o.location = (0, -(D + DEEP), EYE); o.rotation_euler = (math.pi / 2, 0, 0)
    s.render.resolution_x = px; s.render.resolution_y = round(px * (HIGH - LOW) / WIDE); s.render.resolution_percentage = 100
    return o

# ---------- materials ----------
_m = {}
def mat(name, color=(.8, .8, .8), rough=.6, metal=0, bump=0, bscale=200, sheen=0, coat=0, trans=0, ior=1.45, emit=None, strength=0, var=0, vscale=3, sub=0, alpha=1):
    if name in _m and name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); _m[name] = m; m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    c = (*color, 1)
    b.inputs["Base Color"].default_value = c; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["IOR"].default_value = ior
    if sheen: b.inputs["Sheen Weight"].default_value = sheen; b.inputs["Sheen Roughness"].default_value = .4
    if coat: b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .08
    if trans: b.inputs["Transmission Weight"].default_value = trans
    if sub: b.inputs["Subsurface Weight"].default_value = sub; b.inputs["Subsurface Radius"].default_value = (.02, .01, .006)
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    if bump or var:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        if bump:
            n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bscale; n.inputs["Detail"].default_value = 4
            bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .004
            nt.links.new(tc.outputs["Object"], n.inputs["Vector"]); nt.links.new(n.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
        if var:
            n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = vscale; n2.inputs["Detail"].default_value = 6
            mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = 1 - var; mr.inputs["To Max"].default_value = 1 + var
            hs = nt.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Color"].default_value = c
            nt.links.new(tc.outputs["Object"], n2.inputs["Vector"]); nt.links.new(n2.outputs["Fac"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], hs.inputs["Value"]); nt.links.new(hs.outputs["Color"], b.inputs["Base Color"])
    return m

def _ramp(nt, stops):
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (p, c) in zip(e, stops): x.position = p; x.color = (*c, 1)
    return r

def wood(name, dark, light, rough=.45, axis="x", scale=1, coat=0, bump=.25):
    if name in _m and name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); _m[name] = m; m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; L = nt.links.new
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    s = {"x": (1.1, 16, 16), "y": (16, 1.1, 16), "z": (16, 16, 1.1)}[axis]
    mp.inputs["Scale"].default_value = [v * scale for v in s]
    oi = nt.nodes.new("ShaderNodeObjectInfo"); add = nt.nodes.new("ShaderNodeVectorMath"); add.operation = "ADD"
    mul = nt.nodes.new("ShaderNodeVectorMath"); mul.operation = "SCALE"; mul.inputs["Scale"].default_value = 37
    L(tc.outputs["Object"], add.inputs[0]); L(oi.outputs["Random"], mul.inputs[0]); L(mul.outputs[0], add.inputs[1]); L(add.outputs[0], mp.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.2; n.inputs["Detail"].default_value = 9; n.inputs["Roughness"].default_value = .62; n.inputs["Distortion"].default_value = .9
    f = nt.nodes.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = 14; f.inputs["Detail"].default_value = 3
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"; mx.inputs[1].default_value = .22
    L(mp.outputs[0], n.inputs["Vector"]); L(mp.outputs[0], f.inputs["Vector"]); L(f.outputs["Fac"], mx.inputs[0]); L(n.outputs["Fac"], mx.inputs[2])
    mid = tuple((a + c) / 2 for a, c in zip(dark, light))
    r = _ramp(nt, [(.38, dark), (.56, mid), (.78, light)])
    L(mx.outputs[0], r.inputs["Fac"]); L(r.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    if coat: b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .0015
    L(mx.outputs[0], bp.inputs["Height"]); L(bp.outputs["Normal"], b.inputs["Normal"])
    return m

# boards running along the back wall (so a longer room only repeats them), each a little different
def planks(name, dark, light, rough=.35, long=1.5, wide=.14, gap=.0025, coat=.15, seam=(.02, .012, .008)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; L = nt.links.new
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick"); br.offset = .37; br.offset_frequency = 2; br.squash = 1
    for k, v in (("Scale", 1), ("Brick Width", long), ("Row Height", wide), ("Mortar Size", gap), ("Mortar Smooth", .2), ("Bias", 0)): br.inputs[k].default_value = v
    br.inputs["Color1"].default_value = (0, 0, 0, 1); br.inputs["Color2"].default_value = (1, 1, 1, 1); br.inputs["Mortar"].default_value = (.5, .5, .5, 1)
    L(tc.outputs["Object"], br.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateColor"); L(br.outputs["Color"], sep.inputs[0])
    cmb = nt.nodes.new("ShaderNodeCombineXYZ"); k = nt.nodes.new("ShaderNodeMath"); k.operation = "MULTIPLY"; k.inputs[1].default_value = 23; L(sep.outputs[0], k.inputs[0]); L(k.outputs[0], cmb.inputs[2]); L(k.outputs[0], cmb.inputs[0])
    add = nt.nodes.new("ShaderNodeVectorMath"); L(tc.outputs["Object"], add.inputs[0]); L(cmb.outputs[0], add.inputs[1])
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.3, 17, 1); L(add.outputs[0], mp.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.4; n.inputs["Detail"].default_value = 9; n.inputs["Roughness"].default_value = .6; n.inputs["Distortion"].default_value = .8; L(mp.outputs[0], n.inputs["Vector"])
    a = nt.nodes.new("ShaderNodeMath"); a.operation = "MULTIPLY_ADD"; a.inputs[1].default_value = .3; L(sep.outputs[0], a.inputs[0]); L(n.outputs["Fac"], a.inputs[2])
    mid = tuple((p + q) / 2 for p, q in zip(dark, light))
    r = _ramp(nt, [(.42, dark), (.66, mid), (.95, light)]); L(a.outputs[0], r.inputs["Fac"])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; L(br.outputs["Fac"], mx.inputs["Factor"]); L(r.outputs["Color"], mx.inputs[6]); mx.inputs[7].default_value = (*seam, 1)
    L(mx.outputs[2], b.inputs["Base Color"])
    rr = nt.nodes.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = rough - .08; rr.inputs["To Max"].default_value = rough + .14; L(n.outputs["Fac"], rr.inputs["Value"]); L(rr.outputs[0], b.inputs["Roughness"])
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .18
    inv = nt.nodes.new("ShaderNodeMath"); inv.operation = "MULTIPLY_ADD"; inv.inputs[1].default_value = -3; L(br.outputs["Fac"], inv.inputs[0]); L(n.outputs["Fac"], inv.inputs[2])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .3; bp.inputs["Distance"].default_value = .0015; L(inv.outputs[0], bp.inputs["Height"]); L(bp.outputs["Normal"], b.inputs["Normal"])
    return m

# bricks or stone blocks on the back wall (x and z), with real depth in the joints
def blocks(name, a, c, mortar, long=.215, high=.072, gap=.009, rough=.85, bump=.9, soft=.35, plane="xz", var=.25):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; L = nt.links.new
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); cb = nt.nodes.new("ShaderNodeCombineXYZ"); L(tc.outputs["Object"], sp.inputs[0])
    L(sp.outputs[{"x": 0, "y": 1, "z": 2}[plane[0]]], cb.inputs[0]); L(sp.outputs[{"x": 0, "y": 1, "z": 2}[plane[1]]], cb.inputs[1])
    w = nt.nodes.new("ShaderNodeTexNoise"); w.inputs["Scale"].default_value = 9; L(cb.outputs[0], w.inputs["Vector"])
    ws = nt.nodes.new("ShaderNodeVectorMath"); ws.operation = "SCALE"; ws.inputs["Scale"].default_value = soft * high * .5; L(w.outputs["Color"], ws.inputs[0])
    ad = nt.nodes.new("ShaderNodeVectorMath"); L(cb.outputs[0], ad.inputs[0]); L(ws.outputs[0], ad.inputs[1])
    br = nt.nodes.new("ShaderNodeTexBrick")
    for k, v in (("Scale", 1), ("Brick Width", long), ("Row Height", high), ("Mortar Size", gap), ("Mortar Smooth", .5), ("Bias", 0)): br.inputs[k].default_value = v
    br.inputs["Color1"].default_value = (*a, 1); br.inputs["Color2"].default_value = (*c, 1); br.inputs["Mortar"].default_value = (*mortar, 1); L(ad.outputs[0], br.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 28; n.inputs["Detail"].default_value = 8; L(tc.outputs["Object"], n.inputs["Vector"])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = 1 - var; mr.inputs["To Max"].default_value = 1 + var; L(n.outputs["Fac"], mr.inputs["Value"])
    hs = nt.nodes.new("ShaderNodeHueSaturation"); L(br.outputs["Color"], hs.inputs["Color"]); L(mr.outputs[0], hs.inputs["Value"]); L(hs.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    h = nt.nodes.new("ShaderNodeMath"); h.operation = "MULTIPLY_ADD"; h.inputs[1].default_value = -1.4; L(br.outputs["Fac"], h.inputs[0]); L(n.outputs["Fac"], h.inputs[2])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .012; L(h.outputs[0], bp.inputs["Height"]); L(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def picture(name, img, strength=0, rough=.5, crop=(0, 0, 1, 1), tint=(1, 1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; L = nt.links.new
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = img if not isinstance(img, str) else bpy.data.images.load(img, check_existing=True); t.extension = "EXTEND"
    uv = nt.nodes.new("ShaderNodeUVMap"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (crop[0], crop[1], 0); mp.inputs["Scale"].default_value = (crop[2] - crop[0], crop[3] - crop[1], 1)
    L(uv.outputs[0], mp.inputs["Vector"]); L(mp.outputs[0], t.inputs["Vector"])
    out = t.outputs["Color"]
    if tint != (1, 1, 1):
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1; L(out, mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); out = mx.outputs[2]
    if strength:
        e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Strength"].default_value = strength; L(out, e.inputs["Color"]); L(e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    else: L(out, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough
    return m

def glow(name, color, strength):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new("ShaderNodeEmission"); o = nt.nodes.new("ShaderNodeOutputMaterial")
    e.inputs["Color"].default_value = (*color, 1); e.inputs["Strength"].default_value = strength; nt.links.new(e.outputs[0], o.inputs["Surface"])
    return m

def shade(name, color=(.95, .85, .7), through=.5):   # (a lampshade, a curtain, paper: light comes through)
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); d = nt.nodes.new("ShaderNodeBsdfDiffuse"); t = nt.nodes.new("ShaderNodeBsdfTranslucent"); x = nt.nodes.new("ShaderNodeMixShader"); o = nt.nodes.new("ShaderNodeOutputMaterial")
    for q in (d, t): q.inputs["Color"].default_value = (*color, 1)
    x.inputs[0].default_value = through; nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs["Surface"])
    return m

def glassy(name="pane", color=(1, 1, 1), rough=0):   # (thin glass that doesn't slow the light down)
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); t = nt.nodes.new("ShaderNodeBsdfTransparent"); g = nt.nodes.new("ShaderNodeBsdfGlossy"); f = nt.nodes.new("ShaderNodeFresnel"); x = nt.nodes.new("ShaderNodeMixShader"); o = nt.nodes.new("ShaderNodeOutputMaterial")
    t.inputs["Color"].default_value = (*color, 1); g.inputs["Roughness"].default_value = rough; f.inputs["IOR"].default_value = 1.45
    nt.links.new(f.outputs[0], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(g.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs["Surface"])
    return m

# ---------- shapes ----------
def obj(name, verts, faces, m=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False, group=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if group: o.lightgroup = group
    return o

def box(x0, x1, y0, y1, z0, z1, m, bevel=.003, rot=0, group=None, seg=2):
    cx, cy, cz = (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2; a, b, c = abs(x1 - x0) / 2, abs(y1 - y0) / 2, abs(z1 - z0) / 2
    v = [(sx * a, sy * b, sz * c) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = obj("box", v, f, m, (cx, cy, cz), (0, 0, rot), group=group)
    if bevel and min(a, b, c) > bevel * 1.2:
        q = o.modifiers.new("b", "BEVEL"); q.width = bevel; q.segments = seg; q.limit_method = "NONE"
        o.data.polygons.foreach_set("use_smooth", [True] * 6); o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o

def quad(p, m, group=None, uv=True):   # four corners, counterclockwise from the bottom left as you look at it
    o = obj("quad", p, [(0, 1, 2, 3)], m, group=group)
    if uv:
        l = o.data.uv_layers.new(name="UVMap")
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): l.data[i].uv = c
    return o

def lathe(prof, m, loc=(0, 0, 0), n=48, rot=(0, 0, 0), group=None, cap=False):   # [(radius, height), ...]
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    if cap: f += [tuple(reversed(range(n))), tuple((len(prof) - 1) * n + i for i in range(n))]
    o = obj("lathe", v, f, m, loc, rot, smooth=True, group=group)
    try: o.modifiers.new("e", "EDGE_SPLIT").split_angle = math.radians(40)
    except Exception: pass
    return o
def cyl(x, y, z0, z1, r, m, n=32, group=None, r2=None): return lathe([(0.0001, z0), (r, z0), (r2 or r, z1), (0.0001, z1)], m, (x, y, 0), n, group=group)

def tube(pts, r, m, group=None, res=8, smooth=True):
    c = bpy.data.curves.new("tube", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 3; c.resolution_u = res
    s = c.splines.new("BEZIER" if smooth else "POLY")
    if smooth:
        s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"
    else:
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new("tube", c); c.materials.append(m); bpy.context.scene.collection.objects.link(o)
    if group: o.lightgroup = group
    return o

def soft(w, d, h, m, loc, rot=(0, 0, 0), e=.35, n=28, crease=0, seed=1):   # a cushion or a mattress
    rnd = random.Random(seed); v = []; f = []
    sg = lambda a, p: math.copysign(abs(a) ** p, a)
    for i in range(n + 1):
        t = -math.pi / 2 + math.pi * i / n
        for j in range(n * 2):
            p = 2 * math.pi * j / (n * 2)
            x, y, z = sg(math.cos(t), e) * sg(math.cos(p), e), sg(math.cos(t), e) * sg(math.sin(p), e), sg(math.sin(t), .8)
            if crease: z *= 1 - crease * (abs(x) ** 6 + abs(y) ** 6) * .5
            v.append((x * w / 2, y * d / 2, z * h / 2))
    k = n * 2
    for i in range(n):
        for j in range(k): f.append((i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j))
    return obj("soft", v, f, m, loc, rot, smooth=True)

def drape(x0, x1, z0, z1, y, m, folds=9, deep=.05, seed=2, axis="x", gather=0, group=None):   # a curtain
    rnd = random.Random(seed); n, k = folds * 14, 24; ph = [rnd.uniform(0, 6.28) for _ in range(4)]; v = []; f = []
    for j in range(k + 1):
        t = j / k; z = z1 + (z0 - z1) * t
        for i in range(n + 1):
            u = i / n; g = 1 - gather * math.exp(-((t - .62) / .16) ** 2)
            a = x0 + (x1 - x0) * u if not gather else x0 + (x1 - x0) * u * g
            w = deep * (.75 + .25 * t) * (math.sin(u * folds * 2 * math.pi + ph[0] + .5 * math.sin(t * 3 + ph[1])) + .3 * math.sin(u * folds * 4.7 + ph[2] + t * 2))
            v.append((a, y + w, z) if axis == "x" else (y + w, a, z))
    for j in range(k):
        for i in range(n): f.append((j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i))
    return obj("drape", v, f, m, smooth=True, group=group)

# ---------- the shell ----------
def wall(plane, at, a0, a1, z0, z1, m, holes=(), thick=.18):   # plane "back" (y=at) or "side" (x=at); holes: [(a0, a1, z0, z1)]
    xs = sorted({a0, a1, *[h[0] for h in holes], *[h[1] for h in holes]}); zs = sorted({z0, z1, *[h[2] for h in holes], *[h[3] for h in holes]})
    sgn = 1 if plane == "back" else (-1 if at < 0 else 1)
    P = (lambda a, z, d: (a, at + d, z)) if plane == "back" else (lambda a, z, d: (at + d * sgn, a, z))
    v = []; f = []
    def face(p): n = len(v); v.extend(p); f.append((n, n + 1, n + 2, n + 3))
    for i in range(len(xs) - 1):
        for j in range(len(zs) - 1):
            mx, mz = (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            if any(h[0] < mx < h[1] and h[2] < mz < h[3] for h in holes): continue
            face([P(xs[i], zs[j], 0), P(xs[i + 1], zs[j], 0), P(xs[i + 1], zs[j + 1], 0), P(xs[i], zs[j + 1], 0)])
    for h in holes:
        for (p, q) in (((h[0], h[2]), (h[1], h[2])), ((h[1], h[2]), (h[1], h[3])), ((h[1], h[3]), (h[0], h[3])), ((h[0], h[3]), (h[0], h[2]))): face([P(*p, 0), P(*q, 0), P(*q, thick), P(*p, thick)])
    return obj("wall", v, f, m)

def shell(left, right, height, wallm, floorm, ceilm, back=(), lhole=(), rhole=(), front=-7.5, skirt=None, sideL=None, sideR=None, ceil=True, crown=None):
    wall("back", 0, -left, right, 0, height, wallm, back)
    if left < 9: wall("side", -left, front, 0, 0, height, sideL or wallm, lhole)
    if right < 9: wall("side", right, front, 0, 0, height, sideR or wallm, rhole)
    quad([(-left, front, 0), (right, front, 0), (right, 0, 0), (-left, 0, 0)], floorm)
    if ceil: quad([(-left, 0, height), (right, 0, height), (right, front, height), (-left, front, height)], ceilm)
    if skirt:
        h, m = skirt; seg = [(-left, right)]
        for a in back:
            if a[2] < h: seg = [s for q in seg for s in ((q[0], a[0]), (a[1], q[1])) if s[1] - s[0] > .02]
        for a, b in seg: box(a, b, -.018, 0, 0, h, m, .004)
        if left < 9 and not any(q[2] < h for q in lhole): box(-left, -left + .018, front, -.018, 0, h, m, .004)
        if right < 9 and not any(q[2] < h for q in rhole): box(right - .018, right, front, -.018, 0, h, m, .004)
    if crown:
        h, m = crown
        for i in range(3): box(-left, right, -.03 * (3 - i), 0, height - h * (i + 1) / 3, height - h * i / 3, m, .004)

def view(plane, at, a0, a1, z0, z1, img, strength, crop, tint=(1, 1, 1), grow=.9, away=.8, group="view"):   # what's outside a window
    a0 -= grow; a1 += grow; z0 -= grow * .6; z1 += grow * .6
    m = picture("view" + str(len(bpy.data.materials)), img, strength, crop=crop, tint=tint) if img else glow("view" + str(len(bpy.data.materials)), tint, strength)
    if plane == "back": p = [(a0, at + away, z0), (a1, at + away, z0), (a1, at + away, z1), (a0, at + away, z1)]
    elif at < 0: p = [(at - away, a0, z0), (at - away, a1, z0), (at - away, a1, z1), (at - away, a0, z1)]
    else: p = [(at + away, a1, z0), (at + away, a0, z0), (at + away, a0, z1), (at + away, a1, z1)]
    o = quad(p, m, group); o.visible_diffuse = False; o.visible_shadow = False; return o

def area(loc, size, power, color=(1, 1, 1), look=None, group="sky", spread=180, hide=True):
    l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color; l.spread = math.radians(spread)
    o = bpy.data.objects.new("a", l); bpy.context.scene.collection.objects.link(o); o.location = loc
    if look: o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    o.lightgroup = group; o.visible_camera = not hide
    if hide: o.visible_glossy = False
    return o
def bulb(loc, power, color=(1, .75, .48), r=.04, group="lamp"):
    l = bpy.data.lights.new("p", "POINT"); l.energy = power; l.color = color; l.shadow_soft_size = r
    o = bpy.data.objects.new("p", l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.lightgroup = group; o.visible_camera = False; return o
def spot(loc, look, power, angle=60, color=(1, .8, .55), blend=.6, r=.04, group="lamp"):
    l = bpy.data.lights.new("s", "SPOT"); l.energy = power; l.color = color; l.spot_size = math.radians(angle); l.spot_blend = blend; l.shadow_soft_size = r
    o = bpy.data.objects.new("s", l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); o.lightgroup = group; o.visible_camera = False; return o
def sun(direction, power, color=(1, .93, .82), soft=1.2):
    l = bpy.data.lights.new("sun", "SUN"); l.energy = power; l.color = color; l.angle = math.radians(soft)
    o = bpy.data.objects.new("sun", l); bpy.context.scene.collection.objects.link(o); o.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler(); o.lightgroup = "sun"; return o
def air(color, strength): n = bpy.context.scene.world.node_tree.nodes["Background"]; n.inputs[0].default_value = (*color, 1); n.inputs[1].default_value = strength

def window(plane, at, a0, a1, z0, z1, m, cols=2, rows=2, bar=.03, frame=.06, sill=None, pane=True):   # the frame, in a hole left for it
    sgn = 1 if plane == "back" else (-1 if at < 0 else 1); d0, d1 = at + sgn * .05, at + sgn * .11
    def b(p, q, r, s): return box(p, q, d0, d1, r, s, m, .004) if plane == "back" else box(d0, d1, p, q, r, s, m, .004)
    b(a0, a0 + frame, z0, z1); b(a1 - frame, a1, z0, z1); b(a0, a1, z0, z0 + frame); b(a0, a1, z1 - frame, z1)
    for i in range(1, cols): x = a0 + (a1 - a0) * i / cols; b(x - bar / 2, x + bar / 2, z0, z1)
    for i in range(1, rows): z = z0 + (z1 - z0) * i / rows; b(a0, a1, z - bar / 2, z + bar / 2)
    if sill:
        if plane == "back": box(a0 - .06, a1 + .06, at - .09, at + .05, z0 - .035, z0, sill, .006)
        else: box(at - .09 if at > 0 else at - .05, at + .05 if at > 0 else at + .09, a0 - .06, a1 + .06, z0 - .035, z0, sill, .006)

# ---------- furniture ----------
def glb(name, loc, height=None, width=None, rot=0, tint=None, keep=None, group=None):   # one of the models, stood on the floor at its real size
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{AS}/{name}.glb"); new = [o for o in bpy.data.objects if o not in before]
    for o in list(new):
        if o.type in ("LIGHT", "CAMERA"): new.remove(o); bpy.data.objects.remove(o)
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
    k = height / (hi.z - lo.z) if height else width / (hi.x - lo.x) if width else 1
    M = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, "Z") @ Matrix.Scale(k, 4) @ Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z))
    for o in new:
        if o.parent is None: o.matrix_world = M @ o.matrix_world
        if group: o.lightgroup = group
    return new

PAL = {"mixed": ["#8c2f2b", "#23405c", "#d8a13c", "#e8e2d2", "#3e6b4f", "#5b3f6e", "#c06a3c", "#22252c", "#b9c4c9", "#7a1f2d", "#f0efe9", "#2d6b7d"], "old": ["#5a2a1c", "#3b2417", "#6e3b22", "#27301f", "#1f2a3a", "#7b5a34", "#4a1a18", "#8a6a3c", "#2b1c14"], "manga": ["#f2f0ea", "#f2f0ea", "#e7452f", "#1d1d20", "#f3c62f", "#2a6fb0", "#ef7fa5", "#48a06a", "#f2f0ea", "#6a4aa5", "#dfe5ea"], "pale": ["#e9e3d6", "#cfd6d6", "#b9a98f", "#8d9a94", "#efece4", "#a9b6c0", "#6d6a66"]}
def lin(h): h = h.lstrip("#"); return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)))
def painted():   # (one material for many things: each face has its own color)
    m = bpy.data.materials.get("painted")
    if not m:
        m = bpy.data.materials.new("painted"); m.use_nodes = True; nt = m.node_tree; a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"; b = nt.nodes["Principled BSDF"]; nt.links.new(a.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .5
    return m
def many(boxes, name="many"):   # [(center, size, turn about z, lean about y, color, top color)]
    v = []; f = []; cols = []
    F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    for c, s, tz, ly, col, top in boxes:
        M = Matrix.Translation(c) @ Euler((0, ly, tz)).to_matrix().to_4x4(); n = len(v)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1): v.append(M @ Vector((sx * s[0] / 2, sy * s[1] / 2, sz * s[2] / 2)))
        for i, q in enumerate(F): f.append(tuple(n + k for k in q)); cols.append(top if i in (4, 5) and top else col)
    o = obj(name, v, f, painted()); a = o.data.color_attributes.new("Col", "FLOAT_COLOR", "CORNER"); buf = []
    for c in cols: buf += [*c, 1] * 4
    a.data.foreach_set("color", buf); return o
PAGES = (.78, .72, .58)
def books(x0, x1, y, z, pal="mixed", h=(.17, .24), t=(.014, .04), deep=.14, seed=1, gaps=.12, bands=True):   # a row, spines out (toward minus y)
    r = random.Random(seed); P = [lin(c) for c in PAL[pal]]; x = x0; out = []
    while x < x1 - t[1]:
        if r.random() < gaps * .25: x += r.uniform(.03, .14); continue
        n = r.randint(1, 9); c = r.choice(P); hh = r.uniform(*h); tt = r.uniform(*t)
        for _ in range(n):
            w = tt * r.uniform(.92, 1.08)
            if x + w > x1: break
            k = r.uniform(.85, 1.1); q = tuple(min(1, i * k) for i in c); d = deep * r.uniform(.92, 1); yy = y - r.uniform(0, .008)
            out.append(((x + w / 2, yy + d / 2, z + hh / 2), (w - .0012, d, hh * r.uniform(.995, 1)), 0, 0, q, PAGES))
            if bands:
                ink = (.85, .82, .75) if sum(q) < 1.2 else (.05, .05, .06); s = r.random()
                if pal == "old":
                    for g in (.14, .2, .74, .8): out.append(((x + w / 2, yy - .0004, z + hh * g), (w * .92, .0006, .0025), 0, 0, (.42, .29, .1), None))
                    if s < .6: out.append(((x + w / 2, yy - .0004, z + hh * .62), (w * .6, .0006, hh * .07), 0, 0, (.36, .25, .09), None))
                    x += w; continue
                out.append(((x + w / 2, yy - .0004, z + hh * .55), (w * .42, .0006, hh * .42), 0, 0, ink, None))
                out.append(((x + w / 2, yy - .0004, z + hh * .12), (w * .7, .0006, hh * .06), 0, 0, r.choice(P) if s < .5 else ink, None))
            x += w
    return many(out, "books")
def stack(x, y, z, n, pal="mixed", size=(.13, .19), t=(.016, .035), seed=1, turn=.25):
    r = random.Random(seed); P = [lin(c) for c in PAL[pal]]; out = []
    for _ in range(n): h = r.uniform(*t); out.append(((x + r.uniform(-.008, .008), y + r.uniform(-.008, .008), z + h / 2), (size[1], size[0], h - .001), r.uniform(-turn, turn), 0, r.choice(P), None)); z += h
    many(out, "stack"); return z
def bookcase(x0, x1, y0, y1, z1, rows, m, pal="mixed", seed=1, z0=0, foot=.08, side=.022, back=None, fill=.95, **k):   # full of books, facing minus y
    box(x0, x0 + side, y0, y1, z0, z1, m); box(x1 - side, x1, y0, y1, z0, z1, m); box(x0, x1, y0, y1, z1 - side, z1, m); quad([(x0, y1 - .008, z0), (x1, y1 - .008, z0), (x1, y1 - .008, z1), (x0, y1 - .008, z1)], back or m)
    box(x0, x1, y0 + .02, y1, z0, z0 + foot, m); st = (z1 - z0 - foot - side) / rows
    for i in range(rows):
        z = z0 + foot + st * i; box(x0 + side, x1 - side, y0 + .004, y1, z, z + side, m)
        hi = min(st - side - .02, k.get("hmax", .25)); e = x0 + side + (x1 - x0 - 2 * side) * (fill if R.random() < .7 else R.uniform(.6, .9))
        books(x0 + side + .004, e, y0 + .025, z + side, pal, (hi * .74, hi), seed=seed * 31 + i, deep=min(.2, y1 - y0 - .05))
def frame(x0, x1, z0, z1, m, art, y=0, mount=.04, bar=.018, plane="back", at=0):   # a picture on the wall
    if plane == "back":
        box(x0, x1, y - .022, y, z0, z0 + bar, m, .002); box(x0, x1, y - .022, y, z1 - bar, z1, m, .002); box(x0, x0 + bar, y - .022, y, z0, z1, m, .002); box(x1 - bar, x1, y - .022, y, z0, z1, m, .002)
        quad([(x0, y - .008, z0), (x1, y - .008, z0), (x1, y - .008, z1), (x0, y - .008, z1)], mat("mount", (.86, .85, .82), .8)); k = bar + mount
        quad([(x0 + k, y - .0095, z0 + k), (x1 - k, y - .0095, z0 + k), (x1 - k, y - .0095, z1 - k), (x0 + k, y - .0095, z1 - k)], art)
def rug(x0, x1, y0, y1, m, thick=.012, fringe=None):
    o = box(x0, x1, y0, y1, 0, thick, m, .005)
    if fringe:
        out = []; r = random.Random(3); y = y0
        while y < y1: out += [((x0 - .03, y, .004), (.07, .004, .004), r.uniform(-.2, .2), 0, fringe, None), ((x1 + .03, y, .004), (.07, .004, .004), r.uniform(-.2, .2), 0, fringe, None)]; y += .011
        many(out)
    return o
def persian(name, a, b, c, w, d):   # a woven pattern: borders, a field and medallions
    import numpy as np
    H, W = 420, int(420 * w / d); yy, xx = np.mgrid[0:H, 0:W]; e = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy)); A, B, C = (np.array(lin(q)) for q in (a, b, c)); im = np.ones((H, W, 3)) * A
    u, v = (xx - W / 2) / H, (yy - H / 2) / H; s = np.sin
    im[(s(xx * .19) * s(yy * .19) > .62) | ((s(xx * .095 + s(yy * .19) * .8) * s(yy * .095 + s(xx * .19) * .8)) > .8)] = A * .55 + C * .45; im[(s(xx * .19 + 1.57) * s(yy * .19 + 1.57)) > .86] = B
    def flower(cx, cy, k):
        r = np.hypot(u - cx, v - cy) / k; th = np.arctan2(v - cy, u - cx); q = r * (1 + .07 * np.cos(16 * th))
        for lim, col in ((.21, B), (.198, C), (.19, A * .7), (.15, B), (.142, C * .8), (.135, A), (.09, C * .7), (.082, B), (.04, A), (.02, C)): im[q < lim] = col
        im[(q > .1) & (q < .13) & (np.cos(16 * th) > .55)] = C * .75; im[(q > .152) & (q < .188) & (np.cos(24 * th) > .4)] = B * .5 + C * .5
    flower(0, 0, 1.35); [flower(q * W / H * .5 * .93, p * .5 * .9, 1.0) for q in (-1, 1) for p in (-1, 1)]
    for lo, hi, col in ((0, 6, A * .5), (6, 10, C * .8), (10, 14, B), (14, 52, B), (52, 55, C * .8), (55, 60, A * .6), (60, 63, C * .7)): im[(e >= lo) & (e < hi)] = col
    z = (e >= 18) & (e < 48); m = s((xx + yy) * .13) * s((xx - yy) * .13); im[z & (m > .35)] = A; im[z & (m > .62)] = C * .8; im[z & (np.abs(m) < .06)] = C * .5 + B * .5
    im = im * (.8 + .3 * np.random.default_rng(2).random((H, W, 1))) * .9
    i = bpy.data.images.new(name, W, H, float_buffer=True); px = np.ones((H, W, 4), "f4"); px[..., :3] = im; i.pixels.foreach_set(px[::-1].ravel()); i.pack(); return picture(name, i, rough=.95)
def flat_rug(x0, x1, y0, y1, m, thick=.01): box(x0, x1, y0, y1, 0, thick - .001, mat("rugedge", (.2, .1, .08), .9), .003); return quad([(x0, y0, thick), (x1, y0, thick), (x1, y1, thick), (x0, y1, thick)], m)
def leaf_plant(x, y, z=0, height=1.5, n=26, seed=1, pot=None, spread=.5, leaf=(.10, .26), green=(.05, .16, .045), potr=.17, poth=.3):   # big glossy leaves on stems
    r = random.Random(seed); pot = pot or mat("pot", (.72, .69, .64), .5); lathe([(.001, 0), (potr * .72, 0), (potr, poth), (potr * .93, poth), (potr * .9, poth - .04), (.001, poth - .04)], pot, (x, y, z)); cyl(x, y, z + poth - .05, z + poth - .035, potr * .9, mat("soil", (.03, .02, .015), .95))
    g = [mat("leaf%d%s" % (i, green), tuple(c * k for c in green), .35, coat=.25, var=.25, vscale=9) for i, k in enumerate((.7, 1, 1.45))]; st = mat("stem", (.12, .17, .06), .6)
    for i in range(n):
        a = r.uniform(0, 6.283); t = (i + 1) / n; top = z + poth + (height - poth) * (.3 + .7 * t * r.uniform(.85, 1)); out = spread * (1.05 - .6 * t) * r.uniform(.6, 1.1); p0 = Vector((x, y, z + poth - .04)); p2 = Vector((x + math.cos(a) * out, y + math.sin(a) * out * .8, top)); p1 = Vector((x + math.cos(a) * out * .3, y + math.sin(a) * out * .25, z + poth + (top - z - poth) * .65))
        tube([p0, p1, p2], .005 + .003 * (1 - t), st, res=6)
        L = r.uniform(*leaf) * 1.35; W = L * r.uniform(.42, .58); dirn = Vector((math.cos(a), math.sin(a), r.uniform(-.75, .15))).normalized(); sidev = dirn.cross(Vector((0, 0, 1))).normalized(); up = sidev.cross(dirn); v = []; f = []
        for j in range(9):
            s = j / 8; wd = W * math.sin(math.pi * min(1, s * .93 + .05)) ** .8 * .5; c = p2 + dirn * (L * s) - Vector((0, 0, 1)) * (L * .32 * s * s)
            v += [c - sidev * wd + up * wd * .35, c, c + sidev * wd + up * wd * .35]
        for j in range(8): f += [(j * 3, j * 3 + 1, j * 3 + 4, j * 3 + 3), (j * 3 + 1, j * 3 + 2, j * 3 + 5, j * 3 + 4)]
        o = obj("leaf", v, f, r.choice(g), smooth=True); o.modifiers.new("s", "SUBSURF").render_levels = 1
def floor_lamp(x, y, h=1.6, metal=None, cover=None, power=55, r=.21, tall=.3, group="lamp", color=(1, .72, .43)):
    metal = metal or mat("brass", (.55, .38, .16), .28, 1); lathe([(.001, 0), (.15, 0), (.15, .012), (.03, .028), (.012, .04), (.001, .04)], metal, (x, y, 0)); cyl(x, y, .03, h - tall * .6, .011, metal)
    lathe([(r, h - tall), (r * .72, h)], cover or shade("lampshade", (.93, .84, .68), .55), (x, y, 0), 64); lathe([(r * 1.005, h - tall), (r * 1.005, h - tall + .012)], metal, (x, y, 0), 64)
    bulb((x, y, h - tall * .5), power, color, .045, group)
def pendant(x, y, z, top, m, inner=None, r=.17, power=40, color=(1, .74, .45), kind="dome"):   # hangs from the ceiling: z is its rim
    tube([(x, y, z + r), (x, y, top)], .004, mat("cord", (.02, .02, .02), .6), smooth=False)
    prof = {"dome": [(r, 0), (r * .96, r * .28), (r * .78, r * .6), (r * .42, r * .86), (.035, r * .98), (.03, r * 1.2), (.001, r * 1.2)], "cone": [(r, 0), (.05, r * .85), (.04, r * 1.15), (.001, r * 1.15)]}[kind]
    lathe(prof, m, (x, y, z)); lathe([(a * .97, b - .003) for a, b in prof[:-2]], inner or mat("lampinner", (.9, .86, .78), .4), (x, y, z)); lathe([(.001, .0), (.032, .02), (.038, .05), (.02, .09), (.001, .1)], glow("bulbglow", color, 30), (x, y, z + r * .25), 24, group="lamp")
    spot((x, y, z + r * .35), (x, y, 0), power * 6, 125, color, .5, .04); bulb((x, y, z - .02), power * .25, color, .05)

def placed(loc, turn, fn, *a, **k):   # something made around (0, 0), stood somewhere and turned
    before = set(bpy.data.objects); fn(*a, **k); bpy.context.view_layer.update(); M = Matrix.Translation(loc) @ Matrix.Rotation(turn, 4, "Z")
    for o in [o for o in bpy.data.objects if o not in before]:
        if o.parent is None: o.matrix_world = M @ o.matrix_world
def armchair(fabric, legs, w=.82, tight=.0):   # faces minus y
    s = lambda *q, **k: soft(*q, e=k.pop("e", .28), n=22, **k)
    s(w - .3, .62, .2, fabric, (0, -.04, .40)); s(w - .32, .60, .16, fabric, (0, -.07, .53), e=.32); s(w - .22, .22, .66, fabric, (0, .30, .66), (-.16, 0, 0)); s(w - .34, .17, .44, fabric, (0, .18, .74), (-.18, 0, 0), e=.4)
    for q in (-1, 1): s(.17, .74, .46, fabric, (q * (w / 2 - .085), .0, .42)); s(.19, .70, .13, fabric, (q * (w / 2 - .085), -.01, .64), e=.45)
    for x in (-w / 2 + .1, w / 2 - .1):
        for y in (-.28, .3): lathe([(.014, 0), (.024, .24)], legs, (x, y, 0), 16, cap=True)
def chair(m, seat=None, h=.45, back=.84):
    for x in (-.18, .18): tube([(x, -.18, 0), (x, -.17, h)], .014, m, smooth=False); tube([(x, .2, 0), (x, .18, h), (x, .22, back)], .014, m, smooth=False)
    box(-.21, .21, -.21, .2, h, h + .025, seat or m, .01); box(-.2, .2, .195, .215, back - .16, back, seat or m, .008)
def stool(m, seat, h=.68, r=.16):
    for i in range(4): a = i * math.pi / 2 + .78; tube([(math.cos(a) * .2, math.sin(a) * .2, 0), (math.cos(a) * .11, math.sin(a) * .11, h)], .011, m, smooth=False)
    lathe([(.15 , 0), (.155, .012), (.15, .024)], m, (0, 0, h * .33), 32); cyl(0, 0, h, h + .035, r, seat)
def table(w, d, h, m, legs=None, t=.03, leg=.045, inset=.05, round_=False):
    if round_: cyl(0, 0, h - t, h, w / 2, m, 64); cyl(0, 0, .02, h - t, .03, legs or m); lathe([(.001, 0), (.24, 0), (.23, .015), (.03, .04), (.001, .04)], legs or m); return
    box(-w / 2, w / 2, -d / 2, d / 2, h - t, h, m, .006)
    for x in (-1, 1):
        for y in (-1, 1): cx, cy = x * (w / 2 - inset - leg / 2), y * (d / 2 - inset - leg / 2); box(cx - leg / 2, cx + leg / 2, cy - leg / 2, cy + leg / 2, 0, h - t, legs or m, .004)
def words(t, loc, size, m, rot=(math.pi / 2, 0, 0), deep=.008, align="CENTER", font=None, group=None, bev=0):
    c = bpy.data.curves.new("words", "FONT"); c.body = t; c.size = size; c.extrude = deep; c.align_x = align; c.align_y = "CENTER"; c.bevel_depth = bev
    if font: c.font = bpy.data.fonts.load(font, check_existing=True)
    c.materials.append(m); o = bpy.data.objects.new("words", c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if group: o.lightgroup = group
    return o
def candle(x, y, z, h=.12, r=.018, power=2.4, light=True):
    cyl(x, y, z, z + h, r, mat("wax", (.86, .78, .6), .5, sub=.4), 20); lathe([(.001, 0), (.006, .008), (.0075, .018), (.004, .032), (.0005, .046)], glow("flame", (1, .55, .16), 38), (x, y, z + h + .004), 12, group="lamp")
    if light: bulb((x, y, z + h + .03), power, (1, .52, .2), .014)
def globe(x, y, z, r, stand, tex):
    n = 48; v = []; f = []; uvs = []
    for i in range(n // 2 + 1):
        for j in range(n + 1): t, p = math.pi * i / (n // 2), 2 * math.pi * j / n; v.append((r * math.sin(t) * math.cos(p), r * math.sin(t) * math.sin(p), r * math.cos(t))); uvs.append((j / n, 1 - i / (n // 2)))
    for i in range(n // 2):
        for j in range(n): a = i * (n + 1) + j; f.append((a, a + n + 1, a + n + 2, a + 1))
    o = obj("globe", v, f, tex, (x, y, z), (.1, .41, 2.2), smooth=True); l = o.data.uv_layers.new(name="UVMap")
    for q in o.data.loops: l.data[q.index].uv = uvs[q.vertex_index]
    if stand: tube([(x + (r + .02) * math.sin(a) * .9, y, z + (r + .02) * math.cos(a)) for a in [i * math.pi / 10 for i in range(11)]], .008, stand)
    return o
def np_image(n, im):   # (rows from the top, linear light)
    import numpy as np
    if n in bpy.data.images: return bpy.data.images[n]
    h, w = im.shape[:2]; i = bpy.data.images.new(n, w, h, float_buffer=True); px = np.ones((h, w, 4), "f4"); px[..., :3] = im; i.pixels.foreach_set(px[::-1].ravel()); i.pack(); return i
def outlook(name, crop):   # a piece of a photographed sky and street, a little out of focus
    import numpy as np
    from scipy.ndimage import gaussian_filter, zoom
    p = f"{AS}/hdri/{name}.exr"; p = p if os.path.exists(p) else f"{AS}/{name}.hdr"; i = bpy.data.images.load(p, check_existing=True); w, h = i.size; a = np.empty(w * h * 4, "f4"); i.pixels.foreach_get(a); a = np.clip(np.nan_to_num(a.reshape(h, w, 4)[::-1, :, :3], nan=0, posinf=8, neginf=0), 0, 8)
    y0, y1, x0, x1 = int(h * (1 - crop[3])), int(h * (1 - crop[1])), int(w * crop[0]), int(w * crop[2]); a = a[y0:y1, x0:x1]; k = 900 / a.shape[1]; a = np.clip(zoom(a, (k, k, 1), order=1), 0, 8); a = gaussian_filter(a, (k * .8, k * .8, 0)); a = a / max(.2, np.percentile(a, 90)) * .95; return np_image("outlook-" + name, np.minimum(a, 2.2))
def night_city(n="nightcity", w=1400, h=700, seed=4, rain=False, haze=(.012, .016, .035)):   # a city after dark, out of focus
    import numpy as np
    from scipy.ndimage import gaussian_filter
    r = np.random.default_rng(seed); im = np.zeros((h, w, 3)); yy = np.linspace(0, 1, h)[:, None, None]; im += np.array(haze) * (1 + 3.2 * yy ** 2) + np.array((.05, .022, .03)) * yy ** 3
    for layer, (lo, hi, k) in enumerate(((.35, .6, .5), (.2, .52, .8), (.05, .4, 1.1))):
        x = -20
        while x < w:
            bw = int(r.uniform(45, 120)); top = int(h * (1 - r.uniform(lo, hi) - (.12 if layer == 0 else 0))); im[top:, max(0, x):x + bw] = np.array((.006, .008, .016)) * (1.6 - .4 * layer); s = int(r.integers(9, 15)); tone = np.array([(1, .62, .3), (1, .8, .55), (.75, .85, 1), (1, .5, .25)][int(r.integers(4))])
            for yy_ in range(top + 8, h - 4, s):
                for xx_ in range(max(0, x) + 5, min(w, x + bw) - 6, s):
                    if r.random() < .34: im[yy_:yy_ + int(s * .5), xx_:xx_ + int(s * .45)] = tone * r.uniform(.25, 1.3) * k
            if r.random() < .3 and x > 0: c = np.array([(1, .1, .3), (.1, .8, 1), (.9, .2, .9), (1, .5, .1)][int(r.integers(4))]); im[top + 20:top + 90, x + bw // 2:x + bw // 2 + 14] = c * 2.4
            x += bw + int(r.integers(-6, 14))
    im = gaussian_filter(im, (2.2, 2.2, 0)) * .8 + gaussian_filter(im, (12, 12, 0)) * .8
    if rain:
        d = np.zeros((h, w)); 
        for _ in range(2600): cx, cy, q = int(r.integers(w)), int(r.integers(h)), int(r.integers(1, 4)); d[max(0, cy - q):cy + q, max(0, cx - q):cx + q] = r.uniform(.5, 1)
        for _ in range(130): cx, cy, q = int(r.integers(w)), int(r.integers(h)), int(r.integers(40, 170)); d[cy:cy + q, cx:cx + 2] = r.uniform(.3, .8)
        d = gaussian_filter(d, 1.0); sh = np.roll(im, (14, 9), (0, 1)); im = im * (1 - .35 * d[..., None]) + sh * d[..., None] * 1.5 + d[..., None] * .035
    return np_image(n, im)

# ---------- taking the picture ----------
def shoot(name, px=2400, spp=48, out="/tmp/r", light=True, blur=0):
    s = bpy.context.scene; cam = camera(s, px).data; c = s.cycles
    if blur: cam.dof.use_dof = True; cam.dof.focus_distance = D - .3; cam.dof.aperture_fstop = blur
    vl = s.view_layers[0]; vl.cycles.denoising_store_passes = True; vl.update_render_passes(); c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .045; c.use_denoising = False; c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.blur_glossy = 1
    c.use_light_tree = True; s.render.use_persistent_data = False; s.render.threads_mode = "AUTO"
    vl = s.view_layers[0]; vl.use_pass_combined = True; vl.cycles.denoising_store_passes = True
    s.render.image_settings.media_type = "MULTI_LAYER_IMAGE" if hasattr(s.render.image_settings, "media_type") else None
    s.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"; s.render.image_settings.color_depth = "16"
    for o in bpy.data.objects:
        if o.type in ("MESH", "CURVE") and not o.lightgroup: o.lightgroup = "lamp"
    s.render.filepath = f"{out}/{name}.exr"; bpy.ops.render.render(write_still=True)
    if light:   # the light that falls where the bookcases stand, on a plain white board
        quad([(-1.3, -DEEP - .01, 0), (1.3, -DEEP - .01, 0), (1.3, -DEEP - .01, 2.4), (-1.3, -DEEP - .01, 2.4)], mat("board", (.8, .8, .8), 1)); s.render.resolution_x = 320; s.render.resolution_y = round(320 * (HIGH - LOW) / WIDE); c.samples = 64
        s.render.filepath = f"{out}/{name}-light.exr"; bpy.ops.render.render(write_still=True)
