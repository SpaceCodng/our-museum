# Our Museum

A small 3D museum for two people, built with three.js. Walk the hall together, step up to each photo, sit on the bench, watch the film, and wait for the question at the end.

The door in the back right corner leads to the night garden: light flower pots, chakkars and a ladi, send rockets up by tapping the sky, write with light, release every photo as a lantern, or start the big show. Under the mirror ball you can dance. Adding `#garden` to the address goes straight there.

**Live:** https://spacecodng.github.io/our-museum/

The door in the back left corner leads to the 2027 room, a round hall with twelve doors. Each one unlocks on the 2nd of its month and has a letter and that month's photos behind it.

The front door leads out to a small Hyderabad: Charminar, Laad Bazaar, Hussain Sagar, the cable bridge, Golconda, HITEC City, The Roastery and a pool house. There is a red car to drive, a boat to take out on the lake, and glass bangles to try on in the bazaar. It is night there when it is night outside, and tapping the sky sends up fireworks over the lake; the Places button switches between night and sunset. `#2027` and `#town` in the address go straight there, and the Places button goes anywhere.

**Photo** takes a picture of the two of you wherever you are, to save or share. **Plan a real date**, under Places, writes a message with a place and a day and opens WhatsApp to send it. Nothing is sent by the museum itself.

Controls: `W A S D` to walk, drag to look, `Shift` to run, `E` to view a photo, `F` to sit, `P` for a photo. On a phone, use the left thumb to walk and the right thumb to look.

## Build

```
npm install
python tools/photos.py path/to/photos
npm run build
```

- `dist/Our Museum.html` is a single file with the edit panel.
- `site/index.html` is the website copy, published from the `gh-pages` branch.
- `src/config.json` holds the names, plaque, question and the greeting in the sky (`wish`; leave it as `[]` to turn it off). `src/world.js` lists the photos and their titles.
- `src/year.js` is the 2027 room, `src/town.js` the town and `src/car.js` the car.
- `src/garden.js` is the night garden and its crackers, `src/fx.js` their sounds.
- `python tools/avatars.py` rebuilds the two characters (needs numpy).

## The twelve doors

- **Letters** are in `months` in `src/config.json`, or under "Make it yours" in the single file.
- **Photos**: next to the other photos, make a folder called `01` for January, `02` for February and so on, put up to 7 photos in it, then run `python tools/photos.py path/to/photos` and `npm run build` again.
- **Look ahead**: open `dist/Our Museum.html` with `#date=2027-03-02` at the end of the address to see the room on that day. The website copy ignores this.
- The website asks its server for the date, so changing the clock on a phone does not open a door early. But everything in the published file can be found by someone who reads its source, so add a month's surprise shortly before the 2nd.
