// A second inference over the native head region. Keep the original 6 planes
// for other tools. The crop is reflected for a second view even on close-ups.
async function focus47(cache,photo,W,H,sw,sh,valid,infer=(n,f)=>f()){
 const m=await detector38('ImageSegmenter',valid);
 if(!valid())return;
 const bg=cache.planes[0].slice(),face=cache.planes[3].slice(),hair=cache.planes[1].slice();
 let count=0;
 for(const f of cache.faces){
  if(!valid())return;
  const S=Math.max(f.span*3.65,Math.min(W,H)*.18);
  const rw=Math.min(W,Math.ceil(S)),rh=Math.min(H,Math.ceil(S*1.08));
  const l=clamp(Math.round(f.cx-rw*.5),0,W-rw),t=clamp(Math.round(f.cy-rh*.51),0,H-rh);
  if(count&&rw===W&&rh===H)continue;
  const k=512/Math.max(rw,rh),w=Math.max(1,Math.round(rw*k)),h=Math.max(1,Math.round(rh*k));
  const pic=canvas(w,h),x=ctx2(pic);x.translate(w,0);x.scale(-1,1);x.drawImage(photo,l,t,rw,rh,0,0,w,h);
  const res=infer('面部复检',()=>m.segment(pic));
  try{
   const maps=res.confidenceMasks,values=[0,3,1].map(i=>maps[i].getAsFloat32Array());
   if(maps[0].width!==w||maps[0].height!==h)continue;
   for(let y=Math.floor(t*sh/H);y<Math.ceil((t+rh)*sh/H);y++){
    const v=((y+.5)*H/sh-t)/rh;
    for(let x=Math.floor(l*sw/W);x<Math.ceil((l+rw)*sw/W);x++){
     const u=((x+.5)*W/sw-l)/rw;
     if(u<0||u>=1||v<0||v>=1)continue;
     const a=soften38(Math.min(l?u:1,t?v:1,l+rw<W?1-u:1,t+rh<H?1-v:1)*9);
     const i=x+y*sw,j=w-1-Math.floor(u*w)+Math.floor(v*h)*w;
     const b=255*values[0][j],s=255*values[1][j],p=255*values[2][j];
     bg[i]=mix(bg[i],b,a*(b>bg[i]?.57:.25));
     face[i]=mix(face[i],s,a*(s>face[i]?.56:.31));
     hair[i]=mix(hair[i],p,a*.42)
    }
   }
   count++
  }finally{res.close();pic.width=1}
  await tick38()
 }
 // Shadow-normalised body crops. Only refine an uncertain band or a weak
 // clothing prediction supported by the crop. Never replace clear sky.
 const parts={2:cache.planes[2].slice(),4:cache.planes[4].slice()};
 for(const f of cache.faces){
  if(!valid())return;
  if(f.span>.107*Math.max(W,H))continue;
  const a=Math.min(W,Math.ceil(8.4*f.span)),b=Math.min(H,Math.ceil(11.7*f.span));
  const L=clamp(Math.round(f.cx-.5*a),0,W-a),T=clamp(Math.round(f.cy-.2*b),0,H-b);
  const scale=512/Math.max(a,b),w=Math.max(1,Math.round(a*scale)),h=Math.max(1,Math.round(b*scale));
  const pic=canvas(w,h),x=ctx2(pic);x.drawImage(photo,L,T,a,b,0,0,w,h);
  const img=x.getImageData(0,0,w,h),d=img.data;
  for(let i=0;i<d.length;i+=4){
   const Y=(d[i]+2*d[i+1]+d[i+2])*.25;
   const gain=1+.68*(1-Y/255)**2;
   for(let k=i;k<i+3;k++)d[k]*=gain
  }
  x.putImageData(img,0,0);
  const res=infer('明暗复检',()=>m.segment(pic));
  try{
   const maps=res.confidenceMasks;
   if(maps[0].width!==w||maps[0].height!==h)continue;
   const v=maps.map(x=>x.getAsFloat32Array());
   for(let y=Math.floor(T*sh/H);y<Math.ceil((T+b)*sh/H);y++)for(let j=Math.floor(L*sw/W);j<Math.ceil((L+a)*sw/W);j++){
    const u=((j+.5)*W/sw-L)/a,t=((y+.5)*H/sh-T)/b;
    if(u<0||u>=1||t<0||t>=1)continue;
    const g=soften38(Math.min(u,t,1-u,1-t)*8)*soften38((((y+.5)*H/sh-f.cy)/f.span-.52)/.55);
    if(!g)continue;
    const i=j+y*sw,k=Math.floor(u*w)+Math.floor(t*h)*w;
    if(bg[i]>18&&bg[i]<234)bg[i]=mix(bg[i],v[0][k]*255,.39*g);
    for(const key of [2,4])if(parts[key][i]>15&&parts[key][i]<241)parts[key][i]=mix(parts[key][i],v[key][k]*255,g*.44)
   }
  }finally{res.close();pic.width=1}
  await tick38()
 }
 if(valid())cache.focus47={bg,face,hair,count,parts}
}
// Use only the colours in this photo. Grow background seeds across similar
// pixels near heads, without crossing a competing face or skin anchor.
function background47(bg,skin,rgba,faces,w,h,W,H){
 const N=w*h,grid=new Int32Array(N),freq=new Uint32Array(32768),fg=new Uint32Array(32768);
 const eligible=new Uint8Array(N),q=new Int32Array(N),score=new Float32Array(N);
 let n=0;
 for(const f of faces){
  const X=f.cx*w/W,Y=f.cy*h/H,s=Math.max(6,f.span*w/W);
  for(let y=Math.max(0,Math.floor(Y-1.96*s));y<Math.min(h,Y+.6*s);y++)
   for(let x=Math.max(0,Math.floor(X-1.45*s));x<Math.min(w,X+1.45*s);x++){
    const i=x+y*w;
    if(((x-X)/s)**2+((y-Y)/s)**2<.55)eligible[i]=2;
    else if(!eligible[i])eligible[i]=1
   }
 }
 for(let i=0,j=0;i<N;i++,j+=4){
  const R=rgba[j],G=rgba[j+1],B=rgba[j+2],Y=(R+2*G+B)>>2;
  const code=grid[i]=(Y>>3)*1024+clamp(16+Math.round((R-Y)/5),0,31)*32+clamp(16+Math.round((B-Y)/5),0,31);
  if(bg[i]>=208){freq[code]++;if(eligible[i]===1){score[i]=1;q[n++]=i}}
  else if(bg[i]<14&&eligible[i])fg[code]++;
 }
 for(let head=0;head<n;head++){
  const i=q[head];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=i+dy*w+dx;
   if(eligible[j]!==1||score[j]||skin[j]>100||Math.abs(j%w-i%w)>1)continue;
   const c=grid[j],a=freq[c],b=fg[c];
   const odds=(a+.5)/(a+b+1);
   if(bg[j]<90&&(a<3||odds<.58))continue;
   const d=Math.abs(rgba[i*4]-rgba[j*4])+Math.abs(rgba[i*4+1]-rgba[j*4+1])+Math.abs(rgba[i*4+2]-rgba[j*4+2]);
   if(d>145&&bg[j]<90&&odds<.76)continue;
   score[j]=Math.max(odds,bg[j]/255,(bg[j]>75&&d<58)?.85:0);q[n++]=j
  }
 }
 for(let i=0;i<N;i++)if(score[i])bg[i]=Math.max(bg[i],255*soften38((score[i]-.48)/.38))
}
// Two box averages of local linear coefficients. Work in strips so peak
// memory does not grow with full-resolution photo size. The caller supplies
// a shared halo, including for the transparent PNG path.
function guided47(out,mask,rgb,w,h,pad,opt,scale){
 const pitch=w+pad*2,r=Math.min(pad>>1,Math.max(1,Math.round(4*scale))),halo=r*2;
 const face=opt.kind==='skin',mixing=opt.power*.01;
 for(let y0=0;y0<h;y0+=128){
  const rows=Math.min(h-y0,128),a=w+2*halo,b=rows+2*halo,N=a*b;
  const I=new Float32Array(N),P=new Float32Array(N),II=new Float32Array(N),IP=new Float32Array(N);
  for(let y=0,k=0;y<b;y++)for(let x=0,i=(y+y0+pad-halo)*pitch+pad-halo;x<a;x++,i++,k++){
   const j=4*i,v=.25*rgb[j]+.5*rgb[j+1]+.25*rgb[j+2]+(face?.34:.1)*(rgb[j]-rgb[j+2]);
   I[k]=v;P[k]=mask[i];IP[k]=v*P[k];II[k]=v*v
  }
  for(const field of [I,P,II,IP])field37(field,a,b,r);
  for(let i=0;i<N;i++){
   IP[i]=(IP[i]-I[i]*P[i])/(Math.max(0,II[i]-I[i]*I[i])+(face?55:89));
   P[i]-=IP[i]*I[i]
  }
  field37(IP,a,b,r);field37(P,a,b,r);
  for(let y=0;y<rows;y++)for(let x=0,k=(y+y0)*w,i=(y+y0+pad)*pitch+pad,z=(y+halo)*a+halo;x<w;x++,k++,i++,z++){
   const j=i*4,u=mask[i];
   if(!rgb[j+3]){out[k]=0;continue}
   if(!u||u===255||Math.abs(out[k]-u)>1)continue;
   const v=.25*rgb[j]+.5*rgb[j+1]+.25*rgb[j+2]+(face?.34:.1)*(rgb[j]-rgb[j+2]);
   const target=clamp(P[z]+v*IP[z],0,255);
   out[k]=mix(out[k],clamp(target,Math.max(0,u-86),Math.min(255,u+86)),mixing*(face?.82:.57))
  }
 }
}
// Fill only internal weak skin bands when two independent skin anchors
// agree with the target colour. Limit reach to a fraction of the eye span.
function reconnect47(m,rgb,w,h,faces,W,H,owner){
 const prior=m.slice();
 for(const [index,f] of faces.entries()){
  if(owner>=0&&owner!==index)continue;
  const X=f.cx*w/W,Y=f.cy*h/H,S=f.span*w/W,ux=(f.p[263].x-f.p[33].x)/f.span,uy=(f.p[263].y-f.p[33].y)/f.span;
  const reach=Math.min(105,Math.max(4,Math.round(S*.24)));
  for(let y=Math.max(0,Math.floor(Y-S*1.3));y<Math.min(h,Y+S*1.25);y++)for(let x=Math.max(0,Math.floor(X-S));x<Math.min(w,X+S);x++){
   const i=y*w+x,j=i*4,dx=(x-X)/S,dy=(y-Y)/S,row=dy*ux-dx*uy;
   if(m[i]>=232||m[i]<12||row>-.23&&row<.32||Math.abs(dx*ux+dy*uy)>.74)continue;
   const r=rgb[j],g=rgb[j+1],b=rgb[j+2];
   if((r+2*g+b)<142)continue;
   let weight=0;
   for(const [a,c] of [[0,1],[1,0],[1,1],[1,-1]]){
    let both=1;
    for(let side=-1;side<=1;side+=2){
     let t=0;
     for(let d=2;d<=reach;d+=2){
      const u=x+a*side*d,v=y+c*side*d,k=u+v*w,p=k*4;
      if(u<0||u>=w||v<0||v>=h||prior[k]<6)break;
      const diff=Math.abs(rgb[p]-r)+Math.abs(rgb[p+1]-g)+Math.abs(rgb[p+2]-b);
      if(diff>72)break;
      if(prior[k]>223){t=soften38((53-diff)/32);break}
     }
     both*=t;if(!both)break
    }
    weight=Math.max(weight,both)
   }
   m[i]=mix(m[i],Math.max(m[i],246),weight)
  }
 }
}
