// The Light That Carried Us Home
const pi=Math.PI,cos=Math.cos,sin=Math.sin,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,min=Math.min,max=Math.max;
let seed=451;
function R(a=0,b=1){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
function mix(a,b,t){return a+(b-a)*t}
function lerp(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
function rgb(c){let h='0123456789abcdef',s='#'; for(let i=0;i<3;i++){let n=Math.round(c[i]);s=s+h[Math.floor(n/16)]+h[n%16]}return s}
function blend(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
function pal(l,t){if(t<=l[0][0])return rgb(l[0][1]);for(let i=1;i<l.length;i++){let a=l[i-1],b=l[i];if(t<=b[0])return rgb(blend(a[1],b[1],(t-a[0])/(b[0]-a[0])))}return rgb(l[l.length-1][1])}
function pts(p){return p.map(v=>[v[0],v[1],v.length>2?v[2]:1])}
function F(p,c,o=1){draw(fill({points:pts(p),color:c,opacity:o,curve:false,brush:'plain'}))}
function L(p,c,w=1,o=1){draw(stroke({points:pts(p),color:c,width:max(1,w),opacity:o,curve:false,brush:'plain'}))}
function box(x,y,w,h,c,o=1){F([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,o)}
function oval(x,y,w,h,c,o=1,r=0,n=32){F(range(n).map(i=>{let a=i*2*pi/n,u=w*cos(a),v=h*sin(a);return [x+u*cos(r)-v*sin(r),y+v*cos(r)+u*sin(r)]}),c,o)}
function dot(x,y,d,c,o=1){L([[x,y]],c,d,o)}
function glow(x,y,r,c,o){let n=r>120?41:20;for(let i=n;i>0;i--)dot(x,y,r*i*2/n,c,o*(n+1-i)*2/(n*(n+1)))}
function B(x,y,...q){
 let p=[[x,y]];
 for(let k=0;k<q.length;k++){let s=q[k];
 if(s.length==2){p.push(s);x=s[0];y=s[1]}else{
 let n=Math.ceil((abs(x-s[4])+abs(y-s[5]))/9)+8;
 for(let j=1;j<=n;j++){let t=j/n,u=1-t;p.push([x*u*u*u+3*t*u*u*s[0]+3*t*t*u*s[2]+t*t*t*s[4],y*u*u*u+3*t*u*u*s[1]+3*t*t*u*s[3]+t*t*t*s[5]])}
 x=s[4];y=s[5]}}
 return p
}
function shift(p,x,y){return p.map(v=>[v[0]+x,v[1]+y])}
function taper(p,c,w,o=1){L(p.map((v,i)=>[v[0],v[1],pow(abs(sin(pi*i/(p.length-1))),.55)]),c,w,o)}
function edge(p,y){
 let xx=[];
 for(let i=0;i<p.length;i++){
 let a=p[i],b=p[(i+1)%p.length];if((a[1]<=y)!=(b[1]<=y)){let x=mix(a[0],b[0],(y-a[1])/(b[1]-a[1]));let j=xx.length;xx.push(x);while(j>0&&xx[j-1]>x){xx[j]=xx[j-1];j--}xx[j]=x}}
 return xx
}
function grad(p,start,end,stops,d=1){
 F(p,pal(stops,start));
 for(let y=start;y<end;y+=d){let a=edge(p,y),b=edge(p,y+d),c=pal(stops,y);
 for(let j=0;j<a.length;j+=2)if(a.length==b.length)F([[a[j],y-.55],[a[j+1],y-.55],[b[j+1],y+d+.55],[b[j],y+d+.55]],c);else box(a[j],y-.55,a[j+1]-a[j],d+1.1,c)}
}
const ink='#0a1832',blue='#11294a',ivory='#fff1bd',gold='#ffca76',white='#fffbe0',peach='#fc9662',red='#b53739',teal='#55b9ba';

function pos(p,t){let u=(p.length-1)*min(.999999,max(t,0)),i=Math.floor(u);return lerp(p[i],p[i+1],u-i)}
function section(p,a,b,n=30){return range(n+1).map(i=>pos(p,mix(a,b,i/n)))}
function between(p,q,t,n=60){return range(n+1).map(i=>lerp(pos(p,i/n),pos(q,i/n),t))}
function specks(p,n,c,d,o){let a=1000,b=0;for(let v of p){a=min(v[1],a);b=max(v[1],b)}
for(let i=0;i<n;i++){let y=R(a,b),xs=edge(p,y);if(xs.length>=2){let j=2*Math.floor(R(0,xs.length/2)),w=xs[j+1]-xs[j];if(R(0,50)<w)dot(xs[j]+w*R(.04,.96),y,R(1,d),c,R(.15,1)*o)}}}
const mint='#a9ebe0',deep='#06122b',surf='#398ca6';

function pointX(p,x){for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i];if(x<=b[0])return lerp(a,b,(x-a[0])/(b[0]-a[0]))}return p[p.length-1]}
const plum='#442944',tangerine='#ea5736',slate='#294365',russet='#863544';


let sky=[[0,[6,12,44]],[180,[19,47,91]],[445,[19,114,145]],[610,[98,184,187]],[745,[255,178,116]],[840,[255,227,149]]];
for(let i=0;i<842;i+=2)box(0,i,1000,3,pal(sky,i));
function star(x,y,r,c){F(range(8).map(i=>[x+cos(i*pi/4)*r*(i%2?.19:.73),y+sin(i*pi/4)*r*(i%2?.19:1)]),c)}
for(let i=0;i<560;i++){let x=R(0,1000),y=R(0,525),d=R(1,2.8);dot(x,y,d,ivory,R(.15,.99));if(i%23==0){glow(x,y,14,gold,.44);star(x,y,R(4,9),ivory)}}
for(let i=0;i<630;i++){
 let x=R(0,1000),y=R(0,440);
 dot(x,y,R(1,1.7),i%2?white:teal,R(.15,.72))}
function meteor(x,y,x2,y2,r,c){
 let p=B(x,y,[mix(x,x2,.3),mix(y,y2,.29)-3,mix(x,x2,.68),mix(y,y2,.7)-3,x2,y2]);
 for(let j=1;j<5;j++){
 L(p.map((v,i)=>[v[0],v[1],pow(1-i/(p.length-1),2)]),c,r*j*1.2,j==1?.98:.11)}
 glow(x,y,r*9,c,.93);star(x,y,r*4,c);dot(x,y,r*1.9,white)
}
meteor(69,138,303,17,1.77,ivory);
meteor(106,150,201,97,1.04,mint);
let mx=372,my=273,mr=201;
for(let i=50;i>0;i--)dot(mx,my,2*mr+i*i*.16,gold,.011);
dot(mx,my,2*mr+6,ivory,.32);
dot(mx,my,mr*2,white);
for(let y=-mr+2;y<mr-1;y+=2){let w=sqrt((mr-1)*(mr-1)-y*y);box(mx-w,my+y-1,2*w,3,pal([[-200,[255,250,205]],[-96,[255,223,153]],[80,[255,165,94]],[200,[255,101,79]]],y))}

// Moon dust
for(let i=0;i<74;i++){
 let a=R(0,6.28),d=R(.45,.94)*mr,x=mx+d*cos(a),y=my+d*sin(a),r=min(R(5,27),200-d);
 dot(x,y,2*r,'#e87942',R(.012,.032));
 for(let j=0;j<5;j++)dot(x+R(-.85,.85)*r,y+R(-.65,.65)*r,R(1,6),white,.14)
}
for(let i=0;i<170;i++){
 let y=R(-191,193),w=sqrt(199*199-y*y);
 oval(mx+R(-.71,.71)*w,my+y,R(5,w*.28),R(.52,1.6),ivory,R(.08,.3),0,12)}
function arc(x,y,r,a,b,c,w,o){L(range(140).map(i=>[x+r*cos(mix(a,b,i/139)),y+r*sin(mix(a,b,i/139))]),c,w,o)}
arc(mx,my,209,2.5,7.06,ivory,1.2,.71);
arc(mx,my,213,3.25,4.66,ivory,1,.54);


// cloud banks
seed=3547;
let cream='#ffe69d', apricot='#ffa05e',dusk='#b4626c',cloudBlue='#514375';
function cloud(p,c,d,e,s){
 F(p,d);
 let a=p[0],b=p[p.length-2],side=b[0]>a[0]?1:-1;
 F(shift(p,-side*3*s,5*s),c);
 let bank=section(p,0,1-1/(p.length-1),120);
 for(let j=0;j<6;j++)taper(shift(bank,-side*j,j*1.5),e,(7-j)*s,.084);
 taper(bank,e,1.5*s);
 for(let i=0;i<26;i++){
 let v=pos(p,R()),w=R(4,52)*s;
 if(R()<.59)oval(v[0]-side*w*.7,v[1]+R(4,18)*s,w,R(.5,2)*s,d,R(.16,.68),0,16)
 }
}
function wisp(x,y,w,h,c,o){
 let p=B(x,y,[x+w*.28,y-h*.08,x+w*.18,y-h*.54,x+w*.36,y-h*.47],[x+w*.47,y-h*.47,x+w*.43,y-h,x+w*.55,y-h],[x+w*.66,y-h,x+w*.67,y-h*.35,x+w*.78,y-h*.29],[x+w*.88,y-h*.14,x+w*.92,y-h*.1,x+w,y]);
 F(p,c,o);
 for(let i=0;i<7;i++){
 let l=R(.06,.42)*w;
 oval(x+R(.16,.8)*w,y+R(-.2,.32)*h,l,R(.42,1.5),c,o*R(.35,.9),-.01,16)}
}
wisp(63,246,215,12,ivory,.84);
wisp(133,266,110,5,ivory,.69);
wisp(442,297,218,10,cream,.88);
wisp(494,279,120,5,ivory,.85);
wisp(523,375,225,16,'#f69a72',.94);
wisp(565,367,130,9,cream,.92);
wisp(35,382,142,7,peach,.63);
wisp(-90,341,248,24,peach,.83);
wisp(-79,332,161,22,cream,.85);
wisp(894,390,232,11,'#ef9d78',.88);
wisp(918,368,204,16,ivory,.75);
wisp(676,697,306,14,cream,.66);
wisp(90,701,198,16,cream,.78);
wisp(408,751,228,9,ivory,.67);
wisp(199,780,298,5,ivory,.74);
let east=B(1060,391,[1008,391,979,430,989,467],[960,452,914,476,922,512],[890,505,869,527,873,552],[864,541,834,552,842,570],[807,565,797,592,802,604],[777,589,752,610,748,624],[735,640,673,636,648,644],[1040,654]);
let west=B(-81,425,[-49,405,-24,410,-18,439],[2,428,21,441,22,458],[50,421,83,445,82,476],[92,462,128,509,129,537],[172,541,167,575,186,580],[218,572,208,604,244,616],[-66,646]);
cloud(east,'#ec8a72',apricot,cream,1.7);
cloud(shift(west,54,0),'#ec7966',apricot,cream,1.6);
let e2=B(1040,504,[1007,485,966,509,971,543],[951,532,926,544,932,565],[875,553,871,594,874,623],[844,613,826,626,828,646],[807,636,783,642,778,655],[725,666,692,660,618,678],[1050,701]);
let w2=B(-72,527,[-28,511,-19,523,-10,547],[1,539,32,543,44,556],[70,542,110,563,108,597],[140,591,148,604,156,636],[173,626,201,644,201,661],[248,652,237,679,339,683],[-80,724]);
cloud(e2,dusk,peach,cream,1.4);
cloud(shift(w2,60,4),dusk,peach,cream,1.4);
let e3=B(1050,572,[1016,553,984,569,981,592],[970,586,960,605,961,620],[933,613,895,635,899,663],[875,653,834,650,818,688],[801,680,778,690,769,703],[746,719,708,704,660,727],[1042,723]);
let w3=B(-10,635,[19,628,50,638,57,667],[91,645,118,666,124,695],[146,680,180,687,184,694],[201,710,206,713,240,717],[-62,727]);
cloud(e3,'#875476',peach,cream,1.1);
cloud(shift(w3,0,-8),'#875476',peach,cream,1.1);
for(let i=0;i<21;i++){
 let x=R(-165,120),y=R(465,756);
 if(i%2)x=R(738,986);
 wisp(x,y,R(60,225),R(3,14),i%3?cream:peach,R(.2,.6))}
wisp(-57,722,238,13,peach,.66);
wisp(-70,738,202,8,cream,.62);
wisp(698,728,197,8,peach,.83);
wisp(766,741,247,16,cream,.73);
wisp(792,686,251,9,peach,.72);
for(let i=0;i<14;i++)oval(R(250,841),R(710,820),R(22,185),R(.4,2),ivory,.46);
glow(360,823,218,'#fff59e',1.52);


// Soundings
seed=642;
function mountains(points,c,y,trees,d){
 let outline=[];
 for(let i=0;i<points.length-1;i++){
 let a=points[i],b=points[i+1];
 for(let x=a[0];x<b[0];x+=2){
 let f=(x-a[0])/(b[0]-a[0]),v=mix(a[1],b[1],f)+sin(f*pi)*(3*sin(x/7)+3*sin(x/11)+R(-d,d));
 outline.push([x,v]);
 if(trees>0){
 let h=R(.55,trees);
 F([[x-2,v+3],[x,v-h],[x+2,v+3]],c)}
 }
 }
 let p=outline.concat([[points[points.length-1][0],y],[points[0][0],y]]);
 F(p,c);L(outline,c,1.7);
}
mountains([[-1,698],[94,747],[186,805],[205,786],[260,810],[289,799],[321,817],[410,826],[485,792],[546,806],[644,813],[705,798],[768,804],[816,777],[838,781],[920,728],[950,732],[1005,673]],'#f69c6c',837,0,2);
mountains([[-1,661],[39,703],[61,713],[115,776],[125,790],[158,801],[242,819],[281,806],[306,823],[420,841],[550,815],[610,826],[666,816],[721,824],[757,803],[778,810],[836,792],[893,751],[925,758],[1004,704]],'#be6064',843,0,3);
mountains([[-2,730],[30,753],[81,762],[125,785],[140,781],[163,805],[242,827],[262,825],[312,844]],'#764568',844,2,2);
mountains([[464,848],[532,823],[576,821],[624,826],[645,832],[699,824],[746,821],[828,792],[885,788],[920,748],[945,737],[1008,698]],'#774464',848,4,2);
for(let i=0;i<40;i++){let x=R(-10,1010),y=R(773,842);oval(x,y,R(20,140),R(.5,2.2),peach,R(.1,.45))}
glow(356,837,195,cream,1.46);
let water=[[842,[255,188,95]],[859,[220,129,110]],[880,[98,93,134]],[912,[42,86,123]],[957,[21,58,90]],[1000,[10,28,61]]];
for(let y=842;y<1000;y+=2)box(0,y,1000,3,pal(water,y));
function ripple(x,y,w,h,c,o){
 F([[x-w,y],[x-w*.31,y-h*.54],[x+w*.51,y-h*.37],[x+w,y],[x+w*.17,y+h*.53],[x-w*.53,y+h*.19]],c,o)}
for(let i=0;i<1070;i++){
 let t=R(),y=842+158*t,x=R(-5,1005),w=R(4,39)*(t+.51),h=R(.61,3.5)*(t+.33);
 let c=R()<.55?blue:t<.26?gold:teal;
 ripple(x,y,w,h,c,R(.09,.57))}
for(let i=0;i<610;i++){
 let t=pow(R(),1.63),y=842+158*t,x=363+(R()+R()+R()-1.5)*(131+80*t);
 let w=R(4,31)*(1+t),h=R(.6,4)*(1+t);
 let c=t<.27?ivory:t<.54?gold:peach;
 ripple(x,y,w,h,c,R(.21,.89)*(1-t*.65))}
for(let i=0;i<120;i++){
 let y=R(842,973),x=366+(R()+R()-1)*168;
 dot(x,y,R(1,3.3),ivory,.9);
 if(i%11==1)star(x,y,R(2,6),white)}
mountains([[-3,762],[41,779],[74,804],[138,815],[167,839],[213,843],[240,856]],'#383763',856,7,1.5);
mountains([[583,862],[661,841],[702,840],[723,827],[752,830],[810,808],[838,805],[890,778],[935,776],[1006,738]],'#42395d',862,9,1.1);
mountains([[-4,815],[45,838],[97,839],[111,854],[171,872]],blue,872,11,1);
mountains([[721,878],[793,855],[817,857],[884,834],[917,828],[960,804],[1004,802]],blue,878,17,1.1);
for(let i=0;i<130;i++){
 let x=R(-30,184),y=R(865,935);
 if(i%2)x=R(716,1050);
 ripple(x,y,R(15,101),R(1,3),i%9?blue:gold,R(.15,.84))}
// Little red sails

for(let i=0;i<155;i++){
 let y=R(909,1005),x=358+(R()+R()-1)*68;
 ripple(x,y,R(2,27),R(1,5),y<925?ink:i%2?red:peach,R(.4,.95))}
F(B(300,891,[322,901,395,901,416,891],[412,899,406,906,395,909],[331,909],[321,907,309,901,300,891]),deep);
L(B(292,888,[315,899,374,904,416,890]),ink,2.4);
L([[320,903],[324,899],[329,902],[330,899]],gold,1);
taper(B(307,895,[320,901,377,908,414,895]),gold,1.6);
L([[360,778],[360,900]],deep,2.4);
L([[297,889],[360,789],[414,892]],ink,1.3);
let mainsail=B(365,795,[396,817,412,845,407,879],[384,873,375,880,364,887],[372,841,369,821,365,795]);
let foresail=B(356,805,[348,829,351,856,356,879],[345,875,321,875,306,883],[314,847,333,834,356,805]);
grad(mainsail,794,888,[[794,[126,31,63]],[829,[202,37,43]],[878,[252,88,36]]]);
F(foresail,'#eb4723');
F(B(355,807,[332,848,333,866,355,879],[344,870,322,876,306,883],[314,847,333,834,355,807]),'#aa233a');
F(B(366,796,[391,824,398,863,384,876],[399,876,402,877,407,879],[412,846,397,815,366,796]),'#992039');
L(mainsail,plum,1.2);
L(foresail,plum,1.5);
taper(B(357,805,[339,832,311,850,306,882]),gold,3);
taper(B(367,798,[404,833,411,856,407,878]),gold,2);
L([[361,889],[416,878]],ink,2.4);
for(let i=0;i<4;i++)taper(B(368,818+i*16,[378,817+i*16,384+i*6,814+i*16,385+i*7,815+i*16]),gold,1,.8);
F(B(359,783,[375,773,380,793,414,781],[389,800,374,780,359,791]),red);
box(367,887,24,11,ink);
box(364,887,29,3,deep);L([[366,887],[391,887]],gold,1);
box(372,891,5,4,gold);
box(379,891,5,4,gold);
glow(378,892,18,peach,.83);
dot(340,885,4.5,deep);
L([[340,889],[342,896]],deep,5);
L([[340,889],[335,895]],deep,1.5);
L([[340,889],[346,883]],deep,1.6);L([[337,885],[344,884]],deep,1.4);
for(let i=0;i<24;i++)ripple(R(269,433),R(906,916),R(5,29),R(.7,3),i%2?gold:ivory,.86);


for(let i=0;i<112;i++){
 let t=i/112;
 F([[372,183],[mix(1000,372,t),mix(-38,184,t)],[mix(1000,372,t),mix(100,194,t)],[372,194]],ivory,.006)}
L([[373,183,.9],[1000,-38,.01]],ivory,1.5,.62);
L([[373,189,.8],[1000,34,.01]],ivory,5,.37);
L([[373,194,.9],[1000,100,.01]],ivory,1.2,.7);
for(let i=0;i<110;i++){
 let a=R(0,1);
 dot(mix(373,1000,a),mix(190,R(-36,99),a),R(1,3),ivory,R(.2,.95))}
glow(371,186,56,white,1.7);


// A little port
seed=32145;
function pine(x,y,h,c,lit){
 let w=h*R(.094,.20),v=R(-.052,.052);
 function pt(t,n){return [x+h*t*v+n*w,y-h*t]}
 L([pt(0,0),[x+h*v,y-h,.18]],c,h*.036);
 let layers=Math.ceil(h/5);
 for(let j=0;j<layers;j++){
 let t=1-j/layers*.83;
 for(let s of [-1,1]){
 let r=(1.2-t)*R(.58,1.34);
 let b=[pt(t,0),pt(t-.083,s*r*.54),pt(t-.072,s*r*.59),pt(t-.127,s*r),pt(t-.124,s*r*.65),pt(t-.154,s*r*.76),pt(t-.115,0)];
 F(b,c);
 if(lit&&s<0)L([b[0],b[1],b[3]],lit,1,R(.27,.7))}
 }
}
for(let i=0;i<93;i++){
 let x=R(196,571),dist=abs(x-373),y=345+dist*.35;
 let h=R(27,96)*(1-dist*.0029);
 pine(x,y,h,R()<.5?'#8c4051':'#b45046',false)
}
for(let p of [[216,416,65],[248,392,100],[266,382,66],[304,353,94],[323,352,70],[336,350,117],[407,338,67],[432,353,94],[449,360,128],[462,371,99],[486,380,71],[521,407,94],[554,426,57]])pine(p[0],p[1],p[2],plum,peach);
let rock=[[128,447],[191,411],[220,384],[242,384],[285,359],[292,348],[313,348],[328,331],[338,330],[345,323],[383,323],[390,331],[410,332],[422,349],[450,351],[468,366],[487,368],[511,391],[536,392],[592,441],[618,454],[166,470]];
F(rock,ink);
for(let i=0;i<120;i++){
 let x=R(185,581),p=pointX(rock,x),y=p[1]+R(0,52),w=R(4,17),h=R(9,41);
 let c=[plum,slate,'#615069',russet,blue,blue][i%6];
 F([[x,y],[x+w,y+R(-3,4)],[x+w-6,y+h*.84],[x-12,y+h]],c,.75)
 L([[x-7,y+h*.57,.2],[x,y],[x+w,y,.15]],i%5?peach:gold,1.3,R(.28,.82))}
F([[326,340],[339,322],[397,324],[407,336],[396,343],[367,341],[341,346]],ink);
function windowAt(x,y,w,h,c){
 box(x-1,y-1,w+2,h+2,deep);
 box(x,y,w,h,c);
 if(h>6)box(x,y+h*.35,w,1,ink);
 if(w>6)box(x+w/2-.5,y,1,h,ink);
 if(c!=blue)glow(x+w/2,y+h/2,w*2.2,gold,.47)
}
function cottage(x,y,w,h,wall,roof,s){
 let u=w*.46,g=h*.59,r=y-h-g;
 F([[x,y],[x,y-h],[x+u*.5,r],[x+u,y-h],[x+u,y]],wall);
 box(x+u,y-h,w-u,h,s);
 for(let i=0;i<3;i++)box(x,y-h+i*h/3,w,1,ink,.22);
 let f=x+w*.75;
 box(f-2,r-6,5,12,ink);box(f-3,r-7,7,2,plum);
 F([[x+u*.5,r],[x+w-u*.5,r],[x+w+3,y-h],[x+u+2,y-h]],roof);
 L([[x+u*.5,r],[x+w-u*.5,r]],gold,1.6);
 for(let j=1;j<6;j++){
 let a=x+u*.5+(w-u)*j/6;
 L([[a,r+1],[a+u*.5,y-h]],ink,1,.36)}
 L([[x-3,y-h+1],[x+u*.5,r],[x+u+1,y-h],[x+w+3,y-h]],ink,2.7);
 box(x,y-h,w,3,ink,.5);
 box(x+u*.4,y-h*.66,u*.25,h*.66,deep);
 windowAt(x+u*.43,y-h*.58,u*.18,h*.32,gold);
 for(let i=0;i<2;i++)windowAt(x+u+(w-u)*(.18+.42*i),y-h*.7,w*.093,h*.39,i?gold:ivory);
 dot(x+u*.48,y-h-3,w*.083,ink);
 L([[x-3,y],[x+w+3,y]],ink,3);
}
cottage(259,378,41,25,ivory,red,plum);
cottage(442,373,48,24,'#ffa762',red,slate);
pine(299,391,108,blue,peach);
pine(416,352,69,blue,gold);
pine(520,418,75,ink,peach);
pine(231,417,78,ink,gold);
// tower
function band(y,h,w,v,c){
 F([[373-w,y],[373,y+2],[373+w,y],[373+v,y+h],[373,y+h+3],[373-v,y+h]],c)}
band(212,120,17,31,ivory);
band(220,28,18,21,tangerine);
band(277,30,25,28,tangerine);
F([[375,212],[390,212],[404,332],[380,335]],plum,.46);
F([[384,212],[390,212],[404,332],[394,333]],blue,.72);
L([[342,332],[356,212],[390,212],[404,332]],ink,2.8);
L([[345,329],[358,217]],white,2.3,.85);
for(let i=0;i<70;i++){
 let y=R(230,323),w=14+(y-210)*.103;
 box(R(372-w,370+w),y,R(1,5),1.4,plum,.18)}
for(let y of [233,262,290])windowAt(367,y,5,10,y==262?blue:gold);
box(365,315,13,19,ink);dot(371.5,315,13,ink);windowAt(368,314,6,10,gold);
box(339,331,69,4,ink);
box(339,330,69,1.5,peach);
// iron balcony
F([[340,211],[406,211],[390,227],[356,227]],ink);
F([[346,214],[378,215],[365,223],[357,223]],plum);
box(337,207,72,8,ink);
box(339,208,43,2,peach);
box(352,172,42,36,ink);
box(357,174,32,28,'#ff972b');
box(361,175,23,26,ivory);
glow(372,188,52,gold,1.7);
star(372,188,17,white);
dot(372,188,14,white);
for(let x of [357,363,382,388])box(x,172,1.6,32,ink,.86);
box(339,195,68,2,ink);
for(let i=0;i<13;i++)box(339+i*5.52,195,1.6,14,ink);
glow(372,187,35,'#ffb030',.85);
box(345,169,56,6,ink);
F(B(345,169,[365,161,361,150,373,148],[385,151,382,160,401,169]),ink);
F(B(348,168,[363,161,363,151,373,149],[364,155,376,163,379,168]),red);
L([[354,165],[364,157],[368,152]],peach,2);
box(372,118,2,38,ink);
dot(373,145,9,ink);
dot(373,116,4,ink);
F(B(374,120,[400,107,404,134,445,117],[418,135,402,119,374,135]),red);
taper(B(374,122,[401,110,402,133,442,119]),peach,3);
// steps
for(let i=0;i<12;i++){let x=371-i*3,y=337+i*4;box(x-6,y,17,3,ink);box(x-6,y-1,17,1.4,gold)}
L([[349,342],[326,372]],plum,2.6);
L([[350,341],[327,371]],peach,1);
for(let i=0;i<4;i++)box(352-8*i,339+9*i,2,12,ink);
cottage(299,365,43,26,'#fbb065',tangerine,plum);
cottage(395,371,53,31,ivory,red,plum);
cottage(507,402,39,24,'#fbb065',tangerine,plum);
cottage(218,402,49,26,ivory,tangerine,slate);
for(let p of [[213,422,61],[241,410,23],[275,405,49],[288,411,55],[320,397,34],[385,400,60],[447,406,48],[460,409,26],[493,414,95],[511,429,46],[555,443,55],[575,448,47],[172,440,36]])pine(p[0],p[1],p[2],ink,peach);
for(let i=0;i<125;i++){
 let x=R(144,585),y=386+.00093*(x-355)*(x-355)+R(-8,8);
 oval(x,y,R(3,16),R(2,10),ink,1,R(-.67,.67),12);
 dot(x-1,y-6,R(1,3),R()<.6?peach:teal,.92)}

for(let x of [237,314,407,464,521]){
 let y=x==237?387:x==314?350:x==407?355:x==464?361:391;
 glow(x,y,18,apricot,.46)}

// Lantern glass
glow(372,187,32,'#ffac27',1.38);
star(372,187,14,white);
dot(372,187,12,white);
L([[343,187,.01],[372,187,1],[414,187,.01]],white,2,.93);
// golden gorse
for(let v of [[189,412],[211,406],[288,387],[363,380],[447,387],[490,402],[547,418]]){
 for(let i=0;i<30;i++){
 let a=R(0,2*pi),r=R(0,13),x=v[0]+r*cos(a),y=v[1]+.5*r*sin(a);
 dot(x,y,R(1,4),i%3?peach:gold,R(.4,.93))}}


// The old wanderer
seed=123;
let rear=B(268,653,[265,691,220,742,155,763],[185,770,211,762,231,755],[286,740,354,702,366,662]);
F(rear,ink);
F(B(155,763,[220,742,265,691,268,653],[286,671],[274,705,214,752,155,763]),surf);
for(let i=0;i<6;i++)taper(B(157,763,[212+i*5,749+i*2,254+i*11,715,278+i*12,670]),i<2?teal:surf,2,.7);
specks(rear,66,teal,2.8,.8);
L(rear,ink,2);
taper(B(155,762,[204,748,252,704,258,682]),gold,2.5);

let fluke=B(823,352,[820,322,780,321,752,300],[694,266,693,233,630,216],[680,198,770,214,806,246],[831,265,836,284,841,289],[860,236,875,180,955,134],[924,184,956,252,905,306],[884,327,865,330,857,367]);
let top=B(63,489,[63,455,120,440,162,430],[230,409,322,374,426,390],[508,403,537,427,618,450],[657,461,668,441,697,445],[687,458,686,468,706,466],[771,461,819,392,823,352]);
let side=B(857,367,[845,490,778,535,682,570],[568,610,502,673,355,685],[220,696,123,621,78,546],[68,530,60,506,63,489]);
let body=top.concat(fluke,side);
grad(body,140,690,[[140,[39,144,165]],[235,[15,44,83]],[299,[17,63,87]],[374,[30,97,124]],[441,[20,54,90]],[533,[9,22,48]],[600,[19,48,77]],[685,[41,99,108]]]);

let mouth=B(63,490,[124,469,207,502,253,535],[269,546,272,551,286,553]);
let belly=B(286,553,[363,570,379,526,477,536],[691,558,812,516,857,367]);
let jaw=mouth.concat(belly,side);
grad(jaw,367,687,[[367,[27,83,102]],[487,[38,103,134]],[532,[83,154,168]],[565,[176,198,182]],[620,[247,211,152]],[677,[255,165,99]]]);

let under=B(78,546,[123,621,220,696,355,685],[439,678,512,649,596,608]);
let lip=B(64,490,[124,469,207,502,253,535],[269,546,272,551,286,553],[323,562,357,550,397,543]);
function pleat(t){
 let a=pointX(lip,71+t*326),b=pointX(under,110+t*478-117*pow(t,8));
 let h=b[1]-a[1],w=b[0]-a[0];
 return B(a[0],a[1],[a[0]+.06*w,a[1]+h*.5,b[0]-w*.6,b[1]-h*(.39-.69*t),b[0],b[1]])
}
let chin=lip.concat(pleat(1),section(under,.73,0,100),[[65,519]]);
grad(chin,482,686,[[482,[255,226,161]],[531,[255,240,195]],[574,[255,226,175]],[634,[230,168,126]],[685,[156,90,86]]]);
for(let i=0;i<10;i++){let u=i/10;taper(B(408,536+u*52,[627,550+u*80,803,531+u*20,853,388]),i%2?ink:mint,2,.43)}
for(let i=0;i<17;i++){
 let t=i/17;
 let p=pleat(t),q=pleat(t+1/17);
 if(i>=6)F(p.concat(section(q,1,0)),blue,.061*(i-5));
 taper(shift(p,3,-1),ivory,5.4,.7);
 taper(shift(p,-3,1),ink,6,.16);
 taper(p,blue,2.7,.92);
 taper(shift(p,-6,1),blue,1,.44);
 for(let j=0;j<14;j++){
 let f=R(.47,.93),v=lerp(pos(p,f),pos(q,f),R(.12,.79));
 dot(v[0],v[1],R(1,3),i%2?ivory:ink,R(.09,.4))}
}
L(lip,ink,3);
L(mouth,deep,6);
taper(shift(mouth,0,5),peach,3);
taper(shift(mouth,1,-5),mint,2.4,.85);
taper(B(247,530,[268,545,276,559,308,557]),deep,4);
taper(shift(belly,0,-1),ink,4);
L(body,ink,3);
taper(section(side,.43,.97),gold,2);


// Light along the spine
let crest=B(66,480,[119,438,218,435,299,417],[483,376,538,461,674,459],[758,482,817,427,824,348]);
let mid=B(68,485,[163,445,216,507,321,516],[495,473,667,552,772,481],[815,453,827,415,832,336]);
let ridge=B(65,478,[93,441,255,408,316,395],[472,364,560,458,657,455],[734,488,811,418,824,348]);
F(crest.concat(section(ridge,1,0,120)),surf,.57);
for(let i=0;i<74;i++){
 let t=R(),p=between(crest,mid,t,100),a=R(0,.85);
 taper(section(p,a,a+R(.03,.31)),i%3==0?ink:teal,R(1,3),R(.03,.26))}
taper(mid,ink,15,.45);
let tailHigh=B(630,216,[696,204,773,219,806,246],[829,264,836,284,841,292],[863,224,883,180,955,134]);
let leftFork=B(635,216,[735,219,822,259,836,353]);
let rightFork=B(953,136,[900,204,918,267,845,358]);
F(B(633,216,[730,187,839,245,840,323],[808,253,743,226,633,216]),surf,.75);
F(B(841,289,[860,236,875,180,955,134],[879,204,889,257,836,338]),teal,.38);
F(B(953,138,[923,191,956,251,905,306],[884,327,865,330,857,367],[831,515,701,548,568,533],[736,523,820,486,846,344],[907,260,895,215,953,138]),ink,.6);
for(let i=0;i<19;i++){
 let t=i/18;
 let a=between(B(635,216,[740,189,835,264,843,316]),B(639,216,[717,241,709,300,822,330]),t);
 let b=between(B(953,137,[867,187,856,264,840,320]),B(953,137,[926,211,953,281,855,339]),t);
 for(let p of [a,b]){
 let c=i%4==1?deep:i%4==2?mint:teal;
 taper(section(p,R(0,.48),R(.61,1)),c,R(1,3),R(.13,.53))}
}
taper(leftFork,mint,3,.65);
taper(rightFork,teal,3,.75);
taper(B(840,290,[853,406,788,554,483,507]),teal,10,.36);
for(let i=0;i<9;i++)taper(B(840+i*1.6,315,[839+i*2,440,766,538+i*3,457+i*22,526+i*2]),i%2?mint:teal,R(1,2.6),.43);
specks(fluke,230,teal,3.2,.8);
specks(fluke,93,ivory,2.3,.9);
taper(shift(tailHigh,0,2),gold,3);
taper(B(629,216,[720,190,825,230,840,290]),ivory,2);
taper(B(846,279,[874,219,885,174,956,133]),ivory,3);
taper(B(857,367,[865,330,884,327,905,306],[956,252,924,184,955,134]),mint,2,.94);
taper(B(827,359,[816,310,763,319,709,258]),mint,1.5,.78);
L(top,ink,3);
taper(shift(top,0,2),mint,4,.82);
taper(section(top,0,.49),gold,3);
for(let i=0;i<481;i++){
 let q=R(.05,.94),v=R(),a=lerp(pos(crest,q),pos(mid,q),v),x=a[0],y=a[1],c=R()<.2?gold:mint;
 dot(x,y,R(1,3.4),c,R(.13,.9));
}
for(let i=0;i<37;i++){let a=pos(top,R(.05,.67));oval(a[0],a[1]+R(5,14),R(3,10),R(1,3),ink,.55,R(-.5,.45),12)}
for(let i=0;i<8;i++){
 let x=80+i*17+R(-4,4),y=474+pow(i-2,2)*.61+R(-2,2);
 oval(x,y,R(4,7),4,deep,.9);oval(x,y-3,R(3,5),2,teal,.8);dot(x-1,y-4,R(1,3),ivory,.7)}
// Eye
taper(B(254,508,[299,539,311,492,382,507]),surf,4,.68);
taper(B(275,535,[317,513,312,550,369,532]),teal,3,.65);
oval(304,528,32,17,deep,.76,-.19);
oval(304,528,16,13,gold);
oval(305,526,14,12,deep);
dot(300,523,7,white);
dot(310,531,3,teal);dot(296,532,1.8,gold);
taper(B(277,525,[290,511,322,505,338,513]),mint,1.6,.84);
taper(B(271,531,[296,511,317,508,347,523]),teal,3);
taper(B(286,536,[298,552,329,543,344,530]),gold,2);


// Pectoral fin
F(B(308,554,[391,535,440,496,555,613],[438,565,402,566,308,554]),ink,.54);
taper(B(324,557,[388,528,398,605,451,631]),ink,17,.71);
F(B(349,551,[403,552,388,625,443,680],[394,648,390,580,349,551]),blue,.86);
let near=B(371,568,[398,568,405,580,419,604],[429,621,425,630,441,640],[458,651,455,667,470,676],[493,688,489,700,503,706],[532,721,513,732,568,744],[610,754,666,794,734,774]);
let back=B(371,568,[443,510,496,555,552,609],[617,671,621,733,734,774]);
let lower=B(371,568,[388,585,387,627,403,645],[418,658,409,668,432,680],[443,688,442,704,469,713],[509,729,506,759,571,773],[612,781,683,809,734,774]);
let fin=back.concat(section(lower,1,0,120));
grad(fin,532,800,[[532,[9,22,48]],[589,[12,33,60]],[657,[22,70,101]],[720,[12,35,66]],[800,[39,105,129]]]);
F(lower.concat(section(near,1,0,100)),mint,.7);
F(B(372,571,[453,597,533,810,732,775],[590,750,550,553,372,571]),deep,.47);
for(let i=0;i<30;i++){
 let t=i/30,p=between(back,near,t,90);
 taper(section(p,R(0,.45),R(.61,1)),i%3?surf:mint,R(1,3),R(.11,.51))}
for(let i=0;i<4;i++)taper(section(between(near,lower,i/4),.08,.97,100),i==3?gold:blue,2,.6);
L(lower,ink,3);
taper(shift(lower,0,-2),ivory,3);
taper(shift(near,0,1),mint,3,.84);
taper(back,ink,4);
taper(shift(back,0,4),surf,4,.75);
taper(B(356,572,[417,521,498,538,537,604]),mint,2,.75);
taper(B(381,581,[420,574,502,734,635,750]),teal,4,.66);
specks(fin,310,mint,3.4,.81);
for(let i=0;i<22;i++){
 let a=pos(near,R(.21,.91)),x=a[0],y=a[1];
 oval(x,y,R(3,8),R(1,3),ink,.74,.63);dot(x,y-3,R(1,4),ivory)}


// Sheltered headlands
seed=143;
mountains([[-1,846],[43,850],[65,858],[89,880],[119,887]],deep,887,6,1.7);
mountains([[834,914],[849,902],[879,902],[895,889],[916,884],[949,859],[966,855],[1002,838]],deep,914,7,2);
for(let i=0;i<30;i++){
 let x=R(913,1020);
 pine(x,889-.39*(x-913),R(.37,1)*(x-881)*.76,deep,false)}
for(let i=0;i<15;i++){
 let x=R(-18,55);
 pine(x,847+x*.48,R(.34,.99)*(72-x),deep,false)}
for(let i=0;i<135;i++){
 let x=R(846,1104),y=R(913,975);
 if(i%3==0){x=R(-40,98);y=R(885,936)}
 ripple(x,y,R(12,81),R(2,6),i%11?deep:teal,R(.35,.85))}
for(let i=0;i<20;i++){
 let x=R(0,1000),y=R(953,1004),w=R(35,132);
 if(abs(x-366)>140){
 let p=B(x-w,y+5,[x-w*.34,y+7,x-w*.3,y-6,x,y-6],[x+w*.41,y-5,x+w*.64,y+8,x+w,y+1]);
 taper(p,ink,R(5,12),.72);
 taper(shift(p,-6,-3),surf,1.6,.62)}}


// Gulls over the sound
function gull(x,y,z,r,c){
 let u=R(.4,.82),k=R(.12,.8);
 let p=B(-1,-u,[-.62,-u-.07,-.23,-.39,0,-.14],[.21,-.41,.73,-k-.14,1,-k],[.63,-k+.075,.33,-.28,0,.13],[-.29,-.25,-.64,-u+.11,-1,-u]);
 F(p.map(v=>[x+(v[0]*cos(r)-v[1]*sin(r))*z,y+(v[1]*cos(r)+v[0]*sin(r))*z]),c);
}
seed=452;
for(let g of [[233,191,19,-.16],[271,170,11,.19],[278,215,10,-.27],[204,216,8,.23],[275,138,6,-.22],[230,156,6,-.55],[481,240,10,.23],[510,226,6,-.4]])gull(g[0],g[1],g[2],g[3],ink);
for(let g of [[720,337,12,-.19],[685,314,8,.35],[641,342,6,.14],[758,352,6,-.15],[897,445,12,-.23],[940,421,7,.1],[917,458,6,-.25]])gull(g[0],g[1],g[2],g[3],ivory);
for(let g of [[276,764,7,-.14],[300,748,5,.34],[426,736,6,-.21],[447,745,4,.18],[407,722,4,.21],[800,743,7,.32],[833,729,4,-.14]])gull(g[0],g[1],g[2],g[3],blue);
// Polaris
function jewel(x,y,r){
 glow(x,y,2.55*r,gold,1.05);
 star(x,y,r,gold);
 star(x,y,r*.77,white);
 dot(x,y,r*.35,white)}
let dipper=[[256,472],[315,448],[369,452],[409,475],[432,504],[504,492],[516,461],[409,475]];
L(dipper,gold,1.1,.65);
for(let i=0;i<7;i++){let a=dipper[i];jewel(a[0],a[1],i==3?12:i%2?6:4)}
for(let a of [[134,452,6],[219,474,4],[357,489,5],[552,483,5],[613,497,8],[671,480,3],[767,472,5],[725,238,5],[809,295,6],[905,237,8],[442,576,4],[526,627,7],[599,704,4],[681,767,6],[268,707,5]])jewel(a[0],a[1],a[2]);
for(let t of [[83,65,8],[47,198,6],[614,69,13],[676,176,5],[784,60,5],[819,189,5],[955,314,8],[109,286,8]])jewel(t[0],t[1],t[2]);


// Print surface
let sheet=pts([[0,0],[1000,0],[1000,1000],[0,1000]]);
draw(fill({brush:'pencil',color:ink,points:sheet,opacity:.043,curve:false}));
draw(fill({brush:'pencil',color:ivory,points:sheet,opacity:.021,curve:false}));
draw(fill({brush:'crayon',color:ink,points:sheet,opacity:.016,curve:false}));