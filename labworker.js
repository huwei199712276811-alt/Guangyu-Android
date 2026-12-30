// GPL-3.0-or-later. Local memory only, no filesystem.
async function boot37(binary,resources){
 let e;
 const fd=()=>8;
 const {instance}=await WebAssembly.instantiate(binary,{wasi_snapshot_preview1:{fd_close:fd,fd_prestat_get:fd,fd_prestat_dir_name:fd,fd_seek:fd,fd_write:fd,proc_exit(n){throw Error('WASI '+n)},random_get(p,n){crypto.getRandomValues(new Uint8Array(e.memory.buffer,p,n));return 0}}});
 e=instance.exports;e._initialize();
 const input=e.reserve_lab(resources.byteLength);
 new Uint8Array(e.memory.buffer,input,resources.byteLength).set(new Uint8Array(resources));
 function fail(){let p=e.lab_error(),buf=new Uint8Array(e.memory.buffer);throw Error(new TextDecoder().decode(buf.subarray(p,buf.indexOf(0,p)))||'光谱资源无效')}
 if(!e.init_lab())fail();
 return (film,paper,cfg,n)=>{
  if(![13,20].includes(cfg.length)||!cfg.every(Number.isFinite))throw Error('光谱参数数量或数值无效');
  const settings=new Float64Array(e.memory.buffer,e.lab_cfg(),20);
  settings.set([1,1,1,1,1,0,0],13);settings.set(cfg);
  if(!e.render_lab(film,paper,n))fail();
  return new Float32Array(e.memory.buffer,e.lab_buf(),n*n*n*3).slice()
 }
}
if(typeof module==='object')module.exports=boot37;
else{
 let runtime;
 self.onmessage=async({data:q})=>{
  try{
   if(q.binary){runtime=await boot37(q.binary,q.resources);postMessage({ready:true});return}
   const a=runtime(q.film,q.paper,q.cfg,q.n);postMessage({a},[a.buffer])
  }catch(x){postMessage({error:x.message})}
 }
}
