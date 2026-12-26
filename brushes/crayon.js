// クレヨン：紙のでこぼこの高いところだけに色がのる
// inside を true にすると、囲んだ内側を塗る
const POINTS = [[0, 0, 0.3], [120, -50, 1], [240, 30, 0.6], [360, -20, 0.1]];

// 紙のでこぼこ。場所だけで決まる 0〜1 の値
const spot = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
const paper = (x, y) => 0.55 * spot(Math.round(x / 6), Math.round(y / 6)) + 0.45 * spot(Math.round(x / 3), Math.round(y / 3));

const crayon = ({ points = POINTS, color = '#333333', width = 24, opacity = 0.9, curve = true, inside = false } = {}) => {
  // 筆圧が低くても、あまり細くしない
  const firm = points.map(([x, y, p]) => [x, y, 0.65 + 0.35 * p]);
  const lines = inside
    ? hatch({ points: firm, gap: 2.8, step: 3, rotate: -50, curve })
    : hatch({ points: firm, gap: 2.8, step: 3, width, curve });
  return lines.map(line => stroke({
    brush: 'plain', points: line.map(([x, y, q]) => {
      const p = (q - 0.65) / 0.35;
      return [x, y, Math.max(0, Math.min(1, (0.3 + 0.5 * p - paper(x, y)) * 4 + 0.5))];
    }),
    color, width: Math.min(4, width), opacity, curve: false,
  }));
};
