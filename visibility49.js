// V2.9.9: independent local non-person evidence. No new neural weights.
// Tile views retain their original-coordinate transform. High confidence
// local background votes must agree before removing an interior pixel.
function fuseVisibility49(base,skin,hair,rgba,w,h,ev){
 const N=w*h,guard=new Uint8ClampedArray(N),risk=new Uint8ClampedArray(N),q=new Int32Array(N),seen=new Uint8Array(N);let end=0;
 const {bgA,bgB,fgA,fgB,weightA,weightB}=ev;
 const evidence=i=>{
  const a=weightA[i]>.12?bgA[i]/weightA[i]:-1,b=weightB[i]>.12?bgB[i]/weightB[i]:-1;
  const fa=weightA[i]>.12?fgA[i]/weightA[i]:1,fb=weightB[i]>.12?fgB[i]/weightB[i]:1;
  return [a,b,fa,fb]
 };
 for(let i=0;i<N;i++){
  const [a,b,fa,fb]=evidence(i),both=a>=0&&b>=0,hi=Math.max(a,b),lo=Math.min(a,b),person=Math.min(fa,fb);
  const anchor=Math.max(skin[i],hair[i])/255;
  // A person-coloured texture alone cannot be a negative seed.
  if(base[i]>=210){seen[i]=1;q[end++]=i;continue}
  const agreement=both?soften38((lo-.53)/.30)*soften38((hi-.72)/.23):0;
  const conflict=soften38((anchor-.52)/.38);
  const strong=agreement*(1-conflict)*soften38((.55-person)/.40);
  // Strong local background agreement may still mean a front occluder even
  // when one crop leaks some person probability. Allow an override if both
  // scales see background, the local anchor is weak and the competing person
  // score is only moderate.
  const override=both&&anchor<122/255?soften38((hi-.88)/.10)*soften38((lo-.46)/.24)*(1-conflict)*soften38((.78-person)/.58):0;
  const edgeLike=base[i]>60&&hi>.78&&anchor<.55?soften38((hi-.78)/.2)*.55:0;
  risk[i]=255*Math.max(strong,override*.92,edgeLike);
 }
 // Connected negative evidence is allowed into an erroneously filled
 // silhouette. Interior negative islands need stronger two-view agreement.
 for(let k=0;k<end;k++){
  const i=q[k],x=i%w,y=i/w|0;
  for(const j of [x?i-1:-1,x+1<w?i+1:-1,y?i-w:-1,y+1<h?i+w:-1]){
   if(j<0||seen[j]||risk[j]<80)continue;
   seen[j]=1;q[end++]=j;
  }
 }
 for(let i=0;i<N;i++){
  if(base[i]>=210)continue;
  const strength=risk[i]/255;
  if(seen[i])guard[i]=255*soften38((strength-.19)/.59);
  else if(strength>.74)guard[i]=255*soften38((strength-.64)/.30);
 }
 // Narrow interruptions: only extend a negative line between two actual
 // background/occluder seeds if the local colour and cross-ridge agree.
 // This is not a green-colour threshold; patterned clothes alone cannot seed.
 const prior=guard.slice(),Y=new Float32Array(N);
 for(let i=0,j=0;i<N;i++,j+=4)Y[i]=(rgba[j]+2*rgba[j+1]+rgba[j+2])*.25;
 for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){
  const i=x+y*w;if(base[i]>180||prior[i]>180||Math.max(skin[i],hair[i])>155||risk[i]<45)continue;
  const p=4*i;let best=0;
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
   const a=i+2*(dx+dy*w),b=i-2*(dx+dy*w),c=i+2*(-dy+dx*w),d=i-2*(-dy+dx*w);
   if(Math.max(base[a],prior[a])<180||Math.max(base[b],prior[b])<180)continue;
   const color=j=>Math.abs(rgba[4*j]-rgba[p])+Math.abs(rgba[4*j+1]-rgba[p+1])+Math.abs(rgba[4*j+2]-rgba[p+2]);
   const diff=Math.max(color(a),color(b)),u=Y[c]-Y[i],v=Y[d]-Y[i];
   if(diff>72||u*v<=0)continue;
   best=Math.max(best,soften38((72-diff)/50)*soften38((Math.min(Math.abs(u),Math.abs(v))-5)/24));
  }
  if(best)guard[i]=Math.max(guard[i],Math.round(232*best*risk[i]/255));
 }
 return guard
}
async function visibility49(cache,source,W,H,w,h,valid,note,infer){
 const N=w*h,ev={};for(const k of ['bgA','bgB','fgA','fgB','weightA','weightB'])ev[k]=new Float32Array(N);
 const sw=cache.sw48,sh=cache.sh48,base=cache.focus47?.bg||cache.planes[0];
 const quick57=quality57()==='fast',tiles=[];
 // Two overlapping scales, and targeted tighter views of the people.
 for(const [group,grid,fraction] of (quick57?[['A',2,.66],['B',2,.52]]:[['A',2,.66],['B',3,.43]])){
  for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){
   const rw=Math.min(W,Math.round(W*fraction)),rh=Math.min(H,Math.round(H*fraction));
   const L=Math.round((W-rw)*x/(grid-1)),T=Math.round((H-rh)*y/(grid-1));
   let n=0,fg=0;
   for(let iy=Math.ceil(T*sh/H);iy<Math.min(sh,Math.floor((T+rh)*sh/H));iy+=5)
    for(let ix=Math.ceil(L*sw/W);ix<Math.min(sw,Math.floor((L+rw)*sw/W));ix+=5){n++;fg+=base[ix+iy*sw]<165}
   if(n&&fg/n>.015)tiles.push({group,L,T,rw,rh})
  }
 }
 // Extra crop for each detected person, focused below head where objects
 // frequently intersect arms/clothing. Group B is one scale, not extra votes.
 for(const f of (cache.faces||[]).slice(0,4)){
  const rw=Math.min(W,Math.max(Math.round(W*.17),Math.round(f.span*5.5))),rh=Math.min(H,Math.max(Math.round(H*.22),Math.round(f.span*6.8)));
  const L=clamp(Math.round(f.cx-rw*.5),0,W-rw),T=clamp(Math.round(f.cy+f.span*1.9-rh*.5),0,H-rh);
  if(!tiles.some(a=>a.group==='B'&&Math.abs(a.L-L)+Math.abs(a.T-T)<rw*.13&&Math.abs(a.rw-rw)<rw*.2))tiles.push({group:'B',L,T,rw,rh})
 }
 const model=await detector38('ImageSegmenter',valid);if(!valid())return;
 let done=0;
 const queue52=quick57?tiles.slice(0,8):tiles.slice(0,17);let extra52=0,thin53=0;
 for(let idx52=0;idx52<queue52.length;idx52++){
  const {group,L,T,rw,rh}=queue52[idx52];
  if(!valid())return;
  note.textContent='遮挡复检 · 原图多尺度 '+(++done)+' / '+queue52.length;
  await tick38();if(!valid())return;
  const s=512/Math.max(rw,rh),tw=Math.max(1,Math.round(rw*s)),th=Math.max(1,Math.round(rh*s)),pic=canvas(tw,th);
  ctx2(pic).drawImage(source,L,T,rw,rh,0,0,tw,th);
  const res=infer('遮挡局部 '+group,()=>model.segment(pic));
  try{
   const m=res.confidenceMasks;if(m?.length!==6||m[0].width!==tw||m[0].height!==th)throw Error('遮挡分块输出尺寸错误');
   const bg=m[0].getAsFloat32Array(),person=[1,2,3,4,5].map(i=>m[i].getAsFloat32Array());
   for(let y=Math.max(0,Math.floor(T*h/H));y<Math.min(h,Math.ceil((T+rh)*h/H));y++)for(let x=Math.max(0,Math.floor(L*w/W));x<Math.min(w,Math.ceil((L+rw)*w/W));x++){
    const u=((x+.5)*W/w-L)/rw,v=((y+.5)*H/h-T)/rh;if(u<0||u>=1||v<0||v>=1)continue;
    const weight=soften38(Math.min(L?u:1,T?v:1,L+rw<W?1-u:1,T+rh<H?1-v:1)*9);if(weight<.01)continue;
    const j=Math.floor(u*tw)+Math.floor(v*th)*tw,i=x+y*w;
    const f=Math.max(person[0][j],person[1][j],person[2][j],person[3][j],person[4][j]);
    ev['bg'+group][i]+=bg[j]*weight;ev['fg'+group][i]+=f*weight;ev['weight'+group][i]+=weight;
   }
  }finally{res.close();pic.width=1}
  if(!quick57&&idx52===Math.min(17,tiles.length)-1){const b=read40(plane40(base,sw,sh),0,0,sw,sh,w,h);const extra=conflictTiles52(ev,b,w,h,W,H);extra52=extra.length;queue52.push(...extra);const fine=thinTiles53(source,ev,b,w,h,W,H);thin53=fine.length;queue52.push(...fine)}
 }
 if(!valid())return;
 const exp=p=>read40(plane40(p,sw,sh),0,0,sw,sh,w,h),rgba=ctx2(canvas(w,h));
 rgba.drawImage(source,0,0,w,h);
 const bg=exp(base),skin=exp(cache.focus47?.face||cache.planes[3]),hair=exp(cache.focus47?.hair||cache.planes[1]);
 const body=exp(cache.focus47?.parts?.[2]||cache.planes[2]);for(let i=0;i<N;i++)skin[i]=Math.max(skin[i],body[i]);
 const guard=fuseVisibility49(bg,skin,hair,rgba.getImageData(0,0,w,h).data,w,h,ev);rgba.canvas.width=1;
 let learn=null;const adapter=adapter51();if(adapter){const c=canvas(sw,sh),g=ctx2(c);g.drawImage(source,0,0,sw,sh);learn=exp(adapterEvidence51(g.getImageData(0,0,sw,sh).data,sw,sh,adapter));c.width=1;}
 const anchor=Uint8Array.from(skin,(v,i)=>Math.max(v,hair[i]));
 let objects={calls:0,accepted:0,locked:0},degraded=false;
 try{objects=await objectOcclusion50(cache,source,W,H,w,h,bg,anchor,guard,valid,note,infer,learn)}catch(e){degraded=true;console.warn('独立遮挡物复检降级',e.message);free38()}
 if(!valid())return;
 const arbitration52=resolveOwnership52(guard,bg,anchor,ev,learn,objects.evidence52);delete objects.evidence52;
 let scene=null;
 if(localStorage.getItem('skipScene56')!=='1'){
  try{scene=await scene56(cache,source,W,H,w,h,guard,bg,anchor,ev,valid,note,infer)}
  catch(e){scene={failed:true};console.warn('场景模型降级',e.message);free38()}
  if(!valid())return;
 }
 const extra57=!quick57&&cache.mobile57?.evidence?fuse54(guard,anchor,ev,cache.mobile57.evidence,w,h):null;
 let filter58=null;
 if(!quick57&&cache.mobile57?.local58){
  note.textContent='逐像素检查遮挡交界';
  const c=canvas(w,h),g=ctx2(c);g.drawImage(source,0,0,w,h);
  filter58=await correct58(guard,bg,anchor,ev,cache.mobile57,g.getImageData(0,0,w,h).data,w,h,valid);c.width=1;
  if(!valid())return
 }
 const locked=guard.reduce((n,v)=>n+(v>=hardVisibility50),0);
 cache.visibility49={filter58,scene,guard,extra57,locked,lock50:encodeLock50(guard,w,h),tiles:done,extra52,thin53,arbitration52,objects,degraded,adapterActive:!!learn,removed:guard.reduce((n,v)=>n+v/255,0)};
}
// Exact paired-mask transform, independent of the presentation tab.
function pairedAlpha49(alpha,invert){return invert?Uint8ClampedArray.from(alpha,v=>255-v):alpha}
