
const pi = Math.PI;
const tau = 2*pi;
const P = (x,y) => [x,y,1];
const line = (points,color,width,opacity,brush) => draw(stroke({points,color,width,opacity,brush,curve:false}));
const area = (points,color,opacity) => draw(fill({points,color,opacity,brush:'plain',curve:false}));
const dot = (x,y,c,w,o) => line([P(x,y)],c,w,o,'plain');
const rim = (x,y,r,n,phase,amp) => range(n+1).map(i => {
 const a=i*tau/n+phase;
 const d=r*(1+amp*Math.cos(12*a));
 return P(x+d*Math.cos(a),y+d*Math.sin(a));
});
area([P(0,0),P(1000,0),P(1000,1000),P(0,1000)],'#101b22',1);
for (let i=0;i<100;i++){
 const y=i*10;
 const x=180+200*Math.sin(i*.03);
 line([P(0,y+160),P(x,y),P(750,y-70),P(1000,y-180)],i%2===0?'#287572':'#284d62',40,.07,'watercolor');
}
for(let i=0;i<2300;i++){
 const x=Math.random()*1000;
 const y=Math.random()*1000;
 dot(x,y,i%4===0?'#d0c6a3':'#71a89e',1+Math.random()*3,.05+Math.random()*.22);
}
const small = (x,y,a,l,w) => {
 const xy=(u,v)=>P(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a));
 const outline=range(73).map(i=>{const t=i*tau/72;return xy(l*Math.cos(t),w*Math.sin(t)*(1-.32*Math.cos(2*t)));});
 area(outline,'#387371',.28);
 line(outline,'#8dbdb3',1.8,.75,'plain');
 line([xy(-l,0),xy(l,0)],'#a2d0be',1,.6,'plain');
 for(let i=1;i<24;i++){
 const u=(i-12)*l/12;
 const z=u/l;
 const v=w*Math.sqrt(1-z*z)*(1-.32*(2*z*z-1));
 line([xy(u-2,-v),xy(u,0),xy(u-2,v)],'#6eaaa1',1,.62,'plain');
 }
};
small(795,696,-.76,99,23);
small(204,780,.45,48,13);
small(767,212,.87,52,13);
small(859,568,1.09,24,7);
small(121,289,-.9,24,7);
const x=453;
const y=448;
const r=268;
for(let i=0;i<16;i++){
 const d=322-i*3;
 area(rim(x+5,y+9,d,144,0,.014),'#347b7d',.034);
}
area(rim(x,y,r,288,0,.012),'#1d393e',1);
for(let i=0;i<21;i++){
 const d=r-i*9;
 area(rim(x-2,y-3,d,144,0,.011),i%3===0?'#699b87':'#38766c',.065);
}
const polar=(a,d)=>P(x+d*Math.cos(a),y+d*Math.sin(a));
for(let k=0;k<12;k++){
 const a=k*tau/12;
 const edge=(s,max) => range(30).map(i=>{
 const t=i/29;
 return polar(a+s*(.032+.18*t+.022*Math.sin(pi*t)),59+t*max);
 });
 area(edge(-1,195).concat(edge(1,195).reverse()),k%2===0?'#658e76':'#355f57',.28);
 line(edge(-1,200),'#e7bb7f',1.2,.74,'plain');
 line(edge(1,200),'#e7bb7f',1.2,.74,'plain');
 for(let j=0;j<25;j++){
 const d=67+j*7.45;
 const half=.032+.18*j/25+.022*Math.sin(pi*j/25);
 const count=2+Math.floor(j*.55);
 for(let h=0;h<count;h++){
 const b=a+half*(2*(h+.5)/count-1)+.009*Math.sin(j*.74+k);
 const p=polar(b,d);
 const s=1.35+2.1*(j/25);
 dot(p[0]+.9,p[1]+1.2,'#10272e',s+1.75,.84);
 dot(p[0],p[1],'#dec48f',s,(.35+.45*Math.random()));
 }
 }
}
for(let i=0;i<5;i++){
 line(rim(x,y,261+3*i,360,0,.012),i%2===0?'#d8bc86':'#77a58d',i===2?2.4:1,.76,'plain');
}
for(let i=0;i<180;i++){
 const a=i*tau/180;
 const d=260*(1+.012*Math.cos(a*12));
 line([polar(a,d-6),polar(a+.005,d+12)],'#c2a474',1,.63,'plain');
}
area(rim(x,y,66,144,0,.09),'#285052',.96);
line(rim(x,y,65,144,0,.09),'#d4c291',1.8,.76,'plain');
for(let i=0;i<166;i++){
 const a=i*2.399963;
 const p=polar(a,4.35*Math.sqrt(i));
 dot(p[0]+1,p[1]+1,'#0f2e34',4,.81);
 dot(p[0],p[1],i%4===0?'#f8d89b':'#91ba9e',2.7,.58);
}
for(let i=0;i<77;i++){
 const a=3.65+i*.016;
 const p=polar(a,273*(1+.012*Math.cos(a*12)));
 dot(p[0],p[1],'#fce3ae',1.8+1.8*Math.random(),.65);
}
line([P(759,878),P(885,878)],'#afc5ad',1.5,.72,'plain');
for(let i=0;i<=5;i++)line([P(759+i*25.2,878),P(759+i*25.2,878-(i%5===0?10:4))],'#afc5ad',1.5,.72,'plain');
