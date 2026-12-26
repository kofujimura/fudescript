/** npm の fudescript（npm/fude.js、npm/fude.min.js）。誤りの文がサイトと同じで、サイトの文は入っていない */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { paintMedia } from '../src/media.ts';
import { runScript } from '../src/script.ts';
import { messages } from '../src/texts.ts';
const require = createRequire(import.meta.url);
const good = "draw(stroke({ brush: 'plain', points: [[100, 100, 1], [500, 500, 1]], color: '#333333', width: 5 }))";
const bad = ['foo(', 'nothing', good.replace("'plain'", "'zzz'"), good.replace('#333333', 'red'), good.replace('100, 100, 1', '100, 100'), good.replace('width: 5', 'width: 0'), good.replace('width: 5', "width: 'x'"), 'draw(3)', 'draw()', '1', good.replace('draw', ''), 'while (true) {}', 'canvas({ width: 5, height: 5 })', 'canvas(1)', 'const a = 1; a = 2', 'class A {}', 'Array(1e9)', 'along(1)', 'hatch({ points: [] })', 'const f = () => f(); f()', 'null.x', "stroke()", "''.nope()", 'range("a")', 'new Date()'];
for (const file of ['fude.js', 'fude.min.js']) test(file, () => {
  const F = require(`../npm/${file}`);
  const mode = { name: 'code', base: 0, plain: true, named: true, brushes: () => undefined } as const;
  const message = (f: () => unknown) => { try { f(); return 'no error'; } catch (e) { return (e as Error).message; } };
  assert.deepEqual([...F.render(good).rgb], [...paintMedia(runScript(good, messages('en'), mode).strokes)]);
  for (const code of bad) {
    const want = message(() => runScript(code, messages('en'), mode));
    assert.notEqual(want, 'no error', code);
    assert.equal(message(() => F.render(code)), want, code);
  }
  assert.ok(!/Agents Draw|canvas_draw/.test(readFileSync(new URL(`../npm/${file}`, import.meta.url), 'utf8')));
  assert.equal(F.VERSION, require('../npm/package.json').version);
});
