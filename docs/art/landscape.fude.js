// Distant hills, a FudeScript landscape
canvas({width:1320,height:720});
const paper='#efece2';
const area=(points,color,opacity=1)=>draw(fill({brush:"plain",points:points.map(p=>[p[0],p[1],1]),color,opacity}));
area([[-5,-5],[1325,-5],[1325,725],[-5,725]],paper);
const R=Math.random;
const wash=(points,width,color,opacity)=>draw(stroke({brush:"watercolor",points,width,color,opacity,curve:true}));
const sun=range(64).map(i=>[838+105*Math.cos(i*Math.PI/32),240+105*Math.sin(i*Math.PI/32),1]);
area(sun,'#e58d50');
draw(fill({brush:'watercolor',points:sun,color:'#d94127',opacity:.72,curve:true}));
wash([[502,293,.03],[781,287,1],[1084,285,.04]],10,paper,.66);
wash([[669,306,.03],[911,300,1],[1150,298,.04]],8,paper,.86);
const ridge=(outline,c,o,grain)=>{
 const edge=[];
 let noise=0;
 for(let i=1;i<outline.length;i++){
  const a=outline[i-1],b=outline[i],n=Math.ceil((b[0]-a[0])/3);
  for(let j=0;j<n;j++){
   noise=.78*noise+(R()-.5)*grain;
   edge.push([a[0]+j*(b[0]-a[0])/n,a[1]+j*(b[1]-a[1])/n+noise,1]);
  }
 }
 area([...edge,[1330,730],[outline[0][0],730]],c,o);
 wash(edge,8,c,.34);
 edge.forEach(([x,y],i)=>{
   if(i%2===0)wash([[x,y,.04],[x-6,y+9+R()*21,.7],[x-22,y+44+R()*50,.02]],R()*12+1,R()<.35?paper:c,R()*.16+.01);
 });
};
ridge([[119,757],[518,466],[572,464],[685,403],[735,372],[791,380],[943,304],[1033,222],[1067,230],[1139,177],[1242,140],[1332,86]],'#7f99b2',.41,6);
ridge([[281,748],[649,489],[835,455],[956,383],[1010,364],[1057,295],[1111,284],[1186,192],[1247,135],[1326,153]],'#6885a6',.69,7);
wash([[344,465,.04],[839,454,1],[1151,406,.03]],65,paper,.89);
ridge([[180,756],[563,578],[639,529],[693,514],[786,426],[837,408],[969,369],[1022,388],[1138,280],[1229,305],[1329,256]],'#3d658f',.7,8);
wash([[364,569,.04],[742,560,1],[1211,516,.02]],84,paper,.74);
ridge([[400,735],[620,644],[772,619],[866,609],[1017,480],[1054,469],[1135,377],[1196,365],[1246,317],[1328,267]],'#234e82',.91,10);
const pine=(x,y,h,c)=>{
 const line=(points,width)=>draw(stroke({brush:'plain',color:c,opacity:.81,points,width,curve:true}));
 line([[x,y],[x+1,y-h,.05]].map(([u,v,p=1])=>[u,v,p]),h*.026);
 range(12).forEach(i=>{
   const d=(i+1)/14,a=y-h+d*h*.9,k=h*d*.36;
   line([[x-k*(.3+R()*.55),a+k*.48,.07],[x,a,.99],[x+k*(.25+R()*.59),a+k*.53,.05]],h*(.012+d*.062));
 });
};
range(71).forEach(i=>{const x=1010+R()*314;pine(x,506-(x-1010)*.65+R()*45,33+R()*93,'#204474');});
ridge([[355,734],[658,688],[755,642],[922,587],[1041,509],[1229,499],[1330,468]],'#142f55',.93,8);
range(104).forEach(i=>{const x=647+R()*730;pine(x,733-(x-647)*.42+R()*43,30+R()*120,'#132d50');});
range(5).forEach(i=>{
 const x=553+38*i,y=310-38*Math.sin(i*.9)-3*i,w=18-i*1.6;
 draw(stroke({brush:'plain',color:'#2c3642',curve:true,width:w*.16,
 points:[[x-w,y-8,.05],[x-w*.5,y-6,.8],[x,y,1],[x+w*.5,y-9,.7],[x+w,y-12,.02]]}));
});
