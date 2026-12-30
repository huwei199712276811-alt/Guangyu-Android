// RGB foreground/background projection in a narrow, uncertain trimap.
// Pool confident pixels at two scales. Flat backgrounds get no colour-only expansion.
function project40(a,d,w,h,r,hair){
 const out=a.slice(),steps=[];
 for(const z of [Math.max(1,r>>1),r]){
  for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(u||v)steps.push((v*w+u)*z)
 }
 for(let i=0;i<a.length;i++){
  const p=i*4;
  if(!d[p+3]){out[i]=0;continue}
  const v=a[i],x=i%w;
  if(v===255||x<r||x>=w-r||i<r*w||i>=a.length-r*w)continue;
  if(!v&&(!hair||!(a[i+r]||a[i-r]||a[i+w*r]||a[i-w*r])))continue;
  let nr=0,ng=0,nb=0,fr=0,fg=0,fb=0,n=0,f=0;
  for(let t=0;t<steps.length;t++){
   const j=i+steps[t],k=4*j;
   if(a[j]<48){nr+=d[k];ng+=d[k+1];nb+=d[k+2];n++}
   if(a[j]>207){fr+=d[k];fg+=d[k+1];fb+=d[k+2];f++}
  }
  if(!f||!n)continue;
  nr/=n;ng/=n;nb/=n;
  const R=fr/f-nr,G=fg/f-ng,B=fb/f-nb,D=R*R+G*G+B*B;
  if(D<480)continue;
  const l=d[p]-nr,m=d[p+1]-ng,b=d[p+2]-nb,q=clamp((l*R+m*G+b*B)/D);
  const err=(l-q*R)**2+(m-q*G)**2+(b-q*B)**2;
  let k=(hair ? .88 : .69)*D/(D+1200)/(1+err/1100);
  if(!v)k*=.72;
  out[i]=Math.round(v+k*(255*q-v))
 }
 return out
}
function plane40(a,w,h){
 const c=canvas(w,h),x=ctx2(c),d=x.createImageData(w,h);
 for(let i=0;i<a.length;i++)d.data[4*i+3]=a[i];
 x.putImageData(d,0,0);return c
}
function read40(c,l,t,sw,sh,rw,rh){
 const a=canvas(rw,rh),u=ctx2(a);u.drawImage(c,l,t,sw,sh,0,0,rw,rh);
 const d=u.getImageData(0,0,rw,rh).data,p=new Uint8ClampedArray(rw*rh);
 for(let i=0;i<p.length;i++)p[i]=d[i*4+3];a.width=1;return p
}
