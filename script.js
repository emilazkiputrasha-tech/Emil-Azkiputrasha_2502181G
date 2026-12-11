customElements.whenDefined('model-viewer').then(function(){
const mv=document.getElementById('mv'), stage=document.getElementById('stage');

const ACCENTS=[['Red','Ruby','#9b2230'],['Blue','Ocean','#1f8fc4'],['Gold','Champagne','#b48f4c'],['Black','Graphite','#3a393d'],['Lilac','Lilac','#8a82b8']];
const BASES=[['baseblack','Onyx','#141414'],['Basewhite','Pearl','#ecebee']];
const VIEW={angled:[25,68,1.22],front:[0,78,1.2],side:[90,76,1.3],top:[0,4,1.15]};
const ANIM_K={'lift dryer':1.7,'pack for travel':1.85,'wash & spin':1.45,'handle':1.3};
const RETURNS=new Set(['lift dryer','wash & spin','handle']);
let accent=2, base=0, loaded=false, userView=false, queue=[], current=null;

/* ---------- finishes ---------- */
const hexA=h=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},.22)`};
function swatches(el,list,isBase){
  list.forEach(([,name,col],i)=>{const b=document.createElement('button');b.style.setProperty('--c',col);
    b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',(isBase?base:accent)===i);
    b.onclick=()=>{if(isBase)base=i;else accent=i;applyFinish(true)};el.appendChild(b)});
}
function applyFinish(set){
  document.querySelectorAll('#accents button').forEach((b,i)=>b.setAttribute('aria-pressed',i===accent));
  document.querySelectorAll('#bases button').forEach((b,i)=>b.setAttribute('aria-pressed',i===base));
  const a=ACCENTS[accent]; document.documentElement.style.setProperty('--acc',accent===3?'#4a474f':a[2]);
  document.documentElement.style.setProperty('--acc-soft',hexA(a[2]));
  document.getElementById('finishName').textContent=a[1]+' / '+BASES[base][1];
  if(set) mv.variantName=a[0]+'/'+BASES[base][0];
}
swatches(document.getElementById('accents'),ACCENTS,false);
swatches(document.getElementById('bases'),BASES,true);
applyFinish(false);

/* ---------- camera ---------- */
function orbit(t,p,k,jump){ if(!loaded) return; const f=innerWidth<=1400&&innerWidth>900?0.86:1; mv.cameraOrbit=`${t}deg ${p}deg ${Math.round(k*f*100)}%`; if(jump) mv.jumpCameraToGoal(); }
function setView(v){ const [t,p,k]=VIEW[v]; orbit(t,p,k,false);
  document.querySelectorAll('#views .pill').forEach(b=>b.classList.toggle('on',b.dataset.view===v)); }


mv.addEventListener('load',()=>{ loaded=true; setView('angled'); mv.jumpCameraToGoal(); });
mv.addEventListener('camera-change',e=>{ if(e.detail.source==='user-interaction') userView=true; });

/* ---------- hotspots ---------- */
document.querySelectorAll('[data-hot]').forEach(b=>b.onclick=()=>{
  const on=b.dataset.hot==='1'; stage.classList.toggle('show-hot',on);
  document.querySelectorAll('[data-hot]').forEach(x=>x.classList.toggle('on',x===b)); });
stage.classList.add('show-hot');
document.querySelectorAll('.hot').forEach(h=>h.addEventListener('click',()=>play(h.dataset.anim)));

/* ---------- animations ---------- */
const ALL=['handle','wash & spin','lift dryer','pack for travel'];
function mark(name){ document.querySelectorAll('#anims .pill').forEach(b=>b.classList.toggle('on',b.dataset.anim===name)); }
function play(name){
  if(name==='__reset') return reset();
  if(name==='__all'){ queue=ALL.slice(1); mark('__all'); start(ALL[0]); return; }
  queue=[]; mark(name); start(name);
}
function start(name){
  current=name; stage.classList.add('moving');
  const o=mv.getCameraOrbit(); orbit(o.theta*180/Math.PI, o.phi*180/Math.PI, ANIM_K[name]||1.4, false);
  mv.animationName=name; mv.currentTime=0; mv.play({repetitions:1});
}
mv.addEventListener('finished',()=>{
  if(queue.length){ setTimeout(()=>start(queue.shift()),450); return; }
  mv.pause(); mv.currentTime=Math.max(0,mv.duration-0.001);
  if(RETURNS.has(current)){ stage.classList.remove('moving'); }
  mark(null);
});
async function reset(){
  queue=[]; mark(null);
  mv.animationName='rest'; mv.play({repetitions:1}); await new Promise(r=>setTimeout(r,60)); mv.pause(); mv.currentTime=0;
  current=null; stage.classList.remove('moving'); setView('angled'); userView=false;
}
document.querySelectorAll('#anims .pill').forEach(b=>b.onclick=()=>play(b.dataset.anim));
document.querySelectorAll('#views .pill').forEach(b=>b.onclick=()=>{ userView=true; setView(b.dataset.view); });

});
