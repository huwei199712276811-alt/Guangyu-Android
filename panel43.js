const guards65={paint:false,erase:false};
let compact43=false,protect43=false,profile43='paint',penSettings43={};
const fields43=[
 ['brushSize29','大小',1,1000,100,'px'],['brushOpacity29','强度',1,100,100,'%'],
 ['brushHard29','硬度',0,100,65,'%'],['brushFlow29','流量',1,100,100,'%'],
 ['brushSmooth30','平滑',0,100,15,'%'],['brushSpacing30','间距',2,100,12,'%'],
 ['brushRound30','圆度',10,100,100,'%'],['brushAngle30','角度',-180,180,0,'°']
];
try{const r=JSON.parse(localStorage.getItem('profiles43'));if(r?.paint&&r?.erase)penSettings43=r}catch{}
const chooser43=el32('dialog',{id:'choose43',className:'sheet43'},`
<div class="bar43"><strong>添加图层蒙版</strong><button aria-label="取消" id="no43">×</button></div>
<div class="caption43"></div>
<button id="black43" class="option43"><i></i><span>黑色蒙版<small>先隐藏效果，用画笔涂出需要的位置</small></span></button>
<button id="white43" class="option43"><i></i><span>白色蒙版<small>先保留效果，用橡皮擦去多余区域</small></span></button>`);
const opts43=el32('dialog',{id:'opts43',className:'sheet43'},`
<div class="bar43"><strong id="penName43">笔刷设置</strong><button id="ok43">完成</button></div>
<label class="slider43" id="editDetail45" hidden>像素精修<input id="tune45" type="range" min="0" max="100"><output>75%</output></label><div id="presets43"><button>柔光</button><button>硬边</button><button>细节</button><button>喷枪</button></div>
<div id="tune43"></div>
<label class="slider43">护边容差<input id="tol43" aria-label="护边容差" type="range" min="1" max="100" value="30"><output>30</output></label>
<div class="caption43">开启护边后，笔触只影响接近落笔颜色的区域。容差越小，范围越窄。</div>
<label class="press43"><input id="pen43" type="checkbox" checked> 触控笔压感 · 大小与流量</label>
<div id="ops43"><button id="invert43">反相</button><button id="enable43">停用</button><button id="reset43">清除笔迹</button><button id="delete43">删除蒙版</button></div>
<button id="all43">形状、羽化与更多选区工具　›</button>`);
body32.append(chooser43,opts43);
const panel43=el32('div',{id:'panel43'},`
<div class="bar43"><strong id="who43"></strong><button id="view43">红色叠加</button><button id="done43">完成</button></div>
<div id="tools43"></div><div id="rails43"></div>`);
maskUI29.prepend(panel43);
const count43=el32('span',{id:'count43'});$('compare32').before(count43);
const backTo43=button36('打开蒙版笔刷',()=>begin43());backTo43.id='backTo43';panel43.after(backTo43);
const glyph43=[
 'M14 5l3 3M8 13L17 3a2 2 0 0 1 4 3L11 16M11 16q0 5-9 5c4-3 0-8 6-8z',
 'M4 12l9-9a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H8l-5-5a2 2 0 0 1 1-4zM8 9l9 9M10 21h11',
 'M6 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7c-4 0-6-5-9-9q0-3 4 0z',
 'M12 2l8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5zM8 12l3 3 5-6',
 'M3 6h4m4 0h10M3 18h10m4 0h4M9 4a2 2 0 1 1 0 4 2 2 0 1 1 0-4M15 16a2 2 0 1 1 0 4 2 2 0 1 1 0-4'];
['paint','erase','pan','edge','set'].forEach((v,i)=>{
 const b=button36('',()=>tool43(v));b.id=v+'43';b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+glyph43[i]+'"/></svg>'+['画笔','橡皮擦','移动','护边','设置'][i];$('tools43').append(b)
});
function store43(){
 penSettings43[profile43]=fields43.map((_,i)=>+$('s43_'+i).value);
 try{localStorage.setItem('profiles43',JSON.stringify(penSettings43))}catch{}
}
function field43(i,v){
 const [id,n,min,max,init,unit]=fields43[i],e=$('s43_'+i);
 e.value=Number.isFinite(v)?clamp(v,min,max):init;
 e.nextElementSibling.textContent=e.value+unit;e.style.setProperty('--pct',((+e.value-min)/(max-min)*100)+'%');
 $(id).value=e.value;$(id+'Val').textContent=e.value
}
fields43.forEach(([id,n,min,max,v],i)=>{
 const base=el32('label',{className:'slider43'},n+'<input id="s43_'+i+'" aria-label="'+n+'" type="range" min="'+min+'" max="'+max+'"><output></output>');
 $(i<2?'rails43':'tune43').append(base);
 const slider=base.querySelector('input');
 slider.oninput=()=>{field43(i,+slider.value);if(!i&&!opts43.open)tip43()};
 slider.onchange=store43;field43(i,v)
});
let timeout43;
function tip43(){
 const r=$('stage').getBoundingClientRect();showCursor30({clientX:r.left+r.width/2,clientY:r.top+r.height/2});clearTimeout(timeout43);timeout43=setTimeout(hideCursor30,650)
}
$('tol43').oninput=e=>{e.target.nextElementSibling.textContent=e.target.value;e.target.style.setProperty('--pct',e.target.value+'%')};
$('tol43').dispatchEvent(new Event('input'));
function loadPen43(k){
 profile43=k;protect43=!!guards65[k];
 fields43.forEach((a,i)=>field43(i,penSettings43[k]?.[i]??a[4]));
 $('brushGray29').value=255;$('brushGray29Val').textContent='255'
}
function tool43(t){
 if(t==='edge'){protect43=!protect43;guards65[profile43]=protect43;toast(protect43?'护边已开 · 每次落笔重新取色':'护边已关');sync43();return}
 if(t==='erase'&&maskTool29==='erase'&&compact43){
  protect43=guards65.erase=false;toggle44(false,true);field43(1,100);field43(3,100);store43();sync43();toast('直接擦除 · 强度和流量 100% · 已关闭护边');return
 }
 if(t==='set'){sync43();opts43.showModal();opts43.scrollTop=0;return}
 if(t!=='pan'){store43();loadPen43(t)}
 cancelStroke29();maskTool29=t;refreshMask29();
 if(t==='erase'&&compact43){if(smart44)toggle44(false,true);toast('橡皮擦 · 再点一次切换为完全擦除')}
}
Array.from($('presets43').children).forEach((b,j)=>b.onclick=()=>{
 const v=[[150,50,10,32,32,9,100,0],[90,100,100,100,8,9,100,0],[12,100,86,84,45,8,80,-18],[220,34,0,10,18,8,100,0]][j];
 v.forEach((a,i)=>field43(i,a));store43()
});
function maskSlot43(row,l,m,target){
 const b=button36('',()=>{
  if(busy)return;
  if(l?.onlyAsset36&&l.onlyAsset36!==maskKey29()){toast('请切回此图层所属的照片');return}
  if(maskTarget29)leaveMask29();
  if(l?.id!==selected28||!l)target.click();close40();
  if(maskFor29(current28()))begin43();
  else{
   chooser43.querySelector('.caption43').textContent=current28()?.name||'当前图层';
   chooser43.showModal()
  }
 });
 b.className='slot43';b.ariaLabel=(m?'编辑蒙版 ':'添加蒙版 ')+(l?.name||'当前图层');
 const thumb=row.querySelector('.maskThumb29 canvas');
 if(m&&thumb){const q=canvas(32,32);ctx2(q).drawImage(thumb,0,0);b.append(q);b.classList.toggle('off43',!m.enabled)}
 else b.innerHTML='<span>＋</span>蒙版';
 return b
}
function begin43(value){
 if(busy||!sourceWidth25)return;
 const first=!stack28;
 if(value!=null){
  if(maskFor29(current28())||!maskKey29())return;
  enable28(true);stash28();checkpoint();replaceMask29(current28(),newMask29(value))
 }
 if(!maskFor29(current28()))return;
 // One editor transition. No intermediate film, grade, mask or stack renders.
 cancelStroke29();
 if(body32.dataset.tab23!=='edit')switchTab('edit');
 body32.classList.remove('looks35');setDrawer61(false);
 fp.hidden=true;$('stackBody28').hidden=false;$('toggleStack28').textContent='收起';
 if(pickMode23)setPick23(false);
 maskTarget29=true;compact43=true;maskTool29=value===255?'erase':'paint';loadPen43(maskTool29);
 maskView29='overlay';mark32('mask');err('');
 if(mode!=='b'){mode='b';updateMode()}
 paint28();scroll31();sizePicture();
 if(first)requestCompile();else renderImage();
 if(!current28().visible)toast('图层已隐藏，打开眼睛可查看最终效果');
 else if(!maskFor29(current28()).enabled)toast('蒙版已停用，请在设置中启用')
}
$('no43').onclick=()=>chooser43.close();
for(const [k,v] of [['black43',0],['white43',255]])$(k).onclick=()=>{chooser43.close();begin43(v)};
$('done43').onclick=()=>{open32('edit');if($('panel40').hidden)$('layers40').click()};
$('ok43').onclick=()=>opts43.close();
$('view43').onclick=()=>{maskView29=({overlay:'mask',mask:'result',result:'overlay'})[maskView29];refreshMask29();renderImage()};
$('invert43').onclick=()=>{opts43.close();$('maskInvert29').click()};
$('enable43').onclick=()=>{$('maskEye29').click();opts43.close()};
$('reset43').onclick=()=>{
 if(confirm('清除这个蒙版上的全部笔迹？保留原有智能选区、灰度图和形状。')){
  maskChange29(m=>({...m,strokes:[]}));opts43.close()
 }
};
$('delete43').onclick=()=>{opts43.close();$('maskDelete29').click();if(!maskTarget29)open32('edit')};
$('all43').onclick=()=>{opts43.close();compact43=false;refreshMask29();scroll31();sizePicture()};
$('tune45').oninput=e=>e.target.nextElementSibling.textContent=e.target.value+'%';
$('tune45').onchange=e=>{
 const power=+e.target.value;
 if(maskFor29(current28())?.import30?.detail45)maskChange29(m=>({...m,import30:{...m.import30,detail45:{...m.import30.detail45,power}}}))
};
function sync43(){
 const m=maskFor29(current28());
 const detail=m?.import30?.detail45;
 $('editDetail45').hidden=!detail;
 if(detail){$('tune45').value=detail.power;$('tune45').nextElementSibling.textContent=detail.power+'%'}
 if(!maskTarget29||!m)compact43=false;
 body32.classList.toggle('brushMode43',compact43);backTo43.hidden=!m||!maskTarget29||compact43;
 if(!compact43){hideCursor30();return}
 count43.textContent='图层蒙版  ·  '+m.strokes.length+' 笔';
 $('invert43').disabled=false;
 $('who43').textContent=(m.enabled?'':'已停用 · ')+(current28()?.name||'蒙版');
 if($('soft65')){
  const blur65=m.effectsOff30?.feather?0:m.effects30?.feather||0;
  $('soft65').textContent=blur65?'羽化 '+blur65:'羽化';$('soft65').setAttribute('aria-pressed',String(blur65>0));
  $('erase43').setAttribute('aria-label','橡皮擦，再点一次完全擦除')
 }
 $('view43').textContent=({overlay:'红色叠加',mask:'黑白蒙版',result:'最终效果'})[maskView29];
 $('enable43').textContent=m.enabled?'停用':'启用';
 $('penName43').textContent=(profile43==='erase'?'橡皮擦':'画笔')+'设置';
 $('reset43').disabled=!m.strokes.length;
 for(const k of ['paint','erase','pan','edge'])$(k+'43').setAttribute('aria-pressed',String(k==='edge'?protect43:k===maskTool29))
}
const refreshBefore43=refreshMask29;
refreshMask29=function(){refreshBefore43();sync43()};
const restoreBefore43=restore;
restore=function(s){
 const last=compact43&&selected28,v=maskView29,k=maskTool29;
 restoreBefore43(s);
 if(last&&last===selected28&&maskFor29(current28())){
  open32('mask');compact43=true;maskView29=v;maskTool29=k;refreshMask29();scroll31();renderImage()
 }else if(last)open32('edit')
};
const backBefore43=window.back31;
window.back31=()=>{for(const d of [opts43,chooser43])if(d.open){d.close();return true}return backBefore43()};
sync43();
