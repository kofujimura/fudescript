/** node browser/build.ts → npm/fude.js と npm/fude.min.js（npm の fudescript と同じ中身） */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, type Plugin } from 'esbuild';
const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const { version } = JSON.parse(readFileSync(path('../npm/package.json'), 'utf8')) as { version: string };
if (!readFileSync(path('fude.ts'), 'utf8').includes(`VERSION = '${version}'`)) throw new Error('version of npm/package.json and browser/fude.ts differ');
const plugin: Plugin = { name: 'fude', setup(b) {
  b.onResolve({ filter: /^node:crypto$/ }, () => ({ path: path('sha256.ts') }));
  b.onLoad({ filter: /[\\/]brushes[\\/]\w+\.js$/ }, a => ({ contents: readFileSync(a.path, 'utf8'), loader: 'text' }));
  // 誤りの文だけを使うので、日本語の文とサイトの文は入れない
  b.onLoad({ filter: /[\\/]src[\\/]texts\.ts$/ }, a => {
    const text = readFileSync(a.path, 'utf8');
    const from = text.indexOf('const enCore: Core = {');
    const to = text.indexOf('\n};', from);
    const used = new Set([...readFileSync(path('../src/script.ts'), 'utf8').matchAll(/\bm\.(\w+)/g)].map(x => x[1]!));
    if (from < 0 || to < 0) throw new Error('texts.ts has changed');
    const helper = /^function show\([\s\S]*?\n\}\n/m.exec(text)?.[0];
    if (!helper) throw new Error('texts.ts has changed');
    const entries = text.slice(text.indexOf('\n', from) + 1, to + 1).split(/^(?=  \w+:)/m).filter(e => used.has(/^  (\w+):/.exec(e)?.[1] ?? ''));
    return { contents: `${helper}\nconst all: any = {\n${entries.join('')}};\nexport const messages = (): any => ({ ${[...used].map(k => `${k}: all.${k}`).join(', ')} });`, loader: 'ts' };
  });
} };
const banner = `/*! FudeScript ${version} | MIT License | (c) 2026 Ko Fujimura | includes acorn, (c) 2012-2022 by various contributors, MIT License */`;
for (const minify of [false, true]) await build({
  entryPoints: [path('fude.ts')], outfile: path(`../npm/fude${minify ? '.min' : ''}.js`), bundle: true, minify, platform: 'browser', format: 'iife', globalName: 'FudeScript', target: 'es2022', charset: 'utf8',
  banner: { js: banner }, footer: { js: "if (typeof module !== 'undefined' && module.exports) module.exports = FudeScript;" }, legalComments: 'none', logLevel: 'info', plugins: [plugin],
});
