// The portrait is compiled to FudeScript plain marks. Track the brush by
// passage, retaining the interpreter's order within each passage.
(()=>{
 const get=id=>document.getElementById(id);
 const canvas=get('picture'), ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 const raster=makePainter(), frame=ctx.createImageData(1000,1000);
 const pen=get('pen'),play=get('play'),seek=get('seek'),expand=get('expand');
 const max=study.ms,steps=study.steps.slice(1),speeds=[1,1.5,2,.5];
 let elapsed=0,active=false,last=0,handle=0,rate=0,cursor=0,resume=false;
 const marks=study.marks.map(([at,width,opacity,color,curve,area,points])=>({
   at,width,opacity,color,curve,points,fill:area?true:undefined
 }));
 // The first frame holds the underpainting.
 raster.reset();
 while(cursor<marks.length && marks[cursor].at<=0)raster.paint(marks[cursor++]);
 const opening={cursor,data:raster.snapshot()};
 const clock=ms=>'0:'+String(Math.floor(ms/1000)).padStart(2,'0');
 const limit=u=>Math.max(0,Math.min(1,u));
 const ease=u=>u*u*(3-2*u);
 // Long passages space their path evenly in time, the two last strokes by distance.
 const route=(s,index)=>{
   const even=index<steps.length-2;
   const list=s.path;
   const arc=[0];
   for(let j=1;j<list.length;j++)arc.push(arc[j-1]+(even?1:Math.hypot(list[j][0]-list[j-1][0],list[j][1]-list[j-1][1])));
   return u=>{
    const d=arc.at(-1)*limit(u);
    let i=1;while(i<arc.length-1&&arc[i]<d)i++;
    const t=(d-arc[i-1])/(arc[i]-arc[i-1]),a=list[i-1],b=list[i];
    return a.map((v,k)=>v+(b[k]-v)*t);
   };
 };
 steps.forEach((s,i)=>s.locate=route(s,i));

 function brush(ms){
   const index=steps.findLastIndex(s=>ms>=s.start),s=steps[index],u=(ms-s.start)/s.ms;
   const final=index===steps.length-1, gleam=index===steps.length-2;
   let t=u,alpha=Math.min(1,u*12,(1-u)*12),lift=0;
   if(final||gleam){
     t=ease(limit(u/(final ? .76 : .71)));
     lift=ease(limit((u-.8)/.2));
     alpha=limit(u*8)*(1-lift);
   }
   const [x,y]=s.locate(t);
   const angle=49+Math.sin(ms/550)*6-8*lift;
   const ratio=(final||gleam) ? .76 : (index<4?1.1:.88);
   pen.toggleAttribute('hidden',ms>=study.ms);
   for(const id of ['tip','wet'])get(id).setAttribute('stop-color',s.tone);
   pen.style.opacity=alpha;
   pen.style.transform='translate('+((x+lift*44)/46*100-50)+'%,'+((y-lift*69)/396*100-100)+'%) rotate('+angle+'deg) scale('+ratio+')';
 }
 function show(ms){
   ms=Math.max(0,Math.min(max,ms));
   if(ms<elapsed){
    raster.restore(opening.data);
    cursor=opening.cursor;
   }
   while(cursor<marks.length&&marks[cursor].at<=ms)raster.paint(marks[cursor++]);
   raster.flush(ctx,frame);
   elapsed=ms;
   brush(ms);
   seek.value=Math.round(ms);seek.style.setProperty('--pct',ms/max*100+'%');
   seek.setAttribute('aria-valuetext',clock(ms)+', '+(ms===max?'complete':steps.findLast(s=>s.start<=ms).name));
   get('time').textContent=clock(ms);
 }
 function tick(now){
   if(!active)return;
   const dt=last?Math.max(0,now-last):0;last=now;
   show(elapsed+dt*speeds[rate]);
   if(elapsed>=max)set(false);else handle=requestAnimationFrame(tick);
 }
 function set(on){
   cancelAnimationFrame(handle);active=on;last=0;
   if(on&&elapsed>=max)show(0);
   const replay=elapsed>=max;
   play.title=on?'Pause':replay?'Replay':'Play';
   play.setAttribute('aria-label',play.title+' painting');
   get('play-icon').setAttribute('d',on?'M5 4h5v16H5ZM14 4h5v16h-5Z':replay?'M3 4v7h7L7.2 8.2A6.4 6.4 0 1 1 6 15H3a9.4 9.4 0 1 0 2-9Z':'M6 3v18l15-9Z');
   if(on)handle=requestAnimationFrame(tick);
 }
 play.onclick=canvas.onclick=()=>set(!active);
 get('speed').onclick=e=>{rate=(rate+1)%speeds.length;e.currentTarget.textContent=speeds[rate]+'×';};
 seek.max=max;
 seek.onpointerdown=()=>{resume=active;set(false);};
 seek.oninput=()=>{show(Number(seek.value));set(false);};
 seek.onchange=()=>{if(resume&&elapsed<max)set(true);resume=false;};
 seek.onpointercancel=()=>{resume=false;};
 const zoom=()=>{
  const wide=document.body.classList.toggle('zoom');
  expand.setAttribute('aria-pressed',String(wide));
  expand.setAttribute('aria-label',wide?'Exit expanded view':'Expand painting');
  expand.querySelector('path').setAttribute('d',wide?'M9 3v6H3m18 0h-6V3m0 18v-6h6M9 21v-6H3':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
 };
 expand.onclick=zoom;
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('zoom'))zoom();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)set(false);});
 get('study').onclick=()=>{set(false);get('info').showModal();};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 show(reduce?max:0);set(!reduce);
})();
