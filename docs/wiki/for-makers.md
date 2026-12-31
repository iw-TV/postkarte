[Wiki](README.md) · [Make](make-a-card.md) · [Send](send-a-card.md) · [Privacy](link-and-privacy.md) · [Open](open-a-card.md) · [Print](print-a-card.md) · [Help](help.md) · [For makers](for-makers.md)

# For makers

Setup and the list of files are in the [main README](../../README.md#work-on-it). The full prompt to rebuild everything with an AI assistant is in [REBUILD.md](../../REBUILD.md).

```mermaid
flowchart TD
  D[drones.js: drone show] --> E
  S[scenes.js: buildings] --> E[engine.js: draws in 3D]
  E --> C[card.js: front and back]
  C --> B[app.js: builder]
  C --> P[post.js: envelope and robot]
  B --> L[link.js: packs the card]
  L --> P
  C --> X[GIF, video, picture, PDF]
```

## Add a scene

1. Build it in `src/scenes.js`, next to the others.
2. Give it a name in `CN` and a group in `GR`, both in `src/app.js`.
3. Give the robot a place in the list at the end of `src/scenes.js`: left/right, front/back and, if needed, height. At most half visible from the front, clear to see after turning. Scenes that already show the robot need none.
4. Give the scene a stamp: a drawing in `src/stamps.js` and its name in `MARKE_ZU`. Without one, the stamp shows a tree.
5. Run `npm run build` and `npm test`. The test draws every scene and checks that the robot has a place.

For New Year's Eve in an existing place, copy the line of `nytrier`: `wie` names the scene to reuse, `feuer` lists the rockets with place, start time, colour, size and shape. For hills and rivers, add a height function to `HOEHE` and set `gelaende`. For the drone show, `platz` holds latitude and longitude, `gruss` the greeting from there and `droh` the height of the lights.

For something that moves, such as a boat, wrap its parts in `k.mobil('name', () => { ... })` and add its timetable to `FAHRT`. It must be back at its start after one loop.

For an occasion instead of a city, set `anlass` in the scene. It picks the stamp, unless `MARKE_ZU` names another one, the greetings in other languages and the music without sleigh bells. `solo` leaves the plate empty and hides the guests.

## Change the link format

Links live for 24 hours (`FRIST` in `src/link.js`), so an old format must keep working for at least a day after a release. The first character after the `#` is the format number. Add a new number, do not change an existing one. Links come from strangers: `auspacken` in `src/link.js` accepts only known values and cuts long texts.
