
const ink='#192b34', cream='#f3e4c3', gold='#ffbd64', rust='#a34940';
const P=(x,y)=>[x,y,1];
function area(p,c,o=1,b='plain'){draw(fill({brush:b,points:p,color:c,opacity:o,curve:false}));}
function line(p,c,w=1,o=1,cur=false,b='plain'){draw(stroke({brush:b,points:p,color:c,width:w,opacity:o,curve:cur}));}
function rect(x,y,w,h,c,o=1){area([P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)],c,o);}
function disk(x,y,r,c){area(range(100).map(i=>P(x+r*Math.cos(i*Math.PI/50),y+r*Math.sin(i*Math.PI/50))),c);}
function mountain(a,c){area(a.map(q=>P(q[0],q[1])).concat([P(943,651),P(57,651)]),c);}
rect(0,0,1000,1000,cream);
rect(51,51,898,898,ink);
rect(57,57,886,886,'#233a4a');
for(let i=0;i<56;i++){
 const t=i/55;
 const r=Math.floor(35+t*94), g=Math.floor(58+t*44), b=Math.floor(74+t*10);
 const hex=n=>'0123456789abcdef'[Math.floor(n/16)]+'0123456789abcdef'[n%16];
 rect(57,57+i*10,886,10,'#'+hex(r)+hex(g)+hex(b));
}
for(let i=0;i<800;i++){
 const x=60+Math.random()*875,y=60+Math.random()*580;
 line([P(x,y),P(x+2+Math.random()*5,y)],cream,1,0.10);
}
for(let i=0;i<52;i++){
 const x=85+Math.random()*830,y=83+Math.random()*350;
 if((x-500)*(x-500)+(y-339)*(y-339)>135*135){
 line([P(x,y)],cream,1+Math.random()*3,0.35+Math.random()*0.4);}
}
disk(500,339,113,'#e69b61');
disk(500,334,111,gold);
for(let i=0;i<420;i++){
 const y=229+Math.random()*210;
 const d=Math.sqrt(107*107-(y-334)*(y-334));
 const x=500-d+Math.random()*d*2;
 line([P(x,y),P(Math.min(500+d,x+Math.random()*21),y)],rust,1,0.17);
}
mountain([[57,556],[145,516],[192,527],[274,473],[348,524],[402,507],[518,569],[593,532],[692,452],[732,476],[790,488],[844,536],[943,488]],'#705c5c');
mountain([[57,575],[149,543],[252,567],[325,539],[410,596],[486,582],[559,593],[625,567],[667,578],[743,530],[804,558],[866,547],[943,568]],'#464b53');
rect(57,612,886,331,'#253e49');
for(let i=0;i<760;i++){
 const y=614+Math.random()*318,x=58+Math.random()*881;
 const d=(y-613)/330;
 const lit=Math.abs(x-500)<14+d*135 && Math.random()<0.75-d*0.46;
 line([P(x,y),P(Math.min(942,x+2+Math.random()*(7+d*47)),y)],lit?(i%3===0?gold:'#c7805b'):(i%3===0?'#50717a':'#192f3a'),1+Math.random()*(1+d*2),lit?0.43:0.58);
}
area([[57,632],[150,654],[224,696],[285,743],[346,770],[360,806],[293,821],[271,845],[212,861],[189,895],[120,928],[94,943],[57,943]].map(q=>P(q[0],q[1])),ink);
area([[943,668],[887,683],[839,730],[767,769],[717,804],[705,831],[761,854],[806,899],[854,943],[943,943]].map(q=>P(q[0],q[1])),ink);
function tower(x,y,h){
 const w=h*.23, z=y-h;
 area([P(x-w*.76,y),P(x-w*.43,z),P(x+w*.43,z),P(x+w*.76,y)],'#c6aa89');
 area([P(x,y),P(x+w*.76,y),P(x+w*.43,z),P(x,z)],'#937565');
 rect(x-w*.74,z-20,w*1.48,20,ink);
 rect(x-w*.48,z-17,w*.96,13,gold);
 rect(x-1,z-17,2,13,ink);
 area([P(x-w,z-20),P(x,z-37),P(x+w,z-20)],ink);
 line([P(x,z-37),P(x,z-47)],cream,1);
 for(let i=0;i<4;i++)rect(x-3,z+17+i*h*.15,5,8,ink);
 line([P(x-w*.8,y),P(x+w*.8,y)],ink,4);
 return [x,z-47];
}
const a=tower(245,804,139), b=tower(797,813,115);
const path=range(101).map(i=>{
 const t=i/100;
 return P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-167*Math.sin(t*Math.PI));
});
line(path,cream,1,0.75);
for(let i=4;i<100;i+=5){const p=path[i]; line([p],gold,i%2===0?3:2,0.9);}
const s=path[48];
disk(s[0],s[1],14,rust);
disk(s[0],s[1],9,gold);
disk(s[0],s[1],4,cream);
line([P(s[0]-19,s[1]),P(s[0]+19,s[1])],cream,1,.8);
line([P(s[0],s[1]-20),P(s[0],s[1]+20)],cream,1,.8);
for(let i=0;i<75;i++){
 const side=i%2; const x=side?851+Math.random()*90:59+Math.random()*137;
 const y=823+Math.random()*111;
 line([P(x,y),P(x-5+Math.random()*18,y-3-Math.random()*7)],'#6d6862',1,0.35);
}
rect(51,51,898,2,ink);rect(51,947,898,2,ink);
