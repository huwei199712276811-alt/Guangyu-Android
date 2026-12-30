// The source blob never goes into worker jobs, undo records or project JSON.
const node36=(tag,text,cls='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x};
const button36=(text,action,cls='')=>{const x=node36('button',text,cls);x.onclick=action;return x};
const label36=l=>[l.oneD?.n&&'1D × '+l.oneD.n,l.sourceMeta?.threeDSize!==0&&l.n+'³'].filter(Boolean).join(' + ');
const clean36=s=>s.replace(/\.cube$/i,'').replace(/[\\/:*?"<>|]/g,'_');
function file36(e){
 if(e.source36)return e.source36;
 const l=e.lut,d=l.oneD;
 if(!d)return new Blob(cubeText(l),{type:'text/plain'});
 const has3=l.sourceMeta?.threeDSize!==0;
 const lines=[l.print31||l.derived31?credit31:'','TITLE "'+clean36(e.name)+'"\n','LUT_1D_SIZE '+d.n+'\n'];
 if(has3)lines.push('LUT_1D_INPUT_RANGE '+d.lo[0]+' '+d.hi[0]+'\nLUT_3D_SIZE '+l.n+'\n');
 const dom=has3?l:d;lines.push('DOMAIN_MIN '+dom.lo.join(' ')+'\nDOMAIN_MAX '+dom.hi.join(' ')+'\n');
 for(const stage of has3?[d,l]:[d]){
  let part='';
  for(let i=0;i<stage.data.length;i+=3){part+=stage.data.subarray(i,i+3).join(' ')+'\n';if(part.length>131072){lines.push(part);part=''}}
  lines.push(part)
 }
 return new Blob(lines,{type:'text/plain'})
}
async function save36(l,blob,fit,name){
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
 const id='src-'+hash,old=library23.find(e=>e.id===id);
 l.sourceMeta.library36=id;
 let title=old?.name||clean36(name||l.name);
 if(!old&&library23.some(x=>x.name===title))title+=' · '+hash.slice(0,6);
 const e={id,time:Date.now(),name:title,lut:l,source36:blob,fit36:fit?clone(fit):old?.fit36,favorite:!!old?.favorite};
 const ok=await persistLibrary23(e);
 if(!ok)e.temp36=true;
 library23=[e,...library23.filter(x=>x.id!==id)];
 favoritesOnly23=false;$('favorite23').classList.remove('selected');
 saved35=true;refreshLibrary23();render35();$('swatches35').scrollLeft=0;
 const msg=ok?(old?'相同文件已在库中':'已自动保存到滤镜库'):'存储失败，仅本次可用，请导出备份';
 $('libraryStatus').textContent=msg;toast(msg);return e
}
window.commitCube36=async(l,b,fit)=>{
 try{await save36(l,b,fit)}catch(ex){err(ex);toast('自动入库失败，请重试或导出备份')}
};
$('homeCube').onclick=$('libraryImport').onclick=()=>{if(!busy)(stack28?$('addCube28'):$('cubeFile')).click()};
const confirm36=$('cubeImportConfirm27').onclick;
$('cubeImportConfirm27').onclick=async e=>{
 if(busy)return;
 if(newImport28&&stack28?.length>=128)return toast('图层已达上限，请先移除不需要的图层');
 await confirm36(e);
 if(base?.sourceMeta?.library36){
  if(!stack28){enable28();current28().look35=base.sourceMeta.library36;requestCompile()}
  if(preview)$('goLooks35').click();else switchTab('filters');
  render35()
 }
};
const pane36=el32('dialog',{id:'pane36',className:'sheet36'},'<div class="head36"><strong>原始参数</strong><button id="close36">完成</button></div><div id="inner36"></div><div id="actions36"></div>');
body32.append(pane36);
let dirty36=false,saving36=false;
function close36(){
 if(!saving36&&(!dirty36||confirm('放弃本次未保存的修改？')))pane36.close()
}
$('close36').onclick=close36;pane36.oncancel=e=>{e.preventDefault();close36()};
pane36.onclose=()=>{$('inner36').replaceChildren();$('actions36').replaceChildren();dirty36=false};
function inspectCurrent36(){
 const e=library23.find(x=>x.id===(current28()?.look35||base?.sourceMeta?.library36));
 if(e)return inspect36(e);
 if(base)return inspect36({name:base.name,lut:base});
 switchTab('filters');toast('选择一个滤镜查看参数')
}
function use36(e){
 if(busy)return;
 $('strength35').value='100';$('goLooks35').click();saved35=true;
 applyLook35({...e.lut,name:e.name},e.id)
}
async function inspect36(e){
 if(busy||pane36.open)return;
 const area=$('inner36'),foot=$('actions36');pane36.querySelector('strong').textContent='原始参数';area.textContent='正在索引节点…';pane36.showModal();
 try{
 const blob=file36(e),text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await blob.arrayBuffer());
 if(!pane36.open)return;
 const index={fields:[]},lut=parseSource36(text,e.name,index),m=lut.sourceMeta,total=m.sourceNodeCount,n1=m.oneDSize,n3=m.threeDSize;
 const changes=new Map(),fields=new Map();
 area.replaceChildren(node36('h3',e.name),node36('p',label36(lut)+'　·　'+total.toLocaleString()+' 个节点　·　'+(blob.size/1024).toFixed(1)+' KB'));
 const notes=node36('details',''),summary=node36('summary','文件头、输入范围与注释');notes.append(summary);
 const tiny=node36('p',e.source36?'未改动的数值和注释会原样保留。尺寸由节点数量决定。':'旧库仅有映射数据，此处按现有网格重建。');notes.append(tiny);
 for(const f of index.fields){
  const k=f.key,lab=node36('label',k),v=node36('input','');v.value=f.row.replace(/^\S+\s*/,'');v.setAttribute('aria-label',k);
  v.readOnly=!/^(TITLE|DOMAIN_(MIN|MAX)|LUT_[13]D_INPUT_RANGE)$/.test(k);
  const start=v.value;
  v.oninput=()=>{if(v.value===start)fields.delete(f.start);else fields.set(f.start,[f.row.length,k+' '+v.value]);update()};
  lab.append(v);notes.append(lab)
 }
 for(const stage of [lut.oneD,n3&&lut].filter(Boolean)){
  notes.append(node36('p',(stage===lut?'3D':'1D')+' 输入下限　'+stage.lo.join(' / ')+'\n输入上限　'+stage.hi.join(' / ')))
 }
 notes.append(node36('p','输出最小值　'+m.outputMin.join(' / ')+'\n输出最大值　'+m.outputMax.join(' / ')));
 if(m.comments.length)notes.append(node36('pre',m.comments.join('\n')));
 area.append(notes);
 const jump=el32('div',{id:'jump36'},'<button id="prev36">‹</button><input id="row36" type="number" min="1" inputmode="numeric" aria-label="节点序号"><button id="seek36">跳转</button><button id="next36">›</button>');
 const table=node36('div','','table36'),point=node36('div','','point36'),edit=node36('div','','rgb36'),count=node36('small',''),message=node36('p','','msg36');
 const tabs=node36('div','','tabs36');if(n1)tabs.append(button36('1D 曲线',()=>go(0)));if(n3)tabs.append(button36('3D 网格',()=>go(n1)));
 const hint=node36('p','点击任一行编辑输出。RGB 坐标从 0 开始，红色变化最快。');
 area.append(tabs,jump,point,edit,count,message,table,hint);
 const size=24;let active=0;
 function read(i){
  const off=index.offsets[i],line=text.slice(off,index.offsets[i+1]||text.length).split(/[\r\n#]/,1)[0].trimEnd();
  return {off,line,values:changes.get(i)||line.split(/\s+/)}
 }
 function update(){
  dirty36=!!(fields.size+changes.size);
  count.textContent='已修改 '+changes.size+' 个节点 · '+fields.size+' 个字段';
  save.disabled=!dirty36||saving36;
  message.textContent=''
 }
 function draw(){
  const head=node36('div','','line36');for(const s of ['序号','R','G','B'])head.append(node36('span',s));table.replaceChildren(head);
  const floor=active<n1?0:n1,max=active<n1?n1:total,start=floor+Math.floor((active-floor)/size)*size;
  for(let i=start;i<Math.min(start+size,max);i++){
   const t=button36('',()=>{go(i);jump.scrollIntoView({block:'start'})},'line36'+(i===active?' current36':''));
   for(const v of [(changes.has(i)?'•':'')+(i+1),...read(i).values])t.append(node36('span',v));
   table.append(t)
  }
 }
 function go(i){
  if(!Number.isInteger(i)||i<0||i>=total){message.textContent='请输入 1 至 '+total+' 的序号';return}
  active=i;$('row36').value=i+1;$('prev36').disabled=i===0;$('next36').disabled=i===total-1;
  const one=i<n1,k=one?i:i-n1,s=one?lut.oneD:lut,coord=one?[k,k,k]:[k%n3,Math.floor(k/n3)%n3,Math.floor(k/n3**2)];
  const input=coord.map((v,c)=>+(s.lo[c]+v/(s.n-1)*(s.hi[c]-s.lo[c])).toPrecision(8));
  const {line,values}=read(i);point.textContent=(one?'1D · '+k:'3D · '+coord.join(' / '))+'　输入 '+input.join(' / ')+'\n原值 '+line;
  edit.replaceChildren();
  for(let c=0;c<3;c++){
   const lab=node36('label','RGB'[c]),v=node36('input','');v.id='rgb36'+c;v.value=values[c];v.spellcheck=false;
   v.oninput=()=>{
    const vals=Array.from(edit.querySelectorAll('input'),q=>q.value.trim());
    if(vals.join(' ')===line.split(/\s+/).join(' '))changes.delete(i);else changes.set(i,vals);
    update();draw();if(!vals.every(validSource36))message.textContent='请输入有效数值，可用负数和科学计数法'
   };lab.append(v);edit.append(lab)
  }
  update();draw()
 }
 const save=button36('保存副本并应用',async()=>{
  if(busy||saving36)return;
  try{
   saving36=true;area.inert=true;save.disabled=true;const list=[...fields.entries()];
   for(const [i,values] of changes){
    if(!values.every(validSource36))throw Error('第 '+(i+1)+' 行有无效数值');
    const {off,line}=read(i);list.push([off,[line.length,values.join(' ')]])
   }
   let prev=0;const parts=[];for(const [at,[len,s]] of list.sort((a,b)=>a[0]-b[0])){parts.push(text.slice(prev,at),s);prev=at+len}
   parts.push(text.slice(prev));const next=parts.join(''),name=clean36(e.name)+' · 调整';
   const l=parseSource36(next,name+'.cube'),entry=await save36(l,new Blob([next],{type:'text/plain'}),null,name);
   if(entry.temp36){message.textContent='仅本次可用，请到滤镜库导出备份';return}
   dirty36=false;pane36.close();use36(entry)
  }catch(x){message.textContent=x.message}finally{area.inert=false;saving36=false;save.disabled=false}
 },'primary');
 save.id='save36';
 foot.append(button36('导出源表',()=>download(blob,clean36(e.name)+'.cube')),save);
 $('row36').max=total;$('seek36').onclick=()=>go(+$('row36').value-1);
 $('row36').onkeydown=ev=>{if(ev.key==='Enter')$('seek36').click()};
 $('prev36').onclick=()=>go(Math.max(0,active-size));$('next36').onclick=()=>go(Math.min(total-1,active+size));
 const slider=button36('查看与调整 68 项等效数值 ↗',()=>{
  if(dirty36){message.textContent='请先保存或放弃源表修改';message.scrollIntoView();return}
  fitView36(e)
 },'link36');slider.id='fit36';
 area.insertBefore(slider,notes);area.insertBefore(node36('p','滑杆为拟合值。下表为源文件实际数值。'),notes);
 go(0)
 }catch(x){area.textContent='读取失败 · '+x.message}
}
const detail36=button36('参数',inspectCurrent36);detail36.id='detail36';$('cube35').before(detail36);
const prevRender36=render35;
render35=function(){
 prevRender36();
 if(saved35&&library23.length)$('swatches35').append(button36('管理 ›',()=>switchTab('filters'),'manage36'))
};
refreshLibrary23=async function(){
 if(!window.ready23||body32.dataset.tab23!=='filters')return;
 const token=++libraryRender23,grid=$('libraryGrid'),items=library23.filter(e=>!favoritesOnly23||e.favorite);
 grid.replaceChildren();$('libraryStatus').textContent=items.length+' 款 · 点缩略图应用，导入后自动保存';
 if(!items.length)grid.append(node36('p',favoritesOnly23?'暂无收藏，点“仅收藏”返回全部。':'尚无滤镜。点击右上角「＋ 导入」添加 .cube 文件。','empty36'));
 for(const e of items){
  if(token!==libraryRender23)return;
  const card=node36('div','','card36'),thumb=button36('',()=>use36(e),'thumb36'),col=node36('div','','col36');
  thumb.setAttribute('aria-label','应用 '+e.name);thumb.append(thumb23(e.lut));
  const title=node36('b',e.name),info=node36('small',label36(e.lut)+(e.temp36?' · 未保存':''));
  const ops=node36('div','','ops36');
  const fav=button36(e.favorite?'★':'☆',async()=>{
   if(busy)return;
   const next={...e,favorite:!e.favorite};delete next.temp36;
   if(await persistLibrary23(next)){Object.assign(e,next);delete e.temp36;refreshLibrary23()}else toast('无法保存收藏')
  });fav.setAttribute('aria-label','收藏');
  ops.append(fav,button36('参数',()=>inspect36(e),'info36'),button36('导出',()=>download(file36(e),clean36(e.name)+'.cube')),button36('删除',async()=>{
   if(busy||!confirm('从滤镜库删除「'+e.name+'」？原文件和已用图层会保留。'))return;
   if(!await persistLibrary23(e,true)&&!e.temp36){toast('删除失败，请重试');return}
   library23=library23.filter(x=>x.id!==e.id);refreshLibrary23();render35()
  },'delete36'));
  col.append(title,info,ops);card.append(thumb,col);grid.append(card);await wait()
 }
};
$('saveBase23').textContent='收藏基础';$('saveCurrent23').textContent='存为滤镜';
const oldKeep36=$('saveBase23').onclick;
$('saveBase23').onclick=async()=>{
 const e=library23.find(x=>x.id===base?.sourceMeta?.library36);
 if(!e)return oldKeep36();
 if(await persistLibrary23({...e,favorite:true})){e.favorite=true;refreshLibrary23()}
};
// Parameter values describe the fitted model. Preserve the source residual on apply.
async function fitView36(e){
 if(dirty36||saving36||busy)return;
 const area=$('inner36'),foot=$('actions36');
 const same=e.id?(current28()?.look35||base?.sourceMeta?.library36)===e.id:base===e.lut;
 let fit=(same&&ref)||e.fit36;
 if(!fit){
  let w;saving36=true;
  try{
   w=worker();area.textContent='拟合当前滤镜…';foot.replaceChildren();
   fit=await runWorker(w,{job:'extract',lut:e.lut},(t)=>{area.textContent=t});
   if(e.id){e.fit36=clone(fit);await persistLibrary23(e)}
  }catch(ex){area.textContent='拟合失败 · '+ex.message;return}finally{saving36=false;w?.terminate()}
 }
 pane36.querySelector('strong').textContent='等效调色 · 68 项';
 const state=clone(same&&ref?params:fit),inputs=[];
 area.replaceChildren(node36('h3',e.name),node36('p','左列为算法拟合的初始值，右列为本层可调值。保留源 LUT 的颜色差异。强度默认 100%。'));
 if(fit.analysis27){
  const a=fit.analysis27;area.append(node36('p','33³ 验证 · 通道最大绝对误差的均值 '+a.mae.toFixed(5)+'　P95 '+a.p95.toFixed(5)))
 }
 const cols=node36('div','','params36');area.append(cols);
 const heading=s=>cols.append(node36('b',s));
 function field(label,group,k,initial,min,max,scale=1){
  const labelEl=node36('label',label),v=node36('input',''),num=x=>String(+(x*scale).toFixed(6));
  v.type='number';v.step='any';v.min=min;v.max=max;v.value=num(group[k]);v.setAttribute('aria-label',label);
  const start=v.value;v.oninput=()=>{dirty36=inputs.some(a=>a[0].value!==a[1])};
  inputs.push([v,start,group,k,scale]);
  labelEl.append(node36('small',num(initial)),v);cols.append(labelEl)
 }
 heading('基础、色彩及通道');
 for(const [k,n,min,max] of CFG)field(n,state.v,k,fit.v[k],min,max);
 heading('HSL · 八个色域');
 ['红','橙','黄','绿','青','蓝','紫','洋红'].forEach((n,i)=>['色相 °','饱和度','明度'].forEach((t,j)=>field(n+' · '+t,state.hsl[i],j,fit.hsl[i][j],j?-100:-60,j?100:60)));
 heading('曲线 · 输出百分比');
 ['RGB','R','G','B'].forEach((n,i)=>['黑场','阴影','中间调','高光','白场'].forEach((t,j)=>field(n+' · '+t,state.curves[i],j,fit.curves[i][j],0,100,100)));
 heading('三色调分级');
 ['阴影','中间调','高光'].forEach((n,i)=>['色相 °','饱和度','明度'].forEach((t,j)=>field(n+' · '+t,state.wheels[i],j,fit.wheels[i][j],j===2?-100:0,j?100:359)));
 const apply=button36('应用到调色层',()=>{
  for(const [v,start,group,k,scale] of inputs){
   v.required=true;if(!v.value||!v.checkValidity()){v.focus();v.reportValidity();return}
   if(v.value!==start)group[k]=+v.value/scale
  }
  if(busy)return;
  if(!same&&(stack28?.length||0)>=128&&!current28()?.look35)return;
  dirty36=false;pane36.close();
  if(!same)use36(e);
  mutate28(()=>{const l=current28();l.params=state;l.ref=clone(fit);load28(l)});
  open32('edit');document.querySelector('#editTabs [data-edit="basic"]').click();
  if(body32.classList.contains('compact23'))$('togglePro23').click()
 },'primary');apply.id='fitApply36';
 foot.replaceChildren(button36('恢复拟合值',()=>{for(const [v] of inputs)v.value=v.previousElementSibling.textContent;dirty36=true}),apply);
 area.scrollTop=0
}
