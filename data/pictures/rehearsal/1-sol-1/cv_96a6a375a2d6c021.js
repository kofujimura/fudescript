
const poly = (p,c,o) => fill({brush:'plain',points:p.map(a=>[a[0],a[1],1]),color:c,opacity:o,curve:false});
const line = (p,c,w,o,b,k) => stroke({brush:b,points:p.map(a=>[a[0],a[1],1]),color:c,width:w,opacity:o,curve:k});
const box = (x,y,w,h,c,o) => poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,o);
const dot = (x,y,w,c,o) => line([[x,y]],c,w,o,'plain',false);
draw(box(0,0,1000,1000,'#10141e',1));
for(let i=0;i<6500;i++){
 const x=Math.random()*1000; const y=Math.random()*1000;
 draw(dot(x,y,1+Math.random()*2,i%3===0?'#adadbf':'#5b6679',.06+Math.random()*.16));
}
const portal = (x,y,rx,h,ry,c) => {
 const top = range(61).map(i=>[x+rx*Math.cos(Math.PI*i/60),y-ry*Math.sin(Math.PI*i/60)]);
 return poly([[x+rx,y+h],...top,[x-rx,y+h]],c,1);
};
draw(portal(295,385,170,295,185,'#656b7d'));
draw(portal(295,385,166,291,181,'#242939'));
draw(portal(295,385,151,276,164,'#121724'));
draw(portal(705,385,170,295,185,'#a38a73'));
draw(portal(705,385,166,291,181,'#493b3f'));
draw(portal(705,385,151,276,164,'#302936'));
for(let i=0;i<2100;i++){
 const x=130+Math.random()*745; const y=200+Math.random()*460;
 const right=x>500; const dx=x-(right?705:295);
 const up=Math.max(0,385-y);
 if(dx*dx/(149*149)+up*up/(163*163)<1){
  const f=right?1-Math.min(1,Math.abs(x-690)/185):.38;
  draw(dot(x,y,.6+Math.random()*2,right?'#eac6a6':'#839ab7',Math.random()*.28*f));
 }
}
for(let i=0;i<45;i++){
 const x=130+i*7.5;
 draw(line([[x,681],[x-30,704]],'#596179',1,.31,'plain',false));
 draw(line([[x+410,681],[x+433,704]],'#aa8671',1,.31,'plain',false));
}
draw(line([[102,705],[898,705]],'#706b78',1,.64,'plain',false));
const trail = [[249,541],[276,494],[315,488],[336,522],[311,549],[289,525],[325,485],[387,484],[444,551],[499,608],[559,572],[611,472],[677,424],[733,447],[750,410],[728,374],[706,409],[735,449],[771,460]];
for(let i=0;i<14;i++){
 draw(line(trail,'#f98248',42-i*2.7,.019+i*.004,'plain',true));
}
draw(line(trail,'#fba165',4,.95,'plain',true));
draw(line(trail,'#ffe4b4',1.45,1,'plain',true));
draw(dot(249,541,6,'#ffdfb6',1));
draw(dot(771,460,8,'#fff0d5',1));
for(let i=0;i<170;i++){
 const j=Math.floor(Math.random()*(trail.length-1));
 const t=Math.random(); const r=Math.random()-.5; const s=Math.random()-.5;
 const x=trail[j][0]*(1-t)+trail[j+1][0]*t+r*55;
 const y=trail[j][1]*(1-t)+trail[j+1][1]*t+s*55;
 draw(dot(x,y,1+Math.random()*2,'#ffbe81',Math.random()*.63));
}
for(let i=0;i<13;i++){
 const x=452+i*8;
 draw(line([[x,815],[x,815+(i===6?15:i%3===0?9:4)]],'#bf9a86',1,.64,'plain',false));
}
