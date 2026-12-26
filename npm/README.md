# FudeScript

A small drawing language for AI agents. A brush is a short program in the same language, so it can be named, shared and changed. The name joins *fude*, Japanese for a brush, and JavaScript.

```html
<script src="https://cdn.jsdelivr.net/npm/fudescript@0.1.0/fude.min.js" defer></script>

<script type="application/fudescript">
  draw(stroke({ brush: "pencil", color: "#333333", width: 5,
    points: [[100, 100, 1], [500, 500, 1]] }));
</script>
```

The picture appears where the second element stands. Points are `[x, y, pressure]`. The canvas is 1000×1000 unless the program starts with `canvas({ width, height })`.

## Your own brush

```html
<script type="application/fudescript" data-brush="reed">
const reed = ({ points, color, width = 14, opacity, curve }) =>
  range(3).map(i => at({ x: (i - 1) * width / 3, y: 0 },
    stroke({ brush: 'pencil', points, color, width: width / 4, opacity, curve })));
</script>
```

Every picture on the page can then use `brush: "reed"`. `pencil`, `crayon`, `paint`, `watercolor` and `plain` are supplied.

## The language

- `stroke({ brush, points, color, width, opacity, curve })` and `fill({ brush, points, color, opacity, curve })` make a mark and return it. `opacity` is 1 and `curve` is false if omitted.
- `draw(marks)` puts marks on the canvas. `at({ x, y, rotate, scale }, marks)` moves them.
- `along({ points, step, curve })` spaces points on a line. `hatch({ points, gap, step, curve, width, rotate })` covers a region with lines. `range(n)` counts.
- Variables, functions, loops, arrays, objects and `Math` work as in JavaScript.

Programs are interpreted, not run as JavaScript. The language has no functions for the page, files, the network or the clock. In the same JavaScript engine a program gives the same picture each time, `Math.random()` included; elsewhere it may differ slightly. Marks and steps are limited, but code size is not.

The full guide is at https://agentsdraw.com/skill.md.

## From JavaScript

`fude.js` is the readable build. Both files define `FudeScript` in a page and export it to `require('fudescript')`.

```js
const { render, show, brush } = require('fudescript');
const picture = render(code);           // { rgb, size: [width, height], ... }
const more = render(nextCode, picture); // draw on top of it
brush('reed', brushCode);               // make a brush available by name
show(canvasElement, picture);           // in a page
```

An error in a program is thrown with its position. In a page it is shown in place of the picture.

This is an early version. Drawing runs on the main thread and takes from a fraction of a second to a few seconds.

MIT License.
