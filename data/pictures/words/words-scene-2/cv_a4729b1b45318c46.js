// Coordinates in the 1000 x 1000 film plane.
const pi = Math.PI, cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt;
function hex(v) {
  const h = '0123456789abcdef';
  const i = Math.max(0,Math.min(255,Math.round(v)));
  return h[Math.floor(i/16)] + h[i%16];
}
function rgb(c) {return '#' + hex(c[0]) + hex(c[1]) + hex(c[2]);}
function area(points,color,opacity) {
  draw(fill({brush:'plain',curve:false,points:points,color:color,opacity:opacity}));
}
function slab(y,h,c) {
  area([[-1,y,1],[1001,y,1],[1001,y+h,1],[-1,y+h,1]],c,1);
}
function oval(x,y,w,h,tilt,c,alpha,n) {
  const u=cos(tilt), v=sin(tilt);
  const p=[];
  for(let i=0;i<n;i++) {
    const t = 2*pi*i/n;
    const a=w*cos(t), b=h*sin(t);
    p.push([x+a*u-b*v,y+a*v+b*u,1]);
  }
  area(p,c,alpha);
}
// Each ellipse adds the difference in opacity needed to reach a Gaussian profile.
function soft(x,y,w,h,angle,c,peak,steps,n) {
  let outer=0;
  for(let i=steps;i>0;i--){
    const r=3.4*i/steps;
    const r0=r-1.7/steps;
    const value=peak*Math.exp(-0.5*r0*r0);
    oval(x,y,w*r,h*r,angle,c,(value-outer)/(1-outer),n);
    outer=value;
  }
}

// Sand and atmosphere
slab(619,382,'#ba955f');
function haze(k,y0,y1,size,ratio,depth,c1,c2) {
  for(let i=0;i<k;i++){
    const x=-80+1160*Math.random(), y=y0+(y1-y0)*Math.random();
    const w=size*(0.55+0.9*Math.random());
    const h=w*ratio*(0.65+0.65*Math.random());
    const a=0.6*(Math.random()-0.5);
    const c=Math.random()<0.5 ? c1:c2;
    soft(x,y,w,h,a,c,depth*(0.45+0.55*Math.random()),9,21);
  }
}
haze(100,570,1050,71,0.58,0.083,'#50311f','#ffe7af');
haze(290,595,1025,29,0.65,0.056,'#60361b','#ffedb8');
haze(550,605,1020,13,0.65,0.034,'#553115','#ffebb0');
for(let j=0;j<620;j++) {
  const t=j/620;
  slab(j,1,rgb([98+93*t,149+62*t,218+11*t]));
}
haze(48,-60,520,117,0.55,0.041,'#4c7bb9','#f8faff');

// Penumbra, umbra, and the small occlusion pool beneath each point of contact.
function shade(x,y,r) {
  soft(x+0.43*r,y-0.054*r,0.82*r,0.20*r,-0.03,'#4e3323',0.43,56,90);
  soft(x+0.65*r,y-0.041*r,0.62*r,0.135*r,-0.035,'#211209',0.76,78,96);
  soft(x+0.36*r,y-0.022*r,0.55*r,0.094*r,-0.015,'#140a05',0.66,60,84);
  soft(x+0.05*r,y-0.015*r,0.31*r,0.055*r,0,'#0e0604',0.96,50,76);
}
shade(329,779,200);
shade(680,810,150);
shade(520,890,90);

// Diffuse response curves, sampled at intervals of 0.2 in N dot L.
const red=[
[13,2,4],[14,2,4],[16,2,4],[23,2,4],[48,5,7],
[99,12,12],[139,22,18],[175,33,24],[206,46,31],[229,60,39]];
const petrol=[
[1,7,10],[1,8,11],[1,10,13],[2,13,17],[3,26,32],
[4,47,57],[6,66,80],[9,79,95],[13,94,113],[18,109,131]];
const gold=[
[15,7,2],[17,8,2],[20,10,2],[30,17,2],[66,42,1],
[119,81,2],[159,114,3],[194,142,5],[231,173,9],[255,203,17]];
function tone(colors,d) {
  const a=(d+0.8)*5, j=Math.min(8,Math.floor(a)), t=a-j;
  const value=[];
  for(let k=0;k<3;k++){
    const b=colors[j][k], c=colors[j+1][k];
    const m=(c-colors[Math.max(0,j-1)][k])/2;
    const n=(colors[Math.min(9,j+2)][k]-b)/2;
    value.push(b+t*(m+t*(3*(c-b)-2*m-n+t*(m+n-2*(c-b)))));
  }
  return rgb(value);
}
function sphere(x,y,r,palette,bloom,shine) {
  const L=0.815, Z=sqrt(1-L*L);
  function local(u,v) {
    return [x+r*(-0.6*u+0.8*v),y+r*(-0.8*u-0.6*v),1];
  }
  // Give the outer pixel its own colour and a single coverage edge.
  // This avoids accumulating opacity on the limb as the caps overlap.
  const inset=1.45;
  const limit=1-inset/r, z0=sqrt(1-limit*limit);
  const z1=sqrt(1.38/r);
  function polar(t,rho) {return local(rho*cos(t),rho*sin(t));}
  // Divide the rim at pixel boundaries so there are no seams.
  const m=Math.floor(0.70710678*r)-1;
  function rim(a,b,swap) {
    const h=sqrt(r*r-a*a), g=sqrt(r*r-b*b);
    for(let sx=-1;sx<=1;sx+=2){
      for(let sy=-1;sy<=1;sy+=2){
        function pt(u,v) {
          if(swap) return [x+sx*v,y+sy*u,1];
          return [x+sx*u,y+sy*v,1];
        }
        const p = pt((a+b)/2,(h+g)/2);
        const u = (0.6*(x-p[0])+0.8*(y-p[1]))/r;
        const col=tone(palette,L*u*sqrt(1-z1*z1)+Z*z1);
        area([pt(a,h),pt(b,g),pt(b,g-6),pt(a,g-6)],col,1);
        if(b===m && !swap) {
          const t=r*0.70710678;
          const c=tone(palette, -L*(0.6*sx+0.8*sy)*0.70710678*sqrt(1-z1*z1)+Z*z1);
          area([pt(m,m),pt(m,g),pt(t,t),pt(g,m)],c,1);
        }
      }
    }
  }
  for(let j=0;j<m;j++){
    rim(j,j+1,false);
    rim(j,j+1,true);
  }
  oval(x,y,r-inset,r-inset,0,rgb(palette[0]),1,256);
  // Project the small circles perpendicular to L. Where the circle
  // crosses the limb, follow the silhouette back to its first point.
  const steps=Math.ceil(r*1.65);
  for(let i=1;i<=steps;i++) {
    const d=-0.8+1.8*(i-0.5)/steps;
    if(d < Z*z0-L*limit) continue;
    const s=sqrt(1-d*d);
    const a=Math.acos(Math.min(1,(Z*d-z0)/(L*s)));
    const p=[];
    const count=Math.ceil(8+(2*pi-2*a)*s*r/3);
    for(let j=0;j<=count;j++) {
      const t=a+(2*pi-2*a)*j/count;
      p.push(local(L*d+Z*s*cos(t),s*sin(t)));
    }
    if(d<L*limit+Z*z0) {
      const b=Math.acos((d-Z*z0)/(L*limit));
      const count2=Math.ceil(2*b*r/2.5);
      for(let j=1;j<count2;j++) {
        const t=b*(2*j/count2-1);
        p.push(polar(t,limit));
      }
    }
    area(p,tone(palette,d),1);
  }
  // Upper-left softbox: tinted skirt and small hot centre.
  const hx=x-r*0.276, hy=y-r*0.362;
  soft(hx,hy,0.165*r,0.136*r,-0.64,bloom,0.62,48,68);
  soft(hx,hy,0.08*r,0.062*r,-0.64,shine,0.59,50,64);
  soft(hx,hy,0.051*r,0.037*r,-0.64,'#ffffff',0.99,50,60);
}
sphere(329,579,200,red,'#ff4124','#ffcbc9');
sphere(680,660,150,petrol,'#19acd9','#8af9ff');
sphere(520,800,90,gold,'#ffdf05','#fffba0');
