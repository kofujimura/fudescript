const stillwater=({points,color='#3a6379',width=40,opacity=1,curve=true,inside=false,far=null,gap=3,ripples=1})=>{
 const H='0123456789abcdef';
 const rgb=c=>[1,3,5].map(i=>H.indexOf(c.toLowerCase()[i])*16+H.indexOf(c.toLowerCase()[i+1]));
 const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>{const n=Math.max(0,Math.min(255,Math.round(v+(q[i]-v)*t)));return H[Math.floor(n/16)]+H[n%16];}).join('');};
 const R=(a,b)=>a+(b-a)*Math.random();
 const sky=far||mix(color,'#ffffff',0.7);
 if(!inside){
  // a light on the water: short level glints down the line
  return along({points,step:Math.max(2,width*0.12),curve}).map(q=>{const w=width*q[2]*R(0.4,1.1),x=q[0]+R(-0.12,0.12)*width;return stroke({brush:'plain',points:[[x-w/2,q[1],0],[x,q[1]+w*0.03,1],[x+w/2,q[1],0]],color:mix(color,sky,Math.random()*0.5),width:Math.max(1.5,width*0.1),opacity:opacity*0.75,curve:true});});
 }
 // the surface: level lines, sky color at the top to water color at the bottom
 const ls=hatch({points,gap,step:24,rotate:0,curve}).filter(l=>l.length>1);
 let a=1e9,b=-1e9;
 ls.forEach(l=>{a=Math.min(a,l[0][1]);b=Math.max(b,l[0][1]);});
 const h=Math.max(1,b-a),out=[fill({brush:'plain',points,color:mix(sky,color,0.6),opacity,curve})];
 ls.forEach(l=>{const t=(l[0][1]-a)/h,e=l[l.length-1];out.push(stroke({brush:'plain',points:[[l[0][0],l[0][1],1],[e[0],e[1],1]],color:mix(sky,color,Math.pow(t,0.75)),width:gap*1.9,opacity,curve:false}));});
 // ripples, longer and thicker as they come nearer
 ls.forEach(l=>{const y=l[0][1],t=(y-a)/h,x0=l[0][0],w=l[l.length-1][0]-x0;
  const m=w*gap*ripples*0.002*(1-0.5*t)*Math.max(1,600/h*0.5);
  const n=Math.floor(m)+(Math.random()<m-Math.floor(m)?1:0);
  for(let k=0;k<n;k++){const len=Math.min(w*0.4,h*(0.04+0.2*t)*R(0.5,1.4)),x=x0+Math.random()*(w-len),d=len*0.035,lit=Math.random()<0.55;
   out.push(stroke({brush:'plain',points:[[x,y,0],[x+len*0.3,y+d,1],[x+len*0.65,y-d*0.4,0.8],[x+len,y+d*0.3,0]],color:lit?mix(sky,'#ffffff',0.15):mix(color,'#000000',0.12),width:1+h*0.009*t,opacity:opacity*(lit?0.42:0.3),curve:true}));}});
 return out;
};
