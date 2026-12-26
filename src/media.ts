/**
 * 画材（鉛筆・クレヨン・絵の具・水彩）で引いた線を画素に描く。
 * 紙の目や筆の毛の跡は画材の性質として付ける。線の位置・揺れ・筆圧は指定どおりにし、何も足さない。
 * 同じ入力からは必ず同じ画像ができる（乱数は使わず、座標と線の内容から決まる値だけを使う）。
 */
import { CANVAS_SIDE, CANVAS_SIZE, DEFAULT_SIZE, MAX_PIXELS, type Size } from './limits.ts';

export const MEDIA_TOOLS = ['pencil', 'crayon', 'paint', 'watercolor'] as const;
export const MEDIA_RANGE = { width: [1, 300], coordinate: [-10_000, 10_000] } as const;
/** 無地の筆は、1本で紙全体を覆える太さまで */
export const PLAIN_RANGE = { ...MEDIA_RANGE, width: [1, 2000] } as const;
export type MediaTool = (typeof MEDIA_TOOLS)[number];
/** points は [x, y, 筆圧]。plain は質感のない土台の筆 */
export type MediaStroke = {
  tool: MediaTool | 'plain';
  points: number[][];
  color: string;
  width: number;
  /** 毛の跡やにじみの模様を決める値。なければ、何本目の線かで決まる */
  seed?: number;
  /** 面として塗る（points は縁、width は使わない）。値は毛の向き（度） */
  fill?: number;
  /** 点の間を直線でつなぐなら false。なければ曲線 */
  curve?: boolean;
  /** 濃さ（plain だけ） */
  opacity?: number;
};

// 描いている紙の横と縦。paintMedia が、描き始めるときに決める
let W = CANVAS_SIZE;
let H = CANVAS_SIZE;
const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v);

function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** なめらかに変化する 0〜1 の値 */
function noise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const top = hash(ix, iy, seed) * (1 - u) + hash(ix + 1, iy, seed) * u;
  const bottom = hash(ix, iy + 1, seed) * (1 - u) + hash(ix + 1, iy + 1, seed) * u;
  return top * (1 - v) + bottom * v;
}

/** 紙の凹凸。値が 0〜1 に均等に散らばるようにし、筆圧と塗られる面積が比例するようにする */
const bump = (x: number, y: number, size: number, seed: number) =>
  0.65 * noise(x / size, y / size, seed) + 0.35 * noise((x * 2.3) / size, (y * 2.3) / size, seed + 1);
/** 凹凸の値を均等に散らばらせる表。紙の大きさによらず同じ紙の目になるよう、既定の大きさで決める */
function ranks(size: number, seed: number): Float32Array {
  const bins = new Uint32Array(4096);
  for (let y = 0; y < CANVAS_SIZE; y++) for (let x = 0; x < CANVAS_SIZE; x++) bins[(bump(x, y, size, seed) * 4095) | 0]!++;
  const rank = new Float32Array(4096);
  for (let b = 0, sum = 0; b < 4096; b++) rank[b] = (sum += bins[b]!) / (CANVAS_SIZE * CANVAS_SIZE);
  return rank;
}
function grain(size: number, seed: number, rank: Float32Array): Float32Array {
  const field = new Float32Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) field[i] = rank[(Math.fround(bump(x, y, size, seed)) * 4095) | 0]!;
  return field;
}
let tables: { fine: Float32Array; coarse: Float32Array } | undefined;
/** 今の大きさの紙の目。大きさが変わったら作り直す */
let papers: { width: number; height: number; fine: Float32Array; coarse: Float32Array } | undefined;
function paper() {
  if (papers?.width === W && papers.height === H) return papers;
  tables ??= { fine: ranks(1.7, 11), coarse: ranks(4.6, 23) };
  return (papers = { width: W, height: H, fine: grain(1.7, 11, tables.fine), coarse: grain(4.6, 23, tables.coarse) });
}

type Sample = { x: number; y: number; p: number; s: number };

/** すべての点を通る曲線（centripetal Catmull-Rom）か直線を、短い線分に分ける。曲線は、点の間隔が不ぞろいでも膨らまない */
function flatten(points: number[][], width: number, curve = true): Sample[] {
  const pts = points.map(([x, y, p]) => ({ x: x!, y: y!, p: p! }));
  const first = pts[0]!;
  const last = pts[pts.length - 1]!;
  const closed = pts.length > 3 && first.x === last.x && first.y === last.y;
  const at = (i: number) =>
    closed ? pts[(i + pts.length - 1) % (pts.length - 1)]! : pts[clamp(i, 0, pts.length - 1)]!;
  const gap = (a: Sample | typeof first, b: typeof first) => Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y));
  const step = clamp(width * 0.1, 2, 10);

  const out: Sample[] = [{ ...first, s: 0 }];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), pts[i]!, pts[i + 1]!, at(i + 2)];
    const [d1, d2, d3] = [gap(p0, p1), gap(p1, p2), gap(p2, p3)];
    if (d2 === 0) continue;
    const handle = (near: typeof first, far: typeof first, outer: typeof first, d: number, axis: 'x' | 'y') =>
      d === 0
        ? near[axis]
        : (d * d * far[axis] - d2 * d2 * outer[axis] + (2 * d * d + 3 * d * d2 + d2 * d2) * near[axis]) / (3 * d * (d + d2));
    const [ax, ay] = [handle(p1, p2, p0, d1, 'x'), handle(p1, p2, p0, d1, 'y')];
    const [bx, by] = [handle(p2, p1, p3, d3, 'x'), handle(p2, p1, p3, d3, 'y')];
    const straight = (a: number, b: number, t: number) => a + (b - a) * t;
    const count = Math.max(1, Math.ceil((d2 * d2) / step));
    for (let k = 1; k <= count; k++) {
      const t = k / count;
      const q = 1 - t;
      const [w0, w1, w2, w3] = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
      const x = curve ? w0 * p1.x + w1 * ax + w2 * bx + w3 * p2.x : straight(p1.x, p2.x, t);
      const y = curve ? w0 * p1.y + w1 * ay + w2 * by + w3 * p2.y : straight(p1.y, p2.y, t);
      const prev = out[out.length - 1]!;
      out.push({ x, y, p: p1.p + (p2.p - p1.p) * t, s: prev.s + Math.hypot(x - prev.x, y - prev.y) });
    }
  }
  return out;
}

/** 筆圧に応じた線の半径 */
const RADIUS: Record<MediaStroke['tool'], (p: number) => number> = {
  plain: p => p,
  pencil: p => 0.6 + 0.4 * p,
  crayon: p => 0.65 + 0.35 * p,
  paint: p => p ** 0.6,
  watercolor: p => p ** 0.5,
};
/** 縁が揺らぐ分の余白 */
const PAD = 9;

// 1筆ごとに使い回す作業用の領域。線の中心からの深さ、進んだ距離、横の位置、筆圧、半径
const DEPTH = new Float32Array(MAX_PIXELS);
const ALONG = new Float32Array(MAX_PIXELS);
const ACROSS = new Float32Array(MAX_PIXELS);
const PRESSURE = new Float32Array(MAX_PIXELS);
const RADII = new Float32Array(MAX_PIXELS);

type Box = { x0: number; y0: number; x1: number; y1: number };

/** 面の縁からこの距離までを、縁の近くとして扱う */
const BAND = 24;
/** 紙の外にある縁も正しく扱うための余白 */
const MARGIN = 32;
// 面積の上限いっぱいで最も細長い紙のとき、余白を含めた広さが最大になる
const INSIDE = new Uint8Array((CANVAS_SIDE[1] + 2 * MARGIN) * (MAX_PIXELS / CANVAS_SIDE[1] + 2 * MARGIN));

/** 面の各画素について、縁からの深さなどを求める。縁は線と同じ曲線か直線で、最後の点は最初の点につながる */
function traceArea({ tool, points, curve, fill = 0 }: MediaStroke): Box | undefined {
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const samples = flatten(first[0] === last[0] && first[1] === last[1] ? points : [...points, first], 40, curve);
  let [x0, y0, x1, y1] = [W, H, -1, -1];
  for (const { x, y } of samples) {
    x0 = Math.min(x0, x - PAD);
    y0 = Math.min(y0, y - PAD);
    x1 = Math.max(x1, x + PAD);
    y1 = Math.max(y1, y + PAD);
  }
  x0 = Math.max(0, Math.floor(x0));
  y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(W - 1, Math.ceil(x1));
  y1 = Math.min(H - 1, Math.ceil(y1));
  if (x0 > x1 || y0 > y1) return undefined;

  const [wide, tall] = [W + 2 * MARGIN, H + 2 * MARGIN];
  // 横1行ごとに縁と交わる位置を集め、巻き数が0でないところを内側とする。縁が交差しても穴は開かない
  INSIDE.fill(0);
  const rows: { x: number; turn: number }[][] = Array.from({ length: tall }, () => []);
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]!;
    const b = samples[i]!;
    if (a.y === b.y) continue;
    const [top, bottom] = a.y < b.y ? [a, b] : [b, a];
    const from = Math.max(0, Math.ceil(top.y + MARGIN - 0.5));
    const to = Math.min(tall - 1, Math.ceil(bottom.y + MARGIN - 0.5) - 1);
    for (let row = from; row <= to; row++) {
      const t = (row + 0.5 - MARGIN - top.y) / (bottom.y - top.y);
      rows[row]!.push({ x: top.x + (bottom.x - top.x) * t + MARGIN, turn: a.y < b.y ? 1 : -1 });
    }
  }
  rows.forEach((crossings, row) => {
    crossings.sort((a, b) => a.x - b.x);
    let winding = 0;
    crossings.forEach(({ x, turn }, i) => {
      winding += turn;
      if (winding === 0 || i + 1 === crossings.length) return;
      const from = Math.max(0, Math.ceil(x - 0.5));
      const to = Math.min(wide, Math.ceil(crossings[i + 1]!.x - 0.5));
      if (from < to) INSIDE.fill(1, row * wide + from, row * wide + to);
    });
  });
  const inside = (x: number, y: number) => {
    const [ix, iy] = [Math.floor(x) + MARGIN, Math.floor(y) + MARGIN];
    return ix >= 0 && iy >= 0 && ix < wide && iy < tall && INSIDE[iy * wide + ix] === 1;
  };

  for (let y = y0; y <= y1; y++) for (let x = x0, o = y * W + x0; x <= x1; x++, o++) DEPTH[o] = inside(x, y) ? BAND : -BAND;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]!;
    const b = samples[i]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len === 0) continue;
    const [mx, my, nx, ny] = [(a.x + b.x) / 2, (a.y + b.y) / 2, -dy / len, dx / len];
    // 両側とも内側なら、縁ではなく、面の中で重なった部分
    if (inside(mx + nx, my + ny) && inside(mx - nx, my - ny)) continue;
    const left = Math.max(x0, Math.floor(Math.min(a.x, b.x) - BAND));
    const right = Math.min(x1, Math.ceil(Math.max(a.x, b.x) + BAND));
    const top = Math.max(y0, Math.floor(Math.min(a.y, b.y) - BAND));
    const bottom = Math.min(y1, Math.ceil(Math.max(a.y, b.y) + BAND));
    for (let y = top; y <= bottom; y++) {
      for (let x = left, o = y * W + left; x <= right; x++, o++) {
        const px = x + 0.5 - a.x;
        const py = y + 0.5 - a.y;
        const t = clamp((px * dx + py * dy) / (len * len));
        const d = Math.sqrt((px - dx * t) ** 2 + (py - dy * t) ** 2);
        if (d < Math.abs(DEPTH[o]!)) DEPTH[o] = DEPTH[o]! > 0 ? d : -d;
      }
    }
  }

  let deepest = 0.1;
  for (let y = y0; y <= y1; y++) for (let x = x0, o = y * W + x0; x <= x1; x++, o++) deepest = Math.max(deepest, DEPTH[o]!);
  // 小さな面ほど、縁の揺らぎも小さくする
  const radius = Math.min(deepest, tool === 'pencil' ? 4 : 20);
  const pressure = pressureField(samples, x0, y0, x1, y1);
  const [ux, uy] = [Math.cos((fill * Math.PI) / 180), Math.sin((fill * Math.PI) / 180)];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0, o = y * W + x0; x <= x1; x++, o++) {
      const px = x + 0.5 - first[0]!;
      const py = y + 0.5 - first[1]!;
      ALONG[o] = px * ux + py * uy;
      ACROSS[o] = px * uy - py * ux;
      PRESSURE[o] = pressure(x, y);
      RADII[o] = radius;
    }
  }
  return { x0, y0, x1, y1 };
}

/** 縁の筆圧を、内側へなめらかにつなぐ（近い縁ほど強く効く平均） */
function pressureField(samples: Sample[], x0: number, y0: number, x1: number, y1: number): (x: number, y: number) => number {
  const flat = samples[0]!.p;
  if (samples.every(s => s.p === flat)) return () => flat;
  const cell = 20;
  const columns = Math.ceil((x1 - x0) / cell) + 2;
  const rows = Math.ceil((y1 - y0) / cell) + 2;
  // 縁の長さに沿って等間隔に選ぶ。点の多い側に偏らせない
  const total = samples[samples.length - 1]!.s;
  const picked = samples.filter((s, i) => i === 0 || Math.floor((s.s / total) * 200) !== Math.floor((samples[i - 1]!.s / total) * 200));
  const grid = new Float32Array(columns * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      let sum = 0;
      let weight = 0;
      for (const s of picked) {
        const w = 1 / ((s.x - x0 - i * cell) ** 2 + (s.y - y0 - j * cell) ** 2 + 25);
        sum += w * s.p;
        weight += w;
      }
      grid[j * columns + i] = sum / weight;
    }
  }
  return (x, y) => {
    const gx = (x - x0) / cell;
    const gy = (y - y0) / cell;
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    const o = j * columns + i;
    const top = grid[o]! + (grid[o + 1]! - grid[o]!) * (gx - i);
    const bottom = grid[o + columns]! + (grid[o + columns + 1]! - grid[o + columns]!) * (gx - i);
    return top + (bottom - top) * (gy - j);
  };
}

/** 線の各画素について、中心線からの深さなどを求める */
function traceLine({ tool, width, points, curve }: MediaStroke): Box | undefined {
  const samples = flatten(points, width, curve);
  const radius = (p: number) => (width / 2) * RADIUS[tool](p);

  // 線が通る範囲
  let [x0, y0, x1, y1] = [W, H, -1, -1];
  const reach = width / 2 + PAD;
  for (const { x, y } of samples) {
    x0 = Math.min(x0, x - reach);
    y0 = Math.min(y0, y - reach);
    x1 = Math.max(x1, x + reach);
    y1 = Math.max(y1, y + reach);
  }
  x0 = Math.max(0, Math.floor(x0));
  y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(W - 1, Math.ceil(x1));
  y1 = Math.min(H - 1, Math.ceil(y1));
  if (x0 > x1 || y0 > y1) return undefined;
  for (let y = y0; y <= y1; y++) DEPTH.fill(-1e9, y * W + x0, y * W + x1 + 1);

  // 各画素について、いちばん深く入る線分を選ぶ。1筆の中で重なっても濃くならない
  for (let i = 0; i < Math.max(1, samples.length - 1); i++) {
    const a = samples[i]!;
    const b = samples[i + 1] ?? a;
    const ra = radius(a.p);
    const rb = radius(b.p);
    const r = Math.max(ra, rb) + PAD;
    const left = Math.max(x0, Math.floor(Math.min(a.x, b.x) - r));
    const right = Math.min(x1, Math.ceil(Math.max(a.x, b.x) + r));
    const top = Math.max(y0, Math.floor(Math.min(a.y, b.y) - r));
    const bottom = Math.min(y1, Math.ceil(Math.max(a.y, b.y) + r));
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const ux = len ? dx / len : 1;
    const uy = len ? dy / len : 0;
    for (let y = top; y <= bottom; y++) {
      for (let x = left, o = y * W + left; x <= right; x++, o++) {
        const px = x + 0.5 - a.x;
        const py = y + 0.5 - a.y;
        const along = px * ux + py * uy;
        const t = len ? clamp(along / len) : 0;
        const ex = px - ux * len * t;
        const ey = py - uy * len * t;
        const rr = ra + (rb - ra) * t;
        const depth = rr - Math.sqrt(ex * ex + ey * ey);
        if (depth <= DEPTH[o]!) continue;
        DEPTH[o] = depth;
        ALONG[o] = a.s + along;
        ACROSS[o] = px * uy - py * ux;
        PRESSURE[o] = a.p + (b.p - a.p) * t;
        RADII[o] = rr;
      }
    }
  }
  return { x0, y0, x1, y1 };
}

const rgbOf = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255) as [number, number, number];

/** 線に沿った等間隔の点。[x, y, 筆圧, 進む向き（度）] */
export function along(points: number[][], step: number, curve: boolean): number[][] {
  const samples = flatten(points, 20, curve);
  const total = samples[samples.length - 1]!.s;
  const count = Math.max(1, Math.round(total / step));
  const angle = (a: Sample, b: Sample) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (total === 0) return [[samples[0]!.x, samples[0]!.y, samples[0]!.p, 0]];
  const out: number[][] = [];
  for (let k = 0, i = 1; k <= count; k++) {
    const s = (total * k) / count;
    while (i < samples.length - 1 && samples[i]!.s < s) i++;
    const [a, b] = [samples[i - 1]!, samples[i]!];
    const t = clamp((s - a.s) / (b.s - a.s || 1));
    out.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.p + (b.p - a.p) * t, angle(a, b)]);
  }
  return out;
}

/** 平行線で埋めるときの条件。gap は線の間隔、step は線の中の点の間隔 */
export type Hatch = { points: number[][]; gap: number; step: number; curve: boolean; width?: number; rotate?: number };

/** 土台の筆で塗られる範囲を、平行線で埋める。width があれば太い線、なければ面。1本は [x, y, 筆圧] の一覧 */
export function hatch(shape: Hatch): number[][][] {
  return shape.width === undefined ? hatchArea(shape) : hatchLine(shape, shape.width);
}

/** 線と平行な線。端は、太い線の丸い端に合わせて伸ばす */
function hatchLine({ points, gap, step, curve }: Hatch, width: number): number[][][] {
  const path = along(points, step, curve);
  const count = Math.max(1, Math.round(width / gap));
  return Array.from({ length: count }, (_, i) => {
    const side = ((i + 0.5) / count) * 2 - 1;
    const round = Math.sqrt(1 - side * side);
    const at = ([x, y, p, angle]: number[], ahead: number) => {
      const [ux, uy] = [Math.cos((angle! * Math.PI) / 180), Math.sin((angle! * Math.PI) / 180)];
      const off = (side * width * p!) / 2;
      return [x! + ux * ahead - uy * off, y! + uy * ahead + ux * off, p!];
    };
    const cap = (end: number[], sign: number) => {
      const reach = (round * width * end[2]!) / 2;
      const n = Math.round(reach / step);
      return Array.from({ length: n }, (_, k) => at(end, (sign * reach * (n - k)) / n));
    };
    const [first, last] = [path[0]!, path[path.length - 1]!];
    return [...cap(first, -1), ...path.map(q => at(q, 0)), ...cap(last, 1).reverse()];
  });
}

/** 囲んだ内側を横切る平行線。rotate は線の向き（度） */
function hatchArea({ points, gap, step, curve, rotate = 0 }: Hatch): number[][][] {
  const [cos, sin] = [Math.cos((rotate * Math.PI) / 180), Math.sin((rotate * Math.PI) / 180)];
  const first = points[0]!;
  const last = points[points.length - 1]!;
  // 線が水平になる向きに回して数え、元の向きに戻す
  const samples = flatten(first[0] === last[0] && first[1] === last[1] ? points : [...points, first], 20, curve).map(({ x, y, p }) => ({ x: x * cos + y * sin, y: y * cos - x * sin, p }));
  const top = samples.reduce((v, s) => Math.min(v, s.y), Infinity);
  const bottom = samples.reduce((v, s) => Math.max(v, s.y), -Infinity);
  type Crossing = { x: number; p: number; turn: number };
  const rows: Crossing[][] = Array.from({ length: Math.max(0, Math.ceil((bottom - top) / gap - 0.5)) }, () => []);
  for (let i = 1; i < samples.length; i++) {
    const [a, b] = [samples[i - 1]!, samples[i]!];
    if (a.y === b.y) continue;
    const [up, down] = a.y < b.y ? [a, b] : [b, a];
    for (let row = Math.max(0, Math.ceil((up.y - top) / gap - 0.5)); row < rows.length && top + (row + 0.5) * gap < down.y; row++) {
      const t = (top + (row + 0.5) * gap - up.y) / (down.y - up.y);
      rows[row]!.push({ x: up.x + (down.x - up.x) * t, p: up.p + (down.p - up.p) * t, turn: a.y < b.y ? 1 : -1 });
    }
  }
  return rows.flatMap((crossings, row) => {
    const y = top + (row + 0.5) * gap;
    const lines: number[][][] = [];
    let winding = 0;
    let start: Crossing | undefined;
    for (const c of crossings.sort((a, b) => a.x - b.x)) {
      if (winding === 0) start = c;
      winding += c.turn;
      if (winding !== 0 || c.x <= start!.x) continue;
      const from = start!;
      const n = Math.max(1, Math.round((c.x - from.x) / step));
      lines.push(Array.from({ length: n + 1 }, (_, k) => {
        const x = from.x + ((c.x - from.x) * k) / n;
        return [x * cos - y * sin, x * sin + y * cos, from.p + ((c.p - from.p) * k) / n];
      }));
    }
    return lines;
  });
}

/** 土台の筆で塗られる割合（0〜1）と、行ごとの範囲 */
const COVER = new Float32Array(MAX_PIXELS);
const FROM = new Int32Array(CANVAS_SIDE[1]);
const TO = new Int32Array(CANVAS_SIDE[1]);

/** 無地の線。太さは width×筆圧で、1画素未満の線は薄くする */
function coverLine({ points, width, curve }: MediaStroke): [number, number] {
  const samples = flatten(points, width, curve);
  let [top, bottom] = [H, -1];
  const segments: [Sample, Sample, number, number, number, number][] = [];
  for (let i = 0; i < Math.max(1, samples.length - 1); i++) {
    const a = samples[i]!;
    const b = samples[i + 1] ?? a;
    const most = Math.max(a.p, b.p);
    if (most <= 0) continue;
    const r = (width / 2) * most + 0.5;
    const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - r));
    const x1 = Math.min(W - 1, Math.floor(Math.max(a.x, b.x) + r));
    const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - r));
    const y1 = Math.min(H - 1, Math.floor(Math.max(a.y, b.y) + r));
    if (x0 > x1 || y0 > y1) continue;
    for (; top > y0; ) [FROM[--top], TO[top]] = [W, -1];
    if (bottom < top) bottom = top - 1;
    for (; bottom < y1; ) [FROM[++bottom], TO[bottom]] = [W, -1];
    for (let y = y0; y <= y1; y++) {
      if (x0 < FROM[y]!) FROM[y] = x0;
      if (x1 > TO[y]!) TO[y] = x1;
    }
    segments.push([a, b, x0, x1, y0, y1]);
  }
  for (let y = top; y <= bottom; y++) if (FROM[y]! <= TO[y]!) COVER.fill(0, y * W + FROM[y]!, y * W + TO[y]! + 1);
  for (const [a, b, x0, x1, y0, y1] of segments) {
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const square = dx * dx + dy * dy;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, o = y * W + x0; x <= x1; x++, o++) {
        const px = x + 0.5 - a.x;
        const py = y + 0.5 - a.y;
        const t = square ? clamp((px * dx + py * dy) / square) : 0;
        const r = (width / 2) * (a.p + (b.p - a.p) * t);
        const depth = r - Math.sqrt((px - dx * t) ** 2 + (py - dy * t) ** 2);
        const cover = clamp(depth + 0.5) * Math.min(1, r * 2);
        if (cover > COVER[o]!) COVER[o] = cover;
      }
    }
  }
  return [top, bottom];
}

/** 無地の面。1画素を縦に4つに分けて、塗られる割合を求める。筆圧は濃さになる */
function coverArea({ points, curve }: MediaStroke): [number, number] {
  const first = points[0]!;
  const last = points[points.length - 1]!;
  const samples = flatten(first[0] === last[0] && first[1] === last[1] ? points : [...points, first], 40, curve);
  const xs = samples.map(s => s.x);
  const ys = samples.map(s => s.y);
  const least = (v: number[]) => v.reduce((a, b) => Math.min(a, b));
  const most = (v: number[]) => v.reduce((a, b) => Math.max(a, b));
  const [x0, x1] = [Math.max(0, Math.floor(least(xs))), Math.min(W - 1, Math.floor(most(xs)))];
  const [y0, y1] = [Math.max(0, Math.floor(least(ys))), Math.min(H - 1, Math.floor(most(ys)))];
  if (x0 > x1 || y0 > y1) return [H, -1];
  const PARTS = 4;
  const rows: { x: number; turn: number }[][] = Array.from({ length: (y1 - y0 + 1) * PARTS }, () => []);
  for (let i = 1; i < samples.length; i++) {
    const [a, b] = [samples[i - 1]!, samples[i]!];
    if (a.y === b.y) continue;
    const [up, down] = a.y < b.y ? [a, b] : [b, a];
    const from = Math.max(0, Math.ceil((up.y - y0) * PARTS - 0.5));
    const to = Math.min(rows.length - 1, Math.ceil((down.y - y0) * PARTS - 0.5) - 1);
    for (let row = from; row <= to; row++) {
      const t = (y0 + (row + 0.5) / PARTS - up.y) / (down.y - up.y);
      rows[row]!.push({ x: up.x + (down.x - up.x) * t, turn: a.y < b.y ? 1 : -1 });
    }
  }
  const pressure = pressureField(samples, x0, y0, x1, y1);
  for (let y = y0; y <= y1; y++) {
    const line = y * W;
    FROM[y] = x0;
    TO[y] = x1;
    COVER.fill(0, line + x0, line + x1 + 1);
    for (let part = 0; part < PARTS; part++) {
      const crossings = rows[(y - y0) * PARTS + part]!.sort((a, b) => a.x - b.x);
      let winding = 0;
      crossings.forEach(({ x, turn }, i) => {
        winding += turn;
        if (winding === 0 || i + 1 === crossings.length) return;
        const left = clamp(x, x0, x1 + 1);
        const right = clamp(crossings[i + 1]!.x, x0, x1 + 1);
        if (left >= right) return;
        const [l, r] = [Math.floor(left), Math.min(x1, Math.floor(right))];
        if (l === r) COVER[line + l]! += (right - left) / PARTS;
        else {
          COVER[line + l]! += (l + 1 - left) / PARTS;
          for (let c = l + 1; c < r; c++) COVER[line + c]! += 1 / PARTS;
          COVER[line + r]! += Math.min(1, right - r) / PARTS;
        }
      });
    }
    for (let x = x0; x <= x1; x++) if (COVER[line + x]! > 0) COVER[line + x] = Math.min(1, COVER[line + x]!) * pressure(x, y);
  }
  return [y0, y1];
}

/** 土台の筆。規則は「後から塗った色が上に乗り、重ねるほどその色に近づく」だけ */
function drawPlain(rgb: Float32Array, stroke: MediaStroke) {
  const [top, bottom] = stroke.fill === undefined ? coverLine(stroke) : coverArea(stroke);
  const color = rgbOf(stroke.color);
  const opacity = stroke.opacity ?? 1;
  for (let y = top; y <= bottom; y++) {
    for (let x = FROM[y]!, o = y * W + x; x <= TO[y]!; x++, o++) {
      const alpha = COVER[o]! * opacity;
      if (alpha > 0) for (let c = 0; c < 3; c++) rgb[o * 3 + c]! += (color[c]! - rgb[o * 3 + c]!) * alpha;
    }
  }
}

function drawStroke(rgb: Float32Array, stroke: MediaStroke, index: number) {
  const { tool } = stroke;
  if (tool === 'plain') return drawPlain(rgb, stroke);
  const { fine, coarse } = paper();
  const box = stroke.fill === undefined ? traceLine(stroke) : traceArea(stroke);
  if (!box) return;
  const { x0, y0, x1, y1 } = box;
  const color = rgbOf(stroke.color);
  const seed = stroke.seed ?? 101 + index * 7;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0, o = y * W + x0; x <= x1; x++, o++) {
      const depth = DEPTH[o]!;
      if (depth < -PAD) continue;
      const p = PRESSURE[o]!;
      const r = RADII[o]!;
      if (p <= 0) continue;
      const thin = Math.min(1, r * 2);
      let alpha = 0;
      let shade = 0;

      if (tool === 'pencil') {
        const edge = clamp(depth + 0.5) * thin;
        if (edge === 0) continue;
        const body = 0.7 + 0.3 * clamp(depth / r);
        const load = (0.2 + 0.8 * p) * body;
        alpha = edge * clamp((load - fine[o]!) * 1.3 + 0.5) * (0.4 + 0.5 * p);
      } else if (tool === 'crayon') {
        const rough = Math.min(r * 0.35, 3.5) * (coarse[o]! - 0.5);
        const edge = clamp((depth + rough) * 0.8 + 0.5) * thin;
        if (edge === 0) continue;
        const load = 0.38 + 0.6 * p - 0.1 * (1 - clamp(depth / (r * 0.4)));
        alpha = edge * clamp((load - coarse[o]!) * 3.2 + 0.5) * 0.93;
        shade = (fine[o]! - 0.5) * 0.1;
      } else if (tool === 'paint') {
        // 毛の跡は線の向きに長く伸びる
        const across = ACROSS[o]!;
        const along = ALONG[o]!;
        const hair = 0.6 * noise(across / 2.2, along / 70, seed) + 0.4 * noise(across / 5.5, along / 160, seed + 1);
        const edge = clamp(depth - Math.min(r * 0.3, 7) * (hair - 0.25) + 0.5) * thin;
        if (edge === 0) continue;
        const load = 0.3 + 1.1 * p;
        alpha = edge * clamp((load - hair - 0.15 * fine[o]!) * 5 + 0.5) * 0.95;
        shade = (hair - 0.5) * 0.3;
      } else {
        const wobble = (noise(x / 22, y / 22, seed) - 0.5) * 1.4 + (noise(x / 6, y / 6, seed + 1) - 0.5) * 0.5;
        const d = depth + wobble * Math.min(r * 0.4, 8);
        const edge = clamp(d + 0.5) * thin;
        if (edge === 0) continue;
        const pool = 0.65 + 0.7 * noise(x / 55, y / 55, seed + 2);
        const rim = Math.exp(-(((d - 1.5) / 2.2) ** 2)) * Math.min(1, r / 8);
        const amount = edge * (0.25 + 0.4 * p) * (pool + 0.55 * rim) * (0.86 + 0.28 * (1 - coarse[o]!));
        // 光が絵の具を通り抜けるように、下の色に掛け合わせる
        for (let c = 0; c < 3; c++) rgb[o * 3 + c]! *= Math.max(color[c]!, 0.03) ** amount;
        continue;
      }
      for (let c = 0; c < 3; c++) {
        const target = clamp(color[c]! + shade * (0.25 + 0.75 * color[c]!));
        rgb[o * 3 + c]! += (target - rgb[o * 3 + c]!) * alpha;
      }
    }
  }
}

/** 前の版の画像と、そこまでに引いた線の数 */
export type MediaBase = { rgb: Uint8Array; count: number };

/** 白い紙か前の版の上に、線を順に描く。返す値は RGB（1画素3バイト） */
export function paintMedia(strokes: MediaStroke[], base?: MediaBase, [width, height]: Size = DEFAULT_SIZE): Uint8Array {
  if (width > CANVAS_SIDE[1] || height > CANVAS_SIDE[1] || width * height > MAX_PIXELS) throw new Error(`canvas too large: ${width}x${height}`);
  [W, H] = [width, height];
  const rgb = new Float32Array(W * H * 3).fill(1);
  if (base && base.rgb.length !== rgb.length) throw new Error('the base image has another size');
  if (base) for (let i = 0; i < rgb.length; i++) rgb[i] = base.rgb[i]! / 255;
  strokes.forEach((stroke, i) => drawStroke(rgb, stroke, (base?.count ?? 0) + i));
  const out = new Uint8Array(rgb.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.round(rgb[i]! * 255);
  return out;
}
