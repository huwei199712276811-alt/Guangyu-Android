// Require skin support only for tiny secondary detections next to a much larger face.
function verifyFace58(f,all,face,sw,sh,W,H){
 if(f.cx<=0||f.cy<=0||f.cx>=W||f.cy>=H)return false;
 if(f.span>.026*Math.min(W,H)||!all.some(g=>g.span>3.5*f.span&&Math.hypot(f.cx-g.cx,f.cy-g.cy)<1.65*g.span))return true;
 let s=0;
 for(const k of [1,4,5,6,50,280,152,10,205,425,197,195]){
  const p=f.p[k];s+=face[Math.floor(p.y*sh/H)*sw+Math.floor(p.x*sw/W)]||0
 }
 return s>492
}
// Re-evaluate original pixels only in mixed crops. Never treat missing votes as negatives.
async function tiles58(out,source,W,H,valid,note,stats){
 const {w,h,evidence:e}=out,N=w*h;if(!e||Math.min(w,h)<32)return;
 const raw=e.raw,aw=Math.round(.6*w),ah=Math.round(.6*h);
 const sum=new Uint16Array(N),mass=new Uint16Array(N);let count=0;
 for(const top of [0,h-ah])for(const left of [0,w-aw]){
  if(!valid())return;
  let p=0,n=0;
  for(let y=top;y<top+ah;y+=5)for(let x=left;x<left+aw;x+=5){
   const i=y*w+x;p+=raw[i]>125;n+=Math.max(raw[N+i],raw[2*N+i])>128
  }
  if(Math.min(p,n)<Math.max(5,aw*ah*.00065))continue;
  note.textContent='局部语义复核 · '+(count+1);await tick38();if(!valid())return;
  const c=canvas(512,512),g=ctx2(c);g.imageSmoothingQuality='high';
  g.drawImage(source,left*W/w,top*H/h,aw*W/w,ah*H/h,0,0,512,512);
  let q;
  try{q=await native57(0,512,512,rgb57(c,512,512))}
  catch(ex){if(valid())out.fail.push('局部语义 · '+ex.message);return}
  finally{c.width=1}
  if(!valid())return;
  count++;stats.calls++;stats.ms+=q.ms;stats.rows['局部语义']=(stats.rows['局部语义']||0)+1;
  const a=new Uint8Array(16384);
  for(let i=0;i<a.length;i++)a[i]=Math.max(q.data[i+16384],q.data[i+32768]);
  const scores=resample57(a,128,128,aw,ah);
  for(let y=0,j=0;y<ah;y++)for(let x=0;x<aw;x++,j++){
   const i=(top+y)*w+left+x,k=Math.round(32*Math.min(1,(left?x+1:aw-x)*9/aw,(top?y+1:ah-y)*9/ah));
   sum[i]+=k*scores[j];mass[i]+=k
  }
 }
 if(count)out.local58=Uint8Array.from(sum,(s,i)=>mass[i]?Math.round(s/mass[i]):Math.max(raw[N+i],raw[2*N+i]));
 out.tiles58=count
}
function propagate58(dist,pix,z,w,h){
 const N=w*h;
 function cost(i,j){
  const a=i*4,b=j*4,r=pix[a]-pix[b],g=pix[a+1]-pix[b+1],d=pix[a+2]-pix[b+2];
  return 1+Math.min(34,Math.abs(r+2*g+d)*.03+Math.abs(r-g)*.5+Math.abs(g-d)*.42)+(z?Math.min(14,Math.abs(z[i]-z[j])*.58):0)
 }
 for(let pass=0;pass<2;pass++){
  for(let i=0;i<N;i++)if(dist[i]){
   if(i%w&&dist[i-1]+1<dist[i])dist[i]=Math.min(dist[i],dist[i-1]+cost(i,i-1));
   if(i>=w&&dist[i-w]+1<dist[i])dist[i]=Math.min(dist[i],dist[i-w]+cost(i,i-w))
  }
  for(let i=N-1;i>=0;i--)if(dist[i]){
   if(i%w!==w-1&&dist[i+1]+1<dist[i])dist[i]=Math.min(dist[i],dist[i+1]+cost(i,i+1));
   if(i<N-w&&dist[i+w]+1<dist[i])dist[i]=Math.min(dist[i],dist[i+w]+cost(i,i+w))
  }
 }
}
// Test continuity across a hand using matching colour, depth and several rays.
const directions58=Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)]);
function reconnect58(i,pix,z,neg,anchor,ev,w,h){
 if(!z||ev.weightA[i]<.12||ev.weightB[i]<.12)return 0;
 const lo=ev.bgA[i]/ev.weightA[i],hi=ev.bgB[i]/ev.weightB[i];
 if(Math.max(hi,lo)<.058||Math.min(hi,lo)<.02)return 0;
 const x=i%w,y=(i/w)|0,k=i*4,r=pix[k],g=pix[k+1],b=pix[k+2],step=Math.max(3,Math.round(Math.max(w,h)/96));
 let best=0,second=0;
 for(const [dx,dy] of directions58){
  let pass=false,score=0;
  for(let j=1;j<=19;j++){
   const X=x+Math.round(j*step*dx),Y=y+Math.round(j*step*dy);
   if(X<0||X>=w||Y<0||Y>=h)break;
   const q=Y*w+X;
   if(anchor[q]>155&&z[q]>z[i]+4){pass=true;continue}
   if(!pass||neg[q]!==0||Math.abs(z[q]-z[i])>13)continue;
   const p=q*4,R=r-pix[p],G=g-pix[p+1],B=b-pix[p+2];
   const cost=Math.abs(R-G)*1.4+Math.abs(B-G)*1.65+Math.abs(R+2*G+B)*.115+Math.abs(z[q]-z[i])*1.1;
   score=Math.max(score,soften38((66-cost)/41));if(score===1)break
  }
  if(score>best){second=best;best=score}else second=Math.max(second,score);if(second>.79&&best===1)break
 }
 return Math.min(best,second*1.35)*soften38((Math.max(lo,hi)-.055)/.062)
}
async function correct58(guard,bg,anchor,ev,info,pix,w,h,valid){
 const a=info?.evidence?.raw,local=info?.local58,N=w*h;
 if(!a||!local)return null;
 const fg=new Float32Array(N).fill(90),neg=new Float32Array(N).fill(90),score=new Uint8Array(N);
 let removed=0,restored=0,seeds=0;
 for(let i=0;i<N;i++){
  const ext=Math.max(a[i+N],a[i+2*N]),p=a[i],q=local[i],v=score[i]=Math.round(.64*ext+.36*q);
  if(anchor[i]>165||p>208&&v<44&&bg[i]<66)fg[i]=0;
  else if(v>=211&&ext>188&&q>146&&p<56&&anchor[i]<78){neg[i]=0;seeds++}
 }
 if(!seeds)return null;
 for(const d of [fg,neg]){await tick38();if(!valid())return null;propagate58(d,pix,info.z,w,h)}
 const edge=clamp(Math.max(w,h)*.04,14,43);
 let ts=performance.now();
 for(let i=0;i<N;i++){
  if(!(i%16384)&&performance.now()-ts>14){await tick38();if(!valid())return null;ts=performance.now()}
  if(!pix[i*4+3])continue;
  const before=guard[i],v=score[i],p=a[i],q=local[i];
  if(bg[i]<65&&p>222&&v<38&&q<52&&before>0&&before<224&&
     ev.weightA[i]>.12&&ev.weightB[i]>.12&&ev.bgA[i]<.103*ev.weightA[i]&&ev.bgB[i]<.103*ev.weightB[i]){
   guard[i]=Math.round(before*.10);restored++;continue
  }
  if(before>=224||anchor[i]>158||bg[i]>210)continue;
  const cf=soften38((fg[i]-neg[i]+12)/26),support=1-soften38(neg[i]/edge);
  const base=soften38((v-88)/128)*soften38((236-p)/150),both=soften38((v-170)/66)*soften38((q-90)/98);
  const bridge=anchor[i]<74&&before<180&&v<182&&fg[i]<25?reconnect58(i,pix,info.z,neg,anchor,ev,w,h):0;
  const prob=Math.max(bridge*.96,both*.95,base*(.32+.68*cf),support*cf*soften38((v-16)/62));
  const value=Math.round(255*prob*(1-soften38((anchor[i]-68)/94)));
  if(value>before){guard[i]=value;removed++}
 }
 return {removed,restored,seeds}
}
// Native tile with halo. Colour projection requires opposite class samples.
function finePixel58(out,mask,rgb,w,h,pad,power){
 const stride=w+2*pad,dirs=[pad,stride*pad,(stride-1)*pad,(stride+1)*pad];
 for(let y=0,k=0;y<h;y++)for(let x=0,i=(y+pad)*stride+pad;x<w;x++,i++,k++){
  const a=out[k],p=i*4;
  if(a<10||!rgb[p+3])continue;
  let trust=0,target=a;
  for(let j=0;j<4;j++){
   const d=dirs[j],l=i-d,r=i+d;
   if(Math.abs(mask[l]-mask[r])<185)continue;
   const fg=mask[l]>mask[r]?l:r,bg=fg===l?r:l,F=fg*4,B=bg*4;
   if(!rgb[F+3]||!rgb[B+3]||mask[bg]>40||mask[fg]<211)continue;
   const R=rgb[F]-rgb[B],G=rgb[F+1]-rgb[B+1],D=rgb[F+2]-rgb[B+2],norm=R*R+G*G+D*D;
   if(norm<1200)continue;
   const u=rgb[p]-rgb[B],v=rgb[p+1]-rgb[B+1],s=rgb[p+2]-rgb[B+2];
   const f=clamp((u*R+v*G+s*D)/norm),err=(u-f*R)**2+(v-f*G)**2+(s-f*D)**2;
   const t=clamp(1-err/(210+.023*norm))*clamp((norm-1200)/3600);
   if(t>trust&&255*f<a){trust=t;target=255*f}
  }
  if(trust)out[k]=mix(a,target,trust*power*.006)
 }
}
