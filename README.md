# imawcksn.github.io

Portfolio of Imam Wicaksono Suherman. One page: a walk down an alley at sunset that ends at night, with four working demos on the way.

The street is modelled on Tyska Skolgränd in Stockholm and drawn live with three.js. Every texture is procedural. The text is plain HTML, so the page reads fine without WebGL or JavaScript. A device that cannot animate the street smoothly gets still pictures of it.

## Work on it

```
npm install
npm run build     # bundles src/ into js/
npm run dev       # http://127.0.0.1:4180
npm run check     # layout, keyboard, demos, private data (needs Chrome)
npm run poster    # redraws the poster and share image
```

- `index.html`, `css/site.css`: content and styling
- `src/alley.js`, `kit.js`, `people.js`, `shaders.js`: the street
- `src/main.js`: the walk; `src/demos.js`: the four demos
- `tools/textures.py`, `tools/walls.py`: texture generators (numpy, Pillow)

GitHub Pages serves the repository root from `main`.

Fonts: Federo and Gantari, SIL Open Font License (`assets/fonts`). Map outlines: Natural Earth, public domain.
