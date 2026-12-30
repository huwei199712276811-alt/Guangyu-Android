// Use positive taps from separate portrait anchors. Keep instance evidence
// comparative: a high response on both people provides no separation.
async function instances46(cache,small,valid,W,H,status,infer=(n,f)=>f()){
 if(cache.instance46||cache.faces.length<2)return;
 const w=small.width,h=small.height,src=ctx2(small).getImageData(0,0,w,h).data;
 const masks=[];
 try{
  const model=await detector38('InteractiveSegmenter',valid);
  for(const [i,f] of cache.faces.entries()){
   if(!valid())return;
   status.textContent='正在分离人物 '+(i+1)+' / '+cache.faces.length;
   await tick38();if(!valid())return;
   const x=clamp(f.cx/W,.01,.99),y=clamp((f.cy+f.span*.36)/H,.01,.99);
   const res=infer('人物分离',()=>model.segment(small,{keypoint:{x,y}}));
   try{
    const p=res.confidenceMasks[0];
    if(p.width!==w||p.height!==h)throw Error('人物选区尺寸不匹配');
    masks.push(Uint8ClampedArray.from(p.getAsFloat32Array(),v=>255*v))
   }finally{res.close()}
  }
 }catch(e){if(valid())free38();masks.length=0}
 if(!valid())return;
 cache.instance46=owners45(cache.faces,cache.planes,src,w,h,W,H,masks);
 cache.instance46.multi=masks.length===cache.faces.length;
 cache.instance46.proposals=masks
}
async function cutout46(m,photo,valid,note){
 const W=m.width,H=m.height;
 if(W*H>36000000)throw Error('透明导出限 3600 万像素，请先缩小照片');
 const dest=canvas(W,H),q=ctx2(dest),part=canvas(512,512),p=ctx2(part);
 try{
  for(let y=0;y<H;y+=512){
   if(!valid())return;
   note.textContent='透明 PNG · '+Math.floor(y*100/H)+'%';await tick38();
   if(!valid())return;
   for(let x=0;x<W;x+=512){
    const w=Math.min(512,W-x),h=Math.min(512,H-y);
    const a=rasterMask29(m,w,h,{tx:-x,ty:-y,sx:1,sy:1,source35:photo});
    p.clearRect(0,0,w,h);p.drawImage(photo,x,y,w,h,0,0,w,h);
    const im=p.getImageData(0,0,w,h);
    for(let i=0,j=3;i<a.length;i++,j+=4)im.data[j]*=a[i]/255;
    q.putImageData(im,x,y)
   }
  }
  const file=await png(dest,'image/png');
  if(!valid())return;
  if(!file||file.type!=='image/png'||await download(file,'LUT-Cutout-'+Date.now()+'.png')===false)throw Error('暂时无法保存透明 PNG');
  return true
 }finally{dest.width=part.width=1}
}
const auto46=button36('自动分区',()=>{if(!stroke29&&compact43&&maskTarget29)runAI36(0,true)});
auto46.id='auto46';$('view43').before(auto46);
