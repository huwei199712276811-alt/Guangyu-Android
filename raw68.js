async function rawDecode68(f){
 if(f.size>100*1048576)throw Error('RAW 超过 100 MB');
 const response=await fetch('./lab/libraw.wasm');
 if(!response.ok)throw Error('无法读取 RAW 解码器');
 const wasm=URL.createObjectURL(new Blob([await response.arrayBuffer()],{type:'application/wasm'}));
 const workerURL=URL.createObjectURL(new Blob([__RAW_WORKER68__.replace('new URL("libraw.wasm",import.meta.url).href',JSON.stringify(wasm))],{type:'text/javascript'}));
 let worker,timer;
 try{
  const a=new Uint8Array(await f.arrayBuffer());
  worker=new Worker(workerURL,{type:'module'});
  return await new Promise((ok,fail)=>{
   timer=setTimeout(()=>fail(Error('RAW 解码超时')),60000);
   worker.onerror=e=>fail(Error(e.message||'无法运行 RAW 解码器'));
   worker.onmessage=({data})=>data.bitmap?ok(data.bitmap):fail(Error(data.error));
   worker.postMessage(a,[a.buffer])
  })
 }finally{clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(workerURL);URL.revokeObjectURL(wasm)}
}
