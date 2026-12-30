// A command surface for the existing editor. All document changes use its history.
function numbers75(title,fields,apply){
 const dlg=el32('dialog',{className:'values75'}),form=el32('form'),msg=el32('div',{role:'status'});
 form.append(el32('strong',{},title));
 const inputs=fields.map(([name,v,min,max])=>{
  const row=el32('label'),input=el32('input',{type:'number',required:true,step:'any',min,max,value:+v.toFixed(4)});
  row.append(document.createTextNode(name),input);form.append(row);return input
 });
 const cancel=button36('取消',()=>dlg.close());cancel.type='button';
 form.append(msg,cancel,el32('button',{type:'submit',className:'yes71'},'确定'));
 form.onsubmit=e=>{e.preventDefault();if(apply(inputs.map(i=>i.valueAsNumber))===false){msg.textContent='参数超出范围，请检查边界';return}dlg.close()};
 dlg.append(form);body32.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal()
}
async function basic75(tab,crop=false){
 const src=sourceBitmap25,key=maskKey29(),file=pairs[active]?.s;
 if(!src||!key||!file)return toast('请先导入照片');
 const layer=current28();
 if(layer?.paste69)openWarp71(tab);
 else{
  const l={...blank28('adjustment'),name:'原片变换',onlyAsset36:key,paste69:{original75:true,file,fit:'stretch',roi:[0,0,sourceWidth25,sourceHeight25]}};
  if(stack28?.length>=128)return toast('图层已满');
  if(!bitmaps69.get(file)?.width&&src.width*src.height<=24000000&&Math.max(src.width,src.height)<=8192&&file.size<=33554432&&['jpg','png','webp'].includes(await kind33(file))&&src===sourceBitmap25)bitmaps69.set(file,await createImageBitmap(src));
  await preparePastes69([...(stack28||[]),l]);
  if(src!==sourceBitmap25||busy||layer!==current28())return toast('照片或图层已切换，请重试');
  openWarp71(tab,l)
 }
 if(crop&&warpDlg71.open)$('crop75').click()
}
function manage75(){
 if(!sourceBitmap25)return toast('请先导入照片');
 enable28(true);stash28();const picks=new Set(),folded=new Set();
 sheet72('图层管理','<div id="ops75" class="line75"></div><div id="rows75"></div><small>拖动左侧手柄排序 · 点击名称切换图层</small>');
 const rows=$('rows75'),ops=$('ops75');
 function group(remove){
  if(!picks.size)return toast('先勾选图层');
  const name=remove?'':prompt('分组名称，相邻同名层可折叠','组 '+(new Set(stack28.map(l=>l.group75).filter(Boolean)).size+1))?.trim().slice(0,48);
  if(!remove&&!name)return;
  stash28();checkpoint();for(const l of stack28)if(picks.has(l.id))l.group75=name;
  folded.clear();paint28();markDraft62();render()
 }
 ops.append(button36('全选',()=>{const all=picks.size===stack28.length;picks.clear();if(!all)stack28.forEach(l=>picks.add(l.id));render()}),
 button36('分组',()=>group(false)),button36('解组',()=>group(true)),button36('合并',()=>{
  if(picks.size<2)return toast('请勾选至少两层');
  dlg72.close();merge72();[...document.querySelectorAll('#rows72 input')].forEach((c,i)=>{if(!c.disabled)c.checked=picks.has(stack28[stack28.length-1-i].id);c.onchange()})
 }));
 function render(){
  rows.replaceChildren();let prev='',collapse=false;
  for(const l of [...stack28].reverse()){
   if(l.group75!==prev){
    prev=l.group75;collapse=folded.has(l.id);
    if(prev)rows.append(button36((collapse?'▸ ':'▾ ')+prev,()=>{if(folded.has(l.id))folded.delete(l.id);else folded.add(l.id);render()},'group75'))
   }
   if(collapse)continue;
   const row=el32('div',{className:'row75'});row.dataset.lid=l.id;
   const grip=el32('span',{title:'拖动排序'},'⠿'),check=el32('input',{type:'checkbox',checked:picks.has(l.id)});
   check.onchange=()=>check.checked?picks.add(l.id):picks.delete(l.id);
   const label=button36((l.clip75?'↳ ':'')+l.name+(maskFor29(l)?' ◐':''),()=>{stash28();load28(l);paint28();dlg72.close()});
   label.classList.toggle('here75',selected28===l.id);
   row.append(grip,check,label,button36(l.visible?'显示':'隐藏',()=>{mutate28(()=>l.visible=!l.visible);render()}));rows.append(row);
   let hover=null;
   grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);row.classList.add('here75')};
   grip.onpointermove=e=>{
    if(!grip.hasPointerCapture(e.pointerId))return;
    const r=rows.getBoundingClientRect();if(e.clientY>r.bottom-28)rows.scrollTop+=16;else if(e.clientY<r.top+28)rows.scrollTop-=16;
    const next=document.elementFromPoint(e.clientX,e.clientY)?.closest('.row75');if(hover===next)return;hover?.classList.remove('drop75');hover=next;hover?.classList.add('drop75')
   };
   grip.onpointercancel=render;
   grip.onpointerup=e=>{
    if(!hover||!rows.contains(hover)){render();return}
    const from=stack28.indexOf(l),to=stack28.findIndex(x=>String(x.id)===hover?.dataset.lid);
    if(from>=0&&to>=0&&from!==to)mutate28(()=>stack28.splice(to,0,...stack28.splice(from,1)));
    folded.clear();render()
   }
  }
 }
 render()
}
const rail75=el32('div',{id:'rail75',hidden:true}),cats75=[];
body32.append(rail75);
let clipBoard75=null,active75=-1;
function close75(){active75=-1;rail75.hidden=true;for(const b of cats75)b.setAttribute('aria-expanded','false')}
function masked75(f){
 const m=maskFor29(current28());if(!m)return toast('请先建立蒙版或选区');return f(m)
}
function brush75(tool='paint'){
 begin43(maskFor29(current28())?undefined:tool==='erase'?255:0);
 if(maskTarget29&&tool!==maskTool29)tool43(tool)
}
function grow75(dir){masked75(m=>numbers75(dir>0?'扩大选区':'缩小选区',[['半径 px',Math.abs(m.grow75||0)||5,0,96]],([v])=>maskChange29(a=>({...a,grow75:dir*Math.round(v)}))))}
function shape75(k){
 if(maskFor29(current28())?.offset75&&k==='wand')return toast('请将蒙版位移归零或新建图层后取色');
 open32('mask');compact43=false;setDrawer61(false);start31(k);refreshMask29();scroll31()
}
function tab75(k){open32('edit');setDrawer61(false);$('editTabs').querySelector('[data-edit="'+k+'"]').click()}
const action75=id=>()=>$(id).click(),invert75=()=>masked75(flipMask62),soft75=()=>masked75(()=>{brush75();$('soft65').click()});
const commands75=[
 ['基础','expand',[
 ['移动与缩放',()=>fold61(true)],['自由变换',()=>basic75(0)],['自由裁切',()=>basic75(0,true)],['四角透视',()=>basic75(1)],['拉正',()=>basic75(2)],['适应屏幕',action75('zoomFit25')],['全屏',action75('fullView23')],['原图对比',action75('compare32')],['原工具栏',()=>window.toggle75()],['预览加速开关',()=>{window.safe75=!window.safe75;window.trim75();renderImage();toast(window.safe75?'蒙版调色已切至兼容预览':'已恢复硬件预览');try{localStorage.safe75=window.safe75?'1':'0'}catch{}}]]],
 ['选区','mask',[
 ...[['矩形','rect'],['椭圆','ellipse'],['套索','lasso'],['多边形','poly'],['魔棒','wand']].map(([n,k])=>[n,()=>shape75(k)]),
 ['人物与物体',action75('direct38')],['反相',invert75],['扩大',()=>grow75(1)],['缩小',()=>grow75(-1)],['羽化',soft75]]],
 ['蒙版','half',[
 ['画笔',()=>brush75()],['橡皮擦',()=>brush75('erase')],['笔刷参数',()=>{brush75();tool43('set')}],['羽化',soft75],['反相',invert75],
 ['黑白预览',()=>masked75(()=>{brush75();maskView29='mask';refreshMask29();renderImage()})],
 ['开关',()=>masked75(action75('maskEye29'))],
 ['复制',()=>masked75(m=>{clipBoard75={masks29:{[maskKey29()]:m}};toast('已复制当前照片的蒙版')})],
 ['粘贴',()=>{if(!maskFor29(clipBoard75))return toast('请先复制同一照片的蒙版');if(maskFor29(current28())&&!confirm('替换当前蒙版？'))return;copyMasks31(clipBoard75);maskChange29(()=>maskFor29(clipBoard75))}],
 ['独立位移',()=>masked75(m=>numbers75('蒙版位置 · 原图像素',[['横向',m.offset75?.[0]||0,-sourceWidth25,sourceWidth25],['纵向',m.offset75?.[1]||0,-sourceHeight25,sourceHeight25]],([x,y])=>maskChange29(a=>({...a,local75:true,offset75:x||y?[x,y]:null}))))],
 ['联动平移',()=>{const l=current28();if(!l?.paste69||!maskFor29(l))return toast('需选中带蒙版的图片层');mutate28(()=>l.follow75=!l.follow75);toast(l.follow75?'跟随图片中心平移':'蒙版独立平移')}],
 ['剪贴至下层',()=>{const l=current28();if(!l||(!l.clip75&&!stack28.indexOf(l)))return toast('请先选择有下层的图层');mutate28(()=>l.clip75=!l.clip75);toast(l.clip75?'已剪贴至下层':'已取消剪贴')}],
 ['删除',()=>masked75(action75('maskDelete29'))]]],
 ['调色','sliders',[
 ...[['光线','basic'],['颜色','color'],['曲线','curve'],['HSL','hsl'],['分级','wheel'],['节点','node']].map(([t,k])=>[t,()=>tab75(k)]),
 ['CUBE 滤镜',action75('goLooks35')],['导入 CUBE',action75('homeCube')],['胶片冲印',()=>{open32('film');setDrawer61(false)}],['光谱暗房',()=>{open32('film');openLab37()}],['自动调色',()=>tone72()],['新调色层',action75('addGrade28')]]],
 ['图层','stack',[
 ['图层预览',action75('layers40')],['排序与分组',manage75],['混合与透明度',()=>{open32('layers');setDrawer61(false)}],['新调色层',action75('addGrade28')],['变换',()=>basic75(0)],['命名',action75('renameLayer28')],['复制',action75('copyLayer28')],['合并',()=>merge72()],['删除',action75('deleteLayer28')]]],
 ['素材','photo',[
 ['本地图片',()=>launch70(2)],['网页节点',()=>launch70(0)],['以图搜图',()=>launch70(1)],['搜素材',()=>launch70(3)],['暂存与建层',()=>showTray71()],['收藏库',()=>showTray71(true)]]]
];

const [edit76,shape76,mask76,grade76,layer76,asset76]=commands75.map(v=>v[2]);
function adjust76(tab,i){
 tab75(tab);
 const b=$(tab).querySelectorAll('.toolbar23 button')[i];
 if(!b)throw Error('当前面板暂不可用');
 b.click();b.scrollIntoView({block:'nearest',inline:'center'})
}
function look76(id){if(!body32.classList.contains('looks35')||closed61())$('goLooks35').click();$(id).click()}
const menu75=[
 ['基础','expand',[...edit76,...[['水平翻转','flipX75'],['垂直翻转','flipY75'],['位置与宽高','exact75'],['旋转 15°','cw71']].map(([t,k])=>[t,async()=>{await basic75(0);if(warpDlg71.open)$(k).click()}]),['画面通道',action75('switch58')],['触边范围',action75('scope40')]]],
 ['调色','sliders',[...grade76.slice(0,6),grade76[10],grade76[11],
 ...['曝光','对比度','高光','阴影','色温'].map((t,i)=>[t,()=>adjust76(i===4?'color':'basic',i===4?0:i+1)]),
 ['重置本项',()=>{if(!['basic','color'].includes(currentPane23()))return toast('请在光线或颜色中选择一项');$('resetOne23').click()}]]],
 ['LUT 胶片','cube',[['精选',()=>look76('native35')],['我的滤镜',()=>look76('saved35')],['滤镜管理',()=>switchTab('filters')],...grade76.slice(6,10),['导出本层 CUBE',action75('exportLayer28')],['开关本层',()=>{const l=current28();if(!l||(!l.look35&&l.type!=='cube'))return toast('请选中滤镜图层');mutate28(()=>l.visible=!l.visible)}],['光屿 50',()=>window.photo344.style()]]],
 ['图层','stack',layer76],
 ['蒙版选区','mask',[...mask76,...shape76.map(([k,fn])=>['羽化','反相'].includes(k)?['选区'+k,fn]:[k,fn]),
 ...Object.entries(ops31).map(([v,t])=>[t,()=>{if(!geo31)shape75('rect');$('mode62').value=v;toast(t+' · 选择形状后绘制')}])]],
 ['智能识别','person61',[['自动部位',()=>runAI36(0)],['点选物体',()=>runAI36(1)],['人像精修',()=>runAI36(2)],['生成蒙版',()=>{brush75();if(maskTarget29)runAI36(0,true)}],['画笔纠错',()=>brush75()],['橡皮纠错',()=>brush75('erase')]]],
 ['网页节点','globe70',[...asset76.slice(1,4),['模式选项',()=>modeMenu70()],asset76[4]]],
 ['素材','library70',[...asset76,['相机拍摄',()=>window.photo344.open()],['拍摄记录',()=>window.photo344.album()]]],
 ['工程','history',[['项目照片',()=>albumOpen34()],['保存',action75('save')],['备份',action75('backup')],['恢复备份',()=>$('projectImport').click()],['项目管理',()=>switchTab('records')],['导入照片 / RAW',action75('homePhoto')],['输出尺寸',action75('sizeBtn34')],['原尺寸',()=>{chooseSize34(0);toast('已设为原尺寸')}],['导出',action75('quickExport')]]]
];
const low76=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;
body32.classList.toggle('light76',low76);
compactHead34.append($('headUndo'),$('headRedo'),$('holdBefore'));
toolbar32.prepend($('zoom32'),$('full32'));
dock32.setAttribute('aria-label','工作模式');
for(const [i,[title,key,actions]] of menu75.entries()){
 const b=btn32('cat75_'+i,key,title,()=>{
  if(busy||stroke29)return;
  const same=active75===i;close75();if(same)return;
  if(!$('panel40').hidden)close40();$('toast').style.display='none';active75=i;b.setAttribute('aria-expanded','true');rail75.replaceChildren();
  for(const [j,[name,fn]] of actions.entries()){
   const cmd=button36(name,async()=>{if(busy||stroke29)return;close75();try{await fn()}catch(e){console.error(e);toast(e.message||'请重试')}});
   cmd.id='cmd75_'+i+'_'+j;rail75.append(cmd)
  }
  rail75.hidden=false;rail75.scrollLeft=0
 });
 b.setAttribute('aria-controls','rail75');b.dataset.mode='M0'+(i+1);b.classList.add('cat75');cats75.push(b)
}
dock32.prepend(...cats75);
function layout75(old){close75();body32.classList.toggle('old75',old);dock32.scrollLeft=0}
try{window.safe75=localStorage.safe75==='1';layout75(localStorage.layout75==='old')}catch(e){layout75(false)}
window.toggle75=()=>{layout75(!body32.classList.contains('old75'));try{localStorage.layout75=body32.classList.contains('old75')?'old':'nine'}catch(e){}};
document.addEventListener('pointerdown',e=>{if(!rail75.hidden&&!rail75.contains(e.target)&&!e.target.closest('.cat75'))close75()},true);
const back75=window.back31;
window.back31=()=>{if(!rail75.hidden){close75();return true}return back75()};
function sync75(){
 const key=key61(),idx=maskTarget29||geo31?4:!$('panel40').hidden||key==='golayers'?3:['goLooks35','gofilm'].includes(key)?2:['goedit','tone61'].includes(key)?1:0;
 cats75.forEach((b,i)=>b.classList.toggle('here75',(!closed61()||!$('panel40').hidden)&&i===idx))
}
new MutationObserver(sync75).observe(body32,{attributes:true,attributeFilter:['data-drawer61','data-tool32','class','data-edit-pane']});
new MutationObserver(sync75).observe($('panel40'),{attributes:true,attributeFilter:['hidden']});
sync75();
const syncMask75=refreshMask29;
refreshMask29=function(...args){const result=syncMask75(...args);sync75();return result};
