const mix=(a,b,t)=>{const h=(s,i)=>parseInt(s.slice(i,i+2),16);let o='#';for(const i of [1,3,5]){const v=Math.round(h(a,i)+(h(b,i)-h(a,i))*t);o+=(v<16?'0':'')+v.toString(16);}return o;};
const R=(a,b)=>a+(b-a)*Math.random();
const H=400;
draw(fill({brush:'plain',points:[[0,0,1],[1000,0,1],[1000,1000,1],[0,1000,1]],color:'#17263f',opacity:1,curve:false}));
// sky
for(let y=-10;y<H;y+=13){const t=Math.max(0,y/H);const c=t<0.6?mix('#14213d','#3f5878',t/0.6):mix('#3f5878','#d39a86',(t-0.6)/0.4);draw(stroke({brush:'paint',points:[[-40,y+R(-5,5),0.9],[300,y+R(-7,7),1],[700,y+R(-7,7),1],[1040,y+R(-5,5),0.9]],color:c,width:34,opacity:0.85,curve:true}));}
for(const i of range(70)){const y=250*Math.pow(Math.random(),1.5)+10;draw(stroke({brush:'plain',points:[[R(0,1000),y,1]],color:'#f3ead6',width:R(1.5,4),opacity:R(0.35,0.9),curve:false}));}
// far headland
draw(fill({brush:'watercolor',points:[[-20,402,1],[-20,345,1],[90,338,1],[190,360,1],[300,378,1],[430,396,1],[470,404,1]],color:'#2b3c57',opacity:0.9,curve:false}));
// sand
for(let y=H+4;y<1020;y+=12){const t=(y-H)/600;const c=t<0.2?mix('#b98f80','#8d7770',t/0.2):mix('#8d7770','#4d4348',(t-0.2)/0.8);draw(stroke({brush:'paint',points:[[-40,y+R(-3,3),0.9],[350,y+R(-5,5),1],[650,y+R(-5,5),1],[1040,y+R(-3,3),0.9]],color:c,width:26+t*14,opacity:0.92,curve:true}));}
// the sea, a long way out
draw(stroke({brush:'plain',points:[[0,405,1],[1000,405,1]],color:'#6f7f98',width:9,opacity:0.9,curve:false}));
draw(stroke({brush:'plain',points:[[0,401,1],[1000,401,1]],color:'#f0c3a2',width:3,opacity:0.8,curve:false}));
// short sand ripples, lit on the lamp side
const lx=606,ly=690;
let y=424;
while(y<1010){const s=(y-H)/600;let x=-60+R(-60,0);while(x<1040){const len=(26+s*105)*R(0.6,1.3);const y0=y+R(-1,1)*(1+s*6);const pts=range(5).map(k=>[x+len*k/4,y0+Math.sin(Math.PI*k/4)*(1.5+s*8)+R(-1,1)*s,Math.sin(Math.PI*k/4)*0.9+0.1]);const d=Math.hypot((x+len/2-lx)*0.75,(y-ly)*1.25);const g=Math.max(0,1-d/330);draw(stroke({brush:'paint',points:pts.map(p=>[p[0],p[1]+2+s*5,p[2]]),color:'#2f2a36',width:2+s*8,opacity:0.5,curve:true}));draw(stroke({brush:'paint',points:pts,color:mix(mix('#cfa594','#94817c',Math.min(1,s*1.5)),'#ffc466',g),width:1.5+s*4,opacity:0.45+0.45*g,curve:true}));x+=len*R(0.8,1.05);}y+=5+s*17;}
// pools holding the sky
const pool=(cx,cy,w,h)=>{const pts=range(14).map(i=>{const a=i/14*Math.PI*2;const q=1+0.16*Math.sin(a*3+cx)+R(-0.05,0.05);return [cx+Math.cos(a)*w*q,cy+Math.sin(a)*h*q,1];});draw(fill({brush:'plain',points:pts.map(p=>[p[0],p[1]-h*0.1-1.5,1]),color:'#30293a',opacity:0.8,curve:true}));draw(fill({brush:'plain',points:pts,color:'#3f5878',opacity:1,curve:true}));for(const k of range(9)){const v=-0.7+k*0.17;const hw=w*0.8*Math.sqrt(1-v*v);draw(stroke({brush:'paint',points:[[cx-hw,cy+v*h,0.4],[cx,cy+v*h,1],[cx+hw,cy+v*h,0.4]],color:mix('#d9a08a','#33496b',k/8),width:h*0.24,opacity:0.8,curve:true}));}};
pool(835,470,70,8);pool(900,545,95,17);pool(150,585,75,13);pool(845,870,125,34);pool(350,905,95,23);
for(const p of [[815,860],[868,884],[897,866],[338,908],[380,899]])draw(stroke({brush:'plain',points:[[p[0],p[1],1]],color:'#f3ead6',width:3.5,opacity:0.9,curve:false}));
// footprints leaving the boat
for(const i of range(30)){const t=i/29;const p=Math.pow(1-t,1.7);const yy=428+p*290;const xx=212+p*42+Math.sin(t*6)*26*p;const w=3+p*11;const side=(i%2?1:-1)*(2+p*8);const f=[[xx+side-w*0.4,yy,1],[xx+side,yy-w*0.6,1],[xx+side+w*0.4,yy,1],[xx+side,yy+w*0.6,1]];draw(fill({brush:'plain',points:f.map(q=>[q[0],q[1]+1.5,1]),color:'#c9a594',opacity:0.6,curve:true}));draw(fill({brush:'plain',points:f,color:'#231e2b',opacity:0.9,curve:true}));}
// shadow and the last of the water round the keel
draw(fill({brush:'watercolor',points:[[290,755,1],[420,735,1],[690,725,1],[760,752,1],[690,790,1],[480,805,1],[330,790,1]],color:'#1d1d2e',opacity:0.9,curve:true}));
for(const i of range(14)){const yy=752+i*3;const w=R(14,50)*(1-i/24);draw(stroke({brush:'plain',points:[[lx-w+R(-8,8),yy,0.3],[lx,yy+R(-1,1),1],[lx+w+R(-8,8),yy,0.3]],color:i%3?'#f2a541':'#ffe2a0',width:3,opacity:0.75,curve:true}));}
// boat, tilted on its keel
const P=(a)=>a.map(p=>[p[0],p[1],1]);
const hull=P([[-215,-62],[-120,-38],[0,-30],[110,-36],[190,-54],[168,20],[140,54],[-135,54],[-175,10]]);
const boat=[
fill({brush:'plain',points:hull,color:'#24384a',opacity:1,curve:false}),
fill({brush:'paint',points:hull,color:'#33566a',opacity:0.9,curve:false}),
fill({brush:'plain',points:P([[-159,28],[-60,36],[60,36],[163,26],[140,54],[-135,54]]),color:'#8c3f34',opacity:1,curve:false}),
stroke({brush:'paint',points:P([[-140,42],[0,46],[142,40]]),color:'#6f2f2b',width:9,opacity:0.8,curve:true}),
stroke({brush:'paint',points:P([[-186,-14],[-100,8],[0,14],[100,9],[176,-8]]),color:'#1d3040',width:6,opacity:0.8,curve:true}),
stroke({brush:'plain',points:P([[70,-34],[70,-150]]),color:'#2a211f',width:8,opacity:1,curve:false}),
stroke({brush:'plain',points:P([[70,-148],[96,-148],[96,-136]]),color:'#2a211f',width:4,opacity:1,curve:false}),
stroke({brush:'paint',points:P([[-218,-64],[-120,-39],[0,-31],[110,-37],[194,-56]]),color:'#e6d3b0',width:11,opacity:1,curve:true})];
draw(at({x:500,y:718,rotate:-7},boat));
// sand banked against the keel
draw(fill({brush:'paint',points:[[345,797,1],[385,780,1],[430,784,1],[500,778,1],[560,783,1],[590,796,1],[480,806,1]],color:'#6d5a58',opacity:1,curve:true}));
// lamp
const a=-7*Math.PI/180;const LX=500+96*Math.cos(a)+118*Math.sin(a),LY=718+96*Math.sin(a)-118*Math.cos(a);
for(const r of range(24))draw(stroke({brush:'plain',points:[[LX,LY,1]],color:'#ffb850',width:40+r*13,opacity:0.018,curve:false}));
draw(stroke({brush:'plain',points:[[LX,LY-9,1],[LX,LY+9,1]],color:'#ffd27a',width:19,opacity:1,curve:false}));
draw(stroke({brush:'plain',points:[[LX,LY-3,1],[LX,LY+5,1]],color:'#fff6da',width:8,opacity:1,curve:false}));
for(const v of [-19,19])draw(stroke({brush:'plain',points:[[LX-10,LY+v,1],[LX+10,LY+v,1]],color:'#2a211f',width:5,opacity:1,curve:false}));
// slack rope and its anchor
draw(stroke({brush:'pencil',points:[[283,684,1],[262,745,1],[232,800,1],[180,812,1],[150,838,1],[104,850,1]],color:'#d8c6a4',width:5,opacity:0.95,curve:true}));
const iron={brush:'plain',color:'#1b1a26',opacity:1};
draw(at({x:104,y:850,rotate:62},[stroke({...iron,points:[[0,0,1],[0,56,1]],width:7,curve:false}),stroke({...iron,points:[[-15,10,1],[15,10,1]],width:5,curve:false}),stroke({...iron,points:[[-27,34,0.5],[-17,52,1],[0,58,1],[17,52,1],[27,34,0.5]],width:8,curve:true})]));
