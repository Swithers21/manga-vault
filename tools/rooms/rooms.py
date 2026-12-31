# Every room, one function each. Furniture stands to the left and right; between -1.1 and 1.1 m the wall is kept clear for
# the bookcases (the app makes that part longer when there are more of them).
from kit import *
W = lin
FONTS = "/tmp/as/fonts"; FONT, FONT2 = f"{FONTS}/head.ttf", f"{FONTS}/hand.ttf"

# how each is printed: which times of day it has ("own": one look only), how bright, and how soft the distance is
LOOK = {"bookstore": {"k": 1.32}, "library": {"k": 1.05}, "office": {"k": 1.08}, "cafe": {}, "tatami": {"k": 1.12}, "club": {"k": 1.15}, "cabin": {}, "ink": {"k": 1.38}, "own": {"k": 1.42}, "sakura": {"k": 1.18, "blur": .5},
        "bedroom": {"one": .33}, "rain": {"one": .29}, "arcade": {"one": .34}, "tower": {"one": .31}, "space": {"one": .47}, "sea": {"one": .34}}

def office():
    air((.75, .85, 1), .35)
    paint = mat("paint", W("#6f8a80"), .75, bump=.05, bscale=260); white = mat("white", W("#efece4"), .45, bump=.03, bscale=300)
    oak = wood("oak", W("#7a5230"), W("#c49a68"), .4, coat=.1); black = mat("black", (.02, .02, .022), .4, .6)
    hole = [(-3.95, -2.05, .95, 2.42)]
    shell(4.75, 4.6, 2.78, paint, planks("floor", W("#6d452a"), W("#c08f5e"), .34), white, back=hole, lhole=[(-3.6, -1.2, .3, 2.45)], skirt=(.11, white), crown=(.07, white))
    window("back", 0, *hole[0], white, 3, 2, sill=white); view("back", 0, *hole[0], outlook("park", (.05, .44, .37, .68)), 1.3, (0, 0, 1, 1), away=2.5, grow=1.6)
    window("side", -4.75, *(-3.6, -1.2, .3, 2.45), white, 2, 2)
    area((-3, .5, 1.7), (1.9, 1.5), 190, (.86, .93, 1), (-2.6, -3, .8)); area((-5.2, -2.4, 1.5), (2.4, 2.1), 330, (.86, .93, 1), (0, -2.2, .9)); sun((.86, .42, -.62), 5.2, (1, .86, .66))
    area((0, -5.4, 2.7), (6, 2), 110, (.95, .97, 1), (0, -.5, 1))
    linen = shade("linen", W("#efe9dc"), .45)
    for a, b in ((-4.35, -3.92), (-2.1, -1.7)): drape(a, b, .03, 2.58, -.1, linen, 5, .035, seed=int(a * 10))
    tube([(-4.45, -.1, 2.6), (-1.6, -.1, 2.6)], .012, mat("brass", (.55, .38, .16), .28, 1), smooth=False)
    # the desk
    box(-3.75, -1.85, -.98, -.24, .72, .75, oak, .006)
    for x in (-3.68, -1.92):
        for y in (-.92, -.3): tube([(x, y, 0), (x, y, .72)], .016, black, smooth=False)
        tube([(x, -.92, .04), (x, -.3, .04)], .012, black, smooth=False)
    box(-2.42, -1.98, -.92, -.3, .55, .715, oak, .004); box(-2.36, -2.04, -.93, -.92, .615, .625, black, .001)
    box(-3.28, -2.52, -.46, -.43, .90, 1.34, black, .008); quad([(-3.265, -.4615, .915), (-2.535, -.4615, .915), (-2.535, -.4615, 1.325), (-3.265, -.4615, 1.325)], glow("screen", (.35, .5, .62), .7), "lamp"); box(-2.95, -2.85, -.45, -.4, .75, .92, black, .004); box(-3.05, -2.75, -.52, -.34, .75, .76, black, .004)
    box(-3.1, -2.68, -.80, -.67, .75, .768, mat("keys", (.75, .75, .74), .5), .005); soft(.065, .11, .035, mat("keys", (.75, .75, .74), .5), (-2.55, -.73, .765), e=.8)
    glb("DiffuseTransmissionTeacup", (-3.42, -.72, .75), height=.075, rot=.6)
    stack(-2.12, -.55, .75, 6, "manga", seed=5); z = stack(-3.55, -.45, .75, 4, "pale", (.15, .21), seed=8); leaf_plant(-3.55, -.45, z, .27, 12, 4, mat("potw", (.8, .78, .72), .4), .11, (.035, .07), potr=.045, poth=.08)
    # its lamp
    lx, ly = -2.22, -.62; lathe([(.001, 0), (.075, 0), (.07, .02), (.001, .022)], black, (lx + .1, ly + .22, .75)); tube([(lx + .1, ly + .22, .76), (lx + .16, ly + .2, 1.08), (lx + .0, ly + .1, 1.24)], .007, black); lathe([(.07, 0), (.045, .08), (.018, .11), (.001, .11)], black, (lx, ly + .1, 1.16)); spot((lx, ly + .1, 1.2), (lx - .08, ly - .1, .75), 22, 110); 
    glb("SheenChair", (-2.85, -1.55, 0), height=.86, rot=math.pi * .93)
    flat_rug(-3.9, -1.35, -2.7, -.55, persian("rugtex", "#7a3a30", "#2b3a45", "#b9a27c", 2.5, 2.1))
    leaf_plant(-1.42, -.42, 0, 1.35, 24, 9, mat("terracotta", W("#b5653f"), .8, bump=.2), .34)
    frame(-1.72, -1.24, 1.62, 2.26, black, picture("p1", art("hills"), rough=.4))
    # the reading corner
    glb("SheenWoodLeatherSofa", (2.55, -.62, 0), width=1.75, rot=0); soft(.42, .16, .42, mat("cush", W("#c98a3a"), .9, sheen=.5, bump=.2, bscale=500), (2.05, -.52, .62), (-.3, .1, .15)); 
    floor_lamp(3.75, -.42, 1.62, black, shade("lampshade", W("#efe2c4"), .55), 60)
    frame(1.95, 2.55, 1.42, 2.2, oak, picture("p2", art("wave"), rough=.4)); frame(2.68, 3.28, 1.42, 2.2, oak, picture("p3", art("sun"), rough=.4))
    box(3.5, 4.0, -.75, -.3, .40, .43, oak, .006) if False else None
    leaf_plant(4.2, -.75, 0, 1.75, 30, 21, mat("basket", W("#a07a4a"), .9, bump=.8, bscale=90), .42, potr=.2, poth=.34)
    rug(1.45, 3.9, -2.4, -.75, mat("wool", W("#d9d0bf"), .95, sheen=.4, bump=.9, bscale=160), .02)
    stack(1.72, -1.5, .02, 5, "manga", seed=12)

def bookstore():
    air((1, .97, .92), .25)
    white = mat("white", W("#ece7dc"), .6, bump=.04, bscale=250); oak = wood("oak", W("#8a6238"), W("#cfa878"), .42, coat=.08); black = mat("black", (.018, .018, .02), .42, .5); red = mat("red", W("#b03024"), .45, coat=.3)
    shell(4.9, 4.9, 3.0, white, planks("floor", W("#8a6540"), W("#cfa97a"), .3), white, lhole=[(-4.6, -.9, .35, 2.6)], skirt=(.10, oak))
    window("side", -4.9, -4.6, -.9, .35, 2.6, black, 3, 1); view("side", -4.9, -4.6, -.9, .35, 2.6, outlook("city", (.1, .40, .4, .62)), 1.4, (0, 0, 1, 1), away=2.5)
    area((-5.3, -2.7, 1.5), (3.4, 2.1), 420, (.93, .96, 1), (0, -2, .9)); sun((.9, .32, -.5), 4, (1, .86, .68)); area((0, -4.6, 2.9), (7, 2.4), 420, (1, .97, .93), (0, -.6, .9))
    for i, (a, b) in enumerate(((-4.85, -3.68), (-3.66, -2.49), (-2.47, -1.30), (1.30, 2.47), (2.49, 3.66), (3.68, 4.85))):
        bookcase(a, b, -.34, -.01, 2.12, 7, oak, "manga", seed=11 + i, h=(.17, .2), hmax=.2, fill=1); box(a, b, -.36, -.01, 2.12, 2.36, red if i in (1, 4) else black, .004)
        words(["SHONEN", "NEW THIS WEEK", "HORROR", "SEINEN", "LIGHT NOVELS", "OMNIBUS"][i], ((a + b) / 2, -.365, 2.24), .115, mat("cream", W("#f5eddc"), .5), font=FONT)
    for x in (-3.0, 3.0): pendant(x, -2.0, 2.02, 3.0, black, r=.2, power=60)
    tube([(-4.9, -2.1, 2.92), (4.9, -2.1, 2.92)], .02, black, smooth=False)
    for x in (-4, -2.6, -1.3, 1.3, 2.6, 4): lathe([(.05, 0), (.05, .15), (.001, .15)], black, (x, -2.05, 2.76), 24, (.75, 0, 0)); spot((x, -2.0, 2.76), (x * 1.02, -.2, 1.2), 95, 62, (1, .84, .62))
    def tbl(seed, w=1.5):
        table(w, .85, .72, oak, black, leg=.04); table(w - .5, .4, .86, oak, None); r = random.Random(seed)
        for i in range(int(w / .2)):
            for y in (-.31, .31): stack(-w / 2 + .13 + i * .2, y, .72, r.randint(3, 9), "manga", (.127, .19) if 0 else (.19, .127), (.017, .02), seed * 9 + i * 2 + (y > 0), .05)
        for i in range(int((w - .5) / .15)): stack(-w / 2 + .36 + i * .15, 0, .86, r.randint(3, 8), "manga", (.19, .127), (.017, .02), seed * 5 + i, .06)
    placed((-3.0, -2.05, 0), .12, tbl, 3); placed((3.05, -2.0, 0), -.1, tbl, 8)
    leaf_plant(-4.45, -.85, 0, 1.6, 24, 4, black, .36); leaf_plant(4.4, -.9, 0, 1.45, 22, 14, mat("terracotta", W("#b5653f"), .8, bump=.2), .34)

def library():
    air((.8, .85, 1), .12)
    green = mat("green", W("#1f3d33"), .7, bump=.05, bscale=240); wal = wood("walnut", W("#2c160c"), W("#6d4025"), .36, "z", coat=.2); walx = wood("walnutx", W("#2c160c"), W("#6d4025"), .36, "x", coat=.2); brass = mat("brass", (.6, .42, .17), .25, 1); cream = mat("ceil", W("#d8ccb4"), .7)
    hole = [(-4.25, -3.15, .75, 2.95)]; shell(4.8, 4.8, 3.35, green, planks("floor", W("#3f2212"), W("#8a5630"), .27, 1.1, .11, coat=.35), cream, back=hole, lhole=[(-3.9, -2.3, .75, 2.95), (-1.9, -.6, .75, 2.95)], skirt=(.16, walx), crown=(.18, walx))
    # wainscot
    box(-3.05, 4.8, -.02, 0, .16, 1.02, walx, .003); box(-4.8, -4.35, -.02, 0, .16, .7, walx, .003); box(-3.08, 4.8, -.05, 0, 1.02, 1.07, walx, .008)
    x = -2.98
    while x < 4.7:
        box(x, x + .5, -.034, -.018, .26, .93, wal, .008); box(x + .05, x + .45, -.043, -.03, .32, .87, walx, .01); x += .58
    window("back", 0, *hole[0], walx, 2, 5, .022, .07, sill=walx); view("back", 0, *hole[0], outlook("forest", (.55, .42, .7, .72)), 1.1, (0, 0, 1, 1), away=2.5, grow=1.4)
    for a, b in ((-3.9, -2.3), (-1.9, -.6)): window("side", -4.8, a, b, .75, 2.95, walx, 2, 5, .022, .07)
    area((-3.7, .5, 1.9), (1.1, 2.1), 150, (.9, .95, 1), (-3.2, -3, .6)); area((-5.2, -3.1, 1.9), (1.6, 2.2), 330, (.9, .95, 1), (0, -2, .7)); area((-5.2, -1.25, 1.9), (1.3, 2.2), 260, (.9, .95, 1), (0, -1.4, .7)); sun((.88, .22, -.55), 5, (1, .82, .58)); area((.5, -5, 3.1), (6, 2), 95, (1, .93, .82), (0, -.5, 1))
    vel = mat("velvet", W("#5a1f22"), .85, sheen=1, bump=.05)
    for a, b in ((-4.72, -4.25), (-3.16, -2.72)): drape(a, b, .02, 3.1, -.13, vel, 4, .05, seed=int(-a * 10))
    tube([(-4.78, -.13, 3.12), (-2.66, -.13, 3.12)], .02, brass, smooth=False)
    bookcase(1.36, 3.02, -.36, 0, 2.9, 8, walx, "old", seed=5, hmax=.27, foot=.16, side=.03); bookcase(3.04, 4.7, -.36, 0, 2.9, 8, walx, "old", seed=9, hmax=.27, foot=.16, side=.03); box(1.32, 4.76, -.41, 0, 2.9, 3.0, walx, .012)
    # the ladder on its rail
    tube([(1.36, -.43, 2.62), (4.72, -.43, 2.62)], .014, brass, smooth=False)
    for q in (2.72, 3.14): tube([(q, -1.02, 0), (q, -.46, 2.66)], .021, wal, smooth=False)
    for i in range(9): t = (i + .8) / 9.4; tube([(2.72, -1.02 + .56 * t, 2.66 * t), (3.14, -1.02 + .56 * t, 2.66 * t)], .015, walx, smooth=False)
    glb("SheenWoodLeatherSofa", (-2.35, -1.0, 0), width=1.75, rot=.22) ; table_ = placed((-1.32, -.62, 0), 0, table, .44, .44, .58, walx, walx, .025, .03, .02)
    # a banker's lamp
    lathe([(.001, 0), (.085, 0), (.08, .02), (.012, .035), (.01, .3), (.001, .3)], brass, (-1.32, -.6, .58)); placed((-1.32, -.66, .9), 0, lambda: lathe([(.075, -.13), (.085, -.11), (.085, .11), (.075, .13)], mat("bank", (.01, .16, .07), .12, trans=.0, coat=1, emit=(.02, .5, .2), strength=.35), (0, 0, 0), 32, (0, math.pi / 2, 0))); spot((-1.32, -.66, .9), (-1.32, -.66, 0), 26, 130); bulb((-1.32, -.72, .84), 9)
    floor_lamp(-3.55, -.6, 1.7, brass, shade("lampshade", W("#e2c792"), .5), 75, .24)
    tex = picture("earth", f"{AS}/earth.jpg", rough=.4, tint=(.95, .8, .55)); globe(4.05, -1.35, .82, .27, brass, tex)
    for i in range(3): a = i * 2.09 + .4; tube([(4.05 + .27 * math.cos(a), -1.35 + .27 * math.sin(a), 0), (4.05 + .1 * math.cos(a), -1.35 + .1 * math.sin(a), .5)], .018, wal, smooth=False)
    lathe([(.001, .46), (.12, .46), (.05, .5), (.02, .53), (.001, .53)], walx, (4.05, -1.35, 0))
    flat_rug(-3.9, -.95, -2.75, -.5, persian("rugtex", "#64241f", "#1d2a35", "#a98a55", 2.95, 2.25)); stack(-1.36, -.75, .58, 2, "old", (.14, .2), seed=3); stack(-1.9, -1.85, .012, 5, "old", (.16, .23), (.025, .045), 7)
    for x in (1.75, 2.62, 3.5, 4.35): spot((x, -.95, 3.25), (x, -.25, 1.3), 90, 78, (1, .78, .5)); lathe([(.045, 0), (.045, .12), (.001, .12)], brass, (x, -.95, 3.22), 20)
    for x in (-1.28, 1.24): tube([(x, 0, 1.95), (x, -.12, 1.93), (x, -.13, 2.0)], .01, brass); lathe([(.075, 0), (.05, .13)], shade("sconce", W("#f1ddb0"), .55), (x, -.13, 1.99)); bulb((x, -.13, 2.05), 20)
    area((0, -2.2, 3.3), (2.4, .4), 40, (1, .8, .55), (0, -.3, 1), group="lamp")
    frame(-2.62, -1.9, 1.62, 2.36, brass, picture("map", art("map"), rough=.6), mount=.02, bar=.03)

def bedroom():
    air((.3, .38, .8), .1)
    wallm = mat("paint", W("#6d6a8c"), .8, bump=.05, bscale=250); white = mat("white", W("#e4e0ea"), .5); birch = wood("birch", W("#b08a5f"), W("#e0c19a"), .45, coat=.05); black = mat("black", (.02, .02, .025), .5)
    hole = [(-4.3, -2.5, 1.02, 2.4)]; shell(4.7, 4.7, 2.7, wallm, planks("floor", W("#7b5a40"), W("#b98f66"), .4), white, back=hole, skirt=(.09, white))
    window("back", 0, *hole[0], white, 2, 1, sill=white); view("back", 0, *hole[0], night_city(), 1.5, (.05, .1, .75, .8), away=1.6, grow=.8, group="lamp"); area((-3.4, .4, 1.7), (1.7, 1.3), 26, (.35, .5, 1), (-2, -3, .5), group="lamp"); area((0, -5, 2.5), (6, 2), 20, (.55, .55, 1), (0, -.5, 1), group="lamp"); area((1.5, -4.5, 2.5), (3, 2), 26, (1, .75, .5), (1, -.5, 1), group="lamp")
    lin_ = mat("sheet", W("#d9d6e2"), .9, sheen=.3, bump=.15, bscale=30); quilt = mat("quilt", W("#35406b"), .9, sheen=.4, bump=.25, bscale=14)
    box(-4.45, -2.35, -.08, -.03, .0, .98, birch, .02); box(-4.42, -2.38, -2.2, -.08, .16, .32, birch, .015); soft(1.98, 2.1, .3, lin_, (-3.4, -1.14, .44), e=.12); soft(2.12, 1.5, .24, quilt, (-3.4, -1.5, .53), e=.16, seed=4); soft(2.14, .34, .1, lin_, (-3.4, -.83, .64), e=.25)
    for x, c in ((-3.9, lin_), (-2.92, lin_)): soft(.78, .3, .46, c, (x, -.3, .78), (-.42, 0, 0), e=.45)
    soft(.46, .2, .42, mat("cush", W("#e0a13a"), .9, sheen=.5), (-3.4, -.5, .78), (-.35, .2, .1), e=.42)
    for x in (-2.05, ): box(x - .24, x + .24, -.5, -.06, .1, .52, birch, .012); box(x - .21, x + .21, -.505, -.5, .33, .49, white, .004); lathe([(.001, 0), (.06, 0), (.075, .06), (.05, .16), (.012, .2), (.012, .25), (.001, .25)], mat("ceramic", W("#c9b6d8"), .3, coat=.6), (x, -.27, .52)); lathe([(.15, .0), (.1, .19)], shade("lampshade", W("#f3dcb4"), .55), (x, -.27, .74)); bulb((x, -.27, .84), 34, (1, .68, .38)); stack(x - .1, -.4, .52, 3, "manga", seed=4)
    # string lights right across the wall
    P = lambda x: 2.46 - .16 * abs(math.sin((x + 4.7) * math.pi / 1.175)); xs = [-4.7 + i * .098 for i in range(97)]; tube([(x, -.03, P(x)) for x in xs], .0025, black, res=2)
    for i, x in enumerate(xs[1::2]): lathe([(.001, 0), (.011, .008), (.014, .022), (.008, .038), (.001, .042)], glow("fairy", (1, .62, .26), 26), (x, -.035, P(x) - .045), 10, group="lamp")
    for i in range(12): bulb((-4.3 + i * .78, -.12, 2.3), 2.6, (1, .62, .3), .02)
    box(1.55, 2.95, -.55, -.06, .72, .75, birch, .008)
    for x in (1.6, 2.9): box(x - .02, x + .02, -.52, -.08, 0, .72, birch, .004)
    box(1.82, 2.46, -.2, -.17, .84, 1.22, black, .008); quad([(1.835, -.2015, .855), (2.445, -.2015, .855), (2.445, -.2015, 1.205), (1.835, -.2015, 1.205)], picture("scr", art("sun"), 1.6, crop=(0, .3, 1, .9)), "lamp"); area((2.14, -.24, 1.03), (.5, .3), 5, (1, .75, .4), (2.14, -2, .8), group="lamp"); box(2.08, 2.2, -.2, -.14, .75, .86, black)
    glb("BoomBox", (2.72, -.3, .75), height=.17, rot=-.2); placed((2.2, -1.05, 0), math.pi + .3, chair, birch, None); 
    box(1.5, 3.0, -.24, -.02, 1.62, 1.645, birch, .004); books(1.54, 2.5, -.2, 1.645, "manga", (.18, .2), (.016, .02), .13, 6); leaf_plant(2.76, -.13, 1.645, .24, 12, 5, mat("potw", (.8, .78, .75), .4), .1, (.03, .06), potr=.05, poth=.08)
    frame(3.3, 3.82, 1.2, 1.92, black, picture("p1", art("hills"), rough=.4)); frame(3.92, 4.4, 1.36, 2.02, birch, picture("p2", art("ink"), rough=.4)); leaf_plant(4.05, -.55, 0, 1.5, 24, 8, mat("basket", W("#a07a4a"), .9, bump=.8, bscale=90), .38)
    rug(-2.4, 2.9, -2.6, -.95, mat("shag", W("#cfc6d6"), 1, sheen=.6, bump=1, bscale=120), .03); glb("SpecularSilkPouf", (1.45, -1.75, .03), width=.62)

def cafe():
    air((1, .9, .8), .1)
    bk = blocks("brick", W("#7d4a39"), W("#4d2c24"), W("#8a7f74"), .215, .072, .009, var=.4); dark = wood("dark", W("#1f120b"), W("#54341f"), .38, "x", coat=.2); black = mat("black", (.018, .018, .02), .4, .5); steel = mat("steel", (.62, .63, .65), .22, 1); white = mat("white", W("#e9e2d4"), .5); brass = mat("brass", (.6, .42, .17), .25, 1); tile = blocks("tile", W("#1f4a48"), W("#163835"), W("#c9c2b2"), .15, .075, .004, .12, .25, 0, var=.06)
    shell(4.8, 4.8, 3.05, bk, planks("floor", W("#3b2416"), W("#80553a"), .32), mat("ceil", W("#2b2523"), .8), rhole=[(-4.2, -.8, .55, 2.6)], skirt=(.12, dark))
    window("side", 4.8, -4.2, -.8, .55, 2.6, black, 3, 2); view("side", 4.8, -4.2, -.8, .55, 2.6, outlook("pedestrian_overpass_1k", (.3, .42, .6, .62)), 1.2, (0, 0, 1, 1), away=2.5); area((5.2, -2.5, 1.6), (3.2, 2), 360, (.95, .96, 1), (0, -2, .8)); sun((-.9, .25, -.42), 4.6, (1, .8, .55)); area((0, -4.8, 2.9), (6, 2), 75, (1, .9, .78), (0, -.5, 1))
    # the counter and what's on it
    box(-4.8, -1.75, -1.35, -.72, 0, 1.0, dark, .006); quad([(-4.8, -1.352, .14), (-1.752, -1.352, .14), (-1.752, -1.352, .98), (-4.8, -1.352, .98)], tile); box(-4.82, -1.7, -1.42, -.66, 1.0, 1.045, wood("top", W("#6b4527"), W("#b98a58"), .3, "x", coat=.4), .008)
    placed((-3.35, -1.0, 1.045), 0, lambda: (box(-.42, .42, -.22, .24, .05, .42, steel, .03), box(-.38, .38, -.3, -.2, .28, .40, black, .015), [cyl(q, -.27, .21, .285, .032, steel) for q in (-.2, .2)], [tube([(q, -.28, .22), (q, -.42, .2)], .012, black) for q in (-.2, .2)], box(-.36, .36, -.32, .0, .02, .05, black, .005), [lathe([(.025, 0), (.036, .05), (.034, .052), (.02, .004)], white, (-.3 + i * .085, .06 + (i % 2) * .08, .42), 20) for i in range(8)]))
    lathe([(.001, 0), (.09, 0), (.1, .02), (.06, .05), (.07, .3), (.12, .33), (.12, .5), (.1, .52), (.001, .52)], black, (-2.62, -1.0, 1.045)); lathe([(.1, .0), (.13, .2), (.13, .21)], glassy("jar"), (-2.62, -1.0, 1.565))
    placed((-2.12, -1.02, 1.045), 0, lambda: (lathe([(.001, 0), (.15, 0), (.15, .012), (.001, .012)], wood("board", W("#6b4527"), W("#b98a58"), .4)), lathe([(.145, .012), (.14, .12), (.09, .18), (.02, .2), (.02, .22), (.001, .23)], glassy("jar")), [soft(.07, .07, .05, mat("bun", W("#b5712f"), .6, bump=.3, bscale=60), (.06 * math.cos(i * 1.26), .06 * math.sin(i * 1.26), .04), e=.7, n=12) for i in range(5)]))
    for z in (1.62, 2.02):
        box(-4.6, -1.95, -.26, -.02, z, z + .03, dark, .004); r = random.Random(int(z * 10)); x = -4.5
        while x < -2.05:
            k = r.random()
            if k < .55: lathe([(.026, 0), (.04, .075), (.038, .077), (.022, .006), (.001, .006)], mat("mug%d" % r.randint(0, 2), W(["#e9e2d4", "#c98a4a", "#35605c"][r.randint(0, 2)]), .35, coat=.4), (x, -.14, z + .03), 20); x += .1
            elif k < .85: h = r.uniform(.16, .24); lathe([(.045, 0), (.05, .01), (.05, h), (.03, h + .02), (.001, h + .02)], mat("tin%d" % r.randint(0, 2), W(["#b03a2a", "#d6a740", "#2d4a5a"][r.randint(0, 2)]), .4), (x + .01, -.14, z + .03), 24); x += .14
            else: leaf_plant(x + .05, -.14, z + .03, .22, 9, r.randint(0, 99), mat("potw", (.8, .78, .75), .4), .09, (.03, .055), potr=.045, poth=.075); x += .2
    chalk = mat("chalk", W("#1b2220"), .9); box(-4.35, -3.0, -.05, -.02, 2.2, 2.86, dark, .006); quad([(-4.31, -.053, 2.24), (-3.04, -.053, 2.24), (-3.04, -.053, 2.82), (-4.31, -.053, 2.82)], chalk); ink = mat("chalkink", (.82, .8, .74), 1)
    words("COFFEE + MANGA", (-3.675, -.056, 2.72), .1, ink, font=FONT, deep=.0005)
    for i, t in enumerate(("Drip  3.50", "Latte  4.75", "Melon soda  4.25")): words(t, (-3.675, -.056, 2.58 - i * .115), .085, ink, font=FONT2, deep=.0005)
    for x in (-3.9, -3.0, -2.1): pendant(x, -1.05, 1.98, 3.05, mat("enamel", W("#1f4a48"), .25, coat=.8), r=.15, power=36)
    for x in (2.3, 3.75): pendant(x, -1.2, 1.72, 3.05, mat("enamel2", W("#a8402c"), .25, coat=.8), r=.17, power=42)
    for x in (-3.7, -2.95, -2.2): placed((x, -1.75, 0), 0, stool, black, dark, .72)
    for x, s in ((2.3, 3), (3.75, 6)):
        placed((x, -1.2, 0), 0, table, .72, .7, .74, dark, black, round_=True); glb("DiffuseTransmissionTeacup", (x - .15, -1.3, .74), height=.075, rot=s); stack(x + .14, -1.1, .74, s, "manga", seed=s); candle(x - .02, -1.05, .74, .06, .03, 1.2)
    placed((1.72, -1.15, 0), -1.35, chair, black, dark); placed((3.03, -1.3, 0), 1.45, chair, black, dark); placed((4.3, -1.1, 0), 1.5, chair, black, dark)
    neon("Read more manga", (3.0, -.04, 2.5), .23, (1, .32, .2)); leaf_plant(1.42, -.42, 0, 1.3, 22, 17, black, .3); leaf_plant(4.45, -.45, 0, 1.7, 26, 27, mat("basket", W("#a07a4a"), .9, bump=.8, bscale=90), .4)

def neon(t, loc, size, color, font=None, back=True):
    words(t, loc, size, glow("neon" + t, color, 9), font=font or FONT2, deep=.004, bev=.004, group="lamp"); n = len(t) * size * .27
    for i in range(5): bulb((loc[0] - n + n * i / 2, loc[1] - .12, loc[2]), 3.2 * size / .24, color, .05)

def tatami():
    air((.9, .95, 1), .25)
    plaster = mat("plaster", W("#cbbb93"), .92, bump=.35, bscale=90); hin = wood("hinoki", W("#8a6238"), W("#caa06c"), .5, "x"); hinz = wood("hinokiz", W("#8a6238"), W("#caa06c"), .5, "z"); dk = wood("dk", W("#2b190f"), W("#5c3a22"), .45, "x"); black = mat("lacquer", (.012, .01, .01), .15, coat=1); paper = shade("shoji", W("#f6f0df"), .6)
    mat_ = mat("igusa", W("#a9a76a"), .85, var=.08, vscale=6); nt = mat_.node_tree; w = nt.nodes.new("ShaderNodeTexWave"); w.bands_direction = "Y"; w.inputs["Scale"].default_value = 95; w.inputs["Distortion"].default_value = .3; tc = nt.nodes.new("ShaderNodeTexCoord"); bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .35; bp.inputs["Distance"].default_value = .002; nt.links.new(tc.outputs["Object"], w.inputs["Vector"]); nt.links.new(w.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])
    hole = [(-4.55, -1.45, .06, 2.05)]; shell(4.7, 4.7, 2.75, plaster, mat("under", (.1, .08, .04), .9), wood("ceil", W("#7a5530"), W("#b8905c"), .6, "x"), back=hole)
    edge = mat("heri", W("#22332a"), .8)
    for i, y in enumerate((-.92, -1.84, -2.76, -3.68, -4.6)):
        for x in ((-4.7, -2.86), (-2.84, -1.0), (-.98, .98), (1.0, 2.84), (2.86, 4.7)): box(x[0], x[1], y + .004, y + .914, -.03, .004, mat_, .002); box(x[0], x[1], y + .004, y + .034, -.029, .0052, edge, 0); box(x[0], x[1], y + .884, y + .914, -.029, .0052, edge, 0)
    for z in (2.1, 2.36): box(-4.7, 4.7, -.045, 0, z, z + .07, hin, .004)
    box(-4.7, 4.7, -.03, 0, 0, .06, hin, .003)
    for x in (-4.6, -1.36, 1.36, 4.6): box(x - .055, x + .055, -.07, .02, 0, 2.75, hinz, .006)
    for y in (-.6, -1.5, -2.4): box(-4.7, 4.7, y - .03, y + .03, 2.69, 2.75, dk, .004)
    for i in range(4):   # sliding paper screens
        a = -4.53 + i * .765; b = a + .765; y = .03 + (i % 2) * .045; f = .034
        for q in ((a, a + f), (b - f, b)): box(q[0], q[1], y - .015, y + .015, .06, 2.05, hinz, .003)
        for z in (.06, .52, 2.05 - f): box(a, b, y - .015, y + .015, z, z + f, hin, .003)
        for k in range(1, 4): box(a + (b - a) * k / 4 - .005, a + (b - a) * k / 4 + .005, y - .008, y + .008, .55, 2.03, hinz, 0)
        for k in range(1, 7): z = .55 + k * .211; box(a, b, y - .008, y + .008, z - .005, z + .005, hin, 0)
        quad([(a, y + .012, .55), (b, y + .012, .55), (b, y + .012, 2.03), (a, y + .012, 2.03)], paper, "sky"); box(a + f, b - f, y - .004, y + .006, .09, .52, hin, .002)
    area((-3, 1.0, 1.4), (3.4, 2), 620, (.97, .98, 1), (-3, -3, .8)); sun((.35, -.8, -.42), 7, (1, .85, .62)); area((0, -5, 2.6), (6, 2), 130, (1, .97, .92), (0, -.5, .8))
    # the alcove, with its scroll
    box(1.42, 3.3, -.62, 0, .0, .11, dk, .008); box(3.3, 3.42, -.62, 0, 0, 2.36, hinz, .02); quad([(1.42, -.006, .11), (3.3, -.006, .11), (3.3, -.006, 2.1), (1.42, -.006, 2.1)], mat("tokowall", W("#7f8a6a"), .95, bump=.4, bscale=80))
    box(2.06, 2.66, -.02, -.012, .72, 2.0, mat("silk", W("#a3956f"), .8), 0); quad([(2.13, -.022, .95), (2.59, -.022, .95), (2.59, -.022, 1.78), (2.13, -.022, 1.78)], picture("scroll", art("ink"), rough=.9))
    for z in (.72, 2.0): tube([(2.03, -.025, z), (2.69, -.025, z)], .014, dk, smooth=False)
    bonsai(2.95, -.33, .11); lathe([(.001, 0), (.05, 0), (.08, .08), (.06, .17), (.028, .22), (.034, .25), (.03, .25), (.001, .2)], mat("vase", W("#39546b"), .25, coat=.7), (1.72, -.32, .11)); tube([(1.72, -.32, .3), (1.76, -.33, .6), (1.9, -.3, .86)], .005, dk); blossoms([(1.72 + .18 * random.Random(i).random() ** .8, -.32 + .06 * (random.Random(i + 50).random() - .5), .42 + .46 * random.Random(i + 9).random()) for i in range(46)], .014, "#f3c9d2")
    placed((-2.85, -2.05, 0), .0, table, 1.3, .85, .34, black, black, .035, .06, .03); tea = mat("tea", W("#33453b"), .35, coat=.5); lathe([(.001, 0), (.06, 0), (.085, .05), (.07, .1), (.03, .115), (.001, .13)], tea, (-2.95, -2.02, .34)); tube([(-2.87, -2.02, .39), (-2.81, -2.02, .42), (-2.785, -2.02, .45)], .009, tea)
    for x, y in ((-2.55, -2.2), (-3.35, -1.9)): lathe([(.018, 0), (.032, .03), (.034, .065), (.03, .065), (.015, .01), (.001, .01)], tea, (x, y, .34), 24)
    stack(-2.4, -1.85, .34, 4, "manga", seed=3)
    for x, y, c in ((-2.85, -1.28, "#7a2f35"), (-3.95, -2.05, "#2f4a63"), (-1.75, -2.1, "#2f4a63")): soft(.56, .56, .1, mat("zabu" + c, W(c), .85, sheen=.5, bump=.1), (x, y, .05), (0, 0, .06), e=.22)
    # a paper lamp
    for q in range(4): a = q * math.pi / 2 + .785; tube([(4.05 + .15 * math.cos(a), -.62 + .15 * math.sin(a), 0), (4.05 + .15 * math.cos(a), -.62 + .15 * math.sin(a), .82)], .009, dk, smooth=False)
    placed((4.05, -.62, 0), 0, lambda: box(-.1, .1, -.1, .1, .12, .8, shade("andon", W("#f8e6c0"), .6), 0)); bulb((4.05, -.62, .45), 34, (1, .7, .38), .05)

def blossoms(points, r, color, var=.12, seed=1):   # small five-petal flowers, all one mesh
    rnd = random.Random(seed); v = []; f = []; c = lin(color); cols = []
    for p in points:
        n = Vector((rnd.uniform(-1, 1), rnd.uniform(-1.4, .3), rnd.uniform(-.8, 1))).normalized(); t = n.orthogonal().normalized(); b = n.cross(t); q = r * rnd.uniform(.7, 1.25); k = rnd.uniform(1 - var, 1 + var); o = Vector(p); s0 = rnd.uniform(0, 6)
        for i in range(5):
            a = s0 + i * 1.2566; m = len(v); d = t * math.cos(a) + b * math.sin(a); e = t * -math.sin(a) + b * math.cos(a)
            v += [o, o + d * q * .6 + e * q * .42 + n * q * .15, o + d * q * 1.05 + n * q * .25, o + d * q * .6 - e * q * .42 + n * q * .15]; f.append((m, m + 1, m + 2, m + 3)); cols.append(tuple(min(1, x * k) for x in c))
    o = obj("blossoms", v, f, petal()); a = o.data.color_attributes.new("Col", "FLOAT_COLOR", "CORNER"); buf = []
    for x in cols: buf += [*x, 1] * 4
    a.data.foreach_set("color", buf); return o
def petal():
    m = bpy.data.materials.get("petal")
    if not m:
        m = bpy.data.materials.new("petal"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"; d = nt.nodes.new("ShaderNodeBsdfDiffuse"); t = nt.nodes.new("ShaderNodeBsdfTranslucent"); x = nt.nodes.new("ShaderNodeMixShader"); o = nt.nodes.new("ShaderNodeOutputMaterial"); x.inputs[0].default_value = .4
        for q in (d, t): nt.links.new(a.outputs[0], q.inputs["Color"])
        nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs["Surface"])
    return m
def bonsai(x, y, z, k=1):
    r = random.Random(5); bark = mat("bark", W("#4a3626"), .9, bump=.8, bscale=60); box(x - .17 * k, x + .17 * k, y - .1 * k, y + .1 * k, z, z + .07 * k, mat("tray", W("#35505a"), .3, coat=.6), .01); soft(.3 * k, .17 * k, .05 * k, mat("moss", W("#4b5f2c"), 1, bump=.6, bscale=120), (x, y, z + .07 * k), e=.6, n=14)
    pts = [Vector((x - .02 * k, y, z + .06 * k)), Vector((x + .05 * k, y, z + .15 * k)), Vector((x - .03 * k, y, z + .25 * k)), Vector((x + .04 * k, y, z + .36 * k))]; tube(pts, .014 * k, bark); g = []
    for c, s in ((pts[1] + Vector((.12, 0, .04)) * k, .1), (pts[2] + Vector((-.12, 0, .02)) * k, .11), (pts[3] + Vector((.02, 0, .03)) * k, .13)):
        tube([pts[2] if c.x < x else pts[1], c], .006 * k, bark)
        for _ in range(500): d = Vector((r.gauss(0, 1), r.gauss(0, .8), r.gauss(0, .42))); g.append(tuple(c + d.normalized() * s * k * r.uniform(.7, 1)))
    leaves(g, .018 * k, W("#33561f"))
def leaves(points, r, color, var=.45, seed=3, droop=0):   # many small leaves, one mesh
    rnd = random.Random(seed); v = []; f = []; cols = []
    for p in points:
        n = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(.4, .8))).normalized(); t = n.orthogonal().normalized(); a = rnd.uniform(0, 6.28); b = n.cross(t); d = t * math.cos(a) + b * math.sin(a); e = n.cross(d); q = r * rnd.uniform(.7, 1.4); o = Vector(p); m = len(v)
        v += [o - d * q, o + e * q * .42, o + d * q, o - e * q * .42]; f.append((m, m + 1, m + 2, m + 3)); k = rnd.uniform(1 - var, 1 + var); cols.append(tuple(min(1, x * k) for x in color))
    o = obj("leaves", v, f, petal()); a = o.data.color_attributes.new("Col", "FLOAT_COLOR", "CORNER"); buf = []
    for x in cols: buf += [*x, 1] * 4
    a.data.foreach_set("color", buf); return o
def tree(x, y, z, h, bark, seed=1, spread=1, crown=None, levels=5):   # returns where the ends of its branches are
    r = random.Random(seed); tips = []
    def grow(p, d, l, w, k):
        q = p + d * l; mid = p + d * l * .5 + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.3, .5))) * l * .1; tube([p, mid, q], w, bark, res=5)
        if k >= 2: tips.extend([p.lerp(q, r.random()) for _ in range(3)])
        if k >= levels: tips.append(q); return
        for i in range(2 if k else 3): e = (d + Vector((r.uniform(-1, 1) * spread, r.uniform(-1, 1) * spread, r.uniform(-.25, .5))) * .85).normalized(); grow(q, e, l * r.uniform(.66, .84), w * .64, k + 1)
    grow(Vector((x, y, z)), Vector((r.uniform(-.15, .15), 0, 1)).normalized(), h * .3, h * .028, 0); return tips

def rain():
    air((.25, .35, .6), .06)
    conc = mat("concrete", W("#5c6064"), .8, bump=.25, bscale=40, var=.14, vscale=1.6); black = mat("black", (.015, .015, .018), .35, .6); city = night_city("raincity", 2200, 1100, 9, True)
    holes = [(-4.55, -1.5, .32, 2.95), (1.75, 4.55, .32, 2.95)]; shell(4.75, 4.75, 3.25, conc, planks("floor", W("#1d1512"), W("#4a372c"), .2, 1.6, .16, coat=.5), mat("ceil", W("#34363a"), .8), back=holes, skirt=(.06, black))
    for k, h in enumerate(holes):
        window("back", 0, *h, black, 4, 2, .035, .06, sill=black); quad([(h[0], .10, h[2]), (h[1], .10, h[2]), (h[1], .10, h[3]), (h[0], .10, h[3])], picture("rainview%d" % k, city, 1.7, crop=((.02, .05, .5, .8), (.52, .05, .97, .8))[k]), "lamp"); area(((h[0] + h[1]) / 2, -.03, 1.6), (h[1] - h[0], 2.4), 34, ((.35, .5, 1), (.8, .4, .9))[k], ((h[0] + h[1]) / 2 * .8, -3, .6), group="lamp")
    for q in range(4): box(-4.75, 4.75, -.004, 0, .8 + q * .72, .803 + q * .72, mat("seam", W("#33363a"), .9), 0)
    glb("GlamVelvetSofa", (-3.0, -1.25, 0), width=2.2, rot=.12); soft(.44, .16, .42, mat("cush", W("#c9762f"), .9, sheen=.5), (-3.5, -1.02, .62), (-.3, .1, .1)); placed((-1.72, -1.75, 0), 0, table, .8, .8, .36, black, black, round_=True); stack(-1.82, -1.72, .36, 5, "manga", seed=4); candle(-1.55, -1.85, .36, .07, .035, 3)
    pole = [(-1.32, -.5, .02), (-1.34, -.5, 1.4), (-1.52, -.62, 2.0), (-2.0, -.9, 2.14), (-2.28, -1.1, 1.98)]; tube(pole, .012, mat("brass", (.6, .42, .17), .25, 1)); cyl(-1.32, -.5, 0, .05, .16, mat("marble", W("#d8d5d0"), .25, coat=.4)); lathe([(.17, 0), (.14, .08), (.07, .14), (.001, .15)], mat("brass", (.6, .42, .17), .25, 1), (-2.3, -1.12, 1.86)); spot((-2.3, -1.12, 1.92), (-2.35, -1.2, 0), 320, 120, (1, .74, .45)); bulb((-2.3, -1.12, 1.84), 16)
    neon("KEEP READING", (0, -.03, 9), .1, (.1, .8, 1)) if False else None
    leaf_plant(1.45, -.45, 0, 1.75, 26, 6, mat("pot2", W("#3a3d40"), .7), .36); placed((3.35, -1.15, 0), -.25, armchair, mat("wool2", W("#6b7a80"), .95, sheen=.5, bump=.25, bscale=300), black); floor_lamp(4.3, -.55, 1.5, black, shade("lampshade", W("#e9d2a4"), .5), 70); placed((2.35, -1.35, 0), 0, table, .46, .46, .48, black, black, round_=True); stack(2.35, -1.35, .48, 6, "manga", seed=9)
    rug(-4.0, -1.0, -2.8, -.7, mat("dkrug", W("#4b4f55"), 1, sheen=.4, bump=.9, bscale=140), .02); rug(2.2, 4.6, -2.5, -.6, mat("dkrug2", W("#6a5a4a"), 1, sheen=.4, bump=.9, bscale=140), .02); area((0, -5, 3), (6, 2), 34, (.75, .8, 1), (0, -.4, 1.1), group="lamp"); area((0, -2.2, 3.2), (2.4, .4), 46, (1, .78, .55), (0, -.3, 1), group="lamp")

def sakura():
    s = bpy.context.scene; nt = s.world.node_tree; bg = nt.nodes["Background"]; air((.62, .78, 1), .9)
    dk = wood("dk", W("#2b190f"), W("#6a4529"), .5, "z", bump=.5); dkx = wood("dkx", W("#2b190f"), W("#6a4529"), .5, "x", bump=.5); plaster = mat("plaster", W("#e2dac6"), .92, bump=.3, bscale=70); grass = mat("grass", W("#5d7a3a"), 1, bump=1, bscale=60, var=.35, vscale=5)
    # the house wall in the middle, the garden either side
    wall("back", 0, -1.42, 1.42, 0, 3.6, plaster)
    for x in (-1.36, 1.36): box(x - .07, x + .07, -.09, .06, -.4, 3.6, dk, .008)
    for z in (2.32, 2.72): box(-1.42, 1.42, -.05, .02, z, z + .09, dkx, .005)
    box(-9, 9, -.16, -.02, 2.92, 3.06, dkx, .006)
    for x in range(-14, 15): box(x * .5 - .03, x * .5 + .03, -3.2, .1, 3.06, 3.13, dkx, .004)
    quad([(-9, .1, 3.14), (9, .1, 3.14), (9, -3.2, 3.14), (-9, -3.2, 3.14)], dkx)
    quad([(-9, -7, 0), (9, -7, 0), (9, 0, 0), (-9, 0, 0)], planks("porch", W("#4a2f1c"), W("#9a6e47"), .42, 2.2, .12, .006)); box(-9, 9, 0, .08, -.3, 0, dkx, .006)
    for x in (-4.3, 4.3): box(x - .06, x + .06, -.12, 0, 0, 3.0, dk, .008)
    quad([(-30, .1, -.35), (30, .1, -.35), (30, 40, -.3), (-30, 40, -.3)], grass)
    r = random.Random(3); sky_ = picture("sky", f"{AS}/hdri/sky.exr", 1) if False else None
    quad([(-60, 60, -6), (60, 60, -6), (60, 60, 45), (-60, 60, 45)], np_glow("skyglow", (1.0, .93, .90), (.26, .52, .95), 1.7), "view")
    for k, (d, hh, c) in enumerate(((46, 7.5, "#a9bdc9"), (34, 5.2, "#86a393"), (24, 3.4, "#6b8f66"))):
        pts = [(x, d, hh * (.55 + .3 * math.sin(x * .13 + k * 2) + .15 * math.sin(x * .41 + k))) for x in range(-50, 51, 2)]; v = [p for q in pts for p in ((q[0], d, -2), q)]; obj("hill", v, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(50)], glow("hill%d" % k, W(c), 1.5), group="view")
    bark = mat("bark", W("#3a2a24"), .95, bump=1, bscale=40)
    for x, y, h, sd in ((-3.35, 2.6, 5.6, 4), (3.6, 3.0, 5.8, 11), (-6.5, 6.5, 6.5, 7), (6.8, 7, 6.5, 9), (-1.9, 9.5, 6, 15), (2.2, 10, 6, 18)):
        tips = tree(x, y, -.4, h, bark, sd, 1.0, levels=5 if y < 4 else 4); rr = random.Random(sd); n = 30000 if y < 4 else 9000
        blossoms([tuple(p + Vector((rr.gauss(0, .22), rr.gauss(0, .22), rr.gauss(0, .17)))) for p in tips for _ in range(n // len(tips))], .036 if y < 4 else .085, ["#f7c9d6", "#fbdfe6", "#f2b3c6"][sd % 3], seed=sd)
    leaves([(r.uniform(-8, 8), r.uniform(.3, 6), -.34 + r.random() * .05) for _ in range(3500)], .03, W("#f3c2cf"), .15); blossoms([(r.uniform(-4.8, 4.8), r.uniform(-4, -.05), .004) for _ in range(330)], .016, "#f6cbd6", seed=2); leaves([(r.uniform(-8, 8), r.uniform(.2, 7), -.3 + r.random() * .09) for _ in range(16000)], .04, W("#6d8f3d"), .5)
    stone = mat("stone", W("#8b8d86"), .95, bump=.9, bscale=35, var=.2)
    def lantern():
        lathe([(.2, 0), (.2, .12), (.1, .16), (.085, .75), (.12, .8), (.21, .86), (.21, .92)], stone, n=6, cap=True); lathe([(.15, .92), (.15, 1.17)], stone, n=6); lathe([(.31, 1.17), (.27, 1.2), (.08, 1.36), (.05, 1.4), (.07, 1.46), (.001, 1.55)], stone, n=6); box(-.075, .075, -.145, -.13, .97, 1.11, glow("lanternlight", (1, .6, .25), 9), 0, group="lamp"); bulb((0, -.24, 1.04), 14, (1, .6, .28), .05)
    placed((-2.15, 1.2, -.35), .2, lantern); placed((2.5, 1.5, -.35), -.3, lantern)
    for i in range(7): soft(r.uniform(.4, .9), r.uniform(.4, .7), r.uniform(.25, .5), stone, (r.choice((-1, 1)) * r.uniform(1.8, 4.6), r.uniform(.6, 1.6), -.3), (0, 0, r.uniform(0, 3)), e=.6, n=14)
    placed((-3.1, -1.3, 0), .1, table, .75, .5, .3, dkx, dk); tea = mat("tea", W("#33453b"), .35, coat=.5); lathe([(.001, 0), (.06, 0), (.085, .05), (.07, .1), (.03, .115), (.001, .13)], tea, (-3.2, -1.3, .3)); lathe([(.018, 0), (.032, .03), (.034, .065), (.03, .065), (.001, .01)], tea, (-2.98, -1.4, .3), 24); stack(-2.85, -1.2, .3, 3, "manga", seed=2)
    soft(.56, .56, .1, mat("zabu", W("#2f4a63"), .85, sheen=.5, bump=.1), (-2.05, -1.35, .05), (0, 0, .1), e=.22); soft(.56, .56, .1, mat("zabu", W("#2f4a63"), .85), (2.3, -1.2, .05), (0, 0, -.1), e=.22); bonsai(3.15, -.62, .3, 1.35); placed((3.15, -.62, 0), 0, table, .62, .4, .3, dkx, dk); stack(2.25, -1.2, .1, 2, "manga", seed=6)
    for x in (-3.0, 3.0): lathe([(.001, 0), (.05, 0), (.13, .05), (.16, .15), (.13, .25), (.05, .3), (.001, .3)], shade("chochin", W("#f6e3c2"), .55), (x, -.5, 2.42)); bulb((x, -.5, 2.57), 26, (1, .66, .34), .05); tube([(x, -.5, 2.7), (x, -.5, 3.06)], .004, dk, smooth=False)
    sun((.55, .62, -.62), 3.6, (1, .9, .8), 2); area((0, -5.6, 2.4), (8, 3), 260, (.95, .97, 1), (0, -.4, 1))

def np_glow(n, low, high, k=1):
    import numpy as np
    t = np.linspace(1, 0, 256)[:, None, None]; im = np.array(low) * (1 - t) + np.array(high) * t; return picture(n, np_image(n + "img", np.repeat(im, 8, 1)), k)

def arcade():
    air((.3, .2, .6), .03)
    wallm = mat("purple", W("#2a2350"), .6, bump=.05); black = mat("black", (.012, .012, .016), .3, .3); 
    def carpet():
        import numpy as np
        g = np.random.default_rng(5); h = 800; im = np.ones((h, h, 3)) * W("#12102a"); yy, xx = np.mgrid[0:h, 0:h]
        for _ in range(150):
            c = W(["#ff3f86", "#35c8e0", "#ffd23f", "#7a4bff", "#46e0a0"][int(g.integers(5))]); cx, cy, r_ = g.uniform(0, h), g.uniform(0, h), g.uniform(9, 26); dx, dy = (xx - cx + h / 2) % h - h / 2, (yy - cy + h / 2) % h - h / 2; k = int(g.integers(4)); d = np.hypot(dx, dy)
            im[(np.abs(d - r_) < 3) if k == 0 else ((np.abs(dx) + np.abs(dy) < r_) & (np.abs(dx) + np.abs(dy) > r_ - 5)) if k == 1 else (np.abs(dy - 9 * np.sin(dx / 6)) < 2.6) & (np.abs(dx) < r_ * 1.5) if k == 2 else d < r_ * .3] = c
        m = picture("carpet", np_image("carpetimg", im), rough=.95); nt = m.node_tree; t = [n for n in nt.nodes if n.type == "TEX_IMAGE"][0]; t.extension = "REPEAT"; mp = [n for n in nt.nodes if n.type == "MAPPING"][0]; tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); mp.inputs["Scale"].default_value = (.55, .55, 1); return m
    shell(4.8, 4.8, 3.1, wallm, carpet(), mat("ceil", (.01, .01, .016), .6), skirt=(.14, black))
    for z, c in ((2.52, (1, .12, .42)), (2.62, (.1, .75, 1))): tube([(-4.8, -.05, z), (4.8, -.05, z)], .012, glow("strip%s" % z, c, 16), "lamp", smooth=False)
    for i in range(9):
        for z, c in ((2.5, (1, .12, .42)), (2.64, (.1, .7, 1))): bulb((-4.4 + i * 1.1, -.2, z), 7, c, .06)
    for y in (-1.6, -3.2): tube([(-4.8, y, 3.06), (4.8, y, 3.06)], .015, glow("top%s" % y, (.45, .25, 1), 12), "lamp", smooth=False); area((0, y, 3.0), (9, .1), 55, (.5, .35, 1), (0, y + .01, 0), group="lamp")
    def screen(k):
        import numpy as np
        g = np.random.default_rng(k); im = np.zeros((120, 160, 3)); im[:] = np.array([(.01, .02, .10), (.10, .01, .05), (.01, .08, .05)][k % 3]); cs = [(1, .2, .3), (.2, .9, 1), (1, .85, .2), (.4, 1, .4)]
        if k % 3 == 0:
            for a in range(5):
                for b in range(9): im[14 + a * 12:21 + a * 12, 16 + b * 15:26 + b * 15] = cs[(a + k) % 4]
            im[104:110, 66:94] = cs[1]; im[84:88, 80:83] = (1, 1, 1)
        elif k % 3 == 1:
            im[60:] = (.05, .02, .16)
            for q in range(12): im[62 + int(q * q * .4):63 + int(q * q * .4)] = (1, .2, .8)
            for q in range(-8, 9): 
                for y in range(60, 120): x = int(80 + q * (4 + (y - 60) * .55)); im[y, max(0, min(159, x))] = (1, .2, .8)
            yy, xx = np.mgrid[0:120, 0:160]; im[(np.hypot(xx - 80, yy - 44) < 24) & (yy < 60) & (yy % 6 < 4)] = (1, .7, .15)
        else:
            for _ in range(44): a, b = int(g.integers(12)), int(g.integers(4, 12)); im[8 + b * 9:16 + b * 9, 28 + a * 9:36 + a * 9] = cs[int(g.integers(4))]
            im[6:118, 24:26] = im[6:118, 136:138] = (.8, .8, .9)
        return picture("game%d" % k, np_image("gameimg%d" % k, im), 3.2)
    def cabinet(k):
        side = mat("side%d" % (k % 4), W(["#c22a4e", "#1d6f9a", "#d9a127", "#5a35a8"][k % 4]), .35, coat=.4); prof = [(-.42, 0), (.36, 0), (.36, 1.86), (-.30, 1.86), (-.34, 1.66), (-.12, 1.52), (-.06, 1.08), (-.40, .94), (-.42, .84)]
        for q in (-1, 1): n = len(prof); a, b = q * .325, q * .355; obj("cab", [(a, y, z) for y, z in prof] + [(b, y, z) for y, z in prof], [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], side); tube([(b, y, z) for y, z in [*prof, prof[0]]], .008, mat("trim", (.8, .8, .82), .3, .8), smooth=False)
        F = lambda p, m, g=None: quad([(-.325, *p[0]), (.325, *p[0]), (.325, *p[1]), (-.325, *p[1])], m, g)
        F(((-.41, .02), (-.41, .84)), black); F(((-.41, .84), (-.39, .94)), black); F(((-.39, .94), (-.05, 1.08)), mat("deck", (.03, .03, .04), .35)); F(((-.05, 1.08), (-.11, 1.52)), black); F(((-.33, 1.66), (-.29, 1.86)), glow("mq%d" % (k % 4), [(1, .2, .35), (.15, .7, 1), (1, .75, .15), (.6, .3, 1)][k % 4], 3.6), "lamp"); F(((-.11, 1.52), (-.33, 1.66)), black); F(((-.3, 1.86), (.36, 1.86)), black)
        quad([(-.26, -.063, 1.12), (.26, -.063, 1.12), (.26, -.115, 1.49), (-.26, -.115, 1.49)], screen(k), "lamp"); words(["STAR PANELS", "NIGHT DRIVE", "BLOCK HERO", "INK QUEST"][k % 4], (0, -.32, 1.76), .105, mat("mqink", (.01, .01, .02), .5), (math.pi / 2 - .2, 0, 0), .002, font=FONT)
        tube([(-.17, -.26, .99), (-.17, -.27, 1.09)], .008, mat("steel", (.7, .7, .72), .2, 1), smooth=False); lathe([(.001, -.022), (.018, -.012), (.022, 0), (.018, .012), (.001, .022)], mat("ball", (.7, .02, .03), .2, coat=1), (-.17, -.27, 1.1), 20)
        for i in range(4): cyl(.03 + i % 2 * .075 + i // 2 * .02, -.22 - i // 2 * .07, 1.0 - i // 2 * .028, 1.025 - i // 2 * .028, .02, glow("btn%d" % i, [(1, .1, .15), (.1, .5, 1), (1, .8, .1), (.2, 1, .4)][i], 1.6), 20, group="lamp")
        box(-.1, .1, -.42, -.41, .3, .62, mat("coin", (.25, .25, .27), .3, .9), .004); bulb((0, -.45, 1.3), 6, [(.4, .5, 1), (1, .35, .6), (.4, 1, .8)][k % 3], .1)
    for i, x in enumerate((-4.35, -3.5, -2.65, -1.8)): placed((x, -.42, 0), 0, cabinet, i + 1)
    for i, x in enumerate((3.15, 4.0)): placed((x, -.42, 0), 0, cabinet, i + 6)
    def claw():
        red = mat("clawred", W("#e23a5e"), .3, coat=.6); box(-.45, .45, -.45, .42, 0, .78, red, .02); box(-.45, .45, -.45, .42, 1.78, 2.05, red, .02); gl = glassy("clawglass")
        for x in (-.44, .44):
            for y in (-.44, .41): tube([(x, y, .78), (x, y, 1.78)], .012, mat("steel", (.7, .7, .72), .2, 1), smooth=False)
        quad([(-.44, -.44, .78), (.44, -.44, .78), (.44, -.44, 1.78), (-.44, -.44, 1.78)], gl); r = random.Random(3)
        for i in range(46): q = r.uniform(.07, .1); c = r.choice(["#ffd23f", "#7ad0e8", "#f59ab5", "#9be08a", "#f4f0e6", "#b08cf0"]); x, y, z = r.uniform(-.34, .34), r.uniform(-.34, .32), .82 + r.random() * .24; soft(q * 1.9, q * 1.9, q * 1.8, mat("plush" + c, W(c), 1, sheen=.8, bump=.3, bscale=250), (x, y, z), e=.95, n=14); [soft(q * .7, q * .5, q * .7, mat("plush" + c, W(c), 1), (x + e * q * .65, y, z + q * .8), e=.95, n=8) for e in (-1, 1)]
        tube([(0, 0, 1.78), (0, 0, 1.5)], .012, mat("steel", (.7, .7, .72), .2, 1), smooth=False); [tube([(0, 0, 1.5), (.1 * math.cos(a), .1 * math.sin(a), 1.44), (.05 * math.cos(a), .05 * math.sin(a), 1.33)], .008, mat("steel", (.7, .7, .72), .2, 1)) for a in (0, 2.1, 4.2)]
        area((0, 0, 1.76), (.7, .7), 26, (1, .93, 1), (0, 0, 0), group="lamp"); words("CLAW", (0, -.462, 1.915), .17, glow("clawtext", (1, .95, .6), 5), font=FONT, deep=.002, group="lamp"); box(-.3, -.05, -.48, -.44, .2, .5, black, .01); box(-.45, .45, -.6, -.45, .66, .74, red, .02); cyl(.1, -.53, .74, .78, .03, glow("btn0", (1, .1, .15), 1.6), group="lamp"); tube([(-.15, -.53, .74), (-.15, -.54, .86)], .009, mat("steel", (.7, .7, .72), .2, 1), smooth=False)
    placed((2.05, -.5, 0), 0, claw)
    placed((-2.2, -1.75, 0), .1, stool, black, mat("vinyl", W("#a8204a"), .35, coat=.4), .6); placed((-3.6, -1.8, 0), .4, stool, black, mat("vinyl", W("#a8204a"), .35, coat=.4), .6); area((0, -5, 2.8), (6, 1.5), 40, (.7, .65, 1), (0, -.4, 1), group="lamp"); area((0, -1.9, 3.0), (2.4, .3), 34, (1, .82, .9), (0, -.3, 1), group="lamp")

def tower():
    air((.3, .4, .8), .04)
    stone = blocks("stone", W("#77736d"), W("#454341"), W("#262423"), .47, .235, .013, .95, 1.0, .16, var=.5); dk = wood("dk", W("#1d110a"), W("#5a3a22"), .55, "x", bump=.6); dkz = wood("dkz", W("#1d110a"), W("#5a3a22"), .55, "z", bump=.6); iron = mat("iron", (.03, .03, .035), .45, .8); brass = mat("brass", (.55, .36, .13), .3, 1)
    hole = [(-4.25, -3.2, 1.15, 2.85)]; shell(4.8, 4.8, 3.5, stone, planks("floor", W("#23160d"), W("#5b3d26"), .5, 1.9, .22, .006, 0), dk, back=hole)
    window("back", 0, *hole[0], iron, 3, 5, .012, .03); quad([(-9, 3.4, -1), (-2, 3.4, -1), (-2, 3.4, 6), (-9, 3.4, 6)], picture("nightsky", nightsky(), .8), "lamp"); lathe([(.001, 0), (.36, 0)], glow("moon", (1, .95, .82), 2.6), (-5.42, 2.9, 2.85), 48, (math.pi / 2, 0, 0), group="lamp"); area((-3.72, .3, 2.0), (1, 1.6), 46, (.5, .65, 1), (-2.6, -3, 0), group="lamp")
    for y in (-.35, -1.5, -2.65): box(-4.8, 4.8, y - .1, y + .1, 3.2, 3.42, dk, .02)
    # the work table
    box(-3.95, -1.6, -1.15, -.35, .76, .83, dk, .012); [box(x - .06, x + .06, y - .06, y + .06, 0, .76, dkz, .01) for x in (-3.8, -1.75) for y in (-1.05, -.45)]; box(-3.8, -1.75, -.78, -.72, .18, .26, dk, .01)
    r = random.Random(8); cols = [(.1, .9, .5), (.9, .15, .5), (.2, .5, 1), (1, .55, .1), (.6, .2, 1)]
    def flask(x, y, z, k, c):
        liq = mat("liq%s" % (c,), tuple(q * .6 for q in c), .1, emit=c, strength=1.1); g = glassy("flask", (.93, .97, .96)); p = [(.001, 0), (.06, .0), (.075, .03), (.07, .075), (.03, .12), (.022, .19), (.028, .2)] if k % 2 else [(.001, 0), (.045, 0), (.047, .11), (.02, .15), (.02, .2), (.026, .205)]; lathe(p, g, (x, y, z), 28); lathe([(a * .93, b + .003) for a, b in p[:4]] + [(.001, p[3][1] + .003)], liq, (x, y, z), 28, group="lamp"); cyl(x, y, z + .19, z + .222, .018, mat("cork", W("#a07a4a"), .9), 14); bulb((x, y - .1, z + .06), .8, c, .03)
    for i, x in enumerate((-2.1, -1.92, -1.74, -2.28)): flask(x, -.5 - .12 * (i % 2), .83, i, cols[i])
    stack(-3.55, -.6, .83, 7, "old", (.16, .23), (.03, .05), 4); stack(-3.1, -.52, .83, 3, "old", (.18, .25), (.03, .05), 9); candle(-3.55, -.62, 1.13, .11); [candle(x, y, .83, h) for x, y, h in ((-2.62, -.55, .16), (-2.53, -.66, .1), (-2.72, -.68, .07), (-3.85, -.95, .13))]
    pg = mat("page", W("#e3d3ab"), .85); [placed((-2.75 + q * .115, -.88, .845), q * .02, lambda q=q: soft(.23, .3, .03, pg, (0, 0, 0), (0, -q * .1, 0), e=.2, n=12)) for q in (-1, 1)]; box(-2.99, -2.51, -1.05, -.71, .83, .84, mat("cover", W("#4a1a18"), .6), .003); globe(-3.28, -.92, 1.01, .11, brass, picture("earth", f"{AS}/earth.jpg", rough=.5, tint=(.9, .7, .4))); lathe([(.001, 0), (.07, 0), (.06, .015), (.012, .03), (.012, .07), (.001, .07)], brass, (-3.28, -.92, .83)); placed((-2.75, -1.55, 0), math.pi, chair, dkz, dk)
    # shelves of potions, the cauldron, a banner
    for z in (1.5, 1.98, 2.46): box(1.5, 3.4, -.27, -.02, z, z + .04, dk, .006); [box(x - .02, x + .02, -.24, -.02, z - .16, z, iron, .003) for x in (1.65, 3.25)]
    x = 1.58
    for i in range(10): flask(x, -.15, 1.54, i, cols[(i * 2 + 1) % 5]); x += .185
    books(1.55, 2.6, -.25, 2.02, "old", (.2, .3), (.03, .06), .17, 5); candle(2.74, -.15, 2.02, .12); candle(2.84, -.17, 2.02, .07); books(2.95, 3.36, -.25, 2.02, "old", (.2, .3), (.03, .06), .17, 8); books(1.9, 3.3, -.25, 2.50, "old", (.2, .32), (.03, .06), .17, 11); lathe([(.001, .0), (.07, .02), (.085, .08), (.07, .14), (.05, .17), (.001, .175)], mat("skull", W("#cfc3a2"), .6), (1.7, -.14, 2.5), 20)
    lathe([(.001, .16), (.2, .18), (.34, .32), (.36, .46), (.30, .6), (.33, .66), (.30, .66), (.27, .58), (.001, .56)], iron, (3.05, -1.35, 0)); [tube([(3.05 + .24 * math.cos(a), -1.35 + .24 * math.sin(a), 0), (3.05 + .2 * math.cos(a), -1.35 + .2 * math.sin(a), .25)], .025, iron, smooth=False) for a in (.5, 2.6, 4.7)]; cyl(3.05, -1.35, .565, .585, .275, glow("brew", (.12, .9, .35), 4), group="lamp"); [soft(q, q, q, glow("brew2", (.2, 1, .45), 5), (3.05 + dx, -1.35 + dy, .59), e=1, n=10) for q, dx, dy in ((.08, .05, -.1), (.05, -.1, .02), (.06, .12, .06), (.04, -.04, -.15))]; bulb((3.05, -1.35, .8), 30, (.2, 1, .45), .12); [box(3.05 + .2 * math.cos(a) - .12, 3.05 + .2 * math.cos(a) + .12, -1.35 + .2 * math.sin(a) - .03, -1.35 + .2 * math.sin(a) + .03, .0, .07, dk, .01, a) for a in (0, 1.2, 2.3)]; bulb((3.05, -1.4, .09), 12, (1, .4, .1), .08)
    cloth = mat("banner", W("#5b1f33"), .85, sheen=.6); drape(3.8, 4.5, .95, 2.9, -.07, cloth, 3, .02, seed=4); tube([(3.72, -.07, 2.92), (4.58, -.07, 2.92)], .02, brass, smooth=False); [quad([(4.15 + .17 * math.cos(a) * k, -.105, 2.05 + .17 * math.sin(a) * k) for a, k in ((t, 1), (t + .3, .42), (t + 3.14, 0), (t - .3, .42))], brass, uv=False) for t in [i * math.pi / 4 for i in range(8)]]
    for x in (-1.36, 1.3): 
        tube([(x, -.02, 1.95), (x, -.16, 1.93), (x, -.2, 2.0)], .012, iron); lathe([(.001, 0), (.05, .01), (.055, .03), (.03, .02), (.001, .02)], iron, (x, -.2, 2.0)); candle(x, -.2, 2.02, .15, .022, 16)
    cx, cy, cz = -2.4, -1.9, 2.5; lathe([(.40, -.012), (.42, 0), (.40, .012), (.38, 0), (.40, -.012)], iron, (cx, cy, cz)); [candle(cx + .4 * math.cos(a), cy + .4 * math.sin(a), cz + .01, .1, .016, 6) for a in [i * math.pi / 4 for i in range(8)]]; [tube([(cx + .4 * math.cos(a), cy + .4 * math.sin(a), cz), (cx, cy, 3.1)], .004, iron, smooth=False) for a in (0, 2.1, 4.2)]
    area((0, -4.6, 3.1), (6, 2), 66, (1, .75, .5), (0, -.4, 1), group="lamp"); area((3, -3.2, 3.1), (2, 1), 26, (1, .66, .38), (3, -.5, 1), group="lamp"); flat_rug(-4.2, -1.2, -2.8, -.9, persian("rugtex", "#4a1f3a", "#1f2c44", "#a98a4c", 3, 1.9))

def nightsky():
    import numpy as np
    from scipy.ndimage import gaussian_filter
    g = np.random.default_rng(3); t = np.linspace(0, 1, 700)[:, None, None]; st = np.ones((700, 700, 3)) * (np.array((.006, .010, .034)) * (1 - t) + np.array((.05, .06, .13)) * t)
    for _ in range(420): y, x = int(g.integers(698)), int(g.integers(698)); st[y:y + 2, x:x + 2] = np.array((1, .95, .85)) * g.uniform(.1, .9)
    c = gaussian_filter(g.random((700, 700)), (16, 60)); c = np.clip((c - c.mean()) / c.std(), 0, 3) / 3; return np_image("nightskyimg", st + c[..., None] * np.array((.05, .055, .08)))

def space():
    air((.7, .85, 1), .16)
    panel = mat("panel", W("#cfd6dc"), .38, coat=.25, bump=.02, bscale=100); dark = mat("pdark", W("#3b444d"), .4, .3); steel = mat("steel", (.6, .62, .65), .25, 1); led = glow("led", (.45, .82, 1), 11); warm = glow("ledw", (1, .93, .84), 7)
    R0 = 1.12; cx, cz = -3.05, 1.62; import numpy as np
    n = 64; v = []; f = []   # the wall around a round window
    ring = [(cx + R0 * math.cos(2 * math.pi * i / n), cz + R0 * math.sin(2 * math.pi * i / n)) for i in range(n)]; x0, x1, z0, z1 = -4.8, -1.4, 0, 3.0
    def edge(a):
        c, s_ = math.cos(a), math.sin(a); t = min([((x1 - cx) / c) if c > 1e-6 else ((x0 - cx) / c) if c < -1e-6 else 1e9, ((z1 - cz) / s_) if s_ > 1e-6 else ((z0 - cz) / s_) if s_ < -1e-6 else 1e9]); return (cx + c * t, cz + s_ * t)
    for i in range(n): a = 2 * math.pi * i / n; e = edge(a); v += [(ring[i][0], 0, ring[i][1]), (e[0], 0, e[1])]
    f = [(i * 2, ((i + 1) % n) * 2, ((i + 1) % n) * 2 + 1, i * 2 + 1) for i in range(n)]; obj("roundwall", v, f, panel); [quad([(p[0] - .002, .002, p[1] - .002), (p[0] + .002, .002, p[1] - .002), (p[0] + .002, .002, p[1] + .002), (p[0] - .002, .002, p[1] + .002)], panel) for p in ((x0, z0),)]
    for p in ((x0, z0), (x1, z0), (x1, z1), (x0, z1)):   # (the corners the ring of points misses)
        a = math.atan2(p[1] - cz, p[0] - cx); i = int(a / (2 * math.pi) * n) % n if a >= 0 else int((a + 2 * math.pi) / (2 * math.pi) * n) % n; e1, e2 = edge(2 * math.pi * i / n), edge(2 * math.pi * (i + 1) / n); obj("corner", [(e1[0], 0, e1[1]), (p[0], 0, p[1]), (e2[0], 0, e2[1])], [(0, 1, 2)], panel)
    wall("back", 0, -1.4, 4.8, 0, 3.0, panel); wall("side", -4.8, -7.5, 0, 0, 3, panel); wall("side", 4.8, -7.5, 0, 0, 3, panel); quad([(-4.8, -7.5, 0), (4.8, -7.5, 0), (4.8, 0, 0), (-4.8, 0, 0)], planks("deck", W("#59636c"), W("#77828c"), .3, 1.2, .4, .006, .3, (.03, .035, .04))); quad([(-4.8, 0, 3), (4.8, 0, 3), (4.8, -7.5, 3), (-4.8, -7.5, 3)], panel)
    lathe([(R0 - .02, -.02), (R0 + .16, -.02), (R0 + .18, .05), (R0 + .12, .11), (R0 + .02, .11), (R0 - .02, .06)], steel, (cx, .02, cz), 96, (math.pi / 2, 0, 0)); lathe([(R0 + .19, 0), (R0 + .19, .02), (R0 + .21, .02), (R0 + .21, 0)], led, (cx, 0, cz), 96, (math.pi / 2, 0, 0), group="lamp"); [cyl(0, 0, 0, .018, .022, dark, 12) .__setattr__("matrix_world", Matrix.Translation((cx + (R0 + .08) * math.cos(a), -.09, cz + (R0 + .08) * math.sin(a))) @ Matrix.Rotation(math.pi / 2, 4, "X")) for a in [i * math.pi / 8 for i in range(16)]]
    # what's outside: stars and a planet
    g = np.random.default_rng(3); st = np.zeros((700, 700, 3)); st[:] = (.0012, .0016, .004)
    for _ in range(2600): y, x = int(g.integers(698)), int(g.integers(698)); st[y:y + 1 + int(g.random() < .12), x:x + 1 + int(g.random() < .12)] = np.array([(1, 1, 1), (1, .85, .7), (.75, .85, 1)][int(g.integers(3))]) * g.uniform(.2, 3)
    q = quad([(-10.2, 7, -2), (-3.2, 7, -2), (-3.2, 7, 5), (-10.2, 7, 5)], picture("stars", np_image("starsimg", st), 1), "lamp"); ea = globe(-5.3, 5.2, .05, 2.25, None, picture("earthday", f"{AS}/earth.jpg", rough=.6, tint=(.9, .95, 1.1))); ea.rotation_euler = (.35, .2, 1.9); ea.lightgroup = "lamp"
    b = lathe([(2.33 * math.sin(math.pi * i / 40), -2.33 * math.cos(math.pi * i / 40)) for i in range(41)], None, (-5.3, 5.2, .05), 64); m = bpy.data.materials.new("halo"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .22; e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (.25, .55, 1, 1); e.inputs[1].default_value = 1.4; t = nt.nodes.new("ShaderNodeBsdfTransparent"); x = nt.nodes.new("ShaderNodeMixShader"); o = nt.nodes.new("ShaderNodeOutputMaterial"); rp = nt.nodes.new("ShaderNodeValToRGB"); rp.color_ramp.elements[0].position = .0; rp.color_ramp.elements[0].color = (0, 0, 0, 1); rp.color_ramp.elements[1].position = .55; rp.color_ramp.elements[1].color = (.5, .5, .5, 1); k3 = rp.color_ramp.elements.new(.85); k3.color = (0, 0, 0, 1); nt.links.new(lw.outputs[1], rp.inputs[0]); nt.links.new(rp.outputs[0], x.inputs[0]); nt.links.new(t.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0]); b.data.materials.append(m); b.lightgroup = "lamp"
    es = bpy.data.lights.new("es", "SUN"); es.energy = 4.2; es.angle = .02; eo = bpy.data.objects.new("es", es); bpy.context.scene.collection.objects.link(eo); eo.rotation_euler = Vector((.75, .55, -.55)).to_track_quat("-Z", "Y").to_euler(); eo.lightgroup = "lamp"
    # ribs and light strips along the wall
    for z in (.42, 2.3): box(-1.4, 4.8, -.018, 0, z, z + .012, dark, 0)
    for z in (2.62,): box(-1.62, 4.8, -.05, 0, z, z + .1, panel, .01); tube([(-1.6, -.055, z + .05), (4.8, -.055, z + .05)], .014, warm, "lamp", smooth=False); area((0, -.2, z), (9.4, .1), 90, (1, .95, .88), (0, -1.2, 0), group="lamp")
    tube([(-4.8, -.02, .06), (4.8, -.02, .06)], .012, led, "lamp", smooth=False); area((0, -.12, .1), (9.4, .05), 14, (.45, .8, 1), (0, -1, 0), group="lamp")
    for y in (-1.4, -3): box(-4.8, 4.8, y - .12, y + .12, 2.95, 3.0, panel, .01); quad([(-4.8, y - .06, 2.945), (4.8, y - .06, 2.945), (4.8, y + .06, 2.945), (-4.8, y + .06, 2.945)][::-1], glow("ceilw", (1, .97, .93), 5), "lamp"); area((0, y, 2.92), (9.4, .12), 130, (1, .97, .93), (0, y + .01, 0), group="lamp")
    # the console, a pod chair, plants growing under a light
    placed((-3.0, -.95, 0), 0, lambda: (box(-.95, .95, -.28, .25, 0, .72, panel, .04), obj("top", [(-1, -.42, .74), (1, -.42, .74), (1, .28, .92), (-1, .28, .92), (-1, -.42, .68), (1, -.42, .68), (1, .28, .68), (-1, .28, .68)], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], dark), [quad([(a, -.36, .762), (a + .42, -.36, .762), (a + .42, .1, .88), (a, .1, .88)], picture("hud%d" % i, hud(i), 2.2), "lamp") for i, a in enumerate((-.92, -.44, .04, .5))])); bulb((-3, -1.3, 1.05), 7, (.3, .75, 1), .2)
    placed((-1.72, -1.6, 0), .5, armchair, mat("pod", W("#e8763a"), .6, sheen=.2), steel, .8)
    box(1.42, 3.0, -.34, -.03, .5, 2.05, dark, .03)
    for i, z in enumerate((.62, 1.36)): box(1.5, 2.92, -.36, -.32, z, z + .6, mat("inset", (.05, .06, .06), .5), .01); tube([(1.52, -.38, z + .57), (2.9, -.38, z + .57)], .01, glow("grow", (1, .5, .95), 14), "lamp", smooth=False); area((2.21, -.42, z + .56), (1.3, .06), 12, (1, .6, .95), (2.21, -.42, 0), group="lamp"); box(1.5, 2.92, -.46, -.32, z, z + .09, panel, .01); [leaves([(1.6 + k * .2 + random.Random(k * 7 + j + i * 99).gauss(0, .045), -.4 + random.Random(k * 5 + j).gauss(0, .025), z + .1 + abs(random.Random(k + j * 3).gauss(0, .12))) for j in range(70)], .024, W(["#4f9a3c", "#6fae3a", "#3a7f4a"][k % 3]), .3, seed=k) for k in range(7)]
    def suit():
        w = mat("suit", W("#e6e7e6"), .75, bump=.15, bscale=40); o = mat("suito", W("#d9622b"), .5); soft(.5, .32, .62, w, (0, 0, 1.18), e=.5); soft(.42, .36, .4, w, (0, 0, .86), e=.6); soft(.4, .24, .46, mat("pack", W("#c5cace"), .5), (0, .2, 1.24), e=.3); lathe([(.001, .24), (.1, .22), (.165, .13), (.175, 0), (.15, -.12), (.001, -.13)], w, (0, -.01, 1.66), 40); soft(.27, .2, .2, mat("visor", (.7, .42, .1), .06, 1), (0, -.11, 1.67), e=.8)
        for q in (-1, 1): tube([(q * .24, 0, 1.38), (q * .33, -.02, 1.12), (q * .3, -.1, .88)], .075, w); soft(.12, .12, .14, o, (q * .3, -.11, .8), e=.8, n=14); tube([(q * .12, 0, .86), (q * .13, -.01, .5), (q * .13, 0, .16)], .098, w); soft(.19, .32, .16, o, (q * .13, -.05, .08), e=.5, n=14)
        tube([(-.24, -.16, 1.28), (.24, -.16, 1.28)], .012, o); box(-.12, .12, -.19, -.14, 1.06, 1.2, mat("chest", W("#4a535b"), .4), .01); [cyl(0, 0, 0, .01, .012, glow("sb%d" % i, c, 3), 10, group="lamp").__setattr__("matrix_world", Matrix.Translation((-.06 + i * .06, -.19, 1.13)) @ Matrix.Rotation(math.pi / 2, 4, "X")) for i, c in enumerate(((1, .2, .2), (.2, 1, .4), (.3, .6, 1)))]
    placed((3.72, -.5, 0), .12, suit); box(3.25, 4.25, -.06, 0, .2, 2.2, dark, .03); tube([(3.3, -.07, 2.12), (4.2, -.07, 2.12)], .01, led, "lamp", smooth=False); area((0, -5, 2.8), (6, 2), 120, (.95, .97, 1), (0, -.4, 1), group="lamp")
def hud(k):
    import numpy as np
    g = np.random.default_rng(k + 20); im = np.zeros((130, 120, 3)); im[:] = (.004, .02, .035); c = np.array([(.2, .85, 1), (.3, 1, .6), (1, .6, .2), (.2, .85, 1)][k % 4]); yy, xx = np.mgrid[0:130, 0:120]
    if k % 2 == 0:
        for r_ in (18, 32, 46): im[np.abs(np.hypot(xx - 60, yy - 60) - r_) < 1] = c * .7
        im[(np.abs(np.arctan2(yy - 60, xx - 60) - .6) < .25) & (np.hypot(xx - 60, yy - 60) < 46)] = c * .35
    else:
        for i in range(12): im[112 - int(g.uniform(10, 85)):112, 10 + i * 8:15 + i * 8] = c * .8
    for i in range(4): im[118 + i * 3 - 2, 10:10 + int(g.uniform(20, 100))] = c * .6
    im[6:9, 8:60] = c; return np_image("hudimg%d" % k, im)

def club():
    air((1, .95, .85), .25)
    cream = mat("cream", W("#e4dcc3"), .75, bump=.05, bscale=200); green = mat("dado", W("#93ab92"), .6, bump=.03, bscale=200); oak = wood("oak", W("#8a5c30"), W("#d0a06a"), .4, "x", coat=.15); oakz = wood("oakz", W("#8a5c30"), W("#d0a06a"), .4, "z", coat=.15); steel = mat("steel2", (.45, .47, .48), .35, .9); white = mat("white", W("#efece2"), .5)
    shell(4.8, 4.8, 3.0, cream, planks("floor", W("#7d5229"), W("#c4935c"), .24, .9, .075, .0012, .45), white, rhole=[(-6.6, -3.75, .9, 2.65), (-3.45, -.6, .9, 2.65)], skirt=(.1, oak)); box(-4.8, 4.8, -.012, 0, .1, .92, green, .002); box(-4.8, 4.8, -.03, 0, .92, .97, oak, .004); wall("side", 4.79, -7, 0, .1, .9, green)
    for a, b in ((-6.6, -3.75), (-3.45, -.6)): window("side", 4.8, a, b, .9, 2.65, mat("alu", (.75, .76, .76), .35, .6), 4, 2, .025, .04, sill=white); view("side", 4.8, a, b, .9, 2.65, None, 2.6, None, (1, .93, .82), away=2.5); area((5.15, (a + b) / 2, 1.8), (2.7, 1.7), 330, (1, .96, .9), (0, (a + b) / 2 * .7, .8))
    sun((-.88, .33, -.34), 7.5, (1, .76, .46), .7); lace = shade("lace", W("#f7f0e0"), .7); drape(-.75, -.25, .6, 2.75, 4.68, lace, 6, .035, axis="y"); drape(-3.7, -3.35, .6, 2.75, 4.68, lace, 5, .035, axis="y"); area((0, -5, 2.8), (7, 2), 150, (1, .96, .88), (0, -.4, 1))
    # the chalkboard
    box(-4.5, -1.35, -.045, -.01, 1.05, 2.42, oak, .006); quad([(-4.43, -.048, 1.12), (-1.42, -.048, 1.12), (-1.42, -.048, 2.35), (-4.43, -.048, 2.35)], picture("chalk", chalkboard(), rough=.92)); box(-4.5, -1.35, -.12, -.04, 1.02, 1.05, oak, .004); [box(x, x + .07, -.1, -.085, 1.05, 1.062, mat("ch%d" % i, c, .9), .003) for i, (x, c) in enumerate(((-3.2, (.9, .9, .88)), (-3.0, (.9, .8, .3)), (-2.8, (.9, .45, .5))))]; box(-2.45, -2.28, -.11, -.05, 1.05, 1.09, mat("felt", W("#3a4a6a"), .95), .006)
    lathe([(.001, 0), (.15, 0), (.16, .02), (.16, .035), (.145, .035)], mat("clockrim", (.05, .05, .05), .4), (0, -.01, 9)) if False else None
    clock(2.05, 2.55); 
    for x in (1.5, 1.98, 2.46): box(x, x + .47, -.5, -.02, 0, 1.78, mat("locker", W("#7f9aa6"), .4, .3, coat=.2), .006); box(x + .02, x + .45, -.508, -.5, .05, 1.74, mat("locker", W("#7f9aa6"), .4), .005); [box(x + .1, x + .37, -.512, -.508, z, z + .012, mat("slot", (.02, .02, .025), .6), 0) for z in (1.5, 1.54, 1.58, 1.62)]; box(x + .38, x + .41, -.53, -.508, .82, .95, steel, .004)
    stack(1.75, -.25, 1.78, 5, "manga", seed=2); stack(2.2, -.27, 1.78, 3, "manga", seed=7); box(2.5, 2.85, -.42, -.12, 1.78, 2.02, mat("carton", W("#b08a5a"), .85), .004)
    frame(3.2, 3.75, 1.35, 2.1, oak, picture("p1", art("sun"), rough=.4), mount=0); frame(3.9, 4.4, 1.4, 2.08, oak, picture("p2", art("wave"), rough=.4), mount=0)
    def desk():
        table(.65, .45, .72, oak, steel, .022, .028, .03); box(-.29, .29, -.2, .19, .56, .572, steel, .002); [box(x, x + .015, -.2, .19, .56, .69, steel, 0) for x in (-.3, .285)]; placed((0, -.42, 0), math.pi, chair, steel, oak, .42, .78)
    for i, (x, y, t) in enumerate(((-3.95, -1.5, .03), (-2.9, -1.55, -.04), (-1.9, -1.5, .06), (3.3, -1.45, -.08), (4.25, -1.7, .05), (-3.6, -2.9, 0))): placed((x, y, 0), t, desk)
    stack(-2.95, -1.5, .72, 6, "manga", seed=3); stack(-1.85, -1.45, .72, 2, "manga", seed=5); stack(3.3, -1.4, .72, 4, "manga", seed=9); box(-4.1, -3.8, -1.62, -1.42, .72, .732, mat("sheet", W("#f3f1ea"), .9), 0, .2)
def clock(x, z, r=.15):
    m = mat("clockface", W("#f1eee4"), .5); k = mat("clockink", (.02, .02, .02), .5); R_ = (math.pi / 2, 0, 0); lathe([(.001, .03), (r, .03), (r, .0), (r + .012, 0), (r + .012, .045), (r - .004, .045), (r - .004, .032)], k, (x, 0, z), 64, R_); lathe([(.001, .0), (r - .004, .0)], m, (x, -.033, z), 64, R_)
    for i in range(12): a = i * math.pi / 6; box(-.003, .003, -.001, .001, -.011, .011, k, 0).matrix_world = Matrix.Translation((x + (r - .02) * math.sin(a), -.036, z + (r - .02) * math.cos(a))) @ Matrix.Rotation(a, 4, "Y")
    for a, l, w in ((2.35, .075, .006), (.95, .11, .004)): box(-w, w, -.001, .001, 0, l, k, 0).matrix_world = Matrix.Translation((x, -.038, z)) @ Matrix.Rotation(a, 4, "Y") @ Matrix.Translation((0, 0, l / 2))
def chalkboard():
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    w, h = 1500, 615; g = np.random.default_rng(4); im = Image.new("RGB", (w, h), (38, 62, 52)); d = ImageDraw.Draw(im); f = lambda s: ImageFont.truetype(FONT2, s)
    d.text((90, 60), "MANGA CLUB", font=f(92), fill=(236, 236, 226)); d.line((90, 168, 700, 160), fill=(240, 205, 110), width=7); [d.text((100, 200 + i * 72), t, font=f(48), fill=c) for i, (t, c) in enumerate((("Today: volume 1 swap", (228, 228, 218)), ("Bring one, borrow one", (228, 228, 218)), ("Next week: draw a page", (238, 160, 170))))]
    X = 960; d.rectangle((X, 70, X + 420, 540), outline=(230, 230, 220), width=5); d.line((X, 250, X + 420, 210), fill=(230, 230, 220), width=5); d.line((X + 230, 230, X + 200, 540), fill=(230, 230, 220), width=5); [d.line((X + 320, 130, X + 320 + 150 * math.cos(a), 130 + 150 * math.sin(a)), fill=(240, 205, 110), width=3) for a in [i * .42 for i in range(6, 12)]]; d.ellipse((X + 60, 330, X + 150, 420), outline=(238, 160, 170), width=5); d.arc((X + 270, 300, X + 380, 430), 20, 300, fill=(150, 205, 225), width=6); d.rectangle((X + 2, 212, X + 418, 252), outline=None)
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(.8))).astype("f4") / 255; from scipy.ndimage import gaussian_filter; n = gaussian_filter(g.random((h, w)), (14, 60)); n = (n - n.min()) / (n.max() - n.min()); a = a * (.9 + .12 * g.random((h, w, 1))) + (n[..., None] - .4) * .07; return np_image("chalkimg", np.clip(a, 0, 1) ** 2.2)

def cabin():
    air((.7, .8, 1), .15)
    log = wood("log", W("#4c3323"), W("#a08058"), .5, "x", bump=.7); logz = wood("logz", W("#4c3323"), W("#a08058"), .5, "z", bump=.7); st = blocks("fieldstone", W("#8d8679"), W("#5f5a52"), W("#3b3733"), .36, .19, .02, .95, 1, .9, var=.3); iron = mat("iron", (.02, .02, .022), .5, .7)
    holes = [(1.75, 3.35, .95, 2.25)]; shell(4.8, 4.8, 3.0, mat("chink", W("#6b4a2c"), .9), planks("floor", W("#4a2c17"), W("#99693f"), .4, 1.8, .19, .005, .05), log, back=holes)
    z = .09
    while z < 3.0:   # the logs of the wall
        segs = [(-1.62, 4.8)] if not (.95 < z < 2.25) else [(-1.62, 1.75), (3.35, 4.8)]
        for a, b in segs: tube([(a, .045, z), (b, .045, z)], .098, log, smooth=False)
        z += .18
    for y in (-1.0, -2.5): tube([(-4.8, y, 2.92), (4.8, y, 2.92)], .12, log, smooth=False)
    window("back", -.06, *holes[0], logz, 2, 2, .035, .08, sill=log); view("back", 0, *holes[0], snowview(), 1.0, (.1, .1, .9, .9), away=2.2, grow=1.2); area((2.55, .6, 1.6), (1.5, 1.2), 150, (.75, .87, 1), (2, -3, .5)); area((0, -5, 2.8), (6, 2), 110, (.95, .95, 1), (0, -.4, 1))
    check = mat("check", W("#8c2f2a"), .9, sheen=.5, bump=.1); [drape(a, b, .8, 2.4, -.12, check, 3, .035, seed=int(a * 9)) for a, b in ((1.5, 1.82), (3.28, 3.6))]; tube([(1.4, -.12, 2.42), (3.7, -.12, 2.42)], .012, iron, smooth=False)
    # the fireplace
    hx = -3.25; wall("back", -.42, hx - 1.05, hx + 1.05, 0, 1.32, st, [(hx - .52, hx + .52, .12, .92)], .4); [wall("side", x, -.42, 0, 0, 1.32, blocks("fs2", W("#8d8679"), W("#5f5a52"), W("#3b3733"), .36, .19, .02, .95, 1, .9, plane="yz")) for x in (hx - 1.05, hx + 1.05)]; wall("back", -.22, hx - .72, hx + .72, 1.32, 3.0, st); [wall("side", x, -.22, 0, 1.32, 3.0, blocks("fs2b", W("#8d8679"), W("#5f5a52"), W("#3b3733"), .36, .19, .02, .95, 1, .9, plane="yz")) for x in (hx - .72, hx + .72)]
    box(hx - 1.2, hx + 1.2, -.6, 0, 1.3, 1.42, log, .02); box(hx - .56, hx + .56, -.04, -.02, .1, .95, mat("soot", (.015, .012, .01), 1), 0); box(hx - 1.15, hx + 1.15, -1.0, -.4, 0, .08, mat("hearth", W("#5b5853"), .9, bump=.6, bscale=30), .02)
    for i, (dx, dy, dz, t) in enumerate(((-.05, -.24, .2, .1), (.04, -.32, .19, -.12), (0, -.27, .3, .35))): tube([(hx + dx - .34 * math.cos(t), dy - .34 * math.sin(t) * .3, dz), (hx + dx + .34 * math.cos(t), dy + .34 * math.sin(t) * .3, dz + .02)], .055, mat("char", W("#2a1a10"), 1, bump=.8, bscale=50), smooth=False)
    r = random.Random(4)
    for i in range(16):
        x = hx + r.gauss(0, .17); h = r.uniform(.16, .42) * (1 - abs(x - hx) * 1.3); w = r.uniform(.03, .06); y = -.28 + r.uniform(-.07, .07); s1 = r.uniform(-.05, .05); n = 14
        v = []
        for j in range(n + 1): t = j / n; ww = w * (math.sin(math.pi * min(1, t * .78 + .22)) ** 1.1) * (1 - t * .5); c = x + s1 * math.sin(t * 4 + i); v += [(c - ww, y, .24 + h * t), (c + ww, y, .24 + h * t)]
        obj("flame", v, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(n)], glow("fire%d" % (i % 3), [(1, .28, .04), (1, .42, .09), (1, .6, .2)][i % 3], [5, 8, 13][i % 3]), smooth=True, group="lamp")
    soft(.7, .2, .06, glow("ember", (1, .2, .03), 6), (hx, -.28, .17), e=.7); [bulb((hx + dx, -.36, .5), 26, (1, .5, .2), .12) for dx in (-.18, .2)]; bulb((hx, -1.0, .75), 30, (1, .55, .26), .22); area((0, -4.4, 2.8), (6, 1.5), 90, (1, .82, .62), (0, -.3, 1), group="lamp")
    candle(hx - .95, -.35, 1.42, .16, .03, 5); candle(hx - .82, -.42, 1.42, .1, .03, 4); books(hx - .55, hx + .1, -.36, 1.42, "old", (.17, .24), (.02, .04), .16, 3); clock_ = None; glb("GlassVaseFlowers", (hx + .82, -.3, 1.42), height=.3); lathe([(.001, 0), (.05, 0), (.06, .07), (.05, .13), (.045, .13), (.04, .02), (.001, .02)], mat("mugw", W("#b8452f"), .35, coat=.5), (hx + .45, -.38, 1.42)); frame(hx - .42, hx + .42, 1.72, 2.36, logz, picture("p1", art("hills"), rough=.5, crop=(0, .25, 1, .95)), y=-.22, mount=.02, bar=.04)
    # firewood
    for i in range(24): c, w = i % 6, i // 6; cx, cz = -1.9 + c * .115 + (w % 2) * .055, .07 + w * .1; cyl(0, 0, 0, .36, .052, mat("logend%d" % (i % 3), W(["#b98a58", "#a87646", "#c79a68"][i % 3]), .85, bump=.3), 14).matrix_world = Matrix.Translation((cx, -.42, cz)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
    placed((-1.95, -1.75, 0), .85, armchair, mat("hide", W("#6e3f22"), .5, bump=.12, bscale=60, coat=.15), logz, .88); drape(-2.35, -1.75, .5, .98, -1.4, check, 3, .02) if False else None
    placed((3.1, -1.15, 0), -.5, armchair, mat("tweed", W("#6d7358"), .95, sheen=.4, bump=.3, bscale=300), logz, .88); placed((2.15, -1.05, 0), 0, table, .5, .5, .5, log, logz, round_=True); stack(2.2, -1.0, .5, 5, "manga", seed=4); lathe([(.001, 0), (.06, 0), (.06, .01), (.045, .02), (.045, .15), (.055, .16), (.02, .2), (.001, .2)], iron, (2.02, -1.15, .5), 20); bulb((2.02, -1.15, .62), 9, (1, .6, .25), .03); floor_lamp(4.15, -.55, 1.6, iron, shade("lampshade", W("#e9cd9a"), .5), 85)
    flat_rug(-4.0, -1.1, -2.9, -1.0, persian("rugtex", "#7a2b22", "#26384a", "#cdb68c", 2.9, 1.9)); rug(1.7, 4.2, -2.4, -.6, mat("sheep", W("#ddd5c4"), 1, sheen=.7, bump=1, bscale=100), .03)
def snowview():
    import numpy as np
    from scipy.ndimage import gaussian_filter
    g = np.random.default_rng(6); h, w = 600, 800; t = np.linspace(0, 1, h)[:, None, None]; im = np.ones((h, w, 3)) * (np.array((.34, .47, .66)) * (1 - t) + np.array((.85, .84, .88)) * t)
    for k, (base, c, hh) in enumerate(((.62, (.42, .52, .62), .22), (.72, (.24, .33, .38), .34), (.86, (.10, .16, .17), .55))):
        x = -30
        while x < w + 30:
            H = hh * h * g.uniform(.6, 1.1); b = base * h + g.uniform(-6, 10)
            for y in range(int(b - H), int(b)):
                if 0 <= y < h:
                    q = (y - (b - H)) / H; ww = H * .21 * q * (.62 + .38 * ((q * 9) % 1)); a, z = int(max(0, x - ww)), int(min(w, x + ww))
                    if z > a: s = np.clip((np.linspace(-1, 1, z - a) * -.35 + .42 - (q * 9) % 1) * 2.2 + g.normal(0, .12, z - a), 0, .85)[:, None]; im[y, a:z] = np.array(c) * (1 - s) + np.array((.86, .9, .97)) * s
            x += H * g.uniform(.24, .42)
        cols = (base * h + 9 * np.sin(np.arange(w) * .011 + k * 2)).astype(int); im[np.arange(h)[:, None] > cols[None]] = np.array((.80, .85, .93)) * (1 - .1 * (2 - k))
    im = gaussian_filter(im, (1.6, 1.6, 0))
    for _ in range(420): y, x, r = int(g.integers(h)), int(g.integers(w)), int(g.integers(1, 4)); im[y:y + r, x:x + r] = (1, 1, 1)
    return np_image("snowimg", gaussian_filter(im, (.8, .8, 0)))

def sea():
    air((.1, .4, .7), .05)
    navy = mat("navy", W("#16303f"), .45, coat=.15); black = mat("black", (.012, .015, .02), .3, .3); sand = mat("sand", W("#a08f68"), 1, bump=.8, bscale=80); holes = [(-4.75, -1.32, .42, 2.72), (1.32, 4.75, .42, 2.72)]
    shell(4.8, 4.8, 3.1, navy, planks("floor", W("#101a21"), W("#22343f"), .16, 2.4, .5, .003, .6, (.01, .014, .018)), mat("ceil", (.01, .015, .02), .7), back=holes)
    import numpy as np; t = np.linspace(0, 1, 300)[:, None, None]; g = np.random.default_rng(2); im = np.ones((300, 600, 3)) * (np.array((.03, .36, .62)) * (1 - t) ** 1.5 + np.array((.002, .035, .11))); yy, xx = np.mgrid[0:300, 0:600]
    for _ in range(26): a, w, k = g.uniform(-50, 650), g.uniform(5, 24), g.uniform(.03, .12); d = np.abs(xx - a - (yy * .42)) / w; im += (np.exp(-d * d) * k * np.clip(1 - yy / 270, 0, 1))[..., None] * np.array((.5, .95, 1))
    deep = picture("deep", np_image("deepimg", im), 1.15); r = random.Random(12)
    for a, b, c, e in holes:
        for q in ((a, a + .05), (b - .05, b)): box(q[0], q[1], -.03, .02, c, e, black, .006)
        box(a, b, -.03, .02, c, c + .05, black, .006); box(a, b, -.03, .02, e - .05, e, black, .006); quad([(a, 0, c), (b, 0, c), (b, 0, e), (a, 0, e)], glassy("tank", (.93, .98, 1)))
        o1, o2 = (a - 4, b + .4) if a < 0 else (a - .4, b + 4); quad([(o1, 3.2, c - .6), (o2, 3.2, c - .6), (o2, 3.2, e + .9), (o1, 3.2, e + .9)], deep, "lamp"); inner = b + .05 if a < 0 else a - .05; quad([(inner, .18, c - .3), (inner, 3.2, c - .3), (inner, 3.2, e + .9), (inner, .18, e + .9)], glow("deepside", (.004, .05, .11), .6), "lamp"); soft(o2 - o1, 3.2, .5, sand, ((o1 + o2) / 2, 1.8, c - .05), e=.2, n=20); area(((a + b) / 2, 1.5, e + .6), (b - a, 2.4), 150, (.45, .88, 1), ((a + b) / 2, 1.5, 0), group="lamp"); area(((a + b) / 2, -.08, (c + e) / 2), (b - a, e - c), 44, (.18, .62, .9), ((a + b) / 2 * .85, -3, .4), group="lamp")
        for i in range(13):   # corals
            x, y = r.uniform(a + .15, b - .15), r.uniform(.45, 2.3); z = c + .12; col = r.choice(["#e8556a", "#f09a3e", "#b765c9", "#f2c14b", "#ee7fa0", "#5fc6b0"]); m = mat("coral" + col, W(col), .8, bump=.6, bscale=60, sub=.1); k = r.random()
            if k < .5:
                for _ in range(r.randint(9, 16)): q = r.uniform(0, 6.28); l = r.uniform(.12, .42); o = r.uniform(.05, .2); tube([(x, y, z), (x + math.cos(q) * o * .5, y + math.sin(q) * o * .5, z + l * .55), (x + math.cos(q) * o, y + math.sin(q) * o, z + l)], r.uniform(.010, .02), m, res=4)
            elif k < .78: soft(r.uniform(.2, .45), r.uniform(.2, .4), r.uniform(.16, .34), m, (x, y, z + .05), e=.95, n=16)
            else:
                for j in range(4): lathe([(.001, 0), (.02, .0), (.02 + .05 * (j + 1), .06 + .05 * j), (.03 + .05 * (j + 1), .075 + .05 * j), (.001, .03)], m, (x + r.uniform(-.1, .1), y, z + .02), 24)
        for i in range(9): x, y = r.uniform(a + .1, b - .1), r.uniform(.6, 2.6); h = r.uniform(.5, 1.5); w = .035; v = []; n = 16; p = r.uniform(0, 6); [v.extend([(x + .08 * math.sin(j * .5 + p) - w, y, c + h * j / n), (x + .08 * math.sin(j * .5 + p) + w * (1 - j / n), y + .02, c + h * j / n)]) for j in range(n + 1)]; obj("kelp", v, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(n)], shade("kelp", W("#4f8a3a"), .5), smooth=True)
        for sc in range(3):   # schools of fish
            sx, sy, sz = r.uniform(a + .6, b - .6), r.uniform(.6, 2.4), r.uniform(c + .8, e - .35); col = r.choice([("#f58a1f", "#fff2dc"), ("#ffd437", "#1f2b55"), ("#4fa8f0", "#ffe14a"), ("#dfe9ee", "#7fa6b8")]); di = r.choice((-1, 1)); [fish(sx + r.gauss(0, .3), sy + r.gauss(0, .2), sz + r.gauss(0, .17), r.uniform(.07, .13), di, *col, seed=i) for i in range(12)]
        fish((a + b) / 2 + .5, 1.7, 2.1, .42, 1 if a < 0 else -1, "#6f8796", "#c9d6db", shark=True)
    box(-3.9, -2.0, -1.75, -1.3, .36, .44, wood("oak", W("#4a2f1c"), W("#8f6844"), .4, "x", coat=.2), .015); [box(x - .04, x + .04, -1.7, -1.35, 0, .36, black, .005) for x in (-3.6, -2.3)]; box(2.1, 4.0, -1.75, -1.3, .36, .44, wood("oak", W("#4a2f1c"), W("#8f6844"), .4, "x"), .015); [box(x - .04, x + .04, -1.7, -1.35, 0, .36, black, .005) for x in (2.4, 3.7)]; stack(-3.3, -1.52, .44, 4, "manga", seed=3); stack(2.6, -1.52, .44, 3, "manga", seed=8)
    area((0, -1.9, 3.05), (2.4, .3), 60, (.8, .92, 1), (0, -.3, 1), group="lamp"); area((0, -5, 2.8), (6, 2), 22, (.4, .7, 1), (0, -.4, 1), group="lamp"); tube([(-1.28, -.03, 2.8), (1.28, -.03, 2.8)], .01, glow("aqua", (.3, .8, 1), 9), "lamp", smooth=False)
def fish(x, y, z, l, d, c1, c2, seed=0, shark=False):
    r = random.Random(seed); m1, m2 = mat("fish" + c1, W(c1), .35, coat=.4), mat("fish" + c2, W(c2), .4, coat=.3); n = 14; v = []; f = []; k = 10; hh, ww = (.17, .13) if shark else (.27, .12)
    for i in range(n + 1): t = i / n; s = math.sin(math.pi * t ** .72) ** .85 * (1 - .15 * t) + .02; [v.append((d * l * (.5 - t), l * ww * s * math.cos(a), l * hh * s * math.sin(a))) for a in [2 * math.pi * j / k for j in range(k)]]
    f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n) for j in range(k)]; o = obj("fish", v, f, m1, (x, y, z), (0, r.uniform(-.15, .15), r.uniform(-.3, .3)), smooth=True); o.data.materials.append(m2)
    for p in o.data.polygons:
        t = (p.index // k) / n
        if (not shark and (.24 < t < .34 or .56 < t < .66)) or (shark and p.normal.z < -.25): p.material_index = 1
    T = lambda pts: obj("fin", [(d * l * a, 0, l * b) for a, b in pts], [tuple(range(len(pts)))], m1, (x, y, z), o.rotation_euler); T([(-.44, 0), (-.72, .24 if not shark else .3), (-.62, 0), (-.72, -.22 if not shark else -.14)]); T([(.12, hh * .8), (-.05, hh * 1.65), (-.25, hh * .5)]); T([(.05, -hh * .8), (-.08, -hh * 1.4), (-.18, -hh * .6)])

def ink():
    air((.85, .92, 1), .35)
    white = mat("paint", W("#e6e3da"), .75, bump=.05, bscale=240); oak = wood("oak", W("#7a5230"), W("#c49a68"), .4, "x", coat=.1); oakz = wood("oakz", W("#7a5230"), W("#c49a68"), .4, "z", coat=.1); black = mat("black", (.02, .02, .022), .4, .6); cork = mat("corkb", W("#b98d5a"), .95, bump=.4, bscale=150, var=.15, vscale=60); steel = mat("steel", (.6, .62, .64), .25, 1)
    shell(4.7, 4.7, 2.8, white, planks("floor", W("#80603f"), W("#c4a276"), .36), mat("ceil", W("#eceae4"), .7), lhole=[(-3.7, -1.0, .8, 2.45)], skirt=(.1, white)); window("side", -4.7, -3.7, -1.0, .8, 2.45, black, 3, 2, sill=oak); view("side", -4.7, -3.7, -1.0, .8, 2.45, outlook("park", (.05, .44, .37, .68)), 1.4, (0, 0, 1, 1), away=2.5)
    area((-5.1, -2.35, 1.65), (2.6, 1.6), 380, (.9, .95, 1), (0, -2, .8)); sun((.88, .32, -.5), 4.6, (1, .88, .7)); area((0, -5, 2.7), (6, 2), 140, (.97, .98, 1), (0, -.4, 1))
    pages = [mangapage(i) for i in range(12)]; pm = [picture("mp%d" % i, p, rough=.9) for i, p in enumerate(pages)]
    def pin(x, z, w, i, t=0, y=-.012, m=None): h = w * 1.42; o = quad([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], m or pm[i % 12]); o.location = (x, y, z); o.rotation_euler = (0, t, 0); lathe([(.001, 0), (.006, 0), (.006, .008), (.001, .01)], mat("pin", (.75, .05, .04), .3, coat=1), (x, y, z + h * .46), 12, (math.pi / 2, 0, 0))
    r = random.Random(3); box(-3.95, -1.5, -.03, 0, 1.38, 2.42, cork, .002); [box(*q, oak, .003) for q in ((-3.98, -1.47, -.04, 0, 1.35, 1.38), (-3.98, -1.47, -.04, 0, 2.42, 2.45), (-3.98, -3.95, -.04, 0, 1.35, 2.45), (-1.5, -1.47, -.04, 0, 1.35, 2.45))]
    for i in range(12): pin(-3.72 + (i % 6) * .4 + r.uniform(-.02, .02), 2.16 - (i // 6) * .5 + r.uniform(-.02, .02), .3, i, r.uniform(-.04, .04), -.034)
    # the drawing table, tilted, with a page on it
    box(-3.7, -1.75, -1.0, -.25, .72, .755, oak, .006); [box(x - .025, x + .025, y - .025, y + .025, 0, .72, oakz, .004) for x in (-3.62, -1.83) for y in (-.92, -.33)]
    T = Matrix.Translation((-2.85, -.66, .86)) @ Matrix.Rotation(.36, 4, "X"); b = box(-.42, .42, -.3, .3, -.012, .012, white, .004); bpy.context.view_layer.update(); b.matrix_world = T; o = quad([(-.17, -.24, .014), (.17, -.24, .014), (.17, .24, .014), (-.17, .24, .014)], pm[4]); o.matrix_world = T; o = quad([(-.38, -.2, .0135), (-.22, -.2, .0135), (-.22, .03, .0135), (-.38, .03, .0135)], pm[7]); o.matrix_world = T; box(-3.2, -2.5, -.5, -.42, .755, .93, oak, .006)
    for i, x in enumerate((-2.18, -2.07, -1.97)): lathe([(.001, 0), (.032, 0), (.034, .04), (.018, .055), (.018, .068), (.001, .068)], mat("inkb", (.008, .008, .012), .1, coat=1), (x, -.45 - i * .05, .755), 24); cyl(x, -.45 - i * .05, .823, .84, .02, mat("cap%d" % i, W(["#c23b2b", "#d7d2c4", "#2b4f8c"][i]), .4), 20)
    for x, n in ((-3.5, 9), (-1.95, 7)):
        lathe([(.001, .0), (.042, 0), (.042, .1), (.038, .1), (.038, .01), (.001, .01)], mat("cup%s" % x, W("#3f5f66"), .35, coat=.4), (x, -.7, .755), 28); [tube([(x + r.uniform(-.015, .015), -.7 + r.uniform(-.015, .015), .77), (x + r.uniform(-.06, .06), -.7 + r.uniform(-.05, .05), .755 + r.uniform(.16, .23))], .004, mat("pen%d" % (i % 5), W(["#c23b2b", "#e2b23a", "#2b4f8c", "#1b1b1d", "#3f7f55"][i % 5]), .4), smooth=False) for i in range(n)]
    lx, ly = -2.3, -.3; tube([(lx, ly, .755), (lx, ly, .8), (lx + .1, ly, 1.2)], .009, steel, smooth=False); tube([(lx + .1, ly, 1.2), (lx - .32, ly - .22, 1.42)], .009, steel, smooth=False); lathe([(.085, 0), (.06, .09), (.02, .13), (.001, .13)], mat("lampred", W("#b8452f"), .3, coat=.6), (lx - .36, ly - .25, 1.32)); spot((lx - .36, ly - .25, 1.38), (lx - .5, ly - .4, .8), 40, 105); bulb((lx - .36, ly - .25, 1.31), 5)
    glb("SheenChair", (-2.75, -1.55, 0), height=.86, rot=math.pi * .95)
    # paper, tools and books on the right
    box(1.45, 3.35, -.42, -.02, 0, .82, white, .006); [box(1.47 + i * .47, 1.92 + i * .47, -.432, -.42, .06 + j * .19, .235 + j * .19, white, .004) for i in range(4) for j in range(4)]; [box(1.62 + i * .47, 1.77 + i * .47, -.45, -.432, .14 + j * .19, .152 + j * .19, black, .002) for i in range(4) for j in range(4)]; box(1.42, 3.38, -.45, 0, .82, .85, oak, .005)
    [stack(1.72 + i * .3, -.24, .85, n, "manga", seed=i + 3) for i, n in enumerate((7, 4, 9))]; [tube([(2.75 + r.uniform(-.06, .06), -.2 + r.uniform(-.05, .05), .87), (2.75 + r.uniform(-.12, .12), -.2 + r.uniform(-.08, .08), 1.35 + r.uniform(0, .2))], .018, mat("roll", W("#eee9dc"), .9), smooth=False) for _ in range(7)]; lathe([(.001, 0), (.11, 0), (.12, .28), (.115, .28), (.105, .01), (.001, .01)], mat("bin", W("#c9a46b"), .9, bump=.5, bscale=90), (2.75, -.2, .85)); leaf_plant(3.15, -.22, .85, .5, 16, 6, mat("potw", (.8, .78, .75), .4), .2, (.05, .1), potr=.08, poth=.13)
    tube([(1.35, -.03, 2.36), (4.55, -.03, 2.36)], .003, black, smooth=False)
    for i in range(8): x = 1.55 + i * .4; pin(x, 2.13, .3, i + 5, r.uniform(-.02, .02), -.035); box(x - .008, x + .008, -.045, -.022, 2.33, 2.38, oakz, .001)
    placed((4.05, -.75, 0), -.35, armchair, mat("lin2", W("#7d8a72"), .95, sheen=.5, bump=.25, bscale=280), oakz, .84); floor_lamp(3.52, -.35, 1.55, black, shade("lampshade", W("#efe2c4"), .55), 55) ; leaf_plant(-4.25, -.5, 0, 1.55, 24, 9, mat("terracotta", W("#b5653f"), .8, bump=.2), .34); rug(-4.0, -1.35, -2.5, -.75, mat("wool", W("#8c8f8a"), .95, sheen=.4, bump=.9, bscale=160), .02)
def mangapage(k):   # a made-up page: panels, speed lines, a face or a skyline, all blots and strokes
    import numpy as np
    from PIL import Image, ImageDraw
    g = random.Random(k * 17 + 3); w, h = 420, 596; im = Image.new("L", (w, h), 246); d = ImageDraw.Draw(im); y = 26
    while y < h - 70:
        ph = min(g.randint(110, 215), h - 26 - y); cut = g.random(); xs = [26, w - 26] if cut < .3 else [26, int(w * g.uniform(.35, .65)), w - 26]
        for a, b in zip(xs, xs[1:]):
            a, b = a + 3, b - 3; p = Image.new("L", (b - a, ph - 8), 250); q = ImageDraw.Draw(p); W_, H_ = p.size; t = g.randint(0, 5)
            if t == 0: cx, cy = W_ * g.uniform(.3, .7), H_ * g.uniform(.3, .7); [q.line((cx + math.cos(u) * W_, cy + math.sin(u) * W_, cx + math.cos(u) * W_ * g.uniform(.2, .35), cy + math.sin(u) * W_ * g.uniform(.2, .35)), fill=20, width=g.randint(1, 4)) for u in [i * .07 for i in range(90)]]
            elif t in (1, 2):
                q.rectangle((0, 0, W_, H_), fill=g.choice((250, 200, 60))); cx, cy, R_ = W_ * .5, H_ * .62, min(W_, H_) * .34; q.ellipse((cx - R_ * .8, cy - R_, cx + R_ * .8, cy + R_), fill=250, outline=10, width=3); q.polygon([(cx - R_ * 1.05, cy + R_ * .1), (cx - R_ * .9, cy - R_ * 1.2), (cx - R_ * .3, cy - R_ * 1.5), (cx + R_ * .2, cy - R_ * 1.35), (cx + R_ * .95, cy - R_ * 1.1), (cx + R_ * 1.05, cy + R_ * .15), (cx + R_ * .6, cy - R_ * .35), (cx + R_ * .3, cy - R_ * .15), (cx, cy - R_ * .5), (cx - R_ * .35, cy - R_ * .15), (cx - R_ * .65, cy - R_ * .4)], fill=12); [q.ellipse((cx + e * R_ * .36 - R_ * .13, cy - R_ * .02, cx + e * R_ * .36 + R_ * .13, cy + R_ * .32), fill=15) for e in (-1, 1)]; q.line((cx - R_ * .12, cy + R_ * .62, cx + R_ * .14, cy + R_ * .6), fill=10, width=3)
            elif t == 3: q.rectangle((0, 0, W_, H_), fill=225); [q.rectangle((x, H_ * g.uniform(.25, .75), x + W_ * .13, H_), fill=g.choice((20, 70, 130))) for x in np.arange(0, W_, W_ * .12)]; q.ellipse((W_ * .65, H_ * .08, W_ * .85, H_ * .08 + W_ * .2), fill=252)
            elif t == 4: q.rectangle((0, 0, W_, H_), fill=14); [q.line((g.uniform(0, W_), 0, g.uniform(0, W_), H_), fill=245, width=2) for _ in range(9)]
            else: [q.ellipse((x, yy, x + 3, yy + 3), fill=90) for x in range(0, W_, 7) for yy in range(0, H_, 7)]
            if g.random() < .6: bx, by = W_ * g.uniform(.05, .5), H_ * g.uniform(.04, .3); bw, bh = W_ * .42, H_ * .26; q.ellipse((bx, by, bx + bw, by + bh), fill=252, outline=8, width=2); [q.line((bx + bw * .25, by + bh * (.35 + i * .16), bx + bw * .75, by + bh * (.35 + i * .16)), fill=60, width=2) for i in range(3)]
            im.paste(p, (a, y)); d.rectangle((a, y, b, y + ph - 8), outline=8, width=3)
        y += ph
    a = np.repeat((np.asarray(im).astype("f4") / 255)[..., None], 3, 2) * np.array((1, .985, .955)); return np_image("page%d" % k, a ** 2.2)

def own():
    air((.9, .95, 1), .4)
    white = mat("paint", (.8, .8, .8), .8, bump=.05, bscale=240); trim = mat("white", W("#efece4"), .45); black = mat("black", (.02, .02, .022), .4, .6)
    shell(4.7, 4.7, 2.8, white, planks("floor", W("#7d5a38"), W("#c69f70"), .36), mat("ceil", W("#efeeea"), .7), lhole=[(-3.8, -1.0, .5, 2.4)], skirt=(.1, trim)); window("side", -4.7, -3.8, -1.0, .5, 2.4, trim, 3, 2); view("side", -4.7, -3.8, -1.0, .5, 2.4, outlook("park", (.05, .44, .37, .68)), 1.4, (0, 0, 1, 1), away=2.5); area((-5.1, -2.4, 1.5), (2.7, 1.8), 380, (.92, .96, 1), (0, -2, .8)); sun((.88, .3, -.5), 4.2, (1, .88, .7)); area((0, -5, 2.7), (6, 2), 170, (.98, .98, 1), (0, -.4, 1))
    leaf_plant(-2.15, -.55, 0, 1.6, 26, 9, mat("pot", (.72, .69, .64), .5), .38); placed((-3.4, -.95, 0), .3, armchair, mat("lin3", W("#b9b2a4"), .95, sheen=.5, bump=.25, bscale=280), wood("oakz", W("#7a5230"), W("#c49a68"), .4, "z")); floor_lamp(2.0, -.45, 1.62, black, shade("lampshade", W("#efe2c4"), .55), 80); placed((3.1, -.65, 0), 0, table, .5, .5, .5, wood("oak", W("#7a5230"), W("#c49a68"), .4, "x"), black, round_=True); stack(3.1, -.65, .5, 6, "manga", seed=4); placed((3.95, -.9, 0), -.35, armchair, mat("lin3", W("#b9b2a4"), .95), wood("oakz", W("#7a5230"), W("#c49a68"), .4, "z")); rug(-4.2, -1.5, -2.4, -.8, mat("wool", W("#cfc9bd"), .95, sheen=.4, bump=.9, bscale=160), .02)

def art(kind):   # small pictures made here: prints for the walls
    import numpy as np
    n = "art-" + kind
    if n in bpy.data.images: return bpy.data.images[n]
    w, h = 300, 400; y, x = np.mgrid[0:h, 0:w]; u, v = x / w, y / h; im = np.ones((h, w, 3)) * W("#e9dfc8")
    if kind == "hills":
        im[:] = W("#e8cfa4"); im[np.hypot(u - .66, (v - .3) * 1.33) < .13] = W("#c8553d")
        for a, c, p in ((.5, "#8fa79a", 1.2), (.62, "#5d7f78", 2.6), (.76, "#2f5257", 4.1)): im[v > a + .05 * np.sin(u * 7 + p) + .02 * np.sin(u * 17 + p)] = W(c)
    if kind == "wave":
        im[:] = W("#ece2cb")
        for i in range(9): im[np.abs(v - (.28 + i * .07) - .045 * np.sin(u * 9 + i * .9)) < .014 + .002 * i] = W(["#1f3f5b", "#c8553d", "#1f3f5b"][i % 3])
    if kind == "sun":
        im[:] = W("#21303c"); r = np.hypot(u - .5, (v - .42) * 1.33); im[r < .27] = W("#e8b04a"); im[(r < .27) & (np.sin(v * 95) > .35) & (v > .4)] = W("#21303c"); im[v > .72] = W("#c8553d")
    if kind == "ink":   # one brushstroke, nearly a circle
        im[:] = W("#f1ecdf"); r = np.hypot(u - .5, (v - .45) * 1.33); a = (np.arctan2((v - .45) * 1.33, u - .5) + 2.2) % (2 * np.pi); g = np.random.default_rng(3); dry = np.sin(r * 420 + np.sin(a * 3) * 2) > 1.35 - a / 2 / np.pi * 1.25; ww = .036 + .03 * np.sin(a * .5 + .3); im[(np.abs(r - .29 - .012 * np.sin(a * 2)) < ww) & (a > .25) & ~(dry & (a > 2.6))] = W("#141414"); im[(np.abs(u - .72) < .03) & (np.abs(v - .82) < .025)] = W("#b5321f")
    if kind == "map":
        im[:] = W("#d9c08d"); q = np.sin(u * 9) + np.sin(v * 7 + 2) + .6 * np.sin(u * 19 + v * 13); im[q > .5] = W("#a8895a"); im[np.abs(q - .5) < .06] = W("#5b3d20"); im[(np.abs(u * 8 % 1 - .5) > .49) | (np.abs(v * 10 % 1 - .5) > .49)] *= .8
    i = bpy.data.images.new(n, w, h, float_buffer=True); px = np.ones((h, w, 4), "f4"); px[..., :3] = im; i.pixels.foreach_set(px[::-1].ravel()); i.pack(); return i

if __name__ == "__main__":
    import sys
    n = sys.argv[1]; px = int(sys.argv[2]) if len(sys.argv) > 2 else 2400; spp = int(sys.argv[3]) if len(sys.argv) > 3 else 48
    reset(); globals()[n](); shoot(n, px, spp, blur=LOOK.get(n, {}).get("blur", 0))
