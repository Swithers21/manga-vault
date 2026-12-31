# Where the wall and the floor of the "Your own" room show, behind the furniture: so the app can paint them.
import sys
from kit import *
import rooms as RM
import numpy as np
from PIL import Image
out = sys.argv[1]; s = reset(); RM.own(); em = {k: glow("mask-" + k, c, 1) for k, c in (("wall", (1, 0, 0)), ("floor", (0, 1, 0)), ("rest", (0, 0, 0)))}
for o in list(bpy.data.objects):
    if o.type == "LIGHT": bpy.data.objects.remove(o); continue
    if o.type not in ("MESH", "CURVE"): continue
    ms = [m.name if m else "" for m in o.data.materials]; k = "wall" if o.name.startswith("wall") else "floor" if ms and ms[0].startswith("floor") else "rest"; o.data.materials.clear(); o.data.materials.append(em[k])
air((0, 0, 0), 0); camera(s, 1600); s.cycles.samples = 12; s.cycles.use_denoising = False; s.view_settings.view_transform = "Raw"; s.render.image_settings.file_format = "PNG"; s.render.filepath = "/tmp/r/mask.png"; bpy.ops.render.render(write_still=True)
a = np.asarray(Image.open("/tmp/r/mask.png").convert("RGB")); h, w = a.shape[:2]
for i, k in enumerate(("wall", "floor")):
    m = a[..., i]; r = np.zeros((h, w, 4), "u1"); r[..., 3] = m; im = Image.fromarray(r)
    im.crop((0, 0, w // 2, h)).save(f"{out}/own-{k}-l.webp", quality=60, method=6); im.crop((w // 2, 0, w, h)).save(f"{out}/own-{k}-r.webp", quality=60, method=6)
