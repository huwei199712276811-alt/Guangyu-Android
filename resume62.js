// Private, single-slot recovery. Commit media and metadata atomically. Blob data is
// copied out of transient content URIs when first imported, never on every stroke.
const drafts62=el32('div',{id:'drafts62'},'<button id="resume62" disabled>本机草稿</button><button id="forget62" disabled>清除</button>');
$('import32').after(drafts62);
let db62,latest62=null,dirty62=0,written62=0,queued62=false,saving62=null,delay62=0,restoring62=false,exclude62=null,failed62=false,epoch62=0,loading62=true;
const refs62=new WeakMap();
function openDB62(){
 if(!db62)db62=new Promise((ok,no)=>{
  const r=indexedDB.open('studio-session62',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('cache');
  r.onsuccess=()=>ok(r.result);r.onerror=()=>{db62=null;no(r.error)}
 });
 return db62
}
function txn62(t){return new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=()=>no(t.error||Error('存储中断'))})}
function access62(o,key){return new Promise((ok,no)=>{const r=o.get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function showDraft62(){
 $('forget62').disabled=$('resume62').disabled=!latest62;
 $('resume62').textContent=latest62?'继续上次编辑 · '+new Date(latest62.rec.time).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}):'本机草稿 · 自动保存';
 if(failed62)$('resume62').textContent=latest62?'恢复上次成功保存':'本次未保存'
}
function failDraft62(e){
 console.warn('draft62',e?.message);
 if(!failed62)toast('草稿未能保存或读取，请检查空间并导出工程备份');
 failed62=true;showDraft62()
}
function canSave62(){return !loading62&&!restoring62&&!!sourceBitmap25&&pairs[active]?.s===window.loadedPhoto33&&!!window.loadedPhoto33&&window.loadedPhoto33!==exclude62}
function markDraft62(){
 if(!canSave62())return;
 dirty62++;clearTimeout(delay62);delay62=setTimeout(()=>flush62(false),630)
}
async function media62(f){
 const blob=new Blob([await f.arrayBuffer()],{type:f.type});
 return {name:f.name,type:f.type,time:f.lastModified,blob}
}
async function write62(){
 const revision=dirty62,generation=epoch62;
 const rec=getRecord(),known=new Set(latest62?.ids||[]),ids=new Set(),add=new Map();
 function put(v,file=false){
  if(!v)return v;
  let k=refs62.get(v);
  if(!k){k=uid31();refs62.set(v,k)}
  ids.add(k);if(!known.has(k))add.set(k,{file,v});
  return k
 }
 rec.name=rec.name.slice(0,100);rec.src=rec.src.map(f=>put(f,true));rec.dst=rec.dst.map(f=>put(f,true));
 rec.base=put(rec.base);
 for(const l of rec.stack28||[]){
  l.base=put(l.base);if(l.paste69)l.paste69={...l.paste69,file:put(l.paste69.file)};
  for(const [k,m] of Object.entries(l.masks29||{}))l.masks29[k]={...m,import30:put(m.import30)}
 }
 const state={rec,ids:[...ids],project:projectId,tool:body32.classList.contains('looks35')?'looks':body32.dataset.tool32,
  pane:body32.dataset.editPane,compact:compact43,brush:maskTool29,view:maskView29,fold:closed61(),
  path:geo31==='poly'&&!edit62?path31.map(p=>p.slice()):null,op:$('mode62').value};
 const db=await openDB62();
 // Stage one detached media file at a time. Only the final transaction can
 // publish the new document. Evict stale orphan media after a failed save.
 for(const [key,obj] of add)if(obj.file){
  const media=await media62(obj.v);
  if(generation!==epoch62)return;
  const staging=db.transaction('cache','readwrite');
  staging.objectStore('cache').put(media,key);await txn62(staging);
  add.delete(key)
 }
 const all=await new Promise((resolve,reject)=>{
  const r=db.transaction('cache').objectStore('cache').getAllKeys();
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 });
 if(generation!==epoch62||rec.assetIds31?.[rec.pairs[rec.active]?.s]!==maskKey29())return;
 const tx=db.transaction('cache','readwrite'),o=tx.objectStore('cache'),finished=txn62(tx);
 try{
  for(const k of all)if(k!=='current'&&!ids.has(k))o.delete(k);
  for(const [k,obj] of add)o.put(obj.v,k);
  o.put(state,'current')
 }catch(e){tx.abort();await finished.catch(()=>{});throw e}
 await finished;
 if(generation!==epoch62)return;
 latest62=state;written62=revision;failed62=false;showDraft62()
}
function flush62(force=true){
 if(!canSave62())return Promise.resolve();
 if(force)dirty62++;
 clearTimeout(delay62);
 if(saving62){queued62=true;return saving62.then(()=>saving62||undefined)}
 if(!force&&(window.viewportPointerCount30()||stroke29||dragActive||busy||touch62)){delay62=setTimeout(()=>flush62(false),550);return Promise.resolve()}
 if(written62===dirty62)return Promise.resolve();
 saving62=write62().catch(failDraft62).finally(()=>{
  saving62=null;
  if(queued62){queued62=false;flush62(false)}
 });
 return saving62
}
async function restore62(automatic){
 if(!latest62||restoring62||busy||automatic&&src.length)return;
 if(!automatic&&window.loadedPhoto33&&dirty62!==written62){await flush62();if(failed62)return}
 const original=latest62,generation=epoch62;
 restoring62=true;
 try{
  const rec=typeof structuredClone==='function'?structuredClone(original.rec):JSON.parse(JSON.stringify(original.rec)),db=await openDB62(),o=db.transaction('cache').objectStore('cache'),map=new Map();
  await Promise.all(original.ids.map(async k=>{const v=await access62(o,k);if(!v)throw Error('草稿内容缺失');map.set(k,v)}));
  const read=(k,file=false)=>{
   if(!k)return k;
   let v=map.get(k);if(!v)throw Error('草稿资源缺失');
   if(file)v=new File([v.blob],v.name,{type:v.type,lastModified:v.time});
   refs62.set(v,k);return v
  };
  rec.src=rec.src.map(k=>read(k,true));rec.dst=rec.dst.map(k=>read(k,true));rec.base=read(rec.base);
  for(const l of rec.stack28||[]){
   l.base=read(l.base);if(l.paste69)l.paste69.file=read(l.paste69.file);
   for(const m of Object.values(l.masks29||{}))m.import30=read(m.import30)
  }
  if(generation!==epoch62||busy||automatic&&(src.length||body32.dataset.tab23!=='home'))return;
  rec.id=original.project||null;
  applyRecord(rec);
  const f=rec.src[rec.pairs[rec.active].s];
  for(let n=0;n<360&&window.loadedPhoto33!==f&&pairs[active]?.s===f;n++)await new Promise(ok=>setTimeout(ok,50));
  if(pairs[active]?.s!==f)return;
  if(window.loadedPhoto33!==f)throw Error('原片未恢复');
  if(original.tool==='mask'){
   open32('mask');$('mode62').value=original.op||'add';
   if(original.compact&&maskFor29(current28())){compact43=true;maskTool29=original.brush;maskView29=original.view;if(maskTool29!=='pan')loadPen43(maskTool29);refreshMask29();renderImage()}
   if(original.path?.length){start31('poly');path31=original.path;window.outline62()}
  }else if(['layers','film'].includes(original.tool))open32(original.tool);
  else if(original.tool==='looks'&&!body32.classList.contains('looks35'))goLooks35.click();
  else if(original.pane)Array.from($('editTabs').children).find(b=>b.dataset.edit===original.pane)?.click();
  setDrawer61(!!original.fold);sizePicture();failed62=false;
  toast('已恢复本机草稿')
 }catch(e){failDraft62(e)}finally{restoring62=false}
}
$('resume62').onclick=()=>restore62(false);
$('forget62').onclick=async()=>{
 if(!latest62||restoring62||!confirm('清除本机草稿？当前照片本次不再自动保存。已保存工程不受影响。'))return;
 epoch62++;exclude62=window.loadedPhoto33;clearTimeout(delay62);
 try{const db=await openDB62(),t=db.transaction('cache','readwrite');t.objectStore('cache').clear();await txn62(t);latest62=null;failed62=false;showDraft62()}catch(e){failDraft62(e)}
};
async function initDraft62(){
 try{const db=await openDB62();latest62=await access62(db.transaction('cache').objectStore('cache'),'current');showDraft62();
  if(latest62&&!src.length&&!busy&&body32.dataset.tab23==='home')await restore62(true)
 }catch(e){failDraft62(e)}finally{loading62=false;if(window.loadedPhoto33&&(!latest62||!latest62.rec?.assetIds31?.includes(maskKey29())))markDraft62()}
}
window.saveSession62=()=>{if(stroke29)window.maskGesture29.pinch62();return flush62()};
window.status62=()=>({saved:latest62?.rec.time||0,dirty:dirty62!==written62,loading:loading62||restoring62,failed:failed62,media:latest62?.ids.length});
const originalLoad62=loadPreview;
loadPreview=async function(...args){const v=await originalLoad62.apply(this,args);if(canSave62())flush62();return v};
const replace62=replaceMask29;
replaceMask29=function(...args){
 const old=maskFor29(args[0]);replace62(...args);
 if(old&&old!==args[1]){inkCache43.delete(old);maskCache29.delete(old);processedCache30.delete(old);baseCache43.delete(old)}
 markDraft62()
};
const compile62=requestCompile;requestCompile=function(...args){markDraft62();return compile62(...args)};
for(const k of ['pointerup','input','change','click','wheel'])document.addEventListener(k,()=>{if(editing61()||k==='input')markDraft62()},true);
window.addEventListener('pagehide',window.saveSession62);
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.saveSession62()});
setTimeout(initDraft62,0);
