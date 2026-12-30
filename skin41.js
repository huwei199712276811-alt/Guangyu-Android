// Per-face, native crop. No re-inference when moving a colour slider.
function faceTile41(f,others,source,W,H,face,hair,sw,sh,part=0,adaptive47=false){
 const ix=f.p[263].x-f.p[33].x,iy=f.p[263].y-f.p[33].y,
       ux=ix/f.span,uy=iy/f.span;
 const oval=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
 const P=oval.map(i=>f.p[i]),pad=f.span*.43;
 const left=Math.max(0,Math.floor(Math.min(...P.map(p=>p.x))-pad)),top=Math.max(0,Math.floor(Math.min(...P.map(p=>p.y))-pad)),
 R=Math.min(W,Math.ceil(Math.max(...P.map(p=>p.x))+pad))-left,S=Math.min(H,Math.ceil(Math.max(...P.map(p=>p.y))+pad))-top;
 if(!(R>=4&&S>=4))return;
 const k=Math.min(1,1536/Math.max(R,S),Math.sqrt(1800000/(R*S))),w=Math.max(1,Math.floor(R*k)),h=Math.max(1,Math.floor(S*k));
 const sx=w/R,sy=h/S,N=w*h,span=Math.max(1,f.span*k),r=Math.max(1,Math.round(span*.015));
 const surf=canvas(w,h),x=ctx2(surf);
 x.drawImage(source,left,top,R,S,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data;
 const local=p=>read40(plane40(p,sw,sh),left*sw/W,top*sh/H,R*sw/W,S*sh/H,w,h);
 const skin=local(face),fringe=local(hair);
 const Y=new Float32Array(N),C=new Float32Array(N),D=new Float32Array(N);
 for(let i=0,j=0;i<N;i++,j+=4){
  const a=d[j],b=d[j+1],c=d[j+2],y=.299*a+.587*b+.114*c;
  Y[i]=y;C[i]=(a-y)/(y+55);D[i]=(c-y)/(y+55)
 }
 // Separate hard anatomical exclusions from the soft face envelope.
 function shape(ids,g=f,extended=false){
  x.beginPath();
  for(const id of ids){
   const p=g.p[id],extra=extended?({10:.235,338:.22,297:.18,332:.125,284:.055,109:.22,67:.18,103:.125,54:.055}[id]||0)*f.span:0;
   x.lineTo((p.x+uy*extra-left)*sx,(p.y-ux*extra-top)*sy)
  }
  x.closePath();x.fill()
 }
 function alpha(){
  const data=x.getImageData(0,0,w,h).data,m=new Float32Array(N);
  for(let i=0;i<N;i++)m[i]=data[4*i+3]/255;
  x.clearRect(0,0,w,h);return m
 }
 x.clearRect(0,0,w,h);x.fillStyle=x.strokeStyle='#fff';x.lineJoin='round';
 shape(oval);const core=field37(alpha(),w,h,2*r);
 shape(oval,f,true);const outer=field37(alpha(),w,h,2*r);
 for(const q of others)if(q!==f)shape(oval,q);
 x.lineWidth=Math.max(1,span*.021);
 const protect=[
 [33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],
 [362,398,384,385,386,387,388,466,263,249,390,373,374,380,381,382],
 [70,63,105,66,107,55,65,52,53,46],[336,296,334,293,300,276,283,282,295,285],
 [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]
 ];
 const pack=a=>({alpha:a,w,h,roi41:[left,top,R,S]});
 if(part>0&&part<4){
  const avoid=alpha();
  if(part===1){
   shape(protect[4]);x.globalCompositeOperation='destination-out';
   shape([78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]);
   x.globalCompositeOperation='source-over'
  }else{
   const c=part===2?0:2;shape(protect[c]);shape(protect[c+1])
  }
  const q=field37(alpha(),w,h,Math.max(1,Math.round(span*.007)));
  const a=Uint8ClampedArray.from(q,(v,i)=>d[4*i+3]?v*(1-avoid[i])*255:0);
  surf.width=1;return pack(a)
 }
 let eyes;
 if(part===4){
  shape(protect[0]);shape(protect[1]);eyes=alpha();
  for(const q of others)if(q!==f)shape(oval,q)
 }
 for(let j=0;j<5;j++){shape(protect[j]);x.stroke()}
 // Narrow nostril contours. Preserve the nose bridge and tip.
 for(const ids of [[98,97,99,60],[327,326,328,290]]){shape(ids);x.stroke()}
 const barrier=alpha(),soft=field37(barrier.slice(),w,h,r);
 const yList=[],red=[],blue=[],step=Math.max(1,Math.floor(N/60000));
 for(let i=0;i<N;i+=step)if(core[i]>.97&&soft[i]<.04&&skin[i]>96&&fringe[i]<90&&Y[i]>12&&Y[i]<248&&d[4*i+3]>150){
  yList.push(Y[i]);red.push(C[i]);blue.push(D[i])
 }
 if(yList.length<36){surf.width=1;return}
 function median(a){a.sort((a,b)=>a-b);return a[a.length>>1]}
 const mid=median(yList),u=median(red),v=median(blue);
 const spread=(a,m)=>clamp(median(a.map(t=>Math.abs(t-m)))*3.8,.055,.175);
 const su=spread(red,u),sv=spread(blue,v),avg=field37(Y.slice(),w,h,Math.max(2,Math.round(span*.067)));
 if(part===4){
  const mask=rims42(Y,avg,w,h,span,mid,f,left,top,sx,sy,ux,uy,eyes);
  surf.width=1;return mask&&pack(mask)
 }
 const m=new Float32Array(N),gate=new Float32Array(N);
 for(let i=0;i<N;i++){
  if(outer[i]<=0||d[4*i+3]===0||barrier[i]>.94)continue;
  const delta=((C[i]-u)/su)**2+((D[i]-v)/sv)**2;
  const color=1/(1+.30*delta);
  const low=(Y[i]+8)/(mid+8),near=(Y[i]+8)/(avg[i]+8);
  const bright=soften38((low-.22)/.48),contrast=soften38((near-.39)/.50);
  const keep=Math.min(bright,contrast);
  const cx=((i%w+.5)/sx+left-f.cx)/f.span,cy=(((i/w|0)+.5)/sy+top-f.cy)/f.span;
  const row=cy*ux-cx*uy,eye=row>-.32&&row<.34;
  const line=soften38((near-.48)/.35)*soften38((low-.33)/.40);
  const sem=soften38((skin[i]/255-.04)/.66);
  const edge=core[i],expand=color*soften38((color-.09)/.64)*keep;
  const confidence=Math.max(sem,expand)*(1-(fringe[i]/255)*(.80-.74*color*keep));
  const skinTrust=edge*(.65+.35*color)+(1-edge)*expand;
  gate[i]=(1-Math.max(barrier[i],soft[i]))*(eye ? line : keep);
  m[i]=outer[i]*confidence*skinTrust*gate[i];
  if(adaptive47&&sem>.62&&color>.48&&row<-.25&&near>.78&&low>.56&&fringe[i]<74){
   const clear=soften38((color-.48)/.36)*soften38((near-.78)/.17);
   m[i]=Math.max(m[i],outer[i]*sem*clear*gate[i])
  }
 }
 // A small edge-aware averaging pass. Never fill protected holes.
 const result=new Uint8ClampedArray(N),stride=Math.max(1,Math.round(span*.005));
 for(let i=0;i<N;i++){
  if(!gate[i]||!m[i])continue;
  let s=m[i]*3,weight=3;
  const cx=i%w,cy=i/w|0;
  for(let j=-1;j<=1;j++)for(let b=-1;b<=1;b++){
   if((!j&&!b)||cx+b*stride<0||cx+b*stride>=w||cy+j*stride<0||cy+j*stride>=h)continue;
   const n=i+(j*w+b)*stride;
   const t=1/(1+((Y[i]-Y[n])/17)**2+((C[i]-C[n])/.07)**2+((D[i]-D[n])/.07)**2);
   weight+=t;s+=t*m[n]
  }
  result[i]=255*Math.min(gate[i],s/weight)
 }
 surf.width=1;
 return {alpha:result,w,h,roi41:[left,top,R,S]}
}

// Use the selected region as denominator, so a small clipped face cannot disappear in the picture average.
function risk41(m,l,frame,W,H){
 if(!l?.visible||!l.opacity||!m?.enabled||!m.density||!spatialWorking29)return;
 const roi=!m.inverted&&!m.strokes.length&&!m.nodes31?.length&&m.import30?.roi41;
 let {width:w,height:h,data:d}=frame,route={sx:w/W,sy:h/H,tx:0,ty:0,asset36:maskKey29(),source35:sourceBitmap25};
 if(roi){
  const [x,y,r,b]=roi,k=Math.min(1,200/Math.max(r,b));
  w=Math.max(1,Math.round(r*k));h=Math.max(1,Math.round(b*k));
  const surf=canvas(w,h),q=ctx2(surf);
  q.drawImage(sourceBitmap25,x,y,r,b,0,0,w,h);d=q.getImageData(0,0,w,h).data;
  route={...route,sx:w/r,sy:h/b,tx:-x*w/r,ty:-y*h/b};
  frame37(d,spatialWorking29,w,h,route,true);surf.width=1
 }
 const a=rasterMask29(m,w,h,route);
 let total=0,white=0,black=0,single=0;
 for(let i=0,j=0;i<a.length;i++,j+=4){
  const v=(m.inverted?255-a[i]:a[i])/255;
  if(v<.05||d[j+3]<128)continue;
  total+=v;
  const lo=Math.min(d[j],d[j+1],d[j+2]),hi=Math.max(d[j],d[j+1],d[j+2]);
  if(lo>=253)white+=v;else if(hi<=2)black+=v;else if(hi-lo>=32&&(hi>=254||lo<=1))single+=v
 }
 if(total<20)return;
 const ratios=[white,black,single].map(n=>n*100/total);
 const idx=ratios.findIndex((v,i)=>v>=[2,4,6][i]);
 return {ratios,idx}
}
