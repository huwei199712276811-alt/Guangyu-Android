// Independent general-purpose segmentation. Background alone is not a
// foreground occluder. Do not override protected features or object locks.
async function scene56(cache,source,W,H,w,h,guard,bg,anchor,ev,valid,note,infer){
 note.textContent='离线场景复检 · DeepLab';
 await tick38(); if(!valid())return;
 const model=await detector38('Scene56',valid);if(!valid())return;
 const labels=model.getLabels();
 if(labels.length!==21||labels[15]!=='person'||labels[16]!=='potted plant')throw Error('场景模型分类不匹配');
 const scale=257/Math.max(W,H),u=Math.max(1,Math.round(W*scale)),v=Math.max(1,Math.round(H*scale));
 const pic=canvas(u,v);ctx2(pic).drawImage(source,0,0,u,v);
 let res;
 try{
  res=infer('场景语义',()=>model.segment(pic));
  const m=res.confidenceMasks;
  if(m?.length!==21||m.some(a=>a.width!==u||a.height!==v))throw Error('场景尺寸不符');
  const obj=new Float32Array(u*v),person=m[15].getAsFloat32Array();
  for(let k=1;k<21;k++)if(k!==15){
   const a=m[k].getAsFloat32Array();
   for(let j=0;j<obj.length;j++)obj[j]=Math.max(obj[j],a[j]);
  }
  let blocked=0,protectedPixels=0,objects=0;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const j=Math.floor((x+.5)*u/w)+u*Math.floor((y+.5)*v/h);
   if(obj[j]>.72)objects++;
   if(guard[i]>=224||anchor[i]>=170||bg[i]>=210)continue;
   const a=ev.weightA[i]>.12?ev.bgA[i]/ev.weightA[i]:-1;
   const b=ev.weightB[i]>.12?ev.bgB[i]/ev.weightB[i]:-1;
   if(a<0||b<0)continue;
   if(person[j]>.94&&guard[i]>0&&bg[i]<70&&Math.min(a,b)<.4){
    guard[i]=Math.round(guard[i]*.55);protectedPixels++;
   }else if(obj[j]>.80&&person[j]<.1&&Math.min(a,b)>.45&&Math.max(a,b)>.76){
    const next=Math.round(185*obj[j]*Math.max(a,b));
    if(next>guard[i]){guard[i]=next;blocked++}
   }
  }
  return {blocked,protectedPixels,objects};
 }finally{res?.close();pic.width=1}
}
