// Smart Selection 3.0-A: visibility constraints and independent object prompts.
// Not a depth estimator: prompts generate observed non-person candidates.
const hardVisibility50=224;
function capVisibility50(alpha,guard){return Math.min(alpha,guard>=hardVisibility50?0:255-guard)}
function applyCap50(alpha,guard){for(let i=0;i<alpha.length;i++)alpha[i]=capVisibility50(alpha[i],guard[i]);return alpha}
// Canonical person alpha is used for both person and non-person.
function personPair50(alpha,guard,invert=false){const v=capVisibility50(alpha,guard);return invert?255-v:v}
function encodeLock50(guard,w,h){
 const a=[];for(let i=0;i<guard.length;i+=8192)a.push(String.fromCharCode(...guard.subarray(i,i+8192)));
 return {w,h,gray:btoa(a.join(''))}
}
function validateLock50(l){
 if(!l||!Number.isInteger(l.w)||!Number.isInteger(l.h)||l.w<1||l.h<1||Math.max(l.w,l.h)>1024||l.w*l.h>1048576||typeof l.gray!=='string'||l.gray.length!==4*Math.ceil(l.w*l.h/3)||atob(l.gray).length!==l.w*l.h)throw Error('遮挡约束数据无效')
}
const lockCache50=new WeakMap();
function lockArray50(l){let a=lockCache50.get(l);if(!a){a=Uint8Array.from(atob(l.gray),c=>c.charCodeAt(0));lockCache50.set(l,a)}return a}
// Pixel-centre mapping shared by preview and native-resolution output. A hard
// lock is never interpolated into a positive selection. Soft lock is bilinear.
function sampleLock50(a,w,h,u,v){
 if(u<0||v<0||u>=1||v>=1)return 255;
 const ix=Math.min(w-1,Math.floor(u*w)),iy=Math.min(h-1,Math.floor(v*h)),nearest=a[iy*w+ix];
 if(nearest>=hardVisibility50)return 255;
 const X=clamp(u*w-.5,0,w-1),Y=clamp(v*h-.5,0,h-1),x=Math.floor(X),y=Math.floor(Y),x1=Math.min(w-1,x+1),y1=Math.min(h-1,y+1),fx=X-x,fy=Y-y;
 const s=(a[y*w+x]*(1-fx)+a[y*w+x1]*fx)*(1-fy)+(a[y1*w+x]*(1-fx)+a[y1*w+x1]*fx)*fy;
 return Math.min(hardVisibility50-1,Math.round(s))
}
function enforceTile50(alpha,w,h,W,H,t,l){
 const a=lockArray50(l),sx=W*t.sx,sy=H*t.sy;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)alpha[i]=capVisibility50(alpha[i],sampleLock50(a,l.w,l.h,(x+.5-t.tx)/sx,(y+.5-t.ty)/sy));
 return alpha
}
// Seed selection: high-confidence visible non-person, near a candidate-person
// boundary. Rank coarse bins independently, and diversify spatially. No hue rules.
function seeds50(bg,guard,w,h,limit=12){
 const step=Math.max(5,Math.round(Math.max(w,h)/90)),r=step*3,points=[];
 for(let y=step;y<h-step;y+=step)for(let x=step;x<w-step;x+=step){
  const i=y*w+x;if(bg[i]<224&&guard[i]<224)continue;
  let near=0,dist=Infinity;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])for(let s=step;s<=r*2;s+=step){
   const u=x+dx*s,v=y+dy*s;if(u<0||v<0||u>=w||v>=h)break;
   const j=v*w+u;if(bg[j]<105&&guard[j]<120){near++;dist=Math.min(dist,s);break}
  }
  if(near)points.push({x,y,score:near*2+Math.max(bg[i],guard[i])/255-dist/(r*3)})
 }
 points.sort((a,b)=>b.score-a.score);const out=[],sep=Math.max(step*4,Math.max(w,h)*.045);
 for(const p of points){if(out.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=sep)){out.push(p);if(out.length>=limit)break}}
 return out
}
// A point-prompt mask is NOT itself evidence that the object is in front.
// Accept a seed-connected component only when it crosses an observed candidate
// person boundary and has substantial visible non-person support. Protect
// skin/hair and positive person proposals. Large background blobs are rejected.
function negativeObject50(mask,bg,anchor,positive,w,h,sx,sy,learn=null){
 if(learn&&learn[sy*w+sx]>=225)return negativeLearn51(mask,bg,anchor,positive,learn,w,h,sx,sy);
 const N=w*h,seed=sy*w+sx;if(mask[seed]<165||bg[seed]<190)return null;
 const seen=new Uint8Array(N),q=new Int32Array(N);let n=1,ext=0,inside=0,conflict=0;
 q[0]=seed;seen[seed]=1;
 for(let k=0;k<n;k++){
  const i=q[k],x=i%w,y=i/w|0;
  if(bg[i]>=190)ext++;if(bg[i]<150)inside++;
  if(bg[i]<150&&(anchor[i]>176||positive[i]>210))conflict++;
  for(const j of [x?i-1:-1,x+1<w?i+1:-1,y?i-w:-1,y+1<h?i+w:-1])if(j>=0&&!seen[j]&&mask[j]>=160){seen[j]=1;q[n++]=j}
 }
 if(n<5||n>N*.48||inside<3||ext/n<.30||inside/n>.70||conflict/Math.max(1,inside)>.28)return null;
 const out=new Uint8Array(N);
 for(let k=0;k<n;k++){
  const i=q[k];if(bg[i]>=224||anchor[i]>176||positive[i]>210)continue;
  out[i]=Math.round(mask[i]*soften38((176-anchor[i])/100)*soften38((210-positive[i])/115))
 }
 return out
}
function mergeObject50(guard,first,votes,bg,anchor){
 let locked=0;for(let i=0;i<guard.length;i++){
  if(anchor[i]>176)continue;
  // Two distinct prompts on the object, or one + independent semantic evidence.
  const a=first[i],support=votes[i]>=2||bg[i]>=165||guard[i]>=95;
  if(a>0&&support)guard[i]=Math.max(guard[i],a>=215?255:a);
  else if(a>0)guard[i]=Math.max(guard[i],Math.round(a*.45));
  if(guard[i]>=hardVisibility50)locked++
 }return locked
}
async function objectOcclusion50(cache,source,W,H,w,h,bg,anchor,guard,valid,note,infer,learn=null){
 const seeds=seeds50(bg,guard,w,h,quality57()==='fast'?(learn?2:4):learn?8:12).concat(learn?learnSeeds51(bg,guard,anchor,learn,w,h,quality57()==='fast'?2:8):[]),N=w*h,first=new Uint8Array(N),votes=new Uint8Array(N),positive=new Uint8Array(N);
 if(quality57()==='fast')seeds.splice(4);
 // Existing person point proposals are positive vetoes, not negative evidence.
 if(cache.instance46?.proposals?.length){
  for(const p of cache.instance46.proposals){const a=read40(plane40(p,cache.sw48,cache.sh48),0,0,cache.sw48,cache.sh48,w,h);for(let i=0;i<N;i++)positive[i]=Math.max(positive[i],a[i])}
 }
 if(!seeds.length)return {calls:0,accepted:0,locked:0};
 const model=await detector38('InteractiveSegmenter',valid);if(!valid()||!model)return {calls:0,accepted:0,locked:0};
 let calls=0,accepted=0;
 for(const seed of seeds){
  if(!valid())break;
  note.textContent='独立物体遮挡复检 '+(calls+1)+' / '+seeds.length;await tick38();if(!valid())break;
  // Crop around candidate with source-coordinate mapping, giving a finer view
  // than the global image. The prompt is anchored in known background.
  const rw=Math.min(W,Math.round(W*.40)),rh=Math.min(H,Math.round(H*.50)),L=clamp(Math.round((seed.x+.5)*W/w-rw/2),0,W-rw),T=clamp(Math.round((seed.y+.5)*H/h-rh/2),0,H-rh);
  const k=512/Math.max(rw,rh),tw=Math.max(1,Math.round(rw*k)),th=Math.max(1,Math.round(rh*k)),pic=canvas(tw,th);ctx2(pic).drawImage(source,L,T,rw,rh,0,0,tw,th);
  let res;
  try{
   calls++;res=infer('独立遮挡物点选',()=>model.segment(pic,{keypoint:{x:clamp(((seed.x+.5)*W/w-L)/rw,.001,.999),y:clamp(((seed.y+.5)*H/h-T)/rh,.001,.999)}}));
   const p=res.confidenceMasks?.[0];if(!p||p.width!==tw||p.height!==th)throw Error('物体复检输出尺寸错误');
   const f=p.getAsFloat32Array(),mask=new Uint8Array(N);
   for(let y=Math.max(0,Math.floor(T*h/H));y<Math.min(h,Math.ceil((T+rh)*h/H));y++)for(let x=Math.max(0,Math.floor(L*w/W));x<Math.min(w,Math.ceil((L+rw)*w/W));x++){
    const u=((x+.5)*W/w-L)/rw,v=((y+.5)*H/h-T)/rh;if(u<0||v<0||u>=1||v>=1)continue;
    const edge=Math.min(L?u:1,T?v:1,L+rw<W?1-u:1,T+rh<H?1-v:1);
    mask[y*w+x]=Math.round(clamp(f[Math.floor(v*th)*tw+Math.floor(u*tw)])*255*soften38(edge*14))
   }
   const hit=negativeObject50(mask,bg,anchor,positive,w,h,seed.x,seed.y,learn);if(!hit)continue;accepted++;
   for(let i=0;i<N;i++)if(hit[i]){first[i]=Math.max(first[i],hit[i]);if(hit[i]>=180)votes[i]++}
  }finally{res?.close();pic.width=1}
 }
 return {calls,accepted,evidence52:{first,votes},locked:valid()?mergeObject51(guard,first,votes,bg,anchor,learn):0}
}
