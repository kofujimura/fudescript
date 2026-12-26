/** Can the image file be thrown away? Draws every picture again from its program alone and compares the pixels. node paper/redraw.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import { paintMedia } from '../src/media.ts';
import { decodePng } from '../src/png.ts';
import { runScript } from '../src/script.ts';
import { NAMED_SAMPLES, sampleCode } from '../src/supplied.ts';
import { messages } from '../src/texts.ts';
const rows = JSON.parse(readFileSync('data/pictures/storage.json', 'utf8')) as { file: string; group: string; brushes: string[] }[];
const own = (id: string) => { const code = readFileSync(`data/pictures/rehearsal/brushes/${id}.js`, 'utf8').trim(); return { name: /^const (\w+)/.exec(code)![1]!, code }; };
const out = [];
let last: Uint8Array | undefined;
for (const r of rows) {
  const layers = readFileSync(r.file.replace(/png$/, 'js'), 'utf8').split('\n\n// --- next layer ---\n\n');
  const brushes = (id: string) => (r.brushes.includes(id) ? own(id) : NAMED_SAMPLES.includes(id) ? { name: id, code: sampleCode(id) } : undefined);
  const started = performance.now();
  let base: { rgb: Uint8Array; count: number } | undefined;
  for (const [j, code] of layers.entries()) {
    const { strokes } = runScript(code, messages('en'), { name: 'code', base: j, plain: true, named: true, brushes });
    base = { rgb: paintMedia(strokes, base), count: (base?.count ?? 0) + strokes.length };
  }
  const ms = Math.round(performance.now() - started);
  const target = decodePng(readFileSync(r.file)).rgb, again = base!.rgb;
  if (target.length !== 3_000_000 || again.length !== 3_000_000) throw new Error('unexpected size');
  const same = Buffer.compare(target, again) === 0;
  // the comparison itself must be able to fail
  if (last && Buffer.compare(last, again) === 0) throw new Error('two different pictures compared equal');
  last = again;
  out.push({ file: r.file, group: r.group, layers: layers.length, ms, same, ...(r.brushes.length ? { brushes: r.brushes } : {}) });
  console.log(r.group, layers.length, 'layers', ms, 'ms', same ? 'same pixels' : 'DIFFERENT', r.brushes.length ? `with ${r.brushes.join(' ')}` : '', r.file.split('/').slice(2, 4).join('/'));
}
writeFileSync('data/pictures/redraw.json', JSON.stringify(out, null, 1));
