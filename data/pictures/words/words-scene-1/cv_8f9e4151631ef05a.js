// Three spheres / screen coordinates in thousandths
const pi = Math.PI
const cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt
const hex = "0123456789abcdef"
function byte(v) {
  let b = Math.min(255,Math.max(0,Math.round(v)))
  return hex[Math.floor(b/16)] + hex[b%16]
}
function rgb(a,b,c) { return "#" + byte(a) + byte(b) + byte(c) }
function solid(p,color,opacity) {
  draw(fill({brush:"plain",points:p,color:color,opacity:opacity,curve:false}))
}
function band(y,h,color) {
  solid([[0,y,1],[1000,y,1],[1000,y+h,1],[0,y+h,1]],color,1)
}

function oval(x,y,a,b,angle,n,color,alpha) {
  let C=cos(angle), S=sin(angle), p=[]
  for(let i=0;i<n;i++){
    let u=a*cos(i*2*pi/n),v=b*sin(i*2*pi/n)
    p.push([x+u*C-v*S,y+u*S+v*C,1])
  }
  solid(p,color,alpha)
}
// Low frequency fields for the air and the sand, painted by contour.
let seed=7513
function randomAngle(){
  seed=(16807*seed)%2147483647
  return 2*pi*seed/2147483647
}
function field(h,w) {
  let table=[]
  for(let j=0;j<Math.ceil(1000/h)+2;j++){
    let row=[]
    for(let i=0;i<Math.ceil(1000/w)+2;i++){
      let t=randomAngle()
      row.push([cos(t),sin(t)])
    }
    table.push(row)
  }
  function mix(a,b,t){return a+(b-a)*t*t*t*(10+t*(-15+t*6))}
  return (x,y)=>{
    let i=Math.floor(x/w),j=Math.floor(y/h),u=x/w-i,v=y/h-j
    function dot(a,b) {
      let g=table[j+b][i+a]
      return (u-a)*g[0]+(v-b)*g[1]
    }
    return mix(mix(dot(0,0),dot(1,0),u),mix(dot(0,1),dot(1,1),u),v)
  }
}
function contour(top,high,step,sample,paintColor) {
  let X=1000/step+3, Y=high/step+3
  let pts=[], levels=[]
  let minimum=10000
  for(let j=0;j<Y;j++){
    for(let i=0;i<X;i++){
      let x=step*(Math.max(1,Math.min(X-2,i))-1)
      let y=top+step*(Math.max(1,Math.min(Y-2,j))-1)
      let outer=i==0||j==0||i==X-1||j==Y-1
      let value=outer?-1:sample(x,y)+0.5
      pts.push([x,y,value])
      if(!outer)minimum=Math.min(minimum,Math.floor(value))
    }
  }
  band(top,high,paintColor(minimum))
  for(let j=0;j<Y-1;j++){
    for(let i=0;i<X-1;i++){
      let a=j*X+i
      let p=[pts[a],pts[a+1],pts[a+X+1],pts[a+X]]
      let key=[2*a,2*a+3,2*(a+X),2*a+1]
      let min=Math.min(p[0][2],p[1][2],p[2][2],p[3][2])
      let max=Math.max(p[0][2],p[1][2],p[2][2],p[3][2])
      for(let n=Math.max(minimum,Math.floor(min))+1;n<=max;n++) {
        if(!levels[n])levels[n]={edges:{},ids:[]}
        let layer=levels[n]
        for(let k=0;k<4;k++){
          let A=p[k], B=p[(k+1)%4]
          if(A[2]>=n && B[2]<n) {
            let t=(n-A[2])/(B[2]-A[2]), m=(k+1)%4
            while(p[(m+1)%4][2]<n)m=(m+1)%4
            let q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,1]
            layer.ids.push(key[k])
            layer.edges[key[k]]={p:q,next:key[m]}
          }
        }
      }
    }
  }
  for(let n=minimum+1;n<levels.length;n++){
    let layer=levels[n], shape=[]
    for(let i=0;i<layer.ids.length;i++) {
      let id=layer.ids[i]
      if(!layer.edges[id])continue
      let start=layer.edges[id].p
      while(layer.edges[id]){
        let e=layer.edges[id]
        shape.push(e.p)
        layer.edges[id]=false
        id=e.next
      }
      shape.push(start)
      shape.push(shape[0])
    }
    solid(shape,paintColor(n),1)
  }
}
let mist=field(202,270), haze=field(99,134)
contour(0,620,20,
 (x,y)=>20+86*y/620+9*mist(x,y)+3.5*haze(x,y),
 n=>rgb(111+(n-20),153+0.72*(n-20),217+0.113*(n-20)))
let earth=field(126,184),sand=field(62,95), dust=field(32,41),fine=field(18,22)
contour(620,380,10,
 (x,y)=>40+10*(y-620)/380+13*earth(x,y)+10*sand(x,y)+5.1*dust(x,y)+2.3*fine(x,y),
 n=>rgb(188+(n-40),149+0.86*(n-40),104+0.76*(n-40)))

// Penumbra: build density in layers inward from the outer edge.
function shadow(x,y,a,b,angle,density,power) {
  let steps= Math.ceil(0.83*a)
  for(let j=0;j<steps;j++) {
    let t=1-(j+0.5)/steps
    let k=density*power*t*Math.pow(1-t*t,power/2-1)/steps
    oval(x,y,a*t,b*t,angle,88,"#100905",1-Math.exp(-k))
  }
}
shadow(436,752,319,95,-0.046,1.95,4.5)
shadow(360,774,155,33,-0.046,2.8,4)
shadow(780,793,237,74,-0.055,2.38,4.6)
shadow(718,806,129,28,-0.055,2.75,4)
shadow(576,882,142,42,-0.043,2.0,4)
shadow(544,889,78,18,-0.043,3.4,4)

// The contour of constant irradiance t on a sphere is a circle
// in space. Clip it to the front hemisphere, then project it.
function ball(x,y,r,pigment,glow,shine,core) {
  let c=0.578, s=sqrt(1-c*c)
  const X=-0.606, Y=-0.79548
  function shade(t) {
    let d=0.5*(t+sqrt(t*t+0.037))
    let light=Math.pow(d,0.83)
    return rgb(pigment[0]+pigment[3]*light,pigment[1]+pigment[4]*light,pigment[2]+pigment[5]*light)
  }
  function point(u,v) {
    let k=Math.min(r,(r-1.65)/sqrt(u*u+v*v))
    return [x+k*(u*X-v*Y),y+k*(u*Y+v*X),1]
  }
  let N=360
  for(let j=0;j<N;j++){
    let t=-s+(1+s)*j/N, q=sqrt(1-t*t)
    let w=t<s?Math.acos(Math.min(1,Math.max(-1,c*t/(s*q)))):0
    let m=12+Math.ceil(120*q*(1-w/pi))
    let path=[]
    for(let i=0;i<=m;i++) {
      let a=w+2*(pi-w)*i/m
      path.push(point(s*t+c*q*cos(a),q*sin(a)))
    }
    if(t<s) {
      let h=Math.acos(Math.max(-1,t/s))
      let n=Math.ceil(116*h)
      for(let i=1;i<n;i++){
        let a=h*(2*i/n-1)
        path.push(point(cos(a),sin(a)))
      }
    }
    solid(path,shade(t),1)
  }
  // Resolve the silhouette separately to avoid stacking hundreds
  // of antialiased edges on the very same arc.
  for(let i=-r;i<r;i++) {
    let u=i+0.5
    let lo=Math.floor(sqrt(Math.max(0,(r-2.6)*(r-2.6)-u*u)))
    let hi=Math.min(r,Math.ceil(sqrt((r+0.75)*(r+0.75)-u*u)))
    for(let j=lo;j<hi;j++) {
      for(let side=-1;side<=1;side+=2) {
        let v=(j+0.5)*side
        let d=sqrt(u*u+v*v)
        let t=(u*X+v*Y)*s/r
        let alpha=1
        if(d>r-0.72) {
          let w=0, z=0
          for(let k=0;k<8;k++) {
            for(let l=0;l<8;l++) {
              let a=u+(k-3.5)/8, b=v+(l-3.5)/8
              let h=r*r-a*a-b*b
              if(h>0){w++;z+=sqrt(h)}
            }
          }
          alpha=w/64
          t+=c*z/(r*Math.max(1,w))
        } else {
          t+=c*sqrt(1-d*d/(r*r))
        }
        if(alpha>0) {
          let px=x+i, py=y+v-0.5
          solid([[px,py,1],[px+1,py,1],[px+1,py+1,1],[px,py+1,1]],shade(t),alpha)
        }
      }
    }
  }
  // Three scales of polished reflection
  function lobe(size,col,strength) {
    for(let i=44;i>0;i--) {
      let t=(i-0.5)/44
      let k=strength*8*t*Math.exp(-4*t*t)/44
      oval(x-r*0.275,y-r*0.363,r*size*t,r*size*0.807*t,-0.65,64,col,1-Math.exp(-k))
    }
  }
  lobe(0.46,glow,0.7)
  lobe(0.20,shine,1.35)
  lobe(0.102,core,5.4)
}
ball(330,580,200,[9,1,2,220,47,31],"#ff462b","#ff9795","#fffdf9")
ball(680,660,150,[1,4,5,7,104,132],"#229ae0","#8eeaff","#ebffff")
ball(520,800,90,[10,5,0,245,196,7],"#ffde21","#fff891","#ffffee")
