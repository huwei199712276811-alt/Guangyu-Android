function db51(){return new Promise((resolve,reject)=>{const r=indexedDB.open('lut-training51',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function store51(mode,action){const db=await db51();try{return await new Promise((resolve,reject)=>{const t=db.transaction('photos',mode),r=action(t.objectStore('photos'));t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}finally{db.close()}}
let center51;
function openTraining51(current){
 if(center51?.open)return;
 const dlg=document.createElement('dialog');center51=dlg;dlg.id='center56';
 dlg.innerHTML=`<header><div><span class="tag56">LUT STUDIO　/　AI</span><br><strong>训练与模型中心</strong></div><button class="thin56" data-a="close">完成</button></header>
 <nav><button data-a="labelPage">标注</button><button data-a="fitPage">训练</button><button data-a="modelPage">模型</button></nav>
 <section data-a="labelBody"><div class="row56"><select data-a="list" aria-label="当前训练照片"></select><button class="thin56" data-a="import">＋ 添加照片</button><input type="file" accept="image/*" multiple hidden></div>
 <div class="row56"><button data-a="current">＋ 加入当前原片</button></div>
 <p data-a="empty">请手动添加训练照片。仅查看模型不会保存当前原片。</p>
 <canvas></canvas><div class="row56"><button data-a="person" aria-pressed="true">人物笔</button><button data-a="other">非人物笔</button><button data-a="erase">擦除</button><button data-a="undo">撤销</button></div>
 <label>笔宽<input type="range" min="2" max="50" value="14"><output>14</output></label>
 <div class="row56"><button data-a="auto">自动预标注</button><button data-a="delete">删除样本</button></div>
 <label>拍摄组<input data-a="group" maxlength="80" placeholder="同一场景用同一个组名"></label>
 <p class="hint">绿色为人物，蓝色为非人物。橙色预标注仅供参考。标注副本仅保存在本机。</p><div class="row56"><button class="primary" data-a="save">保存标注</button></div></section>
 <section data-a="fitBody" hidden><b>个人适配器 · 88 维</b><p data-a="summary"></p><p>至少 3 个拍摄组，每组两类各 30 个有效采样。按组留出验证，达标后可手动启用。采样结果无法代表全图精度。</p>
 <div class="row56"><button class="primary" data-a="train">训练并验证</button><button data-a="cancel">取消训练</button></div>
 <div class="row56"><button data-a="activate">启用合格适配器</button><button data-a="disable">停用适配器</button></div></section>
 <section data-a="modelBody" hidden><b>离线推理</b><p>${registry53.filter(m=>m.state==='bundled').map(m=>m.task).join('　/　')}</p>
 <div class="row56"><button data-a="scene">DeepLab 复检</button><button data-a="verify">校验 7 个模型</button></div>
 <p>精细模式在本机计算人物、植物、物体和相对深度，法线由深度变化估算。切换快速模式可减少运算。此开关只控制 DeepLab 复检。</p>
 <p class="hint">SegFormer 仅供非商业研究和评估。照片和标注留在本机。</p></section>
 <pre data-a="status" role="status"></pre>`;
 document.body.append(dlg);dlg.showModal();const $a=k=>dlg.querySelector('[data-a="'+k+'"]'),file=dlg.querySelector('input[type=file]'),cv=dlg.querySelector('canvas'),ctx=cv.getContext('2d'),status=s=>$a('status').textContent=s;let records=[],rec=null,img=null,labels=null,pre=null,brush=2,down=false,last=null,running=false,cancel=false,dirty=false;
 let pending=false,strokeId=null,undo=[],paintFrame=0;
 const invalidate=()=>{localStorage.removeItem('candidate51');if(localStorage.getItem('adapter51')){localStorage.removeItem('adapter51');dlg.recompute56=true}};
 function indicators(){
  const groups=new Set(records.filter(r=>r.group&&r.count).map(r=>r.group));
  $a('summary').textContent=groups.size+' 组有效标注 · '+records.length+' 张样本 · '+(adapter51()?'已启用':'未启用');
  $a('empty').hidden=!!rec;cv.hidden=!rec;
  for(const k of ['person','other','erase','undo','auto','delete','save'])$a(k).disabled=!rec;
  $a('group').disabled=pending||!rec;
  $a('current').disabled=!current?.file;
  const on=localStorage.getItem('skipScene56')!=='1';
  $a('scene').textContent='DeepLab 复检 '+(on?'开':'关');$a('scene').setAttribute('aria-pressed',on);
 }
 for(const name of ['label','fit','model'])$a(name+'Page').onclick=()=>{
  if(running||pending)return;
  for(const id of ['label','fit','model']){$a(id+'Body').hidden=id!==name;$a(id+'Page').setAttribute('aria-pressed',name===id)}
  indicators();dlg.scrollTop=0
 };
 $a('labelPage').click();
 $a('scene').onclick=()=>{if(running||pending)return;localStorage.setItem('skipScene56',localStorage.getItem('skipScene56')==='1'?'0':'1');dlg.recompute56=true;indicators();status('完成后自动更新选区')};
 $a('group').oninput=()=>{if(rec)dirty=true};
 dlg.querySelector('input[type=range]').oninput=e=>dlg.querySelector('output').textContent=e.target.value;
 $a('undo').onclick=()=>{if(!running&&!pending&&undo.length){labels=undo.pop();dirty=true;paint()}};
 function schedule(){if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;if(dlg.open)paint()})}
  async function refresh(id){records=await store51('readonly',s=>s.getAll());$a('list').replaceChildren(...records.map(r=>new Option(r.name,r.id)));if(records.length){$a('list').value=id&&records.some(r=>r.id===id)?id:records[0].id;await load()}else{img?.close?.();rec=img=labels=pre=null;dirty=false;undo=[];$a('group').value='';cv.width=cv.height=1}status('本地样本 '+records.length+' 张 · 仅确认标签参与训练')}
 async function load(){rec=records.find(r=>r.id===$a('list').value);if(!rec)return;undo=[];img?.close?.();img=await createImageBitmap(rec.blob);cv.width=rec.w;cv.height=rec.h;labels=new Uint8Array(rec.labels);pre=null;dirty=false;$a('group').value=rec.group||'';paint()}
 function paint(){if(!img)return;ctx.drawImage(img,0,0,cv.width,cv.height);const d=ctx.getImageData(0,0,cv.width,cv.height);for(let i=0;i<labels.length;i++){const l=labels[i],p=4*i;if(!l&&!pre?.[i])continue;const a=l?.55:.20;const c=l===1?[40,155,255]:l===2?[170,245,55]:[240,175,50];for(let j=0;j<3;j++)d.data[p+j]=d.data[p+j]*(1-a)+c[j]*a}ctx.putImageData(d,0,0)}
 async function add(blob,source,name){if(blob.size>50*1024*1024)throw Error('单张原图上限50MiB');const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');if(records.some(r=>r.id===sha))return sha;if(records.length>=50)throw Error('本地训练库上限50张');const im=source||await createImageBitmap(blob),scale=Math.min(1,512/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext('2d').drawImage(im,0,0,c.width,c.height);if(!source)im.close();const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.95));if(!b)throw Error('图片转换失败');const r={id:sha,name:name||blob.name||'当前照片',group:'',blob:b,w:c.width,h:c.height,labels:new Uint8Array(c.width*c.height),samples:[]};await store51('readwrite',s=>s.put(r));records.push(r);return sha}
 function guard(fn){return async()=>{if(running||pending)return;pending=true;for(const k of ['list','group'])$a(k).disabled=true;
 try{await fn()}catch(e){status('操作失败 · '+e.message)}finally{pending=false;for(const k of ['list','group'])$a(k).disabled=false;indicators()}}}
 $a('close').onclick=()=>{if(running){cancel=true;status('操作进行中，训练可取消');return}if(pending)return;if(!dirty||confirm('放弃未保存标签？'))dlg.close()};dlg.oncancel=e=>{if(running||dirty||pending){e.preventDefault();status('请先取消训练或保存标签')}};dlg.onclose=()=>{cancelAnimationFrame(paintFrame);img?.close?.();dlg.remove();center51=null};
 $a('import').onclick=()=>{if(!pending&&!running){file.value='';file.click()}};file.onchange=guard(async()=>{if(dirty&&!confirm('放弃未保存标签？'))return;let id,problem='';for(const f of file.files){try{id=await add(f,null,f.name)}catch(e){problem=e.message;break}}await refresh(id);if(problem)status(problem);file.value=''});
 $a('list').onchange=guard(async()=>{if(dirty&&!confirm('放弃未保存标签？')){$a('list').value=rec.id;return}await load()});$a('delete').onclick=guard(async()=>{if(rec&&confirm('删除该训练样本？')){await store51('readwrite',s=>s.delete(rec.id));if(rec.count)invalidate();await refresh()}});
 for(const [k,v] of [['person',2],['other',1],['erase',0]])$a(k).onclick=()=>{brush=v;for(const b of ['person','other','erase'])$a(b).setAttribute('aria-pressed',b===k);status('当前画笔：'+$a(k).textContent)};
 function dot(x,y){const r=+dlg.querySelector('input[type=range]').value/2;for(let yy=Math.max(0,Math.floor(y-r));yy<Math.min(cv.height,y+r+1);yy++)for(let xx=Math.max(0,Math.floor(x-r));xx<Math.min(cv.width,x+r+1);xx++)if((xx-x)**2+(yy-y)**2<=r*r)labels[yy*cv.width+xx]=brush;dirty=true}
 function point(e){const r=cv.getBoundingClientRect();return [clamp((e.clientX-r.left)*cv.width/r.width,0,cv.width-1),clamp((e.clientY-r.top)*cv.height/r.height,0,cv.height-1)]}
 cv.onpointerdown=e=>{if(!rec||running||pending||down)return;undo.push(labels.slice());if(undo.length>12)undo.shift();strokeId=e.pointerId;down=true;cv.setPointerCapture(e.pointerId);last=point(e);dot(...last);schedule()};cv.onpointermove=e=>{if(!down||e.pointerId!==strokeId)return;const p=point(e),n=Math.max(1,Math.ceil(Math.hypot(p[0]-last[0],p[1]-last[1])/2));for(let j=1;j<=n;j++)dot(last[0]+(p[0]-last[0])*j/n,last[1]+(p[1]-last[1])*j/n);last=p;schedule()};cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId===strokeId){down=false;last=null;strokeId=null}};
 $a('auto').onclick=guard(async()=>{if(!img)return;running=true;try{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(img,0,0);const m=await detector38('ImageSegmenter',()=>dlg.open);const r=m.segment(c);try{const a=r.confidenceMasks[0];if(a.width!==cv.width||a.height!==cv.height)throw Error('模型尺寸不符');pre=Uint8Array.from(a.getAsFloat32Array(),v=>v<.5?1:0);paint();status('橙色仅为AI候选，不会自动参与训练')}finally{r.close()}}finally{running=false}});
 $a('save').onclick=guard(async()=>{if(!rec)throw Error('请先添加照片');const group=$a('group').value.trim();if(!group)throw Error('请填写拍摄组，避免近似照片跨训练与验证集');ctx.drawImage(img,0,0);const samples=sampleLabels51(ctx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,labels);const next={...rec,group,labels:labels.slice(),samples:[],count:samples.length};await store51('readwrite',s=>s.put(next));rec=next;invalidate();records=await store51('readonly',s=>s.getAll());dirty=false;paint();status('已保存 '+samples.length+' 个采样标签，已清除旧训练结果')});
 $a('train').onclick=guard(async()=>{if(dirty)throw Error('请先保存标签');running=true;cancel=false;try{
  localStorage.removeItem('candidate51');const rows=[];
  for(const r of records.filter(r=>r.group&&r.count)){
   if(cancel)throw Error('训练已取消');status('提取 88 维特征 · '+(rows.length+1)+' 张');
   const im=await createImageBitmap(r.blob),c=document.createElement('canvas');c.width=r.w;c.height=r.h;const g=c.getContext('2d');g.drawImage(im,0,0);im.close();
   const samples=sampleLabels51(g.getImageData(0,0,r.w,r.h).data,r.w,r.h,r.labels);
   rows.push({group:r.group,samples});c.width=1;await tick38()
  }
  const m=await fit51(rows, (e,l)=>status('训练 '+e+'/100 · loss '+l.toFixed(4)),()=>cancel);localStorage.setItem('candidate51',JSON.stringify(m));status('留出拍摄组 '+m.holdout.join('、')+'\n训练像素 '+m.trainPixels+' · 验证 '+m.testPixels+'\n人物召回 '+(100*m.metrics.personRecall).toFixed(1)+'% · 非人物召回 '+(100*m.metrics.nonpersonRecall).toFixed(1)+'%\n'+(m.eligible?'达到初步门槛，可手动启用':'未达门槛，保留原模型')+'。仅标签采样指标，不代表全图精度。')}finally{running=false}});$a('cancel').onclick=()=>{cancel=true};
 $a('activate').onclick=guard(async()=>{const m=JSON.parse(localStorage.getItem('candidate51')||'null');if(dirty)throw Error('请先保存标注并重新训练');if(!validAdapter51({...m,enabled:true}))throw Error('没有通过留出验证的候选');localStorage.setItem('adapter51',JSON.stringify({...m,enabled:true}));dlg.recompute56=true;status('已启用实验适配器；完成后自动刷新。')});$a('disable').onclick=guard(async()=>{localStorage.removeItem('adapter51');dlg.recompute56=true;status('适配器已停用；完成后自动刷新。')});
 $a('verify').onclick=guard(async()=>{running=true;try{let out=[];for(const [kind,[name,sha]] of Object.entries(weights38)){const r=await fetch('./seg/'+name);if(!r.ok)throw Error(name+'读取失败');const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');out.push(kind+' '+(h===sha?'SHA256通过':'校验失败'));status(out.join('\n'))}await native57(2,0,0,'');out.push('SegFormer SHA256通过','Depth Anything SHA256通过');status(out.join('\n'))}finally{running=false}});
 $a('current').onclick=guard(async()=>{
  if(!current?.file||dirty&&!confirm('放弃未保存标签？'))return;
  const id=await add(current.file,current.source,current.file.name);await refresh(id)
 });
 guard(async()=>{await refresh()})();
 return dlg;
}
