// Mobile editor: single-selection, explicit multi-selection, project-only grid.
const solo34=el32('input',{type:'file',accept:'image/*',id:'solo34',hidden:true});
body32.append(solo34);
solo34.onchange=()=>import33(solo34);
$('homePhoto').onclick=()=>{if(!busy)solo34.click()};
$('homePhoto').innerHTML=icon('add',21)+'导入照片';
const batch34=btn32('batch34','photo','多选照片',()=>{if(!busy)$('srcFiles').click()});
$('import32').append(batch34);
$('formats33').prepend($('homeCube'));$('formats33').firstElementChild.nextElementSibling.remove();
$('homeCube').innerHTML=icon('cube',17)+'导入 CUBE';
$('hero32').before($('import32'),$('formats33'));
$('hero32').querySelector('.line32 span').innerHTML=icon('film',17)+'胶片预览';
$('text32').before($('shortcuts32'));
const album34=el32('dialog',{id:'album34',ariaLabel:'项目照片'},'<div id="atop34"><strong>项目照片</strong><small></small></div><div id="adesc34"></div><div id="agrid34"></div><div id="afoot34"></div>');
body32.append(album34);
$('atop34').prepend(btn32('closeA34','close','关闭',()=>album34.close(),false));
const thumbs34=new WeakMap();
function small34(f,a){
 if(thumbs34.has(f))return;
 const c=canvas(240,240),d=Math.min(a.width,a.height);
 ctx2(c).drawImage(a,(a.width-d)/2,(a.height-d)/2,d,d,0,0,240,240);
 thumbs34.set(f,c.toDataURL('image/jpeg',.84));c.width=0
}
let serial34=0;
album34.onclose=()=>{serial34++;$('agrid34').replaceChildren()};
async function albumOpen34(){
 if(busy)return;
 const n=++serial34,grid=$('agrid34');
 grid.replaceChildren();$('atop34').querySelector('small').textContent=pairs.length+' 张';
 $('adesc34').textContent=pairs.length?$('pairLabel').textContent+'\n'+$('dimensions').textContent:'可从相册选择一张或多张照片';
 const missing=[];
 for(const [i,p] of pairs.entries()){
  const b=el32('button',{className:'thumb34',title:p.s.name},'<img alt=""><span>'+(i+1)+'</span>');
  b.setAttribute('aria-label','第 '+(i+1)+' 张 '+p.s.name);b.setAttribute('aria-pressed',String(i===active));
  b.onclick=()=>{album34.close();if(i!==active&&!busy){mode='b';navigate(i-active)}};
  if(thumbs34.has(p.s))b.firstChild.src=thumbs34.get(p.s);
  else if(i===active&&sourceBitmap25&&window.loadedPhoto33===p.s){small34(p.s,sourceBitmap25);b.firstChild.src=thumbs34.get(p.s)}
  else missing.push([p.s,b]);
  grid.append(b);
 }
 album34.showModal();grid.scrollTop=0;grid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 for(const [f,b] of missing){
  if(n!==serial34||!album34.open)return;
  let a;
  try{a=await decode(f);if(n!==serial34)return;small34(f,a);b.firstChild.src=thumbs34.get(f)}
  catch(e){b.firstChild.alt='读取失败'}finally{a?.close?.()}
 }
}
function changeBatch34(input){
 if(busy)return;
 if(pairs.length&&!confirm('选择新照片将替换本批素材。请先备份需要保留的工程。继续选片？'))return;
 album34.close();input.click()
}
$('afoot34').append(btn32('aone34','photo','换照片',()=>changeBatch34(solo34)),btn32('amany34','stack','重选多张',()=>changeBatch34($('srcFiles'))));
const compactHead34=el32('div',{id:'compactHead34'});
const exit34=btn32('exit34','close','返回首页',()=>{if(body32.classList.contains('fullview23'))$('fullView23').click();else open32('home')},false);
const albumBtn34=btn32('albumBtn34','photo','项目照片',albumOpen34,false);
albumBtn34.append(el32('small',{id:'num34'}));
compactHead34.append(exit34,albumBtn34,$('zoom32'),$('full32'));
header32.prepend(compactHead34);
$('quickExport').innerHTML='导出';
const sizeBtn34=btn32('sizeBtn34','chevron','输出尺寸',()=>menu32('输出尺寸',[['expand','原始尺寸',()=>chooseSize34(0)],...([4096,2048,1080].map(v=>['photo',v+' px',()=>chooseSize34(v)]))]));
function chooseSize34(v){$('size33').value=String(v);refresh33();sizeBtn34.querySelector('span').textContent=v?v+' px':'原尺寸'}
$('size33').addEventListener('change',()=>chooseSize34(+$('size33').value));
$('quickExport').before(sizeBtn34);chooseSize34(0);
const load34=loadPreview;
loadPreview=async function(){
 $('num34').textContent=pairs.length>1?(active+1)+'/'+pairs.length:'';
 await load34();
 $('hero32').querySelector('.line32 span').innerHTML=icon(preview?'photo':'film',17)+(preview?'当前照片':'胶片预览');
 sync34()
};
const action34=el32('div',{id:'action34'},'<div id="rail34"><input id="fine34" type="range" aria-label="参数调节"><output id="float34" hidden></output></div><button id="val34" aria-label="当前数值与参数设置"></button>');
const detailBtn34=btn32('detailBtn34','sliders','参数',()=>parameter34());
toolbar32.replaceChildren($('headUndo'),$('headRedo'),action34,detailBtn34,$('pick32'),$('compare32'),$('holdBefore'));
$('holdBefore').title='按住查看原图';$('holdBefore').setAttribute('aria-label','按住查看原图');
$('headUndo').setAttribute('aria-label','撤销');$('headRedo').setAttribute('aria-label','重做');
const range34=$('fine34'),bubble34=$('float34');
let drag34=null;
function focused34(){
 const pane=body32.dataset.editPane;
 return (body32.dataset.tool32==='edit'&&['basic','color'].includes(pane)&&body32.classList.contains('compact23'))?$(pane).querySelector('.chosen23 input[type=range]'):null
}
function val34(){
 const z=(+range34.value- +range34.min)/(+range34.max- +range34.min||1);
 const p=12+Math.max(0,range34.clientWidth-24)*z;
 bubble34.style.left=p+'px';bubble34.textContent=range34.value;
 $('val34').textContent=range34.value;range34.style.setProperty('--pos',z*100+'%')
}
function sync34(){
 if(drag34)return;
 const r=focused34();
 const short=!!r&&body32.dataset.tab23==='edit';
 if(body32.classList.contains('single34')!==short)body32.classList.toggle('single34',short);
 if(!short)return;
 for(const k of ['min','max','step','value'])range34[k]=r[k];
 range34.setAttribute('aria-label','调节 '+r.getAttribute('aria-label'));
 val34()
}
function parameter34(){
 const r=focused34();
 const list=[];
 if(r){
  const row=r.closest('.param'),num=row.querySelector('input[type=number]'),eye=row.querySelector('.param-eye26');
  list.push(['sliders','输入数值',()=>{
   const s=prompt(r.getAttribute('aria-label')+'  ('+r.min+' 至 '+r.max+')',r.value);
   if(s===null||!s.trim())return;
   if(!Number.isFinite(+s)||+s<+r.min||+s>+r.max)return toast('数值超出范围');
   num.value=s;num.dispatchEvent(new Event('change',{bubbles:true}));sync34()
  }],['restore','恢复本项',()=>{$('resetOne23').click();sync34()}]);
  if(eye)list.push(['eye',eye.getAttribute('aria-pressed')==='false'?'启用本项':'旁路本项',()=>eye.click()])
 }
 list.push(['stack',body32.classList.contains('compact23')?'全部参数':'单项调色',()=>{if(body32.dataset.tool32!=='edit')open32('edit');$('togglePro23').click();sync34()}],
 ['pick','原图取色',()=>{open32('edit');$('pick32').click();toast('点击照片选择色区')}],
 ['cube','导入 CUBE',()=>$('homeCube').click()],['chart','色彩分析',()=>switchTab('analysis')]);
 menu32('调色选项',list)
}
$('val34').onclick=parameter34;
range34.onpointerdown=e=>{
 if(busy)return;
 drag34=focused34();if(!drag34)return;
 drag34.onpointerdown?.(e);bubble34.hidden=false;val34()
};
range34.oninput=()=>{
 if(busy)return;const r=drag34||focused34();if(!r)return;
 r.value=range34.value;r.dispatchEvent(new Event('input',{bubbles:true}));val34()
};
function stop34(){
 const r=drag34||focused34();drag34=null;bubble34.hidden=true;
 if(r)r.dispatchEvent(new Event('change',{bubbles:true}));sync34()
}
range34.onchange=stop34;
for(const t of ['pointerup','pointercancel','lostpointercapture'])range34.addEventListener(t,()=>{if(drag34)stop34()});
window.addEventListener('blur',()=>{if(drag34)stop34()});
const oldCompact34=refreshCompact23;
refreshCompact23=function(){
 const bars=[$('basic'),$('color')].map(e=>e.querySelector('.toolbar23')?.scrollLeft||0);
 oldCompact34();
 for(const [i,id] of ['basic','color'].entries()){
  const bar=$(id).querySelector('.toolbar23');if(bar)bar.scrollLeft=bars[i]
 }
 sync34()
};
const obs34=new MutationObserver(()=>sync34());
obs34.observe(body32,{attributes:true,attributeFilter:['data-tool32','data-edit-pane','class','data-tab23']});
for(const id of ['basic','color'])obs34.observe($(id),{childList:true,subtree:true});
new ResizeObserver(()=>{if(sourceBitmap25&&body32.classList.contains('editing'))sizePicture()}).observe($('stage'));
const oldMode34=updateMode;
updateMode=function(){oldMode34();body32.dataset.view34=mode};
updateMode();
const newLayers34=el32('div',{id:'newLayers34'});
const add34=btn32('add34','add','添加',()=>{
 menu32('添加图层',[
  ['sliders','调整层',()=>$('addGrade28').click()],['color','纯色层',()=>$('addSolid30').click()],
  ['cube','CUBE 图层',()=>$('addCube28').click()],['film','胶片冲印',()=>open32('film')]])
});
const options34=btn32('options34','menu','管理',()=>{
 const l=current28();
 menu32('管理图层',[
  ['stack','复制',()=>$('copyLayer28').click()],['note','重命名',()=>$('renameLayer28').click()],
  ['arrow','上移',()=>$('upLayer28').click()],['arrow','下移',()=>$('downLayer28').click()],
  ['export','导出单层 CUBE',()=>$('exportLayer28').click()],
  ['close','删除本层',()=>{if(confirm('删除「'+(l?.name||'当前层')+'」？可撤销。'))$('deleteLayer28').click()}]
 ]);
 sheet.querySelectorAll('.menuGrid32 button')[5].style.color='#ff9187'
});
newLayers34.append(el32('strong',{id:'nlayer34',textContent:''},'图层'),add34,btn32('layerEdit34','sliders','编辑',()=>$('editLayer28').click()),options34);
$('stackBody28').prepend(newLayers34);
for(const id of ['addGrade28','upLayer28','exportLayer28'])$(id).parentElement.classList.add('extra34');
$('opacity28').parentElement.id='opacityRow34';
const oldPaint34=paint28;
paint28=function(){
 oldPaint34();
 $('nlayer34').textContent='图层  '+(stack28?.length||1);
 const rows=stack28?[...stack28].reverse():[];
 for(const [i,b] of [...$('layerList28').querySelectorAll('.layerName28')].entries()){
  const l=rows[i],name=l?.name||base?.name||'当前调色';
  b.title=name;b.replaceChildren(el32('span',{},icon(l?.type==='solid'?'color':l?.base?.print31?'film':l?.type==='cube'||!l&&base?'cube':'sliders',16)),document.createTextNode(name));
 }
 $('layerList28').querySelector('.layerBase28').textContent='原始照片　·　只读'
};
paint28();
const oldBack34=window.back31;
window.back31=()=>{if(album34.open){album34.close();return true}if(busy){toast('正在处理，请稍候');return true}return oldBack34()};
const priorMenu34=$('more32').onclick;
$('more32').onclick=()=>{
 if(body32.dataset.tab23!=='edit')return priorMenu34();
 menu32('编辑工具',[
  ['globe70','模式选项',modeMenu70],['library70','搜素材',()=>launch70(3)],
  ['sliders','调色选项',parameter34],['pick','原图取色',()=>{open32('edit');$('pick32').click();toast('点击图片选取色区')}],
  ['photo','项目照片',albumOpen34],['cube','滤镜库',()=>open32('filters')],
  ['save','保存工程',()=>$('save').click()],['history','项目记录',()=>open32('records')],
  ['note','调色笔记',()=>{switchTab('home');$('note61').open=true;memoText.focus()}],['menu','全部工具',tools32]
 ])
};
sync34();
$('zoom32').onclick=()=>menu32('预览倍率',[
 ['photo','完整显示',()=>$('zoomFit25').click()],['expand','铺满预览',()=>window.cover34()],
 ...[100,200,400,800,1600].map(v=>['zoom',v+'%',()=>$('zoom'+v+'25').click()])
]);
$('zoom32').title='完整显示或铺满预览';
$('albumBtn34').setAttribute('aria-label','切换照片与查看文件信息');
