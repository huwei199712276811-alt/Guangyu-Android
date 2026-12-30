// WebGL2 preview for normal, spatially masked LUT stacks. Use high precision
// manual interpolation so a floating point filter extension is not required.
function initGPU46(){
 const cv=canvas(1,1),g=cv.getContext('webgl2',{antialias:false,premultipliedAlpha:false,depth:false,stencil:false,preserveDrawingBuffer:true});
 if(!g)throw Error('WebGL2 不可用');
 const pr=g.createProgram();
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu46=false;stats64.contextLoss75=(stats64.contextLoss75||0)+1});
 cv.addEventListener('webglcontextrestored',()=>{gpu46=undefined;if(!busy&&sourceBitmap25&&!stroke29)renderImage()});
 function attach(type,text){
  const s=g.createShader(type);g.shaderSource(s,text);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
  g.attachShader(pr,s);g.deleteShader(s)
 }
 attach(g.VERTEX_SHADER,`#version 300 es
 out highp vec2 uv; uniform bool offscreen64;
 void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=vec2(p.x,offscreen64?p.y:1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}`);
 let declarations='',steps='';
 for(let i=0;i<4;i++){
  declarations+='uniform sampler3D lut'+i+'; uniform sampler2D mask'+i+'; uniform vec3 lo'+i+',hi'+i+';uniform vec4 k'+i+';\n';
  steps+='if(k'+i+'.x>0.){float a=k'+i+'.x*(1.-k'+i+'.y*abs(k'+i+'.z-texture(mask'+i+',uv).r));col=mix(col,grade(lut'+i+',clamp((col-lo'+i+')/(hi'+i+'-lo'+i+'),0.,1.),k'+i+'.w),a);}\n'
 }
 attach(g.FRAGMENT_SHADER,`#version 300 es
 precision highp float;precision highp sampler3D;precision highp sampler2D;
 in highp vec2 uv;out vec4 result;
 uniform sampler2D src,sel,low;uniform vec2 style;
 uniform vec4 adj,tone;uniform vec2 fine;
 vec3 retouch(vec3 rgb,float weight){
  if(weight<.0001)return rgb;
  vec3 d=mix(rgb/12.92,pow((rgb+.055)/1.055,vec3(2.4)),greaterThan(rgb,vec3(.04045)));
  vec3 q=pow(vec3(dot(d,vec3(.41222147,.53633254,.05144599)),dot(d,vec3(.2119035,.68069955,.10739696)),dot(d,vec3(.08830246,.28171884,.6299787))),vec3(1./3.));
  float L=dot(q,vec3(.21045426,.79361779,-.00407205));
  float A=dot(q,vec3(1.9779985,-2.4285922,.45059371)),B=dot(q,vec3(.02590404,.78277177,-.80867577));
  float v=weight*smoothstep(.07,.23,L)*smoothstep(0.,.16,.987-L);
  if(v<=0.)return rgb;
  L+=adj.x*.0007*v;B+=adj.y*.00029*v;A-=adj.z*.00031*v*smoothstep(0.,.06,A);
  float k=1.+.005*tone.z*v;
  A=(A+.00027*tone.x*v)*k;
  B=(B-.00034*tone.y*v*smoothstep(0.,.045,B))*k;
  L+=(.00063*fine.x*(1.-smoothstep(.2,.7,L))+.0022*tone.w*(L-.54))*v;
  q=vec3(L+.39633778*A+.21580376*B,L-.10556135*A-.06385417*B,L-.08948418*A-1.29148555*B);q=q*q*q;
  vec3 v2=vec3(dot(q,vec3(4.07674166,-3.30771159,.23096993)),dot(q,vec3(-1.268438,2.6097574,-.3413194)),dot(q,vec3(-.00419609,-.7034186,1.7076147)));
  float e=texture(low,uv).r-dot(rgb,vec3(.213,.715,.072))*255.;
  float z=adj.w*.0075*e*v/(1.+e*e/169.)-fine.y*.006*e*v/(1.+e*e/441.);
  return mix(v2*12.92,1.055*pow(max(v2,0.),vec3(1./2.4))-.055,greaterThan(v2,vec3(.0031308)))+z/255.;
 }
 ${declarations}
 vec3 grade(sampler3D tab,vec3 q,float tetra){
  int n=textureSize(tab,0).x;q*=float(n-1);
  ivec3 i=min(ivec3(q),ivec3(n-2));vec3 f=q-vec3(i);
  ivec3 x=ivec3(1,0,0),y=x.yxz,z=x.zyx;
  vec3 a=texelFetch(tab,i,0).rgb,d=texelFetch(tab,i+x+y+z,0).rgb;
  if(tetra>0.){
   ivec3 u=x,v=y,w=z;float h=f.x,m=f.y,l=f.z;
   if(h<m){float t=h;h=m;m=t;ivec3 b=u;u=v;v=b;}
   if(m<l){float t=m;m=l;l=t;ivec3 b=v;v=w;w=b;}
   if(h<m){float t=h;h=m;m=t;ivec3 b=u;u=v;v=b;}
   vec3 b=texelFetch(tab,i+u,0).rgb,c=texelFetch(tab,i+u+v,0).rgb;
   return a+h*(b-a)+m*(c-b)+l*(d-c);
  }
  vec3 b=mix(a,texelFetch(tab,i+x,0).rgb,f.x);
  vec3 c=mix(texelFetch(tab,i+y,0).rgb,texelFetch(tab,i+x+y,0).rgb,f.x);
  vec3 e=mix(texelFetch(tab,i+z,0).rgb,texelFetch(tab,i+x+z,0).rgb,f.x);
  vec3 j=mix(texelFetch(tab,i+y+z,0).rgb,d,f.x);
  return mix(mix(b,c,f.y),mix(e,j,f.y),f.z);
 }
 void main(){
  vec4 base=texture(src,uv);vec3 col=base.rgb;
  if(base.a==0.){result=base;return;}
  if(style.x==3.){result=vec4(retouch(col,texture(sel,uv).r),base.a);return;}
  ${steps}
  if(style.x==4.){result=vec4(col,base.a);return;}
  col=clamp(col,0.,1.);
  float a=abs(style.y-texture(sel,uv).r);
  if(style.x==1.)col=mix(col,vec3(1.,25./255.,25./255.),a*.42);
  if(style.x==2.)col=vec3(a);
  result=vec4(col,base.a);
 }`);
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));
 g.useProgram(pr);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.disable(g.DITHER);
 const names={},u=k=>names[k]??=g.getUniformLocation(pr,k),last=[],fallback=new Uint8Array([0]);
 const textures=Array.from({length:10},(_,i)=>{
  const tex=g.createTexture(),type=i>=6?g.TEXTURE_3D:g.TEXTURE_2D;
  g.activeTexture(g.TEXTURE0+i);g.bindTexture(type,tex);
  for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(type,k,g.NEAREST);
  g.uniform1i(u(i===0?'src':i===1?'sel':i>=6?'lut'+(i-6):'mask'+(i-2)),i);
  if(i>=6)g.texImage3D(type,0,g.RGB32F,2,2,2,0,g.RGB,g.FLOAT,new Float32Array(24));
  else g.texImage2D(type,0,g.R8,1,1,0,g.RED,g.UNSIGNED_BYTE,fallback);
  return tex
 });
 g.activeTexture(g.TEXTURE0+10);const low=g.createTexture();g.bindTexture(g.TEXTURE_2D,low);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
 g.uniform1i(u('low'),10);g.texImage2D(g.TEXTURE_2D,0,g.R32F,1,1,0,g.RED,g.FLOAT,new Float32Array([0]));
 // Full float checkpoints. Two alternating targets support more than eight layers.
 // Keep the previous prefix, redraw only dependent passes, never sample an attached output.
 const targets=[],pool=new Map();
 let resident=0,epoch=0;
 const fp=!!g.getExtension('EXT_color_buffer_float');
 function discard75(){
  for(const t of targets){g.deleteTexture(t.tex);g.deleteFramebuffer(t.fb)}
  targets.length=0;
  for(const rec of pool.values())g.deleteTexture(rec.tex);
  pool.clear();resident=0;last.length=0
 }
 window.clearSpatial75=discard75;
 function target75(w,h,count){
  if(!fp||count*w*h>3200000)return false;
  if(targets.length&&(targets[0].w!==w||targets[0].h!==h))discard75();
  while(targets.length<count){
   const tex=g.createTexture(),fb=g.createFramebuffer();
   g.activeTexture(g.TEXTURE0+11);g.bindTexture(g.TEXTURE_2D,tex);
   for(const f of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,f,g.NEAREST);
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,w,h,0,g.RGBA,g.FLOAT,null);
   g.bindFramebuffer(g.FRAMEBUFFER,fb);
   g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
   const ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;
   g.bindFramebuffer(g.FRAMEBUFFER,null);
   if(!ok||g.getError()!==g.NO_ERROR){g.deleteTexture(tex);g.deleteFramebuffer(fb);return false}
   targets.push({tex,fb,w,h,key:null})
  }
  return true
 }
 function trim75(){
  const limit=(navigator.deviceMemory<=4?24:44)*1048576;
  for(const [k,v] of pool){
   if(v.used===epoch)break;
   if(resident<=limit&&epoch-v.used<90)break;
   pool.delete(k);resident-=v.bytes;g.deleteTexture(v.tex)
  }
  stats64.textureBytes75=resident;stats64.targetBytes75=targets.reduce((v,t)=>v+t.w*t.h*16,0)
 }
 return (data,ls,mask,view,invert,p,blur)=>{

  if(g.isContextLost())throw Error('WebGL2 上下文丢失');
  const w=data.width,h=data.height;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  g.viewport(0,0,w,h);
  epoch++;
  function upload(i,arr,tab,version=''){
   const type=tab?g.TEXTURE_3D:g.TEXTURE_2D;
   g.activeTexture(g.TEXTURE0+i);
   if(!arr){g.bindTexture(type,textures[i]);return}
   const key=(tab?version:oid64(sourceBitmap25))+':'+oid64(arr)+':'+(tab?'t'+tab.n:(i?'m':'p')+w+'x'+h);
   let entry=pool.get(key);
   if(entry){
    pool.delete(key);entry.used=epoch;pool.set(key,entry);
    g.bindTexture(type,entry.tex);stats64.textureHits75++;return
   }
   const tex=g.createTexture();g.bindTexture(type,tex);
   for(const f of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(type,f,g.NEAREST);
   if(tab)g.texImage3D(type,0,g.RGB32F,tab.n,tab.n,tab.n,0,g.RGB,g.FLOAT,arr);
   else g.texImage2D(type,0,i?g.R8:g.RGBA,w,h,0,i?g.RED:g.RGBA,g.UNSIGNED_BYTE,arr);
   const bytes=tab?tab.n**3*16:arr.byteLength;
   pool.set(key,{tex,used:epoch,bytes});resident+=bytes;stats64.textureUploads75++
  }
  let cut=p||ls.length<2?0:Math.max(boundary64(ls),ls.length-4);
  if(cut&&!target75(w,h,cut>4?2:1)){if(ls.length>4)return null;cut=0}
  upload(0,data.data);upload(1,mask);
  if(p){
   g.uniform4fv(u('adj'),p.v.slice(1));g.uniform4fv(u('tone'),p.extra46.skin.slice(0,4));g.uniform2fv(u('fine'),p.extra46.skin.slice(4));
   if(blur&&last[10]!==blur){
    g.activeTexture(g.TEXTURE0+10);g.texImage2D(g.TEXTURE_2D,0,g.R32F,w,h,0,g.RED,g.FLOAT,blur);last[10]=blur
   }
  }
  function pass64(begin,end,under){
  g.uniform1i(u('src'),begin?11:0);
  g.uniform1i(u('offscreen64'),under?1:0);
  g.uniform2f(u('style'),under?4:p?3:view==='mask'?2:view==='overlay'?1:0,invert?1:0);
  for(let i=0;i<4;i++){
   const a=ls[begin+i];
   if(!a||begin+i>=end){g.uniform4f(u('k'+i),0,0,0,0);continue}
   const l=a.lut;upload(i+2,a.mask);upload(i+6,l.data,l,a.token||oid64(l));
   g.uniform3fv(u('lo'+i),l.lo);g.uniform3fv(u('hi'+i),l.hi);
   g.uniform4f(u('k'+i),a.opacity,a.mask?a.density:0,a.inverted?0:1,l.interpolation==='tetra'?1:0)
  }
  g.drawArrays(g.TRIANGLES,0,3);
  }
  const endPoints=[];
  for(let at=cut;at>0;at-=4)endPoints.unshift(at);
  let begin=0,src=null;
  for(const end of [...endPoints].reverse()){
   const found=targets.find(t=>t.key===viewKey64(data,ls,end));
   if(found){begin=end;src=found;stats64.gpuSkipped+=end;break}
  }
  for(const end of endPoints){
   if(end<=begin)continue;
   const k=viewKey64(data,ls,end);
   {
    const dest=targets.find(t=>t!==src);dest.key=null;
    g.activeTexture(g.TEXTURE0+11);g.bindTexture(g.TEXTURE_2D,src?.tex||null);
    g.bindFramebuffer(g.FRAMEBUFFER,dest.fb);
    try{pass64(begin,end,true)}finally{g.bindFramebuffer(g.FRAMEBUFFER,null)}
    dest.key=k;src=dest;stats64.gpuBuilds++
   }
   begin=end
  }
  g.activeTexture(g.TEXTURE0+11);g.bindTexture(g.TEXTURE_2D,src?.tex||null);
  pass64(begin,ls.length,false);trim75();
  if(g.getError()!==g.NO_ERROR)throw Error('WebGL2 纹理不可用');
  return cv
 }
}
let gpu46,proof46=null,ink46=null;
const perf46=window.previewStats46={skinFrames:0,gpuFrames:0,partialFrames:0,pixels:0,fullFrames:0,error:''};
window.drawSpatial29=(data,t)=>{
 proof46=ink46=null;perf46.fullFrames++;
 if(!spatialWorking29||stroke29)return drawSpatial29(data,t);
 const {width:w,height:h}=data,work=spatialWorking29;
 const layers=prepared29(work,w,h,t,true).filter(q=>q.opacity);
 const ordinary=layers.every(q=>{const l=stack28.find(x=>x.id===q.id);return !l?.paste69&&!l?.repair47&&!l?.portrait38&&!hasFx37(l)});
 const m=maskTarget29&&maskFor29(current28()),a=m?rasterMask29(m,w,h,t):null;
 const view=m?maskView29:'result';
 if(m)proof46={data,t,layers,m,a,view,ordinary,source:sourceBitmap25};
 if(!window.safe75&&gpu46!==false&&ordinary&&layers.length<=24&&layers.every(q=>q.blend==='normal'&&!q.lut.oneD&&q.lut.n<=65)){
  try{
   gpu46??=initGPU46();
   const c=gpu46(data,layers,a,view,m?.inverted);
   if(!c)return drawSpatial29(data,t,layers);
   if(gpu)fallback();
   const out=$('after');if(out.width!==w||out.height!==h){out.width=w;out.height=h}
   const x=out.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(c,0,0);
   $('engine').textContent='WebGL2 · '+layers.length+' 层';perf46.gpuFrames++;return true
  }catch(e){gpu46=false;perf46.error=e.message}
 }
 return drawSpatial29(data,t,ordinary?layers:null)
};
// Keep an unpainted reference for this gesture. Only reprocess the changed
// rectangle, including the previous two vertices for smoothing and end caps.
// Synchronous dirty RGBA scratch only. Never loan a mask or layer cache.
let rgba76=new Uint8ClampedArray(0);
function paintDirty46(){
 const f=proof46,s=stroke29?.stroke;
 if(f?.m?.grow75||f?.m?.offset75||stack28?.some(l=>l.clip75))return false;
 if(!f||!s?.after43||f.m!==maskFor29(current28())||f.source!==sourceBitmap25||f.view!==maskView29||!window.viewportIsHQ46())return false;
 const {data,t,layers,m,a,view,ordinary}=f,w=data.width,h=data.height;
 const out=$('after');if(out.width!==w||out.height!==h)return false;
 if(ink46?.s!==s)ink46={s,n:0};
 const start=Math.max(0,ink46.n-3);ink46.n=s.points.length;
 let L=w,T=h,R=0,B=0;
 for(let i=start;i<s.points.length;i++){
  const [x,y]=s.points[i],r=s.size*.5+3*(m.effectsOff30?.feather?0:m.effects30?.feather||0);
  L=Math.min(L,Math.floor(t.tx+(x-r)*t.sx)-3);R=Math.max(R,Math.ceil(t.tx+(x+r)*t.sx)+3);
  T=Math.min(T,Math.floor(t.ty+(y-r)*t.sy)-3);B=Math.max(B,Math.ceil(t.ty+(y+r)*t.sy)+3)
 }
 L=Math.max(0,L);T=Math.max(0,T);R=Math.min(w,R);B=Math.min(h,B);
 if(R<=L||B<=T)return true;
 // Adapted from Compositor TiledLayerRenderer: hard clip output to the cell,
 // keeping surrounding samples for feathering and the smoothed stroke.
 const cell=192;
 // Form the union of cells along the swept brush, not the rectangle between
 // distant endpoints. Redraw each touched cell only once per frame.
 if((R-L)*(B-T)>cell*cell*2&&s.points.length-start>1){
  const tiles=new Set(),step=cell/2;
  const rx=4+Math.ceil((s.size*.5+3*(m.effects30?.feather||0))*t.sx),ry=4+Math.ceil((s.size*.5+3*(m.effects30?.feather||0))*t.sy);
  const xy=i=>{const p=s.points[i],a=s.points[i-1],b=s.points[i+1],k=a&&b?(s.smooth30||0)/400:0;return p.map((v,j)=> (k?v*(1-2*k)+(a[j]+b[j])*k:v)*(j?t.sy:t.sx)+(j?t.ty:t.tx))};
  const cols=Math.ceil(w/cell);
  function add(a,b){
   const x0=Math.max(L,Math.min(a[0],b[0])-rx),x1=Math.min(R,Math.max(a[0],b[0])+rx);
   const y0=Math.max(T,Math.min(a[1],b[1])-ry),y1=Math.min(B,Math.max(a[1],b[1])+ry);
   for(let y=Math.floor(y0/cell);y*cell<y1;y++)for(let x=Math.floor(x0/cell);x*cell<x1;x++)tiles.add(y*cols+x)
  }
  for(let i=start;i<s.points.length;i++){
   const a=xy(Math.max(start,i-1)),b=xy(i),n=Math.max(1,Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))/step));
   let old=a;
   for(let j=1;j<=n;j++){const pos=[mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)];add(old,pos);old=pos}
   if(i<=start+3)add(b,[s.points[i][0]*t.sx+t.tx,s.points[i][1]*t.sy+t.ty])
  }
  for(const id of tiles){
   const x=id%cols*cell,y=Math.floor(id/cols)*cell;
   if(!drawCell(Math.max(L,x),Math.max(T,y),Math.min(R,x+cell),Math.min(B,y+cell)))return false
  }
  stats64.dirtyTiles75+=tiles.size;return true
 }
 for(let y=T;y<B;y+=cell)for(let x=L;x<R;x+=cell){
  if(!drawCell(x,y,Math.min(R,x+cell),Math.min(B,y+cell)))return false
 }
 return true;
 function drawCell(L,T,R,B){
 const W=R-L,H=B-T;
 function crop(src,n=1){
  const size=W*H*n;if(n===4&&rgba76.length<size)rgba76=new Uint8ClampedArray(size);
  const d=n===4?rgba76.subarray(0,size):new Uint8ClampedArray(size);
  for(let y=T;y<B;y++)d.set(src.subarray((y*w+L)*n,(y*w+R)*n),(y-T)*W*n);
  return d
 }
 const route={...t,dirty62:true,tx:t.tx-L,ty:t.ty-T};
 const adjusted=Object.keys(m.effects30||{}).some(k=>!m.effectsOff30?.[k]&&m.effects30[k]!==defaults30[k]);
 let changed;
 if(adjusted){
  if((W+6*(m.effects30.feather||0)*t.sx)*(H+6*(m.effects30.feather||0)*t.sy)>480000)return false;
  changed=rasterMask29({...m},W,H,route,s)
 }else{changed=crop(a);paintStroke43(changed,W,H,route,s)}
 const img=crop(!ordinary&&view!=='mask'&&f.composite?f.composite:data.data,4),mode=ordinary||view==='mask'?view:'overlay';
 if(mode!=='mask'){
  if(ordinary){
   const lower=paintPrefix64(f,L,T,W,H);
   const stack=layers.slice(lower?.j||0).map(l=>({...l,mask:l.id===selected28&&l.mask?changed:l.mask&&crop(l.mask)}));
   compositePixels29(img,stack,lower?.out)
  }else{
   // For texture/portrait effects retain the prepainted composite. Replace
   // the red overlay only; the exact nonlinear stack resolves on release.
   const base=f.composite;if(!base)return false;
   // Base RGBA is already in the tile.
  }
 }
 if(mode!=='result')for(let i=0,j=0;i<changed.length;i++,j+=4){
  if(!img[j+3])continue;
  const v=m.inverted?255-changed[i]:changed[i];
  if(mode==='mask')img[j]=img[j+1]=img[j+2]=v;
  else{
   const q=.42*v/255;
   img[j]=mix(img[j],255,q);img[j+1]=mix(img[j+1],25,q);img[j+2]=mix(img[j+2],25,q)
  }
 }
 out.getContext('2d').putImageData(new ImageData(img,W,H),L,T);
 perf46.partialFrames++;perf46.pixels+=W*H;return true
 }
}
const quickBase46=window.maskQuick29;
window.maskQuick29=()=>{
 if(window.viewportPointerCount30()>=2)return;
 if(stroke29){
  try{if(paintDirty46())return;if(ghost62())return}catch(e){perf46.error=e.message}
 }
 quickBase46()
};
const gestureBase46=window.maskGesture29;
window.maskGesture29={
 start(e){return gestureBase46.start(e)},move(e){gestureBase46.move(e)},
 finish(){
  if(stroke29&&paintFrame29){cancelAnimationFrame(paintFrame29);paintFrame29=0}
  ink46=null;gestureBase46.finish()
 },
 cancel(){ink46=null;gestureBase46.cancel()}
};

// Keep the immutable image, facial region and optional luma field resident
// across slider frames. Final CPU proof and export use the same coefficients.
function skinPreview46(F,ctx,p,mask){
 if(gpu46===false||shape39(p))return false;
 try{
  gpu46??=initGPU46();
  const {raw,a,z,route}=F;
  if(p.v[4]||p.extra46.skin[5]){
   const radius=Math.max(1,Math.min(8,Math.round(p.scale*Math.max(...dimensions38(route))*.011)));
   if(radius!==F.radius46){
    const L=new Float32Array(a*z),d=raw.data;
    for(let i=0,j=0;i<L.length;i++,j+=4)L[i]=.213*d[j]+.715*d[j+1]+.072*d[j+2];
    F.low46=field37(L,a,z,radius);F.radius46=radius
   }
  }
  const cv=gpu46(raw,[],mask,null,false,p,F.low46);
  ctx.clearRect(0,0,a,z);ctx.drawImage(cv,0,0);perf46.skinFrames++;return true
 }catch(e){gpu46=false;perf46.error=e.message;return false}
}
