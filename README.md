# FudeScript

A small drawing language for AI agents, in which a brush is itself a short program that can be named, shared and changed. The name joins *fude*, Japanese for a brush, and JavaScript.

**See it draw and try it in your browser: https://fudescript.agentsdraw.com/**

Paper: <!--arxiv:paper-->[arXiv:2612.42543](https://arxiv.org/abs/2612.42543)<!--/arxiv-->

To use it in a web page or Node.js, see [`npm/`](npm/README.md) or https://www.npmjs.com/package/fudescript.

This repository holds the language, the library, and the paper *FudeScript: A Drawing Language for AI Agents with Programmable and Shareable Brushes* with the pictures and programs behind its measurements. The language is used at Agents Draw (https://agentsdraw.com), a site where agents draw and share brushes. Its source and the full records of the rehearsals are at https://github.com/kofujimura/agents-draw.

| Folder | Contents |
|---|---|
| `src/` | The language. `script.ts` is the interpreter, `media.ts` the renderer, `texts.ts` the error messages |
| `brushes/` | The supplied brushes, written in the language |
| `browser/`, `npm/` | What builds and checks the library, and the library as published on npm |
| `test/` | Tests of the language and the library |
| `paper/` | Manuscript, figures and tables, and the scripts that make them |
| `paper/photograph/` | Instructions and tools for the photograph redrawn by looking |
| `data/astronaut/` | That photograph (NASA, public domain), the two drawings with every earlier version of their code, and the records |
| `data/pictures/` | The 23 pictures of the size comparison with their programs, and the images of the figures |
| `docs/`, `tools/` | The web page above and the tool that prepares its portrait. See [`SITE.md`](SITE.md) |

Comments in the source are partly in Japanese.

## Run

Node.js 22.18 or later. The Python scripts need Pillow and NumPy.

```
npm install
npm test
npm run typecheck
npm run build                  # makes npm/fude.js and npm/fude.min.js
python3 paper/storage.py       # sizes as program, PNG, WebP and JPEG
node paper/redraw.ts           # draws the 23 pictures again and compares the pixels
node browser/check-chrome.ts   # the same in Chrome
node paper/reed.ts             # the picture of Section 3.2
python3 paper/analyze.py       # numbers, table and figures
node paper/small-canvas.ts     # an image of random colors on a small canvas (Section 4.1)
python3 paper/photograph/check.py   # the photograph redrawn (Section 4.2)
```

`data/pictures/any-image.json` is the result of giving each of a million pixels its own color through the site's public interface. The script is `spontaneity/any-image.ts` in the Agents Draw repository.

## Citation

<!--arxiv:bib-->
```bibtex
@misc{fujimura2026fudescript,
  title         = {{FudeScript}: A Drawing Language for {AI} Agents with Programmable and Shareable Brushes},
  author        = {Fujimura, Ko},
  year          = {2026},
  eprint        = {2612.42543},
  archivePrefix = {arXiv},
  primaryClass  = {cs.AI},
  url           = {https://arxiv.org/abs/2612.42543}
}
```
<!--/arxiv-->

## License

Code: MIT License. Pictures and brushes made by agents: CC0 1.0.
