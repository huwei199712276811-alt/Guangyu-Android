// Source image and source text are independent of display scale.
const ico32={
 home:'M3 10 12 3 21 10V20H15V14H9V20H3Z',
 photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l6-6 4 4 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 film:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4M7 12h10',
 note:'M14 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-7M17 4l3 3M9 15l1-4L19 2l3 3-9 9z',
 menu:'M3 7H21M3 12H21M3 17H15',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 mask:'M12 2a10 10 0 0 0 0 20Z M16 3l1 .6M20.5 6.8l.6 1M22 11.4v1.2M21 16.2l-.6 1M17 20.4l-1 .6',
 stack:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 cube:'M12 2 21 7v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',
 undo:'M9 4 3 10l6 6M3 10h11q7 0 7 6v3',
 redo:'M15 4l6 6-6 6M21 10H10q-7 0-7 6v3',
 export:'M12 15V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 history:'M3 4v6h6M3 10a9 9 0 1 1 .6 6M12 7v5l4 2',
 chevron:'M9 5l7 7-7 7', left:'M15 5l-7 7 7 7', arrow:'M5 12h14m-6-6 6 6-6 6',
 split:'M12 2v20M9 5H4v14h5M15 5h5v14h-5',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 pick:'M14 8l4-4a2 2 0 1 1 3 3l-4 4M11 6l7 7M13 8 4 17l-1 4 4-1 9-9',
 expand:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',
 close:'M5 5l14 14M19 5 5 19',add:'M4 12h16M12 4v16',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 color:'M17 8A5 5 0 1 1 7 8 5 5 0 1 1 17 8M13 15A5 5 0 1 1 3 15 5 5 0 1 1 13 15M21 15A5 5 0 1 1 11 15 5 5 0 1 1 21 15',
 curve:'M3 3v18h18M4 17c11 0 4-12 16-12',
 chart:'M4 19V9M9 19V4M14 19v-6M19 19V7',
 save:'M3 4h14l4 4v12H3ZM7 4v6h9V4M7 20v-6h10v6',
 restore:'M3 9a9 9 0 1 1 1 9M3 3v6h6',
 zoom:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0m-2 5 6 6M7 10h6m-3-3v6',
 folder:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2Z',
 moon:'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z',
 half:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 3v18M16 7v10M19 9v6',
 light:'M3 16h18M6 13a6 6 0 0 1 12 0M12 2v2M4 6l1 1M20 6l-1 1M7 20h10',
 circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 text:'M4 7V4h16v3M12 4v16M8 20h8',
};
const icon=(n,size=20)=>'<svg class="v32" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+ico32[n]+'"/></svg>';
const el32=(tag,attrs={},html='')=>{let e=document.createElement(tag);Object.assign(e,attrs);e.innerHTML=html;return e};
const btn32=(id,k,t,fn,label=true)=>{let b=el32('button',{id,title:t,type:'button',onclick:fn},icon(k)+(label?'<span>'+t+'</span>':''));b.setAttribute('aria-label',t);return b};
const body32=document.body,header32=document.querySelector('header'),right32=document.querySelector('.right'),nav32=document.querySelector('.nav');
const logo32='<svg width="33" height="33" viewBox="0 0 40 40" fill="none"><path fill="#a4deff" d="M4 8Q4 3 9 3H27L14 16H4Z"/><path fill="#799fff" d="M32 4Q37 4 37 9V27L24 14V12Z"/><path fill="#69e1cd" d="M36 24V32Q36 37 31 37H13L26 24Z"/><path fill="#a4b8ff" d="M8 36Q3 36 3 31V13L16 26V28Z"/></svg>';
const brand32=header32.querySelector('.brand');
brand32.replaceChildren(el32('button',{id:'brand32',onclick:()=>switchTab('home')},logo32+'<div>光屿调色<small>LUT STUDIO</small></div>'));
const actions32=header32.querySelector('.headerActions');
for(const [id,i] of [['headUndo','undo'],['headRedo','redo'],['prev','left'],['next','chevron'],['holdBefore','eye']]){$(id).innerHTML=icon(i);if(id==='holdBefore')$(id).setAttribute('aria-label','按住查看原图')}
$('quickExport').innerHTML=icon('export',17)+'导出';
actions32.prepend(btn32('rec32','history','项目记录',()=>switchTab('records'),false));
const sheet=el32('dialog',{id:'sheet32'});
body32.append(sheet);
function menu32(title,items){
 sheet.replaceChildren();const top=el32('div',{className:'line32'},'<strong>'+title+'</strong>');
 top.append(btn32('dismiss32','close','关闭',()=>sheet.close(),false));sheet.append(top);
 const grid=el32('div',{className:'menuGrid32'});
 for(const [key,t,fn] of items)grid.append(btn32('',key,t,()=>{sheet.close();fn()}));
 sheet.append(grid);sheet.showModal()
}
sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
function tools32(){menu32('工作台',[
 ['stack','切换新旧工具栏',()=>window.toggle75()],
 ['photo','素材与配对',()=>switchTab('assets')],['cube','滤镜库',()=>switchTab('filters')],['curve','滤镜反推',()=>switchTab('fit')],['chart','色彩分析',()=>switchTab('analysis')],['history','项目记录',()=>switchTab('records')],['note','调色笔记',()=>{switchTab('home');$('memo32').focus()}],['save','保存工程',()=>$('save').click()],['export','导出与备份',()=>switchTab('export')]])}
actions32.append(btn32('more32','menu','工作台菜单',tools32,false));
const credits=home.querySelector('.credits31');
const hero=el32('article',{id:'hero32'},'<div class="line32"><span>'+icon('photo',18)+'源图像</span><small id="heroTag32">示例预览</small></div><div id="frame32"><button id="demo32" aria-label="打开照片工作区"><canvas id="cover32" width="900" height="675"></canvas></button><div class="filmLegend32"><small id="filmNo32"></small><strong id="filmName32"></strong></div><div class="turn32"></div></div>');
const controls32=el32('div',{id:'import32'});
for(const [id,k,t] of [['homePhoto','add','导入照片'],['homeCube','cube','导入 CUBE']]){const b=$(id);b.innerHTML=icon(k,19)+t;controls32.append(b)}
const memo=el32('article',{id:'text32',className:'glass32'},'<div class="line32"><span>'+icon('text',18)+'调色笔记</span><small id="len32"></small></div><input id="name32" type="text" aria-label="项目名称" maxlength="100" placeholder="未命名项目"><textarea id="memo32" maxlength="2000" aria-label="调色笔记" rows="2" placeholder="记下光线、胶片搭配或下一步调整…"></textarea><div class="line32 memofoot32"><small>随工程保存</small></div>');
memo.lastChild.append(btn32('save32','save','保存工程',()=>$('save').click()));
let originalEdit=home.querySelector('[data-tab="edit"]');
originalEdit.hidden=true;originalEdit.style.setProperty('display','none','important');
const shortcuts32=el32('div',{id:'shortcuts32'});
for(const [k,t,tab] of [['curve','滤镜反推','fit'],['chart','色彩分析','analysis']])shortcuts32.append(btn32('',k,t,()=>switchTab(tab)));
home.replaceChildren(hero,controls32,memo,shortcuts32,credits,originalEdit);
credits.querySelector('summary').textContent='关于光屿调色 · __APP_VERSION__';
credits.querySelector('pre').prepend(document.createTextNode('示例照片 Moraine Lake · Gorgo，公有领域\nhttps://commons.wikimedia.org/wiki/File:Moraine_Lake_17092005.jpg\n\n'));
const memoText=$('memo32');
$('projectName').maxLength=100;
function syncNote32(){ $('name32').value=$('projectName').value==='未命名 LUT'?'':$('projectName').value;$('len32').textContent=memoText.value.length+' / 2000'}
$('name32').oninput=()=>{$('projectName').value=$('name32').value};
$('projectName').addEventListener('input',syncNote32);memoText.oninput=()=>{$('len32').textContent=memoText.value.length+' / 2000'};syncNote32();
const get32=getRecord,apply32=applyRecord;
getRecord=function(){return {...get32(),note32:memoText.value}};
applyRecord=function(r){
 if(typeof r.name!=='string'||r.name.length>100)throw Error('工程名称无效，请限制在 100 字以内');
 if(r.note32!==undefined&&(typeof r.note32!=='string'||r.note32.length>2000))throw Error('工程笔记格式无效');
 apply32(r);memoText.value=r.note32||'';syncNote32();open32('edit')
};
$("heroTag32").onclick=()=>$("demo32").click();
const demoBytes='__SAMPLE__';
let demoFile=null,demoPixels=null,index32=0,stamp32=0;
function demoSource32(){
 if(!demoFile){const s=atob(demoBytes),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);demoFile=new File([a],'Moraine Lake.jpg',{type:'image/jpeg'})}
 return demoFile
}
async function paintHero32(){
 const token=++stamp32;
 const has=!!preview;
 $('heroTag32').textContent=has?'继续编辑　↗':'打开示例　↗';
 const c=$('cover32'),x=ctx2(c);
 if(has){
  const v=canvas(preview.width,preview.height),z=ctx2(v);z.putImageData(preview,0,0);
  const s=Math.max(c.width/v.width,c.height/v.height);x.drawImage(v,(c.width-s*v.width)/2,(c.height-s*v.height)/2,s*v.width,s*v.height);
  $('filmNo32').textContent='当前原片　/　'+(active+1)+' · '+pairs.length;$('filmName32').textContent=pairs[active]?.s?.name||'当前项目';
  hero.querySelector('.turn32').hidden=true;return
 }
 hero.querySelector('.turn32').hidden=false;
 if(!demoPixels){const a=await decode(demoSource32());demoPixels=readImage(a,900,675);a.close?.()}
 if(token!==stamp32)return;
 const data=new Uint8ClampedArray(demoPixels.data);
 applyPixels(print31(index32+'0'),data);x.putImageData(new ImageData(data,c.width,c.height),0,0);
 $('filmNo32').textContent='0'+(index32+1)+' / 06　·　PORTRA ENDURA';$('filmName32').textContent=films31[index32];
}
for(const d of [-1,1])hero.querySelector('.turn32').append(btn32(d>0?'filmNext32':'filmPrev32',d>0?'chevron':'left',d>0?'下款胶片':'上款胶片',()=>{index32=(index32+6+d)%6;paintHero32()},false));
$('demo32').onclick=async()=>{
 if(busy)return;if(preview)return open32('edit');
 if(src.length||stack28||base||history.length){toast('已有编辑，请先保存后导入照片');return}
 src=[demoSource32()];pairFiles();open32('film');$('stock31').value=index32;$('paper31').value='0';$('mix31').value=100;$('mv31').textContent='100%';proof31();$('addPrint31').click()
};
const toolbar32=el32('div',{id:'floater32',className:'glass32'});
const stagecard32=document.querySelector('.stagecard');
$('stage').after(toolbar32);
const compare32=()=>menu32('对比模式',[['split','原图 / 当前',()=>document.querySelector('[data-mode=ab]').click()],['cube','基础 / 当前',()=>document.querySelector('[data-mode=lb]').click()],['photo','参考 / 当前',()=>document.querySelector('[data-mode=tb]').click()],['eye','仅看当前',()=>document.querySelector('[data-mode=b]').click()]]);
toolbar32.append(btn32('compare32','split','对比',compare32,false),$('holdBefore'),btn32('zoom32','zoom','缩放',()=>menu32('预览倍率',[['expand','适应',()=>$('zoomFit25').click()],...[100,200,400,800,1600].map(v=>['zoom',v+'%',()=>$('zoom'+v+'25').click()])]),false),btn32('pick32','pick','取色',()=>{$('pickColor23').click();$('pick32').classList.toggle('selected',pickMode23)},false),btn32('full32','expand','全屏',()=>$('fullView23').click(),false));
new MutationObserver(()=>{$('zoom32').innerHTML=icon('zoom',16)+'<span>'+Math.round(view25.scale*100)+'%</span>'}).observe($('zoomValue25'),{childList:true});
$('empty').innerHTML='<button id="choose32" class="primary">'+icon('add',18)+' 导入照片</button>';
$('choose32').onclick=()=>$('homePhoto').click();
const oldSwitch32=switchTab,oldLoad32=loadPreview;
loadPreview=async function(){await oldLoad32();if(body32.dataset.tab23==='home')paintHero32();if(!fp.hidden)refreshStrip32()};
function mark32(place){
 body32.dataset.tool32=place;
 for(const b of dock32.children)b.classList.toggle('on32',b.dataset.tool===place)
}
switchTab=function(t){
 oldSwitch32(t);
 if(t==='edit')mark32(maskTarget29?'mask':!fp.hidden?'film':!$('stackBody28').hidden?'layers':'edit');
 else mark32(t);
 if(t==='home'){syncNote32();paintHero32()}
 if(t==='records')syncNote32();
 if(t!=='edit')$('pick32').classList.remove('selected');
 right32.scrollTop=0;requestAnimationFrame(()=>{if(t==='edit')sizePicture()})
};
function open32(place){
 if(busy)return;
 if(!['edit','mask','film','layers'].includes(place)){switchTab(place);return}
 if(place==='mask'&&!sourceWidth25){toast('请先导入照片');return}
 if(maskTarget29)leaveMask29();
 fp.hidden=true;
 if(!$('stackBody28').hidden)$('toggleStack28').click();
 switchTab('edit');
 if(place==='film')show31();
 if(place==='layers')$('toggleStack28').click();
 if(place==='mask')$('mask31').click();
 mark32(place);right32.scrollTop=0;sizePicture()
}
const dock32=el32('div',{id:'dock32',className:'glass32'});
nav32.after(dock32);
for(const [k,t,p] of [['home','首页','home'],['sliders','调色','edit'],['film','冲印','film'],['mask','选区','mask'],['stack','图层','layers'],['cube','滤镜','filters'],['history','项目','records']]){
 const b=btn32('go'+p,k,t,()=>open32(p));b.dataset.tool=p;dock32.append(b)
}
const strip32=el32('div',{id:'strip32'});
fp.prepend(strip32);
function refreshStrip32(){
 if(fp.hidden)return;
 const scroll=strip32.scrollLeft;
 strip32.replaceChildren();
 films31.forEach((name,i)=>{
  const b=el32('button',{className:+$('stock31').value===i?'selected':''});
  b.append(thumb23(print31(String(i)+$('paper31').value)),el32('span',{},name));
  b.onclick=()=>{$('stock31').value=i;proof31();[...strip32.children].forEach((v,j)=>v.classList.toggle('selected',i===j))};
  strip32.append(b)
 });
 strip32.scrollLeft=scroll
}
const openFilm32=show31;
show31=function(){openFilm32();refreshStrip32();mark32('film');strip32.querySelector('.selected')?.scrollIntoView({inline:'center',block:'nearest'})};
$('paper31').addEventListener('change',refreshStrip32);$('stock31').addEventListener('change',refreshStrip32);
$('addPrint31').textContent='添加冲印层';$('replace31').textContent='更新本层';
fp.querySelector('.note').textContent='小样按原图与所选印相材料计算，添加或更新后应用强度。';
const editCard32=$('edit').firstElementChild;
const monitor=el32('details',{id:'data32'},'<summary>映射详情与计算状态</summary>');
for(const selector of ['#cubeParseReport27','.visibility-note26','#lutMonitor26','#liveState']){const node=editCard32.querySelector(selector);if(node)monitor.append(node)}
editCard32.append(monitor);
$('editTabs').querySelectorAll('button').forEach((b,i)=>{b.querySelector('span').innerHTML=icon(['sun','color','curve','half','circle','cube','stack'][i],17);b.addEventListener('click',()=>{if(body32.dataset.tool32!=='edit')open32('edit');right32.scrollTop=0})});
const compact32=refreshCompact23;
refreshCompact23=function(){
 compact32();
 for(const b of document.querySelectorAll('.toolbar23 button')){
  const k=b.lastChild.textContent,ic={'曝光':'sun','对比度':'half','高光':'light','阴影':'moon','白色':'circle','黑色':'half','LUT 强度':'cube','冷暖偏移':'sun','色调':'pick','自然饱和度':'color','饱和度':'half','全局色相':'circle'}[k];
  if(ic)b.firstChild.innerHTML=icon(ic,19)
 }
};
const watch32=new MutationObserver(()=>{
 if(body32.dataset.tab23==='edit')mark32(maskTarget29?'mask':!fp.hidden?'film':!$('stackBody28').hidden?'layers':'edit')
});
for(const n of [fp,$('stackBody28'),$('maskTools29')])watch32.observe(n,{attributes:true,attributeFilter:['hidden']});
watch32.observe(body32,{attributes:true,attributeFilter:['class']});
const origBack32=window.back31;
window.back31=()=>{
 if(sheet.open){sheet.close();return true}
 if(!$('cubeImportModal27').classList.contains('hidden')){$('cubeImportCancel27').click();return true}
 if(body32.classList.contains('fullview23')){$('fullView23').click();return true}
 if(['film','mask','layers'].includes(body32.dataset.tool32)){open32('edit');return true}
 if(body32.dataset.tab23!=='home'){open32('home');return true}
 return false
};
$('records').querySelector('.card').insertBefore(btn32('noteLink32','note','编辑项目笔记',()=>{switchTab('home');$('note61').open=true;memoText.focus()}),$('save'));
$('export').querySelector('.card').append(btn32('backup32','save','导出工程备份',()=>$('backup').click()));
const toast32=new MutationObserver(()=>{const msg=$('error').textContent;if(msg)toast(msg.slice(0,110))});toast32.observe($('error'),{childList:true,subtree:true});
refreshCompact23();syncNote32();mark32('home');paintHero32();
const job32=el32('aside',{id:'job32',className:'glass32'},'<div role="status"></div>');
job32.append(btn32('cancelJob32','close','取消',()=>$('cancel').click()));body32.append(job32);
new MutationObserver(()=>{job32.firstChild.textContent=$('status').textContent}).observe($('status'),{childList:true,subtree:true});
new MutationObserver(()=>$('pick32').classList.toggle('selected',pickMode23)).observe($('pickColor23'),{attributes:true,attributeFilter:['class']});
$('metricsDetail').before(document.querySelector('.stagecard .metrics'));
new MutationObserver(()=>{
 const line=$('status').textContent;
 if(line.startsWith('已保存图层项目')){toast('已保存在本机项目记录');return}
 if(line.startsWith('本机存储不可用'))toast('本机存储不可用，请导出工程备份')
}).observe($('status'),{childList:true});
