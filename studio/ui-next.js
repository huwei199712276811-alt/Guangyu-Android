;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id);
const last=new WeakMap();
let applying=false,srcRect=null,pillTimer=0,lastTick=0,lastMid=false,warned=false,degraded=false,recoverAt=0,recoverTimer=0;
function setFlag(el,name,on){if(!el)return;on=!!on;if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
function reduced(){
 return matchMedia('(prefers-reduced-motion: reduce)').matches||H.classList.contains('still345')||B.classList.contains('still37')||degraded;
}
function haptic(kind){
 try{window.FeedbackUI?.play?.(kind)}catch{}
}
function envBad(s){
 if(!s||typeof s!=='object')return false;
 return (s.thermal|0)>=2||!!s.powerSave||!!s.lowMemory||!!s.animatorsOff||!!((s.flags|0)&2)||!!((s.flags|0)&4);
}
function applyEnv(s){
 const bad=envBad(s);
 if(bad){degraded=true;recoverAt=0;clearTimeout(recoverTimer);sync();return}
 if(!degraded)return;
 if(!recoverAt)recoverAt=Date.now()+3000;
 const wait=Math.max(0,recoverAt-Date.now());
 clearTimeout(recoverTimer);
 recoverTimer=setTimeout(()=>{
  recoverAt=0;
  let snap=s;
  try{if(window.Environment345?.snapshotUI)snap=JSON.parse(Environment345.snapshotUI())}catch{}
  if(!envBad(snap)){degraded=false;sync()}
 },wait||3000);
}
function heavy(){
 const flags=window.Environment345?.flags?.()||0;
 return !!(flags&2)||!!(flags&4)||!!(flags&8)||H.classList.contains('busy345')||H.classList.contains('solid345')||H.classList.contains('still345')||H.classList.contains('cam344')||B.classList.contains('working')||reduced();
}
function apply(){
 if(applying)return;
 applying=true;
 try{
  const on=H.classList.contains('g345');
  setFlag(H,'uiNext',on);
  setFlag(H,'uiNext-motion',on&&!reduced());
  setFlag(H,'uiNext-blur',on&&!heavy());
  setFlag(H,'uiNext-degraded',degraded);
 }finally{applying=false}
}
function slide(box,sel){
 if(!box||!H.classList.contains('uiNext'))return;
 const btn=box.querySelector(sel);
 if(!btn){box.style.setProperty('--ui-cap-o','0');last.delete(box);return}
 const cr=box.getBoundingClientRect(),br=btn.getBoundingClientRect();
 const x=(br.left-cr.left+box.scrollLeft).toFixed(1),y=(br.top-cr.top+box.scrollTop).toFixed(1);
 const w=br.width.toFixed(1),h=br.height.toFixed(1),sig=[x,y,w,h,btn.className,btn.id].join();
 if(last.get(box)===sig)return;
 last.set(box,sig);
 box.style.setProperty('--ui-cap-x',x+'px');
 box.style.setProperty('--ui-cap-y',y+'px');
 box.style.setProperty('--ui-cap-w',w+'px');
 box.style.setProperty('--ui-cap-h',h+'px');
 box.style.setProperty('--ui-cap-o','1');
}
function slides(){
 slide($('dock32'),'button.here75,button[aria-expanded=true],button.on32');
 slide($('editTabs'),'button.selected');
 slide($('tabs37'),'button.on37,button.selected');
}
function cueDivider(){
 const split=$('split'),div=$('divider');
 if(split&&div){
  const mid=Math.abs((+split.value||0)-50)<.51;
  setFlag(div,'uiNext-mid',H.classList.contains('uiNext')&&mid);
  if(mid&&!lastMid&&!H.classList.contains('cam344')){
   const now=Date.now();
   if(now-lastTick>=50){lastTick=now;haptic('tick')}
  }
  lastMid=mid;
 }
 const mark=$('split348');
 if(mark)setFlag(mark,'uiNext-mid',H.classList.contains('uiNext')&&mark.dataset.split==='50%');
}
function ends(t){
 if(!t||t.type!=='range')return;
 const min=+t.min||0,max=t.max===''?100:+t.max,v=+t.value;
 setFlag(t,'uiNext-min',v<=min);
 setFlag(t,'uiNext-max',v>=max);
}
let pulsing=false;
function pulse(el){
 if(!el||!H.classList.contains('uiNext-motion'))return;
 // The class writes below are observed by the subtree MutationObserver; ignore those records
 // so the status morph cannot retrigger itself in an endless microtask loop.
 pulsing=true;
 try{
  el.classList.remove('uiNext-morph');
  void el.offsetWidth;
  el.classList.add('uiNext-morph');
 }finally{queueMicrotask(()=>{pulsing=false})}
 clearTimeout(pillTimer);
 pillTimer=setTimeout(()=>{
  pulsing=true;
  try{el.classList.remove('uiNext-morph')}finally{queueMicrotask(()=>{pulsing=false})}
 },280);
}
function onTap(e){
 if(H.classList.contains('cam344'))return;
 const b=e.target.closest?.('button');
 if(!b||b.disabled)return;
 if(b.closest('#dock32,#editTabs,#tabs37,#home,#shortcuts32,#lookTop35,#rail75'))haptic('tap');
 clickSound(b);
}
function tamePress(e){
 if(!H.classList.contains('uiNext-motion'))return;
 const b=e.target.closest?.('button');
 if(!b)return;
 requestAnimationFrame(()=>{
  for(const a of b.getAnimations?.()||[]){
   try{
    const frames=a.effect?.getKeyframes?.()||[];
    if(frames.some(f=>/scale\(1\.[0-9]/.test(String(f.transform||''))))a.cancel();
   }catch{}
  }
 });
}
function remember(e){
 const card=e.target.closest?.('#swatches35 button,#list344 img,#list344 button,.strip345 button');
 if(card)srcRect=card.getBoundingClientRect();
}
function shareOpen(node){
 if(!node||!H.classList.contains('uiNext-motion')||!node.animate)return;
 if(node.id==='stage344'||node.id==='deck344'||node.closest?.('#stage344')){
  node.animate([{opacity:.4},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  srcRect=null;return;
 }
 if(!srcRect){
  node.animate([{opacity:.35},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  return;
 }
 const r=node.getBoundingClientRect();
 if(!r.width||!r.height){
  node.animate([{opacity:.35},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  srcRect=null;return;
 }
 const dx=srcRect.left+srcRect.width/2-(r.left+r.width/2);
 const dy=srcRect.top+srcRect.height/2-(r.top+r.height/2);
 const sx=Math.max(.86,Math.min(1,srcRect.width/r.width));
 const sy=Math.max(.86,Math.min(1,srcRect.height/r.height));
 node.animate([
  {opacity:.35,transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},
  {opacity:1,transform:'none'}
 ],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
 srcRect=null;
}
function clickSound(b){
 // System click sound only for idle, non-camera editor/home button taps.
 if(!b||!H.classList.contains('uiNext')||D.hidden)return;
 if(H.classList.contains('cam344')||b.closest('#deck344,#stage344'))return;
 if(degraded||reduced()||heavy())return;
 if($('recordTime352'))return;
 try{window.FeedbackUI?.click?.()}catch{}
}
let rim=null,tiltWanted=false;
function editorIdle(){
 if(!H.classList.contains('uiNext')||!H.classList.contains('uiNext-motion')||D.hidden)return false;
 if(H.classList.contains('cam344')||degraded||reduced()||heavy())return false;
 const tab=B.dataset.tab23;
 if(tab!=='edit'&&tab!=='export'&&tab!=='filters'&&tab!=='assets')return false;
 if($('recordTime352'))return false;
 return !!window.Environment345?.setTiltWanted;
}
function placeRim(){
 const panel=$('dock32');
 if(!rim||!panel)return;
 const r=panel.getBoundingClientRect();
 if(r.width<8||r.height<8||panel.offsetParent===null){rim.style.opacity='0';return}
 rim.style.width=r.width+'px';
 rim.style.height=r.height+'px';
 rim.dataset.x=String(r.left);
 rim.dataset.y=String(r.top);
 rim.style.opacity='1';
 rim.style.transform='translate3d('+r.left+'px,'+r.top+'px,0)';
}
function ensureRim(){
 if(rim)return rim;
 rim=D.createElement('div');
 rim.className='uiNextRim';
 rim.setAttribute('aria-hidden','true');
 H.appendChild(rim);
 return rim;
}
function hideRim(){if(rim)rim.style.opacity='0'}
window.uiNextTilt=function(x,y){
 if(!tiltWanted||!editorIdle()){hideRim();return}
 ensureRim();
 placeRim();
 if(!rim||rim.style.opacity==='0')return;
 const left=+rim.dataset.x||0,top=+rim.dataset.y||0;
 const px=Math.max(-1,Math.min(1,+x||0))*8;
 const py=Math.max(-1,Math.min(1,+y||0))*6;
 rim.style.transform='translate3d('+(left+px)+'px,'+(top+py)+'px,0)';
};
function syncTilt(){
 const want=editorIdle();
 if(want!==tiltWanted){
  tiltWanted=want;
  try{window.Environment345?.setTiltWanted?.(want)}catch{}
 }
 if(!want){hideRim();return}
 ensureRim();
 placeRim();
}
function sync(){apply();slides();cueDivider();syncTilt()}
try{sync()}catch(e){console.warn('uiNext',e)}
$('split')?.addEventListener('input',cueDivider);
D.addEventListener('pointerdown',remember,true);
D.addEventListener('click',e=>{onTap(e);tamePress(e)},true);
D.addEventListener('input',e=>{
 if(!e.target.matches?.('input[type=range]'))return;
 ends(e.target);
 if(H.classList.contains('cam344'))return;
 const t=e.target,min=+t.min||0,max=t.max===''?100:+t.max,step=Math.max(1,(max-min)/10);
 if(Math.abs((+t.value-min)%step)<1e-6||+t.value===min||+t.value===max){
  const now=Date.now();
  if(now-lastTick>=50){lastTick=now;haptic('tick')}
 }
},true);
D.addEventListener('scroll',()=>{if(H.classList.contains('uiNext'))slides()},true);
new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['class']});
new MutationObserver(sync).observe(B,{attributes:true,attributeFilter:['class','data-tab23','data-drawer61']});
const watch=new MutationObserver(rows=>{
 if(pulsing)return;
 sync();
 for(const a of rows){
  if(a.target.id==='toast'||a.target.id==='status'||a.target.id==='job32'||a.target.id==='info344'||a.target.id==='note344'){
   pulse(a.target.id==='job32'?$('job32'):a.target);
   const text=(a.target.textContent||'')+'';
   if(/保存完成|已保存|导出完成/.test(text))haptic('confirm');
   if(!warned&&/失败|出错|不可用|未授权|无法|错误/.test(text)){warned=true;haptic('warn')}
  }
  for(const n of a.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.matches?.('dialog[open],#rail75,#panel40,#lab37,#more348,.pickerPanel348,#dial350'))shareOpen(n.matches('dialog')?n:n);
   if(n.id==='dial350'||n.id==='more348'||n.classList?.contains('pickerPanel348'))setFlag(n,'uiNext-in',true);
  }
  if(a.target.id==='panel40'||a.target.id==='rail75'||a.target.id==='lab37'){
   if(!a.target.hidden&&a.target.open!==false)shareOpen(a.target);
  }
 }
});
watch.observe(B,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','class','data-split']});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',sync);
D.addEventListener('visibilitychange',syncTilt);
window.addEventListener('resize',()=>{if(tiltWanted)placeRim()});
const prev=window.theme345;
if(typeof prev==='function')window.theme345=function(){const r=prev.apply(this,arguments);sync();return r};
window.uiNextEnv=applyEnv;
try{if(window.Environment345?.snapshotUI)applyEnv(JSON.parse(Environment345.snapshotUI()))}catch{}
window.uiNext={apply:sync};
})();
