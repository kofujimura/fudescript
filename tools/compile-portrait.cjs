// Rebuild the embedded portrait with the project's own interpreter and rasterizer.
const fs=require('node:fs'),pathUtil=require('node:path'),assert=require('node:assert/strict');
process.chdir(pathUtil.dirname(__dirname));
const root=pathUtil.resolve(process.argv[2]||'.');
const {encodePng}=require(pathUtil.join(root,'src/png.ts'));
const lib=fs.readFileSync(pathUtil.join(root,'npm/fude.js'),'utf8');
const path='docs/art/';
const code=fs.readFileSync(path+'portrait.fude.js','utf8');
const steps=[{name:'Ground',ms:0,start:0,at:0}],draws=[];
const inspected=code.replace(/^\/\/ @ (.+)$/gm,(_,line)=>{
 const [name,ms,tone,path]=JSON.parse(line);
 steps.push({name,ms,tone,path});
 return 'passage();';
});
let index=0;
const m={exports:{}};
const trace=lib.replace('GLOBALS["draw"] = new Builtin((args) => {',
 'GLOBALS["passage"] = new Builtin(() => {enter(strokes.length);return 0}); GLOBALS["draw"] = new Builtin((args) => {')
 .replace('eachLine(v, addStroke, notLine("draw"));','eachLine(v, addStroke, notLine("draw")); hit(strokes.length);')
 .replace('strokes.forEach((stroke, i2) => drawStroke(rgb, stroke, (base?.count ?? 0) + i2));','bake(strokes,rgb,drawStroke);');
new Function('module','enter','hit','bake',trace)(m,n=>steps[++index].at=n,n=>draws.push(n),bake);
const result=m.exports.render(inspected);
const plain=require(pathUtil.join(root,'npm/fude.js')).render(code);
assert.ok(Buffer.from(plain.rgb).equals(Buffer.from(result.rgb)),'Instrumentation changed the colors');
fs.writeFileSync(path+'portrait.png',encodePng(result.rgb,result.size));
function along(s,x,y){
 let best=Infinity,t=0,length=0;
 for(let j=1;j<s.path.length;j++){
  const [a,b]=s.path[j-1],u=s.path[j][0]-a,v=s.path[j][1]-b,d=Math.hypot(u,v);
  const z=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/d**2));
  const e=Math.hypot(x-a-u*z,y-b-v*z);
  if(e<best){best=e;t=length+d*z}
  length+=d;
 }
 return t/length;
}
function bake(commands,rgb,draw){
 let ms=0;
 assert.equal(index,steps.length-1);
 const marks=[];
 steps.forEach((s,i)=>{
  s.start=ms;
  const end=steps[i+1]?.at??commands.length;
  const groups=draws.filter(n=>n>s.at&&n<=end);
  let k=s.at,prev=0;
  groups.forEach((until,j)=>{
   const sample=commands[k].points;
   let t=(j+.4)/groups.length;
   if(i>=1&&i<=6){
    const [x,y]=sample[Math.floor(sample.length/2)];
    t=Math.min(1,Math.max(prev,Math.min(t+.045,along(s,x,y))));
    prev=t;
   }
   if(i>=steps.length-2)t=.72;
   const stamp=ms+Math.round(t*s.ms);
   for(;k<until;k++){
    const c=commands[k];
    assert.equal(c.tool,'plain');
    draw(rgb,c,k);
    marks.push([stamp,c.width||0,c.opacity??1,c.color,+c.curve,+(c.fill!==undefined),c.points]);
   }
  });
  assert.equal(k,end);
  ms+=s.ms;
 });
 assert.equal(marks.length,commands.length);
 assert.equal(marks.at(-1)[3],'#ffffff');
 console.log(ms,marks.length,marks.at(-1));
 fs.writeFileSync(path+'performance.js','const study = '+JSON.stringify({steps,ms,marks})+';\n');
}
const between=(a,b)=>lib.slice(lib.indexOf(a),lib.indexOf(b,lib.indexOf(a)));
const engine=`// FudeScript 0.1.0, (c) 2026 Ko Fujimura, MIT (see LICENSE).
// Plain strokes and fills. Extracted from npm/fude.js with dirty rectangle tracking.
function makePainter() {
  const W=1000,H=1000,MAX_PIXELS=W*H,CANVAS_SIDE=[100,1000];
  const rgb=new Float32Array(W*H*3);
  let left=W,topY=H,right=0,lower=0;
  ${between('var clamp =','function hash(')}
  ${between('function flatten(', 'var RADIUS =')}
  ${between('var rgbOf =','function along(')}
  ${between('function pressureField(', 'function traceLine(')}
  ${between('var COVER =','function drawPlain(')}
  ${between('function drawPlain(', 'function drawStroke(').replace('const color = rgbOf(stroke.color);','const color = rgbOf(stroke.color); topY=Math.min(topY,top); lower=Math.max(lower,bottom);').replace('for (let x = FROM[y]', 'left=Math.min(left,FROM[y]); right=Math.max(right,TO[y]); for (let x = FROM[y]')}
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
}`;
fs.writeFileSync(path+'painter.js',engine);
