// The Last Light at Anchor
let seed=1627;
function r(){seed=(seed*16807)%2147483647;return seed/2147483647}
function R(a,b){return a+(b-a)*r()}
const {sin,cos,exp,pow,round,floor,sqrt}=Math;
function sat(t){return Math.min(1,Math.max(0,t))}
function pick(a){return a[floor(r()*a.length)]}
function ler(a,b,t){return a+(b-a)*t}
function mix(a,b,t){return a.map((c,i)=>ler(c,b[i],sat(t)))}
function grad(p,y){
 for(let i=1;i<p.length;i++)if(y<p[i][0])return mix(p[i-1][1],p[i][1],(y-p[i-1][0])/(p[i][0]-p[i-1][0]));
 return p[p.length-1][1];
}
function tint(c,v){return c.map(k=>k+v)}
const digits='0123456789abcdef';
function hex(c){
 if(typeof c==='string')return c;
 let s='#';
 for(let a of c){let b=round(sat(a/255)*255);s+=digits[floor(b/16)]+digits[b%16]}
 return s;
}
function pts(p){return p.map(q=>[q[0],q[1],q.length>2?q[2]:1])}
function line(p,c,w,o=1,b='plain',cv=true){
 draw(stroke({points:pts(p),color:hex(c),brush:b,width:Math.max(1,w),opacity:sat(o),curve:cv}))
}
function area(p,c,o=1,cv=true,b='plain'){
 draw(fill({points:pts(p),color:hex(c),brush:b,opacity:sat(o),curve:cv}))
}
function dot(x,y,d,c,o=1){line([[x,y]],c,d,o)}
function oval(x,y,w,h,c,o=1){
 area(range(24).map(i=>[x+w*cos(i*Math.PI/12),y+h*sin(i*Math.PI/12)]),c,o)
}
function wash(x,y,w,h,c,o,n=18){
 for(let i=n;i>0;i--){let t=i/n;oval(x,y,t*w,t*h,c,o*(1-t*.85)/n)}
}
function stripe(y,w,c,o=1,x=-8,z=1008){line([[x,y],[z,y]],c,w,o)}

// Long strokes in the upper air
const skies=[[0,[12,24,52]],[75,[26,44,75]],[145,[49,71,99]],[207,[82,104,128]],[262,[123,132,154]],[301,[158,149,166]],[342,[201,155,165]],[378,[240,165,156]],[401,[255,197,165]]];
function air(y,x,z,d){
 const n=Math.max(3,round((z-x)/44));
 return range(n+1).map(i=>{
 const u=i/n,a=ler(x,z,u);
 return [a,y+1.7*sin(a*.016+y*.055)+1.3*sin(a*.028-y*.069)+2.4*cos(a*.009-y*.042)+R(-d,d), R(.63,1)]
 })
}
for(let y=-10;y<417;y+=2)line(air(y,-20,1020,.7),tint(grad(skies,y),R(-5,5)),10);
for(let i=0;i<410;i++){
 let y=R(-5,403);
 let x=R(-420,800);
 line(air(y,x,x+R(300,1230),1.2),tint(grad(skies,y+R(-5,5)),R(-27,27)),R(2,9),R(.14,.48),'paint');
}
for(let i=0;i<570;i++){
 let y=R(0,405),x=R(-350,970),p=air(y,x,x+R(70,950),.9);
 p[0][2]=.05;p[p.length-1][2]=.05;
 line(p,tint(grad(skies,y),R(-34,34)),R(1,2.2),R(.14,.53));
}
seed=1277;
for(let i=0;i<79;i++){
 let x=R(6,995),y=R(4,258);
 if(y>200&&r()<.5)continue;
 let d=R(1.05,2.2)+(r()<.13?1.28:0);
 if(d>2.6)dot(x,y,d+3,'#ffead0',.07);
 dot(x,y,d,pick(['#fffada','#ede3d6','#fff2c9','#e9efee']),R(.54,.98))
}
for(let i=0;i<1550;i++){
 let x=R(-170,999),y=R(0,395),w=R(15,315);
 let p=air(y,x,x+w,1.2);
 p[0][2]=.1;p[p.length-1][2]=.1;
 line(p,tint(grad(skies,y),R(-48,48)),R(1,2),R(.03,.23),'paint')
}
// Headlands
function ridge(p,c,f){
 let a=[];
 for(let i=1;i<p.length;i++){
 let [x,y]=p[i-1], [z,v]=p[i],n=Math.ceil((z-x)/3);
 for(let j=0;j<n;j++){
 let t=j/n;
 a.push([ler(x,z,t),ler(y,v,t*t*(3-2*t))+R(-.95,.95)])
 }}
 let l=p[p.length-1][0];
 area(a.concat([[l,395],[-10,395]]),c,f,false);
 for(let i=0;i<50;i++){
 let u=R(0,.94),h=R(.06,.4);
 let b=a.filter(q=>q[0]>l*u&&q[0]<l*(u+h)).map(q=>[q[0],ler(q[1],395,.12+.85*i/50),R(.4,.95)]);
 if(b.length>2){b[0][2]=.1;b[b.length-1][2]=.1;line(b,pick(['#ffc8b0','#37465f','#876779']),R(1,4),.084,'paint');}
 }
}
ridge([[-10,347],[37,337],[73,343],[119,326],[147,336],[174,343],[203,354],[227,353],[256,363],[301,362],[318,368],[345,371],[380,374],[409,385],[448,387],[493,395]],'#966e86',.55);
ridge([[-10,344],[20,348],[49,333],[68,328],[83,330],[109,341],[142,348],[178,356],[211,352],[230,357],[252,367],[278,368],[305,375],[337,377],[366,386],[397,385],[425,391],[461,395]],'#665d78',.75);
ridge([[-10,335],[21,345],[39,351],[64,345],[87,347],[113,360],[148,364],[169,371],[204,369],[236,379],[271,382],[305,388],[358,391],[390,395]],'#37495e',.96);
stripe(396,4,'#ffcfad');stripe(400,5,'#34455b');stripe(400,1.6,'#485d70');stripe(403.5,2,'#ffca9e');

// Water. Set each arc into the hollow just above the next.
seed=19807;
const seas=[[401,[228,164,149]],[446,[216,151,141]],[504,[181,130,118]],[580,[145,105,94]],[675,[113,82,83]],[770,[83,65,79]],[910,[66,52,71]],[1000,[41,36,57]]];
const foam=[[403,[255,204,176]],[504,[245,178,151]],[602,[210,153,128]],[715,[168,125,117]],[826,[143,106,108]],[1000,[102,84,103]]];
for(let y=408;y<1010;y+=3)stripe(y,7,tint(grad(seas,y),R(-5,5)));
wash(579,698,334,290,'#ee8034',1.2,35);
wash(561,680,185,283,'#ffd663',1.4,28);
function glow(x,y){
 let t=(y-403)/600;
 let v=(x-529-t*t*141-15*sin(y/22)-9*sin(y/5))/(70+239*t);
 let h=(y-684)/194;
 return exp(-v*v*1.22-h*h*.83)
}
function shift(p,x,y){return p.map(a=>[a[0]+x,a[1]+y,a[2]])}
function wave(x,y,w,s,t){
 let a=R(.46,.95)*s, b=R(-.18,.18)*s;
 let W=w*R(1.06,1.32);
 const p=[[x-W*.49,y-a+b,R(.18,.61)],[x-W*.26,y-a*R(.04,.5)+b*.46,R(.57,.95)],[x+W*R(-.12,.12),y,1],[x+W*.28,y-a*R(.03,.51)-b*.46,R(.53,.98)],[x+W*.5,y-a-b,R(.18,.61)]];
 let g=glow(x+R(-35,35),y);
 let fire=sat(g*R(.48,1.52)+R(-.18,.08));
 let v=R(-16,14);
 let shadow=mix(grad(seas,y),[12,15,38],.135+.70*sqrt(t));
 shadow=mix(tint(shadow,v),[186,96,29],fire*.89);
 let tip=mix(grad(foam,y),[161,164,176],R(-.5,.45));
 tip=mix(tint(tip,v),[255,165,45],fire*1.59);
 tip=mix(tip,[255,235,141],sat((fire-.53)*2));
 line(p,shadow,s*R(1.13,1.69),R(.56,.87));
 if(r()<.63)line(shift(p,0,s*.13),mix(shadow,[8,12,28],.32),s*R(.26,.75),R(.46,.85));
 let z=shift(p,R(-.06,.06)*w,-R(.49,.89)*s);
 line(z,tip,R(.44,.81)*s,R(.34,.71)+fire*.18);
 if(r()<.53||fire>.24){
 let k=R(.35,.91);
 let q=z.map(e=>[ler(x,e[0],k)+.07*w,e[1]-s*.06,e[2]]);
 line(q,mix(tip,[255,229,173],R(.04,.53)),R(.14,.42)*s,R(.18,.52)+fire*.24,r()<.45?'paint':'plain')
 }
}
for(let y=406;y<1020;){
 let t=(y-403)/600, s=1.53+9.55*t, w=11+43*t;
 for(let x=-w*R(.05,1);x<1000+w;){
 let l=w*R(.7,1.33);
 let h=y+s*(.27*sin(x*.036+y*.18)+.23*sin(x*.074-y*.092)+R(-.16,.16));
 wave(x+l*.5,h,l,s,t);
 x+=l
 }
 y+=s*R(.90,1.15)
}
stripe(404,2,'#ffcfac',.92);

wash(120,902,200,112,'#cd9684',.39);
wash(574,636,205,166,'#ffbb32',.32);

// Windows of reflected sky
seed=6959;
function pool(x,y,w,h,stars){
 const pal=[[-1,[255,190,160]],[-.72,[227,163,156]],[-.41,[179,144,157]],[-.11,[131,128,153]],[.23,[82,101,129]],[.63,[51,72,103]],[1,[22,40,70]]];
 function pt(u,v){return [x+w*(u+.035*v),y+h*(v+.043*sin(3*u)+.035*u)]}
 function lens(d,c,o){
 area(range(40).map(i=>{
 let a=i*Math.PI/20;
 return pt(d*cos(a),sin(a)*d*(1+.058*cos(a)))
 }),c,o)
 }
 oval(x+1,y+h*.25,w*1.07,h*.97,'#12182a',.44)
 lens(1,'#172941',1);
 function band(v,k,s){
 let m=.966*sqrt(1-v*v);
 let u=R(-1,1);
 return range(11).map(i=>{
 let a=(i-5)/5;
 let b=m*(a*k+(1-k)*u);
 let p=pt(b,v+(.035+.029*sin(17*v))*(.5-b*b)+R(-s,s));
 return [p[0],p[1],Math.min(1,1.2-.77*pow(a,4)+R(-.18,.1))]
 })
 }
 for(let v=-.94;v<.97;v+=.94/h){
 let p=band(v,1,.019);
 line(p,tint(grad(pal,v),R(-5,5)),2.9,.98)
 }
 for(let i=0;i<3*h+10;i++){
 let v=R(-.96,.94);
 line(band(v,R(.28,1),.012),tint(grad(pal,v),R(-27,28)),R(1,2.9),R(.26,.8),i%3?'paint':'plain')
 }
 for(let i=0;i<stars;i++){
 let a=pt(R(-.71,.7),R(-.22,.57));
 dot(a[0],a[1],R(1.1,2.45),'#fff5da',R(.64,.95))
 }
}
pool(831,470,44,8,0);
pool(989,542,81,17,0);
pool(148,589,63,14,0);
pool(339,928,101,27,5);
pool(850,877,130,35,7);

// Line of receding floats
seed=172;
for(let y=407;y<695;){
 let t=(y-405)/280;
 let x=203+72*t*t+2*sin(t*8)+R(-2,2);
 let d=(1.07+5.74*pow(t,1.58))*R(.7,1.22);
 let u=x+d*R(-.51,.38);
 area([[u,y-d*.92],[x+d,y+.5],[x+d*.38,y+d*.93],[x-d,y+d*.31]],'#121628',.97,r()>.5);
 if(d>2.7)line([[x-d*.68,y],[u,y-d*.69],[x+d*.66,y]],'#483a41',1,.63)
 y+=R(3.4,5.8)+1.39*d
}
area([[263,689],[271,697],[264,704],[256,699]],'#14182a');
area([[256,706],[263,714],[250,722],[245,716]],'#101226',1,false);
area([[243,727],[251,732],[244,737],[236,734]],'#191725');

// The hull cuts off the amber path in the water
seed=898;
function shadow(x,y,w,h,c,o){
 area(range(68).map(i=>{
 let a=i*Math.PI/34;
 return [x+w*cos(a)*R(.963,1.037),y+h*R(.88,1.08)*sin(a)-9*cos(a)]
 }),c,o)
}
for(let i=0;i<14;i++){
 let t=i/14;
 shadow(512,780,288-t*108,55-28*t,'#100f25',.172)
}
shadow(498,777,222,28,'#070e21',.6);
shadow(470,794,156,22,'#806075',.41);
shadow(463,801,133,17,'#967883',.4);
for(let i=0;i<175;i++){
 let t=R(-1,1),h=sqrt(1-t*t),k=R(-1,1);
 let x=498+t*259,y=780+46*h*k-10*t;
 let w=R(8,49);
 let p=[[x-w,y-3,.06],[x-.35*w,y-1,.69],[x+.21*w,y,1],[x+w,y-3,.05]];
 let c=pick(['#070e21','#070e21','#433248','#0d0f26','#432732']);
 if(x>323&&x<603&&y>786&&y<815)c=pick(['#b28c91','#50384b','#866579','#8d7781']);
 line(p,c,R(1.1,7),R(.24,.51),i%3?'plain':'paint')
}

// A light left burning
seed=1818;
wash(560,601,91,91,'#ffa025',.89,32);
wash(560,601,54,55,'#ffcb44',1.83,30);
// wooden crook
const post=[[534,690],[530,655],[526,627],[523,598],[519,563]];
line(post,'#382124',10);
line(shift(pts(post),.7,0),'#65362a',8);
line(shift(pts(post),2,0),'#955634',4,.9,'paint');
line(shift(pts(post),3.6,0),'#de8a48',1.65,.9);
line(shift(pts(post),-2,0),'#401f21',1.6,.72);
line([[521,564],[541,564],[555,563],[569,563]],'#3b2224',8);
line([[522,564],[547,564],[569,563]],'#83472c',5.3);
line([[522,566],[548,566],[569,565]],'#df8c4b',1.65);
line([[519,574],[523,574],[526,573]],'#301c23',2,.8);
line([[559,566],[560,573]],'#3e2526',2.6);
line([[551,583],[555,576],[560,572],[566,576],[569,583]],'#4d2b23',1.85);
area([[549,584],[570,584],[572,595],[571,609],[567,615],[551,614],[548,604]],'#8c4726');
area([[550,584],[569,584],[571,596],[570,608],[567,614],[552,613],[549,606]],'#ffae19');
oval(560,599,9,16,'#ffda2a');
oval(560,599,7,14,'#fff275');
oval(560,599,5,12,'#ffffdc');
line([[559,588],[558,596],[559,608]],'#ffffff',4,.97);
line([[550,588],[549,600],[551,610]],'#ffe056',1.4,.95);
line([[569,589],[570,596],[569,609]],'#fff66b',1.6);
area([[546,585],[549,581],[554,580],[556,576],[563,576],[566,580],[571,581],[574,585],[567,586],[553,586]],'#47251d');
line([[549,584],[559,583],[572,584]],'#b86329',1.7);
line([[553,581],[561,580],[566,581]],'#ed9941',1.2,.74);
area([[548,614],[551,611],[569,611],[572,614],[570,618],[550,618]],'#56291d');
line([[550,613],[560,614],[571,613]],'#dc7623',2);
line([[552,612],[560,613],[568,612]],'#ffda3d',1.5);
wash(560,599,40,40,'#ffbf27',.62);
oval(560,599,4.75,11,'#fffef3');

// Planks laid between fair curves
seed=673;
const lip=[[271,676],[301,681],[364,688],[431,690],[505,687],[572,677],[631,662],[671,647],[689,639]];
const gun=[[284,682],[312,687],[368,693],[432,695],[504,692],[571,683],[629,668],[668,654],[683,646]];
const seam=[[305,719],[334,724],[382,730],[439,732],[504,729],[560,721],[613,705],[650,690],[669,680]];
const chine=[[327,758],[353,762],[396,765],[445,766],[498,762],[547,755],[590,744],[624,732],[645,719]];
const keel=[[341,776],[364,782],[403,787],[445,788],[494,784],[541,775],[583,764],[615,748],[638,728]];
function fit(a,t){
 let n=a.length-1, j=Math.min(n-1,floor(t*n)),u=t*n-j;
 let v=a[Math.max(0,j-1)],b=a[j],c=a[j+1],d=a[Math.min(n,j+2)];
 return b.map((x,i)=>x+u*.5*(c[i]-v[i]+u*(2*v[i]-5*x+4*c[i]-d[i]+u*(3*x-3*c[i]+d[i]-v[i]))))
}
function slat(a,b,q,l,h,d,taper){
 let n=Math.max(4,Math.ceil((h-l)*40));
 let p=[];
 for(let i=0;i<=n;i++){
 let t=i/n,f=ler(l,h,t),v=fit(a,f),z=fit(b,f);
 let x=ler(v[0],z[0],q),y=ler(v[1],z[1],q);
 let m=taper?(.12+.87*pow(sin(t*Math.PI),.53)):1;
 p.push([x+R(-d,d)*.5,y+R(-d,d),m*R(.82,1)])
 }
 return p
}
function board(a,b,c){
 let p=slat(a,b,0,0,1,.12,false),q=slat(a,b,1,0,1,.13,false);
 area(p.concat(q.reverse()),c,1,false)
}
function grain(a,b,c,n,size,op){
 for(let i=0;i<n;i++){
 let q=R(.02,.98),l=R(0,.91),h=Math.min(1,l+R(.07,.66));
 let col=pick(c);
 let p=slat(a,b,q,l,h,R(.17,.87),true);
 line(p,col,R(.8,size),R(.1,op),i%3?'paint':'plain')
 }
}
function rail(a,b,q,c,w,o=1){
 line(slat(a,b,q,0,1,.34,false),c,w,o);
}
const blue1=['#123548','#3d6766','#607e75','#081d32','#162944','#3d6b72','#74a196'];
const red1=['#893832','#491e28','#ab5041','#5a2427','#b4482b','#db6733'];
board(gun,seam,'#26515a');
board(seam,chine,'#133649');
board(chine,keel,'#873630');
// tinted washes rising up the bow
for(let i=0;i<22;i++){
 let q=i/22;
 line(slat(gun,seam,q,.21,1,.35,false),mix([99,140,128],[64,111,108],q),4,.38);
 line(slat(gun,seam,q,.55,1,.31,false),'#b8baa4',3,.27);
 line(slat(seam,chine,q,.43,1,.35,false),mix([59,90,94],[30,63,73],q),4,.4);
 line(slat(chine,keel,q,0,1,.43,false),mix([95,30,25],[168,61,39],q),2.2,.74)
}
for(let i=0;i<19;i++){
 let l=R(.48,.72);
 line(slat(gun,seam,R(.23,.91),l,R(.79,1),.46,true),pick(['#d6d1a6','#839c86','#b9bc97']),R(1,4),R(.19,.48),'paint')
}
grain(gun,seam,blue1,108,6,.63);
grain(seam,chine,blue1,124,6,.54);
grain(chine,keel,red1,81,4,.62);
// caulking
rail(gun,seam,.17,'#112434',5,.83);
rail(gun,seam,.39,'#152c36',2,.68);
rail(gun,seam,.46,'#84aca0',1.7,.42);
rail(gun,seam,.73,'#263d42',2.2,.88);
rail(gun,seam,.81,'#6d918c',1.6,.52);
rail(gun,seam,.96,'#0b1d32',9);
rail(seam,chine,.019,'#102032',6);
rail(seam,chine,.146,'#78958b',1.9,.5);
rail(seam,chine,.44,'#0a1c2c',3,.77);
rail(seam,chine,.51,'#517273',1.85,.68);
rail(seam,chine,.83,'#0d2330',1.8,.87);
rail(seam,chine,.965,'#0c1b2f',4);
rail(chine,keel,.10,'#531e21',3.4);
rail(chine,keel,.46,'#451c22',1.5);
rail(chine,keel,.58,'#e06535',1.6,.62);
rail(chine,keel,.84,'#671b1b',3);
rail(chine,keel,1,'#351824',4);
grain(gun,seam,blue1,55,3,.48);
grain(seam,chine,blue1,49,3,.51);
grain(chine,keel,red1,53,3,.53);
// stems
line([[284,682],[305,718],[326,757],[341,776]],'#1d202a',4.5);
line([[289,687],[308,719],[328,756]],'#427078',2.7,.9);
line([[327,759],[342,776],[355,779,.2]],'#973929',3.5);
line([[684,645],[669,681],[645,719],[637,730],[619,746]],'#192336',4.5);
line([[680,650],[666,682],[643,719]],'#557573',2.1);
line([[646,718],[635,733],[616,746],[593,759,.1]],'#702721',3.8);
line([[681,650],[666,657],[643,669],[615,678,.05]],'#ebbf7c',2.3,.7);
// the bright gunwale
function rim(d,c,w,o=1,l=0,h=1,b='plain'){
 let p=slat(lip,lip,0,l,h,.31,false);
 for(let i=0;i<p.length;i++){
 let t=ler(l,h,i/(p.length-1));
 p[i][1]+=d;
 p[i][2]*=t>.94?(.35+.65*(1-t)/.06):1
 }
 line(p,c,w,o,b)
}
rim(5.7,'#3e2a27',10);
rim(2.7,'#b88854',11);
rim(.4,'#f8d48b',12);
rim(-2.1,'#fff3bb',9);
rim(-4.6,'#fff8d2',3.6);
rim(2.7,'#fff7ce',3.3);
rim(4.9,'#91684a',1.65,.81,.04,.99);
rim(6.5,'#f4cf8d',1.86,.88,.05,.97);
for(let i=0;i<45;i++){
 let l=R(.01,.91);
 rim(R(-5.9,4),pick(['#fffddd','#fffcef','#fbd17a','#d69347']),R(1,2.5),R(.13,.54),l,Math.min(1,l+R(.07,.47)),'paint')
}
rim(-1.6,'#fffce2',4.6,.77,.30,.97);
rim(-3.8,'#fffce9',1.9);

for(let i=0;i<31;i++){
 let q=R(.18,.85),l=R(.47,.91);
 let p=slat(gun,seam,q,l,Math.min(1,l+R(.04,.42)),.28,true);
 line(p,pick(['#c5b985','#a8be9c','#f2d087','#578888']),R(1.0,2.9),R(.21,.48),'paint')
}
line([[532,689,.1],[563,685],[600,677],[652,661,.1]],'#f1c783',2.2,.68);
line([[439,734,.06],[509,728],[581,715],[640,694,.1]],'#0a1b31',3,.93);

// Cable. The fine strands turn about its centre line.
seed=195;
const cable=[[278,679],[267,694],[250,709],[235,731],[226,756],[217,778],[200,795],[178,804],[156,812],[137,825],[127,843],[122,862],[113,882]];
function cord(offset,phase,height){
 return range(139).map(i=>{
 let t=i/138;
 let [x,y]=fit(cable,t);
 let u=fit(cable,Math.max(0,t-.003)),v=fit(cable,Math.min(1,t+.003));
 let a=Math.atan2(v[1]-u[1],v[0]-u[0]),d=offset+height*sin(i*.94+phase);
 return [x+d*sin(a)+R(-.2,.2),y-d*cos(a)+R(-.2,.2),R(.82,1)]
 })
}
line(shift(cord(0,0,0),2,2),'#181321',11,.83);
line(cord(0,0,0),'#846244',10);
line(cord(0,0,0),'#e5c696',8.7);
line(cord(-2.7,0,0),'#fff0c7',1.9);
line(cord(2.7,0,0),'#a97b5a',2.1);
line(cord(0,0,2.76),'#885b3c',1.56,.84);
line(cord(0,.69,2.82),'#ffedbe',1.76);
line(cord(-.83,0,.74),'#fff5d8',1.6,.86);
line(cord(2.3,1,.94),'#f9ddad',1.46,.85);
line(cord(-3.6,.4,.53),'#fff0c0',1.3);
function lash(p){
 line(p,'#775436',5.6);
 line(p,'#dcc08d',4);
 line(shift(pts(p),-.6,-.5),'#fff3ce',1.45)
}
lash([[278,670],[280,674],[277,681],[274,684]]);
lash([[283,670],[284,676],[281,682],[277,685]]);
lash([[271,683],[277,686],[281,684]]);
lash([[269,686],[273,689],[278,689]]);
// iron anchor
const iron='#070c1b';
line([[109,885],[92,909],[74,932]],iron,8.7);
line([[89,884],[105,896],[121,908]],iron,7.3);
line([[62,896],[61,911],[66,923],[76,933],[88,939],[103,940],[116,935]],iron,9);
area([[52,905],[64,884],[73,906],[63,901]],iron,1,false);
area([[104,930],[125,928],[115,948],[113,938]],iron,1,false);
line([[61,900],[61,912],[68,925],[79,934],[96,939],[109,937]],'#162239',2.3,.96);
line([[89,882],[106,895],[122,907]],'#303045',1.45,.81);
line([[104,890],[90,909],[74,929]],'#1c263c',2);
line([[72,930],[69,936]],iron,7);
line(range(19).map(i=>[112+8*cos(i*Math.PI/9),882+8*sin(i*Math.PI/9)]),iron,5);
lash([[111,877],[114,873],[118,871],[121,873]]);
lash([[110,880],[108,875],[112,871],[116,870]]);

// Broken light
seed=2395;
wash(563,805,59,36,'#ff9418',.49);
for(let j=0;j<10;j++){
 let y=781+6.37*j+R(-1.75,1.75),x=560+R(-10,10);
 let w=R(6,23)*(j>6?.5:1);
 let p=[[x-w,y-.77,R(.22,.63)],[x-w*.62,y,.77],[x,y+.38,1],[x+w*.48,y,.88],[x+w,y-R(.1,1.7),.36]];
 line(p,'#ee6707',R(3.2,6.9),.83);
 line(p,'#ffb100',R(2,4.5),.93);
 if(j<7||r()<.43)line(p.map(q=>[ler(x,q[0],.69),q[1]-.37,q[2]]),'#fff67d',R(1.7,3.7));
 if(j%3)line([[x+w,y+2],[x+w+R(3,9),y+1,.3]],'#ffad13',2);
}

line([[528,798,.2],[535,798.4],[540,798,.3]],'#ffc527',2.3);
line([[581,791,.6],[586,791],[590,790,.2]],'#ffae1e',2);
line([[559,845,.4],[568,845],[573,844,.4]],'#ff9517',2.8);
