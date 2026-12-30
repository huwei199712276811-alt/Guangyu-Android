const mime33={raw:'application/octet-stream',jpg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',bmp:'image/bmp',avif:'image/avif',heic:'image/heic',heif:'image/heif'};
const known33=new WeakMap(),warm33=new WeakMap();
async function kind33(f){
 if(known33.has(f))return known33.get(f);
 if(!f?.size)throw Error('文件为空');
 const p=new Uint8Array(await f.slice(0,64).arrayBuffer()),h=String.fromCharCode(...p);
 let key;
 if((/\.(dng|arw|cr2|cr3|nef|nrw|raf|rw2|orf|pef|srw)$/i.test(f.name||'')||/dng/i.test(f.type))&&(/^(II|MM|FUJIFILMCCD-RAW)/.test(h)||h.slice(4,12)==='ftypcrx '))key='raw';
 else if(p[0]===255&&p[1]===216&&p[2]===255)key='jpg';
 else if(h.startsWith('\x89PNG\r\n\x1a\n'))key='png';
 else if(h.startsWith('RIFF')&&h.slice(8,12)==='WEBP')key='webp';
 else if(/^GIF8[79]a/.test(h))key='gif';
 else if(h.startsWith('BM'))key='bmp';
 else if(h.slice(4,8)==='ftyp'){
  const brands=h.slice(8,Math.min(64,new DataView(p.buffer).getUint32(0)||64));
  if(/avif|avis/.test(brands))key='avif';
  else if(/heic|heix|hevc|hevx/.test(brands))key='heic';
  else if(/mif1|msf1/.test(brands))key='heif'
 }
 if(!key)throw Error('未识别的照片格式');
 known33.set(f,key);return key
}
async function system33(f){
 const a=window.PhotoCodec;
 if(!a||!a.begin(f.size))throw Error('设备无法解码，建议转为 JPG 或 PNG');
 try{
  for(let i=0;i<f.size;i+=196608){
   if(busy)checkCancel();
   const data=new Uint8Array(await f.slice(i,i+196608).arrayBuffer());
   let s='';for(let j=0;j<data.length;j+=8192)s+=String.fromCharCode(...data.subarray(j,j+8192));
   if(!a.write(btoa(s)))throw Error('无法写入解码缓存')
  }
  if(!a.convert())throw Error('无法启动系统解码');
  let size=0;
  for(let n=0;n<1200;n++){
   if(busy)checkCancel();
   size=Number(a.size());if(size!==0)break;
   await new Promise(resolve=>setTimeout(resolve,50))
  }
  if(size<=0)throw Error('系统不支持、照片已损坏或尺寸过大');
  const parts=[];let count=0;
  while(count<size){
   if(busy)checkCancel();
   const s=atob(a.read());if(!s.length||s.length+count>size)throw Error('系统解码结果不完整');
   const bytes=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
   parts.push(bytes);count+=bytes.length;
   if(parts.length%12===0)await wait()
  }
  return new Blob(parts,{type:'image/png'})
 }finally{a.reset()}
}
const photoDecode33=decode;
let nativeTail33=Promise.resolve();
decode=async function(f){
 if(warm33.has(f)){const v=warm33.get(f);warm33.delete(f);return v}
 const key=await kind33(f);
 if(key==='raw')return rawDecode68(f);
 const normalized=f.type===mime33[key]?f:f.slice(0,f.size,mime33[key]);
 try{return await photoDecode33(normalized)}catch(e){
  if(!window.PhotoCodec)throw Error(key.toUpperCase()+' 解码失败，请检查文件或另存为 JPG');
  const task=nativeTail33.then(()=>system33(f));
  nativeTail33=task.then(()=>{},()=>{});
  return photoDecode33(await task)
 }
};
const files33=el32('input',{type:'file',id:'files33',multiple:true,hidden:true});
body32.append(files33);
const fbar33=el32('div',{id:'formats33'},'<span>JPG · PNG · WebP · 更多</span>');
fbar33.append(btn32('pickFiles33','folder','从文件选择',()=>{if(!busy)files33.click()}));
$('import32').after(fbar33);
const help33=el32('details',{id:'help33'},'<summary>照片格式与导入说明</summary><p>支持 JPG / JPEG / JFIF、PNG、WebP、BMP、GIF。动画仅处理静态首帧。AVIF、HEIC 和 HEIF 需要设备解码支持。部分 RAW（DNG、ARW、CR2、CR3、NEF 等）可从文件选择，本机解码到 8 位 sRGB，限 3600 万像素和 100 MB。大图建议逐张导入。</p><p>找不到照片时，使用首页「从文件选择」。同一批图片中，无法读取的文件会跳过。新批次会替换当前素材列表，重要工程请先备份。</p>');
$('assets').querySelector('h2').after(help33);
const importMsg33=el32('p',{className:'note',id:'importMsg33',role:'status'});help33.after(importMsg33);
async function import33(input,isDst=false,append=false){
 if(busy)return;
 const files=sortFiles(input.files);if(!files.length)return;
 const ok=[],failed=[];let first;
 try{
  startJob('正在读取照片…');
  for(const [i,f] of files.entries()){
   checkCancel();status('验证照片 '+(i+1)+' / '+files.length,100*i/files.length);
   let bitmap;
   try{
    bitmap=await decode(f);
    if(!bitmap.width||!bitmap.height)throw Error('尺寸无效');
    if(!isDst)try{small34(f,bitmap)}catch(e){}
    if(!isDst&&!ok.length&&(!append||!src.length)){first=bitmap;bitmap=null}
    ok.push(f)
   }catch(e){failed.push(f.name+' · '+e.message)}
   finally{bitmap?.close?.()}
  }
  checkCancel();
  importMsg33.textContent=failed.length?'跳过 '+failed.length+' 张。'+failed.slice(0,3).join('，'):'已读取 '+ok.length+' 张照片';
  if(!ok.length)throw Error('原工程已保留。'+failed[0]);
  if(append&&src.length&&!isDst){
   const used=new Set(pairs.map(p=>p.d).filter(Boolean));
   for(const f of ok){
    const d=dst.find(x=>!used.has(x)&&stem(x)===stem(f));
    if(d)used.add(d);
    src.push(f);pairs.push({s:f,d})
   }
   listPairs();$('num34').textContent=(active+1)+'/'+pairs.length;
   report='';$('fitReport').textContent='素材已变化，请重新验证。';
   toast('已追加 '+ok.length+' 张照片')
  }else{
   if(isDst)dst=ok;else{mode='b';src=ok;warm33.set(ok[0],first);first=null}
   pairFiles()
  }
  if(!isDst&&!append&&['home','edit'].includes(body32.dataset.tab23))enter61();
  if(failed.length)toast('已读取 '+ok.length+' 张，跳过 '+failed.length+' 张。详情见素材与配对');
  else if(ok.some(f=>known33.get(f)==='gif'))toast('GIF 按静态首帧处理')
 }catch(e){err(e);status('已保留现有工程',0)}
 finally{first?.close?.();finishJob();input.value=''}
}
for(const input of [files33,$('srcFiles'),$('dstFiles')])input.onchange=()=>import33(input,input===$('dstFiles'));
const export33=$('export'),image33=el32('div',{id:'image33',className:'card'});
const source33=$('sourceExport'),photo33=$('imageExport'),fmt33=$('format'),q33=$('quality');
const lutBox33=export33.querySelector('.card');
lutBox33.querySelector('hr').remove();
lutBox33.querySelectorAll('h2')[1].remove();
lutBox33.querySelector('h2').textContent='导出 CUBE 滤镜';
image33.innerHTML='<div class="line32"><span>'+icon('photo',18)+'导出照片</span><small id="input33"></small></div><div id="file33"></div><div id="choices33"></div><div class="exportLine33"><label for="size33">输出尺寸</label><select id="size33"><option value="0">原始尺寸</option><option value="4096">长边 4096 px</option><option value="2048">长边 2048 px</option><option value="1080">长边 1080 px</option></select></div><div id="qualityRow33" class="exportLine33"><label for="quality">质量</label><input id="slider33" type="range" min="50" max="100" value="98" aria-label="输出质量"></div><div id="matteRow33" class="exportLine33"><label for="matte33">透明区域底色</label><button id="white33">白色</button><button id="black33">黑色</button><input id="matte33" type="color" value="#ffffff"></div><div id="resolution33"></div>';
export33.prepend(image33);
const oldRow33=fmt33.parentElement;
image33.append(fmt33,photo33,source33,source33.nextElementSibling);
$('qualityRow33').append(q33);oldRow33.remove();
fmt33.add(new Option('WebP','image/webp'));fmt33.hidden=true;
q33.setAttribute('aria-label','输出质量 50–100');
source33.textContent='另存未修改的原片';
const suffix33=()=>fmt33.value.split('/')[1].replace('jpeg','jpg');
function outputSize33(){
 const scale=Math.min(1,(+$('size33').value||Infinity)/Math.max(1,sourceWidth25,sourceHeight25));
 return [sourceWidth25,sourceHeight25].map(v=>Math.max(1,Math.round(v*scale)))
}
let selected33=false;
function refresh33(){
 const f=pairs[active]?.s,k=known33.get(f),ext=suffix33(),[w,h]=outputSize33();
 const valid=!!f&&window.loadedPhoto33===f&&!!sourceBitmap25;
 $('input33').textContent=k?k.toUpperCase()+'　/　'+(f.size/1048576).toFixed(2)+' MB':'';
 $('file33').textContent=f?f.name:'请先导入照片';
 $('qualityRow33').hidden=ext==='png';$('matteRow33').hidden=ext!=='jpg';
 for(const b of $('choices33').children)b.setAttribute('aria-pressed',String(b.dataset.ext===ext));
 const edge68=f?frame349(top349(asset31(f)),asset31(f)):null;
 const shape68=border68(w,h,edge68);
 $('resolution33').textContent=valid?(shape68.enabled?'原图 '+sourceWidth25+' × '+sourceHeight25+' ／ 带片边输出 ':'')+shape68.w+' × '+shape68.h+' px　·　sRGB　·　8 bit':'';
 photo33.textContent='导出 '+ext.toUpperCase()+' 照片';
 source33.disabled=!f;photo33.disabled=!valid||busy;
 for(const el of image33.querySelectorAll('input,select,#choices33 button,#matteRow33 button'))el.disabled=busy
}
for(const [ext,label,tip] of [['jpg','JPG','兼容通用'],['png','PNG','无损透明'],['webp','WebP','轻量透明']]){
 const b=el32('button',{id:ext+'33',onclick:()=>{if(!busy){fmt33.value=mime33[ext];selected33=true;refresh33()}}},'<strong>'+label+'</strong><small>'+tip+'</small>');
 b.dataset.ext=ext;$('choices33').append(b)
}
$('size33').onchange=refresh33;fmt33.onchange=()=>{selected33=true;refresh33()};
$('slider33').oninput=e=>q33.value=e.target.value;
q33.oninput=()=>{$('slider33').value=q33.value};
q33.onchange=()=>{q33.value=clamp(Math.round(q33.valueAsNumber||98),50,100);$('slider33').value=q33.value};
$('white33').onclick=()=>$('matte33').value='#ffffff';
$('black33').onclick=()=>$('matte33').value='#000000';
const oldLoad33=loadPreview;
loadPreview=async function(){
 await oldLoad33();
 const f=pairs[active]?.s;
 if(f&&window.loadedPhoto33===f){
  const k=known33.get(f);
  if(!selected33)fmt33.value=k==='jpg'?mime33.jpg:mime33.png;
  $('dimensions').textContent=(k||'').toUpperCase()+' · '+sourceWidth25+' × '+sourceHeight25+' · '+(f.size/1048576).toFixed(2)+' MB'
 }
 refresh33()
};
const oldSwitch33=switchTab;
switchTab=function(t){oldSwitch33(t);if(t==='export')refresh33()};
source33.onclick=async()=>{
 const f=pairs[active]?.s;if(!f||busy)return;
 try{
  const key=await kind33(f),suffix=f.name.split('.').pop().toLowerCase();
  const name=(f.name.includes('.')&&(key==='raw'||suffix===key||key==='jpg'&&['jpeg','jfif'].includes(suffix)))?f.name:(f.name.replace(/\.[^.]+$/,'')||'original')+'.'+key;
  download(f,name)
 }catch(e){err(e)}
};
