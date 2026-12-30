// Foreground/background projection for the uncertainty band. Twenty-four
// colour observations at three radii. Fully transparent source pixels stay out.
function alpha42(a,d,w,h,r,veil){
 const result=new Uint8ClampedArray(a),dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]];
 const q=[Math.max(1,Math.round(r*.42)),r,2*r],steps=[];
 for(const k of q)for(const [x,y] of dirs)steps.push([k*x,k*y,k*(y*w+x)]);
 for(let i=0;i<a.length;i++){
  const pos=4*i,m=a[i];
  if(!d[pos+3]){result[i]=0;continue}
  if(m>=250)continue;
  const x=i%w,y=(i/w)|0;
  if(!m&&(veil||!((x>=r&&a[i-r])||(x+r<w&&a[i+r])||(y>=r&&a[i-r*w])||(y+r<h&&a[i+r*w]))))continue;
  let nf=0,nb=0,fr=0,fg=0,fb=0,br=0,bg=0,bb=0;
  for(let j=0;j<steps.length;j++){
   const off=steps[j],k=i+off[2];
   if(x+off[0]<0||x+off[0]>=w||y+off[1]<0||y+off[1]>=h||!d[4*k+3])continue;
   const t=a[k],wt=j<8?3:j<16?2:1,b=k*4;
   if(t>199){nf+=wt;fr+=wt*d[b];fg+=wt*d[b+1];fb+=wt*d[b+2]}
   else if(t<42){nb+=wt;br+=wt*d[b];bg+=wt*d[b+1];bb+=wt*d[b+2]}
  }
  if(!nf||!nb)continue;
  br/=nb;bg/=nb;bb/=nb;
  const u=fr/nf-br,v=fg/nf-bg,z=fb/nf-bb,L=u*u+v*v+z*z;
  if(L<600)continue;
  const R=d[pos]-br,G=d[pos+1]-bg,B=d[pos+2]-bb;
  const estimate=clamp((R*u+G*v+B*z)/L),err=(R-estimate*u)**2+(G-estimate*v)**2+(B-estimate*z)**2;
  const trust=(veil ? .65 : .87)*(L/(L+1450))/(1+err/960)*Math.min(1,nf/4,nb/4);
  result[i]=mix(m,255*estimate,m?trust:trust*.62)
 }
 return result
}
// Isolate the light, near-neutral portion of a tapped object. Never classify
// white across the entire photo. All candidates must be connected to the seed.
function veil42(point,data,w,h,px,py,skin){
 const seed=Math.min(w-1,Math.max(0,px*w|0))+w*Math.min(h-1,Math.max(0,py*h|0));
 const n=w*h,mask=new Uint8ClampedArray(n),queue=new Int32Array(n);
 let y0=0,count=0;
 for(let y=Math.max(0,(seed/w|0)-2);y<Math.min(h,(seed/w|0)+3);y++)for(let x=Math.max(0,seed%w-2);x<Math.min(w,seed%w+3);x++){
  const p=4*(y*w+x);y0+=(data[p]+2*data[p+1]+data[p+2])*.25;count++
 }
 y0/=count;
 if(y0<95)return null;
 for(let i=0;i<n;i++){
  if(point[i]<6)continue;
  const r=data[4*i],g=data[4*i+1],b=data[4*i+2];
  const Y=(r+2*g+b)*.25,chroma=Math.max(r,g,b)-Math.min(r,g,b);
  const white=soften38((Y/y0-.28)/.64)*(1-soften38((chroma-25)/72));
  mask[i]=point[i]*white*(1-.94*soften38((skin[i]-38)/160))
 }
 if(mask[seed]<30)return null;
 let first=0,end=1;queue[0]=seed;
 const connected=new Uint8ClampedArray(n);connected[seed]=mask[seed];
 const push=i=>{if(!connected[i]&&mask[i]>9){queue[end++]=i;connected[i]=mask[i]}};
 while(first<end){
  const i=queue[first++];if(i%w)push(i-1);if(i%w+1<w)push(i+1);if(i>=w)push(i-w);if(i+w<n)push(i+w)
 }
 return end>=8?connected:null
}
function combineHair42(general,hair,skin,clothing,w,h){
 const out=new Uint8ClampedArray(hair.length);
 let count=0,common=0;
 for(let i=0;i<hair.length;i++)if(hair[i]>145){count++;if(general[i]>46)common++}
 if(count<5||common<1||common/count<.08)return null;
 // Reject the diffuse background response of the fine model. Allow
 // extensions beyond the semantic mask only near a supported hair region.
 const support=field37(Float32Array.from(general,x=>x/255),w,h,Math.max(3,Math.round(Math.min(w,h)*.022)));
 for(let i=0;i<hair.length;i++){
  const a=general[i]/255,b=clamp((hair[i]-26)/220),block=soften38((Math.max(skin[i],clothing[i])-85)/160);
  const near=soften38(Math.max(support[i]/.13,a/.25));
  const detail=b*near*(1-.91*block*(1-a));
  out[i]=255*clamp((Math.max(a,detail)-.06)/.91)
 }
 return out
}
// Look for a dark connected spectacle rim in the local eye coordinate frame.
// Thin or pale frames are allowed to return no mask. Do not invent a frame.
function rims42(Y,avg,w,h,span,mid,f,left,top,sx,sy,ux,uy,eyes){
 const n=w*h,out=new Uint8ClampedArray(n),score=new Uint8ClampedArray(n);
 const ranges=new Int32Array(n),x0=f.cx-left,y0=f.cy-top;
 let counts=[0,0,0];
 for(let i=0;i<n;i++){
  const dx=((i%w+.5)/sx-x0)/f.span,dy=(((i/w|0)+.5)/sy-y0)/f.span;
  const u=Math.abs(dx*ux+dy*uy),v=dy*ux-dx*uy;
  if(v<-.25||v>.42||u>.77||eyes[i]>.35)continue;
  const V=Y[i],q=soften38((.62-(V+5)/(mid+5))/.32)*(.60+.4*soften38((.96-(V+6)/(avg[i]+6))/.42));
  if(q<.1)continue;
  score[i]=q*255;
  const group=u<.115&&v>-.13&&v<.15?1:v>.127&&u>.15&&u<.63?(dx*ux+dy*uy<0?2:3):0;
  ranges[i]=group
 }
 const seen=new Uint8Array(n),queue=new Int32Array(n);
 for(let i=0;i<n;i++){
  if(seen[i]||score[i]<62)continue;
  let t=1,head=0;queue[0]=i;seen[i]=1;counts.fill(0);
  while(head<t){
   const j=queue[head++];
   if(ranges[j])counts[ranges[j]-1]++;
   const x=j%w,y=j/w|0;
   for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){
    if(x+u<0||x+u>=w||y+v<0||y+v>=h)continue;
    const k=j+v*w+u;if(!seen[k]&&score[k]>=62){seen[k]=1;queue[t++]=k}
   }
  }
  if(counts.some(c=>c<Math.max(2,span*span*.001)))continue;
  for(let t0=0;t0<t;t0++){const j=queue[t0];out[j]=score[j]}
 }
 return out.some(v=>v>110)?out:null
}
// Follow narrow ridges from a confident hair edge. Grow only across similar
// colours, with a finite length and paired evidence on both sides of the ridge.
function strands42(a,d,w,h,r){
 const n=w*h,k=Math.max(2,Math.round(r*.69)),o=a.slice();
 if(w<2*k+3||h<2*k+3)return o;
 const q=new Int32Array(n),seen=new Uint8Array(n),dirs=[1,w,w+1,w-1],nbr=[1,-1,w,-w,w+1,w-1,1-w,-w-1];
 const lum=i=>(d[i*4]+2*d[i*4+1]+d[i*4+2])*.25;
 let first=0,end=0;
 for(let i=w;i<n-w;i++)if(a[i]>=172&&(a[i-1]<172||a[i+1]<172||a[i-w]<172||a[i+w]<172))q[end++]=i;
 for(let depth=0;depth<r*6&&end>first;depth++){
  const stop=end;
  while(first<stop){
   const j=q[first++],p=4*j;
   if(j%w===0||j%w===w-1)continue;
   for(const step of nbr){
    const i=j+step,b=i*4;
    if(seen[i]||a[i]>=172||!d[b+3]||i%w<k||i%w>=w-k||i<w*k||i>=n-w*k)continue;
    const dist=(d[p]-d[b])**2+(d[p+1]-d[b+1])**2+(d[p+2]-d[b+2])**2;
    if(dist>6500)continue;
    seen[i]=1;
    const y=lum(i);let ridge=0;
    for(const dir of dirs){
     const l=lum(i-dir*k)-y,t=lum(i+dir*k)-y;
     if(l*t>0)ridge=Math.max(ridge,Math.min(Math.abs(l),Math.abs(t)))
    }
    if(ridge<26)continue;
    o[i]=Math.max(o[i],(65+168*clamp((ridge-26)/84))*(1-depth/(r*12)));
    if(o[i]>75)q[end++]=i
   }
  }
 }
 return o
}
// A dark frame can continue a loose strand. Suppress unconfirmed growth within
// the eye band while keeping high confidence hair (e.g. heavy bangs).
function protectEyes42(result,prior,w,h,W,H,faces){
 for(const f of faces||[]){
  const ux=(f.p[263].x-f.p[33].x)/f.span,uy=(f.p[263].y-f.p[33].y)/f.span;
  const x0=Math.max(0,Math.floor((f.cx-f.span)*w/W)),x1=Math.min(w,Math.ceil((f.cx+f.span)*w/W));
  const y0=Math.max(0,Math.floor((f.cy-f.span)*h/H)),y1=Math.min(h,Math.ceil((f.cy+f.span)*h/H));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=y*w+x;if(!result[i]||prior[i]>160)continue;
   const dx=((x+.5)*W/w-f.cx)/f.span,dy=((y+.5)*H/h-f.cy)/f.span,
    u=Math.abs(dx*ux+dy*uy),v=dy*ux-dx*uy;
   const weight=soften38((.82-u)/.15)*soften38((v+.23)/.105)*soften38((.49-v)/.12);
   result[i]*=1-weight*(1-soften38((prior[i]-55)/105))
  }
 }
 return result
}
