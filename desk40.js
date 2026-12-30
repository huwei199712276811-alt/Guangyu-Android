// Whole-frame SDR endpoint monitor. No readback from display overlays.
function distribution40(d){
 const bins=Array.from({length:4},()=>new Uint32Array(256)),hits=[0,0,0],marks=new Uint8Array(d.length/4);
 let n=0;
 for(let i=0;i<d.length;i+=4){
  if(d[i+3]<128)continue;
  const r=d[i],g=d[i+1],b=d[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  bins[0][r]++;bins[1][g]++;bins[2][b]++;bins[3][Math.round(.2126*r+.7152*g+.0722*b)]++;n++;
  const v=category47(r,g,b,255);
  if(v){marks[i/4]=v;hits[v-1]++}
 }
 return {bins,n,marks,rates:hits.map(k=>100*k/Math.max(1,n))}
}
const tray40=el32('aside',{id:'tray40'},`
<canvas hidden id="marks47"></canvas><button aria-label="画面溢出提示" id="scope40"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 20h18M4 16v-3m4 3V7m4 9V4m4 12v-6m4 6v-2"/></svg><span id="flag40"></span></button>
<button aria-label="快速图层" id="layers40">${icon('stack',20)}<span></span></button>
<div hidden id="strip47">
<button id="key471" data-color style="--key:#ff3757">高光</button>
<button id="key473" data-color style="--key:#ffb812">溢色</button>
<button id="key472" data-color style="--key:#40a5ff">暗部</button>
<button id="limit47" aria-label="切换端点或临界阈值">端点</button>
<button id="heal47">自动修复</button></div>
<span id="risk41" hidden></span>
<section id="panel40" hidden><div class="bar40"><b>图层</b><button id="side40">移至左侧</button><button id="add40" aria-label="新建调整图层">＋</button><button aria-label="收起图层">×</button></div>
<div id="list40"></div><label>不透明度<input type="range" min="0" max="100" id="mix40"><output id="pct40"></output></label>
<div id="repairControls47" hidden>
<label>修复范围<button id="range47">端点</button></label>
<label>高光压缩<input type="range" min="0" max="100" id="high47"><output id="highPct47"></output></label>
<label>通道保护<input type="range" min="0" max="100" id="color47"><output id="colorPct47"></output></label></div>
<div class="foot40"><button id="up40">上移</button><button id="down40">下移</button><button id="dup40">复制</button><button id="del40">删除</button><button id="more40">管理</button></div></section>`);
body32.append(tray40);
let side40=false,timer40,stamp40;
try{side40=localStorage.getItem('layers40')==='left'}catch{}
function align40(){
 const r=$('stage').getBoundingClientRect();
 tray40.hidden=!sourceBitmap25||!r.width||!r.height||!body32.classList.contains('editing');
 if(tray40.hidden)return;
 Object.assign(tray40.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px'});
 tray40.classList.toggle('west40',side40);
 $('side40').textContent=side40?'移至右侧':'移至左侧';
 $('layers40').lastElementChild.textContent=stack28?.length||1
}
new ResizeObserver(align40).observe($('stage'));
new MutationObserver(align40).observe(body32,{attributes:true,attributeFilter:['class','data-tab23']});
window.addEventListener('resize',align40);
function close40(){
 window.closeChannels58?.();
 $('strip47').hidden=$('panel40').hidden=true;
 window.hide47?.();if(sourceBitmap25){$('flag40').textContent=sourceWidth25+' × '+sourceHeight25;clearTimeout(timer40);timer40=setTimeout(monitor40,110)}
 for(const k of ['scope40','layers40'])$(k).setAttribute('aria-expanded','false')
}
for(const k of ['panel40'])$(k).querySelector('.bar40 button:last-child').onclick=close40;
const prevBack40=window.back31;
window.back31=()=>{if(!tray40.hidden&&(!$('bar58')?.hidden||!$('strip47').hidden||!$('panel40').hidden)&&!document.querySelector('dialog[open]')){close40();return true}return prevBack40()};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#scope40,#switch58,#badge62,#channel62')&&($('strip47').hidden||!$('bar58')?.hidden)&&!tray40.contains(e.target)&&!$('stage').contains(e.target)&&!e.target.closest('input[type=range]'))close40()},true);
$('side40').onclick=()=>{side40=!side40;try{localStorage.setItem('layers40',side40?'left':'right')}catch{}align40()};
function sync40(){
 align40();if($('panel40').hidden)return;
 if($('transform71'))$('transform71').hidden=!current28()?.paste69;
 meter47();const box=$('list40'),scroll=box.scrollTop,frag=document.createDocumentFragment();
 const rows=stack28?[...stack28].reverse():[];
 for(const [i,row] of [...$('layerList28').querySelectorAll('.layerRow28')].entries()){
  const layer=rows[i],m=maskFor29(layer),t=row.querySelector('.layerName28'),e=row.querySelector('.layerEye28');
  const div=el32('div',{className:row.classList.contains('on')?'row40 active40':'row40'});
  const q=button36('',()=>t.click()),eye=button36('',()=>e.click());
  eye.classList.add('peek72');eye.innerHTML=e.innerHTML;eye.ariaLabel=e.getAttribute('aria-label');
  const thumb=canvas(40,40),g=ctx2(thumb);
  
  if(layer?.paste69&&bitmaps69.get(layer.paste69.file))g.drawImage(picThumb62(bitmaps69.get(layer.paste69.file)),0,0);
  else if(layer?.type==='solid'){g.fillStyle=layer.fillColor30;g.fillRect(0,0,40,40)}
  else if(sourceBitmap25&&(!layer?.lab37||!thumb349(g,layer))){g.drawImage(picThumb62(sourceBitmap25),0,0)}
  const text=el32('span',{});text.textContent=t.title||t.textContent;
  const detail=el32('small',{});detail.textContent=(layer?.paste69?'图片':layer?.repair47?'动态修复':m?'蒙版':layer?.base?.print31?'冲印':layer?.type==='cube'?'LUT':'调整')+'  ·  '+(layer?.opacity??100)+'%';
  text.append(detail);q.append(thumb,text);div.append(q,maskSlot43(row,layer,m,t),eye);frag.append(div)
 }
 frag.append(node36('small','原始照片　·　只读'));box.replaceChildren(frag);box.scrollTop=scroll;
 window.syncInvert62?.();$('mix40').value=$('opacity28').value;$('pct40').textContent=$('mix40').value+'%';
 const j=stack28?.findIndex(q=>q.id===selected28)??0;
 $('up40').disabled=j===(stack28?.length||1)-1;$('down40').disabled=j===0;$('del40').disabled=(stack28?.length||1)<2
}
const prevPaint40=paint28;
paint28=function(){prevPaint40();sync40();if(sourceBitmap25)window.schedule40?.()};
$('layers40').onclick=()=>{
 const open=$('panel40').hidden;close40();
 if(open){$('panel40').hidden=false;$('layers40').setAttribute('aria-expanded','true');sync40();$('list40').querySelector('.active40')?.scrollIntoView({block:'nearest'})}
};
for(const [a,b] of [['add','addGrade'],['up','upLayer'],['down','downLayer'],['dup','copyLayer'],['del','deleteLayer']])$(a+'40').onclick=()=>{
 if(busy||(['add','dup'].includes(a)&&stack28?.length>=128))return;
 if(maskTarget29)leaveMask29();
 $(b+'28').click();$('list40').querySelector('.active40')?.scrollIntoView({block:'nearest'})
};
$('more40').onclick=()=>{close40();open32('layers')};
$('mix40').onpointerdown=()=>{if(!busy)$('opacity28').onpointerdown()};
$('mix40').oninput=e=>{if(!busy){$('opacity28').value=e.target.value;$('opacity28').oninput(e);$('pct40').textContent=e.target.value+'%'}};
$('mix40').onchange=$('mix40').onpointercancel=()=>{if(!busy)$('opacity28').onchange()};
function monitor40(){
 align40();
 if(!sourceBitmap25||tray40.hidden||!compiled||!$('strip47').hidden||$('person36')?.open)return;
 if(dragActive||compileDirty||compileRunning||window.viewportPointerCount30()||stack28&&readyRev28!==rev28){clearTimeout(timer40);timer40=setTimeout(monitor40,220);return}
 try{
  const W=sourceWidth25,H=sourceHeight25,s=Math.min(1,256/Math.max(W,H)),w=Math.max(1,Math.round(W*s)),h=Math.max(1,Math.round(H*s));
  if(!preview)return;
  const frame=new ImageData(monitorSource63(w,h).data.slice(),w,h),d=frame.data;
  if(spatial29())frame37(d,spatialWorking29,w,h,{sx:w/W,sy:h/H,tx:0,ty:0,asset36:maskKey29(),source35:sourceBitmap25},true);
  else applyPixels(compiled,d);
  proxy63(frame,maskFor29(current28()),w,h,W,H);
  const B=distribution40(d),title=['高光','暗部','溢色'],colors=['#ff786c','#65adff','#ffd266'];
  const flags=B.rates.map((v,i)=>v>=[.5,1,2][i]?title[i]:'').filter(Boolean);
  let local;
  try{local=risk41(maskFor29(current28()),current28(),frame,W,H)}catch(e){console.warn('local monitor',e.message)}
  const danger=local&&local.idx>=0;
  $('risk41').hidden=true;
  if(local){
   $('risk41').classList.toggle('alarm41',danger);
   $('risk41').textContent='选区　'+local.ratios.map((v,i)=>title[i]+' '+v.toFixed(1)+'%').join('　')
  }
  $('flag40').textContent=danger?'选区'+title[local.idx]+' '+local.ratios[local.idx].toFixed(0)+'%':flags.length?flags[0]+(flags.length>1?' +'+(flags.length-1):''):W+' × '+H;
  $('scope40').classList.toggle('warn40',!!flags.length||!!danger);
 }catch(e){$('flag40').textContent='待检查';console.warn(e)}
}
window.schedule40=()=>{
 if(stamp40!==sourceBitmap25){stamp40=sourceBitmap25;close40();$('flag40').textContent=sourceWidth25+' × '+sourceHeight25}
 align40();clearTimeout(timer40);timer40=setTimeout(monitor40,dragActive?245:105)
};
align40();
