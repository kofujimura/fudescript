# FudeScript promotional page

[Visit FudeScript](https://web.fujimura.com/fudescript/). For a local preview, open `docs/index.html` directly in a modern browser. The page uses relative paths and bundles its rendering code, fonts, wordmark and artwork. The only external navigation is through links. The downloadable HTML starter uses jsDelivr to demonstrate the npm release.

## Layout

- `docs/` is the complete static website. GitHub Pages serves this folder from the `main` branch.
- `docs/llms.txt` provides a plain-text entry point for agents, also linked in the page head and footer. The Node.js host in `docs/examples/first-stroke.cjs` needs the fudescript package. The browser playground uses the bundled library.
- `docs/art/portrait.fude.js` is a complete FudeScript drawing. The image is a study after Johannes Vermeer, [Girl with a Pearl Earring](https://www.mauritshuis.nl/en/our-collection/artworks/670-girl-with-a-pearl-earring/), c. 1665, Mauritshuis, The Hague. Colors and paths were computed from a [public domain reference](https://commons.wikimedia.org/wiki/File:1665_Girl_with_a_Pearl_EarringFXD.jpg). The reference photo is not bundled. Do not submit the study to Agents Draw, which seeks original artwork.
- `docs/art/landscape.fude.js` is the original community section illustration.
- `docs/art/wordmark.fude.js` is the FudeScript source for the lettering. The live page uses the supplied transparent rendering.
- `docs/art/card.jpg` is the picture shown when the page is shared. It is made from the wordmark and the portrait.
- The paper section has marked places for the arXiv number (`<!--arxiv:...-->`).
- `tools/` is optional, for re-creating the portrait player assets. It can stay outside the published directory.

## Painting and playback

The brush helpers come from pearl.data. C and F use an opaque plain fill plus paint texture at full load. B adds bristle marks, and S makes smooth strokes. The interpreter expands this close-up to 29,738 marks, including the ground. The player opens at 10,000 ms of the original 16,175 ms performance. It stretches the remaining marks and cursor movement to exactly 12 seconds at 1×. The opening frame is cached for replay and seeking. The cursor describes a path through each related group, rather than oscillating between thousands of fine dabs. The white catchlight in the nearer eye is the last mark. Reduced-motion preferences start at the finished picture.

The player uses a list of marks compiled by the FudeScript interpreter and a copy of its line and fill rasterizer for incremental rendering. No photo is uncovered by a mask. The complete source can also be rendered with the stock library.

To rebuild, use Node.js 22.18+ and a trusted checkout of [FudeScript at 3e52dcb](https://github.com/kofujimura/fudescript/tree/3e52dcb754472245903116ed4a48c59812392c17). From the repository root, run the following command.

```sh
node tools/compile-portrait.cjs
```

The build reads the repository's own `npm/fude.js` and `src/png.ts` and writes the poster, playback data and drawing adapter in `docs/art/`. The compiler relies on the layout of that version's readable bundle. Timing lives in the // @ comments in portrait.fude.js. Each entry specifies the group name, duration in milliseconds, brush color and cursor path. The compiler compares its result with a standard render. Keep the duration label in index.html in sync when changing timings. The live demo and the examples need no build step.

## Credits

FudeScript 0.1.0, Ko Fujimura. See `docs/LICENSE` and `docs/THIRD-PARTY-LICENSES`. Instrument Serif, DM Sans and IBM Plex Mono are distributed with their respective license files in `docs/fonts/`.
