# yuchan27.github.io

Personal site of Yu-Cheng Chien (yuchan), a fourth-year CSIE student at NKUST who works on backends.

[English](https://yuchan27.github.io/?lang=en) | [繁體中文](https://yuchan27.github.io/zh/?lang=zh) | [wuwu6249@gmail.com](mailto:wuwu6249@gmail.com)

## The idea

A magazine about one building, seen at night. The cover is a 3D model in which each room is a project. A breadth-first search, as in [Fire Vision Command Center](https://github.com/yuchan27/Vision-Communication-Routing-based-on-Sensor-Fusion), leads R-17, the knight from [Wasteland Recycler](https://github.com/yuchan27/Game), to the exit. Visitors set corridors on fire and he finds another way. Colour comes only from light: green is the way out, orange is fire.

Scrolling off the cover flies the camera down behind R-17 and out through the exit. Further in, one cloud of points becomes each private project in turn: a search, a phone call, and a map of Taiwan put in order. The game's world map has drifting fog, moving water and flickering fires. There is also a camera and model comparison, and typed commands that are proposed, checked and then accepted, as in [Cat Future Lab](https://github.com/yuchan27/Anime_Cat). The light switch turns the night edition into a daylight one.

## Editing

| File | What it is |
| --- | --- |
| `src/content.mjs` | All copy, in English and Chinese |
| `scripts/build.mjs` | The page template |
| `src/scene.js` | The cover model and the flight through it (Three.js) |
| `src/field.js`, `src/taiwan.js` | The cloud of points, and Taiwan's coastline from [taiwan-atlas](https://github.com/dkaoster/taiwan-atlas) (MIT) |
| `src/atlas.js` | The living game map |
| `assets/scene.js` | All three scenes, bundled by `npm run bundle` |
| `assets/site.css`, `assets/site.js` | Styles and the other interactions |
| `index.html`, `zh/index.html` | Built pages. Don't edit by hand |

```sh
npm run build    # after changing copy or the template
npm test         # links, images, fonts, pages up to date
npm start        # http://localhost:8080
npm install && npm run bundle   # after changing a scene
npm run lines    # line-break audit, needs Playwright and `npm start`
```

GitHub Pages publishes `main` from the root, including the built files.

### Line breaks

Chinese text breaks only where the copy has a `|`, after punctuation, or at a space. `~` is a space that never breaks. `npm run lines` measures every line at 12 widths from 320 to 1920px and reports short last lines, split phrases, overlaps and overflow.

### Fonts

Newsreader, Hanken Grotesk, Chiron Sung HK and Chiron Hei HK, all under the SIL Open Font License, are cut down to the characters the site uses. If new Chinese copy needs more, `npm test` says so; then run `scripts/fonts.py`.

## Notes

Scenes run only while on screen, lower their resolution on slow devices, and hold still for visitors who prefer reduced motion. Without WebGL or JavaScript, the rooms become a plain list of links. Projects without a code link are private, so the site only describes them. There is no tracking and nothing is loaded from other sites.
