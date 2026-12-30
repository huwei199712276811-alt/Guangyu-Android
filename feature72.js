// A remote page never owns an editor interface. Read only a native selection,
// staging the entire batch before a single history transaction.
window.receive72=(id,sizes,placements=[])=>{
 const task=job65?.live72;
 if(!task||task.cropping||id!==job65.id||!Array.isArray(sizes)||sizes.length<1||sizes.length>12||task.sending)return false;
 task.sending=true;
 const valid=()=>job65?.live72===task&&task.key===maskKey29()&&sourceBitmap25&&!busy&&!document.querySelector('dialog[open]')&&!stroke29;
 (async()=>{
  try{
   if(!valid())throw Error('请返回原照片，先完成当前操作');
   const files=[];let total=0;
   for(const [index,size] of sizes.entries()){
    if(!Number.isSafeInteger(size)||size<=0||(total+=size)>33554432)throw Error('请分批发送');
    const pieces=[];
    for(let pos=0;pos<size;pos+=98304){
     const s=atob(Cutout65.piece72(id,index,pos));
     if(s.length!==Math.min(98304,size-pos))throw Error('图片数据不完整');
     const d=new Uint8Array(s.length);for(let i=0;i<s.length;i++)d[i]=s.charCodeAt(i);
     pieces.push(d);if(pieces.length%8===0)await new Promise(r=>setTimeout(r,0))
    }
    files.push(new Blob(pieces,{type:pieces[0][0]===137?'image/png':pieces[0][0]===255?'image/jpeg':'image/webp'}))
   }
   const {key,fit,rect,title,keep}=task;
   const place=files.map((_,i)=>{let m=placements[i];if(m?.manual===true)m={...m,key,rect:[0,0,sourceWidth25,sourceHeight25],fit:'contain'};if(!m)return {rect:rect.slice(),fit};if(m.key!==key||!Array.isArray(m.rect)||m.rect.length!==4||!m.rect.every(Number.isFinite)||m.rect[0]<0||m.rect[1]<0||m.rect[2]<1||m.rect[3]<1||m.rect[0]+m.rect[2]>sourceWidth25+1||m.rect[1]+m.rect[3]>sourceHeight25+1||!["cover","contain","stretch"].includes(m.fit))throw Error("素材属于其他照片或裁切无效，请返回对应照片");const provenance76=typeof m.pin==='string'&&/^\d{1,30}$/.test(m.pin)?{manual:m.manual===true,assetId:String(m.assetId||'').slice(0,40),pin:m.pin,source:'https://www.pinterest.com/pin/'+m.pin+'/',request:String(m.searchId||'').slice(0,50),time:Number(m.time)||0,revision:Number(m.revision)||0}:undefined;return {rect:m.rect.slice(),fit:m.fit,provenance76}});
   if(!valid())throw Error('目标已变化，素材仍在');
   if(keep){
    for(const [i,f] of files.entries())await store71(f,title+' · '+(i+1),{key,rect:place[i].rect,fit:place[i].fit,provenance76:place[i].provenance76},false);
    Cutout65.ack72(id,true,'已放入素材暂存栏 '+files.length+' 张');return
   }
   const plan=files.map((file,i)=>({onlyAsset36:key,paste69:{file,fit:place[i].fit,roi:place[i].rect,provenance76:place[i].provenance76}}));
   const revision=rev28;
   if((stack28?.length||1)+plan.length>128)throw Error('图层已满');
   await preparePastes69([...(stack28||[]),...plan]);
   if(!valid()||revision!==rev28)throw Error('画面已修改，请再发送一次');
   if(maskTarget29)leaveMask29();cancel31();close40();
   mutate28(()=>{
    let at=stack28.findIndex(l=>l.id===selected28)+1;
    for(const item of plan){
     const l=Object.assign(blank28('adjustment'),item,{name:title+' · 素材 '+(at+1)});
     stack28.splice(at++,0,l)
    }
    load28(stack28[at-1])
   });
   mode='b';updateMode();open32('layers');paint28();
   Cutout65.ack72(id,true,'已建 '+files.length+' 层 · 收起网页后点移动缩放')
  }catch(e){Cutout65.ack72(id,false,e.message||'建层失败，请重试')}
  finally{task.sending=false}
 })();return true
};
$('transform71').textContent='移动缩放';$('wideWarp71').textContent='移动缩放 / 透视';
$('showTray71').textContent='素材库';
$('tools71').insertAdjacentHTML('beforeend','<button id="merge72">合并</button><button id="tone72">自动调色</button>');
$('merge72').onclick=()=>merge72();$('tone72').onclick=()=>tone72();
// The comparison override affects the compiler's ephemeral copy, never project visibility.
let hold72=null,mute72=0;
function release72(e){
 const p=hold72;if(!p||(e?.pointerId!=null&&p.pid!==e.pointerId))return;
 clearTimeout(p.timer);hold72=null;
 if(p.live){
  window.peekLayer72=null;mute72=performance.now()+410;
  document.body.classList.remove('peekLive72');requestCompile();
  if(e?.cancelable)e.preventDefault()
 }
}
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.peek72,.layerEye28');if(!b||busy||e.button!==0||!e.isPrimary)return;
 const row=b.closest('.row40,.layerRow28'),idx=[...row.parentNode.children].indexOf(row);
 const layer=stack28?.[stack28.length-1-idx];if(!layer)return;
 const p=hold72={pid:e.pointerId,x:e.clientX,y:e.clientY};
 p.timer=setTimeout(()=>{
  if(hold72!==p||busy||!stack28?.includes(layer))return;
  p.live=true;document.body.classList.add('peekLive72');window.peekLayer72=layer.id;requestCompile()
 },370)
},true);
document.addEventListener('pointermove',e=>{const p=hold72;if(p&&!p.live&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>9)release72(e)},true);
for(const k of ['pointerup','pointercancel','blur','pagehide'])window.addEventListener(k,release72,k!=='blur');
document.addEventListener('visibilitychange',()=>{if(document.hidden)release72()});
document.addEventListener('contextmenu',e=>{if(hold72||e.target.closest('.peek72,.layerEye28'))e.preventDefault()},true);
document.addEventListener('click',e=>{if(performance.now()<mute72&&e.target.closest('.peek72,.layerEye28')){e.preventDefault();e.stopImmediatePropagation()}},true);
const dlg72=el32('dialog',{className:'material71',id:'sheet72'});body32.append(dlg72);
function sheet72(title,body){
 close40();dlg72.innerHTML='<div class="head71"><strong>'+title+'</strong><button id="exit72">×</button></div>'+body;
 $('exit72').onclick=()=>dlg72.close();dlg72.showModal()
}
const oldBack72=window.back31;window.back31=()=>{if(!dlg72.open)return oldBack72();dlg72.close();return true};
function merge72(){
 if(busy||!sourceBitmap25)return;
 if(!stack28||stack28.length<2)return toast('至少需要两层');
 const key=maskKey29(),source=sourceBitmap25;
 sheet72('自定义合并','<div id="rows72"></div><label><input id="keep72" type="checkbox" checked>保留源图层</label><div id="desc72"></div><button id="run72" class="yes71">合并选中</button>');
 const picks=[];
 for(const l of [...stack28].reverse()){
  const row=document.createElement('label'),c=document.createElement('input');
  c.type='checkbox';c.checked=l.visible&&(!l.onlyAsset36||l.onlyAsset36===key);c.disabled=!c.checked;
  row.append(c,document.createTextNode((l.paste69?'图片 · ':'调色 · ')+l.name));$('rows72').append(row);
  picks.unshift([c,l]);c.onchange=refresh
 }
 const selected=()=>picks.filter(([c])=>c.checked).map(([,l])=>l);
 function refresh(){
  const rows=selected(),transparent=rows.every(l=>l.paste69&&l.blend==='normal');
  $('desc72').textContent=(transparent?'合成透明图片层，基于原坐标和蒙版。保留时源层隐藏。':'含调色或混合模式，按原片与勾选层生成独立快照，源层保留。')+' 插在最高选中层上方，默认原尺寸，超过 2400 万像素或长边 8192 时可选兼容尺寸。非连续选择可能改变遮挡关系。';
  $('keep72').disabled=!transparent;if(!transparent)$('keep72').checked=true;
  $('run72').disabled=rows.length<2;$('run72').textContent=(transparent?'合并图片':'盖印快照')+' · '+rows.length+' 层'
 }
 refresh();
 $('run72').onclick=async()=>{
  const layers=selected(),flat=layers.every(l=>l.paste69&&l.blend==='normal'),keep=$('keep72').checked;
  const run=$('run72'),revision=rev28;
  try{
   if(readyRev28!==rev28||!spatialWorking29)throw Error('请等待预览完成再试');
   if(keep&&stack28.length>=128)throw Error('图层已满');
   run.disabled=true;
   const W=sourceWidth25,H=sourceHeight25,large=W*H>24000000||Math.max(W,H)>8192;
   if(large&&!confirm('原图超过单层上限，是否仅将合并快照长边限制为 4096？原片和工程导出尺寸不变。')){run.disabled=false;return}
   const k=large?Math.min(1,4096/Math.max(W,H)):1,w=Math.round(W*k)||1,h=Math.round(H*k)||1;
   for(const l of layers)if(l.clip75&&!layers.includes(stack28[stack28.indexOf(l)-1]))throw Error('请同时选择剪贴层及其下层');
   for(const [i,l] of stack28.entries())if(l.clip75&&!layers.includes(l)&&layers.includes(stack28[i-1]))throw Error('请将依赖该层的剪贴层一起合并');
   const c=canvas(w,h),g=ctx2(c);
   const work=spatialWorking29.filter(q=>layers.some(l=>l.id===q.id));
   if(work.length!==layers.length)throw Error('请选择可见且不透明度大于零的层');
   const pad=pad37(work,w/W,h/H,source)+portraitPad38(work,w,h,key);
   const tile=512;
   // Read the source separately so the padding never includes a prior result.
   const buf=canvas(tile+2*pad,tile+2*pad),bg=ctx2(buf);
   let stamp=performance.now();
   try{
    for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){
     if(!run.isConnected||!dlg72.open||revision!==rev28||key!==maskKey29()||source!==sourceBitmap25||busy){c.width=1;return}
     const tw=Math.min(tile,w-x),th=Math.min(tile,h-y),dx=Math.max(0,x-pad),dy=Math.max(0,y-pad),rw=Math.min(w,x+tw+pad)-dx,rh=Math.min(h,y+th+pad)-dy;
     bg.clearRect(0,0,rw,rh);
     if(!flat)bg.drawImage(source,-dx,-dy,w,h);
     const img=bg.getImageData(0,0,rw,rh);
     frame37(img.data,work,rw,rh,{sx:w/W,sy:h/H,tx:-dx,ty:-dy,asset36:key,source35:source},true);
     g.putImageData(img,dx,dy,x-dx,y-dy,tw,th);
     if(performance.now()-stamp>12){run.textContent='正在合并 '+Math.floor(100*(y*w+x*th)/(h*w))+'%';await new Promise(r=>setTimeout(r,0));stamp=performance.now()}
    }
   }finally{buf.width=1}
   const file=await new Promise(r=>c.toBlob(r,'image/png'));c.width=1;
   if(!file||file.size>33554432)throw Error('合并图超过 32 MiB 或内存不足，原图层已保留');
   const item={onlyAsset36:key,paste69:{file,fit:'stretch',original75:true,roi:[0,0,W,H]}};
   await preparePastes69([...stack28.filter(l=>keep||!layers.includes(l)),item]);
   if(!run.isConnected||!dlg72.open||revision!==rev28||key!==maskKey29()||source!==sourceBitmap25||busy)return;
   dlg72.close();cancel31();if(maskTarget29)leaveMask29();
   mutate28(()=>{
    const out=Object.assign(blank28('adjustment'),item,{name:(flat?'合并':'盖印')+' · '+layers.length+' 层'});
    stack28.splice(stack28.indexOf(layers.at(-1))+1,0,out);
    if(!keep)stack28=stack28.filter(l=>!layers.includes(l));else if(flat)for(const l of layers)l.visible=false;
    load28(out)
   });paint28();open32('layers');toast('已合并，可撤销')
  }catch(e){run.disabled=false;toast(e.message)}
 }
}
// Analysis uses the visible SDR composite, without overlays, at preview resolution.
function stats72(img){
 const hist=Array.from({length:4},()=>new Uint32Array(256)),sum=[0,0,0],d=img.data;
 let n=0,grey=0,skin=0,blue=0,sat=0,hot=0;
 for(let i=0;i<d.length;i+=4){
  if(d[i+3]<128)continue;
  let r=d[i],g=d[i+1],b=d[i+2],v=Math.round(.2126*r+.7152*g+.0722*b);
  hist[0][v]++;hist[1][r]++;hist[2][g]++;hist[3][b]++;n++;
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b),s=(hi-lo)/Math.max(1,hi);sat+=s;
  if(hi>=251)hot++;
  if(v>45&&v<220&&hi-lo<24){grey++;sum[0]+=r;sum[1]+=g;sum[2]+=b}
  if(r>80&&g>b&&r-g>7&&r-g<72&&g-b<55&&s<.64)skin++;
  if(v>65&&b>r+16&&g>r+8&&b>=g-12)blue++
 }
 if(!n)throw Error('画面没有可分析的不透明像素');
 const pct=hist.map(h=>[.02,.24,.5,.76,.98].map(f=>{let acc=0;for(let i=0;i<256;i++)if((acc+=h[i])>=f*n)return i;return 255}));
 return {n,pct,sat:sat/n,blue:blue/n,skin:skin/n,hot:hot/n,wb:sum.map(x=>x/Math.max(1,grey)*clamp(grey/(n*.06)))}
}
function buildTone72(a,profile,ref){
 const p=neutral(),[lo,,mid,,hi]=a.pct[0],range=hi-lo,[R,G,B]=a.wb;
 let name=profile==='智能'?(a.blue>.23?'海岸':a.skin>.06?'柔负片':'自然'):profile;
 const sea=name==='海岸',film=name==='柔负片',warm=clamp(a.skin*5),soft=1-.48*warm;
 const clip=clamp(a.hot*10),boost=clamp((116-mid)/110,-.64,.72),chroma=clamp(a.sat*2);
 Object.assign(p.v,{
  ev:Math.round(20*boost*(boost>0?1-.74*clip:1)*.7)/20,
  temp:Math.round(clamp((B-R)*.72,-14,14)*soft+(film?4:sea?-2:0)),
  tint:Math.round(clamp((G-(R+B)/2)*1.15,-12,12)*soft),
  shadow:Math.round(clamp((30-lo)*.38+boost*9,-8,18)),
  highlight:-Math.round(clamp((hi-212)*.31+12*clip,0,24)),
  contrast:Math.round(clamp((190-range)*.065,-5,9)),
  sat:Math.round((film?-6:sea?-2:0)-5*chroma),
  vib:Math.round((1-chroma)*10)
 });
 p.hsl[1]=[0,Math.round(-warm*6),Math.round(3*warm)];
 p.hsl[3]=[sea?4:0,-Math.round(2+chroma*(film?12:6)),0];
 p.hsl[4]=[sea?-4:0,sea?3:-2,sea?4:0];
 p.hsl[5]=[sea?-9:film?-3:0,sea?Math.round(6-10*chroma):-4,sea?8:0];
 const lift=(film?.047:sea?.028:.009)*(1-clamp(lo/92)),bend=.008+.017*clamp((235-range)/130);
 const split=(film?.029:sea?.023:.006)*soft;
 p.curves[0]=[lift,.25-bend+lift*.55,.5+boost*.012,.75+bend*.63,1-(film?.04:sea?.022:.009)-clip*.011];
 p.curves[1]=[0,.25-split*.5,.5+split*.22,.75+split*.49,1];
 p.curves[2]=[split*.24,.25+split*.28,.5+(sea?.005:0),.75-split*.13,1-split*.25];
 p.curves[3]=[split,.25+split*.55,.5-split*.08,.75-split*.48,1-split*.81];
 if(ref){
  name='参考仿色';
  const diff=(c,i)=>(ref.pct[c][i]-a.pct[c][i])/255;
  p.v.ev=0;p.v.temp=0;p.v.tint=0;p.v.contrast=0;p.v.highlight=0;p.v.shadow=0;
  p.v.sat=Math.round(clamp((ref.sat-a.sat)*72,-18,18));p.v.vib=0;
  p.curves=p.curves.map((curve,c)=>curve.map((v,i)=>{
   const delta=c===0?clamp(diff(0,i)*.52,-.09,.09):clamp((diff(c,i)-diff(0,i))*.41*soft,-.043,.043);
   return clamp(i/4+delta)
  }))
 }
 return {p,name}
}
function tone72(){
 if(busy||!sourceBitmap25)return;
 if(readyRev28!==rev28||!compiled)return toast('请等待预览完成');
 const source=sourceBitmap25,key=maskKey29(),revision=rev28;
 const img=readBitmap71(source,640),w=img.width,h=img.height;
 if(spatial29()&&spatialWorking29)frame37(img.data,spatialWorking29,w,h,{sx:w/sourceWidth25,sy:h/sourceHeight25,tx:0,ty:0,asset36:key,source35:source},true);
 else applyPixels(compiled,img.data);
 let a;try{a=stats72(img)}catch(e){return toast(e.message)}
 sheet72('自动调色与仿色','<div class="bar71" id="styles72"></div><canvas id="preview72"></canvas><div id="measure72"></div><canvas id="plot72" width="600" height="146"></canvas><label>强度 <input id="amount72" type="range" min="1" max="100" value="85"><output id="pct72"></output></label><input type="file" id="file72" hidden accept="image/*"><div class="bar71"><button id="ref72">选参考图</button><button id="applyTone72" class="yes71">新建调色层</button></div>');
 let recipe,reference,profile='智能',sample;
 const c=$('plot72'),g=ctx2(c),view=$('preview72'),amount=$('amount72'),apply=$('applyTone72');
 view.width=w;view.height=h;
 function preview(){
  const k=+amount.value/100,d=new Uint8ClampedArray(img.data);
  for(let i=0;i<d.length;i++)d[i]+=k*(sample[i]-d[i]);
  ctx2(view).putImageData(new ImageData(d,w,h),0,0);$('pct72').textContent=amount.value+'%'
 }
 function refresh(){
  recipe=buildTone72(a,profile,reference);
  const {p,name}=recipe;
  for(const b of $('styles72').children)b.classList.toggle('active71',!reference&&b.textContent===profile);
  $('measure72').textContent=name+' · 亮度 P2 / 50 / 98　'+[0,2,4].map(i=>a.pct[0][i]).join(' / ')+'　近溢色 '+(a.hot*100).toFixed(1)+'%　曝光 '+p.v.ev+' EV　冷暖 '+p.v.temp+'　色调 '+p.v.tint+'　高光 '+p.v.highlight+'　阴影 '+p.v.shadow;
  g.clearRect(0,0,600,146);
  p.curves.forEach((row,j)=>{
   g.beginPath();g.strokeStyle=['#f2f5fe','#ff7069','#95f769','#6cbfff'][j];g.lineWidth=3;
   for(let i=0;i<=144;i++)g.lineTo(10+580*i/144,138-130*curve(i/144,row));
   g.stroke()
  });
  sample=img.data.slice();applyPixels(compile(null,p,null,25),sample);preview()
 }
 for(const title of ['智能','自然','柔负片','海岸'])$('styles72').append(button36(title,()=>{profile=title;reference=null;refresh()}));
 amount.oninput=preview;view.onpointerdown=()=>ctx2(view).putImageData(img,0,0);
 view.onpointerup=view.onpointercancel=view.onpointerleave=preview;
 $('ref72').onclick=()=>$('file72').click();
 $('file72').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  let b;try{
   b=await createImageBitmap(f);if(!apply.isConnected||!dlg72.open)return;
   reference=stats72(readBitmap71(b,640));refresh()
  }catch{toast('参考图无法读取')}finally{b?.close()}
 };
 apply.onclick=()=>{
  if(busy||maskKey29()!==key||source!==sourceBitmap25||revision!==rev28)return toast('画面已变化，请重新分析');
  if(stack28?.length>=128)return toast('图层已满');
  dlg72.close();if(maskTarget29)leaveMask29();cancel31();
  mutate28(()=>{
   const layer=blank28('adjustment');layer.name='自动 · '+recipe.name;layer.params=recipe.p;layer.opacity=+amount.value;
   layer.onlyAsset36=key;layer.masks29={[key]:newMask29(255)};
   stack28.push(layer);load28(layer)
  });paint28();mode='b';updateMode();toast('已生成可编辑的曲线与参数层')
 };refresh()
}
