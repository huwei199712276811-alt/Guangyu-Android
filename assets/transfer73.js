// Invoked in a confirmed, top-level HTTPS document. No persistent hooks.
(function(site,op,key,attempt){
 const collect=(root,depth=0)=>{
  const items=[...root.querySelectorAll('input[type=file],button,[role=button],label,[aria-label],[data-testid],[data-dropzone]')];
  if(depth<3){
   const walk=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT);let steps=0,n;
   while((n=walk.nextNode())&&steps++<1800)if(n.shadowRoot)items.push(...collect(n.shadowRoot,depth+1))
  }
  return items
 };
 const data=key?window[key]:null;if(key)delete window[key];
 if(site==='photopea'){
  if(!window.pp73||pp73.state()!=='ready')return 'waiting';
  if(!data)return 'ready';
  const parts=bytes(data),total=parts.reduce((n,a)=>n+a.length,0),out=new Uint8Array(total);
  let at=0;for(const p of parts){out.set(p,at);at+=p.length}
  return pp73.load(out.buffer)?'opening':'waiting'
 }
 function bytes(p){return p.map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)))}
 const els=collect(document),text=e=>[e.id,e.name,e.getAttribute('aria-label'),e.title,e.getAttribute('data-testid'),e.className,e.textContent?.slice(0,64)].join(' ');
 const visible=e=>e.getClientRects().length&&!e.disabled&&e.getAttribute('aria-disabled')!=='true';
 const positive=/lens|visual.?search|image.?search|search.?by.?image|搜图|图片搜索|视觉搜索|以图|camera|相机|cbir|sbi|upload.?image|图像搜索|上传图片/i;
 const forbidden=/avatar|profile|account|pin.?creat|create.?pin|product.?feed|头像|创建图钉|个人资料|上传视频/i;
 const contexts=e=>[text(e),text(e.parentElement||e),e.closest('form')?.getAttribute('action')||''].join(' ');
 const candidates=els.filter(e=>e.matches('input[type=file]:not(:disabled)')&&!forbidden.test(contexts(e))&&(!e.accept||/image|jpeg|jpg|\*\/\*/i.test(e.accept))).map(e=>{
  const ctx=contexts(e);
  let score=Number(positive.test(ctx))*10+Number(/image|jpeg|jpg/i.test(e.accept))*2+Number(visible(e))+Number(!!e.closest('[role=dialog],dialog[open]'))*3;
  if(site==='pinterest'&&!positive.test(ctx)&&!positive.test(e.closest('[role=dialog],dialog[open]')?text(e.closest('[role=dialog],dialog[open]')):''))score=-1;
  return {e,score}
 }).filter(t=>t.score>=0).sort((a,b)=>b.score-a.score);
 const field=candidates.length&&(candidates.length===1||candidates[0].score>candidates[1].score)?candidates[0].e:null;
 const triggers={pinterest:/\blens\b|visual.?search|search.?by.?image|以图搜图|视觉搜索|图片搜索/i,
  bing:/sbi.?btn|sb_sbi|visual.?search|search.?by.?image|以图搜图|图像搜索|按图像搜索/i,
  yandex:/cbir|search.?by.?image|поиск по картин|图片搜索|视觉搜索/i,
  lens:/search.?by.?image|google.?lens|按图搜索|以图搜图|按图像搜索|用图片搜索/i};
 if(!data){
  if(op==='paste'||field)return 'ready';
  if(candidates.length>1)return 'ambiguous';
  if(attempt&&triggers[site]){
   const launch=els.find(e=>visible(e)&&!e.matches('input,form')&&triggers[site].test(text(e))&&!forbidden.test(text(e)));
   if(launch){launch.click();return 'triggered'}
  }
  if(els.some(e=>visible(e)&&e.matches('[data-dropzone]')))return 'dropzone';
  return 'waiting'
 }
 const file=new File(bytes(data),'selection.jpg',{type:'image/jpeg',lastModified:Date.now()});
 const dt=new DataTransfer();dt.items.add(file);
 if(op!=='paste'&&field){
  try{
   const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'files').set;
   setter.call(field,dt.files);
   if(!field.files?.length||field.files[0].size!==file.size)return 'failed';
   for(const n of ['input','change'])field.dispatchEvent(new Event(n,{bubbles:true,composed:true}));
   return 'filled'
  }catch{}
 }
 if(op!=='paste'&&candidates.length>1)return 'ambiguous';
 const target=els.find(e=>visible(e)&&e.matches('[data-dropzone],[role=dialog]')&&!forbidden.test(text(e)))||document.activeElement||document.body;
 if(!target)return 'failed';
 const emit=(n,event)=>{
  let taken=false;try{taken=!target.dispatchEvent(event())}catch{}return taken
 };
 if(op==='paste'){
  const pasteTarget=document.activeElement||target;
  try{const e=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true,composed:true});
   if(e.clipboardData?.files?.length&&!pasteTarget.dispatchEvent(e))return 'pasted'}catch{}
 }
 if(site!=='pinterest'||field||positive.test(contexts(target))){
  for(const n of ['dragenter','dragover','drop']){
   const used=emit(n,()=>new DragEvent(n,{dataTransfer:dt,bubbles:true,cancelable:true,composed:true}));
   if(n==='drop'&&used)return 'dropped'
  }
 }
 return 'failed'
})
