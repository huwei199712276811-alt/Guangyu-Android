(()=>{var nativePaused=false,leftPage=false,motionEpoch=0,pressTimers,pressState=null;
const queueMicrotask=window.queueMicrotask?window.queueMicrotask.bind(window):fn=>Promise.resolve().then(fn);
function suspended(){return document.hidden||nativePaused||leftPage}
const fbNow=()=>window.performance&&typeof performance.now==='function'?performance.now():Date.now();
function within(now,prev,ms){const d=now-prev;return d>=0&&d<ms}
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id),last=new WeakMap(),capAnims=new WeakMap(),capTrails=new WeakMap(),statusText=new WeakMap(),liveTrails=new Set(),liveExits=new Set();let curveHalo=null,curveHaloTimer=0,curveHaloId=null,applying=false,srcRect=null,pillTimer=0,lastTick=0,lastClickSfx=0,lastConfirmAt=0,lastMid=false,lastWarnText='',lastWarnAt=0,degraded=false,recoverAt=0,recoverTimer=0;const rectOf=e=>e.getBoundingClientRect(),has=(e,c)=>e.classList.contains(c),enabled=()=>has(H,'uiNext'),canMove=()=>motionOn()&&!reduced(),listen=(types,fn,capture=true)=>{for(const t of types.split(' '))D.addEventListener(t,fn,capture)},decor=cls=>{const el=D.createElement('div');el.className=cls;el.setAttribute('aria-hidden','true');return el},translate=(x,y)=>'translate3d('+x+'px,'+y+'px,0)',EASE='cubic-bezier(.2,.75,.25,1)',CAP_EASE='cubic-bezier(.2,.8,.22,1)',motionOn=()=>has(H,'uiNext-motion')&&!suspended();function setFlag(el,name,on){if(!el)return;on=!!on;if(has(el,name)!==on){if(dockCapture&&name==='uiNext-has-rail')dockSnapshot=null;el.classList.toggle(name,on);if(el===H){const a={'uiNext':'u','uiNext-motion':'m','uiNext-milk':'l','uiNext-tools':'t','uiNext-west':'w'}[name];if(a)H.toggleAttribute(a,on)}}}
function slideFrames(dx){return[{opacity:.55,transform:translate(dx,0)},{opacity:1,transform:'none'}]}
function setVar(el,k,v){if(el&&el.style.getPropertyValue(k)!==v){el.style.setProperty(k,v);if(dockCapture&&(k==='--ui-rail-clearance'||k==='--ui-curve-h'))dockSnapshot=null}}
function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches||has(H,'still345')||has(B,'still37')||degraded}
const panelAnims=new WeakMap(),livePanelAnims=new Set();let fbPending='',fbQueued=false,lastFbAt=-1000,lastFbRank=0;
const fbRank={tick:1,tap:2,detent:3,confirm:4,warn:5};
function feedbackOK(){return enabled()&&has(H,'g345')&&!suspended()&&!degraded&&!has(H,'uiNext-degraded')&&!reduced()&&!has(H,'busy345')&&!has(H,'solid345')&&!has(B,'working')}
// L12.3: read the camera's existing preference through its assembly-time getter.
function cameraHapticsAllowed(){
 try{return typeof window.uiNextCameraBuzz==='function'?!!window.uiNextCameraBuzz():true}catch{return false}
}
var fbPendingCamera=false,warnMirror=null,warnMirrorAt=-1000;
function haptic(kind,cameraOnly=false){if(!feedbackOK()||!fbRank[kind])return;
 const inCamera=cameraOnly===true||has(H,'cam344');
 if(inCamera&&!cameraHapticsAllowed())return;
 const rank=fbRank[kind]||0;
if(!fbPending||rank>(fbRank[fbPending]||0)){fbPending=kind;fbPendingCamera=inCamera}
if(fbQueued)return;fbQueued=true;queueMicrotask(()=>{const k=fbPending,cam=fbPendingCamera;fbPending='';fbPendingCamera=false;fbQueued=false;if(!k||!feedbackOK())return;
try{if((cam||has(H,'cam344'))&&!cameraHapticsAllowed())return;const flags=window.Environment345?.flags?.()||0;if(has(H,'cam344')&&(flags&14))return;
const t=fbNow(),r=fbRank[k]||0;if(within(t,lastFbAt,70))return;
lastFbAt=t;lastFbRank=r;window.FeedbackUI?.play?.(k)}catch{}})}
function dropFeedback(){fbPending=''}
const decorByElement=new WeakMap();
function finishDecor(el,an,ms,done){let ended=false;const finish=()=>{if(ended)return;ended=true;clearTimeout(timer);done()};const timer=setTimeout(()=>{finish();try{an?.cancel()}catch{}},ms+100);if(an){an.onfinish=finish;an.oncancel=finish}else finish();return finish}
function decorAnim(el,frames,opts){const prev=decorByElement.get(el);if(prev)try{prev.cancel()}catch{}const an=el.animate(frames,opts);decorByElement.set(el,an);livePanelAnims.add(an);an.onfinish=an.oncancel=()=>{livePanelAnims.delete(an);if(decorByElement.get(el)===an)decorByElement.delete(el)};return an}
function clearCap(box){if(!box)return;try{capAnims.get(box)?.cancel?.()}catch{}capAnims.delete(box);const tr=capTrails.get(box);if(tr){try{tr.an?.cancel?.()}catch{}tr.el?.remove();liveTrails.delete(tr.el);capTrails.delete(box)}}
function resetPresses(){pressState=null;for(const b of D.querySelectorAll('.uiNext-press')){if(pressTimers)clearTimeout(pressTimers.get(b));b.classList.remove('uiNext-press')}}
function legacyFx(a){
 if(!a.effect||a.animationName||a.transitionProperty)return false;
 try{
  const t=a.effect.getTiming?.();
  if(!t||t.easing!=='cubic-bezier(.2,.85,.28,1)'&&t.easing!=='cubic-bezier(0.2, 0.85, 0.28, 1)')return false;
  const f=a.effect.getKeyframes().map(k=>Object.fromEntries(Object.entries(k).filter(([n,v])=>!['offset','computedOffset','easing','composite'].includes(n)&&v!==undefined).map(([n,v])=>[n,String(v)])));
  const key=JSON.stringify(f);
  return [
   [{opacity:.68},{opacity:1}],
   [{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],
   [{opacity:.5},{opacity:1}],
   [{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
   [{opacity:.6,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}]
  ].some(x=>JSON.stringify(x.map(k=>Object.fromEntries(Object.entries(k).map(([n,v])=>[n,String(v)]))))===key);
 }catch{return false}
}
function stopCssMotion(){if(!enabled())return;try{const list=D.getAnimations?D.getAnimations():[];for(const a of list){try{const name=a.animationName||'',target=a.effect?.target;if(legacyFx(a)){a.cancel()}else if(/^uiNext/.test(name)||name==='glassIn345'){const end=a.effect?.getComputedTiming?.().endTime;if(end===Infinity)a.cancel();else a.finish()}else if(a.transitionProperty&&target?.matches?.('button,button *,dialog,#job32,#rail75,#hint345,#dock32,#toast,#home #hero32,#home #import32,#shortcuts32,#formats33,#list344 *,input[type=range],.strip345 *'))a.finish()}catch{try{if(/^uiNext/.test(a.animationName||''))a.cancel()}catch{}}}}catch{}}
function clearGesture(mark){resetPresses();clearCurveHalo();splitHeld=false;srcRect=null;hintDrag=false;const hint=$('hint345');if(hint){hint.classList.remove('uiNext-settle');hint.style.removeProperty('--ui-tilt')}clearTimeout(beamTimer);for(const e of D.querySelectorAll('.uiNext-beam'))e.classList.remove('uiNext-beam');if(mark)H.setAttribute('data-ui-cancel','')}
function clearAllAnims(){motionEpoch++;dropFeedback();clearGesture(false);clearDisclosureMotion();clearTimeout(pillTimer);for(const e of D.querySelectorAll('.uiNext-morph'))e.classList.remove('uiNext-morph');for(const an of livePanelAnims){try{an.cancel()}catch{}}livePanelAnims.clear();for(const box of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')])clearCap(box);
for(const set of [liveTrails,liveExits]){for(const el of set)el.remove();set.clear()}for(const el of D.querySelectorAll('.uiNextTrail,.uiNextGhost,.uiNextToastCut,.uiNextToastExit,.uiNextDialogExit,.uiNextCurveHalo'))el.remove();optsAnim?.cancel?.();optsAnim=null;clearCurveHalo();try{window.cameraUiNext?.clear?.()}catch{}if(!enabled()||reduced()||suspended())stopCssMotion();}
function envBad(s){if(!s||typeof s!=='object')return false;return (s.thermal|0)>=2||!!s.powerSave||!!s.lowMemory||!!s.animatorsOff||!!((s.flags|0)&2)||!!((s.flags|0)&4)}
var stoppedMotionKey=null;
function applyEnv(s){const bad=envBad(s);if(bad){const first=!degraded;degraded=true;recoverAt=0;clearTimeout(recoverTimer);if(first)clearAllAnims();sync();return}
if(!degraded)return;if(!recoverAt)recoverAt=Date.now()+3000;const wait=Math.max(0,recoverAt-Date.now());clearTimeout(recoverTimer);recoverTimer=setTimeout(()=>{recoverAt=0;let snap=s;try{if(window.Environment345?.snapshotUI)snap=JSON.parse(Environment345.snapshotUI())}catch{}
if(!envBad(snap)){degraded=false;sync()}},wait||3000)}
function heavy(){const flags=window.Environment345?.flags?.()||0;return !!(flags&2)||!!(flags&4)||!!(flags&8)||has(H,'busy345')||has(H,'solid345')||has(H,'still345')||has(H,'cam344')||has(B,'working')||reduced()}
function apply(){if(applying)return;applying=true;try{const on=has(H,'g345'),mot=on&&!reduced();setFlag(H,'uiNext',on);setFlag(H,'uiNext-motion',mot);setFlag(H,'uiNext-blur',on&&!heavy());setFlag(H,'uiNext-degraded',degraded);setFlag(H,'uiNext-milk',!!$('dock32')?.classList.contains('milk345'));if(!on||!mot||suspended()){
 const key=[on,degraded,has(H,'still345'),has(B,'still37'),suspended()].join('|');
 const hint=$('hint345');
 if(stoppedMotionKey!==key||pressState||livePanelAnims.size||liveTrails.size||liveExits.size||curveHalo||optsAnim||
    (hint&&(has(hint,'uiNext-settle')||hint.style.getPropertyValue('--ui-tilt')))){
   clearAllAnims();stoppedMotionKey=key;
 }else{
   dropFeedback();splitHeld=false;srcRect=null;hintDrag=false;
   try{window.cameraUiNext?.idleClear?.()}catch{}
 }
}else stoppedMotionKey=null;
H.toggleAttribute('data-ui-suspended',on&&suspended());}finally{applying=false}}
function capT(p,kx,ky){return 'translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) scale('+(p.w*kx/100).toFixed(4)+','+(p.h*ky/100).toFixed(4)+')'}
function readLiveCap(box,fallback){try{const tf=getComputedStyle(box,'::after').transform;if(tf&&tf!=='none'){const m=tf.match(/^matrix\(([^)]+)\)$/);if(m){const v=m[1].split(',').map(Number);if(v.length===6&&v.every(Number.isFinite)&&v[0]>0.01&&v[3]>0.01){return{x:v[4],y:v[5],w:v[0]*100,h:v[3]*100}}}}}catch{}
return fallback}
// L14.3: keep informative messages and the latest overlapping decoration.
var crossDecor=new Map();
function crossRect(e){const r=rectOf(e);return [r.left,r.top,r.right,r.bottom]}
function crossHit(a,b){return !!a&&!!b&&Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1}
function crossAny(a,b){return a.some(x=>b.some(y=>crossHit(x,y)))}
function crossParts(d){if(!d.parts)d.parts=d.get().filter(r=>r[2]>r[0]&&r[3]>r[1]);return d.parts}
function crossInfo(){
 if(!enabled())return null;
 const t=$('toast');
 if(t&&t.style.display==='block'&&(t.textContent||'').trim()){
  const r=rectOf(t);if(r.width>4&&r.height>4)return [r.left,r.top,r.right,r.bottom+4];
 }
 if(typeof toastExitEl!=='undefined'&&toastExitEl&&toastExitEl.isConnected){
  const s=toastExitEl.style,l=parseFloat(s.left),t=parseFloat(s.top);
  return [l,t,l+parseFloat(s.width),t+parseFloat(s.height)+4];
 }
 return null;
}
function crossRemove(d){
 const el=d.el;el.remove();if(d.wrapper)d.wrapper.remove();
 liveTrails.delete(el);liveExits.delete(el);crossDecor.delete(d.el);
 if(d.kind==='trail'){
  for(const b of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')]){
   const tr=b&&capTrails.get(b);if(tr&&tr.el===el)capTrails.delete(b);
  }
 }
}
function crossMask(e,base,hole,pad=0){
 const W=base[2]-base[0],V=base[3]-base[1];
 if(W<=0||V<=0)return;
 const l=Math.max(0,Math.min(W,hole[0]-base[0]-pad)),t=Math.max(0,Math.min(V,hole[1]-base[1]-pad)),
 r=Math.max(l,Math.min(W,hole[2]-base[0]+pad)),b=Math.max(t,Math.min(V,hole[3]-base[1]+pad));
 const parts=[[0,0,W,t],[0,b,W,V-b],[0,t,l,b-t],[r,t,W-r,b-t]].filter(p=>p[2]>0&&p[3]>0);
 if(!parts.length){e.style.visibility='hidden';return}
 e.style.visibility='';
 const image=parts.map(()=> 'linear-gradient(#000,#000)').join(','),
 size=parts.map(p=>p[2].toFixed(1)+'px '+p[3].toFixed(1)+'px').join(','),
 pos=parts.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join(',');
 Object.assign(e.style,{webkitMaskImage:image,webkitMaskRepeat:'no-repeat',webkitMaskSize:size,webkitMaskPosition:pos,
 maskImage:image,maskRepeat:'no-repeat',maskSize:size,maskPosition:pos});
}
function crossProtect(d,info){
 if(!d.el.isConnected||!crossAny(crossParts(d),[info]))return;
 if(d.kind==='trail'){crossRemove(d);return}
 if(d.kind==='exit'){
  if(!d.layout)d.layout=[d.el,...d.el.children].map(e=>[e,crossRect(e)]);
  // Split exits extend beyond their parent; remove them rather than cover a message.
  if(d.el.firstElementChild){crossRemove(d);return}
  for(const [e,base] of d.layout)crossMask(e,base,info,8);
  return;
 }
 if(d.kind==='shared'){
  if(!d.wrapper){
   const w=decor('uiNextToastCut');
   Object.assign(w.style,{position:'fixed',left:'0',top:'0',width:innerWidth+'px',height:innerHeight+'px',
    zIndex:'2147483645',pointerEvents:'none'});
   d.el.parentNode.insertBefore(w,d.el);w.append(d.el);d.el.style.position='absolute';d.wrapper=w;
  }
  crossMask(d.wrapper,[0,0,innerWidth,innerHeight],info,1);
 }
}
var crossFrame=0;
function crossTrack(){
 if(crossFrame||!crossDecor.size)return;
 crossFrame=requestAnimationFrame(()=>{
  crossFrame=0;
  for(const d of [...crossDecor.values()])if(!d.el.isConnected){
   if(d.wrapper)d.wrapper.remove();
   crossDecor.delete(d.el);
  }
  if(!crossDecor.size||!enabled()||suspended())return;
  const info=crossInfo();
  for(const d of [...crossDecor.values()]){
   if(info&&crossAny(crossParts(d),[info])){
    const sig=info.map(v=>v.toFixed(1)).join(',');
    if(d.maskSig!==sig){crossProtect(d,info);d.maskSig=sig}
   }else if(d.maskSig){
    const e=d.wrapper||d.el;
    Object.assign(e.style,{webkitMaskImage:'',webkitMaskRepeat:'',webkitMaskSize:'',webkitMaskPosition:'',
     maskImage:'',maskRepeat:'',maskSize:'',maskPosition:'',visibility:''});
    d.maskSig=null;
   }
  }
  if(info)crossTrack();
 });
}
function crossProtectAll(){
 if(!crossDecor.size)return;
 const info=crossInfo();if(info||crossDecor.size){
 for(const d of [...crossDecor.values()]){
  if(!d.el.isConnected){if(d.wrapper)d.wrapper.remove();crossDecor.delete(d.el);continue}
  if(info&&crossAny(crossParts(d),[info])){
   crossProtect(d,info);
   d.maskSig=info.map(v=>v.toFixed(1)).join(',');
  }
 }
 }
 if(info)crossTrack();
}
function crossAdd(el,kind,get){
 for(const d of crossDecor.values())if(!d.el.isConnected){if(d.wrapper)d.wrapper.remove();crossDecor.delete(d.el)}
 const d={el,kind,get,parts:null,wrapper:null},info=crossInfo();
 if(crossDecor.size||info){
  const parts=crossParts(d);
  for(const old of [...crossDecor.values()]){
   if(old.kind!==kind&&crossAny(parts,crossParts(old)))crossRemove(old);
  }
  if(info)crossProtect(d,info);
 }
 if(el.isConnected){
  if(info&&crossAny(crossParts(d),[info]))d.maskSig=info.map(v=>v.toFixed(1)).join(',');
  crossDecor.set(el,d);
  if(info)crossTrack();
 }
}
function crossTrail(el,box,l,t,r,b){
 crossAdd(el,'trail',()=>{
  const p=rectOf(box),ox=p.left-box.scrollLeft,oy=p.top-box.scrollTop;
  return [[Math.max(p.left,ox+l),Math.max(p.top,oy+t),Math.min(p.right,ox+r),Math.min(p.bottom,oy+b)]];
 });
}
function crossShared(el,from,dest){
 if(!el||!el.isConnected)return;
 const a=[from.left,from.top,from.left+from.width,from.top+from.height],
 b=[dest.left,dest.top,dest.left+dest.width,dest.top+dest.height];
 crossAdd(el,'shared',()=>[[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]]);
}
function crossPanel(r,src){
 if(!crossDecor.size)return;
 const parts=[[Math.min(r.left,src.left),Math.min(r.top,src.top),Math.max(r.right,src.right),Math.max(r.bottom,src.bottom)]];
 for(const old of [...crossDecor.values()]){
  if(!old.el.isConnected){crossDecor.delete(old.el);continue}
  if(crossAny(parts,crossParts(old)))crossRemove(old);
 }
}

// L13.3: one trailing light and one surface exit for the latest interaction.
function clearPreviousTrails(){
 if(!liveTrails.size)return;
 for(const b of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')]){
  const tr=b&&capTrails.get(b);
  if(tr){
   capTrails.delete(b);
   try{tr.an?.cancel()}catch{}
   tr.el.remove();liveTrails.delete(tr.el);
  }
 }
 for(const el of liveTrails)el.remove();
 liveTrails.clear();
}
function spawnTrail(box,a,b){if($('categories347')&&capTrails.has($('categories347')))removeCameraConflictingTrails(box);const prev=capTrails.get(box);if(prev){try{prev.an?.cancel?.()}catch{}prev.el?.remove();liveTrails.delete(prev.el);capTrails.delete(box)};if(!box.animate||!canMove())return;const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);if(dist<6)return;const right=dx>=0,span=Math.min(Math.max(a.w,b.w)+dist*.78,box.scrollWidth||999),x0=right?a.x:Math.max(0,a.x+a.w-span),y0=(a.y+b.y)/2,h0=Math.max(8,(a.h+b.h)/2-2),el=decor('uiNextTrail'),dir=right?'90deg':'270deg';Object.assign(el.style,{width:span.toFixed(1)+'px',height:h0.toFixed(1)+'px',
background:'linear-gradient('+dir+',transparent 8%,var(--ui-cap-glow) 100%)',
transformOrigin:right?'100% 50%':'0% 50%'});clearPreviousTrails();box.append(el);liveTrails.add(el);const txEnd=right?(b.x+b.w-span):b.x;let an;try{an=el.animate([
{opacity:.68,transform:'translate3d('+x0.toFixed(1)+'px,'+y0.toFixed(1)+'px,0) scaleX(1)'},
{opacity:.42,transform:'translate3d('+((x0+txEnd)/2).toFixed(1)+'px,'+b.y.toFixed(1)+'px,0) scaleX(.62)',offset:.45},
{opacity:0,transform:'translate3d('+txEnd.toFixed(1)+'px,'+b.y.toFixed(1)+'px,0) scaleX(.18)'}
],{duration:220,easing:CAP_EASE})}catch{el.remove();liveTrails.delete(el);return}const done=()=>{el.remove();liveTrails.delete(el);if(capTrails.get(box)?.el===el)capTrails.delete(box)};finishDecor(el,an,220,done);capTrails.set(box,{el,an});if(el.isConnected)crossTrail(el,box,Math.min(x0,txEnd),y0,Math.max(x0,txEnd)+span,y0+h0)}
const pseudoAnim=typeof window.KeyframeEffect==='undefined'||'pseudoElement' in window.KeyframeEffect.prototype;

function clearCameraCap(){clearCap($('categories347'))}
function removeCameraConflictingTrails(box){
 for(const b of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')]){
  if(!b||!capTrails.has(b))continue;
  if(box.id==='categories347'||b.id==='categories347'){
   const tr=capTrails.get(b);capTrails.delete(b);
   try{tr.an?.cancel()}catch{}
   tr.el.remove();liveTrails.delete(tr.el);
  }
 }
}
function spawnCameraTrail(box,b,dir){
 if(!box.animate||!canMove()||$('recordTime352'))return;
 removeCameraConflictingTrails(box);
 const span=Math.min(b.w,36),x=dir>0?Math.max(0,b.x-8):Math.min(Math.max(0,box.scrollWidth-span),b.x+b.w-span+8),el=decor('uiNextTrail');
 Object.assign(el.style,{width:span.toFixed(1)+'px',height:Math.max(8,b.h-2).toFixed(1)+'px',
 background:'linear-gradient('+(dir>0?'90deg':'270deg')+',transparent 8%,var(--ui-cap-glow) 100%)',
 transformOrigin:dir>0?'100% 50%':'0% 50%'});
 clearPreviousTrails();
 box.append(el);liveTrails.add(el);
 let an;
 try{an=el.animate([
 {opacity:.42,transform:'translate3d('+x.toFixed(1)+'px,'+(b.y+1).toFixed(1)+'px,0) scaleX(1)'},
 {opacity:0,transform:'translate3d('+(x+dir*8).toFixed(1)+'px,'+(b.y+1).toFixed(1)+'px,0) scaleX(.18)'}
 ],{duration:180,easing:CAP_EASE})}catch{el.remove();liveTrails.delete(el);return}
 const done=()=>{el.remove();liveTrails.delete(el);if(capTrails.get(box)?.el===el)capTrails.delete(box)};
 finishDecor(el,an,180,done);capTrails.set(box,{el,an});if(el.isConnected)crossTrail(el,box,Math.min(x,x+dir*8),b.y+1,Math.max(x,x+dir*8)+span,b.y+1+Math.max(8,b.h-2));
}

function cameraSlide(box,a,b,cur){
 if(!pseudoAnim)return;
 try{
  const modern=!!(window.CSS&&CSS.supports&&CSS.supports('height','1dvh'))&&!$('recordTime352');
  const dir=b.x>=a.x?1:-1,dist=Math.min(12,Math.abs(b.x-cur.x));
  const x=Math.max(0,Math.min(b.x-dir*dist,Math.max(b.x,box.scrollWidth-b.w)));
  const frames=modern?[{transform:capT({x,y:b.y,w:b.w,h:b.h},1,1),opacity:.65},{transform:capT(b,1,1),opacity:1}]:
   [{transform:capT(b,1,1),opacity:.4},{transform:capT(b,1,1),opacity:1}];
  const an=box.animate(frames,{duration:modern?180:250,easing:CAP_EASE,pseudoElement:'::after'});
  const clr=()=>{if(capAnims.get(box)===an)capAnims.delete(box)};
  an.onfinish=clr;an.oncancel=clr;capAnims.set(box,an);
  if(modern)spawnCameraTrail(box,b,dir);
 }catch{clearCap(box)}
}
function jelly(box,a,b){if(!box.animate||!canMove()){clearCap(box);return}const cur=capAnims.has(box)?readLiveCap(box,a):a,dist=Math.hypot(b.x-cur.x,b.y-cur.y);if(dist<2){clearCap(box);return}clearCap(box);if(box.id==='categories347'){cameraSlide(box,a,b,cur);return}const cam=false,k=1.06+Math.min(.1,dist/Math.max(1,b.w)*.035),midX=cur.x+(b.x-cur.x)*.58,midY=cur.y+(b.y-cur.y)*.5,midW=(cur.w+b.w)/2,midH=(cur.h+b.h)/2;try{if(!pseudoAnim){if(!cam)spawnTrail(box,cur,b);return}const an=box.animate(cam?[{transform:capT(b,1,1),opacity:.4},{transform:capT(b,1,1),opacity:1}]:[
{transform:capT(cur,1,1)},
{transform:capT({x:midX,y:midY,w:midW,h:midH},k,.96),offset:.36},
{transform:capT(b,1,1)}
],{duration:250,easing:CAP_EASE,pseudoElement:'::after'}),clr=()=>{if(capAnims.get(box)===an)capAnims.delete(box)};an.onfinish=clr;an.oncancel=clr;capAnims.set(box,an);if(!cam)spawnTrail(box,cur,b)}catch{}}
function pickActive(box,sels){for(const s of sels){const el=box.querySelector(s);if(el)return el}
return null}
function btnKey(btn){return btn.id||btn.dataset.mode||btn.getAttribute('aria-label')||(btn.textContent||'').trim()}
function markCapOwner(box,active){for(const b of box.querySelectorAll('button.uiNext-cap-on')){if(b!==active)b.classList.remove('uiNext-cap-on')}
if(active)setFlag(active,'uiNext-cap-on',true);}
var dockSnapshot=null,dockCapture=false;
function readSlide(box,btn){
 const br=rectOf(btn);
 // A hidden control does not use its container geometry; the dock snapshot is still needed.
 const cr=box.id==='dock32'||br.width>=2&&br.height>=2?rectOf(box):br;
 const g={btn,cr,br,left:0,top:0,pb:0};
 if(dockCapture&&box.id==='dock32')dockSnapshot={box,r:cr};
 if(br.width>=2&&br.height>=2){
  g.left=box.scrollLeft;g.top=box.scrollTop;
  if(box.id==='dock32')g.pb=parseFloat(getComputedStyle(box).paddingBottom)||0;
 }
 return g;
}
function syncDockRect(panel){
 if(dockCapture&&dockSnapshot&&dockSnapshot.box===panel)return dockSnapshot.r;
 const r=rectOf(panel);
 if(dockCapture&&panel.id==='dock32')dockSnapshot={box:panel,r};
 return r;
}
function slide(box,sels,opts,pre){if(!box||!enabled())return;const list=Array.isArray(sels)?sels:String(sels).split(','),btn=pickActive(box,list);if(!pre)markCapOwner(box,btn);if(!btn){setVar(box,'--ui-cap-o','0');last.delete(box);clearCap(box);return};const g=pre&&pre.btn===btn?pre:readSlide(box,btn),cr=g.cr,br=g.br;if(br.width<2||br.height<2){setVar(box,'--ui-cap-o','0');clearCap(box);return}
let x=br.left-cr.left+g.left,y=br.top-cr.top+g.top,w=br.width,h=br.height;if(box.id==='dock32'){const pb=g.pb,barH=Math.max(36,cr.height-pb-8),capH=Math.min(h,barH-4);y=4+(barH-capH)/2;h=capH};if(box.id==='dock32'||box.id==='categories347'){x+=2;w=Math.max(28,w-4)};const key=btnKey(btn),sig=[x.toFixed(1),y.toFixed(1),w.toFixed(1),h.toFixed(1),key].join('|'),prev=last.get(box);if(prev&&prev.sig===sig)return;const pos={sig,key,x:+x.toFixed(1),y:+y.toFixed(1),w:+w.toFixed(1),h:+h.toFixed(1),btn};last.set(box,pos);setVar(box,'--ui-cap-x',pos.x+'px');setVar(box,'--ui-cap-y',pos.y+'px');setVar(box,'--ui-cap-sx',(pos.w/100).toFixed(4));setVar(box,'--ui-cap-sy',(pos.h/100).toFixed(4));setVar(box,'--ui-cap-o','1');const sameKey=prev&&prev.key===key;if(opts&&opts.snapSame)setFlag(box,'uiNext-snap',!!sameKey);if(prev&&!sameKey){jelly(box,prev,pos);if(box.id==='tabs37')slideOptions37(prev.key,key)}return !!sameKey};const dockSels=['button[aria-expanded=true]','button.here75','button.on32'],editSels=['button.selected'],tab37Sels=['button.on37','button.selected'];function slides(){
 if(!enabled())return;
 const rows=[[$('dock32'),dockSels],[$('editTabs'),editSels],[$('tabs37'),tab37Sels]];
 for(const row of rows)if(row[0]){row[2]=pickActive(row[0],row[1]);markCapOwner(row[0],row[2])}
 for(const row of rows){
  const [box,sels,btn]=row;
  if(!box)continue;
  if(btn)row[3]=readSlide(box,btn);
  else if(dockCapture&&box.id==='dock32')syncDockRect(box);
 }
 for(const [box,sels,btn,g] of rows)if(box)slide(box,sels,null,g);
}
let splitHeld=false,beamTimer=0;function beam(el){if(!el||!motionOn())return;for(const old of D.querySelectorAll('#picture.uiNext-beam'))if(old!==el)old.classList.remove('uiNext-beam');setFlag(el,'uiNext-beam',false);clearTimeout(beamTimer);setFlag(el,'uiNext-beam',true);beamTimer=setTimeout(()=>setFlag(el,'uiNext-beam',false),220)}
function cueDivider(){const split=$('split'),div=$('divider');if(split&&div){const mid=Math.abs((+split.value||0)-50)<.51;setFlag(div,'uiNext-mid',enabled()&&mid);if(mid&&!lastMid&&splitHeld){beam($('picture'));const now=fbNow();if(!within(now,lastTick,50)&&!has(H,'cam344')){lastTick=now;haptic('tick')}}
lastMid=mid};const mark=$('split348');if(mark)setFlag(mark,'uiNext-mid',enabled()&&mark.dataset.split==='50%');}
function ends(t){if(!t||t.type!=='range')return;const min=+t.min||0,max=t.max===''?100:+t.max,v=+t.value;setFlag(t,'uiNext-min',v<=min);setFlag(t,'uiNext-max',v>=max);const zero=min<0&&max>0?0:min,mid=(min+max)/2,tol=(max-min)*.015;setFlag(t,'uiNext-zero',Math.abs(v-zero)<=tol&&v>min);setFlag(t,'uiNext-mid',Math.abs(v-mid)<=tol&&Math.abs(mid-zero)>tol)}
let pulsing=false;const pulses=new WeakMap();function pulse(el,soft){if(suppressDecor||!el||!canMove())return;pulsing=true;try{if(el.animate){pulses.get(el)?.cancel();const frames=soft?[{opacity:.88,transform:'scale(.99)'},{opacity:1,transform:'none'}]:[{opacity:0,transform:'translateY(12px) scale(.98)'},{opacity:1,transform:'none'}],an=decorAnim(el,frames,{duration:soft?160:240,easing:EASE});pulses.set(el,an)}else{el.classList.remove('uiNext-morph');el.classList.add('uiNext-morph')}}finally{queueMicrotask(()=>{pulsing=false})}
clearTimeout(pillTimer);pillTimer=setTimeout(()=>{pulsing=true;try{el.classList.remove('uiNext-morph')}finally{queueMicrotask(()=>{pulsing=false})}},280)}
const tapEvents=new WeakSet(),labelSounds=new WeakSet();
// L11.3: share cancellation state across pointer, file-picker and selection feedback.
let fbGesture=null,fbCanceled=false,fbCancelTarget=null;
const fbBlocked=b=>!b||!b.isConnected||!!b.disabled||!!b.closest('[hidden],[inert],[aria-disabled=true]')||b.matches(':disabled');
function cancelTapFeedback(){
 dropFeedback();
 if(fbGesture){fbCanceled=true;fbCancelTarget=fbGesture.b}
 fbGesture=null;
}
function canceledTap(el){
 if(!fbCanceled||!fbCancelTarget||!el)return false;
 const c=fbCancelTarget,linked=c.tagName==='LABEL'?c.control:null;
 return c===el||c.contains(el)||!!(linked&&(linked===el||linked.contains(el)));
}
window.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false)return;
 warnMirror=null;
 fbCanceled=false;fbCancelTarget=null;holdFeedback=null;
 const b=e.target?.closest?.('button,summary,[role=tab],[role=button],input[type=file],input[type=checkbox],input[type=range],select,label');
 fbGesture=b?{b,id:e.pointerId,x:e.clientX,y:e.clientY,at:fbNow()}:null;
},true);
function fbOutside(e){
 const g=fbGesture;if(!g||g.id!==e.pointerId)return false;
 if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<=12)return false;
 const r=rectOf(g.b);
 return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
}
window.addEventListener('pointermove',e=>{if(fbOutside(e))cancelTapFeedback()},true);
window.addEventListener('pointerup',e=>{if(fbGesture&&fbGesture.id===e.pointerId){if(fbOutside(e))cancelTapFeedback();fbGesture=null}},true);
window.addEventListener('pointercancel',e=>{if(e.isPrimary!==false||!fbGesture||fbGesture.id===e.pointerId)cancelTapFeedback()},true);
window.addEventListener('dragstart',cancelTapFeedback,true);
window.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '||e.key==='Escape'||e.key==='Tab'||e.key.startsWith('Arrow'))){fbCanceled=false;fbCancelTarget=null;holdFeedback=null;fbGesture=null;if(e.key==='Escape')dropFeedback()}},true);
listen('cancel',e=>{if(e.target?.matches?.('input[type=file],#lab37,#album34'))dropFeedback()});

let cameraHeroPress=null;
window.addEventListener('pointerdown',e=>{if(e.isPrimary!==false)cameraHeroPress=e.target?.closest?.('#list344 #hero345>img')?{el:e.target,at:fbNow()}:null},true);

function cameraRecordTap(e,b){
 const records=$('movieList352');
 const openRecords=!!records&&b.tagName==='BUTTON'&&b.parentElement===records.parentElement&&b.textContent.trim()==='录像记录';
 const area=b.closest('#movieList352,#list344');
 if(!area&&!openRecords)return false;
 const deck=$('deck344');
 if(!deck||deck.hidden||$('recordTime352')||has(B,'old75'))return true;
 // These camera buttons can already produce native haptics after activation.
 if(b.hasAttribute('aria-pressed')&&window.Camera344?.tick350)return true;
 if(cameraHeroPress&&cameraHeroPress.el===b&&fbNow()-cameraHeroPress.at>=480){cameraHeroPress=null;return true}
haptic('tap',true);return true;
}

// L12.3: remaining editor controls outside the previous feedback containers.
const editorFeedback='body>header,#compactHead34,#quickExport,#floater32,#zoomControls25,#edit,#layerPanel28,#person36,#cloud65,#pane36,#node,#node69,#nodes31,#detail31,#cubeImportModal27,#prev,#next,.toolbar23,#pickColor23,#fullView23,#clean61';
let holdFeedback=null;
D.addEventListener('pointerdown',e=>{
const b=e.target?.closest?.('#holdBefore,#hold38');
if(!b||e.isPrimary===false||e.button>0)return;
holdFeedback=null;
if(fbBlocked(b)||!feedbackOK()||has(H,'cam344')||has(B,'old75'))return;
if(b.id==='holdBefore'&&b.getAttribute('aria-pressed')!=='true')return;
if(b.id==='hold38'){
try{if(b.hasPointerCapture&&!b.hasPointerCapture(e.pointerId))return}catch{return}
}
holdFeedback=b;haptic('tap');clickSound(b);
});

let fileTrigger=null;
function onTap(e){
 if(tapEvents.has(e))return;tapEvents.add(e);
 const target=e.target;
 let b=target.closest?.('button,summary,[role=tab],[role=button],input[type=checkbox],input[type=file]');
 const source=fileTrigger;
 if(!b||!b.matches('input[type=file]')){
   // Existing buttons may open a hidden file input synchronously.
   const trigger={ok:feedbackOK()&&!canceledTap(b||target)&&e.button<=0&&(!b||!fbBlocked(b))};
   fileTrigger=trigger;
   queueMicrotask(()=>{if(fileTrigger===trigger)fileTrigger=null});
 }
 if(!feedbackOK()||canceledTap(b||target))return;
 if(b&&b.matches('input[type=file]')&&source&&!source.ok&&fbCanceled)return;
 if(!b){
   // A file label forwards activation to its input; that input supplies the feedback.
   return;
 }
 if(b.disabled||b.closest('[inert],[aria-disabled=true]')||b.matches(':disabled'))return;
 const file=b.matches('input[type=file]');
 if(file){
   if(has(B,'old75')||!b.isConnected)return;
   if(fbBlocked(b)){
     if(!(source&&source.ok&&b.closest('[hidden]')&&!b.closest('[inert],[aria-disabled=true]')))return;
   }
 }
 if(e.button>0)return;
 const camera=b.closest('#deck344,#stage344');
 if(camera&&cameraRecordTap(e,b))return;
 if(has(H,'cam344'))return;
 const closed=b.closest('#lab37,#album34');
 if(closed&&closed.tagName==='DIALOG'&&!closed.open)return;
if(closed&&fbBlocked(b))return;
if(!file&&holdFeedback===b&&(b.id==='holdBefore'||b.id==='hold38')){
holdFeedback=null;return;
}
const editor=!file&&!camera&&!has(B,'old75')&&!!b.closest(editorFeedback);
if(editor&&!b.closest('#lab37,#album34,#dock32,#editTabs,#tabs37,#home,#shortcuts32,#lookTop35,#rail75,#settings345,dialog[open],#tray40,#layerList28')){
if(fbBlocked(b)||b.closest('.hidden,#deck344,#stage344'))return;
}
if(file||editor||b.closest('#lab37,#album34,#dock32,#editTabs,#tabs37,#home,#shortcuts32,#lookTop35,#rail75,#settings345,dialog[open],#tray40,#layerList28')||(b.closest('#records,#filters,#export,#assets,#fit,#tray71,.material71')&&!camera))haptic('tap');
 clickSound(b);
}
listen('change',e=>{
 const t=e.target;
 if(!t?.matches?.('#lab37 select,#album34 select,#list344 select,#movieList352 select,#lab37 input[type=range]')&&!(t?.matches?.('select')&&t.closest(editorFeedback)&&!t.closest('#deck344,#stage344,.hidden')))return;
 if(canceledTap(t)||fbBlocked(t)||!feedbackOK()||has(B,'old75'))return;
 const dialog=t.closest('dialog');if(dialog&&!dialog.open)return;
 if(t.closest('#deck344,#stage344')){
   cameraRecordTap(e,t);return;
 }
 if(has(H,'cam344'))return;
 haptic('tap');clickSound(t);
});
function tamePress(e){if(!canMove())return;const b=e.target.closest?.('button');if(!b)return;const epoch=motionEpoch;requestAnimationFrame(()=>{if(!canMove()||epoch!==motionEpoch)return;for(const a of b.getAnimations?.()||[]){try{const frames=a.effect?.getKeyframes?.()||[];if(frames.some(f=>/scale\(1\.[0-9]/.test(String(f.transform||''))))a.cancel();}catch{}}})}
function remember(e){const card=e.target.closest?.('#swatches35 button,#list344 img,#list344 button,.strip345 button');if(card)srcRect=rectOf(card);}
function cssEntrance(n){return ['uiNextPanelIn','glassIn345','uiNextIn','uiNextDial'].includes(getComputedStyle(n).animationName)}
function shareOpen(node){if(suppressDecor||!node||!canMove()||!node.animate)return;if(node.id==='stage344'||node.id==='deck344'||node.closest?.('#stage344')){decorAnim(node,[{opacity:.4},{opacity:1}],{duration:240,easing:EASE});srcRect=null;return}
const r=srcRect&&rectOf(node);if(!r||!r.width||!r.height){decorAnim(node,[{opacity:.35},{opacity:1}],{duration:240,easing:EASE});if(r)srcRect=null;return};const dx=srcRect.left+srcRect.width/2-(r.left+r.width/2),dy=srcRect.top+srcRect.height/2-(r.top+r.height/2),s=Math.max(.86,Math.min(1,Math.min(srcRect.width/r.width,srcRect.height/r.height)));crossPanel(r,srcRect);decorAnim(node,[
{opacity:.35,transform:'translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0) scale('+s.toFixed(4)+')'},
{opacity:1,transform:'none'}
],{duration:240,easing:EASE});srcRect=null}

function clickSound(b){if(!b||!feedbackOK()||has(H,'cam344')||b.closest('#deck344,#stage344')||heavy()||$('recordTime352'))return;const now=fbNow();
if(within(now,lastClickSfx,80))return;lastClickSfx=now;try{window.FeedbackUI?.click?.()}catch{}}
let rim=null,tiltWanted=false;function editorIdle(){if(!enabled()||!has(H,'uiNext-motion')||D.hidden)return false;if(has(H,'cam344')||degraded||reduced()||heavy())return false;const tab=B.dataset.tab23;if(!['edit','export','filters','assets'].includes(tab))return false;if($('recordTime352'))return false;return !!window.Environment345?.setTiltWanted}
let rimBox=null,rimSized='';function cacheRim(){const panel=$('dock32');if(!panel){rimBox=null;return};const r=syncDockRect(panel);rimBox={left:r.left,top:r.top,width:r.width,height:r.height,visible:r.width>=8&&r.height>=8&&panel.offsetParent!==null};rimSized=''}
const boxStyle=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
function placeRim(){if(!rim||!rimBox)return;if(!rimBox.visible){rim.style.opacity='0';return};const size=rimBox.width+'x'+rimBox.height;if(rimSized!==size){rim.style.width=rimBox.width+'px';rim.style.height=rimBox.height+'px';rimSized=size}
rim.style.opacity='1';rim.style.transform=translate(rimBox.left,rimBox.top)}
function ensureRim(){if(rim)return rim;rim=decor('uiNextRim');H.appendChild(rim);return rim}
function hideRim(){if(rim)rim.style.opacity='0'}
window.uiNextTilt=function(x,y){if(!tiltWanted||!editorIdle()||!rimBox||!rimBox.visible){hideRim();return}
ensureRim();if(rim.style.opacity!=='1')placeRim();const px=Math.max(-1,Math.min(1,+x||0))*8,py=Math.max(-1,Math.min(1,+y||0))*6;rim.style.transform=translate(rimBox.left+px,rimBox.top+py)};function syncTilt(){const want=editorIdle();if(want!==tiltWanted){tiltWanted=want;try{window.Environment345?.setTiltWanted?.(want)}catch{}}
if(!want){hideRim();return}
ensureRim();placeRim()}
function railClear(){const rail=$('rail75'),right=D.querySelector('main .right');let on=false,pad=0;if(enabled()&&rail&&!rail.hidden&&rail.childElementCount&&right){const rr=rectOf(rail),dr=rectOf(right);if(rr.height>1&&dr.height>1&&rr.top<dr.bottom-1){on=true;pad=Math.ceil(dr.bottom-rr.top+8)}}setFlag(H,'uiNext-has-rail',on);setVar(H,'--ui-rail-clearance',pad+'px')}
function revealBox(box,btn,edge=1,margin=8){if(!btn||box.scrollWidth<=box.clientWidth+1)return;const cr=rectOf(box),br=rectOf(btn);if(br.width<2)return;let d=0;if(br.left<cr.left+edge)d=br.left-cr.left-margin;else if(br.right>cr.right-edge)d=br.right-cr.right+margin;if(Math.abs(d)>1)box.scrollBy({left:d,behavior:canMove()?'smooth':'auto'})}
const tabSeen={dock32:'',tabs37:''};function revealTabs(id,sels){const box=$(id);if(!box||!enabled())return;const btn=pickActive(box,sels),key=btn?btnKey(btn):'';if(key===tabSeen[id])return;tabSeen[id]=key;const edge=!has(B,'old75')&&(id==='tabs37'||id==='dock32'&&B.matches('.editing[data-tab23=edit]'))?(id==='dock32'?22:12):0;if(edge)revealBox(box,btn,edge,edge);else revealBox(box,btn)}
let optsAnim=null;function slideOptions37(a,b){const opts=$('options37');if(!opts||!opts.animate||!canMove())return;const ia=parseInt(String(a||'').replace(/\D+/g,''),10),ib=parseInt(String(b||'').replace(/\D+/g,''),10),dx=(Number.isFinite(ia)&&Number.isFinite(ib)&&ib<ia)?-8:8;optsAnim?.cancel?.();optsAnim=opts.animate(slideFrames(dx),{duration:200,easing:EASE});const current=optsAnim,clr=()=>{if(optsAnim===current)optsAnim=null};current.onfinish=clr;current.oncancel=clr}


function markPanels(){const tmp=new Map(),tag=(e,v)=>{if(e){const old=tmp.get(e)||'';if(!old.includes(v))tmp.set(e,old+(old?' ':'')+v)}};if(has(H,'g345')){for(const e of D.querySelectorAll('#free24>.row>:is(#fx24,#deletePoint24),#free24 label>:is(#fx24,#fy24),#region24>.row>#delRegion24,.row.spread>#gradeOpacityValue27'))tag(e.parentElement,'a');for(const p of D.querySelectorAll('#edit .param'))if(p.querySelector('.param-eye26'))tag(p,'e');const c=$('curve');if(c&&!has(c,'hidden'))tag(c.parentElement.closest('main .right'),'c')}for(const e of D.querySelectorAll('[data-uih]'))if(!tmp.has(e))e.removeAttribute('data-uih');for(const [e,v] of tmp)if(e.getAttribute('data-uih')!==v)e.setAttribute('data-uih',v);for(const e of D.querySelectorAll(':is(#filters,#records,#export,#sheet32,.sheet43,.sheet36,.material71,#review44,#lab37,#tray344,#list344):not(.uiNextPanel)'))e.classList.add('uiNextPanel')}
function groupSentences(){for(const id of ['tip71','blurBox65']){const box=$(id);if(!box)continue;const el=id==='tip71'?box:box.querySelector(':scope>p');if(!el)continue;const spans=[...el.children].filter(e=>e.classList.contains('uiNextSentence'));if(!enabled()){if(spans.length){for(const s of spans)s.replaceWith(...s.childNodes);el.normalize()}continue}if(spans.length||el.children.length)continue;const text=el.textContent||'';const parts=text.match(/[^。！？]+[。！？]?/g);if(!parts||parts.length<2)continue;const frag=D.createDocumentFragment();for(const part of parts){const s=D.createElement('span');s.className='uiNextSentence';s.textContent=part;frag.append(s)}el.replaceChildren(frag)}}
var lastContext=null;
const descriptionSelector=':is(#home,#records,#filters,#assets,#fit,#export,#lab37,#node,#node69,#nodes31,#detail31) p,#choose43 .option43 small,#opts43 p,#curveHint24';
const secondarySelector='#filters .empty36,:is(#home,#records,#filters,#assets,#fit,#export,#lab37,#node,#node69,#nodes31,#detail31) p,#strip71>p,#choose43 .option43 small,#opts43 p,#curveHint24';
const secondaryRoots='#choose43,#opts43,#free24,#home,#records,#filters,#assets,#fit,#export,#lab37,#strip71,#node,#node69,#nodes31,#detail31';
const secondaryDirty=new Set(),secondaryAdded=new Set();
var secondaryMode=null,secondaryFull=true;
function collectSecondary(rows){
 if(secondaryMode!==false&&rows.some(r=>{
   const t=r.target.nodeType===1?r.target:r.target.parentElement;
   return t&&(t.id==='recordList'||(r.addedNodes&&[...r.addedNodes].some(n=>n.nodeType===1&&(n.id==='recordList'))));
 }))markEmptyRecords();
 if(secondaryFull)return;
 for(const r of rows){
  const t=r.target.nodeType===1?r.target:r.target.parentElement;
  if(!t)continue;
  if(t.closest('#deck344,#stage344')&&!t.closest(secondaryRoots)){
   // Camera content is ignored unless it introduces a description container.
   // Moving content out of the camera is recorded by the destination parent.
   if(r.type==='attributes'){
    if(r.attributeName==='id'&&/^(home|records|filters|assets|fit|export|lab37|strip71)$/.test(t.getAttribute('id')||''))secondaryAdded.add(t);
   }else if(r.type==='childList'){
    for(const n of r.addedNodes)if(n.nodeType===1&&n.id&&/^(home|records|filters|assets|fit|export|lab37|strip71)$/.test(n.id))secondaryAdded.add(n);
   }
   continue;
  }
  if(r.type==='attributes'){
   const before=r.oldValue||'',after=t.getAttribute(r.attributeName)||'';
   if(r.attributeName==='class'){
    if(/(?:^|\s)empty36(?:\s|$)/.test(before)||t.classList.contains('empty36'))secondaryDirty.add(t);
   }else if(r.attributeName==='id'){
    if(/^(home|records|filters|assets|fit|export|lab37|strip71)$/.test(before)||/^(home|records|filters|assets|fit|export|lab37|strip71)$/.test(after))secondaryAdded.add(t);
   }else if(r.attributeName==='contenteditable')secondaryAdded.add(t);
   continue;
  }
  if((t.tagName==='P'||t.classList.contains('empty36'))&&t.matches(secondarySelector))secondaryDirty.add(t);
  if(r.type==='childList')for(const n of r.addedNodes){
   if(n.nodeType===1&&!n.classList.contains('uiNextSecondary')&&!n.classList.contains('uiNextQuote')&&!n.classList.contains('uiNextClause'))secondaryAdded.add(n);
  }
 }
 if(secondaryDirty.size+secondaryAdded.size>200){
  secondaryFull=true;secondaryDirty.clear();secondaryAdded.clear();
 }
}
// L14.3: share one body observer while preserving each collector's original filters.
var mainMutation=null,drainedMain=[],drainedQueued=false;
function splitMutations(rows){
 const desc=[],main=[];
 for(const r of rows){
  if(r.type!=='attributes'){desc.push(r);main.push(r);continue}
  const n=r.attributeName;
  if(n==='class'||n==='id'||n==='contenteditable')desc.push(r);
  if(n==='hidden'||n==='open'||n==='class'||n==='aria-expanded'||n==='aria-selected'||n==='data-split')main.push(r);
 }
 return [desc,main];
}
function dispatchBodyMutations(rows){
 if(!mainMutation){collectSecondary(rows);return}
 const split=splitMutations(rows);
 if(split[0].length)collectSecondary(split[0]);
 const main=drainedMain.length?drainedMain.concat(split[1]):split[1];
 drainedMain=[];
 if(main.length)mainMutation(main);
}
function drainDescriptionMutations(){
 const rows=secondaryWatch.takeRecords();
 if(!mainMutation){collectSecondary(rows);return}
 const split=splitMutations(rows);
 collectSecondary(split[0]);
 if(split[1].length){
  for(const r of split[1])drainedMain.push(r);
  if(!drainedQueued){
   drainedQueued=true;
   queueMicrotask(()=>{drainedQueued=false;const main=drainedMain;drainedMain=[];if(main.length)mainMutation(main)});
  }
 }
}
const secondaryWatch=window.MutationObserver?new MutationObserver(dispatchBodyMutations):null;
if(secondaryWatch)secondaryWatch.observe(B,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','id','contenteditable'],attributeOldValue:true});
// L11.1: Chrome 88-104 do not support :has(); track the existing tray contents.
function markEmptyRecords(){
 const list=$('recordList');if(!list)return;
 const empty=enabled()&&has(H,'g345')&&!has(B,'old75')&&!list.firstElementChild&&list.textContent.trim()==='暂无保存记录';
 if(empty!==list.hasAttribute('data-ui-record-empty')){
  if(empty)list.setAttribute('data-ui-record-empty','');else list.removeAttribute('data-ui-record-empty');
 }
}
function markMaterialTray(){
 markEmptyRecords();
 const strip=$('strip71');if(!strip)return;
 const first=strip.firstElementChild;
 const empty=enabled()&&has(H,'g345')&&!has(B,'old75')&&(!first||(first.tagName==='P'&&!first.nextElementSibling));
 if(empty!==strip.hasAttribute('data-ui-empty')){
  if(empty)strip.setAttribute('data-ui-empty','');else strip.removeAttribute('data-ui-empty');
 }
}
// L13.2: wrap long descriptions at clause boundaries while retaining every character.
// L14.2: keep common Chinese phrases together without changing any characters.
const descriptionPhrases=/(?:保留原图及参数|导入已调色 HALD|浏览器 PNG|请确保两图是同尺寸|同一照片。|用画笔涂出需要的位置|用橡皮擦去多余区域|最终输出 RGB|重要工程请先备份|预览与图片导出|全局 LUT|当前素材列表|添加图层蒙版|衍生 LUT|设备解码支持|不会被覆盖|从原片渲染|保留透明度|先保留效果|先隐藏效果|光谱与冲印|原 ICC|原 LUT|原始输入域|常见浏览器|手机浏览器|浏览器数据|清除浏览器|点击新增点|独立覆盖层|输入与输出|降低分辨率|三维色域|下方切片|不被覆盖|中性映射|作用范围|保存工程|保存记录|保持只读|光谱暗房|全部参数|内存上限|冲印算法|单独配置|历史参数|原始照片|同一照片|图层蒙版|图片输出|增量编辑|多余区域|实时反馈|实时重算|实测信息|导出失败|导出照片|强度混合|当前照片|快速冲印|恢复工程|所选底色|所需位置|手动选择|持久存储|按需缩小|文件选择|旋转网格|无损保存|无法读取|旧版色表|明确报错|最终输出|本机解码|浮点输出|涂黑去掉|添加区域|画笔涂出|目标软件|等效参数|算法拟合|自动精算|自动配对|色域区域|蒙版选区|解码支持|调色笔记|输入坐标|输入颜色|透明区域|逐张导入|静态首帧|项目记录|不保留|低密度|同尺寸|同构图|手机端|超大图|超范围|跨软件|高密度|尺寸|锁定)[，；：。！？、]?/g;
function appendDescriptionClauses(span,text){
 // Keep complete technical tokens, parenthetical phrases and sentence endings together.
 // A single left-to-right scan keeps every original character and avoids overlapping tokens.
 const scan=/（[^（）]{1,18}）[。！？，；、：]?|[「“][^」”]{1,12}[」”]、?|按?自然排序补配[。！？]?|(?:全局|全部|插值|输入域|分辨率)[、，。；]?|[A-Za-z0-9]+(?:[._/+-][A-Za-z0-9]+)*(?:\s+(?:bit|MB|GB|KB|sRGB|LUT)(?![A-Za-z]))?[、，；。！？]?/g;
 let ranges=[];
 for(const m of text.matchAll(scan)){
   const value=m[0];
   if(value.length>28)continue;
   // A preceding bare number followed by a Chinese unit.
   let end=m.index+value.length;
   if(/^\d+(?:\.\d+)?$/.test(value)){
      const unit=text.slice(end).match(/^\s*(?:万像素|位|个)/);
      if(unit)end+=unit[0].length;
   }
   ranges.push([m.index,end,/^[「“]/.test(value)?'uiNextQuote':'uiNextToken']);
 }

 // Keep the ending of long sentences with several preceding characters.
 const merge=(start,end,cls)=>{
   if(start<0||start>=end)return;
   let a=start,b=end,kind=cls;
   const rest=[];
   for(const r of ranges){
     if(r[1]<=a||r[0]>=b)rest.push(r);
     else{a=Math.min(a,r[0]);b=Math.max(b,r[1]);if(r[2]==='uiNextQuote'&&a===r[0]&&b===r[1])kind=r[2];}
   }
   rest.push([a,b,kind]);
   ranges=rest.sort((x,y)=>x[0]-y[0]);
 };

 let split=-1,depth=0;
 for(let i=0;i<text.length;i++){
   const ch=text[i];
   if('（(「“'.includes(ch))depth++;
   else if('）)」”'.includes(ch))depth=Math.max(0,depth-1);
   else if(!depth&&'，；：'.includes(ch))split=i;
 }
 const tail=split>=0?text.slice(split+1):text;
 if(text.length>20){
   if(split>=0&&tail.trim().length>=5&&tail.trim().length<=22){
      merge(split+1,text.length,'uiNextClause');
   }else{
      const ending=text.match(/(?:[A-Za-z]+\s*[、]\s*)?[A-Za-z]+\s+或\s+\d+(?:[- ]bit)?[。.]?$|[\u3400-\u9fff]{3}[。！？]?$/);
      if(ending&&ending.index>0)merge(ending.index,text.length,'uiNextToken');
   }
 }

 // Extend arbitrary ending fragments to complete phrase boundaries.
 for(const m of text.matchAll(descriptionPhrases)){
   const a=m.index,b=a+m[0].length;
   const overlaps=ranges.filter(r=>r[1]>a&&r[0]<b);
   if(!overlaps.length){
     ranges.push([a,b,'uiNextQuote uiNextPhrase']);
     ranges.sort((x,y)=>x[0]-y[0]);
   }else if(!overlaps.some(r=>r[0]<=a&&r[1]>=b)){
     const start=Math.min(a,...overlaps.map(r=>r[0])),end=Math.max(b,...overlaps.map(r=>r[1]));
     if(end-start<=22&&!overlaps.some(r=>r[2]==='uiNextQuote'))
       merge(start,end,'uiNextQuote uiNextPhrase');
   }
 }

 let last=0;
 for(const [a,b,cls] of ranges){
   if(a>last)span.append(D.createTextNode(text.slice(last,a)));
   const e=D.createElement('span');e.className=cls;e.textContent=text.slice(a,b);span.append(e);
   last=b;
 }
 if(last<text.length)span.append(D.createTextNode(text.slice(last)));
}
function groupSecondaryText(){
 markMaterialTray();
 if(secondaryWatch)drainDescriptionMutations();
 const on=enabled()&&has(H,'g345')&&!has(B,'old75');
 if(!on){
  if(secondaryMode!==false||!secondaryWatch){
   for(const e of D.querySelectorAll('[data-ui-wide]'))e.removeAttribute('data-ui-wide');
   for(const e of D.querySelectorAll('.uiNextSecondary')){const p=e.parentElement;e.replaceWith(D.createTextNode(e.textContent));if(p)p.normalize()}
  }
  secondaryMode=false;secondaryFull=true;secondaryDirty.clear();secondaryAdded.clear();
  return;
 }
 const paper=$('paper37'),row=paper&&paper.closest('.sel37');
 if(row&&!row.hasAttribute('data-ui-wide'))row.setAttribute('data-ui-wide','');
 let targets;
 if(secondaryFull||secondaryMode!==true||!secondaryWatch){
  targets=D.querySelectorAll(secondarySelector);
 }else{
  targets=new Set(secondaryDirty);
  for(const root of secondaryAdded){
   if(!root.isConnected)continue;
   let parent=root.parentElement,covered=false;
   while(parent){if(secondaryAdded.has(parent)){covered=true;break}parent=parent.parentElement}
   if(covered)continue;
   if(root.matches(secondarySelector))targets.add(root);
   if(root.firstElementChild)for(const el of root.querySelectorAll(secondarySelector))targets.add(el);
  }
 }
 secondaryMode=true;secondaryFull=false;secondaryDirty.clear();secondaryAdded.clear();
 for(const el of targets){
  const maskDescription=el.matches('#choose43 .option43 small');
  if(el.children.length||el.closest('#tip71,#blurBox65,summary,[contenteditable],canvas')||(!maskDescription&&el.closest('button')))continue;
  if(el.id&&/^(nodeOutputCompare26|nodeLayerStatus26)$/.test(el.id))continue;
  const text=el.textContent||'';
  if(!text||text.length>1200||(!/[。！？]/.test(text)&&!el.matches('#choose43 .option43 small')&&!(el.closest('#node,#node69,#nodes31,#detail31')&&el.matches('p.note')&&/[，；、：]/.test(text))))continue;
  const parts=text.match(/[^。！？]+[。！？]?|[。！？]/g);
  if(!parts||parts.join('')!==text)continue;
  const quoted=/[「“][^」”]{1,12}[」”]/.test(text);
  const detailed=el.matches(descriptionSelector)&&!el.closest('#deck344,#stage344');
  if(parts.length<2&&!quoted&&!(detailed&&(/[，；、：]|\d/.test(text)||text.length>=18&&[...text.matchAll(descriptionPhrases)].length>0)))continue;
  const frag=D.createDocumentFragment();
  for(const part of parts){
   const span=D.createElement('span');span.className='uiNextSentence uiNextSecondary';
   // Keep short quoted control names together without changing the original text.
   if(detailed)appendDescriptionClauses(span,part);
   else for(const bit of part.split(/([「“][^」”]{1,12}[」”])/g)){
    if(!bit)continue;
    if(/^[「“][^」”]{1,12}[」”]$/.test(bit)){const q=D.createElement('span');q.className='uiNextQuote';q.textContent=bit;span.append(q)}
    else span.append(D.createTextNode(bit));
   }
   frag.append(span);
  }
  el.replaceChildren(frag);
 }
}
function contextKey(){return [B.dataset.tab23||'',has(H,'cam344')?'1':'0',$('deck344')&&!$('deck344').hidden?'1':'0',$('deck344')?.dataset.page348||''].join('|')}
function shownUi(e){return !!e&&e.isConnected&&e.getClientRects().length>0}
function pruneUi(){
 const key=contextKey();
 if(lastContext!==null&&key!==lastContext){
   clearCameraCap();const origin=srcRect;clearGesture(false);srcRect=origin;
   for(const box of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')])if(box&&!shownUi(box))clearCap(box);
 }
 lastContext=key;
 if(pressState){const b=pressState.b;if(!shownUi(b)||b.disabled||b.closest('[hidden],[inert],[aria-disabled=true]'))releasePress(b)}
 for(const b of D.querySelectorAll('.uiNext-press'))if(!shownUi(b)||b.disabled)releasePress(b);
 for(const set of [liveTrails,liveExits])for(const el of set)if(!el.isConnected)set.delete(el);
 for(const id of ['dock32','editTabs','tabs37','categories347']){const box=$(id);if(box&&capTrails.has(box)&&!shownUi(box))clearCap(box)}
 if(curveHaloId!==null){const c=$('freeCanvas24');if(!shownUi(c)||has(H,'cam344'))clearCurveHalo()}
}
function releasePress(b){if(pressTimers){clearTimeout(pressTimers.get(b));pressTimers.delete(b)}b.classList.remove('uiNext-press');if(pressState&&pressState.b===b)pressState=null}
// L13.2: show curve-channel fades only toward remaining horizontal content.
function drawFreeEdges(){
 const t=$('freeTabs24');if(!t)return;
 let v='';
 if(enabled()&&has(H,'g345')&&!has(H,'cam344')&&!has(B,'old75')&&B.matches('.editing[data-tab23=edit]')){
  const width=t.clientWidth;
  if(width){
   const x=t.scrollLeft,max=t.scrollWidth-width;
   if(x>1)v='start';
   if(max-x>1)v=v?'both':'end';
   if(!v)v='none';
  }
 }
 if(v){if(t.getAttribute('data-ui-free-edge')!==v)t.setAttribute('data-ui-free-edge',v)}
 else if(t.hasAttribute('data-ui-free-edge'))t.removeAttribute('data-ui-free-edge');
}
function sync(){pruneUi();markPanels();apply();groupSentences();groupSecondaryText();setFlag(H,'uiNext-tools',enabled()&&B.matches('.editing[data-tab23=edit][data-drawer61=open][data-tool32=edit]:not(.single34,.brushMode43,.looks35,.fullview23)'));setFlag(H,'uiNext-west',!!$('tray40')?.classList.contains('west40'));dockSnapshot=null;dockCapture=true;try{slides();revealTabs('dock32',dockSels);railClear();revealFreeChip();fitCurve();revealStrips();revealTabs('tabs37',tab37Sels);cueDivider();cacheRim();}finally{dockCapture=false;dockSnapshot=null;}syncTilt();drawDockEdges();drawZoomEdges();drawLabEdges();drawFreeEdges();groupAlbumText();syncSingleAlbum();groupBackupLabel();syncCameraCollections()}
let syncQueued=false,pendingRows=[];let queuedEpoch=0;var resultEpoch=0,queuedResultEpoch=0,staleResult=false;
function scheduleSync(){if(syncQueued)return;syncQueued=true;queuedEpoch=motionEpoch;queuedResultEpoch=resultEpoch;requestAnimationFrame(()=>{syncQueued=false;const rows=pendingRows;pendingRows=[];sync();if(!pulsing&&rows.length){const stale=queuedEpoch!==motionEpoch||suspended();suppressDecor=stale;staleResult=queuedResultEpoch!==resultEpoch||suspended();try{handleRows(rows)}finally{suppressDecor=false;staleResult=false}}})}
var suppressDecor=false;
// L12.2: indicate only the darkroom tab edges that have more content.
function drawLabEdges(){
 const t=$('tabs37'),lab=$('lab37');if(!t)return;
 let v='';
 if(lab&&lab.open&&enabled()&&has(H,'g345')&&!has(B,'old75')){
  const width=t.clientWidth;
  if(width){
   const x=t.scrollLeft,max=t.scrollWidth-width;
   if(x>1)v='start';
   if(max-x>1)v=v?'both':'end';
   if(!v)v='none';
  }
 }
 if(v){if(t.getAttribute('data-ui-lab-edge')!==v)t.setAttribute('data-ui-lab-edge',v)}
 else if(t.hasAttribute('data-ui-lab-edge'))t.removeAttribute('data-ui-lab-edge');
}

// L10.1: mask only editor toolbar controls so the fixed dock capsule remains intact.
var dockEdgeCache=null;
function drawDockEdges(){
 const d=$('dock32');if(!d)return;
 const active=enabled()&&has(H,'g345')&&!has(H,'cam344')&&B.matches('.editing[data-tab23=edit]:not(.old75,.fullview23)');
 if(!active)dockEdgeCache=null;
 if(active&&!dockEdgeCache){
  const width=d.clientWidth,items=new Map();
  for(const e of d.children)if(e.tagName==='BUTTON'&&has(e,'cat75'))
   items.set(e,{x:e.offsetLeft,w:e.clientWidth});
  if(width)dockEdgeCache={width,on:d.scrollWidth>width+1,items};
 }
 const c=active?dockEdgeCache:null,on=!!(c&&c.on),scroll=on?d.scrollLeft:0;
 let dockScrollWidth=null;
 for(const e of d.children){
  if(e.tagName!=='BUTTON')continue;
  const item=on&&c.items.get(e),x=item?item.x-scroll:0;
  if(item&&item.w>0&&(x<22||x+item.w>c.width-22)){
   const v=[10-x,22-x,c.width-22-x,c.width-10-x];
   const directional=innerWidth>innerHeight&&B.dataset.editPane==='curve';
   if(dockScrollWidth===null)dockScrollWidth=d.scrollWidth;
   const left=scroll>1,right=dockScrollWidth-c.width-scroll>1;
   if(directional&&!left){v[0]=-item.w-24;v[1]=-item.w-24}
   if(directional&&!right){v[2]=item.w+24;v[3]=item.w+24}
   const needsFade=!directional||(left&&x<22)||(right&&x+item.w>c.width-22);
   if(needsFade){
    for(let i=0;i<4;i++)setVar(e,'--ui-edge'+i,v[i].toFixed(1)+'px');
    if(!e.hasAttribute('data-ui-edge'))e.setAttribute('data-ui-edge','');
   }else if(e.hasAttribute('data-ui-edge')){
    e.removeAttribute('data-ui-edge');
    for(let i=0;i<4;i++)e.style.removeProperty('--ui-edge'+i);
   }
  }else if(e.hasAttribute('data-ui-edge')){
   e.removeAttribute('data-ui-edge');
   for(let i=0;i<4;i++)e.style.removeProperty('--ui-edge'+i);
  }
 }
}

// L11.2: preserve the zoom rail capsule while fading only its scrolling controls.
var zoomEdgeRail=null,zoomEdgeFrame=0;
function drawZoomEdges(){
 if(zoomEdgeFrame){cancelAnimationFrame(zoomEdgeFrame);zoomEdgeFrame=0}
 const rail=$('zoomRail348');
 if(zoomEdgeRail&&zoomEdgeRail!==rail){
  for(const e of zoomEdgeRail.querySelectorAll('[data-ui-edge]')){
   e.removeAttribute('data-ui-edge');for(let i=0;i<4;i++)e.style.removeProperty('--ui-edge'+i);
  }
 }
 const deck=$('deck344');const active=!!rail&&enabled()&&has(H,'g345')&&!has(B,'old75')&&!(deck&&deck.hidden)&&!rail.hidden&&innerWidth<=380&&innerHeight>=innerWidth;
 const width=active?rail.clientWidth:0,on=active&&width>0&&rail.scrollWidth>width+1;
 const buttons=rail?[...rail.children].filter(e=>e.tagName==='BUTTON'):[];
 const scroll=on?rail.scrollLeft:0;
 const positions=on?buttons.map(e=>({e,x:e.offsetLeft-scroll,w:e.clientWidth})):[];
 for(const e of buttons){
  const item=on&&positions.find(p=>p.e===e);
  if(item&&item.w>0&&(item.x<12||item.x+item.w>width-12)){
   const v=[-item.x,12-item.x,width-12-item.x,width-item.x];
   for(let i=0;i<4;i++)setVar(e,'--ui-edge'+i,v[i].toFixed(1)+'px');
   if(!e.hasAttribute('data-ui-edge'))e.setAttribute('data-ui-edge','');
  }else if(e.hasAttribute('data-ui-edge')){
   e.removeAttribute('data-ui-edge');for(let i=0;i<4;i++)e.style.removeProperty('--ui-edge'+i);
  }
 }
 zoomEdgeRail=rail&&active?rail:null;
}
function scheduleZoomEdges(){if(!zoomEdgeFrame)zoomEdgeFrame=requestAnimationFrame(drawZoomEdges)}

const albumWords={
 '追加照片':['追加','照片'],'换单张':['换','单张'],'换照片':['换','照片'],
 '整批替换':['整批','替换'],'重选多张':['重选','多张'],
 '选片导出':['选片','导出'],'导出照片':['导出','照片'],'去导出':['去','导出']
};
var albumGrouped=false;
function groupAlbumText(){
 const on=enabled()&&has(H,'g345')&&!has(B,'old75'),album=$('album34'),desc=$('adesc34');
 if(!album)return;
 const long=on&&!!desc&&(desc.textContent||'').split('\n')[0].length>60;
 if(desc&&long!==desc.hasAttribute('data-ui-long'))desc.toggleAttribute('data-ui-long',long);
if(desc&&long){
 if(desc.childNodes.length===1&&desc.firstChild.nodeType===3){
  const text=desc.textContent,at=text.indexOf(String.fromCharCode(10));
  if(at>=0){
   const name=D.createElement('span'),meta=D.createElement('span');
   name.className='uiNextAlbumName';name.textContent=text.slice(0,at);
   meta.className='uiNextAlbumMeta';meta.textContent=text.slice(at+1);
   desc.replaceChildren(name,D.createTextNode(String.fromCharCode(10)),meta);albumGrouped=true;
  }
 }
}else if(desc&&desc.querySelector('.uiNextAlbumName')){
 const text=desc.textContent;desc.replaceChildren(D.createTextNode(text));
}
 if(!on){
  if(albumGrouped){
   for(const s of album.querySelectorAll('.uiNextWord')){const p=s.parentElement;s.replaceWith(s.textContent);if(p)p.normalize()}
   albumGrouped=false;
  }
  return;
 }
 if(!album.open)return;
 for(const b of album.querySelectorAll('#afoot34>button,#bulk35>button,#choose35')){
  for(const n of [...b.childNodes]){
   const host=n.nodeType===1&&n.tagName==='SPAN'&&!n.classList.contains('uiNextWord')?n:b;
   const textNode=host===b?n:(host.childNodes.length===1?host.firstChild:null);
   if(!textNode||textNode.nodeType!==3)continue;
   const words=albumWords[textNode.textContent];
   if(!words||!Object.prototype.hasOwnProperty.call(albumWords,textNode.textContent))continue;
   const frag=D.createDocumentFragment();
   for(const word of words){const s=D.createElement('span');s.className='uiNextWord';s.textContent=word;frag.append(s)}
   textNode.replaceWith(frag);albumGrouped=true;
  }
 }
}
// L14.2: show the complete source photo when the project album contains one photo.
// The original square thumbnail and all selection handlers remain unchanged.
var singleAlbumImage=null,fullAlbumCache=new WeakMap();
function restoreSingleAlbum(){
 const s=singleAlbumImage;if(!s)return;
 singleAlbumImage=null;
 if(s.img.src===s.full){
  if(s.original===null)s.img.removeAttribute('src');else s.img.setAttribute('src',s.original);
 }
 s.button.removeAttribute('data-ui-fullphoto');
 s.button.style.removeProperty('--ui-fullphoto-width');
 s.button.style.removeProperty('--ui-fullphoto-height');
}
function syncSingleAlbum(){
 const album=$('album34'),grid=$('agrid34');
 const b=grid&&grid.children.length===1?grid.firstElementChild:null;
 const img=b&&b.matches('.thumb34')?b.querySelector('img'):null;
 const bitmap=typeof sourceBitmap25!=='undefined'?sourceBitmap25:null;
 const on=enabled()&&has(H,'g345')&&!has(B,'old75');
 if(!on||!album||!album.open||!img||typeof pairs==='undefined'||pairs.length!==1||
    !bitmap||!bitmap.width||!bitmap.height||window.loadedPhoto33!==pairs[0].s){
  restoreSingleAlbum();return;
 }
 if(singleAlbumImage&&(singleAlbumImage.img!==img||singleAlbumImage.bitmap!==bitmap))restoreSingleAlbum();
 if(!singleAlbumImage){
  try{
   let full=fullAlbumCache.get(bitmap);
   if(!full){
    const scale=Math.min(1,720/Math.max(bitmap.width,bitmap.height));
    const c=D.createElement('canvas');
    c.width=Math.max(1,Math.round(bitmap.width*scale));
    c.height=Math.max(1,Math.round(bitmap.height*scale));
    c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);
    full=c.toDataURL('image/webp',.9);
    c.width=c.height=0;
    fullAlbumCache.set(bitmap,full);
   }
   singleAlbumImage={button:b,img,bitmap,original:img.getAttribute('src'),full,width:0,height:0};
  }catch(e){return;}
 }
 const s=singleAlbumImage;
 if(img.src!==s.full){
  // Keep a thumbnail supplied asynchronously by the original album as the fallback.
  s.original=img.getAttribute('src');
  img.src=s.full;
 }
 const cs=getComputedStyle(grid),land=innerWidth>innerHeight;
 const aw=grid.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
 const ah=grid.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-(land?0:24);
 if(aw<=0||ah<=0)return;
 const ratio=bitmap.width/bitmap.height;
 const width=Math.max(1,Math.floor(Math.min(aw,land?560:480,Math.max(ah,80)*ratio)));
 const height=Math.max(1,width/ratio);
 const ws=width+'px',hs=height.toFixed(2)+'px';
 if(s.width!==ws||s.height!==hs){
  s.width=ws;s.height=hs;
  b.style.setProperty('--ui-fullphoto-width',ws);
  b.style.setProperty('--ui-fullphoto-height',hs);
 }
 if(!b.hasAttribute('data-ui-fullphoto'))b.setAttribute('data-ui-fullphoto','');
}
listen('close',e=>{if(e.target&&e.target.id==='album34'&&!e.target.open)restoreSingleAlbum()},true);
listen('load',e=>{if(e.target&&e.target.matches?.('#agrid34 img')&&singleAlbumImage===null&&$('album34')?.open)scheduleSync()},true);

// Keep the parenthetical meaning of the backup restoration label together.
function groupBackupLabel(){
 const input=$('projectImport'),label=input&&input.closest('label');if(!label)return;
 const on=enabled()&&has(H,'g345')&&!has(B,'old75');
 const existing=label.querySelector(':scope>.uiNextBackupLabel');
 if(!on){
  if(existing){existing.replaceWith(D.createTextNode(existing.textContent));label.normalize();}
  return;
 }
 if(existing)return;
 const first=label.firstChild;
 if(!first||first.nodeType!==3)return;
 const text=first.nodeValue,at=text.indexOf('（');
 if(at<0)return;
 const wrap=D.createElement('span'),part=D.createElement('span');
 wrap.className='uiNextBackupLabel';part.className='uiNextPhrase';
 part.textContent=text.slice(at);
 wrap.append(D.createTextNode(text.slice(0,at)),part);
 first.replaceWith(wrap);
}

// L12.1: reversible presentation for camera recordings and captured photos.
var cameraClipOriginals=new WeakMap(),cameraCollectionFrame=0,cameraCollectionsActive=false;
function cameraCollectionAttr(e,k,v){
 if(!e)return;
 v=v||'';
 if((e.getAttribute(k)||'')!==v){if(v)e.setAttribute(k,v);else e.removeAttribute(k)}
}
function restoreCameraClip(e){
 const original=cameraClipOriginals.get(e);
 cameraClipOriginals.delete(e);e.removeAttribute('data-ui-clipname');
 if(!original)return;
 const children=[...e.childNodes];
 const owned=children.length&&children.every(n=>n.nodeType===1&&n.classList.contains('uiNextClipPart')||n.nodeType===3&&n===original.suffix);
 if(owned){
  if(e.textContent!==original.node.textContent)original.node.textContent=e.textContent;
  e.replaceChildren(original.node);
 }
}
function cameraCollectionEdges(){
 if(cameraCollectionFrame){cancelAnimationFrame(cameraCollectionFrame);cameraCollectionFrame=0}
 const deck=$('deck344'),tray=$('tray344'),list=$('list344');
 const visible=!!deck&&!deck.hidden&&cameraCollectionsActive;
 const boxes=[list&&(list.childElementCount||list.hasAttribute('data-ui-scroll'))?list:null,tray&&tray.hasAttribute('data-ui-records')?tray:null,
   list&&visible?list.querySelector('#hero345 .strip345'):null];
 if(list&&!visible)for(const s of list.querySelectorAll('.strip345[data-ui-scroll]'))cameraCollectionAttr(s,'data-ui-scroll','');
 if(tray&&!tray.hasAttribute('data-ui-records'))cameraCollectionAttr(tray,'data-ui-scroll','');
 const states=[];
 for(const e of boxes){
  if(!e)continue;
  let value='';
  if(visible){
   const horizontal=e.classList.contains('strip345');
   const client=horizontal?e.clientWidth:e.clientHeight;
   if(client>0){
    const pos=horizontal?e.scrollLeft:e.scrollTop,max=(horizontal?e.scrollWidth:e.scrollHeight)-client;
    if(pos>1)value='start';
    if(max-pos>1)value=value?'both':'end';
   }
  }
  states.push([e,value]);
 }
 for(const [e,v] of states)cameraCollectionAttr(e,'data-ui-scroll',v);
}
function scheduleCameraCollectionEdges(){
 if(!cameraCollectionFrame)cameraCollectionFrame=requestAnimationFrame(cameraCollectionEdges);
}
function syncCameraCollections(){
 const on=enabled()&&has(H,'g345')&&!has(B,'old75'),deck=$('deck344');
 const movies=$('movieList352'),list=$('list344'),tray=$('tray344');
 if(!on){
  if(cameraCollectionsActive){
   cameraCollectionsActive=false;
   for(const e of D.querySelectorAll('[data-ui-clipname]'))restoreCameraClip(e);
   for(const e of D.querySelectorAll('[data-ui-records],[data-ui-collection-empty],[data-ui-scroll]')){
    e.removeAttribute('data-ui-records');e.removeAttribute('data-ui-collection-empty');e.removeAttribute('data-ui-scroll');
   }
   if(cameraCollectionFrame){cancelAnimationFrame(cameraCollectionFrame);cameraCollectionFrame=0}
  }
  return;
 }
 if(!deck||deck.hidden){
  if(cameraCollectionFrame){cancelAnimationFrame(cameraCollectionFrame);cameraCollectionFrame=0}
  return;
 }
 cameraCollectionsActive=true;
 const populated=!!movies&&movies.childElementCount>0;
 const parent=movies&&movies.closest('.group348');
 const shown=populated&&!(parent&&parent.classList.contains('collapsed350'));
 const opened=shown&&!!movies.querySelector(':scope>details[open]');
 cameraCollectionAttr(tray,'data-ui-records',shown?(opened?'open':'list'):'');
 for(const box of [movies,list]){
  if(!box)continue;
  for(const child of box.children){
   if(child.tagName!=='SMALL')continue;
   const empty=box.children.length===1&&(child.textContent==='尚无录像'||child.textContent==='尚无拍摄记录');
   cameraCollectionAttr(child,'data-ui-collection-empty',empty?'true':'');
  }
 }
 if(movies)for(const e of movies.querySelectorAll(':scope>details>.row344>small:first-child')){
  const original=cameraClipOriginals.get(e);
  if(original){
   if(e.querySelector('.uiNextClipPart'))continue;
   cameraClipOriginals.delete(e);e.removeAttribute('data-ui-clipname');
  }
  if(e.childNodes.length!==1||e.firstChild.nodeType!==3)continue;
  const node=e.firstChild,text=node.textContent,at=text.lastIndexOf(' · ');
  const name=at>=0?text.slice(0,at):text;
  if(!/[_.\-\/\\]/.test(name)&&name.length<=32)continue;
  const frag=D.createDocumentFragment();
  const parts=name.match(/[^_.\-\/\\]+[_.\-\/\\]*|[_.\-\/\\]+/g)||[name];
  for(const part of parts){
   const s=D.createElement('span');s.className='uiNextClipPart';s.textContent=part;frag.appendChild(s);
  }
  const suffix=at>=0?D.createTextNode(text.slice(at)):null;
  if(suffix)frag.appendChild(suffix);
  cameraClipOriginals.set(e,{node,suffix});
  e.replaceChildren(frag);e.setAttribute('data-ui-clipname','true');
 }
 cameraCollectionEdges();
}
D.addEventListener('scroll',e=>{
 const t=e.target;
 if(cameraCollectionsActive&&t&&(t.id==='list344'||t.id==='tray344'&&t.hasAttribute('data-ui-records')||
   t.classList&&t.classList.contains('strip345')&&t.closest('#list344')))scheduleCameraCollectionEdges();
},true);
try{sync()}catch(e){console.warn('uiNext',e)}
$('split')?.addEventListener('input',cueDivider);listen('pointerdown',e=>{if(e.target.closest?.('#split,#divider,#picture'))splitHeld=true});listen('pointermove',()=>{if(splitHeld)cueDivider()},true);listen('pointerup pointercancel',()=>{splitHeld=false},true);listen('pointerdown',remember);listen('click',e=>{onTap(e);tamePress(e)});listen('input',e=>{if(!e.target.matches?.('input[type=range]'))return;ends(e.target);if(has(H,'cam344'))return;const t=e.target,min=+t.min||0,max=t.max===''?100:+t.max,step=Math.max(1,(max-min)/10);if(Math.abs((+t.value-min)%step)<1e-6||+t.value===min||+t.value===max){const now=fbNow();if(!within(now,lastTick,50)){lastTick=now;haptic('tick')}}});listen('scroll',e=>{if(!enabled())return;const id=e.target?.id;if(id==='zoomRail348')scheduleZoomEdges();if(id==='tabs37')drawLabEdges();if(id==='freeTabs24')drawFreeEdges();if(['dock32','editTabs','tabs37','categories347'].includes(id))scheduleSync();});function isOwnClassMutation(r){if(r.type!=='attributes'||r.attributeName!=='class')return false;const prev=r.oldValue||'',cur=r.target.getAttribute?.('class')||'',strip=s=>s.split(/\s+/).filter(c=>c&&!c.startsWith('uiNext')).sort().join(' ');return strip(prev)===strip(cur)}
const rootSyncWatch=new MutationObserver(rows=>{for(const r of rows){if(r.target===B||r.target===H&&!isOwnClassMutation(r)){scheduleSync();break}}});
rootSyncWatch.observe(H,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
rootSyncWatch.observe(B,{attributes:true,attributeFilter:['class','data-tab23','data-drawer61']});
mainMutation=rows=>{if(pulsing)return;let relevant=false;for(const a of rows){if(isOwnClassMutation(a))continue;if(a.target.classList?.contains('uiNextTrail')||a.target.classList?.contains('uiNextDialogExit'))continue;pendingRows.push(a);relevant=true}
if(relevant)scheduleSync();};function handleRows(rows){const seenStatus=new Set();for(const a of rows){const tid=a.target.id;if(['toast','status','job32','info344','note344'].includes(tid)&&!seenStatus.has(tid)){seenStatus.add(tid);const el=tid==='job32'?$('job32'):a.target,clean=(el?.textContent||'').trim(),prevText=statusText.get(el)||'';if(clean&&clean!==prevText){statusText.set(el,clean);const soft=!!prevText&&(/\d+%/.test(clean)||el.offsetParent!==null);pulse(el,soft);if(/保存完成|已保存|导出完成/.test(clean)){const now=fbNow();if(!within(now,lastConfirmAt,120)){lastConfirmAt=now;if(!staleResult)haptic('confirm')}}
if(/失败|出错|不可用|未授权|无法|错误/.test(clean)){const now=Date.now();if(clean!==lastWarnText||now-lastWarnAt>=3000){lastWarnText=clean;lastWarnAt=now;const t=fbNow();if(!(warnMirror&&warnMirror!==el&&within(t,warnMirrorAt,300))){warnMirror=el;warnMirrorAt=t;if(!staleResult)haptic('warn')}}}}else if(!clean){statusText.delete(el)}}
for(const n of a.addedNodes){if(n.nodeType!==1)continue;if(n.matches?.('dialog[open],#rail75,#panel40,#lab37,#more348,.pickerPanel348,#dial350')){if(!cssEntrance(n))shareOpen(n);if(n.tagName==='DIALOG')cacheDialog(n)}}
if(a.target.tagName==='DIALOG'&&a.attributeName==='open'){if(a.target.open){cacheDialog(a.target);setTimeout(()=>cacheDialog(a.target),260)}else exitDialog(a.target)}
if((tid==='panel40'||tid==='rail75')&&a.attributeName==='hidden'&&a.oldValue!==null&&!a.target.hidden&&a.target.open!==false&&!cssEntrance(a.target))shareOpen(a.target);}}
if(secondaryWatch){
 secondaryWatch.observe(B,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','open','class','aria-expanded','aria-selected','data-split','id','contenteditable'],attributeOldValue:true});
}const motionQuery=matchMedia('(prefers-reduced-motion: reduce)'),motionChanged=()=>{apply();if(reduced())clearAllAnims();syncTilt();scheduleSync()};if(typeof motionQuery.addEventListener==='function')motionQuery.addEventListener('change',motionChanged);else if(typeof motionQuery.addListener==='function')motionQuery.addListener(motionChanged);
var resumeGuard=false;
D.addEventListener('animationstart',e=>{if(enabled()&&(suspended()||reduced()||resumeGuard)&&/^uiNext|^glassIn345/.test(e.animationName||''))stopCssMotion()},true);
D.addEventListener('transitionrun',e=>{if(enabled()&&suspended())stopCssMotion()},true);
window.addEventListener('pointerdown',()=>{resumeGuard=false},true);
window.addEventListener('keydown',()=>{resumeGuard=false},true);
let wasSuspended=suspended();
function lifecycleSync(){const now=suspended();if(now||wasSuspended)resultEpoch++;if(now&&fbGesture)cancelTapFeedback();if(now)fbGesture=null;if(now||wasSuspended){clearGesture(true);hideRim();clearAllAnims();stopCssMotion();H.toggleAttribute('data-ui-suspended',enabled()&&now);if(!now){resumeGuard=true;scheduleSync();requestAnimationFrame(()=>{stopCssMotion();requestAnimationFrame(()=>{stopCssMotion();resumeGuard=false})})}}wasSuspended=now;syncTilt()}
D.addEventListener('visibilitychange',lifecycleSync);
window.uiNextLifecycle=active=>{nativePaused=!active;lifecycleSync()};
window.addEventListener('pagehide',()=>{leftPage=true;lifecycleSync()});
window.addEventListener('pageshow',()=>{if(leftPage||wasSuspended){leftPage=false;lifecycleSync()}});
D.addEventListener('freeze',()=>{clearGesture(true);clearAllAnims()});
window.addEventListener('blur',()=>{clearGesture(true);clearAllAnims()});const resizeRim=()=>{dockEdgeCache=null;cacheRim();if(tiltWanted)placeRim();scheduleSync()};window.addEventListener('resize',resizeRim);if(window.ResizeObserver&&$('dock32'))new ResizeObserver(resizeRim).observe($('dock32'));const prev=window.theme345;if(typeof prev==='function')window.theme345=function(){const r=prev.apply(this,arguments);scheduleSync();return r};window.uiNextEnv=applyEnv;try{if(window.Environment345?.snapshotUI)applyEnv(JSON.parse(Environment345.snapshotUI()))}catch{};pressTimers=new WeakMap();
listen('pointerdown',e=>{if(e.isPrimary===false)return;H.removeAttribute('data-ui-cancel');resetPresses();if(!canMove())return;const b=e.target.closest?.('button');if(!b||b.disabled||b.matches(':disabled')||b.closest('[aria-disabled=true],[inert]')||b.id==='fire344'||b.closest('#fire344')||e.target.closest?.('canvas,input'))return;b.classList.add('uiNext-press');pressState={b,id:e.pointerId,start:fbNow(),x:e.clientX,y:e.clientY,released:false}});
const samePointer=e=>!pressState||e.pointerId===pressState.id||(!e.pointerId&&!pressState.id);
window.addEventListener('pointerup',e=>{if(!pressState||pressState.released)return;if(!samePointer(e))return;const state=pressState,b=state.b;state.released=true;const wait=Math.max(0,90-(fbNow()-state.start));clearTimeout(pressTimers.get(b));pressTimers.set(b,setTimeout(()=>{pressTimers.delete(b);if(pressState===state)releasePress(b)},wait))},true);
listen('pointermove',e=>{if(!pressState||pressState.released||!samePointer(e))return;const st=pressState;if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>12){const r=rectOf(st.b);if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){releasePress(st.b);H.setAttribute('data-ui-cancel','');clearCameraCap()}}},true);
window.addEventListener('pointercancel',e=>{if(e.isPrimary===false&&(!pressState||e.pointerId!==pressState.id))return;cancelGesture()},true);
window.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')H.removeAttribute('data-ui-cancel')},true);
listen('dragstart',()=>{clearGesture(true);clearAllAnims()});
const tabSels={dock32:dockSels,editTabs:editSels,tabs37:tab37Sels},tabIdx={};function activeIdx(id){const box=$(id);if(!box)return -1;const btn=pickActive(box,tabSels[id]);return btn?[...box.querySelectorAll('button')].indexOf(btn):-1}
for(const id in tabSels)tabIdx[id]=activeIdx(id);function dirPanel(id){if(id==='tabs37')return $('options37')||$('lab37');if(id==='dock32'){const r=$('rail75');if(r&&!r.hidden)return r}
return D.querySelector('main .right')}
listen('click',e=>{if(!enabled())return;const box=e.target.closest?.('#dock32,#editTabs,#tabs37,#categories347');if(!box||!e.target.closest('button'))return;for(const other of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')])if(other&&other!==box){const tr=capTrails.get(other);if(tr)clearCap(other)}});
listen('click',e=>{const box=e.target.closest?.('#dock32,#editTabs,#tabs37');if(!box||!e.target.closest('button'))return;const id=box.id,before=tabIdx[id],epoch=motionEpoch;requestAnimationFrame(()=>{const after=activeIdx(id);tabIdx[id]=after;slides();cacheRim();if(epoch!==motionEpoch||id==='tabs37'||before<0||after<0||before===after||!canMove())return;const panel=dirPanel(id);if(!panel||!panel.animate||panel.id==='stage344'||panel.id==='deck344'||panel.closest('#stage344'))return;const dx=after>before?8:-8;panelAnims.get(panel)?.cancel();const an=panel.animate(slideFrames(dx),{duration:220,easing:EASE});panelAnims.set(panel,an);livePanelAnims.add(an);an.onfinish=an.oncancel=()=>{if(panelAnims.get(panel)===an)panelAnims.delete(panel);livePanelAnims.delete(an)};});});let hintX=0,hintT=0,hintDrag=false;listen('pointerdown',e=>{if(!e.target.matches?.('input[type=range]'))return;hintDrag=true;hintX=e.clientX;hintT=performance.now();ends(e.target)});listen('pointermove',e=>{if(!hintDrag||!canMove())return;const hint=$('hint345');if(!hint)return;const now=performance.now(),dt=Math.max(8,now-hintT),vx=(e.clientX-hintX)/dt*16;hintX=e.clientX;hintT=now;const deg=Math.max(-4,Math.min(4,vx*.12));hint.classList.remove('uiNext-settle');setVar(hint,'--ui-tilt',deg.toFixed(2)+'deg')});function settleHint(){hintDrag=false;const hint=$('hint345');if(!hint)return;hint.classList.add('uiNext-settle');setVar(hint,'--ui-tilt','0deg')}
listen('pointerup pointercancel',settleHint,true);listen('change',e=>{if(e.target.matches?.('input[type=range]'))settleHint()});const dialogBoxes=new WeakMap();function cacheDialog(dlg){if(!dlg||dlg.tagName!=='DIALOG'||!dlg.open)return;const r=rectOf(dlg);if(r.width<16||r.height<16)return;const cs=getComputedStyle(dlg);let bg=cs.backgroundColor||'';if(!bg||bg==='transparent'||/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(bg))bg=has(H,'uiNext-milk')?'rgba(244,247,250,.92)':'rgba(20,32,42,.92)';dialogBoxes.set(dlg,{rect:r,bg,radius:cs.borderRadius||'20px',context:typeof disclosureContextKey==='function'?disclosureContextKey():''})}
function exitDialog(dlg){if(!dlg||dlg.tagName!=='DIALOG')return;if(dlg.open)return;const box=dialogBoxes.get(dlg);dialogBoxes.delete(dlg);if(typeof disclosureSkip!=='undefined'&&disclosureSkip.has(dlg))return;if(!box||suppressDecor||!canMove()||has(B,'old75')||!B.animate)return;if(box.context!==undefined&&box.context!==disclosureContextKey())return;if(typeof disclosureContext!=='undefined'&&disclosureContext&&disclosureContext!==disclosureContextKey())return;surfaceExit(dlg,box)}
function flyLutSwatch(btn){if(!btn||!canMove()||has(H,'cam344'))return;const pic=$('picture'),cam=window.cameraUiNext;if(!pic||!cam?.fly)return;const thumb=cam.snapThumb?cam.snapThumb(btn):'';if(thumb)cam.fly(rectOf(btn),pic,thumb,{duration:200,opacity:.42});}
listen('close',e=>exitDialog(e.target));listen('pointerdown',e=>{const d=e.target.closest?.('dialog[open]');if(d)cacheDialog(d)});listen('click',e=>{const sw=e.target.closest?.('#swatches35 button');if(sw&&!sw.disabled)flyLutSwatch(sw)});
function clearCurveHalo(){clearTimeout(curveHaloTimer);curveHaloTimer=0;curveHalo?.remove();curveHalo=null;curveHaloId=null}
function hideCurveHalo(){if(!curveHalo)return;curveHaloId=null;const el=curveHalo;el.classList.remove('on');clearTimeout(curveHaloTimer);if(!canMove()){clearCurveHalo();return}curveHaloTimer=setTimeout(()=>{if(curveHalo===el)clearCurveHalo()},180)}
function moveCurveHalo(e){curveHalo.style.transform=translate(e.clientX.toFixed(1),e.clientY.toFixed(1))}
function showCurveHalo(e){if(!enabled()||!canMove()||degraded||D.hidden||has(H,'cam344'))return;clearTimeout(curveHaloTimer);curveHaloTimer=0;if(!curveHalo){curveHalo=decor('uiNextCurveHalo');B.append(curveHalo)}
curveHaloId=e.pointerId;moveCurveHalo(e);curveHalo.classList.add('on')}
listen('pointerdown',e=>{if(e.target?.id==='freeCanvas24'&&e.isPrimary!==false)showCurveHalo(e)});
listen('pointermove',e=>{if(curveHalo&&curveHaloId===e.pointerId)moveCurveHalo(e)});
listen('pointerup pointercancel',e=>{if(curveHalo&&(curveHaloId===e.pointerId||curveHaloId===null)){if(e.type==='pointercancel')clearCurveHalo();else hideCurveHalo()}},true);
listen('lostpointercapture',e=>{if(curveHalo&&curveHaloId===e.pointerId)hideCurveHalo()});
var freeSeen=null;function revealFreeChip(){const box=$('freeTabs24');if(!box||!enabled())return;const btn=box.querySelector('button.selected'),key=btn?btn.textContent:'';if(key===freeSeen)return;freeSeen=key;revealBox(box,btn,has(B,'old75')?1:12,has(B,'old75')?6:12)}
function fitCurve(){const c=$('freeCanvas24'),right=D.querySelector('main .right');if(!enabled()){if(H.style.getPropertyValue('--ui-curve-h'))H.style.removeProperty('--ui-curve-h');return}const shown=e=>e.checkVisibility?e.checkVisibility():!!e.getClientRects().length;if(!c||!right||!shown(c))return;const rr=rectOf(right),cr=rectOf(c);if(rr.height<1||cr.width<1)return;const dock=$('dock32');let limit=rr.bottom;if(dock&&shown(dock)){const dt=syncDockRect(dock).top;if(dt>rr.top)limit=Math.min(limit,dt)}
const top=cr.top-rr.top+right.scrollTop,avail=Math.floor(limit-(rr.top+top)-8),pref=Math.min(innerHeight>innerWidth?Infinity:innerWidth*.42,innerHeight*.28,cr.width*270/480),h=Math.max(64,Math.min(pref,avail));setVar(H,'--ui-curve-h',h+'px')}
const detentState=new WeakMap();listen('input',e=>{const t=e.target;if(!t||t.type!=='range'||!t.closest?.('#edit'))return;const min=+t.min||0,max=t.max===''?100:+t.max,span=Math.max(1e-6,max-min),neutral=(min<0&&max>0)?0:(t.defaultValue!==''?+t.defaultValue:(min+max)/2),atZero=Math.abs((+t.value)-neutral)<=span*0.012,prev=!!detentState.get(t);detentState.set(t,atZero);const row=t.closest('.param');setFlag(row,'uiNext-detent',atZero);if(atZero&&!prev&&canMove()){haptic('detent');clickSound(t)}});
var stripSeen;
function revealInStrip(id,sel){const box=$(id);if(!box||!enabled())return;if(!stripSeen)stripSeen=new WeakMap();const btn=box.querySelector(sel),key=btn?((btn.dataset.lid||'')+'|'+btn.textContent.trim()+'|'+[...box.children].indexOf(btn)):'';if(stripSeen.get(box)===key)return;stripSeen.set(box,key);revealBox(box,btn,2,8)}
function revealStrips(){revealInStrip('strip32','button.selected');revealInStrip('swatches35','button[aria-pressed=true]');revealInStrip('tools43','button[aria-pressed=true]');revealInStrip('strip71','button[aria-pressed=true]')}
function visibleRows(box,sel,keyFn,fn){const cr=rectOf(box);let n=0;for(const r of box.querySelectorAll(sel)){const br=rectOf(r);if(br.bottom<cr.top-8||br.top>cr.bottom+8)continue;if(fn(r,br,keyFn(r))&&++n>=12)break}}
function snapFlip(box,sel,keyFn){const map=new Map();if(!box||!canMove()||rectOf(box).height<4)return map;visibleRows(box,sel,keyFn,(r,br,k)=>{if(k&&!map.has(k)){map.set(k,br.top);return true}return false});return map}
function runFlip(box,sel,keyFn,prev){if(!box||!prev||!prev.size||!canMove())return;visibleRows(box,sel,keyFn,(r,br,k)=>{const old=k?prev.get(k):undefined;if(old!==undefined){const dy=old-br.top;if(Math.abs(dy)>1&&Math.abs(dy)<600&&r.animate)decorAnim(r,[{transform:translate(0,dy.toFixed(1))},{transform:'none'}],{duration:180,easing:'cubic-bezier(.22,1,.36,1)'})}return true})}
listen('pointerup',e=>{const rows=$('rows75');if(!rows||!enabled()||!canMove())return;if(!e.target?.closest?.('#rows75')&&!rows.querySelector('.row75.here75'))return;const prev=snapFlip(rows,'.row75',r=>r.dataset.lid);if(!prev.size)return;const epoch=motionEpoch;requestAnimationFrame(()=>{if(epoch===motionEpoch)runFlip($('rows75'),'.row75',r=>r.dataset.lid,prev)})});
listen('click',e=>{const b=e.target?.closest?.('#up40,#down40,#upLayer28,#downLayer28');if(!b||!enabled()||!canMove())return;const is40=b.id==='up40'||b.id==='down40',box=$(is40?'list40':'layerList28'),sel=is40?'.row40':'.layerRow28',keyFn=r=>(r.querySelector('span')?.textContent||r.textContent||'').trim(),prev=snapFlip(box,sel,keyFn);if(!prev.size)return;const epoch=motionEpoch;requestAnimationFrame(()=>{if(epoch===motionEpoch)runFlip($(is40?'list40':'layerList28'),sel,keyFn,prev)})});
let toastSnap=null,toastExitEl=null;function clearToastExit(){if(toastExitEl){toastExitEl.remove();liveExits.delete(toastExitEl);toastExitEl=null}}
function updateToastExit(){const t=$('toast');if(!t||!enabled())return;const vis=t.style.display!=='none'&&getComputedStyle(t).display!=='none'&&!!(t.textContent||'').trim();if(vis){clearToastExit();const r=rectOf(t);if(r.width>4&&r.height>4){const cs=getComputedStyle(t);toastSnap={text:t.textContent,left:r.left,top:r.top,width:r.width,height:r.height,bg:cs.backgroundColor,color:cs.color,br:cs.borderRadius,pad:cs.padding,font:cs.font,bd:cs.border,sh:cs.boxShadow}}}else if(toastSnap){const s=toastSnap;toastSnap=null;if(!canMove())return;clearToastExit();const el=decor('uiNextToastExit');el.textContent=s.text;Object.assign(el.style,boxStyle(s),{background:s.bg,color:s.color,borderRadius:s.br,padding:s.pad,font:s.font,border:s.bd,boxShadow:s.sh});B.append(el);liveExits.add(el);toastExitEl=el;const an=el.animate&&el.animate([{opacity:1,transform:'translate3d(0,0,0) scale(1)'},{opacity:0,transform:'translate3d(0,4px,0) scale(.97)'}],{duration:160,easing:EASE}),done=()=>{el.remove();liveExits.delete(el);if(toastExitEl===el)toastExitEl=null};if(an)finishDecor(el,an,160,done);else setTimeout(done,160);}}
function syncToastExit(){updateToastExit();crossProtectAll()}
if($('toast'))new MutationObserver(syncToastExit).observe($('toast'),{attributes:true,attributeFilter:['style'],childList:true,characterData:true});

// L12.3: unified, non-blocking motion for dialogs and collapsible sections.
const disclosureStarts=new WeakMap(),disclosureAnims=new Map(),disclosureExits=new Map(),foldBoxes=new WeakMap(),panelBoxes=new WeakMap();
const disclosurePanelIds=new Set(['stackBody28','fp31','panel40','rail75','zoomControls25','list344']);
const disclosureSkip=new WeakSet(),disclosurePanels='#stackBody28,#fp31,#panel40,#rail75,#zoomControls25,#list344';
let disclosureContext='';
const disclosureContextKey=()=>[B.dataset.tab23||'',has(H,'cam344'),$('deck344')?.hidden||false,$('deck344')?.dataset.page348||''].join('|');
const disclosureMotion=()=>enabled()&&canMove()&&!has(B,'old75');
function clearDisclosureTransient(){
 resetPresses();
 for(const el of liveTrails)el.remove();liveTrails.clear();
 for(const box of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')])capTrails.delete(box);
 clearCurveHalo();
 try{window.cameraUiNext?.cancel?.()}catch{}
}
function stopSurfaceAnimations(el,subtree=false){
 if(!el)return;
 if(el.tagName!=='DIALOG'&&!disclosureAnims.size)return;
 for(const [target,an] of disclosureAnims){
   if(target===el||subtree&&el.contains(target)){
     try{an.cancel()}catch{}
     livePanelAnims.delete(an);disclosureAnims.delete(target);
   }
 }
 for(const a of el.getAnimations?.()||[]){
   if(a.animationName==='uiNextPanelIn'||a.animationName==='uiNextIn'||a.animationName==='glassIn345'){
     try{a.cancel()}catch{}
   }else if(a===decorByElement.get(el)){
     try{a.cancel()}catch{}livePanelAnims.delete(a);
   }
 }
}
function removeSurfaceExit(owner){
 const old=disclosureExits.get(owner);
 if(old){old.remove();liveExits.delete(old);disclosureExits.delete(owner)}
 return !!old;
}
function interruptSurface(owner){
 clearDisclosureTransient();
 stopSurfaceAnimations(owner,true);
 removeSurfaceExit(owner);
 for(const el of liveExits){if(has(el,'uiNextDialogExit')){el.remove();liveExits.delete(el)}}
 disclosureExits.clear();
}
function clearDisclosureMotion(){
 for(const [target,an] of disclosureAnims){try{an.cancel()}catch{}livePanelAnims.delete(an)}
 disclosureAnims.clear();
 for(const el of disclosureExits.values()){el.remove();liveExits.delete(el)}
 disclosureExits.clear();
}
function surfaceAnimate(el,closing=false){
 if(!el||!el.animate||!disclosureMotion())return;
 const camera=!!el.closest('#stage344,#deck344')&&el.id!=='list344';
 const frames=camera?[{opacity:.4},{opacity:1}]:closing?
   [{opacity:.55,transform:'translate3d(0,-4px,0)'},{opacity:1,transform:'none'}]:
   [{opacity:.35,transform:'translate3d(0,5px,0)'},{opacity:1,transform:'none'}];
 try{
   const an=decorAnim(el,frames,{duration:closing?180:220,easing:EASE});
   disclosureAnims.set(el,an);
   const done=()=>{livePanelAnims.delete(an);if(decorByElement.get(el)===an)decorByElement.delete(el);if(disclosureAnims.get(el)===an)disclosureAnims.delete(el)};
   an.onfinish=done;an.oncancel=done;
 }catch{}
}
function captureSurface(target,map=panelBoxes,visual=target){
 if(!target||!visual||!disclosureMotion()||!target.isConnected)return;
 const r=rectOf(visual);if(r.width<2||r.height<2)return;
 const cs=getComputedStyle(visual);
 let bg=cs.backgroundColor||'';
 if(!bg||bg==='transparent'||/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(bg))
   bg=has(H,'uiNext-milk')?'rgba(244,247,250,.92)':'rgba(20,32,42,.92)';
 map.set(target,{rect:{left:r.left,top:r.top,width:r.width,height:r.height},bg,radius:cs.borderRadius||'14px'});
}
function captureFold(d){
 if(!d||!d.open||!disclosureMotion())return;
 const summary=d.querySelector(':scope>summary'),r=rectOf(d);
 if(r.width<2||r.height<2)return;
 const sr=summary?rectOf(summary):r,top=Math.min(r.bottom,sr.bottom);
 const height=r.bottom-top;
 if(height<2){foldBoxes.delete(d);return}
 const cs=getComputedStyle(d);let bg=cs.backgroundColor||'';
 if(!bg||bg==='transparent'||/^rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(bg))
   bg=has(H,'uiNext-milk')?'rgba(244,247,250,.88)':'rgba(20,32,42,.88)';
 const rect={left:r.left,top,width:r.width,height},visible=foldClip(d,rect);
 foldBoxes.set(d,{rect,bg,radius:'0 0 14px 14px',hiddenContent:visible.width<1||visible.height<1});
}
// L13.1: keep dialog exit decoration off the revealed photo.
function exitArea(l,t,r,b){return {left:l,top:t,width:Math.max(0,r-l),height:Math.max(0,b-t)}}
function exitIntersect(a,b){return exitArea(Math.max(a.left,b.left),Math.max(a.top,b.top),
 Math.min(a.left+a.width,b.left+b.width),Math.min(a.top+a.height,b.top+b.height))}
function dialogExitPhoto(dlg){
 let photos=[];
 if(has(H,'cam344')||$('deck344')&&!$('deck344').hidden){
   const c=$('stage344');if(c&&shownUi(c))photos.push(rectOf(c));
 }else if(B.dataset.tab23==='edit'){
   const stage=$('stage');
   if(stage&&shownUi(stage)){
     const r=rectOf(stage);
     if(typeof sourceBitmap25!=='undefined'&&sourceBitmap25&&typeof view25!=='undefined'){
       const w=sourceWidth25*view25.scale,h=sourceHeight25*view25.scale;
       const p=exitArea(r.left+(r.width-w)/2+view25.panX,r.top+(r.height-h)/2+view25.panY,0,0);
       p.width=w;p.height=h;photos.push(exitIntersect(p,r));
     }else if($('after'))photos.push(rectOf($('after')));
   }
 }else{
   for(const c of D.querySelectorAll('main img,main canvas')){
     if(c.closest('dialog')||!shownUi(c))continue;
     const r=rectOf(c);if(r.width>=80&&r.height>=60)photos.push(r);
   }
 }
 return photos;
}
function surfaceExit(owner,box,parent=B){
 if(!box||!disclosureMotion()||!B.animate)return false;
 removeSurfaceExit(owner);
 const el=decor('uiNextDialogExit');
 Object.assign(el.style,boxStyle(box.rect),{background:box.bg,borderRadius:box.radius});
 let photoExit=false,fallback=false;
 if(owner.tagName==='DIALOG'){
   const photos=dialogExitPhoto(owner);
   const hit=a=>photos.some(p=>{const i=exitIntersect(a,p);return i.width>0&&i.height>0});
   if(hit(box.rect)){
     photoExit=true;
     const r=box.rect,l=r.left,t=r.top,right=l+r.width,bottom=t+r.height;
     const band=Math.min(56,r.height/3);
     const bands=[exitArea(l,t,right,t+band),exitArea(l,bottom-band,right,bottom)];
     let parts=[];
     for(let a of bands){
       let pieces=[a];
       for(const p of photos){
         const next=[];
         for(const q of pieces){
           const i=exitIntersect(q,p);
           if(!i.width||!i.height){next.push(q);continue}
           const ql=q.left,qt=q.top,qr=ql+q.width,qb=qt+q.height;
           next.push(exitArea(ql,qt,qr,i.top),exitArea(ql,i.top+i.height,qr,qb),
             exitArea(ql,i.top,i.left,i.top+i.height),exitArea(i.left+i.width,i.top,qr,i.top+i.height));
         }
         pieces=next;
       }
       pieces=pieces.filter(q=>q.width>=r.width*.5&&q.height>=28);
       pieces.sort((a,b)=>b.width*b.height-a.width*a.height);
       if(pieces.length)parts.push(pieces[0]);
     }
     Object.assign(el.style,{border:'0',boxShadow:'none'});
     if(parts.length){
       Object.assign(el.style,boxStyle(parts[0]),{borderRadius:'12px'});
       if(parts[1]){
         const second=decor('uiNextExitPart');
         Object.assign(second.style,{position:'absolute'},boxStyle({...parts[1],left:parts[1].left-parts[0].left,top:parts[1].top-parts[0].top}),
           {background:box.bg,borderRadius:'12px',pointerEvents:'none'});
         el.append(second);
       }
     }else fallback=true;
   }
 }
  for(const old of liveExits){
  if(has(old,'uiNextDialogExit')){old.remove();liveExits.delete(old)}
 }
 disclosureExits.clear();
 const fold=owner.tagName==='DETAILS';
 if(fold)el.style.boxShadow='inset 0 1px rgb(255 255 255/var(--ui-spec))';
 parent.append(el);liveExits.add(el);disclosureExits.set(owner,el);
 const done=()=>{el.remove();liveExits.delete(el);if(disclosureExits.get(owner)===el)disclosureExits.delete(owner)};
 try{
   const duration=photoExit?120:180;
   const an=el.animate(photoExit?[{opacity:fallback?.08:.5},{opacity:0}]:
     [{opacity:.85,transform:'translate3d(0,0,0) scale(1)'},{opacity:0,transform:fold?'translate3d(0,0,0) scale(.98)':'translate3d(0,5px,0) scale(.98)'}],
     {duration,easing:EASE});
   finishDecor(el,an,duration,done);
   if(el.isConnected)crossAdd(el,'exit',()=>[el,...el.children].map(e=>{const r=crossRect(e);r[3]+=5;return r}));
 }catch{done()}
 return true;
}
// L14.1: draw disclosure exits only within the viewport and clipping ancestors.
function foldClip(d,rect){
 let l=Math.max(0,rect.left),t=Math.max(0,rect.top),
   r=Math.min(innerWidth,rect.left+rect.width),b=Math.min(innerHeight,rect.top+rect.height);
 const clips=v=>v==='auto'||v==='scroll'||v==='hidden'||v==='clip';
 for(let a=d.parentElement;a&&a!==B&&a!==H;a=a.parentElement){
   const cs=getComputedStyle(a),x=clips(cs.overflowX),y=clips(cs.overflowY);
   if(x||y){
     const q=rectOf(a),left=q.left+a.clientLeft,top=q.top+a.clientTop;
     if(x){l=Math.max(l,left);r=Math.min(r,left+a.clientWidth)}
     if(y){t=Math.max(t,top);b=Math.min(b,top+a.clientHeight)}
   }
   if(a.tagName==='DIALOG'&&a.open)break;
 }
 return exitArea(l,t,r,b);
}
function foldExit(d){
 const summary=d.querySelector(':scope>summary'),box=foldBoxes.get(d);foldBoxes.delete(d);
 if(!disclosureMotion()||!d.isConnected)return;
 const modal=d.closest('dialog[open]');
 if(box&&(!modal||getComputedStyle(modal).transform==='none')){
   if(box.hiddenContent||!shownUi(d))return;
   // Keep the disappearing surface attached to the summary after the layout collapses.
   if(summary){const sr=rectOf(summary);box.rect.top=sr.bottom;box.rect.left=sr.left;box.rect.width=sr.width||box.rect.width}
   box.rect=foldClip(d,box.rect);
   if(box.rect.width<1||box.rect.height<1)return;
   const parent=modal||B;
   if(surfaceExit(d,box,parent))return;
 }
 if(summary&&shownUi(summary))surfaceAnimate(summary,true);
}
function isRecentSurface(el){
 const t=disclosureStarts.get(el);
 return t!==undefined&&fbNow()-t<220;
}
function syncDisclosureContext(){
 const key=disclosureContextKey();
 if(key===disclosureContext)return false;
 disclosureContext=key;
 clearDisclosureTransient();clearDisclosureMotion();
 for(const el of liveExits)if(has(el,'uiNextDialogExit')){el.remove();liveExits.delete(el)}
 return true;
}
function handleDisclosure(el,opened,kind){
 if(!el.isConnected)return;
 const previousExit=disclosureExits.has(el);
 if(opened){
   if(previousExit||isRecentSurface(el)&&disclosureSkip.has(el)){
     interruptSurface(el);
     disclosureStarts.delete(el);
     disclosureSkip.delete(el);
     return;
   }
   removeSurfaceExit(el);disclosureSkip.delete(el);
   if(!disclosureMotion())return;
   disclosureStarts.set(el,fbNow());
   if(kind==='dialog')return;
   if(kind==='details'){
     let count=0;
     for(const child of el.children){
       if(child.tagName==='SUMMARY'||child.hidden||has(child,'hidden')||has(child,'uiNextDialogExit'))continue;
       if(child.tagName==='SCRIPT'||child.tagName==='STYLE')continue;
       surfaceAnimate(child,false);
       if(++count>=6)break;
     }
     if(!count)surfaceAnimate(el.querySelector(':scope>summary'),false);
     return;
   }
   if(kind==='cube'){const card=el.querySelector('.cubeModalCard27');surfaceAnimate(card,false);captureSurface(el,panelBoxes,card);return}
   if(kind==='panel'){
     if((el.id==='stackBody28'||el.id==='fp31')&&shownUi(el))surfaceAnimate(el,false);
     // Capture geometry when the user acts, avoiding layout reads during page switches.
   }
   return;
 }
 const rapid=isRecentSurface(el)||previousExit;
 disclosureStarts.delete(el);
 const canceled=disclosureSkip.has(el);
 if(rapid||canceled){
   interruptSurface(el);
   disclosureSkip.add(el);
   dialogBoxes.delete(el);
   panelBoxes.delete(el);foldBoxes.delete(el);
   return;
 }
 stopSurfaceAnimations(el,true);
 resetPresses();
 if(!disclosureMotion())return;
 if(kind==='dialog')return; // The existing dialog handler creates its exit overlay.
 if(kind==='details'){foldExit(el);return}
 const box=panelBoxes.get(el);panelBoxes.delete(el);
 if(kind==='cube'){surfaceExit(el,box);return}
 if(kind==='panel'){
   // Camera page transitions already animate the surrounding camera view.
   if(el.id==='list344')return;
   surfaceExit(el,box);
 }
}

listen('pointerdown click keydown',e=>{
 if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '&&e.key!=='Escape')return;
 const target=e.target;
 if(!target?.closest)return;
 if(e.key==='Escape'){
   const d=target.closest('dialog[open]')||D.querySelector('dialog[open]');
   if(d)clearDisclosureTransient();
 }
 const summary=target.closest('summary');
 if(summary?.parentElement?.tagName==='DETAILS'&&(e.type!=='pointerdown'||!foldBoxes.has(summary.parentElement)))captureFold(summary.parentElement);
});
listen('pointerdown',e=>{
 if(e.isPrimary===false||!disclosureMotion())return;
 const panel=e.target?.closest?.(disclosurePanels);
 if(panel&&panel.id!=='list344'&&!panel.hidden)captureSurface(panel);
});
listen('click',e=>{
 if(!disclosureMotion())return;
 const t=e.target?.closest?.('button,[role=button]');
 if(!t)return;
 // Capture only panels directly associated with the activated control.
 const ids=t.id==='toggleStack28'?['stackBody28']:t.id==='film31'?['fp31']:
   t.id==='fold61'?['panel40','stackBody28']:t.classList.contains('cat75')?['rail75','panel40']:[];
 for(const id of ids){const p=$(id);if(p&&!p.hidden)captureSurface(p)}
});
listen('cancel',e=>{
 const d=e.target;
 if(d?.tagName!=='DIALOG')return;
 disclosureSkip.add(d);
 clearDisclosureTransient();
 stopSurfaceAnimations(d,true);
 removeSurfaceExit(d);
});

const disclosureState=new WeakMap();
let disclosureNavigated=false;
function disclosureMutation(el,kind,wasOpen,isOpen){
 if(wasOpen===isOpen)return;
 if(disclosureNavigated&&!isOpen){
   disclosureStarts.delete(el);disclosureSkip.add(el);
   dialogBoxes.delete(el);panelBoxes.delete(el);foldBoxes.delete(el);
   stopSurfaceAnimations(el,true);clearDisclosureTransient();return;
 }
 handleDisclosure(el,isOpen,kind);
}
const cubeSurface=$('cubeImportModal27');
const disclosureMain=rows=>{
 // Process a page transition before any newly opened surface in the same batch.
 const changed=syncDisclosureContext();
 disclosureNavigated=changed;
 const first=new Map();
 for(const r of rows){
   const key=r.attributeName,node=r.target;
   if(key==='hidden'){
     if(!disclosurePanelIds.has(node.id))continue;
   }else if(node.tagName!=='DIALOG'&&node.tagName!=='DETAILS')continue;
   if(!first.has(r.target))first.set(r.target,new Map());
   const attrs=first.get(r.target);
   if(attrs.has(key))continue;
   attrs.set(key,true);
   const el=r.target;
   if(el.nodeType!==1)continue;
   if(r.attributeName==='open'){
     const was=r.oldValue!==null;
     if(el.tagName==='DIALOG')disclosureMutation(el,'dialog',was,el.open);
     else if(el.tagName==='DETAILS')disclosureMutation(el,'details',was,el.open);
   }else if(r.attributeName==='hidden'&&el.matches(disclosurePanels)){
     disclosureMutation(el,'panel',r.oldValue===null,!el.hidden);
   }
 }
 disclosureNavigated=false;
};
// L13.3: dispatch disclosure and context mutations through one shared observer.
const disclosureWatch=new MutationObserver(rows=>{
 const cube=cubeSurface,deck=$('deck344');
 let main=null,cubes=null,context=false;
 for(const r of rows){
  const k=r.attributeName,t=r.target;
  if(t!==H&&(k==='open'||k==='hidden'))(main||(main=[])).push(r);
  if(cube&&t===cube&&k==='class')(cubes||(cubes=[])).push(r);
  if(t===B&&k==='data-tab23'||t===H&&k==='class'||
     deck&&t===deck&&(k==='hidden'||k==='data-page348'))context=true;
 }
 if(main)disclosureMain(main);
 if(cubes){
  syncDisclosureContext();
  for(const r of cubes){
   const was=!/(?:^|\s)hidden(?:\s|$)/.test(r.oldValue||'');
   disclosureMutation(cube,'cube',was,!has(cube,'hidden'));
  }
 }
 if(context)syncDisclosureContext();
});
disclosureWatch.observe(B,{subtree:true,attributes:true,attributeFilter:['open','hidden','data-tab23'],attributeOldValue:true});
if(cubeSurface)disclosureWatch.observe(cubeSurface,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
disclosureWatch.observe(H,{attributes:true,attributeFilter:['class']});
if($('deck344'))disclosureWatch.observe($('deck344'),{attributes:true,attributeFilter:['data-page348']});
disclosureContext=disclosureContextKey();
window.addEventListener('pointercancel',e=>{
 if(e.isPrimary===false)return;
 const surface=e.target?.closest?.('dialog[open],details[open]');
 if(surface&&isRecentSurface(surface)){
   stopSurfaceAnimations(surface,true);disclosureStarts.delete(surface);
   clearDisclosureTransient();removeSurfaceExit(surface);
 }
},true);

function cancelGesture(){clearCameraCap();clearGesture(true);dropFeedback();for(const box of [$('dock32'),$('editTabs'),$('tabs37'),$('categories347')]){const tr=box&&capTrails.get(box);if(tr){try{tr.an?.cancel()}catch{}tr.el?.remove();liveTrails.delete(tr.el);capTrails.delete(box)}}for(const el of liveTrails)el.remove();liveTrails.clear();try{window.cameraUiNext?.cancel?.()}catch{}}
window.uiNext={sharedMotion:crossShared,clearCameraCap,suspended,decorAnim,finishDecor,epoch:()=>motionEpoch,apply:sync,slide,clear:clearAllAnims,own:isOwnClassMutation,setFlag,haptic,rectOf,EASE,listen,decor,boxStyle,nativeCamera:()=>!!(window.Camera344&&window.Camera344.tick350)}})();
