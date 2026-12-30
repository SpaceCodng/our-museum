# Our Museum

A small 3D museum for two people, built with three.js. Walk the hall together, step up to each photo, sit on the bench, watch the film, and wait for the question at the end.

The door in the back right corner leads to the night garden: light flower pots, chakkars and a ladi, send rockets up by tapping the sky, write with light, release every photo as a lantern, or start the big show. Under the mirror ball you can dance. Adding `#garden` to the address goes straight there.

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
- `src/config.json` holds the names, plaque, question and the greeting in the sky (`wish`; leave it as `[]` to turn it off). `src/world.js` lists the photos and their titles.
- `src/garden.js` is the night garden and its crackers, `src/fx.js` their sounds.
- `python tools/avatars.py` rebuilds the two characters (needs numpy).
