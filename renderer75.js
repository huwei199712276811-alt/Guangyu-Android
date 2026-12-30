// Coordinates are original source pixels. Morphology samples the apron before trimming.
const rasterBase75=rasterMask29,outputs75=new WeakMap();
function morphology75(input,W,H,rx,ry,bigger){
 function axis(src,n,rows,r,step,pitch){
  if(!r)return src;
  const dst=new Uint8Array(src.length),deque=new Int32Array(n);
  for(let j=0;j<rows;j++){
   let l=0,h=0;const base=j*pitch;
   for(let i=0;i<n+r;i++){
    if(i<n){
     const v=src[base+i*step];
     while(h>l&&(bigger?src[base+deque[h-1]*step]<=v:src[base+deque[h-1]*step]>=v))h--;
     deque[h++]=i
    }
    while(h>l&&deque[l]<i-2*r)l++;
    if(i>=r)dst[base+(i-r)*step]=src[base+deque[l]*step]
   }
  }
  return dst
 }
 return axis(axis(input,W,H,rx,1,W),H,W,ry,W,1)
}
rasterMask29=function(m,w,h,t,extra=null){
 const grow=m.grow75||0,[x,y]=m.offset75||[0,0];
 if(!x&&!y&&!grow)return rasterBase75(m,w,h,t,extra);
 const key=[w,h,t.sx,t.sy,t.tx,t.ty].join(',');
 const cached=outputs75.get(m);if(!extra&&cached?.key===key)return cached.data;
 const rx=Math.round(Math.abs(grow)*t.sx),ry=Math.round(Math.abs(grow)*t.sy),W=w+2*rx,H=h+2*ry;
 if(W*H>16000000)throw Error('选区扩展过大，请减小半径');
 const s=extra&&(x||y)?{...extra,points:extra.points.map(([i,j])=>[i-x,j-y])}:extra;
 let data=rasterBase75(m,W,H,{...t,tx:t.tx+x*t.sx+rx,ty:t.ty+y*t.sy+ry},s);
 if(rx||ry){
  const result=morphology75(data,W,H,rx,ry,(grow>0)!==!!m.inverted);
  data=new Uint8Array(w*h);
  for(let i=0;i<h;i++)data.set(result.subarray((i+ry)*W+rx,(i+ry)*W+rx+w),i*w)
 }
 if(!extra&&w*h<=3500000)outputs75.set(m,{key,data});
 return data
};
// Copy-on-write effective coverage. The lower layer is never changed.
const prepareBase75=prepared29,clips75=new Map();
function rememberClip75(key,mask){
 if(mask.length>3000000)return;
 while(clips75.size>=3)clips75.delete(clips75.keys().next().value);
 clips75.set(key,mask)
}
prepared29=function(work,w,h,t,draft=true){
 const rows=prepareBase75(work,w,h,t,draft);
 if(!stack28?.some(l=>l.clip75))return rows;
 const index=new Map(stack28.map((l,i)=>[l.id,i])),map=new Map(rows.map(q=>[q.id,q]));
 for(const q of rows){
  const j=index.get(q.id),l=stack28[j];
  if(!l?.clip75)continue;
  const below=stack28[j-1],a=below&&map.get(below.id);
  if(!a?.opacity){q.opacity=0;continue}
  const reuse=draft&&!stroke29&&w*h<=3000000;
  const key=reuse&&JSON.stringify([maskKey29(),w,h,t.sx,t.sy,t.tx,t.ty,oid64(below.paste69),a.id,a.opacity,oid64(a.mask),a.density,a.inverted,q.id,oid64(q.mask),q.density,q.inverted]);
  if(reuse&&clips75.has(key)){q.mask=clips75.get(key);q.density=1;q.inverted=false;continue}
  const mask=new Uint8Array(w*h);
  const strength=(b,i)=>b.mask?1-b.density*(b.inverted?b.mask[i]/255:1-b.mask[i]/255):1;
  if(below.paste69){
   const p=below.paste69,b=bitmaps69.get(p.file),tile=b&&raster71(b,t,w,h,p.geo71||baseGeo71(p,b));
   if(tile)for(let y=0,k=3;y<tile.ch;y++)for(let x=0;x<tile.cw;x++,k+=4){
    const i=(tile.up+y)*w+x+tile.left;mask[i]=Math.round(tile.s[k]*a.opacity*strength(a,i)*strength(q,i))
   }
  }else for(let i=0;i<mask.length;i++)mask[i]=Math.round(255*a.opacity*strength(a,i)*strength(q,i));
  if(reuse)rememberClip75(key,mask);
  q.mask=mask;q.density=1;q.inverted=false
 }
 return rows
};
const unpack75=unpackProject;
unpackProject=async function(file){
 const r=await unpack75(file);
 for(const l of r.stack28||[]){
  if(l.group75!=null&&(typeof l.group75!=='string'||l.group75.length>48))throw Error('分组无效');
  for(const m of Object.values(l.masks29||{})){
   if(m.grow75!=null&&(!Number.isInteger(m.grow75)||Math.abs(m.grow75)>96))throw Error('选区半径无效');
   if(m.offset75&&(!Array.isArray(m.offset75)||m.offset75.length!==2||m.offset75.some(v=>!Number.isFinite(v)||Math.abs(v)>100000)))throw Error('蒙版位置无效')
  }
 }
 return r
};
window.trim75=()=>{
 rgba76=new Uint8ClampedArray(0);clips75.clear();cpu64.frame=null;cpu64.tiles.clear();flat63.clear();pixelStore71.clear();lower69=null;
 promoted68=null;lastProxy68='';window.clearSpatial75?.()
};
const view75={start:0,last:0,quality:navigator.deviceMemory<=4?720000:1300000};
window.liveBudget75=()=>view75.quality;
window.cost75=(ms,live)=>{
 if(live){
  view75.last=ms;
  const old=view75.quality;
  // Require sustained pressure or headroom to avoid reallocating on every tick.
  const levels=[360000,520000,720000,1000000,1300000,1800000],idx=levels.indexOf(old);
  view75.slow=ms>26?(view75.slow||0)+1:0;view75.fast=ms<10?(view75.fast||0)+1:0;
  if(view75.slow>=2||view75.fast>=6){
   view75.quality=levels[Math.max(0,Math.min(5,idx+(view75.slow?-1:1)))];
   view75.slow=view75.fast=0
  }
 }
};
window.addEventListener('pagehide',()=>window.trim75());
