const H='0123456789abcdef';
const rgb=c=>[1,3,5].map(i=>H.indexOf(c[i])*16+H.indexOf(c[i+1]));
const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>{const n=Math.max(0,Math.min(255,Math.round(v+(q[i]-v)*t)));return H[Math.floor(n/16)]+H[n%16];}).join('');};
const R=(a,b)=>a+(b-a)*Math.random();
const pf=(pts,color,opacity,curve)=>fill({brush:'plain',points:pts.map(p=>[p[0],p[1],1]),color,opacity,curve});
const ps=(pts,color,width,opacity,curve)=>stroke({brush:'plain',points:pts.map(p=>[p[0],p[1],p.length>2?p[2]:1]),color,width,opacity,curve});
const stops=[[0,'#6f97b5'],[0.35,'#a9bcc4'],[0.65,'#e3d2c0'],[0.88,'#f6c79c'],[1,'#f7b98a']];
const sky=t=>{for(let i=1;i<stops.length;i++){if(t<=stops[i][0]){return mix(stops[i-1][1],stops[i][1],(t-stops[i-1][0])/(stops[i][0]-stops[i-1][0]));}}return stops[stops.length-1][1];};
draw(pf([[0,0],[1000,0],[1000,1000],[0,1000]],'#e3d2c0',1,false));
for(let i=0;i<46;i++){const y=-5+i*9;draw(stroke({brush:'paint',points:[[-40,y+R(-5,5),1],[330,y+R(-9,9),0.9],[680,y+R(-9,9),1],[1040,y+R(-5,5),0.9]],color:mix(sky(Math.min(1,Math.max(0,y/400))),'#ffffff',R(0,0.12)),width:34,opacity:0.8,curve:true}));}
for(let i=0;i<26;i++)draw(ps([[850,392]],'#fff0c8',300-i*9,0.03,false));
draw(ps([[850,384]],'#fff6dc',62,1,false));
draw(stroke({brush:'watercolor',points:[[-20,372,1],[120,360,1],[240,378,0.8],[370,392,0.3]],color:'#8d96a8',width:50,opacity:0.6,curve:true}));
draw(pf([[-10,340],[60,334],[110,340],[170,358],[240,370],[310,386],[380,402],[-10,402]],'#7f8ba0',0.9,false));
const water=({points,color='#335a70',opacity=1,curve=false,far='#f5c9a4',gap=3,ripples=1})=>{
 const ls=hatch({points,gap,step:24,rotate:0,curve}).filter(l=>l.length>1);
 let a=1e9,b=-1e9;ls.forEach(l=>{a=Math.min(a,l[0][1]);b=Math.max(b,l[0][1]);});
 const out=[];const h=Math.max(1,b-a);
 ls.forEach(l=>{const t=(l[0][1]-a)/h;out.push(stroke({brush:'plain',points:[[l[0][0],l[0][1],1],[l[l.length-1][0],l[l.length-1][1],1]],color:mix(far,color,Math.pow(t,0.75)),width:gap*1.9,opacity,curve:false}));});
 ls.forEach(l=>{const t=(l[0][1]-a)/h;const x0=l[0][0],x1=l[l.length-1][0],w=x1-x0;const n=w*ripples*0.006*(1-0.5*t);
  for(let k=0;k<n;k++){const len=Math.min(w*0.4,h*(0.03+0.2*t)*R(0.5,1.4));const x=x0+Math.random()*(w-len),y=l[0][1],d=len*0.035;const lit=Math.random()<0.55;
   out.push(stroke({brush:'plain',points:[[x,y,0],[x+len*0.3,y+d,1],[x+len*0.65,y-d*0.4,0.8],[x+len,y+d*0.3,0]],color:lit?mix(far,'#ffffff',0.15):mix(color,'#000000',0.12),width:1+h*0.009*t,opacity:opacity*(lit?0.42:0.3),curve:true}));}});
 return out;};
draw(water({points:[[-10,401,1],[1010,401,1],[1010,1005,1],[-10,1005,1]],color:'#3a6379',far:'#f6c6a0'}));
draw(ps([[-10,401],[1010,401]],'#fbe0bd',2,0.8,false));
for(let i=0;i<70;i++){const t=i/69,y=404+t*t*330,w=16+t*60;const x=850+R(-1,1)*(8+t*34);draw(ps([[x-w/2,y,0],[x,y+1,1],[x+w/2,y,0]],'#fff2cf',2+t*4,0.75*(1-t*0.75),true));}
const WL=742,S=0.55;
const refl=(pts,color,op,s)=>hatch({points:pts.map(p=>[p[0],WL+(WL-p[1])*s,1]),gap:4,step:6,rotate:0,curve:true}).filter(l=>l.length>1).map(l=>{const y=l[0][1],d=(y-WL)/260;const o=Math.sin(y*0.21)*(2+d*9)+R(-2,2)*(1+d*2);const e=3+d*9;return ps([[l[0][0]-e+o,y,0.2],[l[0][0]+3+o,y,1],[l[l.length-1][0]-3+o,y,1],[l[l.length-1][0]+e+o,y,0.2]],color,5,op*(1-d*0.45),false);});
const body=[[612,428],[640,408],[690,425],[745,470],[792,528],[760,528],[700,522],[650,505],[618,470]];
const neckA=[[640,440],[606,418],[600,385],[622,345],[628,305],[612,268]];
const hull=[[222,640],[300,672],[420,684],[560,668],[660,636],[730,602],[715,680],[680,744],[290,744],[250,700]];
draw(refl(body,'#4c6274',0.65,S));
neckA.forEach((p,i)=>{if(i<neckA.length-1){const q=neckA[i+1];draw(range(6).map(k=>{const x=p[0]+(q[0]-p[0])*k/6,y=WL+(WL-(p[1]+(q[1]-p[1])*k/6))*S;const o=R(-7,7);return ps([[x-18+o,y,0.1],[x+o,y,1],[x+18+o,y,0.1]],'#b9c3c6',5,0.6,false);}));}});
draw(refl(hull,'#24495a',0.85,1));
draw(refl([[222,640],[300,672],[420,684],[560,668],[660,636],[730,602],[731,614],[660,648],[560,680],[420,696],[300,684],[224,652]],'#e8d3ad',0.7,1));
for(let i=0;i<26;i++){const y=850+i*5,w=R(8,34);const x=404+R(-6,6);draw(ps([[x-w/2,y,0],[x,y,1],[x+w/2,y,0]],'#ffd987',4,0.65*(1-i/34),false));}
draw(pf([[222,640],[300,658],[420,664],[560,648],[660,622],[730,600],[715,680],[680,744],[290,744],[250,700]],'#2f6b80',1,false));
for(let i=0;i<9;i++){const t=i/8;const L=[232+t*52,656+t*80],Rr=[726-t*42,622+t*114];draw(stroke({brush:'paint',points:[[L[0]+10,L[1]+4,0.8],[330+t*20,680+t*58,1],[500,682+t*56,1],[620,656+t*84,1],[Rr[0]-10,Rr[1]+2,0.8]],color:mix('#4488998'.slice(0,7),'#27566b',t),width:15,opacity:0.75,curve:true}));}
draw(ps([[252,692],[340,712],[480,716],[610,702],[714,668]],'#1d4252',3,0.7,true));
draw(pf([[280,728],[480,733],[690,724],[680,745],[290,745]],'#97453a',1,false));
draw(ps([[394,672],[402,480]],'#5d4834',11,1,false));
draw(ps([[400,488],[446,488]],'#5d4834',6,1,false));
draw(ps([[442,488],[442,502]],'#2a2a33',2,1,false));
for(let i=0;i<16;i++)draw(ps([[442,526]],'#ffdf94',130-i*7,0.035,false));
draw(pf([[431,508],[453,508],[455,544],[429,544]],'#ffd978',1,false));
draw(ps([[442,534,1],[442,518,0.6]],'#fff8dd',9,1,false));
draw(ps([[429,507],[455,507]],'#2a2a33',6,1,false));draw(ps([[427,546],[457,546]],'#2a2a33',6,1,false));
draw(stroke({brush:'paint',points:[[220,642,1],[300,664,1],[420,674,1],[560,658,1],[660,630,1],[732,600,1]],color:'#f0dfbd',width:15,opacity:1,curve:true}));
draw(ps([[236,650],[214,690],[196,730],[186,768]],'#d9c79f',5,1,true));
range(3).forEach(i=>draw(ps(range(25).map(k=>[186+Math.cos(k/12*Math.PI)*(12+i*15),769+Math.sin(k/12*Math.PI)*(3+i*4)]),'#fbe3c6',2,0.6-i*0.15,true)));
draw(ps([[286,746],[480,749],[684,746]],'#fbe3c6',3,0.6,true));
[[668,0],[694,-9]].forEach(([x,dy])=>{draw(ps([[x+6,505],[x+13,560+dy/2],[x,626+dy]],'#6d6047',6,1,false));draw(ps([[x-20,631+dy],[x,625+dy],[x+12,623+dy]],'#6d6047',4,1,false));});
const P='b_db77c82c';
[[700,470,800,548],[690,480,784,552],[680,486,764,550]].forEach(f=>draw(stroke({brush:P,points:[[f[0],f[1],1],[(f[0]+f[2])/2+8,(f[1]+f[3])/2-6,1],[f[2],f[3],1]],color:'#4a5767',width:34,opacity:1,curve:true})));
draw(fill({brush:P,points:body.map(p=>[p[0],p[1],1]),color:'#8797a6',opacity:1,curve:true,size:24,flow:38}));
[[648,452,760,540],[655,438,778,532],[668,428,790,522]].forEach((f,i)=>draw(stroke({brush:P,points:[[f[0],f[1],1],[(f[0]+f[2])/2+10,(f[1]+f[3])/2-10,1],[f[2],f[3],1]],color:mix('#5a6878','#8595a5',i/2),width:36,opacity:1,curve:true})));
draw(stroke({brush:'plain',points:[[636,436,1],[606,416,0.9],[600,385,0.75],[622,345,0.65],[630,305,0.62],[610,268,0.7]],color:'#dcdedb',width:44,opacity:1,curve:true}));
along({points:[[610,268,1],[630,305,1],[622,345,1],[600,385,1],[606,416,1]],step:7,curve:true}).forEach(q=>{range(3).forEach(k=>{const x=q[0]+R(-11,11),y=q[1];const a=q[3]*Math.PI/180;draw(ps([[x,y,0.3],[x+Math.cos(a)*9,y+Math.sin(a)*9,1],[x+Math.cos(a)*18,y+Math.sin(a)*18,0]],k?'#f4f3ee':'#b3bbc0',3,0.7,true));});});
draw(ps([[598,284],[614,310],[606,345],[588,385],[594,415]].map((p,i)=>[p[0],p[1],i%2?1:0.6]),'#4b5563',3,0.6,true));
range(7).forEach(i=>draw(stroke({brush:P,points:[[604+i*6,418+i*3,1],[602+i*6,450+i*3,1],[610+i*7,486+i*3+R(-8,8),1]],color:'#e2e3df',width:15,opacity:1,curve:true})));
draw(pf([[572,262],[588,248],[612,244],[634,256],[634,274],[614,284],[588,280]],'#eeeeea',1,true));
draw(pf([[582,258],[494,281],[582,277]],'#d99a45',1,false));draw(ps([[580,268],[500,280]],'#8a5d2b',1.5,0.8,false));
draw(ps([[590,253,0.4],[612,248,1],[636,258,0.9],[668,276,0.5],[704,284,0]],'#252b38',12,1,true));
draw(ps([[618,254,0.8],[650,272,0.5],[684,296,0]],'#252b38',7,1,true));
draw(ps([[592,263]],'#f3c64c',9,1,false));draw(ps([[591,263]],'#14161c',5,1,false));


// --- next layer ---

const H='0123456789abcdef';
const rgb=c=>[1,3,5].map(i=>H.indexOf(c[i])*16+H.indexOf(c[i+1]));
const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>{const n=Math.max(0,Math.min(255,Math.round(v+(q[i]-v)*t)));return H[Math.floor(n/16)]+H[n%16];}).join('');};
const R=(a,b)=>a+(b-a)*Math.random();
const ps=(pts,color,width,opacity,curve)=>stroke({brush:'plain',points:pts.map(p=>[p[0],p[1],p.length>2?p[2]:1]),color,width,opacity,curve});
draw(fill({brush:'plain',points:[[-10,336],[50,331],[95,324],[140,331],[180,341],[225,344],[262,358],[310,363],[350,371],[380,377],[392,388],[430,400],[-10,400]].map(p=>[p[0],p[1],1]),color:'#828da3',opacity:1,curve:false}));
draw(ps([[-10,401],[1010,401]],'#fbe0bd',2,0.8,false));
const wc=y=>mix('#f6c6a0','#3a6379',Math.pow((y-401)/604,0.75));
for(let y=842;y<985;y+=3){const o=R(-8,8);draw(ps([[374+o,y,0.3],[390+o,y,1],[418+o,y,1],[436+o,y,0.3]],wc(y),6,1,false));}
for(let i=0;i<16;i++){const y=848+i*8.5+R(-3,3),len=R(40,95),x=404-len/2+R(-22,22),d=len*0.035,lit=i%2;draw(ps([[x,y,0],[x+len*0.3,y+d,1],[x+len*0.65,y-d*0.4,0.8],[x+len,y+d*0.3,0]],lit?'#f8cfae':'#33576a',5,lit?0.42:0.3,true));}
for(let i=0;i<27;i++){const y=812+i*6.5,w=R(16,46)*(1-i/60);const x=442+R(-7,7);draw(ps([[x-w/2,y,0],[x,y+1,1],[x+w/2,y,0]],'#ffd987',5,0.8*(1-i/32),true));}
const P='b_db77c82c';
[[652,452,0],[644,440,1],[640,424,2],[650,418,3],[646,432,1]].forEach(([x,y,k])=>draw(stroke({brush:P,points:[[x-14,y-6,1],[x+10,y+6,1],[x+38,y+30,1]],color:k%2?'#a9b4bd':'#97a5b1',width:22,opacity:1,curve:true})));
range(16).forEach(i=>{const x=618+R(0,22),y=412+R(0,18);draw(ps([[x,y,0.4],[x+8,y+9,1],[x+20,y+22,0]],i%3?'#e9eae6':'#b3bbc0',3,0.8,true));});