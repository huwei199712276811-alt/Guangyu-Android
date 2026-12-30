// Dedicated worker. Prefixes retain the original double precision between
// layers. Quantization only occurs on final write, never per layer.
const tables64=new Map(),prefix64=new Map(),MiB64=1048576;
let tableBytes64=0,prefixBytes64=0;
function touch64(store,k){const v=store.get(k);store.delete(k);store.set(k,v);return v}
function combine64(working,n,stats){
 if(working.length===1&&working[0].blend==='normal'&&working[0].opacity===1&&working[0].lut.n===n)return null;
 const result=identity(n),data=result.data,tmp=[0,0,0];
 result.name='多图层合成';
 const keys=[];let key=String(n);
 for(const a of working){
  key+='|'+JSON.stringify([a.token,a.solid,a.opacity,a.blend]);keys.push(key)
 }
 let first=working.length;
 while(first&&!prefix64.has(keys[first-1]))first--;
 let input=first?touch64(prefix64,keys[first-1]):data;
 stats.skip=first;
 const size=data.length*8,limit=16*MiB64;
 if(size>limit){
  // A large lattice is handled by the original streaming loop without double buffers.
  for(let i=0;i<data.length;i+=3){
   let r=data[i],g=data[i+1],b=data[i+2];
   for(const a of working){
    evalLut(a.lut,r,g,b,tmp);
    const normal=a.blend==='normal',v=a.opacity;
    r=mix(r,normal?tmp[0]:blend28(clamp(r),clamp(tmp[0]),a.blend),v);
    g=mix(g,normal?tmp[1]:blend28(clamp(g),clamp(tmp[1]),a.blend),v);
    b=mix(b,normal?tmp[2]:blend28(clamp(b),clamp(tmp[2]),a.blend),v)
   }
   data[i]=r;data[i+1]=g;data[i+2]=b
  }
  stats.mix=working.length;return result
 }
 for(let j=first;j<working.length;j++){
  const a=working[j],normal=a.blend==='normal',v=a.opacity;
  const last=j===working.length-1;
  // Cache lower surfaces before the frequently varying topmost layer.
  const keep=!last||size<=MiB64;
  let dest=data;
  if(keep){
   while(prefixBytes64+size>limit||prefix64.size>=24){
    const k=prefix64.keys().next().value,old=prefix64.get(k);
    prefix64.delete(k);prefixBytes64-=old.byteLength;
    if(old.length===data.length&&old!==input)dest=old
   }
   if(dest===data)dest=new Float64Array(data.length)
  }
  for(let i=0;i<data.length;i+=3){
   const r=input[i],g=input[i+1],b=input[i+2];
   evalLut(a.lut,r,g,b,tmp);
   dest[i]=mix(r,normal?tmp[0]:blend28(clamp(r),clamp(tmp[0]),a.blend),v);
   dest[i+1]=mix(g,normal?tmp[1]:blend28(clamp(g),clamp(tmp[1]),a.blend),v);
   dest[i+2]=mix(b,normal?tmp[2]:blend28(clamp(b),clamp(tmp[2]),a.blend),v)
  }
  if(keep){prefix64.set(keys[j],dest);prefixBytes64+=size}
  input=dest;stats.mix++
 }
 if(input!==data)data.set(input);
 return result
}
function run64(msg){
 const {entries,payload,selected,n}=msg,changed=[],working=[],supplied=new Map(payload.map(v=>[v.token,v]));
 const stats={skip:0,mix:0,compiled:0,hits:0,uploads:payload.length,downloads:0,active:entries.length};
 let selectedToken=null;
 if(entries.some(e=>!tables64.has(e.token)&&!supplied.has(e.token)))return {missing:true};
 for(const e of entries){
  let lut;
  if(tables64.has(e.token)){lut=touch64(tables64,e.token);stats.hits++}
  else{
   const l=supplied.get(e.token);
   lut=compile(l.base,l.params||neutral(),l.ref,e.k);stats.compiled++;
   tables64.set(e.token,lut);tableBytes64+=lut.data.byteLength+(lut.oneD?.data?.byteLength||0)
  }
  if(!e.have&&!changed.some(pair=>pair[0]===e.token))changed.push([e.token,lut]);
  if(e.id===selected)selectedToken=e.token;
  if(!e.visible||e.opacity<=0)continue;
  if(e.solid){
   const hex=/^#[0-9a-f]{6}$/i.test(e.solid)?e.solid:'#d19759',c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),v=[0,0,0];
   evalLut(lut,...c,v);lut=identity(2);
   for(let j=0;j<lut.data.length;j+=3)lut.data.set(v,j)
  }
  working.push({id:e.id,token:e.token,solid:e.solid,opacity:e.opacity,blend:e.blend,lut})
 }
 while(tableBytes64>16*MiB64||tables64.size>24){
  const k=tables64.keys().next().value,v=tables64.get(k);
  tableBytes64-=v.data.byteLength+(v.oneD?.data?.byteLength||0);tables64.delete(k)
 }
 const lut=combine64(working,n,stats);
 for(const a of working)if(!a.solid)a.lut=null;
 stats.bytes=tableBytes64+prefixBytes64;stats.downloads=changed.length;
 return {lut,working,selectedToken,changed,known:[...tables64.keys()],stats}
}
const prev64=onmessage;
onmessage=e=>{
 if(e.data.job!=='layers64')return prev64(e);
 try{const data=run64(e.data);postMessage({type:'done',data},data.lut?[data.lut.data.buffer]:[])}
 catch(err){postMessage({type:'error',error:err.message})}
};
