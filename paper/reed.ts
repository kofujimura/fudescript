/** The picture beside the code of Section 3.2: node paper/reed.ts. The brush and the program are taken from the text of the paper */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { encodePng } from '../src/png.ts';
const F = createRequire(import.meta.url)('../npm/fude.js');
const [, brush, code] = /\\begin\{verbatim\}\n(\/\/[^\n]*\nconst reed[\s\S]*?)\n\n(\/\/[^\n]*\ndraw[\s\S]*?)\\end\{verbatim\}/.exec(readFileSync('paper/main.tex', 'utf8'))!;
// On the site a brush is called by its identifier; the library calls it by its name
F.brush('reed', brush);
const p = F.render(code!.replace('b_12345678', 'reed'));
writeFileSync('paper/figures/reed.png', encodePng(p.rgb, p.size));
console.log(p.size, code);
