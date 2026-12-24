# Postkarte

**[Open the postcard builder](https://iw-tv.github.io/postkarte/)**

[![Build, test, deploy](https://github.com/iw-TV/postkarte/actions/workflows/deploy.yml/badge.svg)](https://github.com/iw-TV/postkarte/actions/workflows/deploy.yml)

Make animated postcards for friends and family: pick a scene, add a name and your signature, then export as GIF, MP4 or PNG. Made in Trier, Germany.

![Three postcards: winter wonderland, how a robot sees Christmas, Christmas market in Trier](docs/preview.jpg)

- 16 scenes: three views of Trier, winter wonderland, how a robot sees Christmas, a winter village, New Year's Eve, Lunar New Year and eight cities. Santa can fly over any of them.
- English and German, for phone and desktop.
- One HTML file. No server, no account, no tracking. Texts, photos and signature stay in the browser.
- 3D renderer (WebGL 2), GIF encoder, MP4 packer and music are written from scratch, without runtime dependencies.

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
| `src/scenes.js` | The buildings and scenes. Add your own city here |
| `src/engine.js` | 3D engine: materials, light, snow, build effects, guests |
| `src/card.js` | Front, back, stamp, GIF export |
| `src/video.js`, `src/music.js` | MP4 export and the music |
| `src/app.js`, `src/page.html` | User interface, texts, help |
| `scripts/build.mjs` | Puts everything into one file |
| `REBUILD.md` | Prompt to rebuild the whole thing with any AI assistant |

Every pull request is built and tested in a real browser. Every change on `main` that passes goes live on GitHub Pages.

## License

Code, prompt and music: MIT, see [LICENSE](LICENSE). Fonts in `fonts/`: SIL Open Font License 1.1, see [fonts/LICENSE.txt](fonts/LICENSE.txt).

Vibe coded with Claude Opus 5.6.
