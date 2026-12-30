// Process in source coordinates. The destination has one rolling MCU-aligned band.
// Geometry, turn and layer order are frozen before asynchronous IO starts.
let job347=0;
function check347(ticket){
 if(ticket!==job347||run!==ticketRun347)throw Error('处理已取消，拍摄原片仍在记录中')
}
let ticketRun347=0;
async function compose347(ls,geom,spec,id,consume){
 if(consume&&id)throw Error('统计与存储不能同时提交');
 const ticket=++job347;ticketRun347=run;
 const [sourceW,sourceH]=geom.output,indices=geom.order;
 const border=consume?null:spec.frame349,box=border68(sourceW,sourceH,border),{w,h}=box;
 if(!(w>0&&h>0&&w*h<=128000000&&Math.max(w,h)<=32768))throw Error('尺寸超出条带编码范围，原片保留');
 const writer=consume?null:writer347(w,h),canvasOut=canvas(w,1),source=canvas(1,1);
 let step=Math.min(256,Math.floor(65535/Math.ceil(w/8))*8);
 const jobs=indices.map(i=>{
  const l=ls[i],{dst:[left,top,dw,dh],uv:[u,v,uw,vh]}=geom.composition[i];
  const x=left+box.x,y=top+box.y,W=l.width,H=l.height,kx=dw/(W*uw),ky=dh/(H*vh),ox=x-u*W*kx,oy=y-v*H*ky;
  const fx=spatial(l).v,halo=(fx[13]?64:fx[15]?1:0)+Math.ceil(3/Math.min(1,ky));
  if(!Number.isFinite(kx+ky+ox+oy)||kx<=0||ky<=0)throw Error('构图尺寸不匹配');
  step=Math.min(step,(4100000/W-2*halo-2)*ky);
  return {i,l,x,y,dw,dh,W,H,kx,ky,ox,oy,fx,halo,table:lut(l)}
 });
 step=Math.floor(step/16)*16;
 if(!(step>0))throw Error('缩放比例超出条带内存预算，请调整布局');
 const stop=el('button',deck,'abort347',consume?'取消统计':'取消合成');stop.onclick=()=>job347++;
 let started=false;
 const save=(chunk,w,h)=>{if(!N()?.merge347?.(id,chunk,w,h))throw Error('合成存储失败，请检查可用空间')};
 async function push(file){
  for(let p=0;p<file.size;p+=98304){
   const raw=new Uint8Array(await file.slice(p,p+98304).arrayBuffer());let str='';
   for(let n=0;n<raw.length;n+=8192)str+=String.fromCharCode(...raw.subarray(n,n+8192));
   check347(ticket);save(btoa(str),0,0)
  }
 }
 try{
 if(id){save('',-2,0);started=true}
 for(let offset=0;offset<h;offset+=step){
  check347(ticket);
  const n=canvasOut.height=Math.min(step,h-offset),g=ctx2(canvasOut);
  g.fillStyle='#07080a';g.fillRect(0,0,w,n);g.imageSmoothingQuality='high';
  for(const {i,l,x,y,dw,dh,W,H,kx,ky,ox,oy,fx,halo,table} of jobs){
   if(y>=offset+n||y+dh<=offset)continue;
   const start=Math.max(0,Math.floor((Math.max(offset,y)-oy)/ky)-halo);
   const end=Math.min(H,Math.ceil((Math.min(offset+n,y+dh)-oy)/ky)+halo),count=end-start;
   if(count<1)continue;
   source.width=W;source.height=count;let t=ctx2(source),im;
   if(l.region347){
    const r=await fetch(url(l.region347,names347[l.index]+'_'+start+'_'+count+'.png'),{cache:'no-store'});
    if(!r.ok)throw Error('分区解码失败，请从记录重试');im=await createImageBitmap(await r.blob());
   }else if(l.missingTurn){
    im=await createImageBitmap(l.file,startFor347(l,start,end),0,count,W);
    t.translate(W/2,count/2);t.rotate(l.missingTurn*Math.PI/180);t.translate(-count/2,-W/2)
   }else im=await createImageBitmap(l.file,0,start,W,count,{imageOrientation:'from-image'});
   t.drawImage(im,0,0);im.close();check347(ticket);
   const image=t.getImageData(0,0,W,count);
   grade347(l,table,image.data);
   if(fx.slice(12,16).some(Boolean))texture37(image.data,W,count,fx,{sx:1,sy:1,tx:0,ty:-start},{width:W,height:H});
   t.putImageData(image,0,0);
   const inset=spec.mode==='pip'&&indices[0]!==i;
   g.save();g.translate(0,-offset);g.beginPath();
   if(inset&&g.roundRect)g.roundRect(x,y,dw,dh,spec.radius*Math.min(dw,dh));else g.rect(x,y,dw,dh);
   g.clip();if(inset)g.globalAlpha=spec.alpha;
   if(l.mirror){g.translate(2*x+dw,0);g.scale(-1,1)}
   g.drawImage(source,ox,oy+start*ky,W*kx,count*ky);
   if(inset&&spec.border){g.strokeStyle='white';g.lineWidth=2*spec.border*Math.min(dw,dh);g.stroke()}
   g.restore()
  }
  if(box.enabled){g.save();g.translate(0,-offset);stamp68(g,box,sourceW,sourceH,border,'');g.restore()}
  if(consume)consume(g.getImageData(0,0,w,n).data,offset,n);
  else writer.add(new Uint8Array(await (await png(canvasOut,'image/jpeg',.98)).arrayBuffer()));
  if(id){const slice=writer.drain();await push(offset?slice:await tag346(slice))}
  msg((consume?'成片统计 ':'条带合成 ')+w+' × '+h+' · '+Math.round((offset+n)*100/h)+'%');
  await new Promise(r=>setTimeout(r,0))
 }
 check347(ticket);
 if(consume)return;
 if(id){
  await push(writer.finish());check347(ticket);save('',w,h);started=false;return
 }
 const file=new File([await tag346(writer.finish())],'光屿-合成-'+Date.now()+'.jpg',{type:'image/jpeg'});
 check347(ticket);return file
 }finally{if(started)N()?.merge347?.(id,'',-1,0);canvasOut.width=source.width=1;stop.remove()}
}
function startFor347(l,start,end){return l.missingTurn===90?start:l.height-end}
async function saved347(d){
 const t=run;
 let detail='';
 try{
  if(d.complete&&d.recipe?.geometry&&N()?.merge347&&((d.count>1&&d.recipe.layout.mode!=='separate')||(d.count===1&&(d.recipe.live354||d.recipe.layout.aspect||d.recipe.lanes[0].mirror||effects347(d.recipe.lanes[0])||border68(...d.recipe.geometry.output,d.recipe.layout.frame349).enabled)))){
   const ls=d.recipe.lanes;
   for(let i=0;i<ls.length;i++){
    const l=ls[i],m=d[names347[i]],raw=l.size.split('x').map(Number);
    l.index=i;l.width=m.width;l.height=m.height;
    if(m.shotTurn%180&&raw[0]!==raw[1]&&(l.width>l.height)===(raw[0]>raw[1])&&!(m.exifOrientation>1))l.missingTurn=m.shotTurn;
    if(m.exifOrientation>=5||l.missingTurn)[l.width,l.height]=[l.height,l.width];
    if(l.width!==dims({...l,width:0})[0]||l.height!==dims({...l,width:0})[1])throw Error('拍摄方向与预览不一致，请在记录中重新构图');
    if(m.exifOrientation>1||l.missingTurn)l.file=await get(d.captureGroupId,m.jpeg);else l.region347=d.captureGroupId;
    if(t!==run)return;guardColor347(l,m)
   }
   await compose347(ls,d.recipe.geometry,d.recipe.layout,d.captureGroupId);detail=' · 已生成合成件'
  }
 }catch(e){detail=' · '+e.message+'，原片已保留'}
 if(t!==run)return;
 if(d.complete&&--left>0){send();return}
 left=0;waiting=false;render();const outcome=el('output',deck,'result347');outcome.textContent=(d.complete?'原片已保存':'未完整保存')+detail;setTimeout(()=>outcome.remove(),5400);msg((d.complete?'已保存':'组不完整，请重拍')+' · '+d.elapsedMs+' ms '+(d.deltaMs!=null?'间隔 '+d.deltaMs.toFixed(2)+' ms':d.sync||'')+detail+'　见拍摄记录')
}
function guardColor347(l,m){
 const physical=l.colorState?.cameraColorContext?.physicalCameraId;
 const why=l.rgb?'libraw_developed':m?.physical&&physical&&physical!==m.physical?'lens_changed':
    m?.decoderColorSpace&&!/srgb|iec61966/i.test(m.decoderColorSpace)?'other_source_space':'';
 if(l.colorState&&why)l.colorState={...l.colorState,confidence:0,hazeGate:0,wbResidual:[1,1,1],fallbackReason:why}
}
function snapshot347(){const output=outputSize();return {output,streams:lanes.map(l=>({id:key(l),turn:l.turn,source:dims(l),sensor:l.meta?.geometry,sourceCrop:crop350(l),mirrorPreview:l.mirrorPreview,mirrorOutput:l.mirror})),composition:geo(...output),order:order().slice()}}
async function return347(){
 if(!verifySetup350())return;
 if(!dual()&&outputSize().reduce((x,y)=>x*y)>36000000&&layout.aspect){
  if(group.merged347&&group.initial347===signature347())return addFiles([await get(group.captureGroupId,'merged.jpg')]);
  if(waiting||busy)return;waiting=true;
  try{const file=await compose347(cloneLanes347(),snapshot347(),clone(layout));await addFiles([file])}finally{waiting=false}
  return
 }
 if(!dual()&&(layout.aspect||cur().mirror))return commit(true);
 if(layout.frame349?.style&&layout.frame349.style!=='off'&&(!dual()||layout.mode!=='separate'))return commit(true);
 if(!dual()||layout.mode==='separate')return commit();
 if(group.merged347&&group.initial347===signature347())return addFiles([await get(group.captureGroupId,'merged.jpg')]);
 if(waiting||busy)return;waiting=true;
 try{
  const f=await compose347(cloneLanes347(),snapshot347(),clone(layout));
  await addFiles([f])
 }finally{waiting=false}
}
function cloneLanes347(){return lanes.map(l=>({...l,a:clone(l.a)}))}

function signature347(){return JSON.stringify([layout,lanes.map(l=>[l.a,l.fit,l.x,l.y,l.displayScale,l.mirror])])}
