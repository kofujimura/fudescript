/** The same check in Chrome: every picture is drawn by npm/fude.min.js in a page and compared pixel by pixel. node browser/check-chrome.ts */
import { readFileSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { decodePng } from '../src/png.ts';
const rows = JSON.parse(readFileSync('data/pictures/redraw.json', 'utf8')) as { file: string; brushes?: string[] }[];
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const out: { file: string; same: boolean; pixels: number; largest: number; ms: number }[] = [];
const queue = [...rows];
await Promise.all([1, 2, 3, 4].map(async () => {
  const page = await browser.newPage();
  await page.addScriptTag({ path: 'npm/fude.min.js' });
  for (let r; (r = queue.shift());) {
    const brushes = (r.brushes ?? []).map(id => { const code = readFileSync(`data/pictures/rehearsal/brushes/${id}.js`, 'utf8').trim(); return [id, code, /^const (\w+)/.exec(code)![1]!]; });
    const layers = readFileSync(r.file.replace(/png$/, 'js'), 'utf8').split('\n\n// --- next layer ---\n\n');
    // through the canvas of the page, which is what a visitor sees
    const got = await page.evaluate((layers: string[], brushes: string[][]) => {
      const F = (globalThis as any).FudeScript;
      for (const b of brushes) F.brush(...b);
      const t = performance.now();
      let p: any;
      for (const code of layers) p = F.render(code, p);
      const ms = performance.now() - t;
      const c = document.createElement('canvas');
      F.show(c, p);
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let s = '';
      for (let i = 0; i < d.length; i += 30000) s += btoa(String.fromCharCode(...d.subarray(i, i + 30000)));
      return { ms, s };
    }, layers, brushes);
    const [rgba, want] = [Buffer.from(got.s, 'base64'), decodePng(readFileSync(r.file)).rgb];
    if (rgba.length / 4 !== want.length / 3) throw new Error(`size of ${r.file}`);
    let [diff, largest] = [0, 0];
    for (let i = 0; i < want.length / 3; i++) {
      const d = Math.max(...[0, 1, 2].map(k => Math.abs(rgba[i * 4 + k]! - want[i * 3 + k]!)));
      if (d) diff++;
      if (d > largest) largest = d;
    }
    out.push({ file: r.file, same: diff === 0, pixels: diff, largest, ms: Math.round(got.ms) });
    if (diff) console.log('different', diff, 'pixels, by at most', largest, 'of 255', r.file);
  }
}));
const version = await browser.version();
await browser.close();
writeFileSync('data/pictures/redraw-chrome.json', JSON.stringify({ version, pictures: out.sort((a, b) => a.file.localeCompare(b.file)) }, null, 1));
console.log(`${out.filter(x => x.same).length}/${rows.length} identical in ${version}, ${Math.min(...out.map(x => x.ms))}-${Math.max(...out.map(x => x.ms))} ms`);
// Math.sin, Math.pow and others are not fixed to the last digit by the JavaScript standard, so engines differ slightly
if (out.length !== rows.length || out.some(x => x.largest > 1)) process.exitCode = 1;
