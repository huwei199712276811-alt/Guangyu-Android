// Adapted from Compositor CanvasViewport.setZoom and LayerRenderer
// (MIT, Wonder Assembly LLC). Keep pan in CSS points and the source anchor invariant.
function anchor69(scale,cx,cy,pt,r){
 if(!Number.isFinite(scale))return;
 view25.scale=clamp25(scale,minScale25(),maxScale25());
 view25.panX=cx-r.left-r.width/2+(sourceWidth25/2-pt.x)*view25.scale;
 view25.panY=cy-r.top-r.height/2+(sourceHeight25/2-pt.y)*view25.scale
}
let mip69=null,ticket69=0;
function reduced69(source,scale){
 if(scale>.5||!source||source!==sourceBitmap25)return source;
 if(mip69?.source!==source){
  mip69={source,levels:[]};
  const ticket=++ticket69;
  const step=()=>{
   if(ticket!==ticket69||source!==sourceBitmap25)return;
   if(pointerMap25.size||document.hidden)return setTimeout(step,320);
   const last=mip69.levels.at(-1)||source;
   if(Math.max(last.width,last.height)<=1200)return;
   const f=Math.min(.5,Math.sqrt(2600000/(last.width*last.height)));
   const small=canvas(Math.max(1,Math.round(last.width*f)),Math.max(1,Math.round(last.height*f))),g=ctx2(small);
   g.imageSmoothingQuality='high';g.drawImage(last,0,0,small.width,small.height);
   mip69.levels.push(small);setTimeout(step,180)
  };
  setTimeout(step,460)
 }
 return mip69.levels.filter(c=>c.width>=source.width*scale&&c.height>=source.height*scale).at(-1)||source
}
// The motion path only manipulates transforms. Keep the last native viewport
// sharp; a whole-image proxy covers the newly exposed area behind it.
let frame63=null,motionRAF63=0,rect63=null,geometry63=null,proxySource63=null,previewSource63=null;
const back63=canvas(1,1),reference63=canvas(1,1);
for(const c of [back63,reference63]){
 c.className='motion63';c.style.cssText='position:absolute;left:50%;top:50%;transform-origin:50% 50%;pointer-events:none;max-width:none;max-height:none;visibility:hidden;will-change:transform;z-index:0';
}
picture25.insertBefore(back63,afterLayer25);beforeClip25.insertBefore(reference63,beforeLayer25);
// Convert the small backing image only when the channel or source changes.
let standby65=null,shown65=null;
window.syncStandby65=()=>{
 if(!standby65||proxySource63!==sourceBitmap25)return;
 const output=window.channelPreview65?.(standby65)||standby65;
 if(output===shown65)return;
 shown65=output;
 if(back63.width!==output.width)back63.width=output.width;
 if(back63.height!==output.height)back63.height=output.height;
 const ctx=back63.getContext('2d');
 if(output instanceof ImageData)ctx.putImageData(output,0,0);
 else ctx.drawImage(output,0,0)
};
window.present63=(frame,reference)=>{
 if(pointerMap25.size||!sourceBitmap25)return;
 for(const [c,f] of [[reference63,reference]]){
  if(!f)continue;
  if(c.width!==f.width)c.width=f.width;
  if(c.height!==f.height)c.height=f.height;
  c.getContext('2d').putImageData(f,0,0)
 }
 proxySource63=sourceBitmap25;standby65=frame;window.syncStandby65()
};
function conceal63(){
 cancelAnimationFrame(motionRAF63);motionRAF63=0;
 back63.style.visibility=reference63.style.visibility='hidden';
 for(const el of [afterLayer25,beforeLayer25])el.style.clipPath='';
}
function ready63(w,h){
 peek68();
 conceal63();frame63={src:sourceBitmap25,w,h,s:view25.scale,x:view25.panX,y:view25.panY};
 geometry63={src:sourceBitmap25,w,h}
}
function stopHeavy63(){
 clearTimeout(viewportTimer25);cancelAnimationFrame(viewportRAF25);
 clearTimeout(metricTimer);window.hide47?.()
}
function beginMotion63(){
 stopHeavy63();rect63=stage25.getBoundingClientRect();
}
function transform63(){
 peek68();
 motionRAF63=0;
 const f=frame63;
 if(!f||f.src!==sourceBitmap25){if(previewSource63===sourceBitmap25)applyPreviewTransform25();return}
 const s=view25.scale,ratio=s/f.s;
 const r=rect63||stageRect25();
 const dx=view25.panX-f.x*ratio+(r.width-f.w)*.5,dy=view25.panY-f.y*ratio+(r.height-f.h)*.5;
 const matrix='translate3d('+dx+'px,'+dy+'px,0) scale('+ratio+')';
 for(const el of [afterLayer25,beforeLayer25]){
  el.style.transform=matrix;
  const l=f.w/2+f.x-sourceWidth25*f.s/2,t=f.h/2+f.y-sourceHeight25*f.s/2;
  if(l>0||t>0||l+sourceWidth25*f.s<f.w||t+sourceHeight25*f.s<f.h)
   el.style.clipPath='inset('+[t,f.w-l-sourceWidth25*f.s,f.h-t-sourceHeight25*f.s,l].map(v=>Math.max(0,v)+'px').join(' ')+')'
 }
 if(proxySource63===sourceBitmap25){
  for(const el of [back63,reference63]){
   const z=s*sourceWidth25/el.width,zy=s*sourceHeight25/el.height;
   el.style.width=el.width+'px';el.style.height=el.height+'px';
   el.style.transform='translate3d('+view25.panX+'px,'+view25.panY+'px,0) translate(-50%,-50%) scale('+z+','+zy+')';
   el.style.visibility='visible'
  }
 }
 viewportHQ25=false;window.outline62?.();
 if($('zoomQuality25').textContent!=='移动预览')$('zoomQuality25').textContent='移动预览';
 updateZoomUI25()
}
function queueMotion63(){
 if(!motionRAF63)motionRAF63=requestAnimationFrame(transform63)
}
function endMotion63(){
 rect63=null;
 const f=frame63;
 if(viewportHQ25&&f?.src===sourceBitmap25&&view25.panX===f.x&&view25.panY===f.y&&view25.scale===f.s&&!motionRAF63){
  window.warnFrame47?.(window.area47);scheduleViewportHQ25(120)
 }else{queueMotion63();scheduleViewportHQ25(28)}
 clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,580)
}
function settle63(){
 if(pointerMap25.size){queueMotion63();return}
 queueMotion63();scheduleViewportHQ25(28)
}
const viewCache63=new WeakMap();
function visiblePixels63(bitmap,w,h,dpr){
 const id=[w,h,dpr,view25.scale,view25.panX,view25.panY,+!!window.maskSpatial29?.()].join(',');
 const list=viewCache63.get(bitmap)||[];
 const at=list.findIndex(e=>e.id===id);
 if(at>=0){const [e]=list.splice(at,1);list.unshift(e);return e.data}
 const data=makeViewportData25(bitmap,w,h,dpr);
 list.unshift({id,data});
 while(list.length>1&&(list.length>3||list.reduce((n,e)=>n+e.data.data.byteLength,0)>16*1048576))list.pop();
 viewCache63.set(bitmap,list);return data
}

// Hold-to-view uses current source geometry directly, independent of the processed frame.
const original68=canvas(1,1);
original68.id='original68';
original68.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;z-index:25;pointer-events:none;display:none';
picture25.append(original68);
let finger68=null,src68=null,last68='';
function release68(e){
 if(finger68===null||(e?.pointerId!=null&&finger68!==e.pointerId))return;
 finger68=null;original68.style.display='none';$('holdBefore').removeAttribute('aria-pressed')
}
function peek68(){
 if(finger68===null)return;
 if(!sourceBitmap25||src68!==sourceBitmap25){release68();return}
 const {width:w,height:h}=stageRect25();if(!w||!h)return;
 const f=Math.min(devicePixelRatio||1,Math.sqrt(3600000/(w*h)),4096/Math.max(w,h));
 const s=view25.scale,x=(w-sourceWidth25*s)*.5+view25.panX,y=(h-sourceHeight25*s)*.5+view25.panY;
 const key=[w,h,x,y,s,f].join('/');
 if(last68!==key){
  const c=original68,W=Math.round(w*f),H=Math.round(h*f);
  if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;
  const g=c.getContext('2d',{alpha:false});g.fillStyle='#090909';g.fillRect(0,0,W,H);
  g.drawImage(sourceBitmap25,x*f,y*f,sourceWidth25*s*f,sourceHeight25*s*f);
  last68=key
 }
 original68.style.display='block'
}
const eye68=$('holdBefore');
eye68.onpointerdown=e=>{
 if(!sourceBitmap25||pickMode23||finger68!==null)return;
 e.preventDefault();if(src68!==sourceBitmap25)last68='';
 src68=sourceBitmap25;finger68=e.pointerId;
 try{eye68.setPointerCapture(e.pointerId)}catch{}
 eye68.setAttribute('aria-pressed','true');peek68()
};
eye68.onpointerup=eye68.onpointercancel=eye68.onlostpointercapture=release68;
for(const type of ['blur','pagehide','pointercancel','pointerup'])window.addEventListener(type,release68,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release68()});
new ResizeObserver(peek68).observe(stage25);
