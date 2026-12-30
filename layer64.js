// Layer identity is document-local. External tables and shapers are immutable.
// Send payloads once per new grade, and restore stable table identities on hits.
let serial64=0,link64=null;
const sharedGrades69=new Map(),gradeKeys64=new Map(),objIds64=new WeakMap();
function oid64(obj){
 if(!obj||typeof obj!=='object')return 0;
 if(!objIds64.has(obj))objIds64.set(obj,++serial64);
 return objIds64.get(obj)
}
const stats64=window.layerPerf64={textureUploads75:0,textureHits75:0,dirtyTiles75:0,worker:null,retries:0,fallback:0,dirtySkipped:0,dirtyFrames:0,gpuSkipped:0,gpuBuilds:0,cpuSkipped:0,cpuBuilds:0};
function describe64(l,n,draft){
 const p=l.params,b=l.base;
 const k=b?.n&&Object.keys(p?.cubeNodeEdits||{}).length?b.n:(draft?Math.min(33,+(l.size||n)):+(l.size||n));
 const sig=JSON.stringify([k,oid64(b),oid64(b?.data),oid64(b?.oneD?.data),b?.lo,b?.hi,b?.interpolation,p,l.ref]);
 let e=gradeKeys64.get(l.id);
 if(e?.sig!==sig){
  e=sharedGrades69.get(sig)||{sig,token:++serial64};
  gradeKeys64.set(l.id,e);
  sharedGrades69.delete(sig);
  if(sig.length<=32768)sharedGrades69.set(sig,e);
  if(sharedGrades69.size>96)sharedGrades69.delete(sharedGrades69.keys().next().value)
 }
 return {id:l.id,k,token:e.token,visible:l.visible,opacity:l.opacity/100,blend:l.blend,solid:l.type==='solid'?(l.fillColor30||'#d19759'):null}
}
async function dispatch64(w,layers,selected,n,draft){
 if(link64?.w!==w)link64={w,known:new Set(),sent:new Map()};
 const state=link64,entries=[],payload=[],ids=new Set(layers.map(l=>l.id));
 for(const id of gradeKeys64.keys())if(!ids.has(id))gradeKeys64.delete(id);
 for(const l of layers){
  if((!l.visible||l.opacity<=0)&&l.id!==selected)continue;
  const x=describe64(l,n,draft);
  x.have=state.sent.has(x.token);
  entries.push(x);
  if(!state.known.has(x.token)&&!payload.some(y=>y.token===x.token))payload.push({token:x.token,base:l.base,params:l.params,ref:l.ref})
 }
 const msg={job:'layers64',entries,payload,selected,n};
 let r;
 try{
  r=await runWorker(w,msg);
  if(r.missing){
   stats64.retries++;
   state.known.clear();
   msg.payload=entries.map(x=>{const l=layers.find(a=>a.id===x.id);return {token:x.token,base:l.base,params:l.params,ref:l.ref}});
   r=await runWorker(w,msg)
  }
  const tables=new Map(r.changed);
  for(const e of entries){
   if(!tables.has(e.token))tables.set(e.token,state.sent.get(e.token));
   if(!tables.get(e.token))throw Error('图层缓存不完整')
  }
  for(const a of r.working)if(!a.lut)a.lut=tables.get(a.token);
  r.selected=tables.get(r.selectedToken)||null;
  if(!r.lut)r.lut=r.working[0].lut;
  state.known=new Set(r.known);state.sent=tables;
  stats64.worker=r.stats;return r
 }catch(e){state.known.clear();state.sent.clear();throw e}
}
// Separate viewport inputs, masks and order from the color-only lattice keys.
// An immutable mask raster has a distinct identity whenever its content changes.
function boundary64(ls){
 const j=ls.findIndex(a=>a.id===selected28);
 return j>=0?j:Math.max(0,ls.length-1)
}
function viewKey64(data,ls,n){
 return JSON.stringify([oid64(sourceBitmap25),oid64(data),data.width,data.height,ls.slice(0,n).map(a=>[
  a.id,a.token||oid64(a.lut),a.solid,a.opacity,a.blend,oid64(a.mask),a.density,a.inverted])])
}
const cpu64={key:null,frame:null,tiles:new Map()},tile64=64;
function resetCPU64(key){
 if(key===cpu64.key)return;
 cpu64.key=key;cpu64.frame=null;cpu64.tiles.clear()
}
function renderCPU64(d,data,layers){
 const j=boundary64(layers);
 if(!j||data.width*data.height*12>32*1048576)return false;
 const key=viewKey64(data,layers,j);
 resetCPU64(key);
 try{
  if(!cpu64.frame){
   const dst=new Float32Array(data.width*data.height*3);
   compositePixels29(d,layers.slice(0,j),null,dst);
   cpu64.tiles.clear();cpu64.frame=dst;stats64.cpuBuilds++
  }else stats64.cpuSkipped+=j;
  compositePixels29(d,layers.slice(j),cpu64.frame);return true
 }catch(e){cpu64.frame=null;return false}
}
// During pencil motion never read pixels from WebGL. Retain only touched
// lower tiles for a GPU viewport, or crop an existing CPU checkpoint.
function paintPrefix64(f,x,y,W,H){
 const j=boundary64(f.layers);
 if(!j)return null;
 const {data,layers}=f,w=data.width,h=data.height;
 const key=f.underKey64??=viewKey64(data,layers,j);
 resetCPU64(key);
 const out=new Float64Array(W*H*3);
 if(cpu64.frame){
  for(let i=0;i<H;i++){
   const offset=((i+y)*w+x)*3;
   out.set(cpu64.frame.subarray(offset,offset+W*3),i*W*3)
  }
  stats64.dirtySkipped+=j
 }else{
  for(let top=y-y%tile64;top<y+H;top+=tile64)for(let left=x-x%tile64;left<x+W;left+=tile64){
   const id=top*w+left,tw=Math.min(w-left,tile64),th=Math.min(h-top,tile64);
   let v=cpu64.tiles.get(id);
   if(!v){
    const extract=(a,k)=>{
     const dst=new Uint8ClampedArray(tw*th*k);
     for(let i=0;i<th;i++){
      const start=((top+i)*w+left)*k;
      dst.set(a.subarray(start,start+tw*k),i*tw*k)
     }
     return dst
    };
    v=new Float64Array(tw*th*3);
    compositePixels29(extract(data.data,4),layers.slice(0,j).map(a=>({...a,mask:a.mask&&extract(a.mask,1)})),null,v);
    if(cpu64.tiles.size>=64)cpu64.tiles.delete(cpu64.tiles.keys().next().value)
   }else{cpu64.tiles.delete(id);stats64.dirtySkipped+=j}
   cpu64.tiles.set(id,v);
   const start=Math.max(x,left),count=Math.min(x+W,left+tw)-start;
   for(let i=Math.max(y,top);i<Math.min(y+H,top+th);i++){
    const offset=((i-top)*tw+start-left)*3;
    out.set(v.subarray(offset,offset+count*3),((i-y)*W+start-x)*3)
   }
  }
 }
 stats64.dirtyFrames++;return {j,out}
}
