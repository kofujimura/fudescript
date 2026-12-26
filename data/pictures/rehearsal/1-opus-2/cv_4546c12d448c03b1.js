const R=(a,b)=>a+(b-a)*Math.random();
const mix=(a,b,t)=>'#'+[0,1,2].map(i=>{const v=Math.round(a[i]+(b[i]-a[i])*t);return (v<16?'0':'')+v.toString(16);}).join('');
// sky
draw(fill({brush:'plain',points:[[0,0,1],[1000,0,1],[1000,1000,1],[0,1000,1]],color:'#d9dcda',opacity:1,curve:false}));
for(let i=0;i<20;i++){const y=i*39;draw(stroke({brush:'paint',points:[[-60,y+R(-8,8),0.9],[350,y+R(-14,14),0.8],[700,y+R(-14,14),0.9],[1060,y+R(-8,8),0.8]],color:mix([150,170,184],[240,222,202],i/19),width:78,opacity:0.6,curve:true}));}
// hills
const hill=(base,amp,ph,c,o)=>{const p=range(21).map(i=>[-50+i*55,base-amp*(Math.sin(i*0.42+ph)+0.4*Math.sin(i*1.1+ph*2)),0.9]);p.push([1050,900,0.9]);p.push([-50,900,0.9]);draw(fill({brush:'watercolor',points:p,color:c,opacity:o,curve:false}));};
hill(690,42,1.2,'#a3b0ba',0.7);
hill(750,28,3.6,'#7d8e9b',0.7);
// snow
const sn=range(12).map(i=>[-50+i*100,805+14*Math.sin(i*0.7),1]);sn.push([1050,1050,1]);sn.push([-50,1050,1]);
draw(fill({brush:'plain',points:sn,color:'#f0efea',opacity:1,curve:false}));
for(let i=0;i<16;i++){const x=R(-50,800),y=R(840,990);draw(stroke({brush:'paint',points:[[x,y,0.2],[x+130,y-6,0.7],[x+R(220,380),y+4,0.1]],color:i%3?'#d3dbe2':'#ffffff',width:R(10,26),opacity:0.5,curve:true}));}
// tree
const tips=[];
const branch=(x,y,a,len,w,d)=>{
 const pts=[[x,y,1]];let cx=x,cy=y,ca=a;const n=4;
 for(let i=1;i<=n;i++){ca+=R(-0.24,0.24);cx+=Math.cos(ca)*len/n;cy+=Math.sin(ca)*len/n;pts.push([cx,cy,1-0.32*i/n]);}
 draw(stroke({brush:w>9?'paint':'pencil',points:pts,color:w>9?'#3a3230':'#443a37',width:w,opacity:0.95,curve:true}));
 if(w>7)draw(stroke({brush:'crayon',points:pts.map(p=>[p[0]-w*0.2,p[1]-w*0.22,p[2]]),color:'#e9e9e6',width:w*0.3,opacity:0.7,curve:true}));
 if(d===0){tips.push([cx,cy]);return;}
 const k=d>3?3:2;
 for(let j=0;j<k;j++){const s=k===3?(j-1)*0.62:(j?0.45:-0.45);let na=ca+s+R(-0.16,0.16);if(d<3)na+=0.06*Math.cos(na);branch(cx,cy,na,len*R(0.7,0.86),w*0.64,d-1);}
 if(d>1){const m=pts[2];branch(m[0],m[1],a+(Math.random()<0.5?-0.9:0.9),len*0.55,w*0.4,Math.max(0,d-3));}
};
draw(stroke({brush:'watercolor',points:[[400,868,0.6],[600,888,0.8],[860,925,0.3]],color:'#a9b9c8',width:50,opacity:0.5,curve:true}));
branch(390,872,-1.48,215,54,5);
// fruit
const fruit=(x,y,s)=>{
 draw(stroke({brush:'pencil',points:[[x,y-s*1.5,1],[x,y-s*0.7,1]],color:'#443a37',width:3,opacity:1,curve:false}));
 const o=range(14).map(i=>{const t=i/14*Math.PI*2;return [x+Math.cos(t)*s*1.08,y+Math.sin(t)*s*0.9,1];});
 draw(fill({brush:'plain',points:o,color:'#d9601f',opacity:1,curve:true}));
 draw(stroke({brush:'crayon',points:[[x-s*0.5,y+s*0.1,0.8],[x-s*0.1,y-s*0.3,1],[x+s*0.4,y-s*0.1,0.6]],color:'#f39a48',width:s*0.6,opacity:0.7,curve:true}));
 draw(stroke({brush:'pencil',points:[[x-s*0.5,y-s*0.72,1],[x,y-s*0.9,1],[x+s*0.5,y-s*0.72,1]],color:'#5a5238',width:s*0.32,opacity:1,curve:true}));
};
const step=Math.max(1,Math.floor(tips.length/7));
for(let i=3;i<tips.length;i+=step){fruit(tips[i][0],tips[i][1]+24,R(15,19));}
// fallen one
fruit(690,908,17);
// snowfall
for(let i=0;i<130;i++)draw(stroke({brush:'plain',points:[[R(0,1000),R(0,1000),R(0.4,1)]],color:'#ffffff',width:R(3,8),opacity:R(0.5,0.95),curve:false}));

// --- next layer ---

// snow banked at the trunk
draw(fill({brush:'plain',points:[[290,905,1],[335,880,1],[375,866,1],[400,872,1],[430,862,1],[475,884,1],[530,908,1],[410,926,1]],color:'#f3f2ee',opacity:1,curve:true}));
draw(stroke({brush:'paint',points:[[320,900,0.2],[400,908,0.7],[500,904,0.1]],color:'#d3dbe2',width:16,opacity:0.5,curve:true}));
// snow in front of the fallen fruit
draw(fill({brush:'plain',points:[[655,926,1],[675,915,1],[692,919,1],[710,913,1],[735,926,1],[694,934,1]],color:'#eceeee',opacity:1,curve:true}));
// bird, facing left
const b=[
 stroke({brush:'pencil',points:[[-4,-12,1],[-6,2,1]],color:'#3a3230',width:3,opacity:1,curve:false}),
 stroke({brush:'pencil',points:[[6,-12,1],[5,2,1]],color:'#3a3230',width:3,opacity:1,curve:false}),
 fill({brush:'plain',points:[[20,-26,1],[62,6,1],[56,13,1],[12,-14,1]],color:'#4b4f57',opacity:1,curve:false}),
 fill({brush:'plain',points:[[-35,-55,1],[-24,-66,1],[-9,-62,1],[4,-48,1],[22,-32,1],[26,-20,1],[10,-9,1],[-10,-10,1],[-24,-22,1],[-29,-40,1]],color:'#7b808a',opacity:1,curve:true}),
 fill({brush:'plain',points:[[-4,-46,1],[14,-38,1],[42,-6,1],[16,-15,1],[-2,-28,1]],color:'#5a5752',opacity:1,curve:true}),
 stroke({brush:'crayon',points:[[-25,-38,0.6],[-19,-24,1],[-7,-15,0.7]],color:'#b9bdc2',width:9,opacity:0.7,curve:true}),
 fill({brush:'plain',points:[[-33,-57,1],[-50,-50,1],[-32,-49,1]],color:'#2e2a29',opacity:1,curve:false}),
 stroke({brush:'plain',points:[[-17,-50,1]],color:'#8a5a40',width:9,opacity:1,curve:false}),
 stroke({brush:'plain',points:[[-25,-55,1]],color:'#1c1a1a',width:5,opacity:1,curve:false})
];
draw(at({x:722,y:508,rotate:0,scale:1},b));