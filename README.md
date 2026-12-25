# imawcksn.github.io

Portfolio of Imam Wicaksono Suherman. One page: a drive that starts on Jalan Rasuna Said in Jakarta at sunset, passes through the places he has worked on, and is back there by morning. Six small demos work along the way.

The places are drawn live with three.js from shapes in this repository; there are no photographs and no downloaded models. The text is plain HTML, so the page reads fine without WebGL or JavaScript. A device that cannot animate the drive smoothly, or a visitor who asked for less motion, gets still pictures of it.

## Work on it

```
npm install
npm run build     # bundles src/ into js/
npm run dev       # http://127.0.0.1:4180
npm run check     # layout, keyboard, demos, reduced motion, private data (needs Chrome)
npm run poster    # redraws the posters and the share image (needs Python with Pillow)
```

- `index.html`, `css/site.css`: content and styling
- `src/places.js`: the places; `rides.js`, `people.js`, `signs.js`: what stands and moves in them
- `src/world.js`, `glsl.js`, `light.js`: rendering, shaders and the time of day; `yard.js` builds shapes off the main thread
- `src/main.js`: scrolling and the camera; `src/demos.js`: the six demos
- `tools/`: checks and measurements, each explained in its first line

GitHub Pages serves the repository root from `main`.

Font: Mona Sans, SIL Open Font License (`assets/fonts`). Map outlines: Natural Earth, public domain.

This is a personal site. Company names and liveries belong to their owners.
