const F = require("fudescript");
const fs = require("node:fs");
const picture = F.render(`
  canvas({width: 400, height: 240});
  draw(stroke({
    brush: "paint", color: "#254bb5",
    width: 42, curve: true,
    points: [[50,165,.1], [180,63,1], [345,141,.1]]
  }));
`);
const [w, h] = picture.size;
fs.writeFileSync("stroke.ppm", Buffer.concat([
  Buffer.from("P6\n" + w + " " + h + "\n255\n"),
  Buffer.from(picture.rgb)
]));
