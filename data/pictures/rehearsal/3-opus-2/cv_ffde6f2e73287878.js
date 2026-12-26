const PL='b_db77c82c', SW='b_85a576a0';
const R=(a,b)=>a+(b-a)*Math.random();
const mix=(a,b,t)=>'#'+[0,1,2].map(i=>{const v=Math.round(a[i]+(b[i]-a[i])*t);return (v<16?'0':'')+v.toString(16);}).join('');
const W=p=>p.map(q=>[q[0],q[1],q.length>2?q[2]:1]);
const S=(brush,points,color,width,opacity)=>stroke({brush,points:W(points),color,width,opacity,curve:true});
const F=(brush,points,color,opacity)=>fill({brush,points:W(points),color,opacity,curve:true});
const FS=(brush,points,color,opacity)=>fill({brush,points:W(points),color,opacity,curve:false});
const oval=(x,y,rx,ry)=>range(18).map(i=>{const t=i/18*Math.PI*2;return [x+Math.cos(t)*rx,y+Math.sin(t)*ry,1];});
const feather=(points,color,width)=>stroke({brush:PL,points:W(points),color,width,opacity:1,curve:true});
const down=(points,color,size,o)=>[F('plain',points,color,1),fill({brush:PL,points:W(points),color,opacity:1,curve:true,size,...o})];
const HZ=330;
// sky, snow light
draw(FS('plain',[[0,0],[1000,0],[1000,1000],[0,1000]],'#c9d2da',1));
for(let i=0;i<20;i++){const y=i*18-5,t=i/19;draw(S('paint',[[-60,y+R(-5,5),0.9],[340,y+R(-9,9),0.85],[690,y+R(-9,9),0.9],[1060,y+R(-5,5),0.85]],t<0.6?mix([134,154,178],[196,204,212],t/0.6):mix([196,204,212],[242,214,190],(t-0.6)/0.4),44,0.75));}
// the headland under snow
draw(FS('plain',[[-10,238],[60,226],[140,232],[210,246],[270,268],[340,290],[400,312],[470,331],[-10,331]],'#eef1f2',1));
draw(F('watercolor',[[-10,290],[90,284],[190,292],[300,312],[420,330],[-10,331]],'#a9b9c8',0.7));
// the tree, small and far off, a few left on it
const tx=150;
draw(S('plain',[[tx,240,1],[tx+3,205,0.8],[tx-2,168,0.4]],'#43362f',8,1));
[[-34,178,214],[-24,156,200],[30,162,206],[42,184,216],[8,142,184],[-46,196,218]].forEach(b=>{draw(S('plain',[[tx+2,b[2],1],[tx+b[0]*0.5,(b[1]+b[2])/2-3,0.7],[tx+b[0],b[1],0.3]],'#43362f',4,1));draw(S('plain',[[tx+b[0]*0.4,(b[1]+b[2])/2-4,0.5],[tx+b[0]*0.9,b[1]-1,0.7]],'#ffffff',2.5,0.9));});
[[-34,182],[30,167],[10,147],[43,189],[-20,163]].forEach(p=>draw(S('plain',[[tx+p[0],p[1]+3,1]],'#e0671f',8,1)));
// footprints, both ways
for(let i=0;i<22;i++){const t=i/21;draw(S('plain',[[tx+8+t*200+Math.sin(t*7)*8,244+t*76+(i%2)*3,1]],'#8597a8',2.6+t*1.4,0.9));draw(S('plain',[[tx+22+t*206+Math.sin(t*6+1)*7,243+t*74+(i%2)*3,1]],'#8597a8',2.6+t*1.4,0.8));}
// the sea, with Ebb Ledger's brush
draw(fill({brush:SW,points:[[-10,HZ,1],[1010,HZ,1],[1010,1005,1],[-10,1005,1]],color:'#3c566b',opacity:1,curve:false,far:'#e3d2c6'}));
// boat geometry
const rim=[[140,582],[300,636],[500,657],[700,638],[870,574]];
const back=[[140,582],[300,604],[500,613],[700,604],[870,574]];
const rl=along({points:W(rim),step:10,curve:true}).map(q=>[q[0],q[1],1]);
const hull=rl.concat([[838,680,1],[770,792,1],[262,792,1],[188,690,1]]);
const rimY=x=>{let b=rl[0];rl.forEach(q=>{if(Math.abs(q[0]-x)<Math.abs(b[0]-x))b=q;});return b[1];};
// reflections
const WL=792;
hatch({points:hull.map(p=>[p[0],2*WL-p[1],1]),gap:4,step:8,rotate:0,curve:false}).filter(l=>l.length>1).forEach(l=>{const y=l[0][1],d=(y-WL)/220,o=Math.sin(y*0.2)*(2+d*8)+R(-3,3);const a=l[0][0]+o,b=l[l.length-1][0]+o;draw(S('plain',[[a-5,y,0.2],[a+6,y,1],[b-6,y,1],[b+5,y,0.2]],'#22404f',5,0.75-d*0.25));});
range(7).forEach(i=>draw(stroke({brush:SW,points:[[332+i*56,936,0.7],[332+i*56,1004,1]],color:'#e0702a',width:52,opacity:0.8,curve:false,far:'#f0a873'})));
// inside of the boat
draw(FS('plain',along({points:W(back),step:10,curve:true}).map(q=>[q[0],q[1],1]).concat(rl.slice().reverse()),'#3a2d28',1));
draw(S('paint',back,'#cdbb98',12,1));
// lamp post: the lamp is out
draw(S('plain',[[246,640],[250,520],[253,392]],'#5d4834',13,1));
draw(S('plain',[[250,402],[312,402]],'#5d4834',7,1));
draw(S('plain',[[308,402],[308,420]],'#2a2a33',2.5,1));
draw(FS('plain',[[293,428],[323,428],[326,474],[290,474]],'#a9bac2',1));
draw(S('plain',[[300,434],[298,466]],'#e6eef0',4,0.8));
draw(S('plain',[[309,472],[309,458]],'#2a2a33',3,1));
draw(S('plain',[[290,426],[326,426]],'#2a2a33',8,1));draw(S('plain',[[287,477],[329,477]],'#2a2a33',8,1));
draw(S('plain',[[292,420,0.6],[308,416,1],[324,420,0.6]],'#ffffff',9,1));
draw(S('plain',[[244,390,0.8],[254,385,1],[263,391,0.7]],'#ffffff',12,1));
draw(S('plain',[[268,397,0.7],[285,396,1],[299,397,0.5]],'#ffffff',6,1));
// persimmons
const kaki=(x,y,r,turn)=>{const o=[F('plain',oval(0,0,r,r*0.87),mix([217,96,31],[232,122,38],Math.random()),1),F('plain',[[-r*0.8,r*0.35],[0,r*0.72],[r*0.85,r*0.2],[r*0.6,r*0.6],[0,r*0.86],[-r*0.6,r*0.62]],'#ab4315',0.6),S('crayon',[[-r*0.6,r*0.02,0.8],[-r*0.35,-r*0.36,1],[r*0.15,-r*0.42,0.6]],'#f7ab5c',r*0.42,0.6)];
 const cap=[];range(8).forEach(k=>{const a=k/8*Math.PI*2,q=k%2?0.2:0.52;cap.push([Math.cos(a)*r*q,-r*0.5+Math.sin(a)*r*q*0.55]);});
 o.push(F('plain',cap,'#5f5a3a',1));o.push(S('plain',[[0,-r*0.5],[r*0.05,-r*0.72]],'#43362f',r*0.13,1));return at({x,y,rotate:turn,scale:1},o);};
[[532,3],[568,5],[604,7],[638,8]].forEach(row=>range(row[1]).forEach(i=>draw(kaki(500+(i-(row[1]-1)/2)*54+R(-4,4),row[0]+R(-4,4),R(29,33),R(-38,38)))));
// a sparrow
const bird=(look,asleep)=>{const o=[];const x=look*20;
 o.push(down(oval(0,18,118,104),'#d3c6b2',34,{from:[0,-120]}));
 o.push(down(oval(0,34,70,78),'#ebe3d5',30,{from:[0,-120]}));
 [-1,1].forEach(s=>{[0,1,2,3].forEach(k=>o.push(feather([[s*(112-k*3),-10+k*6],[s*(124-k*8),50+k*4],[s*(98-k*11),118-k*3]],k%2?'#8a5f41':'#5a4030',30)));o.push(down(oval(s*108,-8,18,34),'#94623f',24,{flow:90}));});
 o.push(down(oval(0,-78,78,60),'#f0ebe1',22,{from:[x,-76]}));
 o.push(down([[-80,-92],[-66,-132],[-30,-152],[0,-156],[30,-152],[66,-132],[80,-92],[44+x,-104],[x,-98],[-44+x,-104]],'#8d4f33',20,{from:[x,-76]}));
 o.push(down(oval(x,-42,14,14),'#2b2523',15,{flow:90}));
 [-1,1].forEach(s=>{const sq=1-0.25*s*look;o.push(down(oval(s*55*sq+x*0.9,-62,9,9),'#2f2826',14,{from:[x,-76]}));const ex=x+s*32*sq,ey=-88;
  if(asleep)o.push(S('plain',[[ex-10,ey-1,0.6],[ex,ey+6,1],[ex+10,ey-1,0.6]],'#1d1817',5.5,1));else{o.push(F('plain',oval(ex,ey,9,9.5),'#1a1615',1));o.push(F('plain',oval(ex-2.5,ey-3,3,3),'#ffffff',1));}});
 o.push(F('plain',[[x-12,-76],[x,-84],[x+12,-76],[x+look*7,-56]],'#3b3431',1));return o;};
const feet=s=>[-1,1].map(k=>[-9,0,9].map(d=>S('plain',[[k*32+d*0.6,116],[k*32+d,131],[k*32+d*1.1,145,0.6]],'#a9745a',7,1)));
draw(at({x:504,y:446,rotate:-3,scale:0.5},[bird(-0.7,false),feet()]));
// hull
draw(FS('plain',hull,'#2f6b80',1));
for(let i=0;i<10;i++){const t=i/9;draw(S('paint',[[162+t*92,rimY(162)+14+t*150,0.8],[320,656+t*108],[500,674+t*96],[690,656+t*108],[854-t*82,rimY(854)+18+t*146,0.8]],mix([72,140,158],[36,82,102],t),17,0.75));}
draw(S('plain',[[176,652],[320,700],[500,714],[690,700],[848,642]],'#1d4252',3.5,0.7));
draw(FS('plain',[[238,764],[500,772],[790,760],[770,792],[262,792]],'#97453a',1));
draw(S('paint',rim,'#f0dfbd',19,1));
// snow along the rim
const snow=(a,b,h)=>{const p=rl.filter(q=>q[0]>=a&&q[0]<=b);const n=p.length-1;draw(F('plain',p.map((q,i)=>[q[0],q[1]-6-h*Math.sqrt(Math.sin(Math.PI*i/n))*(0.8+0.2*Math.sin(i*0.9)),1]).concat(p.slice().reverse().map((q,i)=>[q[0],q[1]-3+3*Math.sin(i*1.1),1])),'#fafbfa',1));};
snow(142,236,15);snow(268,420,11);snow(470,640,10);
// two more on the rim, one asleep
[[826,0.47,-0.2,true,-5],[722,0.47,-0.8,false,0]].forEach(b=>draw(at({x:b[0],y:rimY(b[0])-143*b[1]+3,rotate:b[4],scale:b[1]},[bird(b[2],b[3]),feet()])));
// oar, just lifted
draw(S('plain',[[392,612],[240,694],[128,755]],'#8a6a48',9,1));
draw(F('plain',[[142,741],[120,746],[62,778],[52,792],[66,796],[122,770],[146,752]],'#a78358',1));
draw(S('plain',[[134,752],[66,789]],'#6d5238',2,0.7));
range(3).forEach(i=>draw(S('plain',range(25).map(k=>[62+Math.cos(k/12*Math.PI)*(14+i*17),812+Math.sin(k/12*Math.PI)*(3+i*4)]),'#f0e0d4',2.2,0.65-i*0.15)));
draw(S('plain',[[58,797],[58,801]],'#f0e0d4',4,0.9));
// waterline
draw(S('plain',[[256,794],[500,797],[776,794]],'#f0e0d4',3,0.6));
// the heron's feather, tied to the post
draw(feather([[254,560],[242,510],[214,462],[170,424]],'#73849a',46));
range(3).forEach(i=>draw(S('plain',[[242,540+i*5],[251,543+i*5],[260,540+i*5]],'#b5442e',4,1)));
draw(S('plain',[[258,550],[270,566],[268,582,0.4]],'#b5442e',3,1));
// snow
for(let i=0;i<120;i++)draw(stroke({brush:'plain',points:[[R(0,1000),R(0,1000),R(0.4,1)]],color:'#ffffff',width:R(3,10),opacity:R(0.5,0.95),curve:false}));

// --- next layer ---

const R=(a,b)=>a+(b-a)*Math.random();
const S=(points,color,width,opacity)=>draw(stroke({brush:'plain',points,color,width,opacity,curve:true}));
const arch=x=>927+Math.pow((x-505)/365,2)*78;
// the fruit, mirrored and broken up
for(let y=936;y<1004;y+=3.2){const half=205-(y-936)*0.9;for(let k=0;k<12;k++){const x=500+R(-half,half)+Math.sin(y*0.2)*7,w=R(24,70);if(y<arch(x)+9)continue;S([[x-w/2,y+R(-1,1),0],[x-w*0.1,y+1.5,1],[x+w/2,y,0]],['#d9661f','#e8812f','#b9501c','#d9661f','#2b4757'][Math.floor(R(0,5))],R(3.5,6),0.72);}}
for(let i=0;i<12;i++){const x=R(330,670),y=R(955,996),w=R(40,90);S([[x-w/2,y,0],[x,y+2,1],[x+w/2,y-1,0]],'#f3cdb0',3.5,0.5);}
// the rim, mirrored
for(let x=165;x<850;x+=7){const y=arch(x)+R(-3,3),w=R(22,46);S([[x-w/2,y,0],[x,y+1,1],[x+w/2,y,0]],'#cdbf9f',5.5,0.6);}
for(let i=0;i<9;i++)draw(stroke({brush:'plain',points:[[R(250,760),R(915,1000),1]],color:'#ffffff',width:R(4,8),opacity:0.85,curve:false}));