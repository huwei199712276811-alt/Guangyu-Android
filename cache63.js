// A zero-stroke, flat mask needs no canvas, readback, gamma or power loop.
// Keep monitor/thumbnail coordinates separate from the active brush cache.
const origMask63=rasterMask29,auxMask63=new WeakMap(),flat63=new Map();
rasterMask29=function(m,w,h,t,extra=null){
 if(!extra&&m.base31!==false&&!m.nodes31?.length&&!m.import30&&!m.strokes.length&&!Object.keys(m.effects30||{}).length){
  const key=w+','+h+','+m.defaultValue;
  if(flat63.has(key))return flat63.get(key);
  const a=new Uint8Array(w*h).fill(m.defaultValue);
  if(w*h<=3500000){if(flat63.size>=4)flat63.delete(flat63.keys().next().value);flat63.set(key,a)}
  return a
 }
 if(!extra&&Math.max(w,h)<=360){
  let proxy=auxMask63.get(m);
  if(!proxy){proxy={...m};auxMask63.set(m,proxy)}
  return origMask63(proxy,w,h,t)
 }
 return origMask63(m,w,h,t,extra)
};
const bases63=new WeakMap();
function monitorSource63(w,h){
 let basis63=bases63.get(preview);
 if(!basis63||basis63.w!==w||basis63.h!==h){
  const src=canvas(preview.width,preview.height),small=canvas(w,h),q=ctx2(small);
  ctx2(src).putImageData(preview,0,0);q.drawImage(src,0,0,w,h);
  basis63={w,h,raw:q.getImageData(0,0,w,h)};bases63.set(preview,basis63);
  src.width=small.width=1
 }
 return basis63.raw
}
function proxy63(frame,m,w,h,W,H){
 const pixels=frame.data.slice(),ref=new ImageData(monitorSource63(w,h).data.slice(),w,h);
 if(maskTarget29&&m&&maskView29!=='result'){
  const mask=rasterMask29(m,w,h,{sx:w/W,sy:h/H,tx:0,ty:0});
  for(let i=0,k=0;i<mask.length;i++,k+=4){
   const v=m.inverted?255-mask[i]:mask[i];
   if(maskView29==='mask')pixels[k]=pixels[k+1]=pixels[k+2]=v;
   else{const a=v*.42/255;pixels[k]=mix(pixels[k],255,a);pixels[k+1]=mix(pixels[k+1],25,a);pixels[k+2]=mix(pixels[k+2],25,a)}
  }
 }
 if(mode==='lb'&&base)applyPixels({...base,interpolation:params.interpolation||'linear'},ref.data);
 if(mode==='tb'&&target){
  const c=canvas(target.width,target.height),r=canvas(w,h);ctx2(c).putImageData(target,0,0);const q=ctx2(r);q.drawImage(c,0,0,w,h);ref.data.set(q.getImageData(0,0,w,h).data);c.width=r.width=1
 }
 window.present63(new ImageData(pixels,w,h),ref)
}

// Promote the fallback only after interaction settles. Never run this on a pointer event.
let proxyTicket68=0,proxyTimer68,lastProxy68='',promoted68=null;
function scheduleProxy68(W,H){
 const src=sourceBitmap25,rev=rev28,ticket=++proxyTicket68;
 clearTimeout(proxyTimer68);
 if(Math.max(W,H)<=256||maskTarget29)return;
 const key=[rev,mode,maskKey29(),sourceWidth25,sourceHeight25].join('-');
 if(lastProxy68===key&&promoted68?.src===src){window.present63(promoted68.after,promoted68.before);return}
 proxyTimer68=setTimeout(()=>{
  const idle=()=>{
   if(ticket!==proxyTicket68||src!==sourceBitmap25||rev!==rev28||busy||maskTarget29||window.viewportPointerCount30()||dragActive||compileRunning||!compiled||!preview||document.hidden)return;
   const s=Math.min(1,(spatial29()?768:1080)/Math.max(W,H)),w=Math.max(1,Math.round(W*s)),h=Math.max(1,Math.round(H*s));
   const c=canvas(w,h),g=ctx2(c);g.drawImage(src,0,0,w,h);const frame=g.getImageData(0,0,w,h);c.width=1;
   if(spatial29())frame37(frame.data,spatialWorking29,w,h,{sx:w/W,sy:h/H,tx:0,ty:0,asset36:maskKey29(),source35:src},true);
   else applyPixels(compiled,frame.data);
   const reference=monitorSource63(w,h);if(mode==='b'||mode==='ab'){promoted68={src,after:frame,before:reference};lastProxy68=key;window.present63(frame,reference)}else proxy63(frame,null,w,h,W,H)
  };
  if(window.requestIdleCallback)requestIdleCallback(idle,{timeout:600});else idle()
 },320)
}
