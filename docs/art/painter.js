// FudeScript 0.1.0, (c) 2026 Ko Fujimura, MIT (see LICENSE).
// Plain strokes and fills. Extracted from npm/fude.js with dirty rectangle tracking.
function makePainter() {
  const W=1000,H=1000,MAX_PIXELS=W*H,CANVAS_SIDE=[100,1000];
  const rgb=new Float32Array(W*H*3);
  let left=W,topY=H,right=0,lower=0;
  var clamp = (v, min = 0, max = 1) => v < min ? min : v > max ? max : v;
  
  function flatten(points, width, curve = true) {
    const pts = points.map(([x, y, p]) => ({ x, y, p }));
    const first = pts[0];
    const last = pts[pts.length - 1];
    const closed = pts.length > 3 && first.x === last.x && first.y === last.y;
    const at2 = (i2) => closed ? pts[(i2 + pts.length - 1) % (pts.length - 1)] : pts[clamp(i2, 0, pts.length - 1)];
    const gap = (a, b) => Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y));
    const step = clamp(width * 0.1, 2, 10);
    const out = [{ ...first, s: 0 }];
    for (let i2 = 0; i2 < pts.length - 1; i2++) {
      const [p0, p1, p2, p3] = [at2(i2 - 1), pts[i2], pts[i2 + 1], at2(i2 + 2)];
      const [d1, d2, d3] = [gap(p0, p1), gap(p1, p2), gap(p2, p3)];
      if (d2 === 0) continue;
      const handle = (near, far, outer, d, axis) => d === 0 ? near[axis] : (d * d * far[axis] - d2 * d2 * outer[axis] + (2 * d * d + 3 * d * d2 + d2 * d2) * near[axis]) / (3 * d * (d + d2));
      const [ax, ay] = [handle(p1, p2, p0, d1, "x"), handle(p1, p2, p0, d1, "y")];
      const [bx, by] = [handle(p2, p1, p3, d3, "x"), handle(p2, p1, p3, d3, "y")];
      const straight = (a, b, t) => a + (b - a) * t;
      const count = Math.max(1, Math.ceil(d2 * d2 / step));
      for (let k = 1; k <= count; k++) {
        const t = k / count;
        const q = 1 - t;
        const [w0, w1, w2, w3] = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
        const x = curve ? w0 * p1.x + w1 * ax + w2 * bx + w3 * p2.x : straight(p1.x, p2.x, t);
        const y = curve ? w0 * p1.y + w1 * ay + w2 * by + w3 * p2.y : straight(p1.y, p2.y, t);
        const prev = out[out.length - 1];
        out.push({ x, y, p: p1.p + (p2.p - p1.p) * t, s: prev.s + Math.hypot(x - prev.x, y - prev.y) });
      }
    }
    return out;
  }
  
  var rgbOf = (color) => [1, 3, 5].map((i2) => parseInt(color.slice(i2, i2 + 2), 16) / 255);
  
  function pressureField(samples, x0, y0, x1, y1) {
    const flat = samples[0].p;
    if (samples.every((s) => s.p === flat)) return () => flat;
    const cell = 20;
    const columns = Math.ceil((x1 - x0) / cell) + 2;
    const rows = Math.ceil((y1 - y0) / cell) + 2;
    const total = samples[samples.length - 1].s;
    const picked = samples.filter((s, i2) => i2 === 0 || Math.floor(s.s / total * 200) !== Math.floor(samples[i2 - 1].s / total * 200));
    const grid = new Float32Array(columns * rows);
    for (let j = 0; j < rows; j++) {
      for (let i2 = 0; i2 < columns; i2++) {
        let sum = 0;
        let weight = 0;
        for (const s of picked) {
          const w = 1 / ((s.x - x0 - i2 * cell) ** 2 + (s.y - y0 - j * cell) ** 2 + 25);
          sum += w * s.p;
          weight += w;
        }
        grid[j * columns + i2] = sum / weight;
      }
    }
    return (x, y) => {
      const gx = (x - x0) / cell;
      const gy = (y - y0) / cell;
      const i2 = Math.floor(gx);
      const j = Math.floor(gy);
      const o = j * columns + i2;
      const top = grid[o] + (grid[o + 1] - grid[o]) * (gx - i2);
      const bottom = grid[o + columns] + (grid[o + columns + 1] - grid[o + columns]) * (gx - i2);
      return top + (bottom - top) * (gy - j);
    };
  }
  
  var COVER = new Float32Array(MAX_PIXELS);
  var FROM = new Int32Array(CANVAS_SIDE[1]);
  var TO = new Int32Array(CANVAS_SIDE[1]);
  function coverLine({ points, width, curve }) {
    const samples = flatten(points, width, curve);
    let [top, bottom] = [H, -1];
    const segments = [];
    for (let i2 = 0; i2 < Math.max(1, samples.length - 1); i2++) {
      const a = samples[i2];
      const b = samples[i2 + 1] ?? a;
      const most = Math.max(a.p, b.p);
      if (most <= 0) continue;
      const r = width / 2 * most + 0.5;
      const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - r));
      const x1 = Math.min(W - 1, Math.floor(Math.max(a.x, b.x) + r));
      const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - r));
      const y1 = Math.min(H - 1, Math.floor(Math.max(a.y, b.y) + r));
      if (x0 > x1 || y0 > y1) continue;
      for (; top > y0; ) [FROM[--top], TO[top]] = [W, -1];
      if (bottom < top) bottom = top - 1;
      for (; bottom < y1; ) [FROM[++bottom], TO[bottom]] = [W, -1];
      for (let y = y0; y <= y1; y++) {
        if (x0 < FROM[y]) FROM[y] = x0;
        if (x1 > TO[y]) TO[y] = x1;
      }
      segments.push([a, b, x0, x1, y0, y1]);
    }
    for (let y = top; y <= bottom; y++) if (FROM[y] <= TO[y]) COVER.fill(0, y * W + FROM[y], y * W + TO[y] + 1);
    for (const [a, b, x0, x1, y0, y1] of segments) {
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const square = dx * dx + dy * dy;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0, o = y * W + x0; x <= x1; x++, o++) {
          const px = x + 0.5 - a.x;
          const py = y + 0.5 - a.y;
          const t = square ? clamp((px * dx + py * dy) / square) : 0;
          const r = width / 2 * (a.p + (b.p - a.p) * t);
          const depth = r - Math.sqrt((px - dx * t) ** 2 + (py - dy * t) ** 2);
          const cover = clamp(depth + 0.5) * Math.min(1, r * 2);
          if (cover > COVER[o]) COVER[o] = cover;
        }
      }
    }
    return [top, bottom];
  }
  function coverArea({ points, curve }) {
    const first = points[0];
    const last = points[points.length - 1];
    const samples = flatten(first[0] === last[0] && first[1] === last[1] ? points : [...points, first], 40, curve);
    const xs = samples.map((s) => s.x);
    const ys = samples.map((s) => s.y);
    const least = (v) => v.reduce((a, b) => Math.min(a, b));
    const most = (v) => v.reduce((a, b) => Math.max(a, b));
    const [x0, x1] = [Math.max(0, Math.floor(least(xs))), Math.min(W - 1, Math.floor(most(xs)))];
    const [y0, y1] = [Math.max(0, Math.floor(least(ys))), Math.min(H - 1, Math.floor(most(ys)))];
    if (x0 > x1 || y0 > y1) return [H, -1];
    const PARTS = 4;
    const rows = Array.from({ length: (y1 - y0 + 1) * PARTS }, () => []);
    for (let i2 = 1; i2 < samples.length; i2++) {
      const [a, b] = [samples[i2 - 1], samples[i2]];
      if (a.y === b.y) continue;
      const [up, down] = a.y < b.y ? [a, b] : [b, a];
      const from = Math.max(0, Math.ceil((up.y - y0) * PARTS - 0.5));
      const to = Math.min(rows.length - 1, Math.ceil((down.y - y0) * PARTS - 0.5) - 1);
      for (let row = from; row <= to; row++) {
        const t = (y0 + (row + 0.5) / PARTS - up.y) / (down.y - up.y);
        rows[row].push({ x: up.x + (down.x - up.x) * t, turn: a.y < b.y ? 1 : -1 });
      }
    }
    const pressure = pressureField(samples, x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) {
      const line = y * W;
      FROM[y] = x0;
      TO[y] = x1;
      COVER.fill(0, line + x0, line + x1 + 1);
      for (let part = 0; part < PARTS; part++) {
        const crossings = rows[(y - y0) * PARTS + part].sort((a, b) => a.x - b.x);
        let winding = 0;
        crossings.forEach(({ x, turn }, i2) => {
          winding += turn;
          if (winding === 0 || i2 + 1 === crossings.length) return;
          const left = clamp(x, x0, x1 + 1);
          const right = clamp(crossings[i2 + 1].x, x0, x1 + 1);
          if (left >= right) return;
          const [l, r] = [Math.floor(left), Math.min(x1, Math.floor(right))];
          if (l === r) COVER[line + l] += (right - left) / PARTS;
          else {
            COVER[line + l] += (l + 1 - left) / PARTS;
            for (let c = l + 1; c < r; c++) COVER[line + c] += 1 / PARTS;
            COVER[line + r] += Math.min(1, right - r) / PARTS;
          }
        });
      }
      for (let x = x0; x <= x1; x++) if (COVER[line + x] > 0) COVER[line + x] = Math.min(1, COVER[line + x]) * pressure(x, y);
    }
    return [y0, y1];
  }
  
  function drawPlain(rgb, stroke) {
    const [top, bottom] = stroke.fill === void 0 ? coverLine(stroke) : coverArea(stroke);
    const color = rgbOf(stroke.color); topY=Math.min(topY,top); lower=Math.max(lower,bottom);
    const opacity = stroke.opacity ?? 1;
    for (let y = top; y <= bottom; y++) {
      left=Math.min(left,FROM[y]); right=Math.max(right,TO[y]); for (let x = FROM[y], o = y * W + x; x <= TO[y]; x++, o++) {
        const alpha = COVER[o] * opacity;
        if (alpha > 0) for (let c = 0; c < 3; c++) rgb[o * 3 + c] += (color[c] - rgb[o * 3 + c]) * alpha;
      }
    }
  }
  
  return {
   snapshot(){return rgb.slice();},
   restore(saved){rgb.set(saved);left=topY=0;right=lower=W-1;},
   reset(){rgb.fill(1);left=topY=0;right=lower=W-1;},
   paint(stroke){drawPlain(rgb,stroke);},
   flush(ctx,frame){
    if(left>right||topY>lower)return;
    const out=frame.data;
    for(let y=topY;y<=lower;y++)for(let i=y*W+left;i<=y*W+right;i++){
      const p=4*i,k=3*i;
      out[p]=Math.round(rgb[k]*255);out[p+1]=Math.round(rgb[k+1]*255);out[p+2]=Math.round(rgb[k+2]*255);out[p+3]=255;
    }
    ctx.putImageData(frame,0,0,left,topY,right-left+1,lower-topY+1);
    left=W;topY=H;right=0;lower=0;
   }
  };
}