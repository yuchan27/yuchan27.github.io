# yuchan27.github.io

Personal site of Yu-Cheng Chien (yuchan), a fourth-year CSIE student at NKUST who works on backends.

[English](https://yuchan27.github.io/?lang=en) | [繁體中文](https://yuchan27.github.io/zh/?lang=zh) | [wuwu6249@gmail.com](mailto:wuwu6249@gmail.com)

## The idea

The site is an evacuation plan. Each room is a project. A breadth-first search, the same kind used in [Fire Vision Command Center](https://github.com/yuchan27/Vision-Communication-Routing-based-on-Sensor-Fusion), leads R-17, the knight from [Wasteland Recycler](https://github.com/yuchan27/Game), to the exit. Visitors can set corridors on fire and he finds another way.

Other things to try: a light switch, a camera and model comparison, a region picker for the game, and typed commands that are proposed, checked and then accepted, as in [Cat Future Lab](https://github.com/yuchan27/Anime_Cat).

## Editing

| File | What it is |
| --- | --- |
| `src/content.mjs` | All copy, in English and Chinese |
| `scripts/build.mjs` | The page template |
| `index.html`, `zh/index.html` | Built pages. Don't edit by hand |
| `assets/site.css`, `assets/site.js` | Styles and interaction |
| `assets/language.js` | Remembers the language and the light switch |

```sh
npm run build   # after changing copy or the template
npm test        # links, images, fonts, pages up to date
npm start       # http://localhost:8080
npm run lines   # line-break audit, needs Playwright and a running server
```

There is nothing to install for the first three. GitHub Pages publishes `main` from the root.

### Line breaks

Chinese text breaks only where the copy has a `|`, after punctuation, or at a space. `~` is a space that never breaks. `npm run lines` measures every line at 12 widths from 320 to 1920px and reports short last lines, split phrases and overflow.

### Fonts

National Park and Chiron GoRound TC, both under the SIL Open Font License, are cut down to the characters the site uses. If new Chinese copy needs more, `npm test` says so; then run `scripts/fonts.py`.

## Notes

Projects without a code link are private, so the site only describes how they work. The site makes no network calls beyond its own files and has no tracking.
