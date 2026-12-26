// 鉛筆：細い線を平行に重ね、濃さを揺らす
// inside を true にすると、囲んだ内側を斜めの線で塗る
const POINTS = [[0, 0, 0.3], [120, -50, 1], [240, 30, 0.6], [360, -20, 0.1]];
const shake = n => (Math.random() - 0.5) * n;

const pencil = ({ points = POINTS, color = '#333333', width = 5, opacity = 0.85, curve = true, inside = false } = {}) => {
  const lines = inside
    ? hatch({ points, gap: 2.4, step: 7, rotate: -35, curve })
    : hatch({ points, gap: 1.4, step: 4, width, curve });
  return lines.map(line => stroke({
    brush: 'plain', points: line.map(([x, y, p]) => [x + shake(0.6), y + shake(0.6), (0.3 + 0.7 * p) * (0.35 + Math.random() * 0.65)]),
    color, width: Math.min(2.2, width * 1.2), opacity, curve: false,
  }));
};
