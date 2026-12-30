(()=>{
 const seen=new Set(),out=[];
 for(const e of document.images){
  const r=e.getBoundingClientRect(),src=e.currentSrc||e.src;
  if(!e.complete||r.width<55||r.height<54||Math.max(e.naturalWidth,e.naturalHeight)<155||
     !/^https:\/\//i.test(src)||src.length>4096||seen.has(src))continue;
  seen.add(src);
  out.push([src,e.naturalWidth,e.naturalHeight,r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth?0:1]);
  if(out.length>=160)break;
 }
 return out.sort((a,b)=>a[3]-b[3]).slice(0,36)
})()
