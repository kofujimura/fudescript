const plume = ({ points, color = '#7b808a', width = 60, opacity = 1, curve = true, inside = false, size = 30, from = null, flow = 90 }) => {
  const H = '0123456789abcdef';
  const c = color.toLowerCase();
  const rgb = [1, 3, 5].map(i => H.indexOf(c[i]) * 16 + H.indexOf(c[i + 1]));
  // t < 0 darkens, t > 0 lightens
  const tone = t => '#' + rgb.map(v => { const n = Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t))); return H[Math.floor(n / 16)] + H[n % 16]; }).join('');
  const rnd = (a, b) => a + (b - a) * Math.random();
  const rad = Math.PI / 180;
  if (inside) {
    // plumage: feathers furthest along the flow are drawn first, so nearer ones overlap them.
    // Large areas with a small size use many lines.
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
      [-0.24, -0.08, 0.08, 0.24].forEach(v => out.push(stroke({ brush: 'plain', points: [P(-0.2, v * 0.4, 0.4), P(0.3, v * 0.9, 1), P(0.66 - Math.abs(v) * 0.6 + rnd(-0.05, 0.08), v * 1.15, 0.2)], color: tone(t + (Math.random() < 0.5 ? 0.22 : -0.13)), width: Math.max(1, s * 0.06), opacity: opacity * 0.7, curve: true })));
      return out;
    });
  }
  // one feather, quill to tip; 30-60 wide works well
  const gap = Math.max(1.2, width / 34);
  const line = along({ points, step: gap, curve });
  const n = line.length;
  if (n < 4) return stroke({ brush: 'plain', points, color, width: Math.max(1, width * 0.3), opacity, curve });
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
      out.push(stroke({ brush: 'plain', points: [[q[0], q[1], 1], [mx, my, 0.9], [mx + Math.cos(b) * len * 0.5, my + Math.sin(b) * len * 0.5, 0.35]], color: tone((downy ? 0.35 : 0) + (side < 0 ? 0.06 : -0.08) + rnd(-0.1, 0.1)), width: Math.max(1, gap * (downy ? 0.8 : 1.7)), opacity: opacity * (downy ? 0.6 : 0.95), curve: true }));
    });
  });
  out.push(stroke({ brush: 'plain', points: line.map((q, i) => [q[0], q[1], 1 - 0.8 * i / (n - 1)]), color: tone(0.55), width: Math.max(1.2, width * 0.06), opacity, curve: false }));
  return out;
};
