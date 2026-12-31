# From a render to the room's pictures: takes the noise out of each kind of light by itself (sky, sun, lamps), mixes them for
# day, evening and night, and prints it all as small webp files. Also the light on the bookcases, to lay over the books.
import ctypes, glob, json, os, sys
import numpy as np
for p in ("/usr/local/lib/libtbb.so.12",): ctypes.CDLL(p, mode=ctypes.RTLD_GLOBAL)
import oidn, OpenEXR
from scipy.ndimage import gaussian_filter
_l = ctypes.CDLL(glob.glob(os.path.dirname(oidn.__file__) + "/lib.linux.x64/libOpenImageDenoise*")[0]); _l.oidnSetFilter1b.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]
from PIL import Image

def load(path):
    out = {}
    for p in OpenEXR.File(path, separate_channels=True).parts:
        n = p.name().split(".", 1)[1]; ch = {k.rsplit(".", 1)[1]: v.pixels for k, v in p.channels.items()}
        out[n] = np.stack([ch[k] for k in (("R", "G", "B") if "R" in ch else ("X", "Y", "Z") if "Y" in ch else sorted(ch))], -1).astype("f4")
    return out
def clean(img, alb, nor):
    d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, "RT"); h, w = img.shape[:2]; img, alb, nor = (np.ascontiguousarray(np.nan_to_num(x[..., :3], posinf=1e3)) for x in (img, alb, nor)); out = np.zeros_like(img)
    for n, x in (("color", img), ("albedo", np.clip(alb, 0, 1)), ("normal", nor), ("output", out)): oidn.SetSharedFilterImage(f, n, x, oidn.FORMAT_FLOAT3, w, h)
    _l.oidnSetFilter1b(f, b"hdr", True)
    oidn.CommitFilter(f); oidn.ExecuteFilter(f); e = oidn.GetDeviceError(d)
    if e and e[0]: print(e)
    oidn.ReleaseFilter(f); oidn.ReleaseDevice(d); return out
M = lambda *c: np.array(c).T
TO2020, FROM2020 = M((.6274, .0691, .0164), (.3293, .9195, .0880), (.0433, .0113, .8956)), M((1.6605, -.1246, -.0182), (-.5876, 1.1329, -.1006), (-.0728, -.0083, 1.1187))
IN, OUT = M((.856627153315983, .137318972929847, .11189821299995), (.0951212405381588, .761241990602591, .0767994186031903), (.0482516061458583, .101439036467562, .811302368396859)), M((1.1271005818144368, -.1413297634984383, -.14132976349843826), (-.11060664309660323, 1.157823702216272, -.11060664309660294), (-.016493938717834573, -.016493938717834257, 1.2519364065950405))
def film(x, punch=1.12, sat=1.18):
    x = np.maximum(x @ TO2020.T @ IN.T, 1e-10); x = np.clip((np.log2(x) + 12.47393) / 16.5, 0, 1); a, b = x * x, x ** 4
    x = 15.5 * b * a - 40.14 * b * x + 31.96 * b - 6.868 * a * x + .4298 * a + .1191 * x - .00232
    l = (x @ np.array([.2126, .7152, .0722]))[..., None]; x = l + sat * (np.maximum(x, 0) ** punch - l)
    x = np.maximum(x @ OUT.T, 0) ** 2.2; x = np.clip(x @ FROM2020.T, 0, 1)
    return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
#         sky               sun              lamps  how bright it ends up  what's out of the window
TIMES = {"day": ((1, 1, 1), (1, 1, 1), .35, .43, (1, 1, 1)), "evening": ((.42, .32, .30), (.62, .37, .19), 1.0, .34, (.55, .32, .23)), "night": ((.026, .034, .058), (.004, .006, .012), 1.0, .265, (.006, .010, .022))}
LUM = np.array([.2126, .7152, .0722], "f4")

def looks():   # (read without starting Blender)
    import ast; t = ast.parse(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "rooms.py")).read()); return next(ast.literal_eval(n.value) for n in t.body if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "LOOK")
def develop(name, src="/tmp/r", out="/tmp/r/out", times=("day", "evening", "night"), q=80, size=None, light_only=False):
    look = looks().get(name, {}); tweak = {}
    if "one" in look: times = ("own",); tweak["own"] = ((1, 1, 1), (1, 1, 1), 1.0, look["one"], (1, 1, 1))
    os.makedirs(out, exist_ok=True); a = load(f"{src}/{name}.exr"); lb = load(f"{src}/{name}-light.exr") if os.path.exists(f"{src}/{name}-light.exr") else None; info = {}
    parts = {k: a["Combined_" + k] if light_only else clean(a["Combined_" + k], a["Denoising Albedo"], a["Denoising Normal"]) for k in ("sky", "sun", "lamp", "view")}
    lp = {k: lb["Combined_" + k] for k in parts} if lb else None; H, W = a["Combined"].shape[:2]
    for t in times:
        sky, sn, lm, goal, vw = tweak.get(t) or TIMES[t]; mix = lambda P: P["view"] * np.array(vw, "f4") + P["sky"] * np.array(sky, "f4") + P["sun"] * np.array(sn, "f4") + P["lamp"] * lm
        im = mix(parts); y = np.maximum(im @ LUM, 1e-5); mid = y[int(H * .1):int(H * .8), int(W * .1):int(W * .9)]
        # exposed for the middle of the room (its typical brightness), as a camera would
        ex = np.exp(np.mean(np.log(mid))) * .6 + np.median(mid) * .4; k = ((goal * look.get("k", 1)) ** 2.2 * 1.15) / ex; pic = film(im * k, sat=1.06 if t == "evening" else 1.18); i = Image.fromarray((np.clip(pic, 0, 1) * 255 + np.random.default_rng(1).random(pic.shape) - .5).clip(0, 255).round().astype("u1"))
        if size: i = i.resize((size, round(size * H / W)), Image.LANCZOS)
        if not light_only: i.save(f"{out}/{name}-{t}.webp", quality=q, method=6)
        if lp:   # on the front of the bookcases: 2.6 m wide, 2.4 m high
            L = mix(lp); h, w = L.shape[:2]; px = w / 9.6; x0, x1 = round((4.8 - 1.2) * px), round((4.8 + 1.2) * px); z = lambda m: round((3.1 - m) * px); L = L[z(2.36):z(.03), x0:x1] * k / .8
            L = gaussian_filter(L, (px * .09, px * .09, 0)); s = film(np.maximum(L, 0) * .8, 1, 1); s = s * .5 + (s @ LUM)[..., None] * .5; s = 1 - (1 - np.clip(s / .9, 0, 1)) * .88   # (your eyes get used to the color of a lamp)
            s8 = Image.fromarray((s * 255).astype("u1")).resize((96, 96), Image.BICUBIC)
            s8.save(f"{out}/{name}-{t}-light.webp", quality=88); info[t] = {"white": [round(float(v), 3) for v in np.median(s.reshape(-1, 3), 0)]}
    return info
if __name__ == "__main__":
    n = sys.argv[1]; print(n, develop(n, times=sys.argv[2].split(",") if len(sys.argv) > 2 else ("day", "evening", "night")), {f: os.path.getsize(f) for f in glob.glob(f"/tmp/r/out/{n}-*")})
