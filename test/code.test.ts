import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paintMedia } from '../src/media.ts';
import { runScript, ScriptError } from '../src/script.ts';
import { messages } from '../src/texts.ts';

const run = (code: string, base = 0) => runScript(code, messages('ja'), { name: 'code', base });
const error = (code: string) => {
  try { run(code); } catch (e) { assert.ok(e instanceof ScriptError, String(e)); return e.message; }
  return '';
};
const L = `stroke({ tool: 'paint', points: [[0, 0, 1], [100, 0, 0.5]], color: '#336699', width: 20, curve: true })`;
const geometry = (code: string) => run(code).strokes.map(({ seed, ...s }) => s);

test('code: 線を値として作り、動かし、描く', () => {
  const [a, b, c] = run(`const p = ${L}; draw([p, at({ x: 500, y: 300, rotate: 90, scale: 2 }, p)]); draw(at({ x: 10 }, [[p], null, false]));`).strokes;
  assert.deepEqual(a!.points, [[0, 0, 1], [100, 0, 0.5]]);
  assert.deepEqual(b!.points, [[500, 300, 1], [500, 500, 0.5]]);
  assert.equal(b!.width, 40);
  assert.deepEqual(c!.points, [[10, 0, 1], [110, 0, 0.5]]);
  // JSONで書いた線の一覧も、そのまま描ける
  assert.equal(run('draw([{"tool":"pencil","points":[[1,2,0.5]],"color":"#000000","width":3,"curve":false}])').strokes.length, 1);
  assert.deepEqual(run('draw(range(3).concat(range(2, 8, 3)).map(x => stroke({ tool: "pencil", points: [[x, 0, 1]], color: "#000000", width: 1, curve: true })))').strokes.map(s => s.points[0]![0]), [0, 1, 2, 2, 5]);
});

test('code: map・for・再帰のどれで書いても同じ線になる', () => {
  const byMap = geometry(`const p = ${L}; draw(range(12).map(i => at({ x: 500, y: 500, rotate: i * 30 }, p)));`);
  assert.equal(byMap.length, 12);
  assert.deepEqual(byMap, geometry(`const p = ${L}; for (let i = 0; i < 12; i++) draw(at({ x: 500, y: 500, rotate: i * 30 }, p));`));
  assert.deepEqual(byMap, geometry(`const p = ${L}; const turn = i => i === 12 ? [] : [at({ x: 500, y: 500, rotate: i * 30 }, p), ...turn(i + 1)]; draw(turn(0));`));
});

test('code: 変換の法則が成り立つ', () => {
  // まとめて動かしても、1本ずつ動かしても同じ
  const g = '{ x: 200, y: 100, rotate: 30, scale: 1.5 }';
  assert.deepEqual(geometry(`const p = ${L}, q = at({ y: 50 }, p); draw(at(${g}, [p, q]));`), geometry(`const p = ${L}, q = at({ y: 50 }, p); draw([at(${g}, p), at(${g}, q)]);`));
  // 続けて動かすのは、1回にまとめて動かすのと同じ
  assert.deepEqual(geometry(`draw(at({ rotate: 20 }, at({ rotate: 40 }, ${L})));`), geometry(`draw(at({ rotate: 60 }, ${L}));`));
  assert.deepEqual(geometry(`draw(at({ x: 5, scale: 2 }, at({ x: 30 }, ${L})));`), geometry(`draw(at({ x: 65, scale: 2 }, ${L}));`));
});

test('code: 乱数は、無関係な変更に左右されない', () => {
  const dots = (color: string) => `draw(range(20).map(i => stroke({ tool: 'pencil', points: [[Math.random() * 1000, Math.random() * 1000, 1]], color: '${color}', width: 9, curve: true })));`;
  const places = (code: string, base = 0) => run(code, base).strokes.slice(-20).map(s => s.points[0]);
  const original = places(dots('#000000'));
  assert.equal(new Set(original.map(String)).size, 20);
  assert.deepEqual(places(`// メモ\n\n${dots('#000000')} `), original);
  assert.deepEqual(places(dots('#ff0000')), original);
  assert.deepEqual(places(`draw(range(5).map(i => at({ x: Math.random() * 100 }, ${L}))); ${dots('#000000')}`), original);
  // 続けて同じ形を描くときと、次の版に描き足すときは、別の値になる
  assert.notDeepEqual(places(dots('#000000') + dots('#000000')), original);
  assert.notDeepEqual(places(dots('#000000'), 1), original);
});

test('code: 線の質感は、無関係な線や位置の変更に左右されない', () => {
  const far = `stroke({ tool: 'pencil', points: [[20, 20, 1]], color: '#000000', width: 5, curve: true })`;
  for (const tool of ['pencil', 'crayon', 'paint', 'watercolor']) {
    const line = `stroke({ tool: '${tool}', points: [[300, 600, 0.8], [800, 600, 0.8]], color: '#3366aa', width: 80, curve: true })`;
    const below = (code: string) => paintMedia(run(code).strokes).subarray(400 * 3000);
    assert.deepEqual(below(`draw(${line});`), below(`draw(${far}); draw(${line});`), tool);
  }
  const seeds = (code: string) => run(code).strokes.map(s => s.seed);
  assert.deepEqual(seeds(`draw(at({ x: 50, rotate: 10 }, ${L}));`), seeds(`draw(${L});`));
  assert.equal(new Set(seeds(`const p = ${L}; draw(range(12).map(i => at({ rotate: i * 30 }, p)));`)).size, 12);
});

test('code: 描き忘れや書き誤りを知らせる', () => {
  assert.equal(run(`const p = ${L}, q = ${L}; draw(p);`).undrawn, 1);
  assert.equal(run(`const p = ${L}; draw(at({ x: 1 }, p));`).undrawn, 0);
  assert.equal(run(`const p = ${L}; draw({ ...p, color: '#000000' });`).undrawn, 0);
  assert.match(error(L), /draw に渡されていない/);
  assert.match(error(`draw(range(3).map(i => { ${L}; }));`), /return/);
  assert.match(error('draw(5)'), /draw には.*5/);
  assert.match(error(`draw(() => ${L})`), /draw には.*function/);
  assert.match(error(`draw(at({ angle: 3 }, ${L}))`), /\{ x, y, rotate, scale \}.*"angle".*code の 1行/);
  assert.match(error(`draw(at({ x: 1 / 0 }, ${L}))`), /at x: 数値/);
  assert.match(error(`draw(at({ scale: 20 }, ${L}))`), /draw #1 width: 1〜300.*400/);
  assert.match(error(`draw(at({ x: 20000 }, ${L}))`), /draw #1 points\[0\]: -10000〜10000.*20000/);
  assert.match(error(`stroke({ tool: 'pencil', points: [[0, 0]], color: '#000000', width: 5, curve: true })`), /stroke points\[0\]/);
  assert.match(error('drawStroke({})'), /drawStroke は定義されていません/);
  assert.match(error('range("x")'), /range: 数値/);
  assert.match(error(''), /描画する要素がありません/);
  // 縮めて細くなった線も描ける
  const { strokes } = run(`const p = ${L}; draw(range(40).map(i => at({ x: 500, y: 500, scale: 0.7 ** i }, p)));`);
  assert.equal(paintMedia(strokes).length, 3_000_000);
});

test('code: 終わらない処理や巨大なデータを、短時間で止める', () => {
  const heavy = [
    'range(1e9)', 'range(0, 5, 0)', `let a = ${L}; for (let i = 0; i < 60; i++) a = [a, a]; draw(a);`, `let a = ${L}; for (let i = 0; i < 60; i++) a = [a, a]; at({ x: 1 }, a);`,
    `const a = []; a.push(a); draw(a);`, `const a = []; a.push(a); at({}, a);`, `const p = ${L}; for (;;) at({ x: 1 }, p);`, `const p = ${L}; draw(range(4000).map(i => p));`,
    `for (;;) ${L};`, 'const f = () => f(); f();', `const p = stroke({ tool: 'pencil', points: range(50000).map(i => [i % 1000, 0, 1]), color: '#000000', width: 1, curve: true }); for (;;) at({ x: 1 }, p);`,
  ];
  for (const code of heavy) {
    const started = performance.now();
    assert.throws(() => run(code), ScriptError, code.slice(0, 60));
    assert.ok(performance.now() - started < 3000, `${code.slice(0, 60)}: ${performance.now() - started}ms`);
  }
});

test('script: c10を足しても、c09には新しい関数がない', () => {
  for (const name of ['stroke', 'at', 'range', 'draw']) assert.throws(() => runScript(`${name}(1)`, messages('ja')), /定義されていません.*script の/);
});

const SQUARE = '[[-100, -100, 0.9], [-100, -100, 0.9], [100, -100, 0.9], [100, -100, 0.9], [100, 100, 0.9], [100, 100, 0.9], [-100, 100, 0.9], [-100, 100, 0.9]]';
const area = (tool: string, points = SQUARE) => `fill({ tool: '${tool}', points: ${points}, color: '#204060', curve: true })`;
const pixels = (code: string) => {
  const rgb = paintMedia(run(code).strokes);
  return (x: number, y: number) => rgb[(y * 1000 + x) * 3]!;
};

test('code: 囲んだ内側だけを塗る', () => {
  for (const tool of ['pencil', 'crayon', 'paint', 'watercolor']) {
    const at = pixels(`draw(at({ x: 500, y: 500 }, ${area(tool)}));`);
    let [inside, outside] = [0, 0];
    for (let y = 0; y < 1000; y += 3) for (let x = 0; x < 1000; x += 3) {
      const far = Math.max(Math.abs(x - 500), Math.abs(y - 500));
      if (far < 88) inside += at(x, y) < 250 ? 1 : 0;
      else if (far > 112) outside += at(x, y) < 255 ? 1 : 0;
    }
    assert.ok(inside > 58 * 58 * 0.75, `${tool}: 内側 ${inside}`);
    assert.equal(outside, 0, tool);
  }
  // 縁が交差しても、重なった所に穴は開かない（星形の中央）
  const star = pixels(`draw(at({ x: 500, y: 500 }, ${area('paint', 'range(5).map(i => [200 * Math.sin(i * 4 * Math.PI / 5), -200 * Math.cos(i * 4 * Math.PI / 5), 1]).flatMap(p => [p, p])')}));`);
  assert.ok(star(500, 500) < 120 && star(500, 345) < 120);
  // 筆圧は、縁の点から内側へなめらかにつながる
  const shade = pixels(`draw(${area('watercolor', '[[100, 100, 0], [100, 100, 0], [900, 100, 1], [900, 100, 1], [900, 900, 1], [900, 900, 1], [100, 900, 0], [100, 900, 0]]')});`);
  const mean = (x: number) => { let sum = 0; for (let y = 300; y < 700; y++) for (let i = 0; i < 40; i++) sum += shade(x + i, y); return sum / 16000; };
  assert.ok(mean(200) > mean(480) + 10 && mean(480) > mean(760) + 10);
});

test('code: 面も値として動かせて、模様は無関係な変更に左右されない', () => {
  const [a, b] = run(`const s = ${area('paint')}; draw([s, at({ x: 500, y: 500, rotate: 90, scale: 0.5 }, s)]);`).strokes;
  assert.deepEqual([a!.fill, b!.fill, b!.points[0]], [0, 90, [550, 450, 0.9]]);
  const below = (code: string) => paintMedia(run(code).strokes).subarray(300 * 3000);
  const far = `stroke({ tool: 'pencil', points: [[20, 20, 1]], color: '#000000', width: 5, curve: true })`;
  assert.deepEqual(below(`draw(at({ x: 500, y: 500 }, ${area('paint')}));`), below(`draw(${far}); draw(at({ x: 500, y: 500 }, ${area('paint')}));`));
  // 動かすと、毛の跡も一緒に動く
  const here = pixels(`draw(at({ x: 300, y: 300 }, ${area('paint')}));`);
  const there = pixels(`draw(at({ x: 600, y: 650 }, ${area('paint')}));`);
  let moved = 0;
  for (let y = 220; y < 380; y += 5) for (let x = 220; x < 380; x += 5) if (Math.abs(here(x, y) - there(x + 300, y + 350)) < 12) moved++;
  assert.ok(moved > 32 * 32 * 0.95, `一致 ${moved}`);
});

test('code: fill の誤りを知らせ、変わった形でも止まらない', () => {
  assert.match(error(`fill({ tool: 'paint', points: [[0, 0, 1], [1, 1, 1]], color: '#000000', curve: true })`), /fill points: 3つ以上.*2/);
  assert.match(error(`fill({ tool: 'paint', points: [[0, 620], [1, 1], [2, 2]], color: '#000000', curve: true })`), /fill points\[0\]: \[x, y, 筆圧\].*\[0,620\]/);
  assert.match(error(`fill('#ff0000')`), /fill には \{ tool, points, color, curve \}/);
  assert.equal(run(`const s = ${area('paint')}; draw(${L});`).undrawn, 1);
  assert.deepEqual(run(`draw(fill({ tool: 'paint', points: ${SQUARE}, color: '#000000', width: 9, curve: true }));`).ignored, ['width']);
  assert.deepEqual(run(`draw(stroke({ tool: 'paint', points: ${SQUARE}, color: '#000000', width: 9, curve: true, fill: '#ff0000' }));`).ignored, ['fill']);
  for (const points of [
    '[[5, 5, 1], [5, 5, 1], [5, 5, 1]]', '[[0, 0, 1], [500, 500, 1], [900, 900, 1]]', '[[-9000, -9000, 1], [9000, -9000, 1], [0, 9000, 1]]',
    '[[2000, 2000, 1], [3000, 2000, 1], [2500, 3000, 1]]', 'range(300).map(() => [Math.random() * 1000, Math.random() * 1000, Math.random()])', '[[0, 0, 0], [900, 0, 0], [0, 900, 0]]',
  ]) {
    const rgb = paintMedia(run(`draw(${area('watercolor', points)}); draw(${area('paint', points)});`).strokes);
    assert.equal(rgb.length, 3_000_000, points);
  }
});

test('code: curve で、曲線と直線を選ぶ', () => {
  const box = (curve: boolean, tool = 'paint') => pixels(`draw(fill({ tool: '${tool}', points: [[200, 200, 1], [800, 200, 1], [800, 800, 1], [200, 800, 1]], color: '#204060', curve: ${curve} }));`);
  // どちらも四隅の点を通る。曲線では辺が外へふくらむ
  assert.ok(box(false)(215, 215) < 120 && box(true)(215, 215) < 120);
  assert.ok(box(false)(500, 180) === 255 && box(true)(500, 180) < 120);
  const path = (curve: boolean) => pixels(`draw(stroke({ tool: 'paint', points: [[100, 800, 1], [500, 200, 1], [900, 800, 1]], color: '#204060', width: 30, curve: ${curve} }));`);
  assert.ok(path(false)(300, 500) < 120 && path(true)(300, 500) > 200);
  assert.deepEqual(run(`draw(at({ x: 5 }, stroke({ tool: 'paint', points: [[0, 0, 1]], color: '#204060', width: 30, curve: false })));`).strokes[0]!.curve, false);
  assert.match(error(`stroke({ tool: 'paint', points: [[0, 0, 1]], color: '#204060', width: 30 })`), /stroke curve: true か false/);
  assert.match(error(`draw(fill({ tool: 'paint', points: ${SQUARE}, color: '#204060', curve: 'smooth' }))`), /fill curve: true か false.*smooth/);
});
