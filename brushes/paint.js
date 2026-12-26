// 絵の具：明るさの違う毛を平行に並べる。筆圧が低いと、乾いた毛からかすれる
// inside を true にすると、囲んだ内側を塗る
const POINTS = [[0, 0, 0.3], [120, -50, 1], [240, 30, 0.6], [360, -20, 0.1]];
const clamp = v => Math.max(0, Math.min(1, v));

// 色を明るく（k が正）、暗く（負）する
const shade = (color, k) => '#' + [1, 3, 5].map(i =>
  Math.round(Math.max(0, Math.min(255, parseInt(color.slice(i, i + 2), 16) + k))).toString(16).padStart(2, '0')).join('');

// 毛1本。含む絵の具の量は毛ごとに違い、線に沿ってゆっくり変わる
const hair = (line, size, color, opacity) => {
  const load = (Math.random() - 0.5) * 0.9;
  let wet = load;
  return stroke({
    brush: 'plain', points: line.map(([x, y, p]) => {
      wet += (load - wet) * 0.1 + (Math.random() - 0.5) * 0.25;
      return [x, y, clamp((p ** 1.5 * 1.6 + wet - 0.35) * 3)];
    }),
    color, width: size, opacity, curve: false,
  });
};

const paint = ({ points = POINTS, color = '#333333', width = 40, opacity = 0.95, curve = true, inside = false } = {}) => {
  const tone = n => shade(color, (Math.random() - 0.5) * n);
  // 筆圧が低くても、あまり細くしない
  const firm = points.map(([x, y, p]) => [x, y, p ** 0.6]);
  if (!inside) return hatch({ points: firm, gap: 2.4, step: 8, width, curve }).map(line => hair(line, Math.min(4, width), tone(34), opacity));
  // 下塗りの上に、毛の跡を薄く重ねる
  return [
    fill({ brush: 'plain', points: points.map(([x, y, p]) => [x, y, clamp((p - 0.35) * 2.5)]), color, opacity, curve }),
    hatch({ points: firm, gap: 2.6, step: 14, curve }).map(line => hair(line, 4, tone(70), opacity * 0.4)),
  ];
};
