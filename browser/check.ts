/** サイトで描いた絵を fude.min.js で描き直し、画素を比べる。4つに分けて同時に動かす。node browser/check.ts */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { decodePng } from '../src/png.ts';
import { sha256 } from './sha256.ts';
const rows = (JSON.parse(readFileSync('data/pictures/redraw.json', 'utf8')) as { file: string; same: boolean | null; brushes?: string[] }[]).filter(r => r.same !== null);
const PARTS = 4;
if (isMainThread) {
  for (const s of ['', 'abc', '筆'.repeat(50), 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'y'.repeat(9999)])
    if (createHash('sha256').update(s).digest('hex') !== Buffer.from(sha256(s).buffer as ArrayBuffer).toString('hex')) throw new Error(`sha256 ${s.length}`);
  const targets = new Set(rows.map(r => createHash('sha256').update(readFileSync(r.file)).digest('hex')));
  if (targets.size !== rows.length) throw new Error('targets not distinct');
  let same = 0, all = 0;
  await Promise.all(Array.from({ length: PARTS }, (_, part) => new Promise<void>((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: part })
      .on('message', (m: { diff: number; ms: number; file: string }) => { all++; if (!m.diff) same++; console.log(m.diff ? `DIFF ${m.diff}` : 'same', m.ms, 'ms', m.file); })
      .on('error', fail).on('exit', code => (code ? fail(new Error(`exit ${code}`)) : done()));
  })));
  console.log(`${same}/${all} identical (expected ${rows.length} compared)`);
  if (same !== rows.length) process.exitCode = 1;
} else {
  const F = createRequire(import.meta.url)(workerData % 2 ? '../npm/fude.min.js' : '../npm/fude.js');
  for (const [i, r] of rows.entries()) {
    if (i % PARTS !== workerData) continue;
    for (const id of r.brushes ?? []) { const code = readFileSync(`data/pictures/rehearsal/brushes/${id}.js`, 'utf8').trim(); F.brush(id, code, /^const (\w+)/.exec(code)![1]); }
    let pic: any;
    const t = Date.now();
    for (const code of readFileSync(r.file.replace(/png$/, 'js'), 'utf8').split('\n\n// --- next layer ---\n\n')) pic = F.render(code, pic);
    const ms = Date.now() - t;
    const want = decodePng(readFileSync(r.file)).rgb;
    let diff = Math.abs(want.length - pic.rgb.length);
    for (let j = 0; j < want.length; j++) if (want[j] !== pic.rgb[j]) diff++;
    parentPort!.postMessage({ diff, ms, file: r.file.split('/').slice(2, 4).join('/') });
  }
}
