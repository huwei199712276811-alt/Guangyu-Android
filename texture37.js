// Mobile spatial stage. The same coordinate system is used for viewport, proof and padded output tiles.
function hasFx37(l){const v=l?.lab37?.v;return !!(l?.visible&&l.opacity>0&&Array.isArray(v)&&v.slice(12,17).some(x=>+x>0))}
function radius37(v,t,a){return Math.max(1,Math.min(32,Math.round(Math.max(a.width*t.sx,a.height*t.sy)*.0028*(36/(v[17]||36)))))}
function pad37(work,sx,sy,a){
 let n=0;
 for(const q of work){const l=stack28?.find(x=>x.id===q.id);if(hasFx37(l))n+=2*radius37(l.lab37.v,{sx,sy},a)+1}
 return n
}
function field37(gray,w,h,r){
 const b=new Float32Array(w*h);
 for(let pass=0;pass<2;pass++){
  const n=pass?h:w,k=pass?w:h,step=pass?w:1,src=pass?b:gray,out=pass?gray:b;
  for(let j=0;j<k;j++){
   const start=pass?j:j*w;let sum=0;
   for(let i=0;i<Math.min(n,r);i++)sum+=src[start+i*step];
   for(let i=0;i<n;i++){
    if(i+r<n)sum+=src[start+(i+r)*step];
    if(i>r)sum-=src[start+(i-r-1)*step];
    out[start+i*step]=sum/(Math.min(n,i+r+1)-Math.max(0,i-r))
   }
  }
 }
 return gray
}
function texture37(d,w,h,v,t,a){
 const r=radius37(v,t,a),hal=v[13]*.008,soft=v[14]*.004,sharp=v[15]*.013,shade=v[16]*.007,grain=v[12]*.54;
 const lum=new Float32Array(w*h),halo=new Float32Array(w*h);
 for(let i=0,j=0;i<lum.length;i++,j+=4){
  lum[i]=(.213*d[j]+.715*d[j+1]+.072*d[j+2])*d[j+3]/255;
  halo[i]=Math.max(0,lum[i]-157)*2.5
 }
 if(hal){field37(halo,w,h,r);field37(halo,w,h,r)}
 const contrast=sharp?field37(lum.slice(),w,h,1):null;
 const blur=soft?field37(lum.slice(),w,h,r):null;
 const width=a.width*t.sx,height=a.height*t.sy,seed=3800*(v[17]||36)/36/Math.max(width,height);
 for(let y=0,j=0,i=0;y<h;y++)for(let x=0;x<w;x++,j+=4,i++){
  if(!d[j+3])continue;
  const u=x-t.tx+.5,z=y-t.ty+.5;
  let h0=Math.imul(Math.floor(u*seed),0x94d049bb)^Math.imul(Math.floor(z*seed),0x5bd1e995);
  h0=Math.imul(h0^(h0>>>16),0x7feb352d);h0=Math.imul(h0^(h0>>>15),0x846ca68b);h0^=h0>>>16;
  const noise=grain*(((h0&255)+(h0>>>8&255)+(h0>>>16&255))/765-.5)*(.42+.58*Math.sin(lum[i]*.01232));
  const glow=hal*Math.max(0,halo[i]-Math.max(0,lum[i]-157)*2.5);
  const diff=noise+(sharp?sharp*(lum[i]-contrast[i]):0)+(soft?soft*(blur[i]-lum[i]):0);
  const f=1-shade*Math.min(1,((u/width-.5)**2+(z/height-.5)**2)*2.1)**1.6;
  d[j]=(d[j]+diff+glow)*f;d[j+1]=(d[j+1]+diff+.29*glow)*f;d[j+2]=(d[j+2]+diff+.06*glow)*f
 }
}
function frame37(d,work,w,h,t,draft){
 const ls=prepared29(work,w,h,t,draft);let batch=[];
 const pref=prefix69(ls,t,w,h);
 if(pref?.hit)d.set(pref.hit);

 const pre47=!pref?.hit&&ls.some(q=>q.opacity&&stack28?.find(l=>l.id===q.id)?.repair47)?d.slice():null;
 function flush(){if(batch.length)compositePixels29(d,batch);batch=[]}
 for(let i=pref?.hit?pref.end:0;i<ls.length;i++){
  if(pref&&!pref.hit&&i===pref.end)savePrefix69(pref,d);
  const q=ls[i],layer=stack28?.find(l=>l.id===q.id);
  if(!q.opacity)continue;
  if(layer?.paste69){
   flush();drawPaste69(d,w,h,t,q,layer.paste69);continue
  }
  if(layer?.repair47&&q.opacity){
   flush();compositePixels29(d,[q]);correct47(d,pre47,q,layer.repair47);
   continue
  }
  if(layer?.portrait38&&q.opacity){
   if(!q.mask||q.inverted)continue;
   flush();compositePixels29(d,[q]);
   if(q.mask)skin38(d,w,h,q.mask,t.proof39?.overrides.get(q.id)||layer.portrait38,q.opacity,q.density,q.inverted,t);
   continue
  }
  if(!hasFx37(layer)||!q.opacity){batch.push(q);continue}
  flush();
  const img=new Uint8ClampedArray(d);applyPixels(q.lut,img);
  texture37(img,w,h,layer.lab37.v,t,t.source35||sourceBitmap25);
  for(let i=0,j=0;i<d.length;i+=4,j++){
   let alpha=q.opacity;
   if(q.mask){const a=q.mask[j]/255;alpha*=1-q.density*(q.inverted?a:1-a)}
   for(let k=i;k<i+3;k++)d[k]=mix(d[k],q.blend==='normal'?img[k]:255*blend28(d[k]/255,img[k]/255,q.blend),alpha)
  }
 }
 flush()
 if(pref&&!pref.hit&&pref.end===ls.length)savePrefix69(pref,d);
 if(t.proof39||!(draft&&maskTarget29&&maskView29!=='result')){
  const faces=[];
  for(const q of ls){
   if(!q.opacity||!q.mask||q.inverted)continue;
   const p=t.proof39?.overrides.get(q.id)||stack28?.find(l=>l.id===q.id)?.portrait38;
   if(shape39(p))faces.push({p,opacity:q.opacity*q.density})
  }
  for(const e of t.proof39?.pending||[]){
   skin38(d,w,h,e.mask,e.p,1,1,false,t);
   if(shape39(e.p))faces.push({p:e.p,opacity:1})
  }
  if(faces.length)warp38(d,w,h,t,faces)
 }
}
