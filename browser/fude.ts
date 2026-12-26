/**
 * <script type="application/fudescript"> に書いた絵を、その場所の <canvas> に描く。
 * 言語と描画はサイトと同じプログラム（src/script.ts、src/media.ts）を使う。
 * data-brush="名前" を付けた script は筆の定義で、同じページの絵から使える。
 */
import { DEFAULT_SIZE, type Size } from '../src/limits.ts';
import { paintMedia } from '../src/media.ts';
import { PLAIN, runScript, type BrushSource } from '../src/script.ts';
import { messages } from '../src/texts.ts';
import crayon from '../brushes/crayon.js';
import paint from '../brushes/paint.js';
import pencil from '../brushes/pencil.js';
import watercolor from '../brushes/watercolor.js';

export const VERSION = '0.1.0';
const supplied: Record<string, string> = { crayon, paint, pencil, watercolor };
const own = new Map<string, BrushSource>();
export type Picture = { rgb: Uint8Array; size: Size; count: number; revision: number };

/** 筆を name で使えるようにする。コードの中の関数の名前が name と違うとき（公開された筆の番号で使うときなど）は、functionName で渡す */
export function brush(name: string, code: string, functionName = name) {
  if (name === PLAIN || Object.hasOwn(supplied, name)) throw new Error(`${name} is a supplied brush`);
  own.set(name, { name: functionName, code });
}
/** コードを動かして画素にする。before を渡すと、その絵に描き足す */
export function render(code: string, before?: Picture): Picture {
  const { strokes, size } = runScript(code, messages('en'), {
    name: 'code', base: before?.revision ?? 0, ...(before ? { size: before.size } : {}), plain: true, named: true,
    brushes: id => (Object.hasOwn(supplied, id) ? { name: id, code: supplied[id]!.trim() } : own.get(id)),
  });
  const now = before?.size ?? size ?? DEFAULT_SIZE;
  return { rgb: paintMedia(strokes, before && { rgb: before.rgb, count: before.count }, now), size: now, count: (before?.count ?? 0) + strokes.length, revision: (before?.revision ?? 0) + 1 };
}
export function show(canvas: HTMLCanvasElement, { rgb, size: [width, height] }: Picture) {
  Object.assign(canvas, { width, height });
  const image = new ImageData(width, height);
  for (let p = 0; p < width * height; p++) {
    image.data.set(rgb.subarray(p * 3, p * 3 + 3), p * 4);
    image.data[p * 4 + 3] = 255;
  }
  canvas.getContext('2d')!.putImageData(image, 0, 0);
}
async function page() {
  const scripts = [...document.querySelectorAll<HTMLScriptElement>('script[type="application/fudescript"]')];
  const codes = await Promise.all(scripts.map(async s => (s.src ? (await fetch(s.src)).text() : s.textContent ?? '')));
  scripts.forEach((s, i) => { if (s.dataset['brush']) brush(s.dataset['brush'], codes[i]!); });
  // <body> を書かないページでは script が <head> に入り、その隣に置いた絵は見えない
  const place = (s: Element, made: Element) => { if (document.head.contains(s)) document.body.append(made); else s.after(made); };
  scripts.forEach((s, i) => {
    if (s.dataset['brush']) return;
    try {
      const canvas = document.createElement('canvas');
      show(canvas, render(codes[i]!));
      place(s, canvas);
    } catch (e) {
      const note = document.createElement('pre');
      note.textContent = `FudeScript: ${(e as Error).message}`;
      place(s, note);
    }
  });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => void page());
  else void page();
}
