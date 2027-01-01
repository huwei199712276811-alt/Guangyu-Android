;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id);
const last=new WeakMap();
let applying=false,srcRect=null,pillTimer=0,lastTick=0,lastMid=false,lastWarnText='',lastWarnAt=0,degraded=false,recoverAt=0,recoverTimer=0;
const EASE='cubic-bezier(.2,.75,.25,1)';
const motionOn=()=>H.classList.contains('uiNext-motion');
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
function capT(p,kx,ky){return 'translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) scale('+(p.w*kx/100).toFixed(4)+','+(p.h*ky/100).toFixed(4)+')'}
function jelly(box,a,b){
 if(!box.animate||!motionOn()||reduced())return;
 const dist=Math.hypot(b.x-a.x,b.y-a.y);
 if(dist<2)return;
 const k=1.04+Math.min(.02,Math.max(0,dist/Math.max(1,b.w)-1)*.01);
 for(const an of box.getAnimations?.({subtree:false})||[]){if(an.__uiJelly)an.cancel()}
 try{
  const an=box.animate([
   {transform:capT(a,1,1)},
   {transform:capT({x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:(a.w+b.w)/2,h:(a.h+b.h)/2},k,1),offset:.4},
   {transform:capT(b,1,1)}
  ],{duration:240,easing:EASE,pseudoElement:'::after'});
  an.__uiJelly=true;
 }catch{}
}
function slide(box,sel){
 if(!box||!H.classList.contains('uiNext'))return;
 const btn=box.querySelector(sel);
 if(!btn){box.style.setProperty('--ui-cap-o','0');last.delete(box);return}
 const cr=box.getBoundingClientRect(),br=btn.getBoundingClientRect();
 const x=(br.left-cr.left+box.scrollLeft).toFixed(1),y=(br.top-cr.top+box.scrollTop).toFixed(1);
 const w=br.width.toFixed(1),h=br.height.toFixed(1),sig=[x,y,w,h,btn.className,btn.id].join();
 const prev=last.get(box);
 if(prev&&prev.sig===sig)return;
 const pos={sig,x:+x,y:+y,w:+w,h:+h,btn};
 last.set(box,pos);
 box.style.setProperty('--ui-cap-x',x+'px');
 box.style.setProperty('--ui-cap-y',y+'px');
 box.style.setProperty('--ui-cap-sx',(+w/100).toFixed(4));
 box.style.setProperty('--ui-cap-sy',(+h/100).toFixed(4));
 box.style.setProperty('--ui-cap-o','1');
 if(prev&&prev.btn===btn===false)jelly(box,prev,pos);
}
function slides(){
 slide($('dock32'),'button.here75,button[aria-expanded=true],button.on32');
 slide($('editTabs'),'button.selected');
 slide($('tabs37'),'button.on37,button.selected');
}
let splitHeld=false,beamTimer=0;
function beam(el){
 if(!el||!H.classList.contains('uiNext')||!motionOn())return;
 setFlag(el,'uiNext-beam',false);
 clearTimeout(beamTimer);
 setFlag(el,'uiNext-beam',true);
 beamTimer=setTimeout(()=>setFlag(el,'uiNext-beam',false),220);
}
function cueDivider(){
 const split=$('split'),div=$('divider');
 if(split&&div){
  const mid=Math.abs((+split.value||0)-50)<.51;
  setFlag(div,'uiNext-mid',H.classList.contains('uiNext')&&mid);
  if(mid&&!lastMid&&splitHeld){
   beam($('picture'));
   const now=Date.now();
   if(now-lastTick>=50&&!H.classList.contains('cam344')){lastTick=now;haptic('tick')}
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
 const zero=min<0&&max>0?0:min,mid=(min+max)/2,tol=(max-min)*.015;
 setFlag(t,'uiNext-zero',Math.abs(v-zero)<=tol&&v>min);
 setFlag(t,'uiNext-mid',Math.abs(v-mid)<=tol&&Math.abs(mid-zero)>tol);
}
let pulsing=false;
const pulses=new WeakMap();
function pulse(el){
 if(!el||!motionOn())return;
 pulsing=true;
 try{
  if(el.animate){
   pulses.get(el)?.cancel();
   const an=el.animate([{opacity:0,transform:'translateY(12px) scale(.98)'},{opacity:1,transform:'none'}],{duration:240,easing:EASE});
   pulses.set(el,an);
  }else{
   el.classList.remove('uiNext-morph');
   el.classList.add('uiNext-morph');
  }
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
 const s=Math.max(.86,Math.min(1,Math.min(srcRect.width/r.width,srcRect.height/r.height)));
 node.animate([
  {opacity:.35,transform:'translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0) scale('+s.toFixed(4)+')'},
  {opacity:1,transform:'none'}
 ],{duration:240,easing:EASE});
 srcRect=null;
}
function clickSound(b){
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
let rimBox=null,rimSized='';
function cacheRim(){
 const panel=$('dock32');
 if(!panel){rimBox=null;return}
 const r=panel.getBoundingClientRect();
 rimBox={left:r.left,top:r.top,width:r.width,height:r.height,visible:r.width>=8&&r.height>=8&&panel.offsetParent!==null};
 rimSized='';
}
function placeRim(){
 if(!rim||!rimBox)return;
 if(!rimBox.visible){rim.style.opacity='0';return}
 const size=rimBox.width+'x'+rimBox.height;
 if(rimSized!==size){rim.style.width=rimBox.width+'px';rim.style.height=rimBox.height+'px';rimSized=size}
 rim.style.opacity='1';
 rim.style.transform='translate3d('+rimBox.left+'px,'+rimBox.top+'px,0)';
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
 if(!tiltWanted||!editorIdle()||!rimBox||!rimBox.visible){hideRim();return}
 ensureRim();
 if(rim.style.opacity!=='1')placeRim();
 const px=Math.max(-1,Math.min(1,+x||0))*8;
 const py=Math.max(-1,Math.min(1,+y||0))*6;
 rim.style.transform='translate3d('+(rimBox.left+px)+'px,'+(rimBox.top+py)+'px,0)';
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
function sync(){apply();slides();cueDivider();cacheRim();syncTilt()}
let syncQueued=false;
function scheduleSync(){
 if(syncQueued)return;
 syncQueued=true;
 requestAnimationFrame(()=>{syncQueued=false;sync()});
}
try{sync()}catch(e){console.warn('uiNext',e)}
$('split')?.addEventListener('input',cueDivider);
D.addEventListener('pointerdown',e=>{if(e.target.closest?.('#split,#divider,#picture'))splitHeld=true},true);
D.addEventListener('pointermove',()=>{if(splitHeld)cueDivider()},true);
D.addEventListener('pointerup',()=>{splitHeld=false},true);
D.addEventListener('pointercancel',()=>{splitHeld=false},true);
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
D.addEventListener('scroll',()=>{if(H.classList.contains('uiNext'))scheduleSync()},true);
new MutationObserver(scheduleSync).observe(H,{attributes:true,attributeFilter:['class']});
new MutationObserver(scheduleSync).observe(B,{attributes:true,attributeFilter:['class','data-tab23','data-drawer61']});
let pendingRows=[];
function flushRows(){
 const rows=pendingRows;pendingRows=[];
 sync();
 if(pulsing)return;
 handleRows(rows);
}
const watch=new MutationObserver(rows=>{
 if(pulsing)return;
 for(const a of rows)pendingRows.push(a);
 scheduleSyncRows();
});
let rowsQueued=false;
function scheduleSyncRows(){
 if(rowsQueued)return;
 rowsQueued=true;
 requestAnimationFrame(()=>{rowsQueued=false;flushRows()});
}
function handleRows(rows){
 for(const a of rows){
  if(a.target.id==='toast'||a.target.id==='status'||a.target.id==='job32'||a.target.id==='info344'||a.target.id==='note344'){
   pulse(a.target.id==='job32'?$('job32'):a.target);
   const text=(a.target.textContent||'')+'';
   if(/保存完成|已保存|导出完成/.test(text))haptic('confirm');
   if(/失败|出错|不可用|未授权|无法|错误/.test(text)){
    const now=Date.now(),clean=text.trim();
    if(clean!==lastWarnText||now-lastWarnAt>=3000){lastWarnText=clean;lastWarnAt=now;haptic('warn')}
   }
  }
  for(const n of a.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.matches?.('dialog[open],#rail75,#panel40,#lab37,#more348,.pickerPanel348,#dial350')){shareOpen(n);if(n.tagName==='DIALOG')cacheDialog(n)}
   if(n.id==='dial350'||n.id==='more348'||n.classList?.contains('pickerPanel348'))setFlag(n,'uiNext-in',true);
  }
  if(a.target.tagName==='DIALOG'&&a.attributeName==='open'){if(a.target.open)cacheDialog(a.target);else exitDialog(a.target)}
  if(a.target.id==='panel40'||a.target.id==='rail75'||a.target.id==='lab37'){
   if(!a.target.hidden&&a.target.open!==false)shareOpen(a.target);
  }
 }
}
watch.observe(B,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','class','data-split']});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',scheduleSync);
D.addEventListener('visibilitychange',syncTilt);
window.addEventListener('resize',()=>{cacheRim();if(tiltWanted)placeRim()});
if(window.ResizeObserver&&$('dock32'))new ResizeObserver(()=>{cacheRim();if(tiltWanted)placeRim()}).observe($('dock32'));
const prev=window.theme345;
if(typeof prev==='function')window.theme345=function(){const r=prev.apply(this,arguments);scheduleSync();return r};
window.uiNextEnv=applyEnv;
try{if(window.Environment345?.snapshotUI)applyEnv(JSON.parse(Environment345.snapshotUI()))}catch{}
const pressTimers=new WeakMap();
D.addEventListener('pointerdown',e=>{
 if(!motionOn()||reduced())return;
 const b=e.target.closest?.('button');
 if(!b||b.disabled||b.id==='fire344'||b.closest('#fire344')||e.target.closest?.('canvas,input'))return;
 clearTimeout(pressTimers.get(b));
 b.classList.add('uiNext-press');
 const start=performance.now();
 const end=()=>{
  removeEventListener('pointerup',end,true);removeEventListener('pointercancel',end,true);
  const wait=Math.max(0,90-(performance.now()-start));
  pressTimers.set(b,setTimeout(()=>{b.classList.remove('uiNext-press');pressTimers.delete(b)},wait));
 };
 addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
},true);
const tabSel={dock32:'button.here75,button[aria-expanded=true],button.on32',editTabs:'button.selected',tabs37:'button.on37,button.selected'};
const tabIdx={};
function activeIdx(id){
 const box=$(id);if(!box)return -1;
 const btn=box.querySelector(tabSel[id]);
 return btn?[...box.querySelectorAll('button')].indexOf(btn):-1;
}
for(const id in tabSel)tabIdx[id]=activeIdx(id);
function dirPanel(id){
 if(id==='tabs37')return $('lab37');
 if(id==='dock32'){const r=$('rail75');if(r&&!r.hidden)return r}
 return D.querySelector('main .right');
}
D.addEventListener('click',e=>{
 const box=e.target.closest?.('#dock32,#editTabs,#tabs37');
 if(!box||!e.target.closest('button'))return;
 const id=box.id,before=tabIdx[id];
 requestAnimationFrame(()=>{
  const after=activeIdx(id);
  tabIdx[id]=after;
  cacheRim();
  if(before<0||after<0||before===after||!motionOn()||reduced())return;
  const panel=dirPanel(id);
  if(!panel||!panel.animate||panel.id==='stage344'||panel.id==='deck344'||panel.closest('#stage344'))return;
  const dx=after>before?8:-8;
  panel.animate([{opacity:.55,transform:'translate3d('+dx+'px,0,0)'},{opacity:1,transform:'none'}],{duration:220,easing:EASE});
 });
},true);
let hintX=0,hintT=0,hintDrag=false;
D.addEventListener('pointerdown',e=>{
 if(!e.target.matches?.('input[type=range]'))return;
 hintDrag=true;hintX=e.clientX;hintT=performance.now();
 ends(e.target);
},true);
D.addEventListener('pointermove',e=>{
 if(!hintDrag||!motionOn()||reduced())return;
 const hint=$('hint345');if(!hint)return;
 const now=performance.now(),dt=Math.max(8,now-hintT);
 const vx=(e.clientX-hintX)/dt*16;
 hintX=e.clientX;hintT=now;
 const deg=Math.max(-4,Math.min(4,vx*.12));
 hint.classList.remove('uiNext-settle');
 hint.style.setProperty('--ui-tilt',deg.toFixed(2)+'deg');
},true);
function settleHint(){
 hintDrag=false;
 const hint=$('hint345');if(!hint)return;
 hint.classList.add('uiNext-settle');
 hint.style.setProperty('--ui-tilt','0deg');
}
D.addEventListener('pointerup',settleHint,true);
D.addEventListener('pointercancel',settleHint,true);
D.addEventListener('change',e=>{if(e.target.matches?.('input[type=range]'))settleHint()},true);
const dialogBoxes=new WeakMap();
function cacheDialog(dlg){
 if(!dlg||dlg.tagName!=='DIALOG'||!dlg.open)return;
 const r=dlg.getBoundingClientRect();
 if(r.width<16||r.height<16)return;
 const cs=getComputedStyle(dlg);
 dialogBoxes.set(dlg,{rect:r,bg:cs.backgroundColor||'rgb(20 32 42 / .9)',radius:cs.borderRadius||'20px'});
}
function exitDialog(dlg){
 if(!dlg||dlg.tagName!=='DIALOG')return;
 const box=dialogBoxes.get(dlg);
 dialogBoxes.delete(dlg);
 if(!box||!motionOn()||reduced()||!B.animate)return;
 const el=D.createElement('div');
 el.className='uiNextDialogExit';
 el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:box.rect.left+'px',top:box.rect.top+'px',width:box.rect.width+'px',height:box.rect.height+'px',background:box.bg,borderRadius:box.radius});
 B.append(el);
 const an=el.animate([{opacity:.85,transform:'scale(1)'},{opacity:0,transform:'scale(.94)'}],{duration:180,easing:EASE});
 an.onfinish=()=>el.remove();
}
function flyLutSwatch(btn){
 if(!btn||!motionOn()||reduced()||H.classList.contains('cam344'))return;
 const pic=$('picture');
 if(!pic||!window.cameraUiNext?.fly)return;
 const thumb=window.cameraUiNext.snapThumb?window.cameraUiNext.snapThumb(btn):'';
 if(!thumb)return;
 window.cameraUiNext.fly(btn.getBoundingClientRect(),pic,thumb,{duration:200,opacity:.42});
}
D.addEventListener('close',e=>exitDialog(e.target),true);
D.addEventListener('pointerdown',e=>{const d=e.target.closest?.('dialog[open]');if(d)cacheDialog(d)},true);
D.addEventListener('click',e=>{const sw=e.target.closest?.('#swatches35 button');if(sw&&!sw.disabled)flyLutSwatch(sw)},true);
window.uiNext={apply:sync};
})();
