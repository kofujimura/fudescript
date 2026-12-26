
const ink=(points,color,width,opacity=1,curve=false,brush='plain')=>draw(stroke({points,color,width,opacity,curve,brush}));
const area=(points,color,opacity=1,brush='plain')=>draw(fill({points,color,opacity,curve:false,brush}));
const rnd=(a,b)=>a+Math.random()*(b-a);
const p=(x,y)=>[x,y,1];
area([p(0,0),p(1000,0),p(1000,1000),p(0,1000)],'#212525');
for(let i=0;i<1600;i++){
 const x=rnd(0,1000),y=rnd(0,1000);
 ink([p(x,y),p(x+rnd(2,44),y+rnd(-1,1))],i%3===0?'#9b9080':'#070e11',rnd(1,2),rnd(.04,.15));
}
let sheet=[];
for(let i=0;i<28;i++)sheet.push(p(144+i*26,107+i*.46+rnd(-3,3)));
for(let i=0;i<31;i++)sheet.push(p(848-i*.4+rnd(-4,4),121+i*25));
for(let i=0;i<28;i++)sheet.push(p(836-i*26,890-i*.46+rnd(-3,3)));
for(let i=0;i<31;i++)sheet.push(p(135+i*.3+rnd(-3,3),876-i*25));
for(let i=12;i>0;i--)area(sheet.map(q=>p(q[0]+i*1.45,q[1]+i*1.2)), '#080c0d', .09);
area(sheet,'#cbb997');
for(let i=0;i<1700;i++){
 const x=rnd(147,827),y=rnd(124,867);
 ink([p(x,y),p(x+rnd(1,11),y+rnd(-1,1))],['#e9d8b2','#8b7152','#ac906c'][i%3],rnd(1,2.8),rnd(.09,.3));
}
for(let i=0;i<42;i++){
 const y=rnd(171,822),x=rnd(157,176);
 ink([p(x,y),p(x+rnd(1,25),y+rnd(-3,3))],'#244b59',rnd(2,7),rnd(.1,.35),false,'crayon');
}
for(let i=0;i<180;i++){
 const t=rnd(0,1),x=265+473*t+rnd(-29,29),y=230+516*t+rnd(-23,23);
 ink([p(x,y)],i%2?'#9f8463':'#f2debb',rnd(1,4),rnd(.10,.29));
}
const shadow=(ox,oy)=>[p(265+ox,230+oy),p(346+ox,321+oy),p(457+ox,442+oy),p(519+ox,509+oy),p(616+ox,620+oy),p(738+ox,746+oy)];
for(let i=0;i<9;i++)ink(shadow(4+i*.48,7+i*.64),'#534635',13-i*.7,.055,true);
for(const h of [[265,230],[738,746]]){
 const x=h[0],y=h[1];
 for(let i=0;i<31;i++){
  const a=rnd(0,6.283),r=rnd(5,13);
  ink([p(x+Math.cos(a)*r,y+Math.sin(a)*r),p(x+Math.cos(a)*(r+3),y+Math.sin(a)*(r+3))],i%2?'#eee0bd':'#8d7657',1,.48);
 }
 ink([p(x,y+1)],'#e7d5b0',19,.8);
 ink([p(x,y)],'#7e6a53',15);
 ink([p(x,y)],'#222728',10);
}
const line=shadow(0,0);
ink(line,'#61402c',6,.95,true);
ink(shadow(-1.2,.15),'#ad643a',3,.94,true);
ink(shadow(-1.9,.2),'#e1a66b',1,.94,true);
const fine=along({points:line,step:4,curve:true});
for(let i=1;i<fine.length-1;i++){
 const x=fine[i][0],y=fine[i][1];
 ink([p(x-1.8,y-.8),p(x+1,y-.2)],i%3?'#edb37b':'#513529',1,.55);
}
for(let i=0;i<21;i++)ink([p(806-i*6,830),p(806-i*6,830+(i%5===0?11:5))],'#34505b',1.1,.46);
