// Version 2.8.5. Each output uses the same frozen colour stack and its own source and masks.
const album35=!!window.LutFiles?.hasAlbum?.();
const rangeChoice35=new Set();
const addInput35=el32('input',{type:'file',id:'addInput35',accept:'image/*',multiple:true,hidden:true});
body32.append(addInput35);
addInput35.onchange=async()=>{await import33(addInput35,false,true);if(!busy&&pairs.length)albumOpen34()};
const addPhotos35=btn32('append35','add','追加照片',()=>{album34.close();addInput35.click()});
$('afoot34').prepend(addPhotos35);
$('aone34').textContent='换单张';$('amany34').textContent='整批替换';
const choose35=btn32('choose35','export','选片导出',()=>{
 if(pairs.length<2){album34.close();switchTab('export');setBatch35(false);return}
 select35(true)
});
$('atop34').append(choose35);
const bulk35=el32('div',{id:'bulk35'},'<button id="all35">全选</button><button id="cancel35">取消</button><button id="accept35">去导出</button>');
album34.append(bulk35);
let checking35=false;
function selected35(){return pairs.filter(p=>rangeChoice35.has(asset31(p.s)))}
function marks35(){
 const count=selected35().length;
 $('all35').textContent=count===pairs.length?'全不选':'全选';
 $('accept35').disabled=!count;$('accept35').textContent='去导出 ('+count+')';
 [...$('agrid34').children].forEach((b,i)=>{
  const on=rangeChoice35.has(asset31(pairs[i].s));
  b.classList.toggle('checked35',checking35&&on);
  b.setAttribute('aria-pressed',String(checking35?on:i===active));
  b.lastChild.textContent=checking35&&on?'✓':String(i+1)
 })
}
function select35(v){
 checking35=v;album34.classList.toggle('choosing35',v);
 choose35.disabled=!pairs.length;choose35.querySelector('span').textContent=pairs.length>1?'选片导出':'导出照片';
 if(v&&!selected35().length&&pairs[active])rangeChoice35.add(asset31(pairs[active].s));
 marks35()
}
$('agrid34').addEventListener('click',e=>{
 if(!checking35)return;
 const b=e.target.closest('button'),i=[...$('agrid34').children].indexOf(b);if(i<0)return;
 e.stopImmediatePropagation();e.preventDefault();
 const id=asset31(pairs[i].s);
 if(rangeChoice35.has(id))rangeChoice35.delete(id);else rangeChoice35.add(id);
 marks35()
},true);
$('all35').onclick=()=>{
 const all=selected35().length===pairs.length;rangeChoice35.clear();
 if(!all)pairs.forEach(p=>rangeChoice35.add(asset31(p.s)));marks35()
};
$('cancel35').onclick=()=>select35(false);
$('accept35').onclick=()=>{
 if(!selected35().length)return;album34.close();switchTab('export');setBatch35(true)
};
const albumOpenOrig35=albumOpen34;
albumOpen34=function(multi=false){
 const pending=albumOpenOrig35();
 select35(multi===true);
 return pending
};
albumBtn34.onclick=()=>albumOpen34();
const previousBack35=window.back31;
window.back31=()=>{
 if(album34.open&&checking35){select35(false);return true}
 return previousBack35()
};
const outTools35=el32('div',{id:'outTools35'},'<div id="scope35"><button id="one35">当前照片</button><button id="many35">批量选片</button></div><div id="where35"><button id="albumDest35">保存到相册</button><button id="filesDest35">存到文件</button></div><small id="hint35"></small>');
$('resolution33').before(outTools35);
const result35=el32('p',{id:'result35',role:'status'});photo33.after(result35);
let useAlbum35=album35,batch35=false;
function setBatch35(enabled){batch35=enabled;result35.textContent='';refresh33()}
$('one35').onclick=()=>setBatch35(false);
$('many35').onclick=()=>albumOpen34(true);
$('where35').hidden=!album35;
$('albumDest35').onclick=()=>{useAlbum35=album35;refresh33()};
$('filesDest35').onclick=()=>{useAlbum35=false;refresh33()};
const baseRefresh35=refresh33;
refresh33=function(){
 baseRefresh35();
 const count=selected35().length;
 if(!count||pairs.length<2)batch35=false;
 $('scope35').hidden=pairs.length<2;
 for(const [id,v] of [['one35',!batch35],['many35',batch35],['albumDest35',useAlbum35],['filesDest35',!useAlbum35]]){
  $(id).setAttribute('aria-pressed',String(v));$(id).disabled=busy
 }
 $('many35').textContent=batch35?'已选 '+count+' 张 · 修改':'批量选片';
 $('hint35').textContent=batch35?'共用调色和图层，各自使用本图蒙版。无蒙版的图层作用于整张照片。':(useAlbum35?'保存到 Pictures / 光屿调色，保留原片':'可选择保存位置，保留原片');
 if(batch35){
  $('file33').textContent=useAlbum35?'每张单独写入相册':'打包为一个 ZIP 文件';
  $('input33').textContent=count+' 张';
  $('resolution33').textContent=(+$('size33').value?'最长边 '+$('size33').value+' px':'各自原始尺寸')+'　·　sRGB　·　8 bit';
  source33.hidden=true;
  photo33.textContent='导出 '+count+' 张 '+suffix33().toUpperCase()+(!useAlbum35?' · ZIP':'')
 }else{
  source33.hidden=false;
  if(useAlbum35)photo33.textContent='保存 '+suffix33().toUpperCase()+' 到相册'
 }
 source33.disabled=busy||!pairs[active]
};
const switchOrig35=switchTab;
switchTab=function(name){
 if(name==='export'&&body32.dataset.tab23!=='export'){batch35=false;result35.textContent=''}
 switchOrig35(name)
};
const loadOrig35=loadPreview;
loadPreview=async function(){
 await loadOrig35();batch35=false;result35.textContent='';refresh33();
 if(body32.classList.contains('looks35'))render35()
};
async function outputFrame35(p,a,cfg,label){
 const ratio=cfg.limit?Math.min(1,cfg.limit/Math.max(a.width,a.height)):1;
 const w=Math.max(1,Math.round(a.width*ratio)),h=Math.max(1,Math.round(a.height*ratio)),sx=w/a.width,sy=h/a.height;
 const id=asset31(p.s),work=cfg.layers.map(l=>({...l,frozen31:l.masks[id]||null}));
 const spatial=work.some(l=>l.frozen31?.enabled&&l.frozen31.density>0);
 if(spatial&&work.some(l=>l.frozen31&&(l.frozen31.width!==a.width||l.frozen31.height!==a.height)))throw Error('原片与蒙版尺寸不一致');
 let c,tile;
 try{
  const photolab=top349(id);
  const border=frame349(photolab,id),box=border68(w,h,border);
  if(box.enabled&&(box.w*box.h>50000000||Math.max(box.w,box.h)>16384))throw Error('片边画布过大，请降低导出尺寸或缩小片边');
  c=canvas(box.w,box.h);tile=canvas(512,512);
  const x=ctx2(c),tx=ctx2(tile);x.save();x.translate(box.x,box.y);
  if(cfg.ext==='jpg'){x.fillStyle=cfg.matte;x.fillRect(0,0,w,h)}
  for(let y=0;y<h;y+=512){
   checkCancel();
   for(let i=0;i<w;i+=512){
    const tw=Math.min(512,w-i),th=Math.min(512,h-y);
    tx.clearRect(0,0,tw,th);
    if(sx===1&&sy===1)tx.drawImage(a,i,y,tw,th,0,0,tw,th);
    else tx.drawImage(a,-i,-y,w,h);
    const d=tx.getImageData(0,0,tw,th);
    if(spatial)compositePixels29(d.data,prepared29(work,tw,th,{sx,sy,tx:-i,ty:-y,source35:a},false));
    else applyPixels(cfg.lut,d.data);
    tx.putImageData(d,0,0);x.drawImage(tile,0,0,tw,th,i,y,tw,th)
   }
   status(label+'渲染 '+w+' × '+h+' px',Math.min(94,94*(y+512)/h));await wait()
  }
  x.restore();if(box.enabled)stamp68(x,box,w,h,border,stocks37.find(q=>q[0]===photolab.lab37?.film)?.[1]||'');
  checkCancel();status(label+'编码 '+cfg.ext.toUpperCase()+'…',95);
  const blob=await png(c,mime33[cfg.ext],cfg.quality);
  if(blob.type!==mime33[cfg.ext]||await kind33(blob)!==cfg.ext)throw Error('设备无法编码，请换用 JPG 或 PNG');
  const stem=p.s.name.replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,64)||'photo';
  return {blob,name:stem+(spatial?'_Layers.':'_LUT.')+cfg.ext}
 }finally{if(c)c.width=0;if(tile)tile.width=0}
}
// Store JPEG/PNG/WebP without recompression. Bound total file size on 32-bit WebView.
const crcTable35=Uint32Array.from({length:256},(_,v)=>{for(let i=0;i<8;i++)v=(v>>>1)^((v&1)?0xedb88320:0);return v>>>0});
async function crc35(blob){
 let crc=0xffffffff;
 for(let i=0;i<blob.size;i+=524288){
  const a=new Uint8Array(await blob.slice(i,i+524288).arrayBuffer());
  for(let j=0;j<a.length;j++)crc=crcTable35[(crc^a[j])&255]^(crc>>>8);
  checkCancel()
 }
 return (crc^0xffffffff)>>>0
}
async function zip35(files){
 const chunks=[],index=[],encoder=new TextEncoder(),d=new Date();
 const date=(Math.max(0,d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),time=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
 let offset=0,len=0;
 const write=arr=>{const b=new Uint8Array(arr.reduce((v,[s])=>v+s,0)),x=new DataView(b.buffer);let i=0;
  for(const [s,v] of arr){if(s===4)x.setUint32(i,v,true);else x.setUint16(i,v,true);i+=s}return b};
 for(const {name,blob} of files){
  const text=encoder.encode(name),crc=await crc35(blob);
  const common=[[2,20],[2,0x800],[2,0],[2,time],[2,date],[4,crc],[4,blob.size],[4,blob.size],[2,text.length],[2,0]];
  const local=write([[4,0x04034b50],...common]);
  const central=write([[4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]]);
  chunks.push(local,text,blob);index.push(central,text);offset+=local.length+text.length+blob.size;len+=central.length+text.length
 }
 return new Blob([...chunks,...index,write([[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,len],[4,offset],[2,0]])],{type:'application/zip'})
}
photo33.onclick=async()=>{
 if(busy)return;
 const current=pairs[active],batch=batch35,list=batch?selected35():[current],album=useAlbum35;
 if(!current||!list.length||current.s!==window.loadedPhoto33||!sourceBitmap25)return err('请等待原片读取完成');
 q33.onchange();
 const cfg={limit:+$('size33').value,ext:suffix33(),quality:+q33.value/100,matte:$('matte33').value};
 const files=[];let total=0,count=0;
 const timestamp=Date.now();result35.textContent='';
 try{
  startJob('正在准备图片…');refresh33();
  cfg.lut=await latest();
  if(stack28&&!spatialWorking29)throw Error('图层尚未完成编译');
  cfg.layers=stack28?spatialWorking29.map(l=>({...l,masks:{...stack28.find(q=>q.id===l.id)?.masks29}})):[];
  for(const [i,p] of list.entries()){
   checkCancel();
   const order=String(i+1).padStart(3,'0'),label=batch?(i+1)+' / '+list.length+'　':'';
   const own=p.s!==current.s;let bitmap;
   try{
    status(label+'读取原片…',0);
    bitmap=own?await decode(p.s):sourceBitmap25;checkCancel();
    const file=await outputFrame35(p,bitmap,cfg,label);
    if(own){bitmap.close?.();bitmap=null}
    checkCancel();
    if(batch)file.name=order+'_'+file.name;
    if(album){
     status(label+'正在写入相册…',98);
     await download(file.blob,'LUT_'+timestamp+'_'+file.name,true);count++
    }else{
     total+=file.blob.size;
     if(batch&&total>384*1024*1024)throw Error('ZIP 超过 384 MB，请分批选择或降低尺寸');
     files.push(file)
    }
   }finally{if(own)bitmap?.close?.()}
  }
  if(!album){
   checkCancel();if(batch)status('整理 '+files.length+' 张照片…',98);
   const file=batch?{blob:await zip35(files),name:'LUT-Studio_'+timestamp+'.zip'}:files[0];
   checkCancel();if(await download(file.blob,file.name)===false)throw Error('无法提交文件，请先完成上次保存')
  }
  const message=album?'已保存 '+count+' 张到相册 · 光屿调色测试版':(window.LutFiles?'已生成，请在系统窗口选择保存位置':'已生成 '+list.length+' 张照片');
  status(message,100);result35.textContent=message;toast(message)
 }catch(e){
  const msg=(count?'相册已写入 '+count+' 张。':'')+(e.message||String(e));
  err(msg);status('导出结束',0);result35.textContent=msg
 }finally{files.length=0;finishJob();refresh33()}
};
// Independent look layer. A second tap replaces that look instead of stacking copies.
const styles35=[
 ['晴日',1.045,1.06,[.024,.01,-.007],[.01,.003,-.018],.005],
 ['薄雾',.91,.82,[-.022,.003,.032],[.02,.012,.023],.038],
 ['青橙',1.09,1.03,[-.075,.036,.061],[.073,.005,-.057],.012],
 ['琥珀',1.02,.88,[.034,.008,-.027],[.065,.016,-.056],.022],
 ['银盐',1.12,0,[0,0,0],[0,0,0],.02],
 ['蓝调',1.04,.93,[-.027,-.011,.065],[-.033,.01,.038],.005]
];
const builtin35=new Map();
function preset35(i){
 if(builtin35.has(i))return builtin35.get(i);
 const [name,contrast,saturation,lo,hi,lift]=styles35[i],lut=identity(33),d=lut.data;
 for(let k=0;k<d.length;k+=3){
  const y=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2],u=y*y*(3-2*y);
  for(let j=0;j<3;j++){
   let v=y+(d[k+j]-y)*saturation;
   v=(v-.46)*contrast+.46+lo[j]*(1-u)+hi[j]*u;
   d[k+j]=lift+(1-lift)*clamp(v)
  }
 }
 lut.name=name;builtin35.set(i,lut);return lut
}
const looks35=el32('section',{id:'looks35'},'<div id="lookTop35"><button id="native35">精选</button><button id="saved35">滤镜库</button><button id="cube35">＋ CUBE</button></div><div id="swatches35"></div><div id="mixLine35"><span>强度</span><input id="strength35" aria-label="滤镜强度" type="range" min="0" max="100" value="80"><output id="pct35">80%</output></div>');
fp.append(looks35);
const goLooks35=btn32('goLooks35','cube','滤镜',()=>{
 if(busy)return;
 open32('film');body32.classList.add('looks35');render35()
});
$('gofilm').before(goLooks35);
const nativeShow35=show31;
show31=function(){body32.classList.remove('looks35');nativeShow35()};
const oldOpen35=open32;
open32=function(place){body32.classList.remove('looks35');oldOpen35(place)};
const originalSwitch35=switchTab;
switchTab=function(t){if(t!=='edit')body32.classList.remove('looks35');originalSwitch35(t)};
let saved35=false;
function applyLook35(lut,key){
 if(busy)return;
 const amount=+$('strength35').value;
 if((stack28?.length||0)>=128&&!current28()?.look35)return toast('图层已达上限');
 mutate28(()=>{
  let l=current28();
  if(!l?.look35||l.type!=='cube'||l.base?.print31){
   const pos=stack28.indexOf(l);l=blank28('cube');stack28.splice(pos+1,0,l)
  }
  const matching36=library23.find(e=>e.id===key)?.fit36;
  l.params=matching36?clone(matching36):neutral();l.ref=matching36?clone(matching36):null;l.report=matching36?"已加载等效参数":"可提取等效参数";
  Object.assign(l,{base:{...lut},name:lut.name,look35:key,size:lut.n,opacity:amount,visible:true});
  load28(l)
 });
 mode='b';updateMode();render35()
}
function render35(){
 const row=$('swatches35'),scroll=row.scrollLeft,l=current28();
 $('native35').classList.toggle('selected',!saved35);$('saved35').classList.toggle('selected',saved35);
 const buttons=saved35?library23.map(e=>[e.name,e.id,e.lut]):styles35.map(([name],i)=>[name,'preset'+i,preset35(i)]);
 row.replaceChildren();
 if(!buttons.length){
  row.append(btn32('manage35','cube','打开滤镜库',()=>switchTab('filters')));
  if(base)row.append(btn32('keep35','save','收藏当前 LUT',async()=>{await saveLibrary23(true);render35()}))
 }
 for(const [label,key,lut] of buttons){
  const b=el32('button',{className:'look35',title:label,onclick:()=>applyLook35({...lut,name:label},key)});
  const n=document.createElement('span');n.textContent=label;
  b.setAttribute('aria-pressed',String(key===l?.look35));b.append(thumb23(lut),n);row.append(b)
 }
 row.scrollLeft=scroll;
 if(l?.look35)$('strength35').value=l.opacity;
 $('pct35').textContent=$('strength35').value+'%'
}
$('native35').onclick=()=>{saved35=false;render35()};
$('saved35').onclick=()=>{saved35=true;render35()};
$('cube35').onclick=()=>{if(!busy)$('addCube28').click()};
const s35=$('strength35');
s35.onpointerdown=()=>{if(current28()?.look35&&!busy)$('opacity28').onpointerdown()};
s35.oninput=()=>{
 $('pct35').textContent=s35.value+'%';
 if(!current28()?.look35||busy)return;
 $('opacity28').value=s35.value;$('opacity28').dispatchEvent(new Event('input',{bubbles:true}))
};
s35.onchange=s35.onpointercancel=s35.onpointerup=()=>{if(opacityDrag28||current28()?.look35)$('opacity28').onchange()};
const previousPaint35=paint28;
paint28=function(){
 previousPaint35();
 if(body32.classList.contains('looks35')){
  const l=current28();
  if(l?.look35)s35.value=l.opacity;
  $('pct35').textContent=s35.value+'%';
  const buttons=[...$('swatches35').querySelectorAll('.look35')];
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(l?.look35===(saved35?library23[i]?.id:'preset'+i))))
 }
};
refresh33();
