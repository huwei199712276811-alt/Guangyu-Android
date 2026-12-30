// All models are bundled locally. Only one task instance is kept alive between operations.
const counters69=window.partsStats69={semantic:0,reuse:0,full:0,proof:0,same:0};
let ticket36=0,last36,model38,kind38,idle38;
const ai36=el32('dialog',{id:'person36',className:'sheet36',ariaLabel:'人像与选区'},`
<div class="head36"><button id="cancelAI36">关闭</button><strong>人像与选区</strong><button id="restore38">重置</button></div>
<section id="stage38"><small id="meta40"></small><button id="local40" hidden>局部补检</button><canvas id="proof36"></canvas><button id="combined39" hidden>合成预览</button><button id="see41" hidden>面部分区</button><button id="hold38">按住原图</button><button id="zoom38" hidden>查看全图</button>
<aside id="audit48" hidden><div><b>本机分析记录</b><button id="rerun48">重新分析原片</button><button id="collapse48">收起</button><button id="train51">训练中心</button></div>
<div id="mobileRow57"><button id="mode57"></button><button id="preview57">通道预览</button></div>
<section id="panel57" hidden><div id="chips57"></div><canvas id="channel57"></canvas><small id="label57"></small></section>
<p id="mobileState57"></p><details id="more57"><summary>推理记录与用时</summary><p id="times48"></p></details><div id="rowLens48" hidden><button id="lens48">保护整个眼镜区</button></div>
<details id="optional57"><summary>自定义辅助图</summary><div><button id="dep48">导入深度</button><button id="nor48">导入法线</button><button id="clearMaps48">清除辅助图</button></div>
<input id="map48" type="file" accept="image/*"><p id="mapStatus48"></p></details>
</aside></section>
<div id="info48"><div id="note36" role="status"></div><button id="count48" aria-label="查看本机推理记录">分析</button></div>
<div id="tools36" hidden>
<nav id="tabs38"><button id="parts38">自动部位</button><button id="object38">点选物体</button><button id="face38">人像精修</button></nav>
<section id="scroll38">
<div id="groups38"><div id="parts36"></div><div id="who45" hidden></div><button id="clearBox36" hidden>取消框选</button></div>
<div id="clicks38" hidden><div class="row38" id="acts38"><button>替换</button><button>＋ 加选</button><button>－ 减选</button><button>撤销</button></div>
<label>限选范围<select id="kindPick38"><option value="-2">任意物体</option><option value="-3">浅色头纱</option><option value="4">只选服装</option><option value="1">只选头发</option><option value="-1">只选人物</option><option value="2">身体皮肤</option><option value="0">只选背景</option></select></label></div>
<div id="zones38"><div id="action46"><button id="facial46" hidden>保护五官</button><button id="cut46">透明抠图 PNG</button></div><label id="detailRow45" hidden>像素精修<input id="power45" type="range" min="0" max="100" value="75"><output id="powerOut45">75%</output></label><div class="row38" id="edges39"><button id="edge39">边缘细化</button><button id="matte39">黑白蒙版</button></div><label>边缘收紧<input id="bias36" type="range" min="-30" max="30" value="0"><output id="biasOut36">0</output></label><label id="localLabel36">局部滤镜<select id="localLut36"></select></label></div>
<div id="faces38" hidden><div id="roll39"><div class="row38" id="chips38"></div><button id="assist39">✧ 自然肤色</button></div><div id="target42" hidden><div id="facets42" class="row38"></div><div id="surface42" class="row38"><button>黑白</button><button>叠加</button><button>原图</button></div><small id="guide42"></small></div><div id="beauty38"><div class="row38" id="groups39"><button>基础</button><button>轮廓</button><button>五官</button><button>肤色</button></div><div class="row38" id="items38"></div><label><input type="range" id="level38" aria-label="调节强度" min="0" max="100" value="0"><button id="val38" title="单项归零">0</button></label><small id="hint38"></small></div></div>
</section></div>
<div id="footAI36"><button id="fix36">修边</button><button id="grade36" class="primary">单独调色</button></div>`);
body32.append(ai36);
const aiGo36=button36('智能人像',()=>runAI36(0));aiGo36.id='ai36';$('maskDone29').before(aiGo36);
const direct38=button36('人像',()=>runAI36(2));direct38.id='direct38';direct38.title='AI 人像与选区';$('detailBtn34').after(direct38);
$('cancelAI36').onclick=()=>ai36.close();
const back38=window.back31;
window.back31=()=>{if(typeof center51!=='undefined'&&center51?.open){center51.querySelector('[data-a=close]').click();return true}if(ai36.open){$('cancelAI36').click();return true}if(pane36.open){close36();return true}return back38()};
function free38(){clearTimeout(idle38);try{model38?.close()}catch{}model38=null;kind38=''}
ai36.onclose=()=>{
 $('cloudEntry65')?.remove();if($('cloud65')?.open)$('cloud65').close();
 window.schedule40?.();cancel57();$('chips57').replaceChildren();$('channel57').width=1;ticket36++;clearTimeout(idle38);idle38=setTimeout(()=>{if(!ai36.open){free38()}},30000);
 for(const k of ['who45','parts36','chips38','items38','facets42'])$(k).replaceChildren();
 for(const k of ['train51','mode57','preview57','count48','rerun48','dep48','nor48','lens48','clearMaps48','collapse48','map48','facial46','cut46','power45','see41','local40','edge39','matte39','assist39','combined39','grade36','fix36','bias36','clearBox36','kindPick38','hold38','zoom38','val38','level38','proof36','restore38']){
  const b=$(k);b.onclick=b.oninput=b.onchange=b.onpointerdown=b.onpointermove=b.onpointerup=b.onpointercancel=b.onlostpointercapture=null
 }
 for(const b of ai36.querySelectorAll('#tabs38 button,#acts38 button,#groups39 button,#surface42 button'))b.onclick=null;
 ai36.oncancel=null;$('cancelAI36').onclick=()=>ai36.close();$('proof36').width=1
};
const tick38=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
const weights38={
 Scene56:['scene.tflite','ff36e24d40547fe9e645e2f4e8745d1876d6e38b332d39a82f0bf0f5d1d561b3'],
 Hair42:['hair.tflite','2628cf3ce5f695f604cbea2841e00befcaa3624bf80caf3664bef2656d59bf84'],
 ImageSegmenter:['model.tflite','c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0'],
 FaceLandmarker:['face_landmarker.task','64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff'],
 InteractiveSegmenter:['magic_touch.tflite','e24338a717c1b7ad8d159666677ef400babb7f33b8ad60c4d96db4ecf694cd25']
};
async function detector38(which,valid){
 if(kind38===which&&model38)return model38;
 free38();
 const lib=await import('./seg/vision_bundle.mjs'),[name,sha]=weights38[which];
 const resp=await fetch('./seg/'+name);if(!resp.ok)throw Error('模型读取失败');
 const bytes=new Uint8Array(await resp.arrayBuffer());
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==sha)throw Error('本地模型校验失败');
 if(!valid())return;
 const opt=which==='FaceLandmarker'?{runningMode:'IMAGE',numFaces:4,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false}:
 {outputConfidenceMasks:true,outputCategoryMask:false,...(which==='ImageSegmenter'||['Hair42','Scene56'].includes(which)?{runningMode:'IMAGE'}:{})};
 const m=await lib[['Hair42','Scene56'].includes(which)?'ImageSegmenter':which].createFromOptions({wasmLoaderPath:'./seg/vision_wasm_internal.js',wasmBinaryPath:'./seg/vision_wasm_internal.wasm'},{baseOptions:{modelAssetBuffer:bytes,delegate:'CPU'},...opt});
 if(!valid()){m.close();return}
 free38();model38=m;kind38=which;return m
}
function maskFace38(f,others,W,H,w,h,protect){
 const surf=canvas(w,h),ctx=ctx2(surf);
 
 const oval=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
 const line=(list,source=f)=>{ctx.beginPath();for(const i of list)ctx.lineTo(source.p[i].x*w/W,source.p[i].y*h/H);ctx.closePath();ctx.fill()};
 ctx.fillStyle='white';line(oval);ctx.globalCompositeOperation='destination-out';
 for(const other of others)if(other!==f)line(oval,other);
 if(protect){
  ctx.lineJoin='round';ctx.lineWidth=Math.max(1,f.span*w/W*.065);
  for(const indices of [[33,70,63,105,66,107,133,153,145,163],[362,336,296,334,293,300,263,390,374,380],[61,40,0,270,291,321,17,91],[98,2,327,326,97]]){
   line(indices);ctx.stroke()
  }
 }
 const data=ctx.getImageData(0,0,w,h).data,out=new Float32Array(w*h);
 for(let i=0;i<out.length;i++)out[i]=data[i*4+3];
 return field37(out,w,h,Math.max(1,Math.round(f.span*w/W*.022)))
}
async function runAI36(start=0,toMask=false){
 const {stats:stats48,infer:run48}=ledger48();let maps48={},lens48=false;
 const destination=selected28,previousMask=maskFor29(current28());
 const file=pairs[active]?.s,key=maskKey29(),source=sourceBitmap25;
 if(busy||!file||file!==window.loadedPhoto33||!source)return toast('请先打开照片');
 if(ai36.open)return;window.closeChannels58?.();
 $('face38').hidden=toMask;
 ai36.querySelector('strong').textContent=toMask?'蒙版自动分区':'人像与选区';
 clearTimeout(idle38);
 const ticket=++ticket36,note=$('note36'),c=$('proof36'),W=sourceWidth25,H=sourceHeight25;
 const valid=()=>ai36.open&&ticket===ticket36&&key===maskKey29()&&file===window.loadedPhoto33&&source===sourceBitmap25;
 const small=canvas(Math.max(1,Math.round(W*512/Math.max(W,H))),Math.max(1,Math.round(H*512/Math.max(W,H))));
 ctx2(small).drawImage(source,0,0,small.width,small.height);
 const sw=small.width,sh=small.height;
 const size=Math.min(1,1024/Math.max(W,H)),w=c.width=Math.max(1,Math.round(W*size)),h=c.height=Math.max(1,Math.round(H*size));
 c.style.setProperty('--asp38',String(w/h));const x=ctx2(c);x.drawImage(source,0,0,w,h);const orig=x.getImageData(0,0,w,h);
 let tab=-1,selection=0,brush=0,box=null,drag=null,waiting=false,held=false,zoom=false,prevPoint=null,subject=-1,tool=1,faceMask,portrait=null,history=[],autoFaces;
 const parts=['人物','服装','头发','面部','身体皮肤','配饰等','非人物','全身肤色'],ids=[-1,4,1,3,2,5,0,6],gray=new Uint8ClampedArray(w*h);
 const pick=$('kindPick38'),local=$('localLut36'),apply=$('grade36'),fix=$('fix36'),level=$('level38'),buttons=$('tabs38').children;
 const show=(k,v)=>$(k).hidden=!v;
 const flag=(nodes,i)=>Array.from(nodes).forEach((b,k)=>b.classList.toggle('picked38',i===k));
 const hold=$('hold38');
 $('count48').disabled=true;$('count48').textContent='分析中';$('audit48').hidden=true;show('see41',false);show('local40',false);show('grade36',true);show('target42',false);$('meta40').textContent=W+' × '+H;show('combined39',false);ai36.showModal();$('tools36').hidden=true;apply.disabled=fix.disabled=true;apply.textContent='单独调色';show('fix36',true);show('zoom38',false);show('clearBox36',false);
 $('bias36').value=0;pick.value='-2';$('restore38').disabled=true;
 local.replaceChildren(new Option('手动调色',''));for(const e of library23)local.add(new Option(e.name,e.id));
 show('localLabel36',library23.length>0);
 function lock(v,msg){
  waiting=v;ai36.classList.toggle('working38',v);$('tools36').inert=v;$('restore38').disabled=v;
  if(v){$('count48').disabled=true;$('count48').textContent='计算中';apply.disabled=fix.disabled=true;note.textContent=msg}
 }
 function showFail(e){
  if(!valid())return;
  console.warn('AI inference',e.message);free38();lock(false);
  if(tab>=0)draw();note.textContent='识别失败 · 可重试或使用画笔修边';
 }
 lock(true,'正在本机分析照片…');
 try{
  await tick38();if(!valid())return;
  stats48.cache=last36?.key===key&&last36.photo56===file;
  if(!stats48.cache){
   counters69.semantic++;
   const m=await detector38('ImageSegmenter',valid);if(!valid())return;
   const res=run48('全图语义',()=>m.segment(small));
   try{
    const a=res.confidenceMasks;
    if(a?.length!==6||a[0].width!==sw||a[0].height!==sh)throw Error('模型输出不匹配');
    last36={key,photo56:file,planes:a.map(v=>Uint8ClampedArray.from(v.getAsFloat32Array(),n=>n*255))}
   }finally{res.close()}
  }
 }catch(e){showFail(e);return}
 const cache=last36;cache.sw48=sw;cache.sh48=sh;
 if(cache.quality57!==quality57())delete cache.visibility49;
 $('train51').onclick=()=>{
  if(waiting||!valid())return;
  const dlg=openTraining51({file,source});
  if(!dlg)return;
  dlg.addEventListener('close',async()=>{
   if(!valid()||!dlg.recompute56)return;
   delete cache.visibility49;delete cache.modes58;
   planeNum=null;local40=lastEdge=mat40=cached40=null;
   $('audit48').hidden=true;
   if(tab===0){try{await skin45();if(valid())audit48()}catch(err){showFail(err)}}
   else draw();
  },{once:true})
 };
  const cheek45=new Map();
 let owner=-1,allocation=null,pins=[],ownerPlane=null,undoPin,raf45,drag58=false,settle58;
 const isSkin=()=>tab===0&&[3,4,7].includes(selection);
 const separable=()=>tab===0&&selection!==6;
 const paired49=()=>tab===0&&[0,6].includes(selection);
 const invert49=()=>tab===0&&selection===6;
 const activeOwner=()=>separable()&&owner>=0;
 let protectFace46=true;
 $('facial46').onclick=()=>{protectFace46=!protectFace46;fine=true;cached40=mat40=lastEdge=null;draw()};
 const detail=()=>{
  const id=tab===0?ids[selection]:tab===1?+pick.value:0;
  const constraint=tab===0?cache.visibility49?.lock50:null;
  if((!fine&&!constraint)||![1,-3,-1,0,4,3,2,5,6].includes(id))return null;
  const opt={...(id===1?{}:{guide47:true}),kind:[2,3,6].includes(id)?'skin':id===1?'hair':id===-3?'veil':'subject',power:fine?+$('power45').value:0};
  if(fine&&quality57()==="detail"&&(paired49()||id===1||id===-3))opt.silk62=true;
  if(constraint)opt.lock50=constraint;
  if(constraint&&cache.visibility49.filter58&&opt.kind==='subject')opt.edge58=true;
  if(invert49())opt.invert49=true;
  if(tab===0&&box)opt.clip=box.map((x,i)=>x/(i%2?h:w));
  return opt
 };
 $('power45').value=75;
 $('power45').oninput=()=>{
  $('powerOut45').textContent=$('power45').value+'%';
  drag58=true;clearTimeout(settle58);settle58=setTimeout(release58,125);
  if(!raf45)raf45=requestAnimationFrame(()=>{raf45=0;if(valid()&&mat40&&!held&&!waiting&&tab!==2&&!hands40.size)overlay40(tab===0?ids[selection]:+pick.value)})
 };
 function release58(){
  if(!drag58)return;drag58=false;clearTimeout(settle58);cancelAnimationFrame(raf45);raf45=0;
  if(valid()&&mat40&&!held&&!waiting&&tab!==2&&!hands40.size)overlay40(tab===0?ids[selection]:+pick.value)
 }
 $('power45').onchange=release58;
 function choose45(k){
  owner=k;
  if(k>=0){
   allocation??=cache.instance46||owners45(cache.faces,cache.planes,ctx2(small).getImageData(0,0,sw,sh).data,sw,sh,W,H);
   const a=allocation.labels.slice();
   for(const pin of pins)for(const j of pin.list)a[j]=pin.owner+1;
   ownerPlane=expand(Uint8Array.from(a,v=>v===k+1?255:0));
   const local=cache.head48;
   if(local)for(let i=0;i<w*h;i++)if(local.hair[i]>96){
    const j=(Math.floor((i%w+.5)*sw/w)+Math.floor(((i/w|0)+.5)*sh/h)*sw);
    if(!allocation.locked[j]&&a[j]===allocation.labels[j])ownerPlane[i]=mix(ownerPlane[i],local.which[i]===k+1?255:0,soften38((local.hair[i]-96)/88))
   }
  }else ownerPlane=null;
  cached40=mat40=lastEdge=null;draw()
 }
 async function skin45(){
  if(!cache.faces){
   try{await detect()}catch(e){if(valid()){stats48.fail.push('人脸定位');free38();lock(false);draw();note.textContent='分人不可用 · 可拖框限定肤区'}return}
   if(!valid())return;lock(false)
  }
  if(cache.faces.length&&!cache.focus47){
   lock(true,'原片复检 · 发际线与面部交界');
   try{await focus47(cache,source,W,H,sw,sh,valid,run48)}catch(e){if(valid()){stats48.fail.push('面部复检');console.warn('crop fallback',e.message);free38()}}
   if(!valid())return;
   planeNum=null;lock(false)
  }
  if(cache.faces.length&&!cache.head48){
   lock(true,'按人物复检头肩与辫发…');
   try{await heads48(cache,source,W,H,w,h,valid,note,run48)}catch(e){if(valid()){stats48.fail.push('发丝复检');console.warn(e.message);free38()}}
   if(!valid())return;
   planeNum=null;lastEdge=cached40=mat40=null;lock(false)
  }
  if(cache.faces.length>=2&&!cache.instance46){
   lock(true,'正在分离交叠人物…');
   try{await instances46(cache,small,valid,W,H,note,run48)}catch(e){if(valid())free38()}
   if(!valid())return;
   if(!cache.instance46?.multi)stats48.fail.push('使用轮廓分离');
   lock(false)
  }
  if(tab===0&&quality57()==='detail'&&!cache.mobile57){
   lock(true,'本机精细分析…');
   try{cache.mobile57=await compute57(source,W,H,w,h,valid,note,stats48)}
   catch(e){if(valid())cache.mobile57={maps:{},calls:[],fail:['精细识别降级']}}
   if(!valid())return;
   planeNum=null;lastEdge=cached40=mat40=null;lock(false)
  }
  if(tab===0&&!cache.visibility49&&cache.modes58?.[quality57()]){
   cache.quality57=quality57();cache.visibility49=cache.modes58[cache.quality57];stats48.cache=true;
   planeNum=null;lastEdge=cached40=mat40=null
  }
  if(tab===0&&!cache.visibility49){
   cache.quality57=quality57();
   lock(true,'正在检查人物与遮挡物…');
   try{await visibility49(cache,source,W,H,w,h,valid,note,run48)}catch(e){if(valid()){stats48.fail.push('遮挡复检');console.warn('visibility49',e.message);free38()}}
   if(!valid())return;planeNum=null;lastEdge=cached40=mat40=null;lock(false)
  }
  if(tab===0&&cache.visibility49&&!cache.visibility49.degraded&&!cache.visibility49.scene?.failed&&!stats48.fail.length){
   (cache.modes58??={})[cache.quality57]=cache.visibility49
  }
  const row=$('who45');
  if(!row.children.length&&cache.faces.length>=2){
   row.append(button36('全部',()=>choose45(-1)));
   cache.faces.forEach((f,i)=>{
    const b=button36('人物 '+(i+1),()=>choose45(i)),pic=canvas(64,64),s=Math.min(W,H,2.2*f.span);
    ctx2(pic).drawImage(source,clamp(f.cx-s/2,0,W-s),clamp(f.cy-.38*s,0,H-s),s,s,0,0,64,64);
    b.prepend(pic);row.append(b)
   });
   undoPin=button36('撤销指定',()=>{pins.pop();choose45(owner)});undoPin.id='undoPin45';row.append(undoPin)
  }
  draw()
 }

 function expand(arr){
  const a=canvas(sw,sh),u=ctx2(a),d=u.createImageData(sw,sh);
  for(let i=0;i<arr.length;i++)d.data[i*4+3]=arr[i];
  u.putImageData(d,0,0);
  const b=ctx2(canvas(w,h));b.drawImage(a,0,0,w,h);
  const data=b.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);
  for(let i=0;i<mask.length;i++)mask[i]=data[i*4+3];return mask
 }
 let activePlane,planeNum;
 function plane(id){
  if(id!==planeNum){
   const F=cache.focus47,faceSrc=F?.face||cache.planes[3],bg=F?.bg||cache.planes[0],hairSrc=F?.hair||cache.planes[1],bodySrc=F?.parts?.[2]||cache.planes[2];
   const fullSkinSrc=Uint8ClampedArray.from(bodySrc,(v,j)=>Math.min(255,v+faceSrc[j]));
   activePlane=expand(id===6?fullSkinSrc:id<0||id===0?bg:id===3?faceSrc:F?.parts?.[id]||cache.planes[id]);
   const face=expand(faceSrc);
   if(F&&(id===-1||id===0))background47(activePlane,face,orig.data,cache.faces,w,h,W,H);
   const local=cache.head48;
   if(local&&(id===-1||id===0)){
    for(let i=0;i<w*h;i++){
     const a=local.head[i];
     if(a>112)activePlane[i]=Math.min(activePlane[i],255-255*soften38((a-112)/103))
    }
   }
   if(cache.visibility49&&(id===-1||id===0||[1,2,3,4,5,6].includes(id))){
    const guard=cache.visibility49.guard;
    if(id===-1||id===0){
     for(let i=0;i<activePlane.length;i++)activePlane[i]=255-capVisibility50(255-activePlane[i],guard[i]);
    }else activePlane=applyCap50(activePlane,guard);
   }
   planeNum=id
  }
  return activePlane
 }
 function name(){
  if(tab===2)return '人物 '+(subject+1);
  return tab===0?(activeOwner()?'人物 '+(owner+1)+(selection?' · '+parts[selection]:''):parts[selection]):pick.value==='-2'?'点选物体':'点选 · '+pick.selectedOptions[0].textContent.replace('只选','')
 }
 async function detect(){
  if(cache.faces)return cache.faces;
  lock(true,'正在定位人脸和五官…');await tick38();if(!valid())return;
  const m=await detector38('FaceLandmarker',valid);if(!valid())return;
  const found=[],boxes=proposeCrops(Float32Array.from(cache.planes[3],x=>x/255),sw,sh,W,H),skinCount=boxes.length;
  // Hair proposals are a second set of anchors for tiny, shaded or strongly
  // colour-cast faces where the face-skin channel is weak.
  boxes.push(...proposeCrops(Float32Array.from(cache.planes[1],x=>x/255),sw,sh,W,H));
  for(const [index,rect] of [[0,0,W,H],...boxes].entries()){
   if(!valid())return;
   const [a,b,R,S]=rect,k=index?512/Math.max(R,S):Math.min(1,1280/Math.max(R,S));
   const surf=canvas(Math.max(1,Math.round(R*k)),Math.max(1,Math.round(S*k)));
   ctx2(surf).drawImage(source,a,b,R,S,0,0,surf.width,surf.height);
   const extra=index>skinCount;
   if(extra&&found.some(f=>Math.abs(f.cx-a-R/2)<R*.21&&Math.abs(f.cy-b-S*.63)<S*.25)){surf.width=1;continue}
   const add=pts=>{
    const before=found.length;addUnique(found,pts,rect,Math.min(surf.width/R,surf.height/S));
    if(found.length>before&&extra){
     const f=found.at(-1);
     if(found.slice(0,-1).some(g=>Math.hypot(f.cx-g.cx,f.cy-g.cy)<.6*Math.max(g.span,f.span))||f.span<Math.min(R,S)*.055)found.pop()
    }
   };
   const hits=run48(extra?'发区寻脸':'人脸定位',()=>m.detect(surf)).faceLandmarks;
   for(const pts of hits)add(pts);
   if(extra&&!hits.length){
    const g=ctx2(surf),z=g.getImageData(0,0,surf.width,surf.height),d=z.data;
    for(let j=0;j<d.length;j+=4)d[j]=d[j+1]=d[j+2]=128+1.37*((d[j]+2*d[j+1]+d[j+2])*.25-128);
    g.putImageData(z,0,0);
    for(const pts of run48('灰度补检',()=>m.detect(surf)).faceLandmarks)add(pts)
   }
   surf.width=1;
   if(found.length>=12)break;
   if(index<boxes.length){note.textContent='正在补检小脸 · '+(index+1)+' / '+boxes.length;await tick38()}
  }
  if(!valid())return;
  free38();return cache.faces=found.filter(f=>verifyFace58(f,found,cache.planes[3],sw,sh,W,H)).sort((a,b)=>a.cx-b.cx).slice(0,12)
 }
 let extraHair42=cache.hair69||null,hairFallback42=!!cache.hairFallback69;
 async function hair42(local=false){
  if(waiting||!valid())return;
  if(!local&&extraHair42){draw();return}
  lock(true,local?'正在从局部重新识别头发…':'正在分析发丝与轮廓…');
  try{
   await tick38();if(!valid())return;
   if(!cache.faces){
    try{await detect()}catch(e){if(valid())free38()}
    if(!valid())return;
    lock(true,'正在分析发丝与轮廓…')
   }
   const model=await detector38('Hair42',valid);if(!valid())return;
   const R=local?roi40():{tile:small,l:0,t:0,r:W,b:H};
   const res=run48(local?'视野发丝':'全图发丝',()=>model.segment(R.tile));
   try{
    const a=res.confidenceMasks;
    if(a.length!==2||a[1].width!==R.tile.width||a[1].height!==R.tile.height)throw Error('发丝模型尺寸错误');
    const arr=Uint8ClampedArray.from(a[1].getAsFloat32Array(),v=>v*255);
    const g=plane(1),m=local?map40(arr,R,extraHair42||g,true):expand(arr);
    const refined=combineHair42(g,m,expand(cache.planes[3]),expand(cache.planes[4]),w,h);
    const crop=cache.head48?.hair;
    const merged=refined||g.slice();
    if(crop&&!local)for(let i=0;i<merged.length;i++){
     if(crop[i]>46)merged[i]=Math.max(merged[i],255*soften38((crop[i]-46)/183))
    }
    hairFallback42=!refined&&!cache.head48?.views.some(Boolean);
    if(local&&refined)local40={id:1,data:refined};
    else if(!local){extraHair42=cache.hair69=merged;cache.hairFallback69=hairFallback42}
    lastEdge=mat40=cached40=null;
   }finally{res.close()}
   lock(false);draw()
  }catch(e){
   if(!valid())return;
   stats48.fail.push('全图发丝');console.warn('Hair fallback',e.message);free38();hairFallback42=true;lock(false);draw()
  }
 }
 async function point(x,y){
  if(waiting||!valid())return;
  if(brush===2&&!history.length){note.textContent='请先点选要保留的区域';return}
  lock(true,'正在识别点选区域…');
  try{
   await tick38();if(!valid())return;
   const m=await detector38('InteractiveSegmenter',valid);if(!valid())return;
   const R=roi40(),res=run48('点选',()=>m.segment(R.tile,{keypoint:{x:clamp((x*W-R.l)/R.r,.0001,.9999),y:clamp((y*H-R.t)/R.b,.0001,.9999)}}));
   try{
    const q=res.confidenceMasks[0];
    if(q.width!==R.tile.width||q.height!==R.tile.height)throw Error('尺寸不匹配');
    let next=map40(Uint8ClampedArray.from(q.getAsFloat32Array(),v=>255*v),R,new Uint8ClampedArray(w*h),false),old=history.at(-1)?.mask;
    if(pick.value==='-3'){
     next=veil42(next,orig.data,w,h,x,y,expand(cache.planes[3]));
     if(!next){lock(false);draw();note.textContent='请点浅色纱面内部，避开皮肤和背景';return}
    }
    if(old&&brush)for(let i=0;i<next.length;i++)next[i]=brush===1?Math.max(old[i],next[i]):old[i]*(1-next[i]/255);
    history.push({mask:next,x,y});if(history.length>12)history.shift();
    prevPoint=next
   }finally{res.close()}
   lock(false);draw()
  }catch(e){showFail(e)}
 }
 const drafts=new Map();
 // Shared source coordinates for smart regions, tap selection and retouch.
 let view40=null,field40=null,cached40=null,mat40=null,local40=null;
 const hands40=new Map();
 function full40(){return {l:0,t:0,r:W,b:H}}
 function focus40(){
  if(!zoom||tab!==2||subject<0)return full40();
  const f=autoFaces[subject],r=Math.min(W,H,Math.max(1,Math.round(f.span*3.4)));
  return {l:clamp(Math.round(f.cx-r/2),0,W-r),t:clamp(Math.round(f.cy+f.span*.28-r/2),0,H-r),r,b:r}
 }
 function scene40(){
  const v=view40||focus40(),{l,t,r,b}=v;
  const cap=drag58?720:((hands40.size&&shift40)||sliding39)?896:tab===2&&(r<W||b<H)?1120:1440,s=Math.min(1,cap/Math.max(r,b));
  const a=Math.max(1,Math.round(r*s)),z=Math.max(1,Math.round(b*s));
  const stamp=[l,t,r,b,a,z,drag58||sliding39].join();
  if(field40?.stamp!==stamp){
   const surf=canvas(a,z),ctx=ctx2(surf);ctx.imageSmoothingQuality=drag58||sliding39?'medium':'high';
   ctx.drawImage(source,l,t,r,b,0,0,a,z);
   field40={...v,a,z,stamp,raw:ctx.getImageData(0,0,a,z),bank:new Map(),route:{sx:a/r,sy:z/b,tx:-l*a/r,ty:-t*z/b,source35:source,asset36:key}};
   surf.width=1
  }
  const k=Math.max(W/r,H/b);
  $('meta40').textContent=W+' × '+H+'  ·  '+k.toFixed(1)+'×';
  $('zoom38').textContent=k>1.001?'查看全图':tab===2&&subject>=0?'放大脸部':'放大 2×';
  show('zoom38',true);show('local40',tab===0&&k>1.05);
  c.style.setProperty('--asp38',String(a/z));
  if(c.width!==a||c.height!==z){c.width=a;c.height=z}
  return field40
 }
 function crop40(mask,F){
  if(F.r===W&&F.b===H&&F.a===w&&F.z===h)return mask;
  return read40(plane40(mask,w,h),F.l*w/W,F.t*h/H,F.r*w/W,F.b*h/H,F.a,F.z)
 }
 function paint(img){const f=scene40();x.putImageData(f.raw,0,0)}
 function renderFace40(all){
  const F=scene40(),{raw,a,z,route,bank}=F;
  const get=i=>{
   if(!bank.has(i))bank.set(i,viewMask41(i,a,z,route));
   return bank.get(i)
  };
  const out=F.work??=new ImageData(a,z);out.data.set(raw.data);
  if(inspecting41){
   const m=activeRegion42(),mask=m?rasterMask29(m,a,z,route):null,p=out.data;
   if(mask&&surface42!==2)
   for(let j=0,i=0;i<mask.length;i++,j+=4){if(surface42===0){p[j]=p[j+1]=p[j+2]=mask[i];p[j+3]=255}
    else{const q=.56*mask[i]/255;p[j]=mix(p[j],180,q);p[j+1]=mix(p[j+1],254,q);p[j+2]=mix(p[j+2],60,q)}}
   x.putImageData(out,0,0);return false
  }
  if(sliding39&&!all&&skinPreview46(F,x,portrait,get(subject)))return false;
  const full=all&&sample39(out.data,true,a,z,route,get);
  if(!full)sample39(out.data,false,a,z,route,get);
  x.putImageData(out,0,0);return full
 }
 function precise40(hair){
  if(!fine)return {alpha:gray,a:w,z:h};
  if(cached40)return cached40;
  const k=Math.min(1,2560/Math.max(W,H),Math.sqrt(4000000/(W*H))),a=Math.max(1,Math.floor(W*k)),z=Math.max(1,Math.floor(H*k));
  const alpha=read40(plane40(pairedAlpha49(gray,invert49()),w,h),0,0,w,h,a,z),q=canvas(a,z),u=ctx2(q);
  u.drawImage(source,0,0,a,z);
  const veil=tab===1&&pick.value==='-3',pix=u.getImageData(0,0,a,z).data;
  let result=hair||veil?alpha42(alpha,pix,a,z,Math.max(3,Math.round(Math.max(a,z)/175)),veil):
    project40(alpha,pix,a,z,Math.max(3,Math.round(Math.max(a,z)/125)),false);
  if(hair)result=protectEyes42(strands42(result,pix,a,z,Math.max(3,Math.round(Math.max(a,z)/175))),alpha,a,z,W,H,cache.faces);
  if(hair&&cache.faces?.length)hairTone48(result,pix,a,z,W,H,cache.faces,owner);
  q.width=1;
  if(isSkin()&&protectFace46&&[3,7].includes(selection)&&cache.faces?.length)protectFeatures49(result,pix,a,z,W,H,cache.faces,owner,lens48);
  if(tab===0&&cache.visibility49?.lock50)enforceTile50(result,a,z,W,H,{tx:0,ty:0,sx:a/W,sy:z/H},cache.visibility49.lock50);
  if(invert49()){result=pairedAlpha49(result,true);for(let i=0;i<result.length;i++)if(!pix[i*4+3])result[i]=0;}
  if(activeOwner()){
   const own=read40(plane40(ownerPlane,w,h),0,0,w,h,a,z);
   for(let i=0;i<result.length;i++)result[i]=Math.min(own[i],result[i])
  }
  if(tab===0&&box)for(let i=0;i<result.length;i++)if(result[i]){
   const x=i%a*w/a,y=(i/a|0)*h/z;
   if(x<box[0]||x>box[2]||y<box[1]||y>box[3])result[i]=0
  }
  return cached40={alpha:result,a,z}
 }
 let full62=null,result69=null;
 // Keep immutable selected alpha and compact proof on this source only.
 function key69(){
  if(tab!==0||!fine||local40||pins.length||maps48.depth||maps48.normal||drag58||!cache.visibility49)return null;
  return JSON.stringify([quality57(),oid64(cache.visibility49),selection,owner,box,protectFace46,lens48,$('bias36').value,selection===2?oid64(extraHair42):0])
 }
 function remember69(k,solid,sum){
  const mem=cache.parts69??=new Map();
  const entry={gray:gray.slice(),precise:cached40,solid,sum,small:null};
  mem.set(k,entry);
  while(mem.size>3)mem.delete(mem.keys().next().value);
  return entry
 }

 run62.hidden=true;
 function overlay40(id){
  const F=scene40(),{a,z,l,t,r,b}=F;
  if(!mat40){
   const m=precise40(id===1);mat40=plane40(m.alpha,m.a,m.z)
  }
  const opt=detail();
  if(!opt?.silk62||!opt.power){full62=null;run62.hidden=true}
  else if(!drag58&&!hands40.size&&(full62?.seed!==mat40||full62?.power!==opt.power)){
   const seed=mat40;
   const slot=result69;
   if(slot?.small&&slot.power===opt.power){
    const {a,w,h}=slot.small;
    full62={seed,proof:plane40(a,w,h),power:opt.power};
    counters69.proof++;run62.hidden=false;run62.textContent='已复用 · '+(W*H).toLocaleString()+' 像素'
   }else{
    counters69.full++;
    const j=fullPass62(seed,source,W,H,opt,()=>valid()&&tab!==2&&mat40===seed&&full62===j,()=>hands40.size||drag58||held||waiting,()=>{
     if(slot&&j.proof){
      const {width:w,height:h}=j.proof;
      slot.small={a:read40(j.proof,0,0,w,h,w,h),w,h};slot.power=opt.power
     }
     overlay40(id)
    });full62=j
   }
  }
  const proof=full62?.seed===mat40&&full62.power===opt?.power&&full62.proof;
  const m=proof&&r*proof.width/W>=a-.5&&b*proof.height/H>=z-.5?read40(proof,l*proof.width/W,t*proof.height/H,r*proof.width/W,b*proof.height/H,a,z):(opt?.power||opt?.lock50)?native45(mat40,source,W,H,a,z,F.route,opt,true):read40(mat40,l*mat40.width/W,t*mat40.height/H,r*mat40.width/W,b*mat40.height/H,a,z);
  const out=F.work??=new ImageData(a,z),d=out.data;d.set(F.raw.data);
  for(let i=0,j=0;i<m.length;i++,j+=4){
   if(matte){d[j]=d[j+1]=d[j+2]=m[i];d[j+3]=255}
   else if(m[i]){const v=m[i]/510;d[j]=mix(d[j],186,v);d[j+1]=mix(d[j+1],255,v);d[j+2]=mix(d[j+2],67,v)}
  }
  x.putImageData(out,0,0);
  x.strokeStyle='white';x.lineWidth=Math.max(1,a*.003);
  if(tab===0&&!matte&&box)x.strokeRect((box[0]*W/w-l)*a/r,(box[1]*H/h-t)*z/b,(box[2]-box[0])*W/w*a/r,(box[3]-box[1])*H/h*z/b);
  if(tab===1&&!matte&&history.length){const p=history.at(-1);x.beginPath();x.arc((p.x*W-l)*a/r,(p.y*H-t)*z/b,Math.max(3,a*.012),0,Math.PI*2);x.fillStyle='#17191da8';x.fill();x.stroke()}
 }
 function roi40(){
  const {l,t,r,b}=view40||full40(),q=512/Math.max(r,b);
  const tile=canvas(Math.max(1,Math.round(r*q)),Math.max(1,Math.round(b*q)));
  ctx2(tile).drawImage(source,l,t,r,b,0,0,tile.width,tile.height);
  return {tile,l,t,r,b}
 }
 function map40(arr,R,base,blend){
  const o=base.slice(),{tile,l,t,r,b}=R;
  const left=Math.floor(l*w/W),top=Math.floor(t*h/H),rw=Math.max(1,Math.round(w*r/W)),rh=Math.max(1,Math.round(h*b/H));
  const buf=read40(plane40(arr,tile.width,tile.height),0,0,tile.width,tile.height,rw,rh);
  for(let y=0;y<rh&&y+top<h;y++)for(let x=0;x<rw&&x+left<w;x++){
   const i=(y+top)*w+x+left,v=buf[y*rw+x];
   o[i]=blend?mix(o[i],v,clamp(Math.min(x,y,rw-1-x,rh-1-y)/Math.max(1,Math.min(rw,rh)*.07))):v
  }
  return o
 }
 $('local40').onclick=async()=>{
  if(waiting||tab!==0||!view40)return;
  if(selection===2)return hair42(true);
  lock(true,'正在从原图重新识别放大区域…');
  try{
   await tick38();if(!valid())return;
   const model=await detector38('ImageSegmenter',valid);if(!valid())return;
   const R=roi40(),res=run48('视野语义',()=>model.segment(R.tile)),id=ids[selection];
   try{
    const a=res.confidenceMasks,raw=idx=>a[idx].getAsFloat32Array(),extra=id===6?raw(3):null;
    const p=Uint8ClampedArray.from(raw(id===6?2:Math.max(0,id)),(v,i)=>255*(v+(extra?extra[i]:0)));
    const proposal=map40(p,R,plane(id),true);
    if(cache.visibility49&&id!==0&&id!==-1)for(let i=0;i<proposal.length;i++)proposal[i]=capVisibility50(proposal[i],cache.visibility49.guard[i]);
    if(cache.visibility49&&(id===0||id===-1))for(let i=0;i<proposal.length;i++)proposal[i]=255-capVisibility50(255-proposal[i],cache.visibility49.guard[i]);
    local40={id,data:proposal};lastEdge=cached40=mat40=null;lock(false);draw();
    if(apply.disabled){local40=null;lastEdge=null;draw();note.textContent='补检未找到区域，已保留全图识别'}
    else note.textContent='已补检视野内的'+name()+' · 再点部位还原'
   }finally{res.close()}
  }catch(e){showFail(e)}
 };
 let start40,task40=0,shift40=false,mark40;
 // Draw the last committed alpha directly while the fingers move. There is
 // no source readback or new segmentation on this path.
 let overlay58;
 function moveMask58(){
  const {l,t,r,b}=view40||full40(),s=Math.min(1,1080/Math.max(r,b));
  const a=Math.max(1,Math.round(r*s)),z=Math.max(1,Math.round(b*s));
  if(c.width!==a)c.width=a;if(c.height!==z)c.height=z;
  if(!overlay58)overlay58=canvas(a,z);
  if(overlay58.width!==a)overlay58.width=a;if(overlay58.height!==z)overlay58.height=z;
  const g=ctx2(overlay58);
  g.clearRect(0,0,a,z);g.drawImage(mat40,l*mat40.width/W,t*mat40.height/H,r*mat40.width/W,b*mat40.height/H,0,0,a,z);
  g.globalCompositeOperation='source-in';g.fillStyle=matte?'white':'#baff43';g.fillRect(0,0,a,z);g.globalCompositeOperation='source-over';
  x.clearRect(0,0,a,z);
  if(matte){x.fillStyle='black';x.fillRect(0,0,a,z)}else x.drawImage(source,l,t,r,b,0,0,a,z);
  x.globalAlpha=matte?1:.5;x.drawImage(overlay58,0,0);x.globalAlpha=1;
  $('meta40').textContent=W+' × '+H+'  ·  '+Math.max(W/r,H/b).toFixed(1)+'×';
 }
 function move40(){
  if(!task40)task40=requestAnimationFrame(()=>{
   task40=0;if(!valid()||waiting)return;
   if(held)paint(orig);else if(tab!==2&&mat40&&hands40.size)moveMask58();else draw()
  })
 }
 function cursor40(e){
  const s=c.getBoundingClientRect();return [(e.clientX-s.left)/s.width,(e.clientY-s.top)/s.height]
 }
 function state40(){
  const [[x,y],[X,Y]=[x,y]]=[...hands40.values()],s=c.getBoundingClientRect();
  return {x:(x+X)/2,y:(y+Y)/2,d:Math.max(1,Math.hypot((X-x)*s.width,(Y-y)*s.height))}
 }
 function adjust40(V,A,B,k){
  const zoom=clamp(k,Math.max(V.r/W,V.b/H),Math.max(1,Math.min(V.r,V.b)/32)),r=V.r/zoom,b=V.b/zoom;
  view40={l:clamp(V.l+V.r*A.x-r*B.x,0,W-r),t:clamp(V.t+V.b*A.y-b*B.y,0,H-b),r,b}
 }
 c.onpointerdown=e=>{
  if(waiting||hands40.size>=2)return;
  hands40.set(e.pointerId,cursor40(e));c.setPointerCapture(e.pointerId);
  if(hands40.size===1){shift40=false;mark40=box}
  else{shift40=true;box=mark40}
  start40={...state40(),V:view40||focus40()}
 };
 c.onpointermove=e=>{
  if(!hands40.has(e.pointerId)||waiting)return;
  hands40.set(e.pointerId,cursor40(e));const A=start40,B=state40(),V=A.V;
  if(hands40.size===2){adjust40(V,A,B,B.d/A.d);move40();return}
  if(Math.hypot(B.x-A.x,B.y-A.y)<.013)return;
  shift40=true;
  if(V.r<W||V.b<H){adjust40(V,A,B,1);move40()}
  else if(tab===0){
   box=[Math.min(A.x,B.x)*w,Math.min(A.y,B.y)*h,Math.max(A.x,B.x)*w,Math.max(A.y,B.y)*h];
   x.putImageData(field40.work,0,0);x.strokeStyle='white';x.strokeRect(box[0]*c.width/w,box[1]*c.height/h,(box[2]-box[0])*c.width/w,(box[3]-box[1])*c.height/h)
  }
 };
 c.onpointerup=c.onpointercancel=e=>{
  if(!hands40.delete(e.pointerId))return;
  if(hands40.size){start40={...state40(),V:view40||focus40()};return}
  if(waiting)return;
  if(shift40||e.type==='pointercancel'){
   cancelAnimationFrame(task40);task40=0;overlay58=null;
   if(!held&&tab!==2&&mat40&&box===mark40)overlay40(tab===0?ids[selection]:+pick.value);else draw();return
  }
  const V=view40||focus40(),[u,v]=cursor40(e),a=(V.l+u*V.r)/W,b=(V.t+v*V.b)/H;
  if(tab===1)point(a,b);
  if(activeOwner()&&isSkin()){
   const pin=pin45(allocation,clamp(a),clamp(b),owner);
   if(!pin){note.textContent='请点手臂、颈部或手脚的皮肤，脸部中心已锁定';return}
   if(pins.length>=32){note.textContent='已指定 32 处，可撤销或进入修边';return}
   pins.push(pin);choose45(owner);note.textContent='已指定给人物 '+(owner+1)+' · 可撤销指定'
  }
  if(tab===2&&autoFaces?.length){
   const f=autoFaces.map((q,i)=>({i,d:Math.hypot(q.cx-a*W,q.cy-b*H)/q.span})).sort((u,v)=>u.d-v.d)[0];
   if(f.d<1.6&&subject!==f.i)showFace(f.i)
  }
 };
 $('zoom38').onclick=()=>{
  if(waiting)return;
  const v=view40||focus40();
  if(v.r<W||v.b<H){view40=null;zoom=false}
  else if(tab===2&&subject>=0){view40=null;zoom=true}
  else view40={l:W*.25,t:H*.25,r:W/2,b:H/2};
  draw()
 };
 const route39={sx:w/W,sy:h/H,tx:0,ty:0,source35:source,asset36:key};
 const regions41=new Map();
 let inspecting41=false;
 function region41(i){
  if(!regions41.has(i)){
   const tile=faceTile41(autoFaces[i],autoFaces,source,W,H,cache.planes[3],cache.planes[1],sw,sh);
   let imp,valid41;
   if(tile)imp={...encode39(tile.alpha,tile.w,tile.h),roi41:tile.roi41};
   else{
    const m=maskFace38(autoFaces[i],autoFaces,W,H,w,h,true),pl=plane(3);
    const buf=new Uint8ClampedArray(m.length);
    for(let j=0;j<m.length;j++)buf[j]=m[j]*soften38((pl[j]/255-.1)/.55);
    imp=encode39(buf);valid41=buf.some(v=>v>110)
   }
   regions41.set(i,{...newMask29(0),import30:imp,valid41:tile?tile.alpha.some(v=>v>110):valid41})
  }
  return regions41.get(i)
 }
 function viewMask41(i,a,z,route,fresh=false){
  const existing=!fresh&&catalog39.get(i)?.masks29?.[key];
  return rasterMask29(existing||region41(i),a,z,route)
 }
 let part42=0,surface42=0,partCache42=null;
 const labels42=['肤区','嘴唇','眼睛','眉毛','镜框'];
 function activeRegion42(){
  if(!inspecting41||!part42)return region41(subject);
  if(partCache42?.i===subject&&partCache42.part===part42)return partCache42.m;
  const q=faceTile41(autoFaces[subject],autoFaces,source,W,H,cache.planes[3],cache.planes[1],sw,sh,part42);
  const m=q&&q.alpha.some(v=>v>110)?{...newMask29(0),valid41:true,import30:{...encode39(q.alpha,q.w,q.h),roi41:q.roi41}}:null;
  partCache42={i:subject,part:part42,m};return m
 }
 labels42.forEach((name,i)=>$('facets42').append(button36(name,()=>{part42=i;if(surface42===2)surface42=0;draw()})));
 Array.from($('surface42').children).forEach((b,i)=>b.onclick=()=>{surface42=i;draw()});
 $('see41').onclick=()=>{if(!waiting){clearTimeout(request39);sliding39=false;part42=surface42=0;inspecting41=!inspecting41;draw()}};
 const catalog39=new Map(),saved39=new Map(),maskBank39=new Map();
 let section=0,combined=false,matte=false,fine=true,lastEdge,request39,prior39,retry39;
 const tips39=['收窄下颌　↔　加宽下颌','缩短下巴　↔　拉长下巴','收窄颧骨　↔　加宽颧骨','收窄脸型　↔　加宽脸型','缩小双眼　↔　放大双眼','拉近眼距　↔　拉开眼距','收窄鼻翼　↔　加宽鼻翼','收窄嘴角　↔　加宽嘴角','减薄双唇　↔　加厚双唇'];
 const groupNames=[params38,labels39.slice(0,4).concat(contour46),labels39.slice(4).concat(features46),tones46];
 const moreTips46=['收窄太阳穴 ↔ 丰盈太阳穴','缩短脸型 ↔ 拉长脸型','收窄下巴 ↔ 加宽下巴','压低眼高 ↔ 增加眼高','下垂眼尾 ↔ 上扬眼尾','缩短鼻子 ↔ 延长鼻子','降低眉位 ↔ 抬高眉位','嘴角下移 ↔ 嘴角上扬'];
 const skinTips46=['降低红调 ↔ 增加红润','增加金黄 ↔ 减轻偏黄','降低饱和 ↔ 提高饱和','柔化层次 ↔ 增强层次','压暗阴影 ↔ 提亮阴影','柔化肌理 ↔ 加强肌理'];
 const extraIdx46=(k=tool)=>section===1&&k>=4?k-4:section===2&&k>=5?k-2:-1;
 const index46=k=>extraIdx46(k)>=0?extraIdx46(k):section===2?k+4:k;
 const values46=k=>section===3?portrait.extra46.skin:extraIdx46(k)>=0?portrait.extra46.v:section?portrait.detail39.v:portrait.v;
 const key39=p=>JSON.stringify([p.v,p.detail39.v,p.extra46.v,p.extra46.skin]);
 const dirty39=()=>Array.from(drafts).filter(([i,p])=>saved39.get(i)!==key39(p));
 const active39=()=>values46(tool);
 const at39=()=>index46(tool);
 const locked39=()=>portrait.lock&&section!==3&&(section!==0||tool===0);
 const blockLoss=()=>dirty39().length&&!confirm('尚有人像调整未应用。放弃这些修改？');
 $('cancelAI36').onclick=()=>{if(!blockLoss())ai36.close()};
 ai36.oncancel=e=>{if(blockLoss())e.preventDefault()};
 function encode39(mask,mw=w,mh=h){
  const chunks=[];for(let i=0;i<mask.length;i+=8192)chunks.push(String.fromCharCode(...mask.subarray(i,i+8192)));
  return {w:mw,h:mh,gray:btoa(chunks.join(''))}
 }
 function group39(j){
  section=j;tool=j===0?1:0;
  const row=$('items38');row.replaceChildren();
  groupNames[j].forEach((s,i)=>row.append(button36(s,()=>{tool=i;draw()})));
  flag($('groups39').children,j);
  if(subject>=0)draw()
 }
 function populate39(){
  if(catalog39.size||!autoFaces.length)return;
  const specs=autoFaces.map((f,i)=>spec38(f,i,W,H,autoFaces));
  const matches=pair39(specs,(stack28||[]).filter(l=>l.onlyAsset36===key&&l.portrait38&&l.masks29?.[key]),selected28,W,H);
  for(const p of specs){
   const i=p.index,l=matches.get(i),obj=l?clone(l.portrait38):p;
   obj.index=i;obj.extra46??=init46(autoFaces[i],W,H);obj.detail39??=newDetail39(autoFaces[i],W,H);
   if(!checkPortrait38(obj))continue;
   catalog39.set(i,l||null);drafts.set(i,obj);saved39.set(i,key39(obj))
  }
 }
 function getMask39(i){
  if(!maskBank39.has(i)){
   maskBank39.set(i,viewMask41(i,w,h,route39))
  }
  return maskBank39.get(i)
 }
 function showFace(i){
  if(!drafts.has(i)){subject=-1;portrait=null;draw();return}
  if(subject!==i){view40=null;zoom=true}subject=i;portrait=drafts.get(i);faceMask=getMask39(i);

  flag($('chips38').children,i);
  if(locked39())group39(0);else draw()
 }
 function sample39(d,all,w,h,route39,getMask39){
  const faces=[],overrides=new Map(),pending=[];
  for(const [i,p] of drafts){
   const l=catalog39.get(i);
   if(l)overrides.set(l.id,p);
   if(!l&&(shape39(p)||p.v.some(Boolean)||p.extra46.skin.some(Boolean)))pending.push({p,mask:getMask39(i)})
  }
  if(all){
   if(!compiled||compileRunning||compileDirty||(stack28&&(!spatialWorking29||readyRev28!==rev28)))return false;
   if(stack28)frame37(d,spatialWorking29,w,h,{...route39,proof39:{overrides,pending}},true);
   else{
    applyPixels(compiled,d);
    for(const e of pending){skin38(d,w,h,e.mask,e.p,1,1,false,route39);if(shape39(e.p))faces.push({p:e.p,opacity:1})}
   }
  }else{
   skin38(d,w,h,getMask39(subject),portrait,1,1,false,route39);
   if(shape39(portrait))faces.push({p:portrait,opacity:1})
  }
  if(faces.length)warp38(d,w,h,route39,faces);
  return true
 }
 function store39(){
  const changed=dirty39();
  if(!changed.length)return;
  const fresh=changed.filter(([i])=>!catalog39.get(i));
  if((stack28?.length||1)+fresh.length>128){note.textContent='图层数超过上限';return}
  const currentBytes=(stack28||[]).reduce((a,l)=>a+Object.values(l.masks29||{}).reduce((b,t)=>b+(t.import30?.gray?.length||0)+(t.import30?.detail45?.lock50?.gray?.length||0),0),0);
  if(currentBytes+fresh.reduce((s,[i])=>s+region41(i).import30.gray.length,0)>15*1024*1024){note.textContent='蒙版过多，请先备份并清理图层';return}
  const masks=new Map();
  for(const [i,p] of changed){
   const l=catalog39.get(i);
   if(!checkPortrait38(p)||l&&!stack28?.includes(l)){note.textContent='图层已改变，请重新打开人像';return}
   if(!l)masks.set(i,region41(i).import30)
  }
  ai36.close();cancel31();leaveMask29();
  mutate28(()=>{
   let last,focus;
   for(const [i,p] of changed){
    let layer=catalog39.get(i);
    if(!layer){
     layer=blank28('adjustment');layer.name='人物 '+(i+1)+' · 精修';layer.onlyAsset36=key;
     layer.masks29={[key]:{...newMask29(0),import30:masks.get(i)}};stack28.push(layer)
    }
    layer.portrait38=clone(p);last=layer;if(i===subject)focus=layer
   }
   load28(focus||last)
  });
  mode='b';updateMode();open32('layers');toast('已保存 '+changed.length+' 人 · 可一次撤销')
 }
 function draw(){
  if(!valid()||waiting)return;
  audit48();if(held){paint(orig);return}
  let sum=0,solid=0;
  const faceMode=tab===2;
  show('detailRow45',fine&&!!detail());$('powerOut45').textContent=$('power45').value+'%';
  show('who45',separable()&&!!undoPin);
  show('facial46',tab===0&&[3,7].includes(selection));
  $('facial46').textContent=fine&&protectFace46?'✓ 保护五官':'保护五官';
  $('facial46').setAttribute('aria-pressed',String(fine&&protectFace46));
  if(toMask)show('localLabel36',false);
  if(undoPin){flag($('who45').children,owner+1);undoPin.hidden=!pins.length}

  show('see41',faceMode&&subject>=0);$('see41').textContent=inspecting41?'返回精修':'面部分区';show('zoom38',faceMode&&subject>=0);show('beauty38',subject>=0&&!inspecting41);show('target42',faceMode&&inspecting41&&subject>=0);
  show('assist39',faceMode&&subject>=0&&!inspecting41);show('combined39',faceMode&&subject>=0&&!inspecting41);
  show('grade36',!inspecting41);
  apply.disabled=fix.disabled=true;show('fix36',!faceMode||subject>=0);
  fix.textContent=faceMode?'面部选区':'修边';
  if(faceMode&&subject<0){
   paint(orig);note.textContent='未找到清晰人脸，可切换点选物体或自动部位';apply.textContent='添加人像层';return
  }
  if(faceMode){
   gray.set(faceMask);
   const full=renderFace40(combined);
   clearTimeout(retry39);
   if(combined&&!sliding39&&!full&&!inspecting41){
    let attempts=0;
    const tryAgain=()=>{
     if(!valid()||tab!==2||held||waiting||sliding39||!combined||subject<0)return;
     if(compiled&&!compileRunning&&!compileDirty&&(!stack28||(spatialWorking29&&readyRev28===rev28)))draw();
     else if(++attempts<45)retry39=setTimeout(tryAgain,200);
     else note.textContent='合成尚未就绪，请稍后重试 · 单层预览'
    };
    retry39=setTimeout(tryAgain,200)
   }

   const changed=dirty39(),v=active39(),idx=at39();
   for(const [i,b] of Array.from($('chips38').children).entries())b.classList.toggle('dirty39',changed.some(([j])=>j===i));
   flag($('items38').children,tool);
   Array.from($('items38').children).forEach((b,k)=>{b.disabled=portrait.lock&&section!==3&&(section!==0||k===0);b.classList.toggle('used39',!!values46(k)[index46(k)])});
   Array.from($('groups39').children).forEach((b,k)=>b.disabled=portrait.lock&&k>0&&k<3);
   level.min=(section!==0||tool===1||tool===2)?-100:0;level.value=v[idx];$('val38').textContent=(v[idx]>0?'+':'')+v[idx];
   level.setAttribute('aria-label',groupNames[section][tool]);
   const l=catalog39.get(subject),m=l?.masks29?.[key];
   const off=l&&(!l.visible||!l.opacity||!m?.enabled||m.inverted||!m.density);
   $('hint38').textContent=off?'当前精修层已隐藏或蒙版停用，合成时不会显示':section===3?skinTips46[idx]+' · 仅当前人物肤区':extraIdx46()>=0?moreTips46[idx]+' · 点数值归零':portrait.lock?'人脸过小或偏转角度较大，仅开放肤色调整':section?tips39[idx]+'  ·  点数值归零':'点数值归零 · 绿色标记表示已调整';
   $('combined39').textContent=combined?'返回单层':'合成预览';
   $('combined39').classList.toggle('active39',combined);
   note.textContent='人物 '+(subject+1)+' / '+autoFaces.length+'　·　'+(full?'全图层预览':combined&&!sliding39?'图层计算中，暂显单层':'单层预览')+(off?'　·　已旁路':'');
   apply.textContent=changed.length>1?'一起应用 · '+changed.length+' 人':changed.length?'应用人物 '+(changed[0][0]+1):'应用调整';
   apply.disabled=!changed.length||changed.some(([i,p])=>!checkPortrait38(p)||(!catalog39.get(i)&&!shape39(p)&&!getMask39(i).some(v=>v>110)));
   fix.disabled=!region41(subject).valid41;fix.textContent='新建肤区';
   if(inspecting41){
    const m=activeRegion42();flag($('facets42').children,part42);flag($('surface42').children,surface42);
    fix.disabled=!m?.valid41;fix.textContent='新建'+labels42[part42]+'选区';
    note.textContent=fix.disabled?'未找到可靠的'+labels42[part42]+'，请换人或手动选取':labels42[part42]+' · '+['白色选中，黑色保护','绿色为选中范围','正在查看原图'][surface42];
    $('guide42').textContent=['按当前人物重新取样，避开眼睛、眉毛与嘴唇。','沿唇缘选取，保留口腔与牙齿。','按眼睑轮廓选取眼部，含眼白和虹膜。','按眉区轮廓建立选区，可在下一步修边。','适合深色连框眼镜，请检查鬓角和眉毛。'][part42]
   }
   return

  }
  flag($('acts38').children,brush);$('acts38').lastElementChild.disabled=!history.length;
  const id=tab===0?ids[selection]:+pick.value,pl=local40?.id===id&&tab===0?local40.data:id===1&&extraHair42?extraHair42:plane(id),bias=+$('bias36').value/100;
  $('edge39').classList.toggle('picked38',fine);$('matte39').classList.toggle('picked38',matte);
  $('matte39').textContent=matte?'绿色叠加':'黑白蒙版';
  const k69=key69(),hit69=k69&&cache.parts69?.get(k69);
  result69=hit69||null;
  if(hit69){
   counters69.reuse++;cache.parts69.delete(k69);cache.parts69.set(k69,hit69);
   if(cached40!==hit69.precise)mat40=null;
   gray.set(hit69.gray);solid=hit69.solid;sum=hit69.sum;cached40=hit69.precise;lastEdge=null;
   $('biasOut36').textContent=Math.round(bias*100);
   flag($('parts36').children,selection);Array.from($('parts36').children).forEach((b,i)=>b.classList.toggle('selected',i===selection));
   show('clearBox36',!!box);
  }else{
  if(!lastEdge||lastEdge.pl!==pl||lastEdge.id!==id||lastEdge.tab!==tab||lastEdge.point!==prevPoint||lastEdge.fine!==fine){
   const buf=new Uint8ClampedArray(w*h);
   for(let j=0;j<buf.length;j++){
    const q=id<=-2?255:id===-1||invert49()?255-pl[j]:pl[j];
    buf[j]=tab===0?q:prevPoint?q*prevPoint[j]/255:0
   }
   lastEdge={pl,id,tab,fine,point:prevPoint,buf:fine?refine39(buf,orig.data,w,h):buf}
  }
  $('biasOut36').textContent=Math.round(bias*100);
  Array.from($('parts36').children).forEach((b,i)=>b.classList.toggle('selected',i===selection));
  show('clearBox36',!!box);
  const signature=[bias,tab,box,invert49()].join();
  if(lastEdge.sig!==signature){lastEdge.sig=signature;cached40=mat40=null}
  const d=orig.data;
  if(!lastEdge.clean)lastEdge.clean=fine&&tab===0?boundary48(lastEdge.buf,d,w,h,{...(quality57()==='detail'?cache.mobile57?.maps:null),...maps48}):lastEdge.buf;
  for(let i=0,j=0;i<w*h;i++,j+=4){
   let v=lastEdge.clean[i]/255;
   const edgeBias=bias;
   const soft62=v;
   v=fine&&id===-3?clamp(v-edgeBias*2*v*(1-v)):fine&&id===1&&extraHair42&&!hairFallback42?soften38((v-.115-edgeBias*.52)/.745):soften38((v-.18-edgeBias*.55)/.64);
   if(fine&&id===1&&quality57()==='detail'&&soft62>.04&&soft62<.45)v=Math.max(v,.56*soft62*clamp(1-edgeBias*2));
   if(tab===0&&cache.visibility49)v=capVisibility50(Math.round(v*255),cache.visibility49.guard[i])/255;
   if(invert49())v=1-v;
   if(tab===0&&box){const px=i%w,py=Math.floor(i/w);v*=clamp(Math.min(px-box[0],py-box[1],box[2]-px,box[3]-py)/4)}
   if(activeOwner())v*=ownerPlane[i]/255;
   if(!d[j+3])v=0;
   gray[i]=Math.round(v*255);if(v>.5)solid++;sum+=v;
  }
  if(k69){
   precise40(id===1);
   result69=remember69(k69,solid,sum)
  }
  }
  overlay40(id);
  if(cached40){
   const a=cached40.alpha;let k=0;for(let i=0;i<a.length;i++)k+=a[i];sum=k/255*w*h/a.length
  }
  const empty=solid<Math.max(4,w*h*.00002);
  apply.disabled=fix.disabled=empty;apply.textContent='单独调色 · '+name();
  note.textContent=tab===1&&!prevPoint?(id===-3?'放大后点浅色头纱，支持加选和减选':'轻点照片中的物体，绿色展示选中范围'):empty?'范围无交集 · 放大重选或切至任意物体':name()+(id===1?(hairFallback42?' · 基础':extraHair42?' · 双模型':''):'')+'　·　'+(100*sum/w/h).toFixed(1)+'%　·　'+(tab===0?(view40?'双指缩放 · 单指平移':'拖框限定范围'):'轻点照片调整');
  if(activeOwner()&&isSkin())note.textContent='人物 '+(owner+1)+' · '+(100*sum/w/h).toFixed(1)+'%　'+(selection===3?'双指放大检查五官':'点手脚可指定归属');
  else if(activeOwner())note.textContent='人物 '+(owner+1)+(cache.instance46?.multi?' · 多点分离':' · 轮廓分离')+'　可拖框限定范围';
  else if(separable()&&undoPin)note.textContent='点头像单选人物 · 每个人可独立调整';
  if(invert49())note.textContent='非人物（含前景遮挡物） · '+(100*sum/w/h).toFixed(1)+'%';
  if(tab===0&&selection===2&&!empty)note.textContent=(activeOwner()?'人物 '+(owner+1)+' · ':'')+'头发 · '+(extraHair42&&!hairFallback42?'双模型':'基础')+'　'+(100*sum/w/h).toFixed(1)+'%';
  if(isSkin()&&selection===3&&fine&&protectFace46&&!cache.faces?.length)note.textContent='未定位五官 · 当前为基础面部范围';
  $('cut46').disabled=empty;
  if(toMask){apply.textContent='替换当前蒙版';fix.textContent='取消';fix.disabled=false}
 }
 const fineTabs46=[true,false,false];
 async function switchMode(i){
  if(i===0&&tab===0&&!waiting&&cache.visibility49){
   counters69.same++;if(full62?.proof)run62.textContent='已复用 · '+(W*H).toLocaleString()+' 像素';
   return
  }
  if(i===2){full62=null;run62.hidden=true}
  if(!valid()||waiting)return;
  card48.hidden=true;if(tab>=0)fineTabs46[tab]=fine;fine=fineTabs46[i];
  inspecting41=false;show('see41',false);if(i===2||tab===2)view40=null;tab=i;held=false;drag=null;hands40.clear();cached40=mat40=lastEdge=null;
  flag(buttons,tab);
  show('groups38',i===0);show('clicks38',i===1);show('zones38',i!==2);show('faces38',i===2);
  show('zoom38',false);show('combined39',false);$('scroll38').scrollTop=0;
  if(!reduce37())$('tabs38').children[i].animate([{opacity:.6},{opacity:1}],{duration:135});
  if(tab!==2){if(tab===0)skin45();else draw();return}
  paint(orig);$('chips38').replaceChildren();show('beauty38',false);
  try{
   autoFaces=await detect();if(!valid())return;
   lock(false);populate39();
   autoFaces.forEach((f,j)=>{
    const b=button36('人物 '+(j+1),()=>showFace(j)),a=canvas(72,72),z=Math.min(W,H,f.span*2.15);
    ctx2(a).drawImage(source,clamp(f.cx-z/2,0,W-z),clamp(f.cy+f.span*.25-z/2,0,H-z),z,z,0,0,72,72);
    b.prepend(a);$('chips38').append(b)
   });
   if(!autoFaces.length){subject=-1;draw();return}
   const k=subject>=0?subject:Array.from(catalog39).find(([,l])=>l?.id===selected28)?.[0]??0;
   if(subject<0)zoom=true;
   showFace(Math.min(k,autoFaces.length-1))
  }catch(e){subject=-1;showFail(e)}
 }
 function add(repair){
  if(!valid()||busy||waiting||(repair?fix:apply).disabled)return;
  if(tab===2&&!repair){store39();return}
  if(blockLoss())return;
  if(!toMask&&stack28?.length>=128){note.textContent='图层已满';return}
  const m40=tab===2?null:precise40((tab===0?ids[selection]:+pick.value)===1);
  const image=tab===2?activeRegion42().import30:encode39(m40.alpha,m40.a,m40.z);
  if(detail())image.detail45=detail();
  if(stack28?.length&&stack28.reduce((n,l)=>n+Object.values(l.masks29||{}).reduce((m,t)=>m+(t.import30?.gray?.length||0)+(t.import30?.detail45?.lock50?.gray?.length||0),0),0)+image.gray.length+(image.detail45?.lock50?.gray?.length||0)-(toMask?((previousMask?.import30?.gray?.length||0)+(previousMask?.import30?.detail45?.lock50?.gray?.length||0)):0)>15*1024*1024){note.textContent='蒙版较多，请先备份工程并删除多余图层';return}
  if(toMask){
   if(selected28!==destination||!previousMask||maskFor29(current28())!==previousMask){note.textContent='图层已改变，请重新打开';return}
   if((previousMask.strokes.length||previousMask.import30||previousMask.nodes31?.length)&&!confirm('替换本照片的当前蒙版及已有笔迹？可以撤销。'))return;
   ai36.close();cancel31();
   maskChange29(()=>({...newMask29(0),import30:image}));
   maskView29='overlay';refreshMask29();renderImage();toast('已替换当前蒙版 · 可继续绘制');return
  }
  const title=name()+(tab===2?' · '+labels42[inspecting41?part42:0]:' · 局部');
  const e=tab===2?null:library23.find(v=>v.id===local.value);
  ai36.close();cancel31();leaveMask29();
  mutate28(()=>{
   const l=blank28(e?'cube':'adjustment');
    l.name=title;l.onlyAsset36=key;
    if(e){l.base=e.lut;l.name=title+' · '+e.name;l.size=e.lut.n;if(e.fit36){l.params=clone(e.fit36);l.ref=clone(e.fit36)}}
    l.masks29={[key]:{...newMask29(0),import30:image}};stack28.push(l)

   load28(l)
  });
  mode='b';updateMode();
  if(repair){begin43()}
  else{open32('edit');document.querySelector('#editTabs [data-edit="color"]').click();toast(title+' · 已新建独立调整层')}
 }
 parts.forEach((s,i)=>$('parts36').append(button36(s,()=>{if(tab===0&&i===selection&&!local40&&mat40){counters69.same++;return}selection=i;fine=[0,1,2,3,6,7].includes(i);local40=cached40=mat40=lastEdge=null;if(i===2)skin45().then(()=>{if(valid())hair42()});else skin45()})));
 Array.from(buttons).forEach((b,i)=>b.onclick=()=>switchMode(i));

 Array.from($('acts38').children).forEach((b,i)=>b.onclick=()=>{
  if(i===3){history.pop();prevPoint=history.length?history.at(-1).mask:null}
  else brush=i;
  draw()
 });
 hold.onpointerdown=e=>{if(waiting)return;held=true;hold.setPointerCapture(e.pointerId);draw()};
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=()=>{if(held){held=false;draw()}};

 $('clearBox36').onclick=()=>{box=null;draw()};
 let trim40=0;
 $('bias36').oninput=()=>{ $('biasOut36').textContent=$('bias36').value;
  fix.disabled=apply.disabled=true;clearTimeout(trim40);trim40=setTimeout(draw,95)
 };
 $('bias36').onchange=()=>{clearTimeout(trim40);draw()};
 let previousPick42=pick.value;
 pick.onchange=()=>{
  clearTimeout(trim40);
  if(pick.value==='-3'||previousPick42==='-3'){history=[];prevPoint=null;brush=0;fine=pick.value==='-3'}
  previousPick42=pick.value;
  if(pick.value==='1'){fine=true;hair42()}else draw()
 };
 let sliding39=false;
 const release39=()=>{inspecting41=false;sliding39=false;clearTimeout(request39);if(valid())draw()};
 level.oninput=()=>{
  if(!portrait||locked39())return;inspecting41=false;
  active39()[at39()]=+level.value;sliding39=true;
  $('val38').textContent=level.value;
  if(!prior39)prior39=requestAnimationFrame(()=>{prior39=0;if(valid()&&sliding39)draw()});
  clearTimeout(request39);request39=setTimeout(release39,145)
 };
 level.onchange=release39;
 $('val38').onclick=()=>{active39()[at39()]=0;release39()};
 $('assist39').onclick=()=>{
  const suggested=suggest39(orig.data,faceMask);
  if(!suggested){note.textContent='可用肤色样本太少，请手动调整';return}
  portrait.v.splice(1,4,...suggested);group39(0);note.textContent='已根据本张脸调整四项肤色参数，可继续微调'
 };
 $('combined39').onclick=()=>{combined=!combined;release39()};
 $('edge39').onclick=()=>{fine=!fine;lastEdge=cached40=mat40=null;draw()};
 $('matte39').onclick=()=>{matte=!matte;draw()};
 Array.from($('groups39').children).forEach((b,i)=>b.onclick=()=>group39(i));
 group39(0);
 $('restore38').onclick=()=>{
  if(tab===2){if(portrait){portrait.v.fill(0);portrait.detail39.v.fill(0);portrait.extra46.v.fill(0);portrait.extra46.skin.fill(0)}}
  else{local40=null;lastEdge=null;$('power45').value=75;if(tab===0){selection=0;box=null;owner=-1;ownerPlane=null;pins=[];protectFace46=true}else{brush=0;history=[];prevPoint=null;pick.value=previousPick42='-2'}$('bias36').value=0;local.value='';matte=false;fine=tab===0}
  draw()
 };
 fix.onclick=()=>toMask?ai36.close():add(true);apply.onclick=()=>add(false);
 $('cut46').onclick=async()=>{
  if(!valid()||waiting||apply.disabled||tab===2)return;
  const prior=precise40((tab===0?ids[selection]:+pick.value)===1),image=encode39(prior.alpha,prior.a,prior.z);
  if(detail())image.detail45=detail();
  lock(true,'准备原尺寸抠图…');
  try{
   const ok=await cutout46({...newMask29(0),import30:image},source,valid,note);
   if(valid()){lock(false);draw();if(ok)note.textContent='已生成透明 PNG · '+W+' × '+H}
  }catch(e){if(valid()){lock(false);draw();note.textContent=e.message}}
 };
 /*INSPECT48*/
 fine=true;
 lock(false);show('tools36',true);switchMode(start)
}
const restorePortrait38=applyRecord;
applyRecord=function(r){
 if(r.stack28?.some(l=>l.portrait38&&(!checkPortrait38(l.portrait38)||!l.onlyAsset36)))throw Error('人像精修数据无效');
 restorePortrait38(r)
};
