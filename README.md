# Our Museum

A small 3D museum for two people, built with three.js. Walk the hall together, step up to each photo, sit on the bench, watch the film, and wait for the question at the end.

**Live:** https://spacecodng.github.io/our-museum/

Controls: `W A S D` to walk, drag to look, `Shift` to run, `E` to view a photo, `F` to sit. On a phone, use the left thumb to walk and the right thumb to look.

## Build

```
npm install
python tools/photos.py path/to/photos
npm run build
```

- `dist/Our Museum.html` is a single file with the edit panel.
- `site/index.html` is the website copy, published from the `gh-pages` branch.
- `src/config.json` holds the names, plaque and question. `src/world.js` lists the photos and their titles.
- `python tools/avatars.py` rebuilds the two characters (needs numpy).
