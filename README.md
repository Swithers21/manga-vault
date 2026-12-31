# Manga Vault

A private, fan-made app for a manga collection: every volume on true-to-size IKEA BILLY bookcases, what's missing from
each set, what it's all worth, where to buy more, and what to read next. Not connected with any publisher or with IKEA.

- **The app**: `index.html`, `app.css`, `js/`, `vendor/`, `fonts/`, `icons/`. No build step; `sw.js` makes it work offline.
- **Finding manga** (`js/lookup.js`): series, side stories and light novels from AniList; English volumes, omnibuses,
  deluxe editions and box sets from Open Library, Wikipedia and Apple Books. The app asks them itself; no keys.
- **The shelves**: `js/shelves.js` has BILLY's measurements and fits the books, by each one's real height and thickness
  (`js/formats.js` for what's usual). `js/spines.js` draws the spines; `js/screens/cutter.js` cuts real ones from a photo.
- **The rooms**: pictures in `rooms/`, made in 3D (`tools/rooms`); `js/rooms.js` (which there are, and the app's colors for each), `js/scene.js` (the bookcases standing in them).
- **Your collection** is kept on each device, and in your own Google Drive with sync on (`js/sync.js`, `js/google.js`).
  Nobody's collection is in here.
- **Tests**: `node --test tests/lookup.test.mjs`, and `pip install playwright pillow`, then `python -m unittest discover -s tests`.

Every push to `main` tests and publishes the website (Settings > Pages > Source: GitHub Actions).
