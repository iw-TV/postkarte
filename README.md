# Postkarte

**[Open the postcard builder](https://iw-tv.github.io/postkarte/)**

[![Build, test, deploy](https://github.com/iw-TV/postkarte/actions/workflows/deploy.yml/badge.svg)](https://github.com/iw-TV/postkarte/actions/workflows/deploy.yml)

Make animated postcards for friends and family: pick a scene, add a name and your signature, then send it as a link with an envelope to open, or export it as GIF, MP4, PNG or a PDF to print. Made in Trier, Germany.

![Demo: write a card, send it as a link, open the envelope, find the robot](docs/demo.webp)

**[Read the wiki](docs/wiki/README.md)**: make, send, open and print a card, explained in plain words.

![Three postcards: winter wonderland, how a robot sees Christmas, Christmas market in Trier](docs/preview.jpg)

- 40 scenes: three for a new baby (cradle with a mobile, washing line, the robot with a little one), eight for birthdays and thank-yous (street party in Trier or Munich, cake, flowers, a robot with a balloon), three views of Trier, the wine village Wehlen on the Moselle, the river loops of Moselle and Saar, an OB truck with vision control and gallery, winter wonderland, how a robot sees Christmas, a football match under floodlights, a winter village, New Year's Eve in five places, Lunar New Year and twelve cities, from Luxembourg and New York to Tokyo, Shanghai and Beijing. Santa can fly over any of them. New Year cards come with fireworks or a drone show that you direct yourself: texts, emojis, greetings in several languages, and a globe with a pin and a rocket for the place on your card.
- English and German, for phone and desktop. Greetings in ten more languages, from French to Arabic, can take turns on the card.
- A little robot hides in every card that is sent as a link. Turn the picture to find him.
- One HTML file. No server, no account, no tracking. Texts, photos and signature stay in the browser.
- 3D renderer (WebGL 2), GIF encoder, MP4 packer and music are written from scratch, without runtime dependencies.

![Four cards: Luxembourg, Moselle loop, Saar loop, New Year's Eve at the Porta Nigra](docs/region.jpg)

![Six cards: birthday and thank you, each as a street party, as a single object and with the robot](docs/occasions.jpg)

![Four cards: a cradle with a mobile, a washing line, the robot with a little one, a street party in Munich](docs/new-baby.jpg)

## Send it as a link

![Three steps on a phone: a closed envelope, the card coming out of it, the card with the robot found](docs/link.jpg)

The person you send it to taps the envelope, the card comes out, music plays if they want it. They can turn the picture, read the back and send a card in return.

How it works without a server:

1. The builder packs scene, texts, names and signature into a short text, usually 400 to 700 characters.
2. That text goes behind the `#` of the link. Browsers never send this part to a server, so nothing is stored online.
3. The page at the other end unpacks it and draws the card on the spot.

Links are valid for 24 hours. The page checks the time stored in the link and refuses older ones. This is a courtesy check, not encryption: there is no server that could delete anything, so someone with technical skill can still decode an old link. Do not put secrets on a card.

Good to know: anyone who has the link can read the card. A photo you put on the stamp stays on your device and is not in the link. `/p/` is a tiny page that shows an envelope as preview in chat apps and then opens the card.

## Print it

Choose "PDF" under "Share" to get two A4 pages with the front and the back, 12 by 15 cm, with crop marks. Print at 100 %, on both sides, flipped on the long edge, and cut along the marks.

## Examples

Two films made with the same 3D engine. Click a picture to play the video with sound.

| Last mission of the year | Happy holidays |
| --- | --- |
| [![Film: robots deliver parcels to the Christmas tree in front of the Porta Nigra](docs/examples/last-mission.webp)](docs/examples/last-mission.mp4) | [![Film: Hauptmarkt in Trier, the postcard turns over](docs/examples/happy-holidays.webp)](docs/examples/happy-holidays.mp4) |
| Five robots, five parcels, greetings in several languages. The camera, texts and story are extra code, not part of the builder. | Shows the front, the written back and six of the scenes. |

## Work on it

Needs Node.js 22 or newer.

```sh
npm ci
npm run build                     # writes dist/index.html
npx playwright install chromium   # once, for the tests
npm test
```

| File | What it does |
| --- | --- |
| `src/stamps.js` | The drawings on the stamps |
| `src/drones.js` | The drone show: turns texts, emojis and a globe into lights |
| `src/scenes.js` | The buildings and scenes. Add your own city here, and a hiding place for the robot in the list at the end |
| `src/engine.js` | 3D engine: materials, light, snow, build effects, guests |
| `src/greetings.js` | Greetings in other languages. One line per language |
| `src/card.js` | Front, back, stamp, GIF export |
| `src/video.js`, `src/music.js` | MP4 export and the music |
| `src/link.js` | Packs a card into a link and reads it again |
| `src/post.js` | What the recipient sees: envelope, card, hidden robot |
| `src/notes.js` | Handwritten hints in the builder, each shown once |
| `src/pdf.js` | PDF for printing |
| `src/app.js`, `src/page.html` | User interface, texts, help |
| `scripts/build.mjs` | Puts everything into one file |
| `REBUILD.md` | Prompt to rebuild the whole thing with any AI assistant |

Every pull request is built and tested in a real browser. Every change on `main` that passes goes live on GitHub Pages.

What changed in each version: [CHANGELOG.md](CHANGELOG.md).

## Contact

Tobias Vatheuer, Munich: [LinkedIn](https://de.linkedin.com/in/tobias-vatheuer-aa22851a0). A private project, not connected to my employer.

## License

Code, prompt and music: MIT, see [LICENSE](LICENSE). Fonts and other parts by third parties keep their own licences, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Vibe coded with Claude Opus 5.6. Pictures and films are drawn by the code, not by an image generator.
