const PL='b_db77c82c',SW='b_85a576a0';
const R=(a,b)=>a+(b-a)*Math.random();
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>{const p=parseInt(a.slice(i,i+2),16),q=parseInt(b.slice(i,i+2),16);const v=Math.max(0,Math.min(255,Math.round(p+(q-p)*t)));return (v<16?'0':'')+v.toString(16);}).join('');
const W=p=>p.map(q=>[q[0],q[1],q.length>2?q[2]:1]);
const S=(brush,points,color,width,opacity)=>stroke({brush,points:W(points),color,width,opacity,curve:true});
const F=(brush,points,color,opacity)=>fill({brush,points:W(points),color,opacity,curve:true});
const FS=(brush,points,color,opacity)=>fill({brush,points:W(points),color,opacity,curve:false});
const oval=(x,y,rx,ry)=>range(18).map(i=>{const t=i/18*Math.PI*2;return [x+Math.cos(t)*rx,y+Math.sin(t)*ry,1];});
const glow=(x,y,r,n,o,c)=>range(n).forEach(i=>draw(S('plain',[[x,y]],c,r*2*(1-i/n),o)));
// outside: dusk
draw(FS('plain',[[0,0],[1000,0],[1000,1000],[0,1000]],'#3a4766',1));
for(let i=0;i<30;i++){const y=60+i*13,t=i/29;const c=t<0.55?mix('#26345a','#5d6d92',t/0.55):mix('#5d6d92','#e3a58c',(t-0.55)/0.45);draw(S('paint',[[40,y+R(-4,4)],[340,y+R(-7,7)],[680,y+R(-7,7)],[960,y+R(-4,4)]],c,34,0.85));}
for(let i=0;i<34;i++)draw(S('plain',[[R(80,920),R(90,270)]],'#f6eedd',R(1.5,4),R(0.5,0.95)));
draw(FS('plain',[[60,418],[170,392],[270,366],[350,350],[430,352],[500,372],[580,398],[680,418],[790,431],[60,431]],'#c3cbdc',1));
draw(F('watercolor',[[70,424],[220,398],[380,384],[520,404],[690,427],[380,431]],'#8190b0',0.6));
const tx=420;
draw(S('plain',[[tx,358,1],[tx+2,325,0.8],[tx-1,292,0.4]],'#2f2a35',7,1));
[[-30,298,332],[-20,280,322],[26,284,326],[36,304,334],[7,268,306],[-40,314,337]].forEach(b=>draw(S('plain',[[tx+1,b[2],1],[tx+b[0]*0.5,(b[1]+b[2])/2-3,0.7],[tx+b[0],b[1],0.3]],'#2f2a35',4,1)));
[[-30,302],[26,289],[8,272],[37,309],[-20,285]].forEach(p=>draw(S('plain',[[tx+p[0],p[1]]],'#e8742a',7,1)));
draw(fill({brush:SW,points:[[60,430,1],[940,430,1],[940,760,1],[60,760,1]],color:'#2b4260',opacity:1,curve:false,far:'#dba390'}));
// the boat, moored and empty
const boat=(cx,cy,s)=>{const m=p=>p.map(q=>[cx+(q[0]-480)*s,cy+(q[1]-744)*s,q.length>2?q[2]:1]);
 const hull=[[222,640],[300,672],[420,684],[560,668],[660,636],[730,602],[715,680],[680,744],[290,744],[250,700]];
 hatch({points:m(hull.map(p=>[p[0],1488-p[1]])),gap:3,step:6,rotate:0,curve:false}).filter(l=>l.length>1).forEach(l=>{const y=l[0][1],o=R(-3,3),e=l[l.length-1];draw(S('plain',[[l[0][0]+o-3,y,0.3],[(l[0][0]+e[0])/2+o,y,1],[e[0]+o+3,y,0.3]],'#1b3348',4,0.75));});
 draw(FS('plain',m(hull),'#2b5e76',1));
 range(5).forEach(i=>draw(S('paint',m([[240+i*9,662+i*17],[420,700+i*9],[600,684+i*12],[722-i*8,630+i*23]]),mix('#4a8499','#234c61',i/4),8,0.7)));
 draw(FS('plain',m([[276,726],[480,731],[694,722],[680,745],[290,745]]),'#8c4038',1));
 draw(S('plain',m([[394,672],[402,480]]),'#4d3d33',5,1));draw(S('plain',m([[400,488],[446,488]]),'#4d3d33',3,1));
 draw(S('plain',m([[220,642],[300,664],[420,674],[560,658],[660,630],[732,600]]),'#e8d8bd',7,1));
 draw(S('plain',m([[250,644,0.6],[330,662,1],[420,667,0.5]]),'#ffffff',6,1));
 draw(S('plain',m([[400,474]]),'#ffffff',9,1));};
boat(505,612,0.42);
draw(S('plain',[[398,569],[372,612],[330,660],[300,745]],'#cbb892',2.5,0.9));
for(let i=0;i<110;i++)draw(S('plain',[[R(80,920),R(80,740)]],'#ffffff',R(2,7),R(0.4,0.9)));
// room
const wall='#5a3b2c';
[[[-10,-10],[1010,-10],[1010,84],[-10,84]],[[-10,-10],[84,-10],[84,760],[-10,760]],[[916,-10],[1010,-10],[1010,760],[916,760]]].forEach(p=>draw(FS('plain',p,wall,1)));
for(let i=0;i<6;i++){draw(S('paint',[[-20,6+i*13],[500,6+i*13+R(-3,3)],[1020,6+i*13]],mix('#3f2a24','#6e4833',R(0,1)),16,0.7));}
for(let i=0;i<6;i++){draw(S('paint',[[5+i*13,90],[5+i*13+R(-3,3),420],[5+i*13,770]],mix('#6a4330','#a06a41',R(0,1)),16,0.7));draw(S('paint',[[928+i*13,90],[928+i*13+R(-3,3),420],[928+i*13,770]],mix('#4a3128','#75492f',R(0,1)),16,0.7));}
draw(S('plain',[[86,88],[914,88]],'#2c1e1c',7,1));draw(S('plain',[[86,88],[86,745]],'#c98a50',5,1));draw(S('plain',[[914,88],[914,745]],'#2c1e1c',6,1));
// sill and table
draw(FS('plain',[[-10,742],[1010,742],[1010,1010],[-10,1010]],'#7a4e33',1));
for(let i=0;i<20;i++){const y=752+i*13.5;draw(S('paint',[[-30,y+R(-3,3)],[330,y+R(-4,4)],[680,y+R(-4,4)],[1030,y+R(-3,3)]],mix('#8d5c3a','#5b3828',Math.min(1,i/19+R(-0.15,0.15))),20,0.8));}
draw(S('plain',[[-10,743],[1010,743]],'#d39a62',5,0.9));
glow(235,800,430,40,0.02,'#ffb95e');
// persimmons, peeled and strung
const dry=(x,y,r,age,turn)=>{const c=mix('#ee8a2c','#9c4520',age);const o=[];
 const sh=[[0,-r*0.72],[r*0.62,-r*0.66],[r*0.95,-r*0.1],[r*0.72,r*0.62],[0,r*1.08],[-r*0.72,r*0.62],[-r*0.95,-r*0.1],[-r*0.62,-r*0.66]];
 o.push(F('plain',sh,c,1));
 o.push(F('plain',[[r*0.3,-r*0.6],[r*0.9,-r*0.1],[r*0.7,r*0.6],[r*0.05,r*1.04],[r*0.45,r*0.4]],mix(c,'#5a2414',0.6),0.55));
 [-0.5,-0.15,0.2,0.5].forEach(k=>o.push(S('plain',[[k*r*0.8,-r*0.5,0.3],[k*r*1.25,r*0.1,1],[k*r*0.7,r*0.75,0.1]],mix(c,'#5a2414',0.5),1.5+age*2,0.35+age*0.35)));
 o.push(S('crayon',[[-r*0.6,-r*0.25,0.6],[-r*0.62,r*0.15,1],[-r*0.35,r*0.6,0.5]],mix('#ffc87c','#e8c3a2',age),r*0.34,0.65));
 const cap=[];range(8).forEach(k=>{const a=k/8*Math.PI*2,q=k%2?0.26:0.62;cap.push([Math.cos(a)*r*q,-r*0.68+Math.sin(a)*r*q*0.42]);});
 o.push(F('plain',cap,'#6b6140',1));o.push(S('plain',[[0,-r*0.7],[0,-r*1.05]],'#43362f',4,1));
 return at({x,y,rotate:turn,scale:1},o);};
[[140,5,0.85],[232,4,0.65],[322,3,0.4],[678,2,0.1],[768,3,0.3],[860,5,0.75]].forEach(([x,n,age])=>{const sw=R(-4,4);
 draw(S('plain',[[x,84],[x+sw*0.5,84+n*40],[x+sw,88+n*82]],'#e2cda2',3,1));
 draw(S('plain',[[x-7,86],[x+7,94]],'#e2cda2',4,1));
 range(n).forEach(i=>draw(dry(x+sw*i/n+R(-2,2),158+i*80,R(28,32),Math.min(1,Math.max(0,age+R(-0.12,0.12))),R(-8,8))));});
// lamp, brought in and lit
glow(235,790,150,26,0.03,'#ffd27a');
draw(F('plain',oval(238,884,82,13),'#3d241b',0.6));
draw(S('plain',range(13).map(k=>[235-Math.cos(k/12*Math.PI)*46,706-Math.sin(k/12*Math.PI)*62]),'#2a2a33',5,1));
draw(FS('plain',[[193,722],[277,722],[284,862],[186,862]],'#ffdb80',1));
draw(F('plain',oval(235,806,30,46),'#fff0b8',0.8));
draw(F('plain',[[235,756],[249,800],[246,828],[235,836],[224,828],[221,800]],'#fffbe8',1));
draw(S('plain',[[235,840],[235,858]],'#2a2a33',6,1));
[[193,722,186,862],[277,722,284,862]].forEach(q=>draw(S('plain',[[q[0],q[1]],[q[2],q[3]]],'#2a2a33',5,1)));
draw(FS('plain',[[210,694],[260,694],[290,724],[180,724]],'#2a2a33',1));
draw(FS('plain',[[176,860],[294,860],[300,882],[170,882]],'#2a2a33',1));
draw(S('plain',[[200,710,0.4],[214,699,1]],'#8d7f78',3,0.8));
// the heron's feather in a bottle
draw(F('plain',oval(404,868,42,8),'#3d241b',0.5));
draw(stroke({brush:PL,points:[[402,850,1],[404,740,1],[424,650,1],[470,560,1]],color:'#7c8ea6',width:48,opacity:1,curve:true}));
draw(F('plain',[[390,752],[414,752],[414,782],[434,806],[434,862],[424,869],[380,869],[370,862],[370,806],[390,782]],'#a9ccc4',0.45));
draw(S('plain',[[390,754],[390,782],[371,808],[371,860],[380,868],[424,868],[433,860],[433,808],[414,782],[414,754]],'#d6ebe4',2.5,0.8));
draw(S('plain',[[380,816],[380,852]],'#fff0c4',5,0.8));
range(3).forEach(i=>draw(S('plain',[[389,756+i*5],[402,759+i*5],[415,756+i*5]],'#b5442e',4,1)));draw(S('plain',[[412,764],[424,778],[420,794,0.3]],'#b5442e',3,1));
// sparrows, Slow Orchard's, all asleep
const down=(points,color,size,o)=>[F('plain',points,color,1),fill({brush:PL,points:W(points),color,opacity:1,curve:true,size,...o})];
const bird=(look,awake)=>{const o=[];const x=look*20;
 o.push(down(oval(0,18,118,104),'#d6bf9f',34,{from:[0,-120]}));o.push(down(oval(0,34,70,78),'#efdfc6',30,{from:[0,-120]}));
 [-1,1].forEach(s=>{[0,1,2,3].forEach(k=>o.push(stroke({brush:PL,points:[[s*(112-k*3),-10+k*6,1],[s*(124-k*8),50+k*4,1],[s*(98-k*11),118-k*3,1]],color:k%2?'#8a5f41':'#5a4030',width:30,opacity:1,curve:true})));o.push(down(oval(s*108,-8,18,34),'#94623f',24,{flow:90}));});
 o.push(down(oval(0,-78,78,60),'#f2e6d0',22,{from:[x,-76]}));
 o.push(down([[-80,-92],[-66,-132],[-30,-152],[0,-156],[30,-152],[66,-132],[80,-92],[44+x,-104],[x,-98],[-44+x,-104]],'#8d4f33',20,{from:[x,-76]}));
 o.push(down(oval(x,-42,14,14),'#2b2523',15,{flow:90}));
 [-1,1].forEach(s=>{const sq=1-0.25*s*look;o.push(down(oval(s*55*sq+x*0.9,-62,9,9),'#2f2826',14,{from:[x,-76]}));const ex=x+s*32*sq,ey=-88;
  if(awake){o.push(F('plain',oval(ex,ey,9,9.5),'#1a1615',1));o.push(F('plain',oval(ex-2.5,ey-3,3,3),'#ffffff',1));}else o.push(S('plain',[[ex-10,ey-1,0.6],[ex,ey+6,1],[ex+10,ey-1,0.6]],'#1d1817',5.5,1));});
 o.push(F('plain',[[x-12,-76],[x,-84],[x+12,-76],[x+look*7,-56]],'#3b3431',1));return o;};
draw(F('plain',oval(705,868,215,13),'#3d241b',0.5));
[[822,802,0.52,-0.5,3,false],[590,802,0.52,-0.6,-3,false],[706,806,0.54,-0.9,-5,false]].forEach(b=>draw(at({x:b[0],y:b[1],rotate:b[4],scale:b[2]},bird(b[3],b[5]))));
// two cups
const cup=(x,y,c)=>{draw(F('plain',oval(x+8,y+36,50,9),'#2f1b16',0.55));draw(F('plain',[[x-40,y-28],[x-38,y+8],[x-22,y+34],[x+22,y+34],[x+38,y+8],[x+40,y-28]],c,1));draw(S('paint',[[x-30,y-14],[x-28,y+8],[x-16,y+26]],mix(c,'#ffe2b0',0.6),10,0.7));draw(F('plain',oval(x,y-28,41,11),mix(c,'#fff0d8',0.5),1));draw(F('plain',oval(x,y-26,34,8),'#9c6a2c',1));
 range(3).forEach(i=>draw(S('plain',[[x-14+i*14,y-34,0.2],[x-22+i*14,y-60,1],[x-6+i*14,y-86,0.7],[x-16+i*14,y-116-i*6,0]],'#fff3df',7,0.28)));};
cup(350,944,'#3b7186');cup(470,952,'#c2683a');
// the last peel and a fruit still to do
draw(F('plain',oval(812,962,52,9),'#2f1b16',0.55));
draw(at({x:806,y:932,rotate:-14,scale:1},[F('plain',oval(0,0,42,35),'#e0691f',1),F('plain',[[-34,14],[0,30],[36,8],[26,24],[0,35],[-26,25]],'#a53f14',0.6),S('crayon',[[-26,2,0.8],[-16,-15,1],[6,-18,0.6]],'#ffb966',16,0.7),F('plain',range(8).map(k=>{const a=k/8*Math.PI*2,q=k%2?9:23;return [Math.cos(a)*q,-20+Math.sin(a)*q*0.5];}),'#5f5a3a',1),S('plain',[[0,-20],[2,-31]],'#43362f',5,1)]));
const peel=range(40).map(k=>{const t=k/39,a=t*Math.PI*5;return [610+t*110+Math.cos(a)*24,950+Math.sin(a)*13,0.6+0.4*Math.sin(a+1)];});
draw(S('plain',peel.map(p=>[p[0]+3,p[1]+6,p[2]]),'#2f1b16',13,0.4));draw(S('plain',peel,'#d9601d',13,1));draw(S('plain',peel.map(p=>[p[0]-1,p[1]-2,p[2]]),'#f6a24c',5,0.9));

// --- next layer ---

const PL='b_db77c82c';
const S=(points,color,width,opacity)=>draw(stroke({brush:'plain',points:points.map(q=>[q[0],q[1],q.length>2?q[2]:1]),color,width,opacity,curve:true}));
// the feather again, with the lamp on it
draw(stroke({brush:PL,points:[[403,756,1],[406,715,1],[424,650,1],[472,556,1]],color:'#33415a',width:66,opacity:1,curve:true}));
draw(stroke({brush:PL,points:[[402,756,1],[405,715,1],[423,650,1],[470,560,1]],color:'#d3d6da',width:54,opacity:1,curve:true}));
S([[402,756,1],[405,715,0.9],[423,650,0.7],[466,566,0.2]],'#fff3d6',4,0.95);
[0,1,2].forEach(i=>S([[389,756+i*5],[402,759+i*5],[415,756+i*5]],'#b5442e',4,1));