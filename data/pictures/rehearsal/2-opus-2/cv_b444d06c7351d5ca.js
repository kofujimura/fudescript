const plume = ({ points, color = '#7b808a', width = 60, opacity = 1, curve = true, inside = false, size = 30, from = null, flow = 90 }) => {
  const H = '0123456789abcdef';
  const c = color.toLowerCase();
  const rgb = [1, 3, 5].map(i => H.indexOf(c[i]) * 16 + H.indexOf(c[i + 1]));
  const tone = t => '#' + rgb.map(v => { const n = Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t))); return H[Math.floor(n / 16)] + H[n % 16]; }).join('');
  const rnd = (a, b) => a + (b - a) * Math.random();
  const rad = Math.PI / 180;
  if (inside) {
    const spots = [];
    hatch({ points, gap: size * 0.5, step: size * 0.55, rotate: 0, curve }).forEach(l => l.forEach(q => {
      const x = q[0] + rnd(-0.18, 0.18) * size, y = q[1] + rnd(-0.18, 0.18) * size;
      const a = from ? Math.atan2(y - from[1], x - from[0]) : flow * rad;
      const d = from ? Math.hypot(x - from[0], y - from[1]) : x * Math.cos(a) + y * Math.sin(a);
      spots.push([x, y, a + rnd(-0.16, 0.16), d]);
    }));
    spots.sort((p, q) => q[3] - p[3]);
    return spots.map(([x, y, a, d]) => {
      const s = size * rnd(0.85, 1.15), ca = Math.cos(a), sa = Math.sin(a);
      const P = (u, v, p) => [x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s, p];
      const t = rnd(-0.1, 0.1);
      const out = [fill({ brush: 'plain', points: [P(-0.6, 0, 1), P(-0.2, 0.34, 1), P(0.3, 0.36, 1), P(0.62, 0, 1), P(0.3, -0.36, 1), P(-0.2, -0.34, 1)], color: tone(t), opacity, curve: true })];
      [-0.24, -0.08, 0.08, 0.24].forEach(v => out.push(stroke({ brush: 'plain', points: [P(-0.2, v * 0.4, 0.4), P(0.3, v * 0.9, 1), P(0.66 - Math.abs(v) * 0.6 + rnd(-0.05, 0.08), v * 1.15, 0.2)], color: tone(t + (Math.random() < 0.5 ? 0.22 : -0.13)), width: Math.max(0.8, s * 0.06), opacity: opacity * 0.7, curve: true })));
      return out;
    });
  }
  const gap = Math.max(1.2, width / 34);
  const line = along({ points, step: gap, curve });
  const n = line.length;
  if (n < 4) return stroke({ brush: 'plain', points, color, width: width * 0.3, opacity, curve });
  const out = [];
  [-1, 1].forEach(side => {
    let split = 0, bend = 0;
    line.forEach((q, i) => {
      const t = i / (n - 1);
      if (t < 0.12) return;
      const u = (t - 0.12) / 0.88;
      if (split > 0) split--; else { bend = 0; if (Math.random() < 0.035) { split = Math.round(rnd(2, 5)); bend = rnd(0.12, 0.3); } }
      const len = width * 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.8)), 0.6) * (side < 0 ? 0.8 : 1) * (0.35 + 0.65 * q[2]) * rnd(0.94, 1.04);
      const downy = u < 0.14;
      const a = q[3] * rad + side * ((downy ? 1.15 : 0.85 - 0.45 * u) + bend + (downy ? rnd(-0.35, 0.35) : 0));
      const b = a - side * 0.35;
      const mx = q[0] + Math.cos(a) * len * 0.55, my = q[1] + Math.sin(a) * len * 0.55;
      out.push(stroke({ brush: 'plain', points: [[q[0], q[1], 1], [mx, my, 0.9], [mx + Math.cos(b) * len * 0.5, my + Math.sin(b) * len * 0.5, 0.35]], color: tone((downy ? 0.35 : 0) + (side < 0 ? 0.06 : -0.08) + rnd(-0.1, 0.1)), width: gap * (downy ? 0.8 : 1.7), opacity: opacity * (downy ? 0.6 : 0.95), curve: true }));
    });
  });
  out.push(stroke({ brush: 'plain', points: line.map((q, i) => [q[0], q[1], 1 - 0.8 * i / (n - 1)]), color: tone(0.55), width: Math.max(1.2, width * 0.06), opacity, curve: false }));
  return out;
};

const R = (a, b) => a + (b - a) * Math.random();
const mix = (a, b, t) => '#' + [0, 1, 2].map(i => { const v = Math.round(a[i] + (b[i] - a[i]) * t); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
const S = (brush, points, color, width, opacity) => stroke({ brush, points, color, width, opacity, curve: true });
const F = (brush, points, color, opacity) => fill({ brush, points, color, opacity, curve: true });
const oval = (x, y, rx, ry) => range(18).map(i => { const t = i / 18 * Math.PI * 2; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry, 1]; });

// morning
draw(fill({ brush: 'plain', points: [[0, 0, 1], [1000, 0, 1], [1000, 1000, 1], [0, 1000, 1]], color: '#dfe3e4', opacity: 1, curve: false }));
for (let i = 0; i < 27; i++) { const y = i * 39; draw(S('paint', [[-60, y + R(-8, 8), 0.9], [350, y + R(-14, 14), 0.8], [700, y + R(-14, 14), 0.9], [1060, y + R(-8, 8), 0.8]], mix([246, 226, 200], [158, 180, 196], i / 26), 78, 0.6)); }
draw(F('plain', oval(790, 175, 62, 62), '#fff6e2', 0.85));

// a sparrow, puffed up; look shifts the face, asleep closes the eyes
const tail = () => [-16, 16, 0].map(d => plume({ points: [[d * 0.5, 60, 1], [d * 0.8, 150, 1], [d * 1.3, 215, 1]], color: '#6b4d38', width: 38, opacity: 1, curve: true }));
const bird = (look, asleep) => {
  const o = [];
  o.push(plume({ points: oval(0, 18, 122, 108), color: '#d3c6b2', opacity: 1, curve: true, inside: true, size: 34, from: [0, -120] }));
  o.push(plume({ points: oval(0, 34, 70, 78), color: '#ebe3d5', opacity: 1, curve: true, inside: true, size: 30, from: [0, -120] }));
  [-1, 1].forEach(s => {
    [0, 1, 2, 3].forEach(k => o.push(plume({ points: [[s * (112 - k * 3), -10 + k * 6, 1], [s * (124 - k * 8), 50 + k * 4, 1], [s * (98 - k * 11), 118 - k * 3, 1]], color: k % 2 ? '#8a5f41' : '#5a4030', width: 30, opacity: 1, curve: true })));
    o.push(plume({ points: oval(s * 108, -8, 20, 36), color: '#94623f', opacity: 1, curve: true, inside: true, size: 24, flow: 90 }));
  });
  const x = look * 20;
  o.push(plume({ points: oval(0, -78, 80, 62), color: '#f0ebe1', opacity: 1, curve: true, inside: true, size: 22, from: [x, -76] }));
  o.push(plume({ points: [[-80, -92, 1], [-66, -132, 1], [-30, -152, 1], [0, -156, 1], [30, -152, 1], [66, -132, 1], [80, -92, 1], [44 + x, -104, 1], [x, -98, 1], [-44 + x, -104, 1]], color: '#8d4f33', opacity: 1, curve: true, inside: true, size: 20, from: [x, -76] }));
  o.push(plume({ points: oval(x, -42, 15, 15), color: '#2b2523', opacity: 1, curve: true, inside: true, size: 15, flow: 90 }));
  [-1, 1].forEach(s => {
    const sq = 1 - 0.25 * s * look;
    o.push(plume({ points: oval(s * 55 * sq + x * 0.9, -62, 9, 9), color: '#2f2826', opacity: 1, curve: true, inside: true, size: 14, from: [x, -76] }));
    const ex = x + s * 32 * sq, ey = -88;
    if (asleep) o.push(S('plain', [[ex - 9, ey - 1, 0.6], [ex, ey + 5, 1], [ex + 9, ey - 1, 0.6]], '#1d1817', 4.5, 1));
    else { o.push(F('plain', oval(ex, ey, 8.5, 9), '#1a1615', 1)); o.push(F('plain', oval(ex - 2.5, ey - 3, 2.6, 2.6), '#ffffff', 1)); }
  });
  o.push(F('plain', [[x - 12, -76, 1], [x, -84, 1], [x + 12, -76, 1], [x + look * 7, -56, 1]], '#3b3431', 1));
  o.push(S('plain', [[x - 8, -74, 0.5], [x + look * 3, -71, 1], [x + 8, -74, 0.5]], '#7d726b', 2, 1));
  return o;
};
const seats = [[232, 548, 0.93, 0.9, false], [738, 556, 0.88, -1, false], [484, 534, 1.04, 0, true]];
seats.forEach(([x, y, s]) => draw(at({ x, y, rotate: 0, scale: s }, tail())));

// branch
const br = [[-40, 700, 1], [200, 672, 0.95], [480, 664, 0.85], [740, 668, 0.7], [1040, 640, 0.5]];
draw(S('paint', br, '#43362f', 56, 1));
draw(S('crayon', br.map(p => [p[0], p[1] + 9, p[2]]), '#2c2421', 20, 0.6));
draw(S('paint', [[800, 664, 0.9], [858, 700, 0.7], [886, 748, 0.5]], '#43362f', 20, 1));
// snow along it
const top = along({ points: br, step: 26, curve: true });
draw(F('plain', top.map((q, i) => [q[0], q[1] - 24 * q[2] - 13 - 6 * Math.sin(i * 0.9), 1]).concat(top.slice().reverse().map((q, i) => [q[0], q[1] - 9 * q[2] + 5 * Math.sin(i * 1.3), 1])), '#f5f5f2', 1));
// birds
seats.forEach(([x, y, s, l, z]) => {
  draw(at({ x, y, rotate: 0, scale: s }, bird(l, z)));
  [-1, 1].forEach(k => [-9, 0, 9].forEach(d => draw(S('plain', [[x + k * 32 * s + d * 0.6, y + 120 * s, 1], [x + k * 32 * s + d, y + 131 * s, 1], [x + k * 32 * s + d * 1.1, y + 143 * s, 0.6]], '#a9745a', 7, 1))));
});
// persimmon, already started on
const px = 888, py = 800;
draw(F('plain', oval(px, py, 50, 43), '#d9601f', 1));
draw(S('crayon', [[px - 30, py + 4, 0.8], [px - 16, py - 18, 1], [px + 14, py - 20, 0.6]], '#f39a48', 24, 0.7));
draw(F('watercolor', [[px - 4, py + 2, 1], [px + 20, py - 8, 1], [px + 38, py + 8, 1], [px + 24, py + 26, 1], [px + 4, py + 22, 1]], '#8f2f12', 0.9));
draw(F('plain', [[px - 34, py - 34, 1], [px - 8, py - 46, 1], [px + 8, py - 46, 1], [px + 34, py - 34, 1], [px + 10, py - 30, 1], [px, py - 22, 1], [px - 10, py - 30, 1]], '#5a5238', 1));
// a feather on its way down
draw(plume({ points: [[150, 900, 0.8], [230, 884, 1], [310, 846, 1], [366, 790, 0.7]], color: '#94714f', width: 56, opacity: 1, curve: true }));
// snowfall
for (let i = 0; i < 110; i++) draw(stroke({ brush: 'plain', points: [[R(0, 1000), R(0, 1000), R(0.4, 1)]], color: '#ffffff', width: R(3, 10), opacity: R(0.5, 0.95), curve: false }));