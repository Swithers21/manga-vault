# The rooms

Each room in Manga Vault is a 3D scene, built and rendered here with Blender's Python package, then printed as three small
pictures (day, evening, night) from one render. Nothing in this folder goes on the website; what it makes goes in `rooms/`
and `things/`.

- `kit.py`: walls, floors, wood, brick, windows, lamps, furniture and books, and the camera. The camera looks straight at the
  back wall from 5.6 m away and 1.45 m up, so the front of a bookcase keeps its true shape and the app can draw it there.
- `rooms.py`: one function for each room, and how each is printed (`LOOK`).
- `develop.py`: takes the noise out, mixes the daylight, the sun and the lamps for each time of day, and saves the pictures. It
  also saves the light that falls where the bookcases stand (`-light`), which the app lays over the books.
- `things.py`: the little things for the shelves. `masks.py`: where the wall and floor show in "Your own" room.

To make a room again:

```
pip install bpy OpenEXR oidn tbb scipy pillow fonttools brotli
python rooms.py library 960 14      # a quick look: /tmp/r/library.exr
python develop.py library           # /tmp/r/out/library-day.webp, ...
```

At full size: `shoot("library", 2400, 18)`. Between -1.1 and 1.1 m the wall has to stay bare: that's where the bookcases go, and
the app repeats that part (every other piece mirrored) when there are more of them. After changing a picture, raise `PRINT` in
`js/rooms.js`.

`ROOM_ASSETS` (`/tmp/as` by default) holds what's made by others:

| What | From | License |
| --- | --- | --- |
| SheenWoodLeatherSofa, DiffuseTransmissionPlant (DGG; originals by Fran Calvente and Rico Cilliers), GlamVelvetSofa, SpecularSilkPouf (Wayfair) | [glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) | CC BY 4.0 |
| SheenChair, GlassVaseFlowers, DiffuseTransmissionTeacup, BoomBox | the same | CC0 |
| `hdri/*.exr` | [@pmndrs/assets](https://github.com/pmndrs/assets), from Poly Haven | CC0 |
| `pedestrian_overpass_1k.hdr` | three.js examples, from Poly Haven | CC0 |
| `earth.jpg` | three.js examples, from [Solar System Scope](https://www.solarsystemscope.com/textures/) | CC BY 4.0 |
| `fonts/head.ttf`, `fonts/hand.ttf` | Dela Gothic One and Righteous, from `fonts/` | OFL |
