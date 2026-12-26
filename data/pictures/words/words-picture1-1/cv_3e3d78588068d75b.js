// A Light at the Mooring
let seed=3312
function r(a,b){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
function j(a){return r(-a,a)}
function pick(a){return a[Math.floor(r(0,a.length))]}
function clamp(t){return Math.min(1,Math.max(0,t))}
function mix(a,b,t){return a+(b-a)*t}
function tint(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function ramp(colors,y){
 for(let i=1;i<colors.length;i++){
  let a=colors[i-1], b=colors[i]
  if(y<b[0])return tint(a[1],b[1],clamp((y-a[0])/(b[0]-a[0])))
 }
 return colors[colors.length-1][1]
}
function hex(n){
 let abc="0123456789abcdef", v=Math.round(255*clamp(n/255))
 return abc[Math.floor(v/16)]+abc[v%16]
}
function c(a){return "#"+hex(a[0])+hex(a[1])+hex(a[2])}
function line(p,col,w,opacity=1,brush="plain",curve=true){
 draw(stroke({points:p.map(q=>[q[0],q[1],q.length==2?1:q[2]]),color:col,width:w,opacity:opacity,brush:brush,curve:curve}))
}
function shape(p,col,opacity=1,curve=true){
 draw(fill({points:p.map(q=>[q[0],q[1],1]),color:col,opacity:opacity,brush:"plain",curve:curve}))
}
function dot(x,y,d,col,op=1){
 line([[x,y]],col,d,op)
}
function oval(x,y,w,h,col,op=1){
 shape(range(24).map(i=>[x+w*Math.cos(i*Math.PI/12),y+h*Math.sin(i*Math.PI/12)]),col,op)
}
function bar(x,x2,y,w,col,op=1){
 line([[x,y],[x2,y]],col,w,op)
}


// Sky: long wet bands, scumbled and combed with finer threads.
let dusk=[[0,[4,11,37]],[72,[20,39,71]],[154,[60,84,111]],[218,[93,115,138]],[267,[136,143,160]],[307,[172,147,166]],[348,[225,148,158]],[373,[251,163,152]],[397,[255,198,159]]]
function skyLine(x,y,len,amp){
 let phase=r(0,6),fr=r(1.4,4), z=j(0.5), bend=j(1)
 return range(27).map(i=>{
 let t=i/26
 return [x+t*len,y+amp*(z*t+Math.sin(phase+fr*t)*bend+0.35*Math.sin(11*t+phase)+j(0.13)),Math.min(1,.06+Math.min(i,26-i)*.25)*r(.52,1)]
 })
}
for(let y=-6;y<409;y+=2){
 line(skyLine(-184,y,1370,2),c(ramp(dusk,y+j(2))),10)
}
for(let i=0;i<440;i++){
 let y=r(-4,400),x=r(-450,300)
 let light=r(0,1)<.51
 let col=c(tint(ramp(dusk,y),light?[255,220,210]:[14,25,57],r(.05,.27)))
 line(skyLine(x,y,r(780,1480),r(2,9)),col,r(1,6.5),r(.11,.52),i%3==1?"paint":"plain")
}
for(let i=0;i<420;i++){
 let y=r(-3,399),x=r(-500,800)
 line(skyLine(x,y,r(150,980),r(2,8)),pick(["#101e44","#f6c8bc","#ffe6c2","#162243"]),r(1,1.8),r(.02,.115))
}
for(let i=0;i<75;i++){
 let x=r(5,994),y=r(5,269)
 if(y>209&&r(0,1)>.42)continue
 let d=i%8==0?r(2.6,3.7):r(1,2.25)
 if(d>2.6)dot(x,y,d*2,"#ffe8c5",.08)
 dot(x,y,d,pick(["#fff5dc","#fff3dd","#edece5","#ffefc5"]),r(.53,.99))
}


// Headlands in the last pink light
let ridges=[
 [[-10,329],[36,342],[78,351],[104,348],[130,343],[156,352],[176,354],[209,346],[243,355],[268,363],[311,365],[335,373],[363,369],[402,376],[430,384],[478,390]],
 [[-10,337],[36,346],[65,330],[78,331],[115,347],[127,345],[161,357],[199,359],[221,365],[256,362],[285,370],[300,368],[340,379],[382,378],[423,385],[450,391]],
 [[-10,331],[10,338],[36,336],[60,342],[91,341],[133,356],[155,353],[180,360],[216,363],[247,373],[267,372],[309,381],[344,382],[388,389],[403,392]],
 [[-10,345],[19,342],[53,353],[72,350],[114,362],[139,361],[182,369],[209,369],[251,380],[279,379],[318,386],[362,391]]]
for(let i=0;i<4;i++){
 let a=ridges[i],p=[]
 for(let k=1;k<a.length;k++){
 let l=a[k-1],m=a[k]
 for(let u=0;u<1;u+=.15){
 let f=u*u*(3-2*u)
 p.push([mix(l[0],m[0],u),mix(l[1],m[1],.55*u+.45*f)+j(.68)])
 }
 }
 p.push([a[a.length-1][0],392],[-10,392])
 shape(p,["#906e82","#665e79","#414b66","#283954"][i],[.54,.64,.83,.87][i],false)
}
for(let i=0;i<63;i++){
 let y=r(353,392),x=r(-190,90)
 line(skyLine(x,y,r(190,415),2),pick(["#b6a6b2","#776d84","#303958"]),r(1,3),r(.04,.15),"paint")
}
for(let y=382;y<393;y+=1){
 bar(0,487,y,2,"#f3a596",(y-381)*.009)
}
bar(-5,1005,394,4,"#ffd09f")
bar(-5,1005,398.7,6,"#34405a")
bar(-5,1005,400,1.5,"#1b3249")
bar(-5,1005,402.5,2,"#ffbb98")
bar(-5,1005,404,1.5,"#fdd5aa")


// Sea underpainting
seed=78412
let sea=[[402,[204,147,134]],[455,[183,126,119]],[555,[134,93,88]],[642,[100,75,79]],[762,[70,51,67]],[872,[52,38,57]],[1000,[34,25,44]]]
let catchLight=[[400,[255,196,166]],[500,[232,168,141]],[645,[198,145,132]],[753,[169,120,114]],[867,[141,103,107]],[1000,[110,84,102]]]
let hollow=[[400,[99,72,86]],[475,[75,51,69]],[582,[46,32,54]],[770,[17,13,34]],[1000,[8,7,22]]]
function pool(x,y){
 let t=(y-402)/598
 let center=541+21*t+64*t*t+11*Math.sin(y*.023)
 let dx=(x-center)/(65+213*t),dy=(y-710)/218
 return Math.exp(-dx*dx-dy*dy)
}
for(let y=410;y<1020;y+=3){
 bar(-20,1020,y,11,c(ramp(sea,y+j(9))))
 for(let f=1.4;f>.01;f-=.24){
 let t=(y-402)/598,x=541+21*t+64*t*t+11*Math.sin(y*.023),w=f*(65+213*t)+j(22)
 bar(x-w,x+w,y,10,"#ffab30",.063*pool(x,y))
 }
}
for(let i=0;i<600;i++){
 let x=r(-100,1000),y=r(410,1000)
 line(skyLine(x,y,r(60,470),r(1,7)),pick(["#242342","#f4b380","#e88472","#1b1025"]),r(1,8),r(.04,.17),"paint")
}
// Each scallop has a shaded keel, a ribbon of reflected sky, sometimes a flash of gold.
function curl(x,y,w,h,k){
 return [[x-w*.5,y-h*.9,r(.16,.47)],[x-w*.29,y-h*.26+k*.46,r(.63,.93)],[x+w*j(.09),y+j(.12*h),1],[x+w*.31,y-h*r(.17,.48)+k*.62,r(.56,1)],[x+w*.5,y-h+k,r(.14,.44)]]
}
function shift(p,dx,dy,s){
 return p.map(v=>[v[0]+dx,v[1]+dy,v[2]*s])
}
for(let y=405;y<1035;){
 let t=(y-405)/600
 let spacing=2+10*t, unit=11+49*t
 let phase=r(0,7)
 for(let x=-50;x<1060;){
 let step=unit*r(.65,1.35)
 let w=step*r(1.1,1.51)
 let h=spacing*r(.55,1)
 let yy=y+spacing*(j(.28)+.31*Math.sin(phase+x/58))
 let p=curl(x,yy,w,h,j(.44*h))
 let g=pool(x,yy)
 let shine=clamp(g*r(.52,1.8)+j(.09))
 let dark=tint(ramp(hollow,yy),[121,54,27],g*r(.36,1))
 let light=tint(ramp(catchLight,yy),[255,183,45],shine)
 let size=spacing*r(.55,1.015)
 line(p,c(dark),size,r(.48,.94)*(.45+.55*clamp(t*4)))
 let edge=shift(p,j(w*.05),-size*r(.44,.76),1)
 line(edge,c(light),Math.max(1,size*r(.44,.87)),r(.29,.74),t>.08&&Math.sin(x)>1.1-.91*clamp(t*2.8)?"paint":"plain")
 if(t>.19&&Math.cos(.31*x)>.05){
 let glaze=tint(tint([138,133,142],[63,54,78],t),[246,165,43],clamp(shine*1.4))
 line(shift(edge,w*.025,-.16*size,1),c(glaze),Math.max(1,size*.66),.23*clamp(5*t-.95),"paint")
 }
 if(r(0,1)<.35+.58*g){
 let pct=r(.3,.85)
 let q=curl(x+j(w*.14),yy-size*.92,pct*w,h*pct*.78,j(.35*h))
 let glint=tint(ramp(catchLight,yy-60),[255,232,137],clamp(shine*1.4))
 line(q,c(glint),Math.max(1,size*r(.15,.35)),r(.36,.87),t>.08&&Math.cos(x)>1.1-.61*clamp(t*2.8)?"paint":"plain")
 if(t>.25){
 line(shift(q,-1,-1,1),c(glint),Math.max(1,size*.13),.32)
 }
 }
 if(t>.145&&r(0,1)<.64){
 line(shift(p,j(w*.13),size*r(.04,.4),1),c(dark),Math.max(1,size*r(.25,.71)),r(.27,.67),"paint")
 }
 x+=step
 }
 y+=spacing*r(.82,1.12)
}

// Strands of warm light between the darker scallops
seed=7293
for(let i=0;i<594;i++){
 let x=r(278,912),y=r(450,985)
 let t=(y-405)/600
 let g=pool(x,y)
 if(r(.15,.95)>g)continue
 let w=(13+t*42)*r(.45,1.12)
 let q=curl(x,y,w,w*r(.06,.15),j(w*.05))
 let warm=pick(["#ffd770","#ef983e","#ffce3c","#ffe096","#ffb221"])
 let fade=clamp((954-y)/94)
 line(q,warm,1+t*r(1,4),r(.38,.92)*fade,"paint")
 line(shift(q,2,-1,1),"#ffe189",1+t,r(.2,.72)*fade)
}


// Five quiet patches of reflected sky
seed=99274
function patch(x,y,w,h,stars){
 function band(a,b,cut,dip,col,op){
 let p=[]
 for(let i=0;i<=24;i++){
 let v=i/12-1
 let round=Math.sqrt(Math.max(0,1-v*v))
 p.push([x+w*v*cut,y+h*(a+b*round+dip*v*v+.009*Math.sin(i*.9)),.12+.88*Math.min(1,Math.min(i,24-i)/3)])
 }
 line(p,col,Math.max(1,h*.071),op)
 }
 let outer=[[-1,-.12],[-.91,-.48],[-.66,-.79],[-.35,-.94],[.02,-1],[.38,-.9],[.68,-.67],[.91,-.35],[1,-.04],[.93,.24],[.71,.58],[.4,.86],[.08,1],[-.32,.94],[-.66,.74],[-.9,.4]]
 function ovalLayer(base,sx,sy,col){
 shape(outer.map(q=>[x+w*q[0]*sx,y+h*(base+sy*q[1])]),col)
 }
 ovalLayer(0,1,1,"#18263f")
 ovalLayer(-.09,.985,.894,"#283954")
 ovalLayer(-.196,.97,.756,"#445671")
 ovalLayer(-.285,.941,.607,"#59647a")
 ovalLayer(-.379,.903,.488,"#787b8d")
 ovalLayer(-.443,.844,.381,"#ac8d99")
 ovalLayer(-.50,.746,.29,"#d59699")
 ovalLayer(-.565,.635,.205,"#edaa9e")
 let layers=[[0,[244,177,165]],[.24,[188,145,152]],[.46,[118,118,142]],[.68,[75,86,112]],[.99,[28,42,68]]]
 for(let i=0;i<52;i++){
 let t=i/52
 let cutoff=Math.sqrt(1-(1.69*t-.79)*(1.69*t-.79)) * r(.82,.97)
 let a=-.73+1.58*t
 band(a,r(-.04,.04),cutoff,-.29*a-.05,c(ramp(layers,t+j(.1))),r(.41,.8))
 }
 band(-.65,-.01,.51,.076,"#ffd0aa",.67)
 band(-.48,.02,.54,.025,"#f5c7ae",.48)
 band(-.32,-.02,.73,.11,"#e9b1aa",.58)
 band(.24,.1,.76,-.095,"#8290a2",.43)
 band(.46,.14,.61,-.12,"#8992a2",.38)
 band(.66,.19,.55,-.08,"#202f4d",.48)
 if(stars){
 for(let i=0;i<stars.length;i++){
 let s=stars[i]
 dot(x+s[0]*w,y+s[1]*h,s[2],"#fff4d1",s[3])
 }
 }
}
patch(832,469,38,7.5)
patch(992,538,83,17)
patch(146,590,57,13.7)
patch(338,934,101,26,[[-.42,.19,1.7,.88],[-.13,.56,1.5,.75],[.49,.22,2.3,.9],[.64,-.05,1.1,.85]])
patch(851,875,130,35,[[-.58,.2,1.5,.81],[-.06,.57,2,.94],[.42,.43,1.6,.88],[.51,-.06,2.1,.95],[.73,.21,1.3,.8]])


// The boat's pool of shadow, dragged sideways with the tide
seed=10510
function shade(x,y,w,h,color,op,rough){
 let p=range(88).map(i=>{
 let t=i*Math.PI/44
 let q=1+j(rough)
 return [x+w*q*Math.cos(t),y+h*q*Math.sin(t)-.035*w*q*Math.cos(t)]
 })
 shape(p,color,op)
}
shade(508,790,299,49,"#28182c",.42,.055)
shade(515,785,289,45,"#15152a",.57,.067)
shade(521,783,269,41,"#160f20",.79,.05)
shade(492,780,213,32,"#080e1d",.83,.05)
shade(478,797,168,27,"#775772",.53,.054)
shade(479,794,152,23,"#948090",.45,.05)
for(let i=0;i<170;i++){
 let v=r(-1,1), u=r(-1,1)
 let x=506+v*278,y=788+u*43*Math.sqrt(1-v*v)-v*10
 let col=pick(["#140e22","#2e1723","#11172d","#150e23","#644039"])
 if(y>786&&x>341&&x<609&&y<817)col=pick(["#b09ba2","#683a42","#a78d90","#58435e"])
 let w=r(14,87)
 line(curl(x,y,w,j(4),j(2)),col,r(1,7),r(.19,.48),pick(["paint","plain"]))
}
for(let i=0;i<44;i++){
 let x=r(340,670),y=r(818,853)
 line(curl(x,y,r(16,69),r(1,6),j(2)),pick(["#32202a","#171120","#793f22"]),r(2,6),r(.29,.74))
}


// A receding string of dark floats
seed=16502
for(let y=408;y<664;){
 let t=(y-405)/257
 let x=194+66*Math.pow(t,1.53)+j(t*3+1)
 let size=.84+5.8*t*t
 let q=size*r(.76,1.24)
 shape([[x-q,y+j(q*.26)],[x-.28*q,y-q*r(.68,1.31)],[x+.76*q,y-.45*q],[x+q,y+.24*q],[x,y+q*r(.64,1.2)]],"#100f1d",r(.87,1),r(0,1)<.61)
 y+=r(4,7)+t*10
}
shape([[249,670],[256,666],[262,672],[257,681],[250,679]],"#0a0d19",.96,false)
oval(244,689,6,7,"#0c0e1b")
// Tooth of the surface
draw(fill({points:[[-4,-4,1],[1004,-4,1],[1004,1004,1],[-4,1004,1]],color:"#292039",opacity:.018,brush:"crayon",curve:false}))
draw(fill({points:[[-4,-4,1],[1004,-4,1],[1004,1004,1],[-4,1004,1]],color:"#ffdfb5",opacity:.009,brush:"crayon",curve:false}))


// Anchor and its hawser
seed=4486
for(let i=0;i<12;i++)oval(78,896,152-9*i,85-5*i,"#ba9086",.022)
let iron="#070a16"
let crown=[[47,885,.43],[48,897,.86],[51,906,.94],[58,914,1],[68,920,1],[84,926,.89],[99,926,.61],[106,922,.17]]
line([[94,870],[63,917]],iron,10)
line(crown,iron,11)
line([[61,871,.62],[77,882,1],[97,894,.84]],iron,8.7)
shape([[42,899],[46,880],[56,896],[48,893]],iron,1,false)
shape([[96,915],[110,921],[98,932],[100,925]],iron,1,false)
line([[48,896,.5],[53,906,.84],[61,914,1],[71,920,.6],[87,925,.24]],"#766371",2.1,.84,"paint")
line([[95,871],[65,915]],"#625865",1.75,.78)
line([[91,872],[82,885],[65,911]],"#171628",2.2,.89)
line([[64,870],[78,880],[97,892]],"#443744",1.5,.85,"paint")
line([[92,874],[89,869],[92,863],[98,862],[102,866],[100,872],[95,874],[92,874]],iron,5)
// Plies following a single S curve
let hawser=[[279,672,1],[269,693,1],[251,718,1],[220,742,1],[204,763,1],[192,791,1],[174,809,1],[136,827,1],[112,842,1],[96,864,1]]
line(hawser,"#34212b",11,.76)
line(hawser,"#96715b",9.7)
line(hawser,"#dfb88a",7)
let fibers=along({points:hawser,step:2,curve:true})
function ply(off,amp,freq,phase,col,w,op){
 let p=fibers.map((q,i)=>{
 let a=q[3]*Math.PI/180, k=off+Math.sin(phase+i*freq)*amp+j(.21)
 return [q[0]+Math.sin(a)*k,q[1]-Math.cos(a)*k,r(.64,1)]
 })
 line(p,col,w,op)
}
ply(-3,.25,.65,0,"#ffe5b3",1.65,.94)
ply(2.5,.29,.34,.7,"#fff0c6",1.8,.88)
ply(.2,.41,.47,.4,"#ffedbd",2.5,.9)
ply(1,.33,.38,2,"#a97452",1,.8)
ply(0,3,.64,0,"#986841",1.25,.6)
ply(0,3,.64,.66,"#ffebbf",1.8,.69)
for(let i=0;i<3;i++){
 line([[99+i*2,853-i*3],[104+i*2,858-i*3],[107+i*2,859-i*3]],"#7d5439",4)
 line([[99+i*2,852-i*3],[104+i*2,857-i*3],[107+i*2,858-i*3]],"#efd2a0",2.3)
}
line([[98,861],[95,866],[97,869],[100,868]],"#d7b286",3.4)


// Lamplight
function aura(x,y,w,h,col,op,n){
 for(let i=0;i<n;i++)oval(x,y,w*(1-i/n),h*(1-i/n),col,op)
}
aura(560,604,96,102,"#ffa627",.036,24)
aura(560,604,45,49,"#ffbf31",.061,22)
let post=[[533,691,1],[529,651,.93],[525,608,.84],[520,564,.73],[520,561,.69]]
line(post,"#351f1c",10)
line(shift(post,1,0,1),"#744024",7.2)
line(shift(post,2,0,1),"#b46c31",3.4,.89,"paint")
line(shift(post,-2,0,1),"#321c18",2.2,.9)
line(shift(post,3,0,1),"#d79745",1.45,.76)
line([[519,565,1],[543,564,.92],[571,565,.71]],"#3e211d",7.6)
line([[522,566],[542,565],[571,566]],"#a85b27",3)
line([[526,567],[545,566],[571,567]],"#eaa54b",1.25)
for(let i=0;i<3;i++){
 line([[517+i*2,562],[520+i*2,569]],"#2b1715",1.4)
}
line([[561,565],[561,573]],"#2b1513",2.8)
line([[552,585],[554,578],[560,572],[566,577],[569,585]],"#5d3116",2.2)
shape([[549,585],[572,585],[574,601],[572,618],[561,622],[549,618],[546,603]],"#b45e17")
shape([[550,585],[571,585],[573,599],[571,616],[560,619],[549,616],[547,600]],"#ffb515")
shape([[552,586],[569,586],[571,600],[569,615],[560,617],[551,615],[549,600]],"#ffdf32")
aura(560,602,18,27,"#fff982",.2,9)
oval(560.4,601,6.15,14.8,"#fffdd4")
oval(560.6,600,4.5,13,"#fffff7")
line([[549,584],[546,601],[548,618]],"#a6440d",1.7)
line([[572,584],[575,600],[573,618]],"#934113",1.7)
shape([[546,585],[550,581],[553,580],[555,577],[565,577],[567,580],[571,581],[575,585],[571,587],[551,587]],"#46221a")
line([[548,585],[559,584],[573,585]],"#8d4011",2.6)
line([[551,587],[560,586],[571,587]],"#fb8e0a",1.7)
shape([[547,617],[561,619],[574,617],[573,621],[568,624],[553,624],[548,621]],"#48251a")
line([[548,618],[560,620],[573,618]],"#ad4e0d",2.8)
line([[553,623],[560,624],[567,623]],"#8b3917",1.4)
aura(560,602,29,32,"#ffdd30",.026,10)
oval(560.5,601,4.2,12.85,"#fffff3")


// Hull: loft the sheer, rubbing strake, chine and waterline together.
seed=98122
let rails=[
 [[282,674],[316,685],[359,693],[409,698],[459,698],[515,694],[568,685],[618,671],[665,652],[689,640]],
 [[300,709],[333,720],[374,730],[419,735],[466,736],[518,732],[566,725],[613,712],[652,695],[677,679]],
 [[325,751],[355,757],[392,763],[428,767],[470,768],[520,764],[565,758],[607,750],[644,738],[661,725]],
 [[342,778],[366,784],[397,788],[433,790],[474,789],[517,784],[560,777],[600,768],[633,757],[650,746]]
]
function spline(a,t){
 let z=clamp(t)*(a.length-1)
 let k=Math.min(a.length-2,Math.floor(z)),s=z-k
 let p=a[Math.max(0,k-1)],q=a[k],u=a[k+1],v=a[Math.min(k+2,a.length-1)]
 function cubic(i){
 return q[i]+.5*s*(u[i]-p[i]+s*(2*p[i]-5*q[i]+4*u[i]-v[i]+s*(3*(q[i]-u[i])+v[i]-p[i])))
 }
 return [cubic(0),cubic(1)]
}
function plank(t,h){
 let i=Math.min(2,Math.max(0,Math.floor(h)))
 let a=spline(rails[i],t),b=spline(rails[i+1],t)
 return [mix(a[0],b[0],h-i),mix(a[1],b[1],h-i)]
}
function field(a,b,col,op=1,x1=0,x2=1){
 let p=range(51).map(i=>plank(mix(x1,x2,i/50),a))
 let q=range(51).map(i=>plank(mix(x2,x1,i/50),b))
 shape(p.concat(q),col,op,false)
}
function wood(a,b,h,w,col,op,brush="plain",wiggle=.48,taper=.7){
 let n=Math.ceil((b-a)*33)+3, tilt=j(.017),wave=r(0,6)
 let p=range(n+1).map(i=>{
 let s=i/n,q=plank(mix(a,b,s),h+tilt*(s-.5))
 return [q[0],q[1]+wiggle*(j(.62)+.63*Math.sin(wave+7*s)),(i==0||i==n)?taper:r(.6,1)]
 })
 line(p,col,w,op,brush)
}
field(0,3,"#141624")
field(0,1.05,"#235052")
field(.87,2.08,"#143744")
field(1.95,2.99,"#802f26")
let boards=[
 [0,[20,40,48]],[.25,[26,59,64]],[.41,[49,84,81]],[.66,[32,73,75]],[.84,[18,60,68]],[1,[13,30,46]],
 [1.17,[18,45,57]],[1.38,[34,66,69]],[1.65,[26,58,63]],[1.96,[15,34,47]],
 [2,[126,48,33]],[2.21,[161,61,36]],[2.54,[141,49,32]],[2.8,[109,38,31]],[3,[68,26,27]]]
for(let i=0;i<69;i++){
 let h=i/23
 field(h,h+.058,c(ramp(boards,h)),.92)
}
// Muted verdigris and light from above
for(let i=0;i<15;i++){
 let k=i/15
 wood(.43+j(.13),.999,.21+k*.57,8,"#8ea98d",.28,"paint")
 wood(.63+j(.12),.995,.29+k*.45,6,"#b0b492",.25,"paint")
 wood(.54+j(.18),.998,1.17+k*.55,7,"#5f857a",.22,"paint")
 wood(.52+j(.24),.99,2.1+k*.56,4,"#e47038",.27,"paint")
}
for(let i=0;i<440;i++){
 let a=r(0,.975),b=Math.min(1,a+r(.04,.52)),h=r(.16,2.98)
 let col=pick(["#94ae95","#64958a","#0a182c","#091822","#355e61"])
 if(h>2)col=pick(["#f88441","#c94c29","#4a191d","#481622","#83221e"])
 wood(a,b,h,r(1,4.2),col,r(.15,.61),pick(["plain","paint","paint"]),.72,.17)
}
wood(0,1,.24,6,"#0e202c",.74)
wood(.02,.98,.31,2.6,"#819382",.62)
wood(.05,.99,.599,3,"#0c2a37",.6)
wood(.36,.98,.639,2,"#a2b29d",.65)
wood(0,1,1.39,3.4,"#0a1a2a",.74)
wood(.04,.98,1.45,2.8,"#58877d",.56)
wood(0,1,1.76,3.3,"#081c2d",.66)
wood(0,1,1.955,4,"#101926",.86)
wood(.03,.95,2.045,2.8,"#ed7745",.66)
wood(.03,.97,2.43,3,"#651e18",.78)
wood(.07,.89,2.81,2.6,"#421824",.81)
wood(0,1,2.99,4.4,"#341621",.84)
field(.859,1.136,"#091b2a",.96)
wood(0,1,1,10,"#0d1929",.89,"paint")
wood(.02,1,.86,2.2,"#46706d",.9)
wood(.72,1,.824,2.7,"#a7b198",.75)
wood(.029,.964,1.15,2,"#0a1b26",.9)
wood(.12,.78,1.19,2.2,"#54716a",.71)
line([[284,678,.6],[299,708,1],[324,751,.9],[342,778,.26]],"#14222c",4.6,.88)
line([[688,643],[676,683],[661,725],[650,746]],"#132331",5,.85)
line([[686,645],[671,683],[656,725],[648,741]],"#b4ac80",2.4,.66,"paint")
line([[681,659],[670,684],[656,716]],"#638577",3,.85)
// Cream gunwale
let rail=[[271,669],[287,674],[318,683],[359,691],[409,696],[459,697],[516,693],[568,684],[616,671],[664,651],[689,638]]
function trim(d,col,w,op,brush,lo,hi,tip){
 let p=range(53).map(i=>{
 let t=mix(lo,hi,i/52)
 let a=spline(rail,t)
 return [a[0],a[1]+d+j(.38),(tip&&i==52)?.32:r(.8,1)]
 })
 line(p,col,w,op,brush)
}
trim(3,"#413229",16,.95,"plain",0,1,true)
trim(1.8,"#ad865b",14,1,"plain",0,1,true)
trim(0,"#ffe6ac",12,1,"plain",0,1,true)
trim(-3.5,"#fff4d3",5.5,1,"plain",0,1,true)
trim(4.2,"#f6d8a1",4,.96,"plain",0,1,true)
for(let i=0;i<33;i++){
 let a=r(0,.81)
 trim(r(-4,5),pick(["#fffbd9","#f4cc80","#fff0b4","#fffbe5","#c29464"]),r(1.2,3.4),r(.35,.8),"paint",a,Math.min(1,a+r(.18,.76)),true)
}
trim(-4.6,"#fff9df",2.6,.97,"plain",0,1,true)
trim(.8,"#fff4c8",2.3,.97,"plain",.08,1,true)
trim(6,"#bf9868",1.4,.75,"plain",.02,.968,true)
shape([[679,637],[686,633],[692,631],[691,640],[686,648],[684,642]],"#ffefbd",.98,false)
line([[676,640],[685,635],[691,632]],"#fffbdd",2)
for(let i=0;i<2;i++){
 let x=276+i*5,y=665+i*1.5
 line([[x+2,y],[x-1,y+6],[x-4,y+12]],"#80563a",5.2)
 line([[x+1,y],[x-2,y+6],[x-5,y+12]],"#f7dfae",3.5)
 line([[x,y],[x-3,y+6],[x-6,y+12]],"#fff2c8",1.3)
}


// Broken light
seed=12421
aura(562,811,38,40,"#f28310",.032,17)
let broken=[[780,559,15],[785,563,24],[790,554,17],[793,566,36],[797,558,16],[802,564,28],[805,560,45],[811,560,31],[815,554,23],[821,567,15],[826,559,32],[833,553,13],[837,568,22],[846,557,10],[856,563,18]]
for(let i=0;i<broken.length;i++){
 let a=broken[i],y=a[0],x=a[1],w=a[2]
 let p=curl(x,y,w,r(.2,1.8),j(1.6))
 line(p,"#d36412",r(4.5,7),.81)
 line(shift(p,1,-.75,1),"#ffba0d",r(2.4,4.8),.97)
 if(i<11)line(shift(p,-1,-1,1),"#fff64a",r(1.5,3),.97)
 if(i<7)bar(x-w*.15,x+w*.19,y-1,1.4,"#fffdd4")
}

