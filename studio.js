// Data is decoded for the current selection only.
const bank31=__BANK__;
const films31=['Portra 400','Gold 200','Ektar 100','Fujicolor C200','Pro 400H','Vision3 500T'];
const papers31=['Portra Endura','Supra Endura','Crystal Archive II','2383 电影正片'];
function print31(key){
 const bin=atob(bank31[key]),out=identity(33);
 if(bin.length!==out.data.length*2)throw Error('冲印数据损坏');
 for(let i=0;i<out.data.length;i++)out.data[i]=(bin.charCodeAt(i*2)+256*bin.charCodeAt(i*2+1))/65535;
 out.name=films31[key[0]]+' × '+papers31[key[1]];out.print31=key;
 return out;
}
const credit31='# Original profiles (c) 2026 Andrea Volpato, https://github.com/andreavolpato/spektrafilm\n# CC BY-SA 4.0 https://github.com/andreavolpato/spektrafilm/blob/main/SPEKTRAFILM_LICENSE.txt\n# Data via https://github.com/JamesQiu2005/SpektraLab - adapted and graded by LUT Studio Mobile (sRGB bake)\n';
const text31=cubeText;
cubeText=function(l){const a=text31(l);if(l.print31||l.derived31||base?.print31||base?.derived31||stack28?.some(x=>x.base?.print31||x.base?.derived31))a.unshift(credit31);return a};
const dl31=download;
download=function(blob,name,album=false){
 if(!window.LutFiles)return dl31(blob,name);
 return (async()=>{
  if(!LutFiles.begin(name,blob.size))throw Error('请先完成上一次保存，或检查文件类型和大小');
  try{
   for(let i=0;i<blob.size;i+=196608){
    if(busy)checkCancel();
    let b=new Uint8Array(await blob.slice(i,i+196608).arrayBuffer()),s='';
    for(let j=0;j<b.length;j+=8192)s+=String.fromCharCode(...b.subarray(j,j+8192));
    if(!LutFiles.chunk(btoa(s)))throw Error('缓存写入失败，请检查可用空间');
   }
   if(album){
    if(!LutFiles.saveAlbum())throw Error('无法启动相册写入，请选择存到文件');
    const deadline=Date.now()+90000;
    while(LutFiles.albumState()===1){
     if(Date.now()>deadline)throw Error('相册响应超时，请在相册中检查结果');
     await new Promise(r=>setTimeout(r,75))
    }
    if(LutFiles.albumState()!==2)throw Error('写入相册失败，请检查空间或改存到文件');
    return true
   }
   if(!LutFiles.finish())throw Error('文件不完整，已停止保存');
  }catch(e){LutFiles.abort();throw e}
 })().catch(e=>{if(album)throw e;err(e);toast(e.message);return false})
};
const uid31=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const assetIds31=new WeakMap();
function asset31(f){if(!assetIds31.has(f))assetIds31.set(f,uid31());return assetIds31.get(f)}
const get31=getRecord;
getRecord=function(){
 const r=get31();r.assetIds31=src.map(asset31);r.schema31=1;
 if(r.stack28)for(const l of r.stack28)if(l.masks29)l.masks29=Object.fromEntries(Object.entries(l.masks29).filter(([k])=>r.assetIds31.includes(k)));
 return r;
};
const apply31=applyRecord;
applyRecord=function(r){
 const ids=r.assetIds31??r.src.map(()=>uid31());
 if(!Array.isArray(ids)||ids.length!==r.src.length||new Set(ids).size!==ids.length||!ids.every(x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)))throw Error('素材编号无效');
 if(r.schema31!==undefined&&r.schema31!==1)throw Error('不支持该工程版本');
 const legacy=r.src.map((f,i)=>JSON.stringify([f.name,f.size,f.lastModified,i]));
 const layers=r.stack28?.map(l=>{
  const masks29={};
  for(const [k,m] of Object.entries(l.masks29||{})){
   const id=r.assetIds31?k:ids[legacy.indexOf(k)];
   if(!id&&!r.assetIds31){if(!confirm('旧工程有找不到原图的蒙版。忽略这项孤立蒙版并继续？原备份不会修改。'))throw Error('已取消迁移');continue}
   if(!ids.includes(id))throw Error('找不到蒙版对应的照片');
   validate31(m);masks29[id]={...m,mid31:m.mid31||uid31()};
  }
  return {...l,masks29};
 });
 if(layers&&new Set(layers.map(l=>l.id)).size!==layers.length)throw Error('图层编号重复');
 r.src.forEach((f,i)=>assetIds31.set(f,ids[i]));apply31({...r,stack28:layers});
};
function copyMasks31(l){
 if(!l.masks29)return;
 l.masks29=Object.fromEntries(Object.entries(l.masks29).map(([k,m])=>[k,{...m,mid31:uid31(),nodes31:m.nodes31?.map(g=>({...g,id:uid31()}))}]));
}
const home=$('home');
document.querySelector('.brand h1').innerHTML='光屿 <span style="color:var(--accent)">调色</span>';
home.querySelector('.homeTitle23').textContent='本地工作台';
home.querySelector('p').textContent='2.8.4a   /   sRGB · SDR   /   离线处理';
home.querySelectorAll('p')[1].textContent='调整保存在工程中。更换照片前，请先备份当前工程。';
home.insertAdjacentHTML('afterbegin','<button id="homeFilm31"><span>FILM PRINT　/　01—24</span><strong>胶片冲印　↗</strong><small>6 款负片　×　4 款印相材料</small><i></i></button>');
home.insertAdjacentHTML('beforeend','<details class="credits31"><summary>数据来源与许可</summary><p>光谱暗房移植了 SpektraLab 的部分 C++ 光谱与冲印算法，使用 SpektraLab 和 spektrafilm 数据。手机端按配方生成 33³ 色表，快速冲印保留旧版色表。衍生 LUT 遵循 CC BY-SA 4.0。</p><pre></pre></details>');
home.querySelector('pre').textContent=__NOTICE__;
const bar31=ui.firstElementChild;
bar31.querySelector('strong').textContent='图层';
$('toggleStack28').insertAdjacentHTML('beforebegin','<button id="film31">胶片冲印</button><button id="mask31">选区</button>');
const fp=document.createElement('div');fp.id='fp31';fp.hidden=true;
fp.innerHTML='<div class="printgrid31"><div id="swatch31"></div><div><label>负片<select id="stock31"></select></label><label>印相材料<select id="paper31"></select></label></div></div><div class="row"><label>强度</label><input aria-label="冲印强度" id="mix31" type="range" min="0" max="100" value="85"><output id="mv31">85%</output></div><div class="row"><button id="addPrint31" class="primary">加入新图层</button><button id="replace31">更新当前冲印层</button></div><p class="note">小样为原图中心单独冲印，主画面在应用后更新。冲印层可叠加 CUBE 或局部选区。<br>spektrafilm · Andrea Volpato · CC BY-SA 4.0</p>';
bar31.after(fp);
for(const [id,names] of [['stock31',films31],['paper31',papers31]])names.forEach((n,i)=>$(id).add(new Option(n,i)));
const pair31=()=>$('stock31').value+$('paper31').value;
function proof31(){
 $('swatch31').replaceChildren(thumb23(print31(pair31())));
 $('replace31').disabled=!current28()?.base?.print31;
}
$('stock31').onchange=$('paper31').onchange=proof31;
$('mix31').oninput=e=>$('mv31').textContent=e.target.value+'%';
function show31(){
 if(maskTarget29)leaveMask29();
 if(!$('stackBody28').hidden)$('toggleStack28').click();
 fp.hidden=false;
 const l=current28(),k=l?.base?.print31;
 if(typeof k==='string'&&Object.hasOwn(bank31,k)){$('stock31').value=k[0];$('paper31').value=k[1];$('mix31').value=l.opacity;$('mix31').oninput({target:$('mix31')})}
 proof31();scroll31()
}
function scroll31(){document.querySelector('.right').scrollTop=0;$('edit').scrollTop=0;ui.parentElement.scrollTop=0}
$('film31').onclick=()=>fp.hidden?show31():fp.hidden=true;
$('homeFilm31').onclick=()=>{switchTab('edit');show31()};
$('toggleStack28').addEventListener('click',()=>fp.hidden=true);
$('mask31').onclick=()=>{
 if(!sourceWidth25)return toast('请先导入照片');
 fp.hidden=true;if($('stackBody28').hidden)$('toggleStack28').click();
 if(maskTarget29)leaveMask29();else enterMask29();scroll31()
};
for(const update of [false,true])$(update?'replace31':'addPrint31').onclick=()=>{
 if(busy||update&&!current28()?.base?.print31)return;
 const lut=print31(pair31());
 mutate28(()=>{
  const l=update?current28():blank28('cube');
  if(update)delete l.look35;if(!update)stack28.splice(stack28.indexOf(current28())+1,0,l);
  Object.assign(l,{base:lut,name:lut.name,size:33,opacity:+$('mix31').value});
  load28(l);
 });
 mode='b';updateMode();proof31();toast(update?'已更新冲印层':'已添加独立冲印层')
};
const prevPreview31=loadPreview;
loadPreview=async function(){await prevPreview31();if(!fp.hidden)proof31()};
const beforePaint31=paint28;
paint28=function(){beforePaint31();$('replace31').disabled=!current28()?.base?.print31;$('mask31').textContent=maskTarget29?'收起':'选区'};
window.back31=()=>{
 if(maskTarget29){leaveMask29();return true}
 if(!fp.hidden&&document.body.dataset.tab23==='edit'){fp.hidden=true;return true}
 if(document.body.dataset.tab23!=='home'){switchTab('home');return true}
 return false
};
