(()=>{
const $=id=>document.getElementById(id),F=FudeScript;
$('menu').onclick=()=>{
 const open=$('nav').classList.toggle('open');
 $('menu').setAttribute('aria-expanded',String(open));
};
$('nav').onclick=()=>{if($('nav').classList.contains('open'))$('menu').click();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open'))$('menu').click();});
const editor=$('editor'),original=editor.value;
let selected='paint';
const options={paint:'#254bb5',watercolor:'#c54827',pencil:'#404139',crayon:'#b77720',plain:'#387160'};
const presets=[...document.querySelectorAll('[data-brush]')];
function run(){
 try{
  const result=F.render(editor.value);
  F.show($('preview'),result);$('status').textContent='';
  $('save').hidden=false;$('preview').style.visibility='visible';
  $('save').href=$('preview').toDataURL('image/png');
 }catch(err){
  $('status').textContent=err.message;
  $('save').hidden=true;$('preview').style.visibility='hidden';
 }
}
function choose(name){
 selected=name;
 presets.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.brush===name)));
 editor.value=original.replace('"paint"','"'+name+'"').replace('#254bb5',options[name]);
 run();
}
presets.forEach(el=>el.onclick=()=>choose(el.dataset.brush));
$('reset').onclick=()=>choose(selected);$('run').onclick=run;
editor.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run();}};
function reed(){
 const n=Number($('strands').value);
 $('number').textContent=n;
 const def=`const reed = ({ points, color, width, curve }) =>
  range(${n}).map(i => at({ y: (i - ${(n-1)/2}) * 10 },
    stroke({ brush: "pencil", points, color,
      width: width / 12, curve })));
`;
 $('reed-code').textContent=def;
 F.brush('reed',def);
 F.show($('reed'),F.render(`canvas({width:800,height:220});
 draw(stroke({brush:"reed",width:76,color:"#254bb5",curve:true,
   points:[[68,129,.07],[220,65,.98],[388,114,.72],[585,149,.98],[732,68,.06]]}));`));
}
$('strands').oninput=reed;
const examples={"node":"const F = require(\"fudescript\");\nconst fs = require(\"node:fs\");\nconst picture = F.render(`\n  canvas({width: 400, height: 240});\n  draw(stroke({\n    brush: \"paint\", color: \"#254bb5\",\n    width: 42, curve: true,\n    points: [[50,165,.1], [180,63,1], [345,141,.1]]\n  }));\n`);\nconst [w, h] = picture.size;\nfs.writeFileSync(\"stroke.ppm\", Buffer.concat([\n  Buffer.from(\"P6\\n\" + w + \" \" + h + \"\\n255\\n\"),\n  Buffer.from(picture.rgb)\n]));","html":"<!doctype html>\n<html lang=\"en\">\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>First stroke</title>\n<script src=\"https://cdn.jsdelivr.net/npm/fudescript@0.1.0/fude.min.js\" defer></script>\n<body>\n<script type=\"application/fudescript\">\n  canvas({width: 400, height: 240});\n  draw(stroke({\n    brush: \"paint\", color: \"#254bb5\",\n    width: 42, curve: true,\n    points: [[50,165,.1], [180,63,1], [345,141,.1]]\n  }));\n</script>\n</body>\n</html>"};
function chooseEnv(mode){
 document.querySelectorAll('[data-env]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.env===mode)));
 $('example-file').href='examples/first-stroke.'+(mode==='node'?'cjs':'html');
 $('example').textContent=examples[mode];
}
document.querySelectorAll('[data-env]').forEach(el=>el.onclick=()=>chooseEnv(el.dataset.env));
let timer;
async function copy(btn){
 const key=btn.dataset.copy;
 const text=key==='editor'?editor.value:key==='npm i fudescript'?key:$(key).textContent;
 let success=false;
 try{await navigator.clipboard.writeText(text);success=true;}
 catch(e){
  const field=document.createElement('textarea');
  field.value=text;field.style='position:fixed;top:0;left:-100vw';
  (btn.closest('dialog')||document.body).append(field);
  field.select();success=document.execCommand('copy');field.remove();btn.focus();
 }
 clearTimeout(timer);
 const toast=$('toast');(btn.closest('dialog')||document.body).append(toast);
 toast.textContent=success?'Copied to clipboard':'Select the text and copy it manually.';
 timer=setTimeout(()=>toast.textContent='',1800);
}
document.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=()=>copy(btn));
chooseEnv('node');run();reed();
})();
