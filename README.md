# imawcksn.github.io

Portfolio of Imam Wicaksono Suherman, in English and Indonesian. The page starts on a street in Jakarta at sunset and turns into a sandstone office building with a garden on its roof. Each floor shows one part of the work, in evening light until Imam walks in and the lamps come on, and most floors have a small job to try. After the building the road goes on past the companies he has worked for.

A button in the menu opens a 30-second version on one page, which also prints.

The places are drawn live with three.js from shapes in this repository. There are no photographs of Imam and no downloaded models. The text is plain HTML, so the page reads fine without WebGL or JavaScript. A device that cannot animate the scenes smoothly, or a visitor who asked for less motion, gets still pictures of them.

## Work on it

```
npm install
npm run build     # writes the pages from content/ and bundles src/ into js/
npm run dev       # http://127.0.0.1:4180
npm run check     # layout, keyboard, both languages, demos, reduced motion, private data (needs Chrome)
npm run poster    # redraws the still pictures and the share image (needs Python with Pillow)
```

- `content/en.json`, `content/id.json`: every word on the site
- `tools/pages.mjs`: the page template. It writes `index.html` and `id/`, so change those through the template. The Pertamina detail page is switched off in its first lines
- `css/site.css`: the styling
- `src/office.js`, `floors.js`, `walls.js`: the building, its rooms and what hangs on the walls
- `src/acts.js`, `figure.js`: what happens in the rooms, and the people who can walk, sit, point and cheer
- `src/places.js`, `rides.js`, `signs.js`, `people.js`: the road, the traffic, the signs and everyone in them
- `src/world.js`, `glsl.js`, `light.js`: rendering, shaders and the time of day; `yard.js` builds shapes off the main thread
- `src/main.js`: scrolling and the camera; `lift.js`: the building on the page; `tone.js`: the menu without a background, whose words turn light or dark with what is behind them; `page.js`: language, videos and the 30-second version; `demos.js`: the jobs and demos
- `src/hear.js`: the Sound button. The page is silent until it is pressed; `sound.js`, fetched at that moment, makes every sound in the browser without recordings
- `tools/`: checks and measurements, each explained in its first line. `node tools/check.mjs line` runs one part of the checks

GitHub Pages serves the repository root from `main`.

Font: Mona Sans, SIL Open Font License (`assets/fonts`). Map outlines: Natural Earth, public domain. The video pictures on "People I learn from" belong to their channels.

This is a personal site. Company names and liveries belong to their owners.
