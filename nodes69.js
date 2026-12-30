// Reuse a completed non-linear stage at a real 8-bit write boundary.
// Never cache half-finished strokes, alternate portrait previews or export tiles.
const perf69=window.compositor69={builds:0,hits:0,skipped:0};
let lower69=null;
function prefix69(ls,t,w,h){
 if(!t.view69||t.proof39||stroke29||w*h>3600000)return null;
 const rows=ls.map(q=>stack28?.find(l=>l.id===q.id));
 let end=0;
 for(let i=0;i<ls.length;i++){
  const l=rows[i];
  if(l?.portrait38&&(!ls[i].mask||ls[i].inverted))return null;
  if(l&&ls[i].opacity&&(l.paste69||hasFx37(l)||l.repair47||l.portrait38))end=i+1
 }
 if(!end)return null;
 const key=JSON.stringify([viewKey64(t.view69,ls,end),maskKey29(),t.tx,t.ty,t.sx,t.sy,rows.slice(0,end).map(l=>[l?.repair47,l?.portrait38,l?.lab37,oid64(l?.paste69)])]);
 const hit=key===lower69?.key?lower69.frame:null;
 if(hit){perf69.hits++;perf69.skipped+=end}
 return {key,end,hit}
}
function savePrefix69(p,d){lower69={key:p.key,frame:d.slice()};perf69.builds++}
const bitmaps69=new WeakMap();
async function preparePastes69(layers){
 let px=0;
 for(const l of layers){
  const p=l.paste69;if(!p)continue;
  if(!l.onlyAsset36||!Array.isArray(p.roi)||p.roi.length!==4||!p.roi.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=100000)||!(p.roi[2]*p.roi[3])||!['cover','contain','stretch'].includes(p.fit)||!(p.file instanceof Blob)||p.file.size>33554432)throw Error('图片层数据异常');
  if(p.cam344?.pipeline348===1){
   const a=p.cam344.lane?.a,r=a?.repair347;
   if(!a||a.negative!=null&&(!Number.isFinite(a.negative)||a.negative<0||a.negative>1)||
      r!=null&&(![245,255].includes(r.limit)||![r.high,r.color].every(x=>Number.isInteger(x)&&x>=0&&x<=100)))throw Error('相机图层的负片或修复参数无效')
  }
  verifyGeo71(p.geo71);
  let b=bitmaps69.get(p.file);if(b&&!b.width)b=null;
  if(!b){
   if(!['jpg','png','webp'].includes(await kind33(p.file)))throw Error('仅支持 JPG、PNG、WebP');
   b=await createImageBitmap(p.file);
   if(Math.max(b.width,b.height)>4096&&(!p.original75||b.width*b.height>24000000||Math.max(b.width,b.height)>8192)){b.close();throw Error('回贴图片长边请控制在 4096 内')}
   bitmaps69.set(p.file,b)
  }
  px+=b.width*b.height;
  if(px>48000000)throw Error('回贴图片累计超过 4800 万像素，请减小尺寸')
 }
}
function drawPaste69(d,w,h,t,q,p){
 const b=bitmaps69.get(p.file);if(!b)throw Error('请等待图片层载入');
 let left,up,cw,ch,s;
 if(p.geo71){
  const tile=raster71(b,t,w,h,p.geo71);if(!tile)return;
  ({left,up,cw,ch,s}=tile)
 }else{
 const [x,y,W,H]=p.roi;
 const l=x*t.sx+t.tx,top=y*t.sy+t.ty;
 left=Math.max(0,Math.floor(l));up=Math.max(0,Math.floor(top));
 cw=Math.min(w,Math.ceil(l+W*t.sx))-left;ch=Math.min(h,Math.ceil(top+H*t.sy))-up;
 if(cw<=0||ch<=0)return;
 const scale=(p.fit==='cover'?Math.max:Math.min)(W/b.width,H/b.height),bw=p.fit==='stretch'?W:b.width*scale,bh=p.fit==='stretch'?H:b.height*scale;
 const c=canvas(cw,ch),g=ctx2(c);
 g.setTransform(t.sx,0,0,t.sy,l-left,top-up);g.beginPath();g.rect(0,0,W,H);g.clip();
 g.drawImage(b,(W-bw)/2,(H-bh)/2,bw,bh);
 s=g.getImageData(0,0,cw,ch).data;c.width=1;
 }
 if(p.cam344?.pipeline348===1)window.photo344.gradeLayer348(p.cam344,q.lut,s);
 else applyPixels(q.lut,s);
 if(p.cam344)window.photo344.fx(p,s,cw,ch,left,up,t);
 for(let j=0,k=0;j<ch;j++)for(let i=0;i<cw;i++,k+=4){
  if(!s[k+3])continue;
  const idx=(j+up)*w+i+left,z=idx*4;
  let a=s[k+3]/255*q.opacity;
  if(q.mask){const m=q.mask[idx]/255;a*=1-q.density*(q.inverted?m:1-m)}
  if(!a)continue;
  const old=d[z+3]/255,out=a+old*(1-a);
  for(let u=0;u<3;u++){
   const dst=d[z+u]/255,src=s[k+u]/255;
   const ink=q.blend==='normal'?src:mix(src,blend28(dst,src,q.blend),old);
   d[z+u]=255*(a*ink+old*(1-a)*dst)/out
  }
  d[z+3]=out*255
 }
}
// Keep raster data out of JSON and preserve older projects without a format change.
const packBefore69=packProject,unpackBefore69=unpackProject;
packProject=function(r){
 if(!r.stack28?.some(l=>l.paste69))return packBefore69(r);
 const blobs=[],layers=r.stack28.map(l=>{
  if(!l.paste69)return l;
  const {file,...p}=l.paste69;
  blobs.push(file);return {...l,paste69:{...p,file:null,size69:file.size}}
 });
 const base=packBefore69({...r,stack28:layers}),head=new Uint8Array(12);
 head.set(new TextEncoder().encode('LUTIMG69'));new DataView(head.buffer).setUint32(8,base.size,true);
 return new Blob([head,base,...blobs],{type:'application/octet-stream'})
};
unpackProject=async function(f){
 const head=new Uint8Array(await f.slice(0,12).arrayBuffer());
 if(new TextDecoder().decode(head.slice(0,8))!=='LUTIMG69')return unpackBefore69(f);
 let pos=12+new DataView(head.buffer).getUint32(8,true);
 if(pos>f.size)throw Error('项目头异常');
 const r=await unpackBefore69(f.slice(12,pos));
 for(const l of r.stack28||[]){
  if(!l.paste69)continue;
  const p=l.paste69,n=p.size69;
  if(!Number.isSafeInteger(n)||n<1||n>33554432||pos+n>f.size)throw Error('图片层数据不完整');
  p.file=f.slice(pos,pos+n);pos+=n;delete p.size69
 }
 if(pos!==f.size)throw Error('图片层长度不符');
 await preparePastes69(r.stack28);return r
};
// Web nodes have one immutable destination per transfer. A late download
// cannot change a different photograph or use a newer crop.
// Keep text searches separate from the JPEG bridge. The selected region is
// a local destination only. There is no outbound file or upload permission.
function search70(provider,query,rect){
 if(job65)return Promise.reject(Error('已有网页任务'));
 const id=++seq65;
 return new Promise((resolve,reject)=>{
  job65={id,resolve,reject,web:true};
  try{
   if(!window.Cutout65?.search70?.(id,provider,query,rect[2],rect[3]))throw Error('浏览器未连接，或网址不完整')
  }catch(e){job65=null;reject(e)}
 }).catch(e=>{window.Cutout65?.cancel?.(id);throw e})
}
Object.assign(ico32,{
 globe70:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2C6 7 6 17 12 22C18 17 18 7 12 2',
 lens70:'M8 3H5Q3 3 3 5V8M16 3H19Q21 3 21 5V8M3 16V19Q3 21 5 21H9M15 11A4 4 0 1 1 7 11A4 4 0 1 1 15 11M14 14L21 21',
 library70:'M3 6H10L12 8H21V20H3ZM6 3H12L14 5H19M8 14H16M12 10V18'
});
const modes70=[['globe70','网页节点',0],['lens70','以图搜图',1],['library70','搜素材',3]];
function launch70(i){
 if(job65?.live72)return Cutout65.panel(job65.id,"SYNC_INTERNAL_WEBVIEW_PANEL");
 if(!sourceBitmap25||!maskKey29())return toast('请先打开需要添加图层的照片');
 if(busy||job65)return toast('请先完成当前任务');
 openNode69(null,false,null,i)
}
function modeMenu70(){menu32('模式选项',[['stack','自定义合并',()=>merge72()],['photo','自动调色与仿色',()=>tone72()],['stack','素材暂存栏',()=>showTray71()],['photo','本地收藏',()=>showTray71(true)],['expand','自由变换',()=>openWarp71()],...modes70.map(([k,t,i])=>[k,t,()=>launch70(i)])])}
const modeDock70=modes70.map(([k,t,i])=>btn32('mode70_'+i,k,t,()=>launch70(i)));
$('golayers').after(...modeDock70);
const sites69={
 photopea:['Photopea',[0]],pixlr:['Pixlr E',[0]],web:['自定义网址',[0]],
 pinterest:['Pinterest',[1,3]],bing:['Bing 图片',[1,3]],yandex:['Yandex',[1,3]],lens:['Google Lens',[1]],unsplash:['Unsplash',[3]]
};
const node69=el32('dialog',{id:'node69',className:'sheet43'},`
 <div class="title69"><div><small>网页节点　/　图片图层</small><strong>框选与回贴</strong></div><button id="exit69" aria-label="关闭网页节点">×</button></div>
 <nav aria-label="模式选项"><button id="edit69">网页节点</button><button id="find69">以图搜图</button><button id="text70">搜素材</button><button id="file69">本地</button></nav>
 <div id="sites69"></div>
 <input id="query70" type="text" enterkeyhint="search" autocomplete="off" maxlength="240" aria-label="素材关键词或网址" hidden>
 <div id="host69"></div>
 <div id="dim69"></div>
 <div class="row69"><span id="sizeLabel70">发送长边</span><select id="limit69"><option>1024</option><option selected>2048</option><option>4096</option></select><span>回贴</span><select id="fit69"><option value="cover">铺满裁切</option><option value="contain">完整放入</option><option value="stretch">拉伸</option></select></div>
 <div id="pickBar71"><label><input type="checkbox" id="keep71">先放暂存栏</label><button id="visit71">查看暂存栏</button></div>
 <p id="status69" role="status"></p>
 <input type="file" accept="image/jpeg,image/png,image/webp" id="pick69" hidden>
 <footer><button id="local69">导入结果</button><button id="go69">打开网页</button></footer>`);
body32.append(node69);
$('side40').before(button36('网页 ↗',()=>openNode69(),'web69'));
document.querySelector('#panel40 .web69').id='layerWeb69';
const wide69=button36('＋ 网页编辑 / 以图找图',()=>openNode69());wide69.id='wide69';$('addSolid30').after(wide69);
const closeNode69=window.back31;window.back31=()=>{if(node69.open){node69.close();return true}return closeNode69()};
function openNode69(start,via=false,onRestore=null,initialMode=0){
 if(job65?.live72)return Cutout65.panel(job65.id,"SYNC_INTERNAL_WEBVIEW_PANEL");
 if(busy||node69.open||job65||!sourceBitmap25||!maskKey29())return;
 const source=sourceBitmap25,key=maskKey29(),W=sourceWidth25,H=sourceHeight25,selected=selected28;
 if(!via)close40();
 const wrap=$('edit66'),anchor=wrap.nextSibling,parent=wrap.parentElement;
 const initial=start||[Math.floor(W/5),Math.floor(H/5),Math.max(1,Math.round(W*.6)),Math.max(1,Math.round(H*.6))];
 const note=$('status69'),open=$('go69'),fit=$('fit69'),sites=$('sites69'),pick=$('pick69'),limit=$('limit69');
 $('keep71').checked=false;$('pickBar71').hidden=via;
 $('visit71').onclick=()=>{if(!waiting){node69.close();setTimeout(()=>showTray71(),120)}};
 window.started72=id=>{
  if(!valid()||!sent||job65?.id!==id)return;
  job65.live72={key,rect:sent.slice(),tier:limit.value,fit:fit.value,title:sites69[current][0],keep:$('keep71').checked&&!via};
  Cutout65.placement75?.(id,JSON.stringify({key,rect:sent.slice(),fit:fit.value}));
  done=true;node69.close();if(via){panel65.close();ai36.close()}
 };
 let current,editing,roi,waiting=false,sent=null,done=false,tool;
 const valid=()=>node69.open&&sourceBitmap25===source&&maskKey29()===key&&selected28===selected;
 $('host69').append(wrap);wrap.hidden=false;fit.value='cover';
 const query=$('query70'),modes=['edit69','find69','file69','text70'];
 let phrase='',address='',fitTouched=false;
 fit.onchange=()=>{fitTouched=true};
 const browse=()=>editing===3||current==='web';
 query.oninput=()=>{if(current==='web')address=query.value;else phrase=query.value};
 query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!waiting){e.preventDefault();query.blur();open.click()}};
 const label=()=>{$('dim69').textContent='原片位置 '+roi[0]+', '+roi[1]+'　·　'+roi[2]+' × '+roi[3]+(browse()||editing===2?'':' → '+dimensions65(roi,+limit.value).join(' × '))};
 tool=cropper66(source,W,H,initial,r=>{roi=r.slice();label()});
 limit.onchange=label;
 function choose(k){
  current=k;
  if(!fitTouched&&editing===0)fit.value=k==='web'?'contain':'cover';
  for(const b of sites.children)b.setAttribute('aria-pressed',String(b.dataset.site===k));
  const text=browse(),url=k==='web',local=editing===2;
  query.hidden=!text;query.placeholder=url?'输入 HTTPS 网址':'搜索素材，如 雾气、胶片纹理';
  query.value=url?address:phrase;query.inputMode=url?'url':'search';
  limit.hidden=$('sizeLabel70').hidden=text||local;label();
  open.textContent=local?'选择本地图片':url?'打开网页 ↗':editing===3?'搜索素材 ↗':'打开 '+sites69[k][0]+' ↗';
  note.textContent=local?'本地图片将贴入绿色框，保留原图。':text?
   '不上传照片。下载或长按可用图片，在网页素材面板勾选建层。':
   k==='pinterest'?'进入 Pinterest 后点「导入图片」发送框内裁片。点「实时」可连续修改并搜索。':
   editing===1?'确认后发送裁片。长按或下载后点网页素材面板，可多选建层。':'确认后打开原框裁片。Photopea 就绪后直接导入，完成后点「取回 PNG」。'
 }
 function group(index){
  if(!fitTouched)fit.value=index===3?'contain':'cover';
  editing=index;
  modes.forEach((id,i)=>$(id).setAttribute('aria-pressed',String(index===i)));
  sites.replaceChildren();sites.hidden=index===2;$('local69').hidden=index===2;
  for(const [k,[name,tag]] of Object.entries(sites69)){
   if(!tag.includes(index))continue;
   const b=button36(name,()=>choose(k));b.dataset.site=k;sites.append(b)
  }
  choose(index===2?'file':sites.firstChild.dataset.site)
 }
 function block(v){
  $('keep71').disabled=$('visit71').disabled=v;waiting=v;query.disabled=v;tool.lock(v);
  for(const el of node69.querySelectorAll('nav button,#sites69 button,select'))el.disabled=v;
  $('local69').hidden=!v&&editing===2;$('local69').textContent=v?'取消任务':'导入结果';
  open.disabled=false;if(v)open.textContent='展开网页';else choose(current)
 }
 function fail(e){if(!valid())return;block(false);note.textContent=e.message==='导入透明结果'?'请点「导入结果」选择 JPG、PNG 或 WebP 文件。':e.message||'图片读取失败，请导入结果'}
 async function put(file,rect,title){
  if(!valid())return;
  if(!file?.size||file.size>33554432)throw Error('图片最大 32 MiB');
  if(!via&&$('keep71').checked){
   open.disabled=true;
   await store71(file,title,{key,rect:rect.slice(),fit:fit.value},false);
   if(valid()){block(false);note.textContent='已暂存。继续选图，或点「查看暂存栏」批量建层。'}
   return
  }
  if((stack28?.length||1)>=128)throw Error('图层已满');
  const paste69={file,roi:rect.slice(),fit:fit.value};
  await preparePastes69([...(stack28||[]),{onlyAsset36:key,paste69}]);
  if(!valid())return;
  const layerName=title.replace(/[<>\u0000-\u001f]/g,'')+' · '+rect[2]+'×'+rect[3];
  done=true;node69.close();if(via){panel65.close();ai36.close()}
  if(maskTarget29)leaveMask29();
  cancel31();mutate28(()=>{
   const l=blank28('adjustment');l.name=layerName;l.onlyAsset36=key;l.paste69=paste69;
   stack28.splice(stack28.findIndex(x=>x.id===selected28)+1,0,l);load28(l)
  });
  mode='b';updateMode();open32('layers');toast('已在框选位置新建图片层')
 }
 function local(){pick.value='';pick.click()}
 pick.onchange=()=>{if(!waiting&&pick.files[0]){block(true);open.disabled=true;$('local69').disabled=true;put(pick.files[0],roi,'本地回贴').catch(fail).finally(()=>{$('local69').disabled=false})}};
 $('exit69').onclick=()=>node69.close();
 modes.forEach((id,i)=>$(id).onclick=()=>group(i));
 $('local69').onclick=()=>{if(waiting){if(job65)stop65();else node69.close()}else local()};
 open.onclick=async()=>{
  if(waiting){if(job65)window.Cutout65?.panel(job65.id,'SYNC_INTERNAL_WEBVIEW_PANEL');return}
  if(editing===2)return local();
  if(!valid())return;
  sent=roi.slice();const dest=current;
  if(browse()){
   const text=query.value.trim();
   if(!text){note.textContent=dest==='web'?'请先输入网址':'请先输入素材关键词';query.focus();return}
   if(dest==='web'){
    try{const u=new URL(text.includes('://')?text:'https://'+text);if(u.protocol!=='https:'||u.username||u.password)throw Error()}
    catch{note.textContent='请使用有效的 HTTPS 网址';return}
   }
   query.blur();block(true);note.textContent='已锁定回贴位置 · 未上传照片';
   try{const data=await search70(dest,text,sent);await put(data,sent,sites69[dest][0]+(editing===3?' · '+text.slice(0,24):''))}
   catch(e){fail(e)}
   return
  }
  block(true);open.disabled=true;note.textContent='正在生成裁片…';
  try{
   const c=canvas(...dimensions65(sent,+limit.value));
   ctx2(c).drawImage(source,...sent,0,0,c.width,c.height);
   const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.95));c.width=1;
   if(!valid())return;
   if(!blob||!window.Cutout65?.webTools69?.(dest))throw Error('网页节点未连接，请使用导入结果');
   open.disabled=false;note.textContent='已锁定回贴位置。可以收起网页等待处理。';
   const data=await request65(blob,valid,true);
   await put(data,sent,sites69[dest][0])
  }catch(e){fail(e)}
 };
 node69.onclose=()=>{
  if(waiting&&!done&&job65)stop65();
  tool.lock(false);tool.destroy();parent.insertBefore(wrap,anchor);if(!done&&via)onRestore?.();
  $('visit71').onclick=null;fit.onchange=null;query.value='';query.oninput=query.onkeydown=null;
  for(const id of [...modes,'exit69','local69','go69','pick69','limit69']){$(id).onclick=$(id).onchange=null;$(id).disabled=false}
  window.started72=null;sites.replaceChildren();node69.onclose=null
 };
 blockReset();
 function blockReset(){group(initialMode);block(false);node69.showModal();node69.scrollTop=0}
}
// Use the editor's source-pixel cropper again without touching the live web tab.
window.recrop73=(id,live=false)=>{
 const task=job65?.live72;
 if(!task||job65.id!==id||busy||task.sending||task.cropping||maskKey29()!==task.key||!sourceBitmap25||document.querySelector('dialog[open]'))return false;
 const photo=sourceBitmap25,W=sourceWidth25,H=sourceHeight25;
 const wrap=$('edit66'),parent=wrap.parentNode,anchor=wrap.nextSibling;
 const ok=$('go69'),no=$('local69'),fit=$('fit69'),tier=$('limit69'),status=$('status69'),title=node69.querySelector('strong');
 const valid=()=>node69.open&&task===job65?.live72&&maskKey29()===task.key&&sourceBitmap25===photo;
 task.cropping=true;let roi,active=true,locked=false,applied=false,rev=0,timer=0,dragging=false,last='',encoder=null;
 function bump(){
  if(!live||!active)return;
  clearTimeout(timer);rev++;dragging=true;
  encoder?.cancel();encoder=null;
  if(!Cutout65.beginLive76(id,rev))status.textContent="实时任务已失效，请重新开启"
 }
 function settled(){
  if(!live||!valid())return;
  const sign=JSON.stringify([roi,tier.value,fit.value]);
  if(sign===last){dragging=false;status.textContent='裁片未改变 · 如需重试请点立即搜图';return}
  if(!dragging)bump();
  dragging=false;
  clearTimeout(timer);const version=rev;
  if(roi[2]<W*.02||roi[3]<H*.02){status.textContent='请将选框宽高扩大到原图的 2% 以上';return}
  status.textContent='松手后 450 毫秒搜索当前选框';
  timer=setTimeout(()=>{if(valid()&&!dragging&&version===rev)send76()},450)
 }
 function changed(){if(live){bump();settled()}}
 window.closeLive76=key=>{if(key===id&&live&&node69.open)node69.close()};
 node69.classList.add('reframe73');title.textContent='修改当前裁片';
 $('host69').append(wrap);wrap.hidden=false;tier.hidden=$('sizeLabel70').hidden=false;
 tier.value=task.tier||'2048';fit.value=task.fit;no.hidden=false;no.textContent='取消';ok.textContent='确认替换裁片';
 if(live){node69.classList.add('live76');title.textContent='实时搜图 · Pinterest';ok.textContent='立即搜图';no.textContent='完成'}
 status.textContent=live?'调整裁切框后自动上传，完成后停止。':'确认后更新裁片与回贴区域，原网页保持打开。点导入图片才会发送。';
 function display(r){roi=r.slice();$('dim69').textContent='原片 '+r[2]+' × '+r[3]+'　→　'+dimensions65(r,+tier.value).join(' × ')}
 const tool=cropper66(photo,W,H,task.rect.slice(),display,settled,bump);
 tier.onchange=()=>{display(roi);changed()};fit.onchange=changed;
 function lock(v){locked=v;tool.lock(v);ok.disabled=tier.disabled=fit.disabled=v}
 const cancel=()=>{if(active&&(live||!applied))node69.close()};
 $('exit69').onclick=no.onclick=cancel;
 node69.onclose=()=>{
  rev++;clearTimeout(timer);encoder?.cancel();fit.onchange=window.closeLive76=null;node69.classList.remove('live76');
  active=false;task.cropping=false;lock(false);tool.destroy();parent.insertBefore(wrap,anchor);
  node69.classList.remove('reframe73');title.textContent='框选与回贴';no.textContent='导入结果';
  ok.onclick=no.onclick=tier.onchange=$('exit69').onclick=node69.onclose=null;
  Cutout65.finishCrop73(id,applied)
 };
 ok.onclick=()=>{if(live){bump();dragging=false}send76()};
 async function send76(){
  if(!valid()||locked)return;
  if(live&&(roi[2]<W*.02||roi[3]<H*.02)){status.textContent='选区不得小于原图 2%';return}
  const v=rev,still=()=>valid()&&v===rev;
  const next=roi.slice(),[w,h]=dimensions65(next,+tier.value);if(!live)lock(true);status.textContent='正在生成新裁片…';
  try{
   let blob;
   if(live&&window.OffscreenCanvas&&window.Worker){
    try{
     const bmp=await createImageBitmap(photo,...next,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});
     if(!still()){bmp.close();return}
     encoder=encode76(bmp);blob=await encoder.result;if(!still())return;encoder=null
    }catch(e){if(!still())return}
   }
   if(!blob){const c=canvas(w,h);ctx2(c).drawImage(photo,...next,0,0,w,h);
    blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',live ? .90 : .95));c.width=1}
   if(!still())return;
   if(!blob||!Cutout65.stage73(id,blob.size))throw Error('裁片过大，请减小发送长边');
   for(let k=0;k<blob.size;k+=98304){
    const bytes=new Uint8Array(await blob.slice(k,k+98304).arrayBuffer());
    if(!still())return;
    let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
    if(!Cutout65.write73(id,k,btoa(s)))throw Error('传输中断，已保留旧裁片');
    if(k%393216===294912)await new Promise(done=>setTimeout(done,0))
   }
   const meta=JSON.stringify({key:task.key,rect:next,fit:fit.value,revision:v});
   if(!still())return;
   if(!(live?Cutout65.live76(id,v,w,h,meta):Cutout65.commit73(id,w,h)))throw Error('新裁片校验失败，请重试');
   Object.assign(task,{rect:next,fit:fit.value,tier:tier.value});applied=true;last=JSON.stringify([next,tier.value,fit.value]);
   if(live)status.textContent='已更新裁片 · 等待下方返回结果';
   else{Cutout65.placement75?.(id,meta);node69.close()}
  }catch(e){if(still()){status.textContent=e.message;lock(false);last=''}}
 };
 node69.showModal();node69.scrollTop=0;$('free66').click();return true
};

function encode76(image){
 const src=URL.createObjectURL(new Blob([`onmessage=async({data:b})=>{try{const c=new OffscreenCanvas(b.width,b.height);c.getContext('2d').drawImage(b,0,0);b.close();postMessage(await c.convertToBlob({type:'image/jpeg',quality:.9}))}catch(e){postMessage(null)}}`],{type:'text/javascript'}));
 let w,done,t;
 try{w=new Worker(src)}catch(e){image.close();throw e}finally{URL.revokeObjectURL(src)}
 const result=new Promise(r=>done=r);
 const finish=val=>{clearTimeout(t);w.terminate();done(val)};
 t=setTimeout(()=>finish(null),7000);
 w.onmessage=e=>finish(e.data);w.onerror=()=>finish(null);
 w.postMessage(image,[image]);return {result,cancel:()=>finish(null)}
}
