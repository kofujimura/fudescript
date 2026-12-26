import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodePng, encodePng } from '../src/png.ts';
import { runScript, ScriptError } from '../src/script.ts';
import { messages } from '../src/texts.ts';

const run = (code: string) => runScript(code, messages('ja'));
/** 式の値を、線の太さとして取り出す */
const value = (code: string) => run(`const __w = (() => { ${code} })(); drawStroke({ tool: 'pencil', points: [[0, 0, 1]], color: '#000000', width: __w });`).strokes[0]!.width;
const S = `{ tool: 'pencil', points: [[0, 0, 1]], color: '#000000', width: 5 }`;

test('script: AIが普段書く形で線を引ける', () => {
  const { strokes, ignored } = run(`
    // 草のような繰り返し
    const colors = ['#112233', '#445566'];
    function blade(x, { h = 80, lean = 0 } = {}) {
      const points = Array.from({ length: 4 }, (_, i) => [x + lean * (i / 3) ** 2, 900 - h * i / 3, 1 - i / 4]);
      drawStroke({ tool: 'pencil', points, color: colors[Math.floor(x / 10) % colors.length], width: 3, opacity: 0.5 });
    }
    for (let i = 0; i < 20; i++) blade(100 + i * 10, { lean: Math.random() * 20 - 10 });
    [1, 2, 3].map(v => v * 100).forEach((x, i) => { if (i !== 1) blade(x); });
    let angle = 0; const ring = [];
    while (angle <= Math.PI * 2) { ring.push([500 + Math.cos(angle) * 100, 500 + Math.sin(angle) * 100, 0.5]); angle += 0.5; }
    drawStroke({ tool: "paint", points: [...ring, ring[0]], color: \`#\${(255).toString(16).padStart(6, '0')}\`, width: 10 });
  `);
  assert.equal(strokes.length, 23);
  assert.deepEqual(strokes[0]!.points.length, 4);
  assert.deepEqual([strokes[0]!.color, strokes[1]!.color, strokes[22]!.color], ['#112233', '#445566', '#0000ff']);
  assert.deepEqual(ignored, ['opacity']);
});

test('script: 言語の動き', () => {
  const cases: [string, number][] = [
    ['let n = 0; for (const [i, x] of [3, 4].entries()) n += i * x; return n + 1;', 5],
    ['const f = []; for (let i = 0; i < 3; i++) f.push(() => i); return 1 + f[0]() * 100 + f[2]() * 10;', 21],
    ['return later(4); function later(x) { return x * 2; }', 8],
    ['var a = 1; { var a = 7; } return a;', 7],
    ['const { x, ...rest } = { x: 2, y: 3, z: 4 }; const [p, , q = 9] = [1]; return x + rest.y + rest.z + p + q;', 19],
    ['let n = 0; for (const k in { a: 1, b: 2 }) n += k.length; do { n++; } while (n < 5); return n;', 5],
    ['let n = 0; for (let i = 0; i < 10; i++) { if (i % 2) continue; if (i > 6) break; n += i; } return n;', 12],
    ['const g = [[1, 2], [3]]; g[1][2] = 5; return g.flat().filter(v => v).reduce((a, b) => a + b, 0);', 11],
    ['const fib = n => n < 2 ? n : fib(n - 1) + fib(n - 2); return fib(10);', 55],
    ['let o = null; return o?.x ?? 3;', 3],
    ['return [5, 1, 4].sort((a, b) => a - b)[2] + Math.max(...[1, 2]);', 7],
    ['const { sin, PI } = Math; return Math.round(sin(PI / 2) * 10);', 10],
  ];
  for (const [code, expected] of cases) assert.equal(value(code), expected, code);
});

test('script: Math.random() は、同じコードなら同じ値になる', () => {
  const code = 'for (let i = 0; i < 5; i++) drawStroke({ tool: "pencil", points: [[Math.random() * 1000, 0, 1]], color: "#000000", width: 5 });';
  assert.deepEqual(run(code), run(code));
  assert.notDeepEqual(run(code).strokes, run(`${code} `).strokes);
  assert.equal(new Set(run(code).strokes.map(s => s.points[0]![0])).size, 5);
});

test('script: サーバーの中身には触れられない', () => {
  const blocked = [
    'process.exit(1)', 'require("fs")', 'import("fs")', 'globalThis.process', 'eval("1")', 'Function("return 1")()', 'fetch("http://localhost")',
    '[].constructor.constructor("return process")()', '"".constructor', '({}).constructor.name', '(() => 1).constructor("return 1")()',
    'Math.constructor("return 1")()', 'drawStroke.call(null)', 'Array.prototype.x = 1', 'Math.max = 1', 'Math.abs.constructor',
    '[].__proto__.x = 1', 'const a = []; a["constructor"]("x")', '(5).constructor', 'new Date()', 'class A {}', 'this.x', 'async function f() {}',
    'with (Math) { max }', 'const t = `${[1]}`', '[] + {}', '/a/.test("a")', 'Object.getPrototypeOf([])', 'Object.assign({}, {})',
  ];
  for (const code of blocked) assert.throws(() => run(`${code}; drawStroke(${S})`), ScriptError, code);
  run(`const o = {}; o["__proto__"] = { polluted: 1 }; o.constructor = 2; drawStroke(${S});`);
  assert.equal(({} as Record<string, unknown>)['polluted'], undefined);
});

test('script: 終わらない処理や巨大なデータを、短時間で止める', () => {
  const heavy = [
    'while (true) {}', 'for (;;) {}', 'const f = () => f(); f();', 'let s = "a"; while (true) s += s;', 'const a = [1]; while (true) a.push(...a);',
    'let a = [1]; for (let i = 0; i < 60; i++) a = [a, a]; drawStroke({ tool: a });', 'let a = [1]; for (let i = 0; i < 60; i++) a = [a, a]; a.flat(100);',
    'new Array(1e9)', 'new Array(-1)', '"a".repeat(1e9)', '"a".padStart(1e9)', 'Array.from({ length: 1e12 })', 'const a = []; a[1e8] = 1;',
    'for (;;) "a".padStart(-1e9);', 'for (;;) "a".padStart(NaN);', 'const a = []; a.push(a); a.flat(1e9); `${a}`', 'let a = new Array(9e4).fill(0); for (;;) a = a.map(x => x);',
    'let a = [3, 2, 1]; for (;;) a.sort();', '(('.repeat(20_000), `x = ${'1+'.repeat(20_000)}1`, `let a = ${'['.repeat(5_000)}${']'.repeat(5_000)}`,
    `for (let i = 0; i < 4000; i++) drawStroke(${S});`, 'const p = new Array(70000).fill([0, 0, 1]); drawStroke({ tool: "pencil", points: p, color: "#000000", width: 1 });',
  ];
  for (const code of heavy) {
    const started = performance.now();
    assert.throws(() => run(code), ScriptError, code.slice(0, 60));
    assert.ok(performance.now() - started < 3000, `${code.slice(0, 60)}: ${performance.now() - started}ms`);
  }
});

test('script: エラーに場所と受け取った値が入る', () => {
  const error = (code: string) => {
    try { run(code); } catch (e) { return (e as Error).message; }
    return '';
  };
  assert.match(error('let a = 1;\nlet b = ;'), /構文エラー.*2行 9文字目/);
  assert.match(error('const x = 1;\nfoo(x);'), /foo は定義されていません。（script の 2行/);
  assert.match(error('const x = 1;\nx = 2;'), /x は const/);
  assert.match(error(`drawStroke(${S});\ndrawStroke({ tool: 'pencil', points: [[0, 0, 1]], color: 'red', width: 5 });`), /#2 color: #RRGGBB.*"red".*2行/);
  assert.match(error(`drawStroke({ tool: 'pencil', points: [[0, 0]], color: '#000000', width: 5 })`), /points\[0\]: \[x, y, 筆圧\]/);
  assert.match(error(`drawStroke({ tool: 'pencil', points: [[0, 0, 1.2]], color: '#000000', width: 5 })`), /筆圧は0〜1.*1\.2/);
  assert.match(error(`drawStroke({ tool: 'pencil', points: [[0 / 0, 0, 1]], color: '#000000', width: 5 })`), /NaN/);
  assert.match(error(`drawStroke({ tool: 'pen', points: [[0, 0, 1]], color: '#000000', width: 5 })`), /pencil \/ crayon.*"pen"/);
  assert.match(error('function draw() {}'), /描画する要素がありません/);
});

test('PNGにしてから戻しても画素が変わらない', () => {
  const rgb = Uint8Array.from({ length: 30 * 30 * 3 }, (_, i) => (i * 97) % 256);
  assert.deepEqual(decodePng(encodePng(rgb, [30, 30])), { rgb, size: [30, 30] });
});
