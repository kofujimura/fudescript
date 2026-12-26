/** On a small canvas any image fits in 50 KB: a program holding 100x100 random colors as text. node paper/small-canvas.ts */
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const { render } = createRequire(import.meta.url)('../npm/fude.js');
const N = 100, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
// colors with no order, the same every time
const px = Buffer.concat(Array.from({ length: Math.ceil(N * N * 3 / 32) }, (_, i) => createHash('sha256').update(`color ${i}`).digest())).subarray(0, N * N * 3);
const code = `canvas({width:${N},height:${N}});const A='${A}',D='${px.toString('base64')}';draw(range(${N * N}).map(i=>{let v=0;for(let k=0;k<4;k++)v=v*64+A.indexOf(D[i*4+k]);return stroke({brush:'plain',points:[[i%${N}+.5,Math.floor(i/${N})+.5,1]],width:1,color:'#'+(v+16777216).toString(16).slice(1)})}))`;
const { rgb } = render(code);
console.log({ bytes: Buffer.byteLength(code), wrong: px.filter((v, i) => v !== rgb[i]).length });
