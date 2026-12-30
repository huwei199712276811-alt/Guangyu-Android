// Refine the low resolution prior non-destructively. All reads are local,
// including cross-tile samples. Strokes and mask effects run afterwards.
function validate45(a){
 const v=a.detail45;
 if(v===undefined)return;
 if(v?.silk62!==undefined&&v.silk62!==true)throw Error('无效细化参数');
 if(v?.edge58!==undefined&&v.edge58!==true)throw Error("细化选项无效");
 if(v?.lock50!==undefined)validateLock50(v.lock50);
 if(!v||(v.guide47!==undefined&&v.guide47!==true)||(v.invert49!==undefined&&v.invert49!==true)||!['hair','veil','subject','skin'].includes(v.kind)||!Number.isInteger(v.power)||v.power<0||v.power>100||a.roi41||
  (v.clip&&(!Array.isArray(v.clip)||v.clip.length!==4||!v.clip.every(i=>Number.isFinite(i)&&i>=0&&i<=1)||v.clip[0]>v.clip[2]||v.clip[1]>v.clip[3])))
  throw Error('原片细化参数无效')
}
function refine45(mask,rgb,w,h,pad,detail,scale=1){
 const out=new Uint8ClampedArray(w*h),stride=w+2*pad,veil=detail.kind==='veil',power=detail.power*.01;
 const offsets=[],cross=[1,stride,1-stride,1+stride];
 for(const s of new Set([1,Math.max(2,Math.round(4*scale)),Math.max(3,Math.round(9*scale))]))
  for(const i of cross)offsets.push(s*i,-s*i);
 for(let y=0,k=0;y<h;y++)for(let x=0,i=(y+pad)*stride+pad;x<w;x++,i++,k++){
  const a=out[k]=mask[i],j=i*4;
  if(!power||(detail.kind==='subject'&&a<6)||a>=250||!rgb[j+3]||(veil&&a<5))continue;
  // Outside the prior only allow narrow, paired ridges near solid hair.
  let line=0;
  if(a<56&&!veil){
   const l=rgb[j]+2*rgb[j+1]+rgb[j+2];
   for(const t of cross){
    const u=j+t*4,v=j-t*4;
    const dl=rgb[u]+2*rgb[u+1]+rgb[u+2]-l,dr=rgb[v]+2*rgb[v+1]+rgb[v+2]-l;
    if(dl*dr>0)line=Math.max(line,Math.min(Math.abs(dl),Math.abs(dr))/4)
   }
   if(a<10&&line<19)continue
  }
  let fr=0,fg=0,fb=0,fw=0,br=0,bg=0,bb=0,bw=0;
  for(let n=0;n<offsets.length;n++){
   const z=i+offsets[n],v=mask[z],p=z*4;
   if(!rgb[p+3]||(v>40&&v<196))continue;
   const weight=(n<8?3:n<16?2:1);
   if(v>=196){fr+=rgb[p]*weight;fg+=rgb[p+1]*weight;fb+=rgb[p+2]*weight;fw+=weight}
   else{br+=rgb[p]*weight;bg+=rgb[p+1]*weight;bb+=rgb[p+2]*weight;bw+=weight}
  }
  if(!fw||!bw)continue;
  br/=bw;bg/=bw;bb/=bw;
  const r=fr/fw-br,g=fg/fw-bg,b=fb/fw-bb,norm=r*r+g*g+b*b;
  if(norm<800||veil&&r+2*g+b<45)continue;
  const R=rgb[j]-br,G=rgb[j+1]-bg,B=rgb[j+2]-bb;
  const u=clamp((R*r+G*g+B*b)/norm),err=(R-u*r)**2+(G-u*g)**2+(B-u*b)**2;
  let trust=power*clamp((norm-800)/4800)*clamp(1-err/(1100+.045*norm));
  if(!veil&&a<56&&u*255>a)trust*=Math.max(clamp((line-15)/45)*clamp(fw/3),a/56);
  if(veil)trust*=Math.min(1,a/32,(255-a)/24);
  out[k]=a+trust*(u*255-a)
 }
 return out
}
function native45(src,photo,W,H,w,h,t,opt,alpha=false){
 const scale=clamp(Math.min(t.sx,t.sy),.28,1.5),pad=Math.ceil(9*scale)+1;
 const u=w+pad*2,v=h+pad*2,c=canvas(u,v),q=ctx2(c),a=W*t.sx,b=H*t.sy;
 q.drawImage(src,t.tx+pad,t.ty+pad,a,b);
 const m=q.getImageData(0,0,u,v).data,mask=new Uint8ClampedArray(u*v);
 for(let i=0,j=alpha?3:0;i<mask.length;i++,j+=4)mask[i]=opt.invert49?255-m[j]:m[j];
 q.clearRect(0,0,u,v);q.drawImage(photo,t.tx+pad,t.ty+pad,a,b);
 const guide=q.getImageData(0,0,u,v).data;
 if(opt.invert49)for(let i=0;i<mask.length;i++)if(!guide[4*i+3])mask[i]=0;
 const result=refine45(mask,guide,w,h,pad,opt,scale);c.width=1;
 if(opt.power&&opt.guide47&&opt.kind!=='hair')guided47(result,mask,guide,w,h,pad,opt,scale);
 if(opt.edge58&&opt.power)finePixel58(result,mask,guide,w,h,pad,opt.power);
 if(opt.silk62&&opt.power)weave62(result,mask,guide,w,h,pad,opt);
 if(opt.lock50)enforceTile50(result,w,h,W,H,t,opt.lock50);
 if(opt.invert49)for(let i=0;i<result.length;i++)result[i]=guide[(Math.floor(i/w)+pad)*u*4+(i%w+pad)*4+3]?255-result[i]:0;
 if(opt.clip){
  const [l,top,r,bot]=opt.clip;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const X=(x+.5-t.tx)/a,Y=(y+.5-t.ty)/b;
   if(X<l||Y<top||X>r||Y>bot)result[i]=0
  }
 }
 return result
}
function drawNative45(x,src,m,w,h,t){
 const photo=t.source35||sourceBitmap25,opt=m.import30.detail45;
 if(!photo||(!opt.power&&!opt.lock50)){x.drawImage(src,t.tx,t.ty,m.width*t.sx,m.height*t.sy);return}
 const out=x.createImageData(w,h),d=out.data,mask=native45(src,photo,m.width,m.height,w,h,t,opt);
 for(let i=0,j=0;i<mask.length;i++,j+=4){d[j]=d[j+1]=d[j+2]=mask[i];d[j+3]=255}
 x.putImageData(out,0,0)
}
// A face is a seed, not an entire person's bounding box. Approximate geodesic
// distance on the foreground grid with a weak cheek-chroma and trunk prior.
function owners45(faces,planes,pix,w,h,W,H,prob=[]){
 const N=w*h,labels=new Uint8Array(N),best=new Float32Array(N).fill(Infinity),locked=new Uint8Array(N);
 const lum=new Uint8Array(N),cr=new Int16Array(N),cb=new Int16Array(N),cost=new Float32Array(N);
 for(let i=0,j=0;i<N;i++,j+=4){
  lum[i]=(pix[j]+2*pix[j+1]+pix[j+2])>>2;
  cr[i]=pix[j]-lum[i];cb[i]=pix[j+2]-lum[i];cost[i]=.55+6*(planes[0][i]/255)**2
 }
 const anchors=faces.map(f=>[f.cx*w/W,f.cy*h/H,Math.max(3,f.span*w/W)]);
 for(const [k,[cx,cy,s]] of anchors.entries()){
  const dist=new Float32Array(N).fill(1e8);
  let R=0,B=0,count=0;
  for(let y=Math.max(0,Math.floor(cy-s));y<Math.min(h,cy+1.35*s);y++)
   for(let x=Math.max(0,Math.floor(cx-s));x<Math.min(w,cx+s);x++){
    const i=y*w+x,r=((x-cx)/(.71*s))**2+((y-cy-.24*s)/s)**2;
    if(r>1)continue;
    if(planes[3][i]>134){R+=cr[i];B+=cb[i];count++}
    if(r<.78){dist[i]=0;locked[i]=k+1}
   }
  R/=Math.max(1,count);B/=Math.max(1,count);
  function step(i,j){return dist[j]+cost[i]+Math.min(8,.042*Math.abs(lum[i]-lum[j])+.065*(Math.abs(cr[i]-cr[j])+Math.abs(cb[i]-cb[j])))}
  for(let pass=0;pass<4;pass++){
   const t=pass%2?-1:1;
   for(let i=t===1?0:N-1;i>=0&&i<N;i+=t){
    const x=i%w,j=i-t*w;
    if(x-t>=0&&x-t<w)dist[i]=Math.min(dist[i],step(i,i-t));
    if(j>=0&&j<N)dist[i]=Math.min(dist[i],step(i,j))
   }
  }
  for(let i=0;i<N;i++){
   const dx=Math.abs(i%w-cx),dy=(i/w|0)-cy;
   const diff=count>5?Math.min(1,(Math.abs(cr[i]-R)+Math.abs(cb[i]-B))/50):0;
   const skin=Math.min(1,(planes[2][i]+planes[3][i])/160);
   const affinity=prob[k]?prob[k][i]/255:0;
   const score=dist[i]+.69*dx+.34*Math.max(0,-dy)+(.35*s+Math.max(0,dy)*.28)*diff*skin-affinity*Math.min(105,1.7*s+.32*Math.abs(dy));
   if(score<best[i]){best[i]=score;labels[i]=k+1}
  }
 }
 for(let i=0;i<N;i++)if(locked[i])labels[i]=locked[i];
 return {labels,locked,cr,cb,lum,skin:Uint8ClampedArray.from(planes[2],(v,i)=>v+planes[3][i]),w,h}
}
function pin45(o,x,y,owner){
 const {w,h,skin,locked,cr,cb,lum}=o,start=Math.min(h-1,Math.floor(y*h))*w+Math.min(w-1,Math.floor(x*w));
 if(skin[start]<64||locked[start])return null;
 const list=[start],seen=new Uint8Array(w*h);seen[start]=1;
 for(let pos=0;pos<list.length;pos++){
  const i=list[pos];
  for(const j of [i-1,i+1,i-w,i+w]){
   if(j<0||j>=w*h||seen[j]||Math.abs(j%w-i%w)>1||locked[j]||skin[j]<50)continue;
   if(Math.abs(cr[j]-cr[start])+Math.abs(cb[j]-cb[start])>38||Math.abs(lum[j]-lum[i])>30||Math.abs(lum[j]-lum[start])>82)continue;
   if((j%w-start%w)**2+((j/w|0)-(start/w|0))**2>(Math.max(w,h)*.13)**2)continue;
   seen[j]=1;list.push(j)
  }
 }
 return {owner,list}
}
