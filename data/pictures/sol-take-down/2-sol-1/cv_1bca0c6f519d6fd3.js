
const f=(p,c,o=1,b='plain')=>draw(fill({brush:b,points:p.map(q=>[q[0],q[1],1]),color:c,opacity:o,curve:false}));
const s=(p,c,w,o=1,b='plain',curve=true)=>draw(stroke({brush:b,points:p.map(q=>[q[0],q[1],q[2]===undefined?1:q[2]]),color:c,width:w,opacity:o,curve:curve}));
const tau=6.2831853;
const r=()=>Math.random();
const cs=['#253e42','#3c5553','#46605b','#293b40','#655f51'];
f([[0,0],[1000,0],[1000,1000],[0,1000]],'#202f36');
for(let i=0;i<165;i++){
 const x=r()*1050-25,y=r()*1050-25;
 const w=25+r()*190,h=6+r()*79;
 f([[x-w,y-h*.3],[x-w*.37,y-h],[x+w*.65,y-h*.8],[x+w,y],[x+w*.4,y+h*.55],[x-w*.5,y+h]],cs[i%5],.19,'watercolor');
}
const pool=[[101,548],[135,453],[205,392],[240,284],[342,198],[512,179],[639,214],[729,174],[834,221],[919,310],[896,431],[839,509],[857,601],[791,708],[688,763],[600,846],[437,871],[357,813],[225,816],[123,728]];
f(pool,'#121f2b');
s(pool.concat([pool[0]]),'#969078',15,.64,'watercolor',false);
const inner=pool.map(p=>[500+(p[0]-500)*.94,520+(p[1]-520)*.94]);
f(inner,'#173742');
s(inner.concat([inner[0]]),'#5e9a94',4,.63,'plain',false);
for(let i=0;i<560;i++){
 const x=108+r()*803,y=180+r()*684;
 let inside=false;
 for(let j=0;j<inner.length;j++){
  const a=inner[j],b=inner[(j+1)%inner.length];
  if((a[1]>y)!=(b[1]>y) && x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 if(inside){
 const c=['#38858b','#8caa9b','#172730','#68b6ad','#294e62'][i%5];
 s([[x,y,.1],[x+5+r()*14,y-2,.7],[x+11+r()*18,y-4,.1]],c,1+r()*3,.25+r()*.36,'paint');
 }
}
for(let j=0;j<21;j++){
 const t=j*.30;
 const start=t+.07*r();
 const p=range(16).map(i=>{
 const a=start+i*.014; const rad=1+.13*r()*(i===0?1:0);
 return [505+rad*(301+17*Math.sin(t*5))*Math.cos(a),525+rad*(252+23*Math.sin(t*3))*Math.sin(a),.1+.85*Math.sin(i/15*3.14159)];
 });
 s(p,j%3===0?'#dfb47a':'#8accbd',2+j%3,.62,'plain');
}
const P=(x,y)=>[518+x*.93+y*.36,501-x*.36+y*.93];
const shell=[];
for(let i=0;i<=148;i++){
 const t=i*tau/148;
 const rr=1+.09*Math.cos(t*3)+.028*Math.sin(t*11);
 shell.push(P(rr*181*Math.cos(t),rr*140*Math.sin(t)));
}
f(shell.map(p=>[p[0]+14,p[1]+29]),'#0f2130',.8,'watercolor');
f(shell,'#a55e4d');
const band=['#a76551','#ca825b','#e3a66f','#efbd85','#f5ce95','#ac624f'];
for(let j=0;j<18;j++){
 const k=1-j*.042;
 f(shell.map(p=>[518+(p[0]-518)*k-20*(1-k),501+(p[1]-501)*k+28*(1-k)]),band[Math.floor(j/3)%6],.68,'watercolor');
}
for(let i=0;i<120;i++){
 const t=i*tau/120, rr=1+.09*Math.cos(t*3)+.028*Math.sin(t*11);
 const pp=range(16).map(j=>{
 const k=.49+j*.033;
 const a=t+.82*(1-k);
 const p=P(rr*181*k*Math.cos(a)-12*(1-k),rr*140*k*Math.sin(a)+13*(1-k));
 return [p[0],p[1],.09+.87*Math.sin(j/15*1.6)];
 });
 s(pp,i%5===0?'#723d3d':i%3===0?'#fff0b4':'#f6c286',i%5===0?2:1.4,.60,'plain');
}
const spiral=range(235).map(i=>{
 const u=i/234,a=u*11.5+2.2, k=.031*Math.exp(3.46*u);
 const p=P(-9+170*k*Math.cos(a),9+133*k*Math.sin(a));
 return [p[0],p[1],.27+u*.73];
});
s(spiral.map(p=>[p[0]+2,p[1]+3,p[2]]),'#743e40',13,.94,'plain');
s(spiral,'#ffdfa5',7,.97,'plain');
s(shell.concat([shell[0]]),'#f8c48c',2.4,.72,'paint');
for(let i=0;i<7;i++){
 const x=671+r()*100,y=567+r()*67,q=2+r()*7;
 s(range(23).map(j=>[x+q*Math.cos(j*tau/22),y+q*Math.sin(j*tau/22),.55]),'#9ed8c3',2,.64,'plain');
}
s([[43,68,.1],[45,46],[67,45,.1]],'#d7b78d',2,.58,'plain',false);
s([[932,955,.1],[955,954],[956,932,.1]],'#d7b78d',2,.58,'plain',false);
