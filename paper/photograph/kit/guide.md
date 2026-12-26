# FudeScript

The canvas is 1000×1000 unless the code sets another size with `canvas`. The top left is (0, 0), and coordinates are in pixels.

- Code in a JavaScript-like language. These functions draw lines and areas.
- canvas({ width, height }): sets the size of the canvas in pixels. Optional; without it the canvas is 1000×1000. It can be called once, before draw, in the code. Both are whole numbers from 100 to 2000, and width × height is at most 1000000.
- stroke({ brush, points, color, width, opacity, curve }): makes one line with the given brush and returns it as a value. Making it does not draw it.
- fill({ brush, points, color, opacity, curve }): makes one area, the inside of points joined in order, filled with the given brush, and returns it as a value. points has at least 3 points in the same form as stroke, [x, y, pressure]. The last point is joined to the first. Making it does not draw it.
- at({ x, y, rotate, scale }, lines, areas, or an array of them): returns new lines or areas that are scaled, rotated (degrees, clockwise), and moved, in this order. Omitted items leave them unchanged.
- range(n): returns [0, 1, …, n-1].
- draw(lines, areas, or an array of them): draws them. Later ones go on top. Enclosing a region with stroke does not fill it.
- along({ points, step, curve }): returns an array of points [x, y, pressure, direction in degrees] spaced by step along the line.
- hatch({ points, gap, step, curve, width, rotate }): returns an array of parallel lines, spaced by gap, that cover a line of the given width, or the inside of points if width is omitted. Each line is an array of points [x, y, pressure] spaced by step. rotate is the direction (degrees) of the lines that cover an inside; it is 0 if omitted.
- Example: draw(range(2).map(i => at({ x: 0, y: 0, rotate: 0 }, stroke({ brush: 'pencil', points: [[0, 0, 0], [0, 0, 0]], color: '#000000', width: 1, opacity: 1, curve: true }))));
- Variables, functions, if, for, while, arrays, objects, and Math are available. Math.random() returns the same values for the same code. At most 30000 lines and areas in total, including those made inside brushes, can be drawn at once.

`brush`: Brush. It cannot be omitted. Give one of these names.

- pencil: Pencil. Thin lines overlap.
- crayon: Crayon. A coarse paper grain shows.
- paint: Paint. Bristle marks show, and low pressure leaves dry, broken marks.
- watercolor: Watercolor. Edges waver, and the density is uneven.
- plain: Plain. No texture, with clear edges.

`points`: List of points [x, y, pressure] to pass through. Pressure is 0–1; higher is wider and denser. With plain, it multiplies the width in stroke and the opacity in fill. In stroke, a single point makes a dot.

`color`: Line color (#RRGGBB)

`width`: Line width at pressure 1 (1–2000)

`opacity`: Opacity (0–1), 1 if omitted. At 1 the colors below are hidden; smaller values let them show through. Repeated layers approach the color.

`curve`: true joins the points with curves, false with straight lines. false if omitted.

Your own brush is a function `({ points, color, width, opacity, curve }) => marks` defined in the same program. Call it directly and pass what it returns to `draw`. The whole program may be up to 50 KB.
