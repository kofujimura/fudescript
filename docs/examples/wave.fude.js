// Breaking wave. Coordinate triples are x, y and pressure.
canvas({width: 800, height: 460});
const water = (points, color, width, opacity) =>
  stroke({brush: "watercolor", points, width, color, opacity, curve: true});
const crest = [[62,377,.01],[237,272,.48],[410,120,1],
               [530,89,.78],[614,154,.51],[570,226,.05]];
draw(range(8).map(i => water(
  crest.map(([x,y,p],k) => [x - i*k, y + i*13, p]),
  i < 4 ? "#153e88" : "#3199b1", 82-i*5, .36
)));
draw(water([[254,365,.02],[488,295,.86],[741,350,.04]],"#154687",55,.72));
draw(water([[302,177,.1],[433,74,1],[524,69,.7],[595,114,.05]],"#e7f4f4",45,.9));
draw(range(36).map(i => {
  const x = 510 + 159*Math.random(), y = 39 + 102*Math.random();
  return stroke({brush:"plain", color:i%2?"#a4d7e2":"#f2fbff",
    points:[[x,y,1]], width:2+Math.random()*9});
}));
