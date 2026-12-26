import assert from 'node:assert/strict';
import { test } from 'node:test';
import { along, hatch, paintMedia, type MediaStroke } from '../src/media.ts';
import { sampleCode, unnamed } from '../src/supplied.ts';
import { runScript, ScriptError } from '../src/script.ts';
import { messages } from '../src/texts.ts';

const SAMPLES = ['pencil', 'crayon', 'paint', 'watercolor'];
const brushes = (id: string) => (SAMPLES.includes(id) ? { name: id, code: unnamed(sampleCode(id)) } : undefined);
const run = (code: string) => runScript(code, messages('ja'), { name: 'code', base: 0, plain: true, brushes });
const rgb = (code: string) => {
  const image = paintMedia(run(code).strokes);
  return (x: number, y: number) => [...image.subarray((y * 1000 + x) * 3, (y * 1000 + x) * 3 + 3)];
};
const error = (code: string) => {
  try { run(code); } catch (e) { assert.ok(e instanceof ScriptError, String(e)); return e.message; }
  return '';
};

test('無地の筆: 太さ1の点は、その画素だけを指定した色にする', () => {
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const want = Uint8Array.from({ length: 100 * 100 * 3 }, () => next() * 256);
  const dots: MediaStroke[] = Array.from({ length: 10_000 }, (_, i) => ({
    tool: 'plain', points: [[(i % 100) + 900.5, Math.floor(i / 100) + 0.5, 1]], width: 1, opacity: 1, curve: true,
    color: '#' + [0, 1, 2].map(c => want[i * 3 + c]!.toString(16).padStart(2, '0')).join(''),
  }));
  const image = paintMedia(dots);
  for (let y = 0, o = 0; y < 1000; y++) {
    for (let x = 0; x < 1000; x++) {
      for (let c = 0; c < 3; c++, o++) {
        const expected = x >= 900 && y < 100 ? want[(y * 100 + x - 900) * 3 + c] : 255;
        if (image[o] !== expected) assert.fail(`${x}, ${y}`);
      }
    }
  }
});

test('無地の筆: 後から塗った色が乗り、重ねるほどその色に近づく', () => {
  const square = (color: string, opacity: number) => `fill({ points: [[0, 0, 1], [100, 0, 1], [100, 100, 1], [0, 100, 1]], color: '${color}', opacity: ${opacity}, curve: false })`;
  assert.deepEqual(rgb(`draw(${square('#000000', 0.5)});`)(50, 50), [128, 128, 128]);
  // 暗い色の上に、明るい色を薄く乗せられる
  assert.deepEqual(rgb(`draw([${square('#000000', 1)}, ${square('#ffffff', 0.5)}]);`)(50, 50), [128, 128, 128]);
  assert.deepEqual(rgb(`draw(range(30).map(() => ${square('#203040', 0.5)}));`)(50, 50), [32, 48, 64]);
  // 面の縁はちょうど画素の境目で終わり、紙は白いまま
  const at = rgb(`draw(${square('#203040', 1)});`);
  assert.deepEqual([at(99, 99), at(100, 50), at(50, 100)], [[32, 48, 64], [255, 255, 255], [255, 255, 255]]);
  // 線の筆圧は太さ、面の筆圧は濃さになる
  const line = rgb(`draw(stroke({ points: [[100, 500, 0.5], [900, 500, 0.5]], color: '#000000', width: 40, opacity: 1, curve: false }));`);
  assert.deepEqual([line(500, 508), line(500, 512)], [[0, 0, 0], [255, 255, 255]]);
  assert.deepEqual(rgb(`draw(fill({ points: [[0, 0, 0.5], [100, 0, 0.5], [100, 100, 0.5]], color: '#000000', opacity: 1, curve: false }));`)(80, 40), [128, 128, 128]);
});

test('無地の筆: 1本の線が自分と重なっても、そこだけ濃くならない', () => {
  const at = rgb(`draw(stroke({ points: [[100, 100, 1], [900, 900, 1], [900, 100, 1], [100, 900, 1]], color: '#000000', width: 40, opacity: 0.5, curve: false }));`);
  assert.deepEqual([at(500, 500), at(300, 300)], [[128, 128, 128], [128, 128, 128]]);
});

test('along と hatch: 線に沿った点と、範囲を埋める平行線', () => {
  assert.deepEqual(along([[0, 0, 0], [100, 0, 1]], 25, false), [[0, 0, 0, 0], [25, 0, 0.25, 0], [50, 0, 0.5, 0], [75, 0, 0.75, 0], [100, 0, 1, 0]]);
  assert.deepEqual(along([[5, 6, 1]], 10, true), [[5, 6, 1, 0]]);
  const square = [[0, 0, 1], [100, 0, 1], [100, 100, 0], [0, 100, 0]];
  const rows = hatch({ points: square, gap: 20, step: 50, curve: false });
  assert.deepEqual(rows.map(r => [r.length, r[0]![0], r.at(-1)![0], r[0]![1]]), [10, 30, 50, 70, 90].map(y => [3, 0, 100, y]));
  assert.ok(Math.abs(rows[0]![1]![2]! - 0.9) < 1e-9);
  const turned = hatch({ points: square, gap: 20, step: 50, curve: false, rotate: 90 });
  assert.ok(turned.every(r => Math.abs(r[0]![0]! - r.at(-1)![0]!) < 1e-9 && Math.abs(r[0]![1]! - r.at(-1)![1]!) > 99));
  // 1点だけの太い線も、丸く埋まる
  const dot = hatch({ points: [[500, 500, 1]], width: 100, gap: 10, step: 5, curve: true }).flat();
  const far = dot.map(([x, y]) => Math.hypot(x! - 500, y! - 500));
  assert.ok(Math.max(...far) < 50 + 1e-9 && Math.max(...dot.map(q => q[0]!)) > 545 && Math.max(...dot.map(q => q[1]!)) > 540);
});

test('サンプルの筆: 線・面・点を、指定した場所に指定した色で塗る', () => {
  for (const name of SAMPLES) {
    const image = paintMedia(run(`const b = useBrush('${name}'); draw([
      b({ points: [[100, 100, 1], [900, 100, 1]], color: '#204060', width: 40, curve: false }),
      b({ points: [[200, 300, 1], [800, 300, 1], [800, 600, 1], [200, 600, 1]], color: '#204060', curve: false, inside: true }),
      b({ points: [[500, 800, 1]], color: '#204060', width: 80 })]);`).strokes);
    const mean = ([x0, y0, w, h]: readonly [number, number, number, number]) => {
      let sum = 0;
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) sum += image[(y * 1000 + x) * 3]!;
      return sum / (w * h);
    };
    for (const box of [[200, 90, 600, 20], [250, 350, 500, 200], [485, 785, 30, 30]] as const) assert.ok(mean(box) < 170, `${name} ${box}: ${mean(box)}`);
    for (const box of [[200, 140, 600, 100], [250, 640, 500, 80], [560, 760, 100, 80]] as const) assert.ok(mean(box) > 253, `${name} ${box}: ${mean(box)}`);
    // 引数なしで呼べる（見本を作れる）
    const draft = brushes(name)!;
    assert.ok(runScript('', messages('ja'), { name: 'code', base: 0, plain: true, brushes, draft }).strokes.length > 0);
  }
});

test('無地の筆: 必要な項目がなければ、求める形を知らせる', () => {
  assert.match(error(`stroke({ points: [[0, 0, 1]], color: '#000000', width: 5, curve: true })`), /stroke opacity: 0〜1 の数値/);
  assert.match(error(`along([[0, 0, 1]])`), /along には \{ points, step, curve \}/);
  assert.match(error(`along({ points: [[0, 0, 1]], step: 0, curve: true })`), /along step/);
  assert.match(error(`hatch({ points: [[0, 0, 1], [1, 1, 1]], gap: 1, step: 1, curve: true })`), /hatch points: .*3/);
  assert.match(error(`hatch({ points: [[0, 0, 1], [90000, 0, 1], [0, 90000, 1]], gap: 0.01, step: 0.01, curve: false })`), /上限|長すぎる|まで/);
  assert.deepEqual(run(`draw(stroke({ tool: 'paint', points: [[0, 0, 1]], color: '#000000', width: 5, opacity: 1, curve: true }));`).ignored, ['tool']);
  // 1点で紙全体を塗れる
  assert.deepEqual(rgb(`draw(stroke({ points: [[500, 500, 1]], color: '#204060', width: 1500, opacity: 1, curve: true }));`)(0, 999), [32, 64, 96]);
  assert.match(error(`draw(stroke({ points: [[500, 500, 1]], color: '#204060', width: 2001, opacity: 1, curve: true }));`), /1〜2000 の数値.*2001/);
  // 今の画材の条件では使えない
  assert.throws(() => runScript('along({})', messages('ja'), { name: 'code', base: 0 }), /along は定義されていません/);
});
