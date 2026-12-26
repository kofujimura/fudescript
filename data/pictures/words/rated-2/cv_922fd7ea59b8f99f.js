// The Night Ferry
const pi=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, abs=Math.abs;
let seed=733;
function rand(a=0,b=1){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
function pick(a){return a[Math.floor(rand(0,a.length))]}
function mix(a,b,t){let out='#';t=Math.max(0,Math.min(1,t));
for(let i=1;i<7;i+=2){let x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
out+=(256+Math.round(x+(y-x)*t)).toString(16).slice(1)}
return out}
function pal(cols,u){let i=1;while(i<cols.length-1 && cols[i][0]<u)i++;return mix(cols[i-1][1],cols[i][1],(u-cols[i-1][0])/(cols[i][0]-cols[i-1][0]))}
function pts(p){return p.map(a=>[a[0],a[1],a.length>2?a[2]:1])}
function F(p,c,o=1,b='plain'){draw(fill({brush:b,points:pts(p),color:c,opacity:o,curve:false}))}
function L(p,c,w=1,o=1,b='plain'){draw(stroke({brush:b,points:pts(p),color:c,width:w,opacity:o,curve:false}))}
function dot(x,y,r,c,o=1){L([[x,y]],c,Math.max(1,2*r),o)}
function rect(x,y,w,h,c,o=1,b='plain'){F([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,o,b)}
function ellipse(x,y,w,h,a=0,n=60){return range(n).map(i=>{let u=w*cos(i*2*pi/n),v=h*sin(i*2*pi/n);return [x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]})}
function E(x,y,w,h,c,o=1,a=0){F(ellipse(x,y,w,h,a,32),c,o)}
function path(p,n=24){
 let res=[p[0]],x=p[0][0],y=p[0][1]
 for(let i=1;i<p.length;i++){
 let b=p[i],l=b.length;
 if(l==2)res.push(b)
 else for(let j=1;j<=n;j++){let t=j/n,q=1-t;
 if(l==4)res.push([q*q*x+2*q*t*b[0]+t*t*b[2],q*q*y+2*q*t*b[1]+t*t*b[3]])
 else res.push([q*q*q*x+3*q*q*t*b[0]+3*q*t*t*b[2]+t*t*t*b[4],q*q*q*y+3*q*q*t*b[1]+3*q*t*t*b[3]+t*t*t*b[5]])}
 x=b[l-2];y=b[l-1]}
 return res}
function P(p,c,o=1){F(path(p),c,o)}
function S(p,c,w=1,o=1){L(path(p),c,w,o)}
function taper(p,c,w=1,o=1,start=0,end=0){let r=path(p);L(r.map((a,i)=>{let t=i/(r.length-1);return [a[0],a[1],Math.min(1,start*(1-t)+end*t+sin(pi*t))]}),c,w,o)}

function glow(x,y,r,c,o=1){for(let i=25;i>0;i--)dot(x,y,r*i/25,c,o*(1-i/28)*.19)}
const cream='#fff4c9',white='#fffde0',gold='#ffbc65',ink='#081932',night='#08132b';
function star(x,y,r,c=cream,a=1){let p=[];for(let i=0;i<8;i++){
let u=i*pi/4,k=i%2==0?1:.16;p.push([x+r*k*cos(u)*.74,y+r*k*sin(u)])}
F(p,c,a);dot(x,y,r*.14,white,a)}
function roc(x,y,rx,ry,n=28,z=.15){return range(n).map(i=>{let t=i*2*pi/n,s=rand(1-z,1+z);return [x+rx*s*cos(t),y+ry*s*sin(t)]})}
function grad(y0,y1,cols){for(let y=y0;y<y1;y+=2)rect(-1,y,1002,2.5,pal(cols,y))}


// Twilight
grad(-2,1002,[[0,'#090f32'],[125,'#112b5b'],[330,'#075981'],[460,'#148e9e'],[553,'#7bc6bb'],[621,'#ffde9d'],[736,'#ff835e'],[1002,ink]])
const mx=331,my=280,mr=178;
for(let i=60;i>0;i--)dot(mx,my,184+5*i,'#1bb1d4',.004)
for(let i=55;i>0;i--)dot(mx,my,179+2.8*i,'#ffcd67',.009)
for(let i=22;i>0;i--)dot(mx,my,178+i*1.05,'#ffe18e',.038)
for(let i=0;i<760;i++){
 let x=rand(0,1000),y=rand(0,555),r=.44+rand()**5*1.35;
 if((x-mx)**2+(y-my)**2<(mr+4)**2)continue;
 dot(x,y,r,pick([white,cream,'#85faff',gold]),rand(.28,1))
}
for(let p of [[62,213,9],[548,73,10],[904,75,6],[139,85,5],[618,247,8],[703,114,5],[946,365,10],[32,391,5],[678,314,6],[272,39,6],[470,119,5],[725,472,7]]){
 glow(p[0],p[1],p[2]*3,gold,.42);star(p[0],p[1],p[2])
}
function meteor(x,y,w,h,r){
 taper([[x,y],[x+w*.25,y-h*.36,x+w*.55,y-h*.69,x+w,y-h]],cream,r,.84,1,0)
 glow(x,y,r*12,gold,.6);star(x,y,r*3.4)
}
meteor(575,176,300,182,2.1);meteor(625,188,133,79,1.1);meteor(46,133,220,167,1.5)
function arc(x,y,r,a,b){return range(101).map(i=>{let t=a+(b-a)*i/100;return [x+r*cos(t),y+r*sin(t)]})}
L(arc(mx,my,201,2.9,6.46),cream,1,.56)
L(arc(mx,my,208,3.26,4.43),cream,1,.36)
L(arc(mx,my,208,4.98,5.61),cream,1,.36)
for(let i=0;i<33;i++){
 let t=pi+i*pi/32,x=mx+201*cos(t),y=my+201*sin(t);
 if(i%8==0)star(x,y,8)
 else if(i%4==0)dot(x,y,2.6,cream)
 else dot(x,y,1,cream,.72)
}
// The great lantern
dot(mx,my,mr+1,white)
for(let i=60;i>0;i--)dot(mx,my+(60-i)*.99,mr*i/60,mix('#ffcd71','#fffbd2',Math.min(1,(60-i)/24)))
dot(mx,my-5,mr-6,'#fff8cb',.74)
for(let i=0;i<63;i++){
 let a=rand(0,pi*2),r=mr*rand(.53,.95),x=mx+r*cos(a),y=my+r*sin(a),w=rand(2,Math.min(mr-r,28))
 F(roc(x,y,w,w*rand(.65,1.28)),gold,rand(.035,.145))
 for(let j=0;j<5;j++)dot(x+rand(-w,w),y+rand(-w,w),rand(.5,5),gold,.117)
}


// Cloudbanks
seed=3413
function wisp(x,y,w,h,c,o=1,tilt=0){
 let a=[[x,y],[x+w*.26,y-h*.03+tilt*.26,x+w*.48,y-h*1.17+tilt*.48,x+w*.68,y-h*.65+tilt*.68],[x+w*.81,y-h*.36+tilt*.81,x+w*.88,y-h*.08+tilt*.88,x+w,y+tilt],[x+w*.27,y+h*.3+tilt*.27,x,y]]
 P(a,c,o)
}
for(let p of [[-140,167,274,6,7],[-73,239,197,11,6],[0,369,134,5,7],[482,285,210,4,-8],[911,322,201,12,-21],[508,304,265,6,-8],[-72,398,165,3,4]]){
 for(let i=0;i<6;i++){
 let x=p[0],y=p[1],w=p[2],h=p[3]
 wisp(x+rand(-.3,.3)*w,y+rand(-1.5,1.5)*h,w*rand(.45,1.15),i==0?h:rand(.1,.48)*h,pick([cream,'#8ef2eb']),rand(.12,.3),p[4])
 }
}
for(let i=0;i<76;i++){
 let x=rand(-100,1000),y=rand(525,705),s=rand(.2,1)
 wisp(x,y,rand(40,238),s**3*9+1,pick([cream,'#ff9f76',white]),rand(.3,.82),rand(-2,2))
}
function bank(mounds,light,lit,mid,shadow,dir){
 let a=[];
 for(let q of mounds){let x=q[0],y=q[1],w=q[2],h=q[3];a.push(q)
 for(let j=0;j<12;j++){
 let t=rand(-3.14,-.04),r=rand(.06,.32)
 a.push([x+cos(t)*w*.90,y+sin(t)*h*.90,w*r,h*r*rand(.45,1.35)])
 }}
 for(let k=0;k<4;k++){
 let c=[light,lit,mid,shadow][k]
 for(let q of a){
 let x=q[0],y=q[1],w=q[2],h=q[3],z=Math.min(57,h)+6
 let u=x+z*[0,.045,.18,.36][k]*dir,v=y+z*[0,.11,.39,.66][k]
 E(u,v,w*(1-k*.03),h,c)
 if(w>19)E(u,v+h*.38,w*1.08,h*.65,c)
 }
 }
 for(let q of mounds){
 let x=q[0],y=q[1],w=q[2],h=q[3]
 for(let i=0;i<9;i++){
 let u=rand(-.96,.96),v=rand(-.54,.5),z=x+u*w
 wisp(z-w*.25,y+v*h,w*rand(.22,1.57),rand(1,4),pick([lit,shadow,mid]),rand(.2,.62))
 }
 for(let i=0;i<3;i++){let u=rand(-1.2,-.3);wisp(x+w*u,y+h*rand(-.34,.47),w*rand(.72,2.6),rand(.9,3),light,rand(.26,.81))}
 }
}
let c0='#ffedac',c1='#ffbe76',c2='#ff8a6b',c3='#dc666f',c4='#935277',c5='#563f6b'
bank([[-23,549,93,102],[58,551,61,56],[113,581,54,44],[158,568,41,17],[144,597,74,29],[219,620,48,18],[260,633,70,7]],cream,c0,c1,c2,-1)
bank([[1013,558,92,109],[926,548,46,53],[881,562,42,40],[863,584,72,32],[798,599,49,15],[835,614,95,23],[697,641,79,15],[655,646,106,7]],cream,c0,c1,c2,1)
bank([[1012,578,80,65],[950,615,92,59],[876,638,103,43],[784,641,50,32],[711,654,83,27],[652,675,90,31],[552,672,57,13],[551,683,113,11]],c0,c1,c2,c3,1)
bank([[-8,594,93,73],[82,622,82,49],[138,627,53,32],[202,642,38,21],[244,657,63,21],[317,680,89,22],[413,688,82,11]],c0,c1,c2,c3,-1)
bank([[-10,683,95,92],[79,672,66,54],[137,694,75,48],[215,692,62,25],[277,710,76,23]],c1,c2,c4,c5,-1)
bank([[1017,649,99,87],[921,676,88,59],[863,694,95,29],[756,712,158,27]],c1,c2,c4,c5,1)
for(let p of [[39,468,146,10],[25,476,123,7],[144,534,91,8],[255,629,160,6],[785,529,145,10],[902,442,200,15],[859,487,93,7],[421,646,77,5]]){
 let x=p[0],y=p[1],w=p[2],h=p[3]
 wisp(x,y,w,h,c0,.93)
 wisp(x+w*.1,y+h*.25,w*.79,h*.67,c1,.9)
 wisp(x-w*.17,y+h*.64,w*.8,1.8,cream,.83)
}


// Great traveller
seed=5432;
const deep='#091a36',black='#050e21',teal='#14768a',seafoam='#62dacc',ice='#c5f4d5';
function between(a,b,t){return a.map((q,i)=>[q[0]*(1-t)+b[i][0]*t,q[1]*(1-t)+b[i][1]*t])}
function ribbon(a,b,colors,n=45){F(a.concat(b.slice().reverse()),colors[0][1])
 for(let i=1;i<=n;i++){let z=i/n;
 F(between(a,b,(i-1)/n).concat(between(a,b,Math.min(1,z+.027)).reverse()),pal(colors,z))}}
function scatter(a,b,n,c,w,h,angle=0){
 for(let i=0;i<n;i++){let j=Math.floor(rand(0,a.length)),t=rand(),s=rand()**3+.18;
 E(a[j][0]*(1-t)+b[j][0]*t,a[j][1]*(1-t)+b[j][1]*t,w*s,h*s,pick(c),rand(.12,.73),angle+rand(-.25,.25))}
}
// far flipper
P([[355,433],[414,468,425,528,376,565],[336,590,305,579,278,592],[270,596,268,592,277,585],[314,558,327,531,329,471]],deep)
P([[339,498],[339,540,302,566,274,590],[307,578,367,576,386,528],[364,549,350,545,351,534]],'#155377')
P([[334,531],[316,568,288,570,274,590],[312,564,336,579,363,541],[347,555,333,551,334,531]],'#2c9fab')
taper([[340,496],[339,547,300,564,274,590]],ice,3)
for(let i=0;i<4;i++){let x=378+i*5;taper([[x,508],[x-3,562,328+i*7,577,275,591]],'#387698',1,.87)}
taper([[399,537],[368,590,278,582,274,593]],gold,2)
for(let i=0;i<64;i++){
 let t=rand();E(294+t*61+rand(-7,7),578-t*32+rand(-7,6),rand(.63,3.4),rand(.4,1.5),pick([teal,ice,deep]),rand(.35,1),-.57)
}
// the two flukes
const far=[[805,347],[792,335,775,317,745,304],[694,281,689,217,644,196],[634,190,644,188,658,189],[716,191,776,212,799,254],[805,265,807,281,813,282],[817,282,817,268,827,246],[857,185,915,169,951,119],[956,112,959,119,957,133],[951,198,932,237,902,264],[883,279,860,288,851,302],[838,323,835,346,815,361]]
P(far,deep)
P([[837,326],[864,274,898,298,934,212],[951,178,951,144,957,126],[940,212,854,248,837,326]],deep)
P([[643,191],[740,200,776,231,802,289],[789,278,750,250,724,247],[738,260,737,272,766,293],[704,272,707,218,643,191]],'#175374')
P([[644,191],[703,196,761,221,777,245],[735,219,697,226,644,191]],'#23839a')
taper([[639,191],[665,183,790,210,802,269]],seafoam,4)
P([[815,319],[855,209,924,214,955,122],[941,222,895,241,851,288]],'#236184')
P([[830,290],[861,216,928,205,955,122],[942,212,896,242,856,264]],'#399da7')
P([[830,292],[859,252,893,239,907,230],[938,209,951,167,955,122],[944,226,905,243,865,265],[849,272,845,290,830,292]],ice)
taper([[827,256],[847,208,942,169,955,119]],'#2d8193',5)
for(let j=0;j<9;j++){
 let q=j*3;taper([[826+q,319-q],[841+q,256-q,919,265-q,949,159]],deep,rand(1,2),.45)
}
P([[831,327],[857,263,909,284,946,180],[930,256,858,268,831,327]],'#1b5471')
taper([[845,309],[857,282,895,288,924,236],[951,191,951,157,957,133]],'#102744',6)
taper([[842,321],[857,275,894,293,926,227],[945,195,952,155,957,133]],deep,4)
taper([[851,302],[860,288,883,279,902,264],[932,237,951,198,957,133]],gold,1.5)
taper([[844,307],[865,276,890,280,919,237],[945,197,951,164,957,126]],'#3a8194',2)
taper([[644,190],[680,188,745,198,781,233]],ice,1.7)
taper([[644,196],[689,217,694,281,745,304]],seafoam,1.8)
for(let j=0;j<44;j++){let t=rand();E(720+t*57+rand(-10,10),230+t*43+rand(-12,10),rand(1,4),rand(.5,2),seafoam,rand(.2,.6),.6)}
P([[789,342],[796,315,815,283,839,269],[811,313,837,299,853,267],[848,297,819,339,803,341]],deep)
// dorsal fin
P([[561,329],[625,365,648,345,677,352],[688,355,685,359,679,359],[664,362,659,374,670,385],[590,366]],deep)
taper([[581,340],[629,361,665,342,684,356]],seafoam,2)
// body
let back=path([[98,295],[104,262,175,246,250,244],[353,240,436,260,532,315],[608,358,692,397,757,362],[787,346,799,315,809,286]])
let belly=path([[98,295],[107,348,170,410,246,454],[338,507,449,534,563,497],[638,473,716,447,779,401],[828,366,840,317,849,292]])
let flank=path([[98,295],[142,310,243,354,316,387],[392,420,464,390,558,406],[625,417,696,430,771,388],[806,368,819,320,829,289]])
ribbon(back,belly,[[0,'#48b5bd'],[.055,'#166488'],[.23,'#11365b'],[.44,'#0a2346'],[.72,'#06152d'],[.94,'#1f5770'],[1,'#4a9ea6']],72)
P([[753,364],[789,342,790,295,726,267],[777,274,797,316,810,300],[844,259,920,222,943,166],[915,247,849,245,828,322],[815,357,757,389,722,390]],deep,.84)
taper([[904,224],[844,255,828,291,814,327],[795,372,744,399,694,398]],'#225374',8,.85)
taper([[811,302],[782,272,763,249,717,231]],'#33899a',4,.68)
taper([[779,332],[806,298,766,299,713,220]],'#102849',7)
taper([[813,292],[844,218,913,220,951,129]],'#114465',10)
taper([[843,268],[863,229,932,226,955,119]],seafoam,2)
taper([[840,304],[863,256,912,270,945,180]],seafoam,3)
for(let j=0;j<71;j++){let t=rand();E(846+t*81+rand(-8,6),256-t*54+rand(-16,11),rand(1,5),rand(.5,2),pick([ice,teal,deep]),rand(.3,.84),-.67)}

let bib=path([[98,295],[146,341,254,374,321,403],[374,448,443,421,539,441],[643,462,718,428,773,395],[819,365,833,320,849,292]])
ribbon(bib,belly,[[0,'#35728b'],[.12,'#9bccc0'],[.24,'#cde8cc'],[.55,'#80bfbb'],[.87,'#5296ab'],[1,'#f7c686']],44)
// twist
P([[776,355],[797,333,803,303,782,280],[810,303,819,285,835,269],[811,305,840,290,859,257],[831,300,812,348,780,364]],deep)
taper([[730,373],[834,362,763,285,864,245]],'#0a203d',9)
taper([[735,397],[810,382,813,337,829,295],[844,254,891,239,921,212]],'#215570',5)
taper([[744,395],[805,381,812,324,823,301],[854,235,921,247,953,130]],'#318a95',1.6)
taper([[787,353],[830,307,766,283,739,245]],'#1e4565',3)
taper([[790,324],[793,281,731,297,691,227]],'#215e77',3)
for(let i=0;i<55;i++){let t=rand(); E(719+t*65+rand(-8,6),241+46*t+rand(-20,11),rand(.7,4),rand(.5,1.7),pick([teal,ice,deep]),rand(.2,.82),.59)}
// grooves
for(let i=0;i<10;i++){
 let line=between(bib,belly,(i+.58)/10)
 
 L(line.map((a,j)=>[a[0],a[1],Math.min(1,(j/(7+i*1.9))**2,Math.max(0,(line.length-j-21-i*.6)/23))]),deep,2.45,.87)
 L(line.map((a,j)=>[a[0],a[1]+1.7,Math.min(1,j/(7+i*2),Math.max(0,(line.length-j-21-i*.6)/23))]),cream,1.2,.63)
}
taper([[783,398],[840,351,829,307,875,280]],gold,3)
taper([[788,394],[831,356,840,300,887,275]],cream,1.6)
L(belly.slice(0,92),gold,4,.61)
L(belly.slice(0,92),cream,2,.76)


// Cool broken light along the spine
seed=481
let a1=back.slice(0,75),a2=belly.slice(0,75)
for(let i=0;i<39;i++){
 let j=Math.floor(rand(2,64)), a=rand(.054,.33);
 let q=between(a1,a2,a).slice(j,j+Math.floor(rand(4,14)))
 let r=q.map((p,k)=>[p[0],p[1]+rand(-.9,.9),Math.max(.04,sin(k*pi/(q.length-1)))])
 L(r,pick([teal,deep,'#40cacc','#458e9e']),rand(1,5),rand(.12,.65))
}
scatter(between(a1,a2,.025),between(a1,a2,.26),540,[ice,'#269fa9',teal,'#2671a1',deep],3.7,1.5,.04)
scatter(between(a1,a2,.17),between(a1,a2,.48),275,[teal,'#2e789b',deep,deep,'#4fb8bc'],2.4,1.1,.22)
L(a1.map((q,i)=>[q[0],q[1],Math.min(1,(75-i)/49)]),ice,2.5)
taper([[98,293],[127,221,393,225,533,317]],white,3.5)
taper([[209,248],[358,241,440,269,514,309]],cream,1.8)
taper([[138,284],[199,269,312,245,416,289]],seafoam,2,.64)
taper([[237,276],[331,256,399,276,476,318]],seafoam,1,.45)
taper([[313,315],[367,294,426,310,489,342]],'#27567a',3,.5)
taper([[436,299],[550,353,569,394,704,398]],teal,2.2,.66)
taper([[414,385],[487,347,563,436,709,417]],'#184561',6,.5)
taper([[381,382],[490,335,544,415,653,410]],'#266084',1.4,.77)
// dimples
for(let row=0;row<3;row++){
 for(let j=0;j<10;j++){
 let t=j/9,x=107+t*(141+row*21)+rand(-6,5),y=287-39*sqrt(t)+row*(9+27*t)+rand(-2,3)+6*t*t;
 let a=-.28+.2*row,w=rand(3.5,8)
 E(x,y,w,w*.69,deep,.87,a);E(x-.7,y-2,w*.87,w*.54,'#257a8b',.83,a)
 E(x-1,y-w*.58,w*.75,w*.24,row==0?cream:seafoam,.87,a)
 }
}
taper([[126,303],[194,310,275,350,326,388]],'#256184',2.4)
taper([[103,295],[158,291,298,366,318,384]],'#368395',1,.77)
taper([[155,329],[217,348,290,372,311,391]],teal,3,.56)
scatter(between(bib,belly,.03).slice(5,72),between(bib,belly,.15).slice(5,72),135,[deep,teal,ice],3.4,1.8,.3)
// A scattering of little galaxies
for(let i=0;i<200;i++){
 let t=rand(),x=175+565*t,y=300+113*t+rand(-22,22)+8*sin(22*t)
 dot(x,y,rand(.42,1.66),pick([seafoam,ice,white]),rand(.26,.86))
}
for(let p of [[211,284,4],[262,326,5],[323,298,6],[453,351,8],[495,364,4],[569,399,6],[656,399,3],[767,379,4],[866,231,4]]){
 glow(p[0],p[1],p[2]*2.8,seafoam,.38);star(p[0],p[1],p[2])
}


// smile
taper([[98,291],[126,340,252,367,309,395],[330,407,318,423,350,433]],black,10,1,1)
taper([[104,311],[164,363,267,378,316,406]],cream,5)
let ex=349,ey=395;

taper([[320,394],[338,367,358,386,382,373]],'#185276',4)
taper([[322,392],[344,362,359,382,381,373]],teal,1.3)
taper([[392,396],[362,390,349,432,327,402]],'#296882',3)
E(ex,ey,19,14,black,1,.12)
E(ex,ey,12,11,gold)
dot(ex-2,ey-1,8.6,black)
taper([[330,389],[343,376,351,380,371,386]],'#3f94a1',2)
dot(ex+5,ey+5,1.6,white)
dot(ex-5,ey-5,2.8,white)

for(let j=0;j<29;j++){let t=rand();E(119+183*t,331+t*68-5*sin(pi*t)+rand(-4,3),rand(.8,3),rand(.4,1.7),teal,.86,.43)}


// Near pectoral
let ftop=path([[405,411],[489,376,531,451,564,480],[618,526,677,516,725,605]])
let fbot=path([[405,411],[421,485,483,541,546,555],[616,571,672,565,725,605]])
let edge=fbot.map((q,i)=>{let f=sin(i*pi/48);return [q[0],q[1]+f*(3.2*cos(i*1.6)+rand(-1.3,1.3))]})
P([[402,415],[424,503,481,535,536,529],[504,485,483,435,402,415]],black,.85)
ribbon(ftop,edge,[[0,'#1f5676'],[.08,'#102e51'],[.48,'#06152e'],[.7,'#123761'],[.88,'#29748a'],[.95,'#93d5c4'],[1,ice]])
P([[378,413],[420,397,484,374,540,460],[459,404,404,439,378,413]],'#0b203e')
taper([[395,412],[491,375,513,441,566,482]],'#337595',2)
taper([[458,426],[536,460,537,520,643,539]],teal,2)
taper([[425,430],[491,427,524,525,604,541]],'#247397',3,.64)
taper([[427,445],[493,477,494,524,552,534]],'#1f8495',1)
taper([[469,469],[510,511,533,544,642,552],[682,556,708,585,724,604]],'#4fceca',2,.82)
taper([[444,484],[528,579,655,528,725,605]],seafoam,3.4)
L(edge.slice(5),cream,2,.9)
scatter(between(ftop,fbot,.61),between(ftop,fbot,.92),192,[ice,teal,deep,seafoam],3.8,1.9,.6)
scatter(between(ftop,fbot,.28),between(ftop,fbot,.62),63,[teal,'#337797',ice],2.8,1.1,.6)
for(let i=8;i<45;i+=4){let q=edge[i];E(q[0],q[1]-2.6,4.5,3,ice,.98,.37);E(q[0],q[1]-1.5,3,1.8,cream)}
P([[387,416],[412,392,456,417,480,441],[429,424,429,461,402,431]],'#0a1f3d')
taper([[372,410],[416,382,462,424,497,447]],'#286180',1.4)
taper([[401,416],[427,418,460,461,468,482]],'#1b4b71',1.8)
taper([[404,421],[412,445,442,485,467,500]],'#2c8095',2.8)
taper([[407,427],[430,464,487,486,528,520]],'#31718d',1.6)
for(let i=0;i<52;i++){let t=rand();E(421+79*t+rand(-8,7),434+t*36+rand(-6,6),rand(.68,2.1),rand(.4,1.1),teal,rand(.26,.74),.53)}
taper([[409,430],[430,488,479,517,512,532]],ice,4)

taper([[429,455],[472,518,513,524,555,542]],ice,1,.83)
taper([[543,511],[599,555,666,550,717,599]],'#267589',1.8)
taper([[567,492],[612,524,678,525,724,604]],'#69bcb9',1.3,.66)
taper([[454,508],[539,579,665,557,724,604]],gold,1.5)
taper([[623,405],[719,433,774,387,807,349]],'#327e98',1,.68)
taper([[492,358],[560,368,623,407,665,407]],'#3b96a6',1,.49)
for(let i=0;i<95;i++){
 let t=rand(),u=t*1.6-1.05
 let x=180+260*t,y=409+106*t+21*sin(t*pi)
 E(x,y-rand(5,17),rand(.5,1.9),rand(.5,1.26),pick([deep,ice,cream]),rand(.16,.56),.38)
}
// Flecks of sunlight
glow(297,244,112,gold,.14)
glow(445,502,79,'#ff9a47',.14)
taper([[110,273],[188,234,343,229,458,279]],cream,2.1)
taper([[153,385],[210,448,313,504,440,514]],gold,2)
taper([[249,455],[336,503,403,511,461,516]],cream,1.2)
for(let p of [[157,257,5],[281,245,6],[489,294,4],[568,337,3],[397,512,5],[624,573,5],[721,229,5],[147,335,3]]){
 glow(p[0],p[1],p[2]*3.2,gold,.32);star(p[0],p[1],p[2])
}
// the wake
seed=54982
for(let j=0;j<189;j++){
 let t=rand(.24,1),u=rand(.1,1),a=belly[Math.floor(t*96)],x=a[0]+rand(-9,9),y=a[1]+2+u*u*79;
 if((x>447&&x<575&&y<565)||(x>559&&x<669&&y<571)||(x>309&&x<405&&y<558))continue
 if(j%26==0){glow(x,y,10,gold,.47);star(x,y,rand(2,4.8),cream)}
 else dot(x,y,rand(.45,1.4),pick([cream,ice,gold]),rand(.38,.91))
}


// The narrows
seed=374516
const hor=776
function rugged(p,rough=.15,small=4){
 let a=[p[0]];
 function sub(x,y,x1,y1){
 let len=Math.abs(x1-x)+Math.abs(y1-y)*.34
 if(len<small){a.push([x1,y1]);return}
 let t=rand(.34,.66),u=x+t*(x1-x),v=y+t*(y1-y)+rand(-1,1)*rough*len;
 sub(x,y,u,v);sub(u,v,x1,y1)
 }
 for(let j=1;j<p.length;j++)sub(p[j-1][0],p[j-1][1],p[j][0],p[j][1])
 return a
}
function ridge(p,c,base=782,r=.13,wood=0){
 let line=rugged(p,r);
 if(wood>0){for(let i=1;i<line.length;i++){
 let q=line[i],w=line[i-1]
 for(let x=w[0];x<q[0];x+=rand(1.5,4)){
 let z=rand(.25,1.2)*wood,y=w[1]+(q[1]-w[1])*(x-w[0])/(q[0]-w[0])
 if(y<base-4)F([[x-z*.28,y+4],[x,y-z],[x+z*.3,y+4]],c)
 }
 }}
 F(line.concat([[p[p.length-1][0],base],[p[0][0],base]]),c)
 return line
}
glow(414,746,170,'#ffdb75',.92)
let r1=ridge([[-5,688],[203,706],[295,682],[332,704],[362,694],[417,731],[502,682],[522,697],[553,670],[639,711],[735,677],[810,699],[1005,661]],'#d97270')
let r2=ridge([[-8,682],[207,707],[340,734],[376,722],[419,749],[479,745],[584,711],[611,730],[687,676],[737,655],[771,686],[972,643],[1010,657]],'#a75067')
let r3=ridge([[-5,677],[111,686],[155,648],[207,684],[237,668],[268,714],[299,702],[338,736],[414,755],[443,773],[490,781]],'#82436b')
ridge([[377,778],[444,752],[467,761],[515,746],[609,725],[660,703],[710,714],[792,666],[1002,703]],'#6e4068')
for(let j=0;j<24;j++){let y=rand(741,788);wisp(rand(180,620),y,rand(65,275),rand(1,9),c1,rand(.06,.31))}
ridge([[-1,594],[84,695],[143,708],[213,735],[289,743],[388,763],[412,780]],'#453664',782,.064,5)
ridge([[458,781],[561,756],[630,747],[689,729],[833,720],[1010,640]],'#34315a',781,.082,6)
// sunset on the ridges
seed=6231
function facet(edge,u,v,c){
 let a=edge.filter(p=>p[0]>=u&&p[0]<=v)
 let first=a[0],last=a[a.length-1]
 let w=last[0]-first[0], h=last[1]-first[1]
 let b=rugged([last,[first[0]+w*.45,first[1]+h*.43+18],first],.123,2)
 F(a.concat(b),c,.44)
 let m=a[Math.floor(a.length*.53)],n=a[Math.floor(a.length*.83)]
 F(rugged([m,n,[m[0]+11,m[1]+8],[m[0]+w*.16,m[1]+16],m],.09,2),c,.31)
 L(a,c,1,.66)
}
facet(r1,433,502,'#ffae7b')
facet(r1,522,553,'#ffbb7e')
facet(r2,687,737,'#ec7973')
facet(r2,642,687,'#ec7973')
facet(r3,155,207,c3)
facet(r3,237,267,'#d96a6b')
facet(r3,299,337,c4)
seed=71837
for(let j=0;j<55;j++){
 let x=rand(85,772),y=749+rand(-44,22)*(1+abs(x-409)/396)
 wisp(x-65,y,rand(44,213),rand(1,7),pick([c1,c2,c4]),rand(.04,.17))
}
glow(408,764,119,gold,.52)
L([[290,775],[532,775]],gold,1,.75)
// water, alternating cool and warm ribbons
grad(hor,1004,[[hor,'#f39b78'],[788,'#cc7271'],[822,'#73496c'],[874,'#2a3c64'],[945,'#102945'],[1004,'#081932']])
function slit(x,y,w,h,c,o=1){
 F([[x-w*.55,y],[x-w*.13,y-h*.58],[x+w*.25,y-h*.43],[x+w*.5,y],[x+w*.05,y+h*.53],[x-w*.3,y+h*.32]],c,o)
}
for(let i=0;i<980;i++){
 let t=rand()**1.4,y=hor+t*228,x=rand(0,1000),h=rand(.4,1.7)+t*2
 let r=rand(7,95)*(t+.61)
 slit(x,y,r,h,pick(t<.15?[cream,'#452e60',c3,c5]:[ink,'#112345','#5f7499','#1490ab','#225679']),rand(.16,.56))
}
for(let i=0;i<455;i++){
 let t=rand()**1.65,y=hor+225*t,x=394+rand(-1,1)*(68+t*157)*rand()
 let w=rand(3,64)*(1+t),h=rand(.32,1.9)*(1+t)
 slit(x,y,w,h,pick(t<.22?[c1,c0,c2,white]:[gold,c2,c2,'#ffa885',c3]),rand(.33,.99)*(1-t*.52))
}
for(let i=0;i<95;i++){
 let t=rand();slit(401+rand(-46,46)*(1+t),hor+180*t,rand(3,44),rand(.6,2.1),cream,rand(.23,.9))
}
for(let i=0;i<19;i++){
 let t=rand(),x=391+rand(-83,97),y=hor+187*t;star(x,y,rand(2,5),cream,rand(.43,.95))
}
ridge([[-4,650],[85,701],[168,746],[201,764],[285,784],[301,790]],'#2b2c56',791,.09,8)
ridge([[531,787],[601,763],[680,750],[763,718],[1004,632]],'#242446',788,.09,9)
for(let j=0;j<72;j++){
 let x=rand(395,657);if(x<525)x-=331;else x+=77
 slit(x,rand(788,803),rand(8,94),rand(.5,2.1),'#1e2448',rand(.3,.9))
}


// Small lights
seed=996644
function pine(x,y,h,w,c,lean=0,rim='#476488'){
 let p=[],n=Math.floor(Math.min(44,h*.29+5))
 for(let d of [-1,1]){
 let a=[]
 for(let i=0;i<n;i++){
 let t=(i+1)/n,k=x+lean*(1-t),v=y-h*(1-.95*t),l=(.14+.86*t**.69)*w*rand(.56,1.23),u=k+l*d
 let leaf=rand(.16,.65)
 if(h<94||i<6)a.push([k+d*l*leaf,v-h*.076],[u-l*.23*d,v-h*.029],[u,v-h*.04],[u-d*l*.22,v-h*.012],[u+l*d*rand(0,.26),v+rand(0,.018)*h],[u-l*.39*d,v-.006*h])
 else {
 let g=k+d*l*leaf, q=u+l*d*rand(0,.26),z=v+rand(0,.018)*h
 a.push([g,v-h*.035],[u-l*.2*d,v-h*.016],[u-d*l*.23,v-h*.032],[u,v-h*.015],[q-l*.39*d,z-h*.012],[q,z],[u-l*.31*d,z-.006*h])
 }
 if(i%2==0&&h>22)L([[u,v-h*.024],[u-l*.4*d,v-h*.042]],rim,rand(1,1.6),rand(.34,.89))
 }
 if(d==1)a.reverse()
 p=p.concat(a)
 }
 F(p.concat([[x+lean,y-h]]),c)
 if(h>94){
 F([[x+lean,y-h*1.05],[x+lean+w*.17,y-h*.87],[x+lean-w*.17,y-h*.85]],c)
 }
 L([[x,y,1],[x+lean,y-h,.2]],c,Math.max(1,h*.038))
}
function grove(x1,x2,y1,y2,n,h,c){
 for(let i=0;i<n;i++){let t=rand(),v=rand(.38,1)*h
 pine(x1+t*(x2-x1),y1+t*(y2-y1),v,rand(.095,.2)*v,c,rand(-.05,.07)*v)}
}
const slate='#192543',dusk='#27355b',violet='#47304d',red='#c13c34',fire='#ff6536',torch='#ff8b30'
function lamp(x,y,w,h){
 let c=pick([gold,cream,torch,'#ffdd6f'])
 rect(x-1,y-1,w+2,h+2,night)
 rect(x,y,w,h,c)
 rect(x,y,.46*w,h,cream,.9)
 if(w>=5)rect(x+w*.49,y,1,h,violet,.86)
 if(h>7)rect(x,y+h*.34,w,1,violet,.86)
}
function home(x,y,s,hue=0){
 let c=pick([slate,dusk,'#323c60','#384269','#563953']),r=pick([red,'#812637','#b53436','#552941',slate])
 if(hue==1){c='#625063';r=red}
 if(hue==2){c=slate;r='#143457'}
 let z=rand(13,22)*s,ht=rand(8,15)*s,w=rand(9,17)*s,a=rand(15,32)*s,v=y-z
 rect(x-w,v,w+1,z,mix(c,gold,hue==1?.58:.19))
 rect(x,v,w+a,z,c)
 F([[x-w,v],[x,v-ht],[x+w,v],[x,v+2]],mix(c,gold,hue==1?.52:.2))
 F([[x,v-ht-2],[x+a,v-ht-2],[x+a+w+3,v+1],[x+w,v+1]],r)
 rect(x+w,v,w*.22+a,2,deep)
 L([[x-w-1,v],[x,v-ht-2],[x+w,v]],ink,2)
 L([[x-w-2,v],[x,v-ht-2],[x+a,v-ht-2]],pick([fire,gold,'#ed6d40']),1.4)
 if(rand()<.69){
 rect(x+a*.8,v-ht-4*s,3*s,9*s,c)
 rect(x+a*.8,v-ht-4*s,1,8*s,gold)
 }
 if(rand()<.6)lamp(x-s*1.3,v-4*s,2.7*s,3.6*s)
 if(rand()<.94)lamp(x-w*.62,v+3*s,4*s,6*s)
 if(rand()<.74)lamp(x+s*2,v+3*s,3*s,6*s)
 for(let i=x+w+4*s;i<x+w+a-4*s;i+=s*9){if(rand()<.76)lamp(i,v+3*s,4*s,6*s)}
 if(rand()<.84)glow(x,v+4*s,13*s,torch,.38)
}
// black hills and a scatter of roofs
ridge([[538,799],[600,782],[709,759],[786,726],[840,716],[930,718],[1010,683]],slate,800,.09)
grove(904,1020,738,689,39,64,slate)
grove(673,834,782,736,32,31,slate)
for(let i=0;i<11;i++){let x=rand(568,792);home(x,800-(x-544)*.231,rand(.41,.69))}
for(let i=0;i<6;i++){let x=rand(910,1004);home(x,743-(x-904)*.25,rand(.68,.95))}
// keeper's lantern
function beacon(x,y){
 let p=[[x-14,y+16],[x+14,y+16],[x+25,y+116],[x-25,y+116]]
 F(p,ink)
 function band(v,z,redband){
 let w=13+(v-16)*.104,q=13+(z-16)*.104;
 let a=redband?['#ff9343','#d83f31','#8b2942','#511d3d']:['#ffe7a6','#efa372','#956375','#493e61']
 let s=[-1,-.53,.04,.53,1]
 for(let i=0;i<4;i++){
 F([[x+s[i]*w,y+v],[x+s[i+1]*w+.6,y+v],[x+s[i+1]*q+.6,y+z+.5],[x+s[i]*q,y+z+.5]],a[i])
 }
 }
 band(17,39,false);band(39,61,true);band(61,84,false);band(84,106,true);band(106,119,false)
 for(let d of [30,71,115]){
 rect(x-6,y+d-5,7,12,ink)
 rect(x-5,y+d-4,3,8,d==71?cream:torch)
 rect(x-7,y+d+6,9,1.8,night)
 }
 F([[x-22,y+17],[x+22,y+17],[x+14,y+26],[x-14,y+26]],ink)
 rect(x-24,y+14,48,4,night)
 L([[x-24,y+13],[x+24,y+13]],red,2)
 rect(x-15,y-13,30,26,night)
 rect(x-13,y-11,26,21,gold)
 rect(x-11,y-10,17,20,cream)
 rect(x-16,y+10,32,4,ink)
 for(let j=-1;j<2;j++)rect(x+j*7-1,y-11,1.5,22,violet,.9)
 rect(x-18,y-14,36,3,ink)
 F([[x-18,y-14],[x-6,y-23],[x,y-31],[x+7,y-22],[x+18,y-14]],'#6c2133')
 F([[x-18,y-14],[x-6,y-23],[x,y-31],[x+4,y-14]],fire)
 L([[x-19,y-14],[x,y-28],[x+19,y-14]],ink,2)
 L([[x,y-25],[x,y-43]],ink,2)
 dot(x,y-31,3.8,ink);dot(x,y-43,2,gold)
 for(let j=-4;j<=4;j++)rect(x+j*5.6-.7,y+3,1.4,11,night)
 rect(x-24,y+3,48,1.8,night)
 for(let i=0;i<16;i++){
 let h=4+i*2,w=126+18*i
 F([[x,y-3],[x-w,y+w*.11-h],[x-w,y+w*.11+h],[x,y+4]],cream,.034)
 }
 glow(x-3,y,68,torch,.51);glow(x-3,y,32,gold,.95)
 glow(x-3,y,17,cream,.97)
 star(x-4,y,15,white)
 taper([[x-99,y],[x-24,y-1,x+64,y]],cream,2,.93)
}
beacon(849,616)
home(810,740,1.06,1)
grove(892,938,759,742,12,65,ink)
pine(889,748,83,11,ink,1)
pine(769,751,52,8,ink,3)
ridge([[561,813],[634,783],[708,773],[824,732],[928,740],[1003,707]],ink,815,.093)
for(let p of [[617,798,.7],[658,794,.91],[704,785,.86],[732,782,1.09],[772,764,.73],[900,761,1],[955,756,1.13],[983,753,1.13]])home(p[0],p[1],p[2])
grove(819,877,775,766,14,38,night)
ridge([[591,813],[673,811],[758,779],[881,757],[948,757],[1010,729]],night,829,.12)
grove(941,1018,807,793,13,81,night)
pine(926,798,60,8,night,-3)
for(let p of [[804,789,.91],[854,782,1.12],[882,787,.91],[740,809,1.13],[683,824,.81],[767,816,.82],[944,807,1.1],[990,807,1.25]])home(p[0],p[1],p[2])



// Quays and reflections
F([[628,808],[656,798],[673,811],[685,825],[721,819],[749,811],[772,821],[800,806],[821,831],[631,829]],ink)
F([[781,795],[810,785],[846,794],[890,785],[908,782],[932,792],[951,811],[961,832],[757,842]],ink)
ridge([[650,815],[712,815],[749,825],[809,802],[854,797],[911,802],[941,812]],night,828,.06,7)
for(let i=0;i<38;i++){
 let x=rand(798,917),y=rand(797,810)
 slit(x,y,rand(4,16),rand(1,4),pick([slate,pineTone()]),.71)
}
function pineTone(){return '#112749'}
seed=46567
function rock(x,y,w,h,c,l){
 let z=rand(-.24,.29),u=x+z*w,a=[x-w*.55,y],b=[x-w*.32,y-h*.72],d=[u,y-h],e=[x+w*.37,y-h*rand(.5,.92)],f=[x+w*.52,y]
 F([a,b,d,e,f],c)
 F([a,b,d,[u-w*.19,y-h*.62],[x-w*.28,y]],mix(c,l,.27))
 F([b,d,e,[u+w*.11,y-h*.82],[x-w*.18,y-h*.7]],mix(c,l,.49))
 F([[u,y-h*.76],e,f,[u+w*.1,y-h*.48]],night,.43)
 L([b,d],l,1,.75)
}
function shore(x,y,w,num,h,c){
 rect(x+10,y-3,w,4,c)
 for(let j=0;j<num;j++){
 let u=x+(j+.45)*w/num
 rock(u,y,rand(1.4,3)*w/num,rand(.32,1)*h,c,pick([dusk,'#363b66','#a45658','#335276']))
 slit(u,y+1,rand(14,68),rand(.65,2.3),pick([gold,'#74607b','#796d93']),rand(.5,.94))
 }
}
function lanternPath(x,y){
 for(let j=0;j<6;j++){
 let u=x+j*17;dot(u,y,1.8,gold)
 glow(u,y,8,torch,.61)
 }
}
function reflect(x,y,h,w,n,cs){
 for(let i=0;i<n;i++){
 let t=rand(),u=x+rand(-1,1)*w*(.4+t),z=y+t*h;
 slit(u,z,rand(3,1.5*w),rand(.7,2.6),pick(cs),rand(.42,1)*(1-t*.6))
 }
}
for(let i=0;i<256;i++){
 let x=rand(495,1012),y=823+rand(0,99)*(x-435)/540
 slit(x,y,rand(10,116),rand(.88,5.1),pick([night,ink,'#1b3252']),rand(.42,.9))
}
shore(525,793,98,10,6,slate)
shore(541,817,131,9,13,ink)
shore(579,831,333,18,14,night)
ridge([[758,838],[800,805],[862,789],[902,796],[940,811],[1010,786]],black,849,.12)
grove(844,1000,833,841,26,42,black)
shore(747,852,280,14,26,black)
for(let u=516;u<708;u+=18){
 rect(u,810,3,19,night);rect(u,810,3,1.5,gold)
}
rect(513,815,165,4,night)
L([[513,815],[674,815]],c1,1,.75)
for(let u of [533,604,659,732]){
 L([[u,816],[u,800]],night,2);dot(u,800,3,gold);glow(u,800,12,torch,.75);dot(u,800,1.6,cream)
}
for(let q of [[537,821,57],[602,836,39],[630,834,72],[658,833,62],[691,833,55],[731,831,48],[780,856,76],[849,854,135],[966,852,100]]){
 reflect(q[0],q[1],q[2],11,Math.round(q[2]*.7),[c2,torch,gold,c3])
 reflect(q[0],q[1],q[2]*.68,6,18,[cream,gold])
}
for(let j=0;j<28;j++){
 let x=rand(112,302);slit(x,790+rand(0,33),rand(9,54),rand(1,3),slate,.79)
}
ridge([[-12,710],[78,762],[125,801],[187,813],[239,827]],slate,827,.13,10)
grove(0,175,767,825,29,65,ink)
shore(-10,828,273,24,15,ink)
shore(-18,853,162,11,19,night)
ridge([[123,793],[166,789],[222,788],[263,795]],ink,795,.07)
for(let i=0;i<4;i++){
 let x=155+i*22
 home(x-3,791,.4);dot(x,786,1.7,gold)
 reflect(x,831,44,8,16,[c2,c3,c1])
}


// Last wayfarer
seed=8899
function sail(x,y,s){
 function A(p){return p.map(q=>q.map((v,i)=>(i%2==0?x:y)+v*s))}
 reflect(x,y,73,32,92,[ink,night,deep,'#090f28'])
 reflect(x-16,y+9,52,10,32,[c0,red,gold])
 reflect(x+21,y+9,46,13,37,[gold,c1,c2])
 for(let i=0;i<10;i++)slit(x+rand(-14,15),y+rand(-2,7),rand(53,159),rand(.4,2),pick([gold,cream,ink,teal]))
 P(A([[-50,-17],[-32,-12,19,-11,49,-16],[44,-8,38,-2,32,-1],[-37,0],[-47,-7]]),black)
 S(A([[-49,-15],[0,-7,49,-15]]),gold,1.4)
 S(A([[-46,-11],[5,-5,43,-11]]),red,2)
 L(A([[0,-9],[0,-105]]),black,2.7)
 L(A([[-51,-16],[0,-98],[46,-15]]),ink,1)
 L(A([[-3,-24],[-43,-21]]),deep,2)
 P(A([[3,-93],[8,-72,44,-52,44,-24],[32,-21,13,-22,4,-20],[10,-45,6,-72,3,-93]]),cream)
 P(A([[3,-93],[4,-74,20,-43,44,-24],[26,-24,17,-21,4,-20],[11,-49,4,-69,3,-93]]),c1)
 P(A([[-3,-95],[-19,-77,-43,-53,-43,-25],[-25,-26,-7,-24,-3,-25]]),red)
 P(A([[-3,-95],[-18,-80,-48,-51,-43,-31],[-38,-45,-15,-70,-3,-95]]),gold)
 P(A([[-3,-94],[-19,-64,-26,-45,-30,-25],[-9,-25,-3,-25]]),fire)
 for(let z=0;z<3;z++){
 S(A([[-3,-37-z*12],[-23+z*2,-38-z*12,-41+z*4,-35-z*12]]),violet,1,.55)
 S(A([[7,-36-z*12],[19,-35-z*12,42-z*7,-33-z*12]]),red,1,.4)
 }
 P(A([[0,-104],[-8,-107,-12,-98,-29,-102],[-22,-93,-11,-100,0,-97]]),red)
 rect(x-23*s,y-19*s,s*39,8*s,night)
 rect(x-26*s,y-20*s,s*45,2*s,ink)
 for(let i=0;i<4;i++)lamp(x+(-18+i*8)*s,y-17*s,s*5,s*4)
 glow(x-3,y-16*s,s*19,gold,.53)
 dot(x,y-105*s,1.8,cream)
 glow(x,y-105*s,10,torch,.6)
}
sail(389,910,1.04)


// In the foreground
seed=51413
const pineDark='#050f23',pineBlue='#10274a'
grove(-17,127,904,882,14,184,pineBlue)
ridge([[-10,835],[67,886],[134,905],[237,938],[255,961]],pineDark,964,.096)
pine(56,897,332,48,pineDark,-17)
pine(-2,887,264,44,pineDark,-4)
pine(94,915,215,33,pineDark,-1)
pine(146,937,156,24,pineDark,-12)
pine(122,929,119,19,pineDark,9)
pine(185,947,106,19,pineDark,-5)
let saved=seed
function needles(x,y,h,w,bend){
 for(let i=0;i<135;i++){
 let t=rand(.05,.93),s=w*t**.65*rand(.34,1),d=pick([-1,1]),u=x+bend*(1-t),v=y-h*(1-t)
 let c=d==1&&rand()<.128?'#99504a':pick([pineBlue,slate,'#153752'])
 L([[u,v-h*.03,.2],[u+s*d*.72,v,1],[u+s*d,v+h*.01,.16]],c,rand(1,2.3),rand(.24,.54))
 for(let j=1;j<4;j++){
 let f=j*.27;L([[u+s*d*f,v-h*.03+f*h*.04],[u+s*d*(f+.16),v-h*.05+f*h*.04,.05]],c,1.5,.57)
 }
 }
}
needles(56,897,332,48,-17)
needles(94,915,215,33,-1)
needles(146,937,156,24,-12)
seed=saved
for(let i=0;i<35;i++){
 let x=rand(177,304)
 slit(x,rand(950,983),rand(11,97),rand(.81,4),pick([night,ink,pineDark]))
}
rock(229,967,149,44,night,dusk)
rock(292,972,69,18,night,'#995155')
rock(167,964,88,73,pineDark,'#26476a')
rock(127,965,99,58,pineDark,'#375580')
ridge([[-10,913],[45,926],[104,948],[181,958],[276,986],[333,1006]],pineDark,1020,.1)
ridge([[686,1007],[774,987],[880,947],[928,942],[1022,894]],pineDark,1018,.14)
rock(958,984,182,58,pineDark,'#1b4160')
rock(858,996,163,36,pineDark,'#346079')
rock(870,992,76,49,night,'#325176')
rock(805,990,85,24,night,'#7e4650')
function spray(x,y,r,z){
 let u=rand(-r,r)*.48,c=pick([pineDark,ink,'#194562','#123552','#123c56'])
 taper([[x,y],[x+u*.13,y-r*.6,x+u,y-r]],c,2,.94,1)
 for(let i=0;i<z;i++){
 let t=rand(.06,1),w=(1.2-t)*r*.16,a=rand(.6,1.2),d=pick([-1,1])
 E(x+u*t*t+cos(a)*w*d*.74,y-r*t-sin(a)*w*.83,w,w*.32+1,c,.98,-a*d)
 }
}
for(let i=0;i<108;i++){
 let x=rand(-15,216)
 spray(x,909+x*.55,rand(21,74),10)
 x=rand(765,1018)
 spray(x,1006-(x-765)*.33,rand(.3,1)*(23+(x-765)*.34),10)
}
for(let i=0;i<290;i++){
 let x=rand(-25,279),t=x/270
 let h=rand(7,47)
 if(i%2==0)x=1004-x*.9
 let y=i%2==0?948+t*68:938+t*88
 taper([[x,y],[x,y-h*.58,x+rand(-19,19),y-h]],pick([black,pineDark,'#0a243e']),rand(2,5),1,1)
}
for(let i=0;i<65;i++){
 let x=rand(2,316),t=x/316
 if(i%2==0)x=999-x*.98
 let y=rand(789+t*143,920+t*119)
 let r=rand(.54,2.1)
 if(r>1.51)glow(x,y,r*4.4,torch,.59)
 dot(x,y,r,pick([c2,gold,cream]),rand(.52,.99))
}


function tern(x,y,s,a,c){
 function t(p){return p.map(q=>[x+s*(q[0]*cos(a)-q[1]*sin(a)),y+s*(q[0]*sin(a)+q[1]*cos(a))])}
 F(t(path([[-15,-6],[-9,-6,-2,-4,0,-1],[3,-6,8,-9,15,-8],[7,-6,3,-3,1,2],[0,3,-1,3,-2,1],[-5,-3,-10,-5,-15,-6]],9)),c)
}
for(let p of [[232,521,.9,-.3],[195,498,.53,-.22],[158,507,.39,.22],[445,588,.82,-.22],[494,614,.5,.09],[415,636,.44,.07],[448,648,.3,-.13],[376,612,.45,-.29],[520,631,.32,.24],[548,590,.37,-.15]])tern(p[0],p[1],p[2],p[3],ink)
for(let p of [[553,226,.9,-.28],[577,243,.56,.23],[533,194,.5,-.4],[604,266,.39,.18],[809,477,.63,.21],[847,452,.53,.16],[884,458,.32,-.24]])tern(p[0],p[1],p[2],p[3],cream)
for(let p of [[941,808],[899,801],[877,806],[854,810],[732,821],[784,822],[649,811],[551,785],[279,780],[486,773]]){
 dot(p[0],p[1],1.45,gold)
 glow(p[0],p[1],6,torch,.44)
}
rect(-6,-6,1012,1012,'#ffdc9b',.033,'crayon')
rect(-5,-5,1010,1010,'#071339',.023,'paint')
