// SDR output codes. An endpoint is evidence of a risk, not proof of
// sensor clipping. The auxiliary canvas never enters any output pipeline.
function category47(r,g,b,T){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b);
 if(lo>=T)return 1;
 if(hi<=255-T)return 2;
 return hi>=T||lo<=255-T?3:0
}
function correct47(d,original,q,opts){
 const T=opts.limit,knee=T-20,shadow=255-T;
 for(let j=0,i=0;i<d.length;i+=4,j++){
  if(!d[i+3])continue;
  const a=q.opacity*(q.mask?1-q.density*(q.inverted?q.mask[j]/255:1-q.mask[j]/255):1);
  if(!a)continue;
  const r=d[i],g=d[i+1],b=d[i+2],low=Math.min(r,g,b),high=Math.max(r,g,b);
  if(high<=T-62&&low>=shadow+10)continue;
  const y=.2126*r+.7152*g+.0722*b;
  // Roll off white with a short transition. A bounded portion of the
  // pre-grade luminance preserves variations when a LUT has flattened them.
  const w=soften38((low-knee)/20);
  const pre=.2126*original[i]+.7152*original[i+1]+.0722*original[i+2];
  const rise=Math.max(0,y-(T-62)),muted=soften38((low-(T-102))/90);
  const amount=opts.high*.01*muted,extra=soften38((y-pre-3)/58);
  const lift=amount*rise*rise/384*(1+.56*extra);
  // Contract chroma about SDR luma and gently move the neutral axis
  // for endpoint colours close to white or black.
  const top=soften38((high-knee)/20)*(1-w),bot=soften38((shadow+10-low)/10)*soften38((high-shadow)/14);
  const c=opts.color*.01,fade=c*Math.max(top,bot)*.22;
  // Bound the remaining channel excursion without pushing another
  // channel past the opposite endpoint.
  const shoulder=top*(high-knee)*.69,foot=bot*(shadow+10-low)*.76;
  const shift=c*(Math.max(0,foot-(y-low)*.20*bot)-Math.max(0,shoulder-(high-y)*.18*top))-lift;
  const move=clamp(shift,-low-(y-low)*fade,255-high+(high-y)*fade);
  // Reintroduce colour and texture that survived in the imported pixel.
  // Do not invent texture on an already flat or transparent input.
  const recover=original[i+3]?amount*.29*extra*soften38(rise/60):0;
  for(let k=i;k<i+3;k++){
   const v=d[k],compressed=v+(y-v)*fade+move;
   const fromSource=compressed+clamp(original[k]-pre-(v-y),-32,32)-Math.min(16,(y-pre)*.18);
   d[k]=mix(v,mix(compressed,Math.min(compressed+5,fromSource),recover),a)
  }
 }
}
const oldRead47=unpackProject;
unpackProject=async function(file){
 const record=await oldRead47(file);
 for(const l of record.stack28||[])if(l.repair47!==undefined){
  const p=l.repair47;
  if(!p||!l.onlyAsset36||![245,255].includes(p.limit)||![p.high,p.color].every(v=>Number.isInteger(v)&&v>=0&&v<=100))throw Error('曝光修复层数据无效')
 }
 return record
};
let idle47,limit47=255;
const marks47=$('marks47'),strip47=$('strip47');
const palette47=[[0,0,0],[255,55,87],[64,165,255],[255,184,18]],visible47=[false,true,false,true];
function hide47(){clearTimeout(idle47);marks47.hidden=true}
window.hide47=hide47;
function syncSplit47(){
 marks47.style.clipPath=mode==='b'?'none':mode==='a'?'inset(0 0 0 100%)':'inset(0 0 0 '+(+$('split').value)+'%)'
}
window.syncSplit47=syncSplit47;
function scan47(){
 if(strip47.hidden||tray40.hidden||!sourceBitmap25||maskTarget29||mode==='a'||!window.viewportIsHQ46()||window.viewportPointerCount30())return hide47();
 const c=$('after'),w=c.width,h=c.height;
 if(!w||!h)return;
 const rect=c.getBoundingClientRect(),stage=tray40.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const area=window.area47;if(!area)return;
 if(marks47.width!==w||marks47.height!==h){marks47.width=w;marks47.height=h}
 const g=marks47.getContext('2d',{willReadFrequently:true});
 g.clearRect(0,0,w,h);g.drawImage(c,0,0);
 const image=g.getImageData(0,0,w,h),d=image.data,hits=[0,0,0,0],stride=Math.max(5,Math.round(7*w/rect.width));
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const v=d[i+3]>127&&x+.5>=area[0]&&y+.5>=area[1]&&x+.5<area[2]&&y+.5<area[3]?category47(d[i],d[i+1],d[i+2],limit47):0;
  if(!visible47[v]){d[i+3]=0;continue}
  hits[v]++;
  const rgb=palette47[v];
  d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=(x+(v===3?h-y:y))%stride<stride*.44?232:96
 }
 g.putImageData(image,0,0);
 Object.assign(marks47.style,{width:rect.width+'px',height:rect.height+'px',left:(rect.left-stage.left)+'px',top:(rect.top-stage.top)+'px'});
 syncSplit47();marks47.hidden=false;marks47.dataset.hits=hits.join(',');
 const hit=hits.some(Boolean);
 $('heal47').textContent=stack28?.some(l=>l.repair47&&l.onlyAsset36===maskKey29())?'调整修复':'自动修复';
 $('flag40').textContent=hit?(limit47===255?'触边范围':'临界范围'):'视野内未提示';
 $('scope40').classList.toggle('warn40',hit)
}
window.warnFrame47=area=>{
 window.area47=area;window.channelsFrame58?.();
 if(strip47.hidden)return;
 hide47();idle47=setTimeout(scan47,dragActive?96:32)
};
function paintKeys47(){
 for(const k of [1,2,3])$('key47'+k).setAttribute('aria-pressed',String(visible47[k]));
 $('limit47').textContent=limit47===255?'端点':'临界';
 $('limit47').setAttribute('aria-pressed',String(limit47===245))
}
for(const k of [1,2,3])$('key47'+k).onclick=()=>{
 visible47[k]=!visible47[k];if(!visible47.some(Boolean))visible47[k]=true;
 paintKeys47();scan47()
};
$('limit47').onclick=()=>{limit47=limit47===255?245:255;paintKeys47();scan47();toast(limit47===255?'端点 · 0 或 255':'临界 ≤10 或 ≥245')};
$('scope40').onclick=()=>{
 const open=strip47.hidden;close40();
 if(!open)return;
 if(maskTarget29)return toast('请先完成蒙版绘制');
 if(mode==='a')return toast('请先切回调色画面');
 strip47.hidden=false;$('scope40').setAttribute('aria-expanded','true');
 paintKeys47();scan47();if(marks47.hidden)renderImage()
};
// Replace the nested records rather than mutating a prior undo snapshot.
// The file reference stays stable; the paste identity invalidates prefix69.
function cameraRepair348(l){
 const cam=l?.paste69?.cam344;
 return cam?.pipeline348===1&&cam.lane.a.repair347?cam:null
}
function getRepair348(l){return cameraRepair348(l)?.lane.a.repair347||l?.repair47}
function editRepair348(l,delta,bypass=false){
 const cam=cameraRepair348(l);
 if(!cam){l.repair47={...l.repair47,...delta};return}
 const {lane}=cam;
 const a={...lane.a,repair347:{...lane.a.repair347,...delta}};
 l.paste69={...l.paste69,cam344:{...cam,bypassed348:bypass,lane:{...lane,a}}}
}
const switchRepair348=document.createElement('button');
switchRepair348.id='switchRepair348';switchRepair348.hidden=true;
$('repairControls47').prepend(switchRepair348);
switchRepair348.onclick=()=>{
 const l=current28(),cam=cameraRepair348(l);
 if(cam)mutate28(()=>editRepair348(l,{},!cam.bypassed348))
};
function meter47(){
 const l=current28(),opt=getRepair348(l),cam=cameraRepair348(l);
 switchRepair348.hidden=!cam;
 if(cam){
  switchRepair348.textContent=cam.bypassed348?'恢复本路修复':'暂停本路修复';
  switchRepair348.setAttribute('aria-pressed',String(!cam.bypassed348))
 }
 for(const key of ['range47','high47','color47'])$(key).disabled=!!cam?.bypassed348;
 $('repairControls47').hidden=!opt;
 if(!opt)return;
 for(const k of ['high','color']){
  $(k+'47').value=opt[k];$(k+'Pct47').textContent=opt[k]+'%'
 }
 $('range47').textContent=opt.limit===255?'端点':'临界'
}
for(const k of ['high','color']){
 const bar=$(k+'47');let editing=false;
 bar.oninput=()=>{
  const l=current28();if(!getRepair348(l)||busy)return;
  if(!editing){stash28();checkpoint();editing=true;beginDrag()}
  editRepair348(l,{[k]:+bar.value});$(k+'Pct47').textContent=bar.value+'%';renderImage()
 };
 bar.onchange=bar.onpointercancel=bar.onblur=()=>{if(editing){editing=false;endDrag();paint28();renderImage()}}
}
$('range47').onclick=()=>{
 if(getRepair348(current28()))mutate28(()=>{const l=current28();editRepair348(l,{limit:getRepair348(l).limit===255?245:255})})
};
$('heal47').onclick=()=>{
 if(!sourceBitmap25||busy||maskTarget29||compileRunning||compileDirty)return toast('请等待画面更新');
 const id=maskKey29();
 if(!id||pairs[active]?.s!==window.loadedPhoto33)return;
 const activeLayer=current28();
 const found=activeLayer?.onlyAsset36===id&&cameraRepair348(activeLayer)?activeLayer:stack28?.slice().reverse().find(l=>l.repair47&&l.onlyAsset36===id);
 if(!found&&stack28?.length>=128)return toast('图层已满');
 if(!found&&!visible47[1]&&!visible47[3])return toast('请开启高光或通道 · 暗部仅提示');
 if(found){
  stash28();load28(found);close40();$('layers40').click();toast('已定位现有修复层');return
 }
 mutate28(()=>{
  const l=blank28('adjustment');l.name='高光与通道修复';l.onlyAsset36=id;
  l.masks29={[id]:newMask29(255)};
  l.repair47={limit:limit47,high:visible47[1]?75:0,color:visible47[3]?70:0};
  stack28.push(l);load28(l)
 });
 toast('已添加可调修复层')
};
