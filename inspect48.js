 // Installed inside runAI36, bound to the open image only.
 const card48=$('audit48'),badge48=$('count48');
 const noteMaps48=()=>{
  const inputs=[maps48.depth?'深度已用':'',maps48.normal?'法线已用':''].filter(Boolean);
  $('mapStatus48').textContent=(inputs.length?inputs.join(' · ')+'。':'使用当前分析模式。')+'可选同尺寸灰度深度图或 RGB 法线图，自动部位精修时生效。本次关闭后只保留已提交的蒙版。';
  $('dep48').setAttribute('aria-pressed',String(!!maps48.depth));
  $('nor48').setAttribute('aria-pressed',String(!!maps48.normal))
 };
 function audit48(){
  const s=stats48;
  const time=(s.ms/1000).toFixed(2);
  badge48.textContent=(s.cache?'缓存 · ':'')+(s.calls?s.calls+' 次':s.cache?'0 次':'分析')+'  ›';
  if(quality57()==='detail'&&tab===0&&cache.mobile57?.fail?.length)badge48.textContent='部分降级 ›';
  badge48.disabled=waiting;
  $('times48').textContent='本次打开实际推理 '+s.calls+' 次 · '+time+' 秒'+(s.cache?' · 复用部分缓存':'')+'\n'+
    Object.entries(s.rows).map(([k,v])=>k+' '+v).join('　')+
    '\n定位 '+(cache.faces?.length??0)+' 人 · 全图 '+sw+' × '+sh+' · 有效发丝局部 '+(cache.head48?.views.reduce((a,b)=>a+b,0)||0)+' 片'+
    '\n遮挡复检 '+(cache.visibility49?.tiles||0)+' 块 · 独立物体提示 '+(cache.visibility49?.objects?.calls||0)+' 次 / 接受 '+(cache.visibility49?.objects?.accepted||0)+' 个 · 锁定 '+(cache.visibility49?.locked||0)+' 工作像素'+
    (cache.visibility49?.adapterActive?' · 个人训练适配器参与复检':' · 基础模型路径')+(cache.visibility49?.degraded?' · 独立物体复检降级':'')+'；非人物不是纯后景。'+
    '\n原图细结构复检 '+(cache.visibility49?.thin53||0)+' 块（纹理仅用于调度）\n冲突局部补检 '+(cache.visibility49?.extra52||0)+' 块 · 锚点冲突 '+(cache.visibility49?.arbitration52?.conflicts||0)+' · 软修正 '+(cache.visibility49?.arbitration52?.overrides||0)+' 工作像素'+
    (cache.visibility49?.filter58?'\n内部遮挡加强 '+cache.visibility49.filter58.removed+' · 减弱误扣 '+cache.visibility49.filter58.restored+' 工作像素':'')+
    '\n原生分析 '+(cache.visibility49?.extra57?'修正 '+cache.visibility49.extra57.corrected+' 工作像素，其中深度支持 '+cache.visibility49.extra57.depthCorrections:'未使用语义修正')+
    '\n场景模型 '+(cache.visibility49?.scene?.failed?'未成功，已降级':cache.visibility49?.scene?'已参与 · 物体修正 '+cache.visibility49.scene.blocked+' · 人物保护 '+cache.visibility49.scene.protectedPixels+' 工作像素':localStorage.getItem('skipScene56')==='1'?'已关闭':'待自动部位分析')+
    (s.fail.length?'\n已降级 · '+s.fail.join('、'):'')+
    '\n耗时只计模型调用。切换人物复用结果，百分比为全图选中占比。';
  const detail57=quality57()==='detail',info=detail57?cache.mobile57:null;
  $('mode57').textContent=detail57?'精细 · 切换快速':'快速 · 切换精细';
  $('mode57').disabled=waiting;
  $('preview57').disabled=tab!==0;
  $('mobileState57').textContent=tab!==0?'在此预选模式，进入自动部位后运行':!detail57?'快速模式 · 保留基础选区和场景复检':info?info.calls.map(q=>q.name+' '+q.u+'×'+q.v+' · '+q.ms+' ms').concat(info.fail).join('  /  '):'精细分析待运行';
  if(tab!==0)$('panel57').hidden=true;
  $('rowLens48').hidden=!(tab===0&&[3,7].includes(selection));
  $('lens48').textContent=lens48?'✓ 连镜片一起保护':'保护整个眼镜区';
  $('lens48').setAttribute('aria-pressed',String(lens48));
  $('rerun48').hidden=tab!==0;
  $('rerun48').disabled=waiting;
  noteMaps48()
 }
 card48.hidden=true;
 $('panel57').hidden=true;$('more57').open=$('optional57').open=false;
 const chips=$('chips57');chips.replaceChildren();
 const pick57=k=>{
  Array.from(chips.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)));
  if(k<5)showChannel57(quality57()==='detail'?cache.mobile57:null,k,$('channel57'),$('label57'));
  else{
   const c=$('channel57');c.hidden=false;c.width=w;c.height=h;
   const g=ctx2(c);g.drawImage(source,0,0,w,h);
   if(k>5){const im=g.getImageData(0,0,w,h);grey58(im.data,k-5);g.putImageData(im,0,0)}
   $('label57').textContent=['原片彩色','原片亮度','红通道','绿通道','蓝通道'][k-5]
  }
 };
 ['人物','植物','物体','深度','法线','彩色','黑白','R','G','B'].forEach((t,k)=>chips.append(button36(t,()=>pick57(k))));
 $('preview57').onclick=()=>{
  const p=$('panel57');p.hidden=!p.hidden;
  if(!p.hidden){pick57(quality57()==='detail'&&cache.mobile57?.z?3:5);card48.scrollTop=0}
 };
 $('mode57').onclick=async()=>{
  if(waiting||!valid())return;
  localStorage.setItem('quality57',quality57()==='fast'?'detail':'fast');
  $('panel57').hidden=true;delete cache.visibility49;
  if(tab!==0){audit48();return}
  card48.hidden=true;
  planeNum=null;local40=lastEdge=mat40=cached40=null;
  try{await skin45();if(valid())audit48()}catch(e){showFail(e)}
 };
 badge48.onclick=()=>{if(!waiting){audit48();card48.hidden=!card48.hidden;card48.scrollTop=0}};
 $('collapse48').onclick=()=>card48.hidden=true;
 $('lens48').onclick=()=>{lens48=!lens48;fine=protectFace46=true;mat40=cached40=lastEdge=null;card48.hidden=true;draw()};
 let pending48='';
 for(const [button,k] of [['dep48','depth'],['nor48','normal']]){
  $(button).onclick=()=>{if(!waiting){pending48=k;$('map48').value='';$('map48').click()}}
 }
 $('clearMaps48').onclick=()=>{maps48={};mat40=cached40=lastEdge=null;draw();noteMaps48()};
 $('map48').onchange=async e=>{
  const file=e.target.files?.[0],kind=pending48;
  if(!valid()||!file||waiting||!kind)return;
  lock(true,'正在检查辅助图…');
  let im,problem='';
  try{
   im=await createImageBitmap(file,{colorSpaceConversion:'none'});
   if(!valid())return;
   if(im.width!==W||im.height!==H)throw Error('尺寸不符，应为 '+W+' × '+H);
   const c=canvas(w,h),g=ctx2(c);g.drawImage(im,0,0,w,h);
   const d=g.getImageData(0,0,w,h).data;let chroma=0,count=0;
   for(let i=0;i<d.length;i+=4)if(d[i+3]>64){
    count++;if(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>10)chroma++
   }
   if(!count||kind==='depth'&&chroma/count>.05||kind==='normal'&&chroma/count<.01)throw Error('辅助图格式不符，请检查深度灰度或 RGB 法线');
   maps48[kind]=d;c.width=1;lastEdge=cached40=mat40=null;fine=true
  }catch(e){problem=e.message||'辅助图无法解码'}
  finally{im?.close();if(valid()){lock(false);draw();if(problem)$('mapStatus48').textContent=problem}}
 };
 $('rerun48').onclick=async()=>{
  if(waiting||!valid()||tab!==0)return;
  if(pins.length&&!confirm('重新识别会清除本次手动归属点，继续吗？'))return;
  card48.hidden=true;const target=cache.faces?.[owner],start=performance.now();
  lock(true,'从原片重新分析…');
  try{
   const model=await detector38('ImageSegmenter',valid);if(!valid())return;
   const res=run48('全图语义',()=>model.segment(small));
   try{
    const a=res.confidenceMasks;
    if(a?.length!==6||a[0].width!==sw||a[0].height!==sh)throw Error('模型输出不匹配');
    cache.planes=a.map(v=>Uint8ClampedArray.from(v.getAsFloat32Array(),n=>n*255))
   }finally{res.close()}
   for(const k of ['parts69','hair69','hairFallback69','faces','instance46','focus47','head48','visibility49','mobile57','modes58'])delete cache[k];
   $('panel57').hidden=true;stats48.cache=false;stats48.fail=[];last36=cache;
   owner=-1;allocation=ownerPlane=extraHair42=local40=mat40=cached40=lastEdge=null;
   pins=[];planeNum=null;cheek45.clear();undoPin=null;$('who45').replaceChildren();
   await skin45();if(!valid())return;
   if(target&&cache.faces?.length>1){
    const scores=cache.faces.map(f=>Math.hypot(f.cx-target.cx,f.cy-target.cy)/Math.max(target.span,1));
    if(Math.min(...scores)<.6)choose45(scores.indexOf(Math.min(...scores)))
   }
   if(selection===2)await hair42();
   if(valid()){lock(false);draw();note.textContent=((stats48.fail.length||quality57()==='detail'&&cache.mobile57?.fail?.length)?'部分降级 · 查看记录':'重新分析完成')+' · '+((performance.now()-start)/1000).toFixed(1)+' 秒'}
  }catch(e){showFail(e)}
 };
