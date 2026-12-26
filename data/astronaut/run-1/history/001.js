// Studio portrait
const W='ffffff',K='000000',R=Math.random,cos=Math.cos,sin=Math.sin
function points(p){return range(p.length/2).map(i=>[p[2*i],p[2*i+1],1])}
function area(c,p,a=1,curve=true){draw(fill({brush:'plain',points:p,color:'#'+c,opacity:a,curve}))}
function F(c,p,a=1,b=0,curve=true){
 let q=points(p)
 if(!b)area(c,q,a,curve)
 else for(let i=0;i<9;i++){
 let t=i*2.4,d=b*(1-i/9)
 area(c,q.map(([x,y])=>[x+cos(t)*d,y+sin(t)*d,1]),a/(9-i*a),curve)
 }}
function L(c,w,p,a=1,b=0){
 let q=points(p)
 if(w<0){w=-w;q[0][2]=.13;q[q.length-1][2]=.09}
 let n=b?8:1
 for(let i=0;i<n;i++){
 let d=w+b*(1-(2*i+1)/n)
 draw(stroke({brush:'plain',points:d<1?q.map(([x,y,h])=>[x,y,h*d]):q,width:Math.max(1,d),color:'#'+c,opacity:a/(n-i*a),curve:true}))
 }}
function B(c,w,p,a=1){L(c,w,p,a,Math.abs(w))}
function E(c,x,y,u,v,a=1,t=0,soft=0){
 let q=range(12).map(i=>{
 let h=u*cos(i*.5236),k=v*sin(i*.5236)
 return [h*cos(t)-k*sin(t),k*cos(t)+h*sin(t)]})
 let n=soft?14:1
 for(let i=0;i<n;i++){
 let d=1+soft*(1-(2*i+1)/n)
 area(c,q.map(([h,k])=>[x+h*d,y+k*d,1]),a/(n-i*a))
 }}
function G(c,x,y,u,v,a=1,t=0){E(c,x,y,u,v,a,t,1)}
function background(){
F('d5cecb',[0,0,1000,0,1000,1000,0,1000],1,0,false)
}
background()
// suit
// head
F('ac9072',[364,288,500,297,492,375,369,377])
G('ffebc9',394,340,30,65,1,-.6)
B('483115',11,[370,303,411,344,444,350,493,319],.85)
F('b7987d',[331,207,337,243,348,256,358,257,370,231,387,123,510,123,552,223,546,252,533,266,519,266,453,264],1,1)
G('ffe5ce',347,245,8,10,.9,-.6)
G('75432f',534,241,11,19,.7)
F('ac896b',[357,237,364,132,487,120,529,178,532,222,523,259,517,286,507,306,491,322,457,344,436,348,412,343,384,322,368,301,357,276],1,1.5)
G('694727',481,319,23,5,.6,-.68)
G('eacaab',427,225,67,76,1)
G('ffe6d5',413,207,46,70,1)
G('fff1e9',428,173,41,20,.95)
G('684424',518,188,15,49,.77,-.31)
G('693819',402,146,65,15,.6,.19)
G('67462b',501,165,40,10,.75,.37)
G('936e54',359,202,9,53,.68,.13)
// cheeks
G('ffead6',394,231,32,32,1)
G('fff4f2',393,228,19,14,.73)
G('fffbf5',390,239,9,7,.86)
G('e49680',391,251,16,9,.55,-.68)
G('ffe2cf',485,239,23,29,.9,-.6)
G('966b50',514,258,10,34,.59,.25)
G('ffe7cb',398,290,32,36,.96,-.6)
G('f8dfc6',385,275,21,23,.8)
G('fdd4ca',431,321,31,17,.95)
G('ffecd9',418,331,20,9,.92,.25)
G('ffdfdb',448,334,23,7,.79,-.35)
G('76563e',472,302,11,22,.55,.73)
G('ffe6c8',485,286,10,24,.94,.57)
G('6e402d',458,258,19,14,.69,.29)
// smile lines
B('953f25',-8,[412,237,400,253,386,264,384,273],.54)
B('683718',-3,[408,243,398,255,386,264,384,271],.8)
B('78452e',-4,[463,243,478,259,489,272,486,281],.69)
B('ffe6ca',-7,[407,248,399,258,389,265,386,273],.77)
