
const line=(p,c,w,o,b='plain',curve=false)=>stroke({brush:b,points:p,color:c,width:w,opacity:o,curve});
const area=(p,c,o,b='plain')=>fill({brush:b,points:p,color:c,opacity:o,curve:false});
const dot=(x,y,c,w,o)=>line([[x,y,1]],c,w,o);
draw(area([[0,0,1],[1000,0,1],[1000,1000,1],[0,1000,1]],'#171d23',1));
const r=()=>Math.random();
for(let j=0;j<100;j++)draw(line([[0,j*10,1],[1000,j*10+8,1]],'#70818b',1,0.035));
const sheet=(d,e)=>range(120).map(i=>{
 const s=Math.floor(i/30), t=(i%30)/30, f=(r()-0.5)*5;
 if(s===0)return [154+696*t+d,105+11*t+f+e,1];
 if(s===1)return [850-12*t+f+d,116+769*t+e,1];
 if(s===2)return [838-700*t+d,885-12*t+f+e,1];
 return [138+16*t+f+d,873-768*t+e,1];
});
draw(area(sheet(9,13),'#080c10',0.8));
draw(area(sheet(0,0),'#e2d5b7',1));
const plate=[[175,129,1],[826,140,1],[813,858,1],[162,847,1]];
draw(area(plate,'#163752',1));
draw(area(plate,'#326889',0.38,'watercolor'));
for(let i=0;i<250;i++){
 let y=146+r()*695, x=180+r()*624;
 draw(line([[x,y,0.7],[Math.min(x+30+r()*150,809),y+1,0.3]],i%3===0?'#78a1ab':'#0c2642',2+r()*4,0.085,'crayon'));
}
for(let i=0;i<7300;i++){
 let x=179+r()*630,y=143+r()*702;
 draw(dot(x,y,i%3===0?'#b2c1ae':'#091e38',0.6+r()*2,0.06+r()*0.19));
}
const p=[[261,745,0.5],[314,686,0.84],[399,658,1],[479,602,1],[464,532,0.9],[385,504,0.94],[352,454,0.83],[389,406,0.9],[473,421,0.94],[531,483,1],[578,493,0.93],[651,443,0.94],[666,365,0.8],[633,298,0.7],[678,236,0.52],[734,229,0.38]];
const item=along({points:p,step:4,curve:true});
for(let j=8;j>0;j--){
 for(let s=-1;s<=1;s+=2){
 let q=item.map((v,i)=>{
 let a=v[3]*Math.PI/180;
 let d=s*(j*4.2+2.2*Math.sin(i*0.08+j*0.9)+1.5*Math.sin(i*0.29+j));
 return [v[0]-Math.sin(a)*d,v[1]+Math.cos(a)*d,0.4+0.5*Math.sin(i*0.05+j)**2];
 });
 for(let k=0;k<q.length-9;k+=13){
 if(r()>0.19)draw(line(q.slice(k,k+7+Math.floor(r()*5)),j%2?'#8ea9a5':'#9ac3bc',1.1,0.18+(8-j)*0.026));
 }
 }
}
draw(line(p,'#90a9a1',24,0.23,'watercolor',true));
draw(line(p,'#c5c3a5',14,0.52,'crayon',true));
draw(line(p,'#e2d5b7',7,0.97,'plain',true));
for(let j=0;j<item.length;j++){
 const v=item[j]; const a=v[3]*Math.PI/180;
 const d=(r()-0.5)*7;
 draw(dot(v[0]-Math.sin(a)*d,v[1]+Math.cos(a)*d,'#55717a',0.7+r()*1.7,0.22));
}
for(const v of [p[0],p[p.length-1]]){
 draw(dot(v[0],v[1], '#a9a98f',15,0.72));
 draw(dot(v[0]+0.8,v[1]+1,'#0d202c',8,1));
}
for(let i=0;i<21;i++){
 let x=186+i*6.2,y=826+i*0.1;
 draw(line([[x,y,1],[x,y-(i%5===0?9:4),1]],'#d3ccb0',1,0.5));
}
