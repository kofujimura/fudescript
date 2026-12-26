import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { PREVIEW_SIZE, type Size } from './limits.ts';

function chunk(type: string, data: Uint8Array): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/** RGB画像をPNGにする */
export function encodePng(rgb: Uint8Array, [width, height]: Size): Buffer {
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const at = y * (stride + 1);
    raw[at] = 1; // 左の画素との差を記録する方式
    for (let i = 0; i < stride; i++) raw[at + 1 + i] = rgb[y * stride + i]! - (i < 3 ? 0 : rgb[y * stride + i - 3]!);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', new Uint8Array()),
  ]);
}

/** encodePng で作った画像を、元のRGBと大きさに戻す */
export function decodePng(png: Uint8Array): { rgb: Uint8Array; size: Size } {
  const file = Buffer.from(png);
  const size: Size = [file.readUInt32BE(16), file.readUInt32BE(20)];
  const raw = inflateSync(file.subarray(41, 41 + file.readUInt32BE(33)));
  const stride = size[0] * 3;
  const rgb = new Uint8Array(stride * size[1]);
  for (let y = 0; y < size[1]; y++) {
    const at = y * (stride + 1) + 1;
    for (let i = 0; i < stride; i++) rgb[y * stride + i] = raw[at + i]! + (i < 3 ? 0 : rgb[y * stride + i - 3]!);
  }
  return { rgb, size };
}

/** 縮小後の1画素ごとに、元のどの画素から、どの重みで足すか */
function weigh(from: number, to: number) {
  const scale = from / to;
  const span = Math.ceil(scale) + 1;
  const first = new Int32Array(to);
  const weights = new Float64Array(to * span);
  for (let i = 0; i < to; i++) {
    const [start, end] = [i * scale, Math.min(from, (i + 1) * scale)];
    first[i] = Math.floor(start);
    for (let k = first[i]!; k < end; k++) weights[i * span + k - first[i]!] = (Math.min(end, k + 1) - Math.max(start, k)) / scale;
  }
  return { span, first, weights };
}

/** RGB画像を、面積の平均で縮小する */
export function shrink(rgb: Uint8Array, [fromX, fromY]: Size, [toX, toY]: Size): Uint8Array {
  // 横、縦の順に縮める
  const across = weigh(fromX, toX);
  const down = weigh(fromY, toY);
  const width = toX * 3;
  const rows = new Float64Array(width * fromY);
  for (let y = 0; y < fromY; y++) {
    for (let x = 0; x < toX; x++) {
      const o = y * width + x * 3;
      for (let k = 0; k < across.span; k++) {
        const w = across.weights[x * across.span + k]!;
        if (w === 0) continue;
        const i = (y * fromX + across.first[x]! + k) * 3;
        rows[o]! += rgb[i]! * w;
        rows[o + 1]! += rgb[i + 1]! * w;
        rows[o + 2]! += rgb[i + 2]! * w;
      }
    }
  }
  const out = new Uint8Array(width * toY);
  const sums = new Float64Array(width);
  for (let y = 0; y < toY; y++) {
    sums.fill(0);
    for (let k = 0; k < down.span; k++) {
      const w = down.weights[y * down.span + k]!;
      if (w === 0) continue;
      const at = (down.first[y]! + k) * width;
      for (let i = 0; i < width; i++) sums[i]! += rows[at + i]! * w;
    }
    for (let i = 0; i < width; i++) out[y * width + i] = Math.round(sums[i]!);
  }
  return out;
}

/** エージェントに返す大きさ。長いほうの辺を PREVIEW_SIZE までにする */
export const previewSize = ([width, height]: Size): Size => {
  const scale = Math.min(1, PREVIEW_SIZE / Math.max(width, height));
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
};
/** 縮めた画像のPNG */
export const previewPng = (rgb: Uint8Array, size: Size): Buffer => encodePng(shrink(rgb, size, previewSize(size)), previewSize(size));
