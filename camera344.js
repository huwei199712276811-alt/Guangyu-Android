;(()=>{
__ENGINE344__
__SENSOR346__
__MODULE347__
__UI348__
const P=__PROFILES344__,C=engine344(),N=()=>window.Camera344;
const cfg346=__CONFIG346__, S=sensor346(cfg346,C);
function el(tag,p,id,t){let a=document.createElement(tag);if(id)a.id=id;if(t!=null)a.textContent=t;p.append(a);return a}
const home=el('button',body32,'shot344','　相机拍摄　 ·　光屿 50');home.insertAdjacentHTML('afterbegin',icon('camera',20));$('import32').after(home);home.onclick=()=>open();
const deck=el('div',body32,'deck344');deck.hidden=true;
const row=(p,id)=>{const d=el('div',p,id);d.className='row344';return d};
const bar=row(deck),stage=el('div',deck,'stage344'),still=el('canvas',stage,'still344'),frame=el('div',stage,'frame344'),level=el('div',stage,'level344'),hist=el('canvas',stage,'hist344'),info=el('div',stage,'info344'),focus=el('div',stage,'focus344'),list=el('div',deck,'list344'),note=el('small',deck,'note344'),tray=el('div',deck,'tray344'),nav=row(deck),foot=row(deck,'foot344');
let seq=0,session=null,histogramMode348=1,channel=-1,axis='sqrt',bypass=false,lastFailure='',lastMeter=null,albumId='',scrollAlbum=0;
__CAMERA349__
const guides=Array.from({length:4},()=>el('div',frame));
const descriptor=(id,pid)=>pid?(matrix.physical||[]).find(x=>x.parent===id&&x.id===pid):matrix.camera.find(x=>x.id===id);
const expired348=l=>performance.now()-l.lastArrival>Math.max(3500,(l.meta?.ns||0)/1e6+1800);
const confirmed=l=>!!l.fps&&!expired348(l)&&(!['native','optical'].includes(l.focusMode)||l.verified347===true)&&(!ack347||!l.pid||l.meta?.physical===l.pid)&&(session==null||!!l.meta)&&!l.pending&&!l.stale;
const hitReady=()=>ready&&validCrop350()&&(!ack347||applied347===revision347&&revision347>=0)&&lanes.length&&lanes.every(confirmed);
focus.hidden=true;info.tabIndex=0;info.setAttribute('role','button');info.setAttribute('aria-label','展开实际拍摄参数');info.onclick=()=>{infoExpanded348=!infoExpanded348;info.classList.toggle('expanded348',infoExpanded348);info.setAttribute('aria-expanded',String(infoExpanded348))};info.onpointerdown=e=>e.stopPropagation();info.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();info.click()}};
const msg=t=>note.textContent=t;
function act(p,t,f,on=false,id){const b=el('button',p,id,t);if(arguments.length>=4&&!id)b.setAttribute('aria-pressed',String(!!on));b.classList.toggle('on344',!!on);b.onclick=async()=>{if(waiting)return;try{await f();if(b.hasAttribute('aria-pressed')&&!b.dataset.zoom&&!b.dataset.lens&&live()&&!waiting&&b.isConnected===false)pulse350()}catch(e){msg(e.message)}};return b}
function menu(p,arr,value,f,label){const s=el('select',p);s.ariaLabel=label;for(const [k,v] of arr)s.add(new Option(v,k));s.value=value;s.onchange=()=>{if(!waiting)f(s.value);if(!waiting&&live())dirty347()};pickerMenu348(s,label);return s}
function slider(title,v,a,b,step,f){const r=row(tray);el('span',r,null,title);const s=el('input',r),o=el('output',r);s.type='range';s.ariaLabel=title;s.min=a;s.max=b;s.step=step;s.value=v;const showValue=polishSlider348(r,s,o,title,a,b);showValue();let pending=0;const apply=()=>{cancelAnimationFrame(pending);pending=0;if(s.isConnected&&!waiting)f(+s.value)};
 s.oninput=e=>{if(!waiting){showValue();if(e.isTrusted&&s.matches(':active')){if(!pending)pending=requestAnimationFrame(apply)}else apply()}};
 s.addEventListener('change',()=>{if(pending)apply()});return s}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('lg344.'+k))??d}catch{return d}};
const save=(k,o)=>{try{localStorage.setItem('lg344.'+k,JSON.stringify(o))}catch{msg('本机设置空间不足')}};
const fresh=()=>({strength:1,profile:0,haze:'auto',mix:1}),baseLayout=()=>({mode:'tb',split:.5,scale:.36,ratio:.75,x:.92,y:.1,swap:false,alpha:1,radius:0,border:0,aspect:0});
let page='',tab='',matrix,layout=baseLayout(),lanes=[],which=0,ready=false,waiting=false,linked=false,assist=0,grid=true,aid=true,timer=0,burst=1,left=0,run=0,group=null,shared=false,areas=[],bounds,focusTimer,deadline,raf;
const live=()=>page==='live',gallery=()=>page==='review',cur=()=>lanes[which],dual=()=>lanes.length>=2;
const key=l=>l.id+'_'+l.pid,cap=l=>descriptor(l.id,l.pid),profile=l=>P[l.a.profile-1],label=l=>profile(l)?.name||'光屿中性';
function make(id,pid='',pair=false){
 let d=descriptor(id,pid),k=id+'_'+pid,old=read(k,{}),size=read(k+(pair?'pair':'single'),null);
 const result={id,pid,size:[...d.jpeg,...d.high].includes(size)?size:d.jpeg[0],raw:!pair&&!!d.raw.length&&(old.raw??false),settings:sessionSettings350(old.settings||{}),a:old.a||fresh(),
  fit:layout.aspect?(layout.explicitFit350&&old.fit==='contain'?'contain':'cover'):'contain',
  offsetSensor351:!!old.offsetSensor351,offset350:!!old.offset350,x:old.offset350?clamp(old.x??.5):.5,y:old.offset350?clamp(old.y??.5):.5,mirror:false};mirrors350(result,old,d.facing===0);return result
}
function remember(){if(!live()||!lanes.length||desired347||rollback350)return;persistNow347();save('layout',layout);for(const l of lanes){const settings=sessionSettings350(l.settings);save(key(l),{a:l.a,settings,fit:l.fit,x:l.x,y:l.y,offsetSensor351:!!l.offsetSensor351,offset350:!!l.offset350,mirrorPreview:l.mirrorPreview,mirrorOutput:l.mirror,raw:dual()?read(key(l),{}).raw:l.raw});save(key(l)+(dual()?'pair':'single'),l.size)}}
setInterval(()=>{
 if(!live()||!ready||recording352||(waiting&&!counting347))return;
 for(const l of lanes){
  if(!l.stale&&expired348(l)){clear351(l);
   if(counting347){countId347++;left=0;counting347=waiting=false;render()}
   l.stale=true;updateLenses();if(recording352){movieAction352('stop');return}$('fire344').disabled=true;msg('未收到新帧 · 请检查镜头或在镜头面板重连')
  }
 }
},1000);
let resumeTimer348,latestSession348=-1;
function resumeCamera348(){
 clearTimeout(resumeTimer348);
 if(!pause347||!live())return;
 if(busy||document.hidden){
  if(busy)msg('当前任务结束后自动恢复取景');
  resumeTimer348=setTimeout(resumeCamera348,250);return
 }
 open()
}
function show(type){if(type!==page)resetLive354();lanes.forEach(clear351);
 clearQueue350();token350=null;
 clearTimeout(backTimer350);rollback350=null;loupe350=expanded350=false;hideWheel350();
 clearTimeout(resumeTimer348);surround349.hidden=true;cancelAnimationFrame(frameTick349);
 closePicker348();$('more348')?.remove();$('zoomRail348')?.remove();toolsOpen348=false;infoExpanded348=false;info.classList.remove('expanded348');info.setAttribute('aria-expanded','false');deck.classList.toggle('camera348',!!type);deck.dataset.page348=type; $('depth347')?.remove();$('ev347')?.remove();$('result347')?.remove();run++;session=null;cancel350();splitMark348.hidden=true;bypass=false;lastMeter=null;clearTimeout(deadline);ready=false;waiting=false;left=0;
 if(live()){if(!pause347)remember();N()?.close()}for(const l of lanes){clearTimeout(l.debounce);l.worker?.terminate()}
 lanes=[];page=type;which=0;linked=false;group=null;areas=[];shared=false;bounds=null;
 document.documentElement.classList.toggle('cam344',live());deck.hidden=!type;
 if(!type){list.replaceChildren();still.width=1;return}
 deck.classList.toggle('listing',type==='album');bar.classList.toggle('reviewTop348',type!=='live');bar.classList.remove('top348');
 for(const p of [bar,list,nav,tray,foot])p.replaceChildren();
 tray.hidden=type==='album'||type==='live';nav.hidden=foot.hidden=true;stage.hidden=type==='album';list.hidden=!stage.hidden;still.hidden=live();frame.hidden=hist.hidden=level.hidden=info.hidden=focus.hidden=true;
 msg('');act(bar,'‹ 返回',()=>show(''));tab='';
}
const oldBack=window.back31;
window.back31=function(){if(!page)return oldBack?.();back348();return true};
function open(){
 movieMode352=!!read('movie352',false);
 if(!N())return toast('相机需要安卓安装包');if(busy)return toast('请等待当前任务结束');
 show('live');pause347=false;layout=read('layout',baseLayout());msg('正在检查传感器与权限…');act(bar,'记录',album);act(bar,'重新连接',open);N().start()
}
function configure(){
 resetLive354();
 switching350=performance.now();clearQueue350();token350=null;
 loupe350=false;hideWheel350();
 if(!live()||waiting||pause347||!lanes.length)return;cancel350();lanes.forEach(clear351);bounds=null;desired347=null;settled347=false;applied347=revision347=-1;ack347=false;remember();ready=false;areas=[];clearTimeout(deadline);which=Math.min(which,lanes.length-1);
 shared=dual()&&lanes[0].id===lanes[1].id;
 session=null;lastMeter=null;seq++;hist.getContext("2d").clearRect(0,0,hist.width,hist.height);for(const l of lanes){l.seq351=0;l.controlAt351=0;delete l.settings.fx;delete l.settings.fy;delete l.settings.uvTurn;delete l.settings.focusSeq351;delete l.thumb;delete l.pending;l.stale=false;l.turn=0;l.meta=null;delete l.tick;delete l.fps;l.good347=0;delete l.lastLensFrame348;delete l.verified347;l.m=null;l.colorState=S.empty(key(l));delete l.applied346;delete l.pending346;l.serial=(l.serial||0)+1}
 render();msg('验证静态流组合…');N().configure(JSON.stringify(lanes.map(l=>({id:l.id,pid:l.pid,size:l.size,raw:l.raw,depth:l.depth,stream352:video352()?l.stream352:undefined,settings:requestSettings351(l,l.settings)}))));
 deadline=setTimeout(()=>{if(!ready&&live()){if(fallback350('连接超时'))return;lastFailure='连接超时，请换尺寸或恢复相机';render();msg(lastFailure)}},12000)
}
function choose(pair){
 if(pair.some(([id,pid])=>!descriptor(id,pid)))return msg('系统未开放这一路物理输出');
 if(cur()?.raw&&(pair.length>1||!descriptor(...pair[0]).raw.length||read(pair[0][0]+'_'+(pair[0][1]||''),{}).raw===false)&&!confirm('此选择将使用 JPEG。确定切换？取消可保留当前 RAW。'))return;
 remember();if(!dual()&&pair.length===1)saveRoute350();lanes.forEach(l=>l.worker?.terminate());lanes=pair.map(([id,pid])=>make(id,pid,pair.length>=2));which=0;tab='镜头';configure()}
function record(l){const {id,pid,size,turn,raw,depth,preview,settings,a,fit,x,y,mirror,m}=l;const lane={offsetSensor351:l.offsetSensor351,front:live()?cap(l)?.facing===0:l.front===true,mirrorPreview:l.mirrorPreview,mirrorOutput:l.mirror,sourceCrop:crop350(l),diag:l.diag,laneId:key(l),focusMode:l.focusMode,displayScale:l.displayScale,id,pid,size,turn,raw,depth,preview,settings,a,fit,x,y,mirror,m};
 if(l.colorState){
  const sent=l.applied346;
  const same=sent&&sent.opt===JSON.stringify([a,settings])&&sent.s.cameraCalibrationId===l.colorState.cameraCalibrationId&&sent.s.fallbackReason===l.colorState.fallbackReason;
  if(same)lane.m=sent.m;
  lane.colorState={...(same?sent.s:l.colorState),previewSubmission:same?'submitted':'not_confirmed',path:a.profile?'legacy_style':'default'}
 }
 return lane}
function recipe(){return {version:344,session,geometryRevision:revision347,geometry:snap347,space:'sRGB / linear RGB / OKLab / sRGB',layout,lanes:lanes.map(record)}}
let counting347=false,countId347=0;
function fire(){
 if(video352()){movieAction352(recording352?'stop':'start');return}
 if(dial350){hideWheel350();return}lanes.forEach(flush350);if(!verifySetup350()||!hitReady()||waiting||document.hidden||pause347)return;$('result347')?.remove();remember();const t=run;waiting=true;left=burst;render();
 const id=++countId347;function count(s){if(id!==countId347||t!==run||!waiting)return;counting347=!!s;if(s){msg('倒计时 '+s);setTimeout(()=>count(s-1),1000)}else send()}
 count(timer)
}
function send(){
 if(!hitReady()||pause347){left=0;waiting=false;render();return msg('等待当前构图生效后请重新拍摄')}
 startShot350=performance.now();const frozen=recipe(),stamp=Date.now()+'-'+run+'-'+left;
 frozen.lanes.forEach((l,i)=>{if(l.colorState)l.colorState.captureSnapshotId=stamp+'-'+'ABCD'[i]});
 if(read('live354',false)&&N()?.live354){
  frozen.live354=liveState354==='ready';frozen.liveSerial354=liveSerial354;
  if(!frozen.live354)msg('实况未就绪 · 只保存静态照片')
 }
 token350=frozen.shot350=stamp;msg(read('live354',false)&&!frozen.live354?'实况未就绪 · 只保存静态照片':'保存原片中…');
 try{N().shoot(JSON.stringify(frozen))}catch(e){token350=null;waiting=false;left=0;render();msg('未能提交拍摄 · 请检查相机连接')}
}
function control(l,v){if(!ready||!live()||shared||waiting||pause347||!lanes.includes(l))return;
 if(queue350.has(l))flush350(l);
 if(v.mf||v.hold||v.afMode===1||v.fx!=null)v.eye351=false;
 if(v.eye351===false||'zoom' in v)clearEye351(l);
 if(v.wb!=null&&l.samples351){clearTimeout(l.samples351.timer);l.samples351=null}
 if('zoom' in v){
 delete l.settings.fx;delete l.settings.fy;delete l.settings.uvTurn;delete l.settings.focusSeq351;l.pending=v.zoom;l.requestedAt=performance.now();
 seq++;$('fire344').disabled=true;updateLenses()
 }Object.assign(l.settings,v);l.seq351=++seq351;l.controlAt351=performance.now();
 const sent=requestSettings351(l,{...l.settings,...(l.settings.eye351?l.eyePoint351:null),seq351:l.seq351});
 N().control(lanes.indexOf(l),JSON.stringify(sent));delete l.settings.trigger;delete l.settings.releaseAF;dirty347()}
function context346(l,d){
 const z=l.meta||{},s=l.settings||{},space=d.dataSpace||0,physical=z.physical||l.pid||'unknown';
 return {key:[l.id,physical,z.focal??'?',l.size].join('/'),logicalId:l.id,physicalCameraId:physical,
  frameTimestamp:d.frameNs??null,captureResultTimestamp:z.sensorNs??null,sourceFormat:'OES preview RGB',previewSize:l.preview,
  imageWidth:+l.size.split('x')[0],imageHeight:+l.size.split('x')[1],orientation:l.turn,crop:z.crop,iso:z.iso,exposureTimeNs:z.ns,
  ev:z.ev,awbMode:z.wb,awbLock:z.awbLock,awbGains:z.gains,colorTransform:z.colorTransform,
  manual:!!(s.pro||s.lock||s.wb!=null&&s.wb!==1||s.ev||z.aeMode===0||z.awbState===3),
  inputColorSpace:space||'unknown; SDR assumed',transfer:'sRGB assumption after OES',range:'normalized RGB',
  unsupported:!!space&&![142671872,281280512,281149440,281083904,0x8c10000,0x8c20000,0x8c40000].includes(space)}
}
function statistic(l,data,frame){
 const d=Uint8ClampedArray.from(atob(data),x=>x.charCodeAt(0));
 if(!waiting){
  sample347(l,d);const sampled=C.stats(d,96),ctx=context346(l,frame),state=S.analyze(d,sampled,ctx,l.colorState);
  if(l.a.haze!=='lock'||!l.m){
   const z={...sampled};
   if(l.m&&(l.a.profile||!state.sceneCut))for(const k of Object.keys(z))z[k]=l.m[k]*.85+z[k]*.15;
   l.m=z
  }
  l.colorState=state;
  const m=l.m,hash=[l.a.haze==='off'?'off':[m.amount,m.low,m.high].map(x=>Math.round(x*20)).join(','),
    l.a.profile?'style':[ctx.key,state.fallbackReason,Math.round(state.hazeGate*40),...state.wbResidual.map(x=>Math.round(x*1200))].join(',')].join('/');
  if(l.tick!==hash){l.tick=hash;schedule(l)}
 }
 if(tab==='风格'&&l===cur()){l.thumb=d;fillCards(l)}
}
// RGB and Y' share the absolute count scale. The preview and RAW are never mixed.
function plot(canvas,d,name){
 const raw=d.pattern,letters=raw||"RGBY",cols={R:'#ff7c81',G:'#7de498',B:'#72b2ff',Y:'#fafafa'};
 const w=188,h=86,D=Math.max(1,devicePixelRatio);
 if(canvas.width!==Math.round(w*D)||canvas.height!==Math.round(h*D)){canvas.width=Math.round(w*D);canvas.height=Math.round(h*D)}
 const g=canvas.getContext('2d');g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);
 const f=axis==='linear'?v=>v:axis==='log'?Math.log1p:Math.sqrt;
 const high=f(Math.max(1,...d.bins.map(b=>Math.max(...b))));
 g.textAlign='left';g.font='10px system-ui';g.fillStyle='#eef3f7';g.fillText(name,6,12);g.textAlign='right';
 g.fillText((d.w?d.w+'×'+d.h:'')+' '+({linear:'线性',sqrt:'√',log:'log'})[axis],182,12);
 const X=k=>10+164*k/255;g.textAlign='center';g.font='9px system-ui';
 for(const k of [0,64,128,192,255]){
  g.fillStyle='#ffffff29';g.fillRect(X(k),17,.7,36);g.fillStyle='#c1ccd8';g.fillText(k,X(k),63)
 }
 g.fillStyle='#ffffff45';g.fillRect(10,53,164,.65);
 for(let j=0;j<4;j++){
  const b=d.bins[j],c=letters[j],n=d.n||b.reduce((x,y)=>x+y,0)||1;
  const color=cols[c];g.fillStyle=color;
  const pc=k=>+(b[k]*100/n).toFixed(2)+'%';
  g.font='9px system-ui';g.fillText(c+' '+pc(0),23+j*47,73);g.fillText('↑ '+pc(255),23+j*47,83);
  if(!raw&&channel!==-1&&channel!==j)continue;
  g.beginPath();g.strokeStyle=color;g.lineWidth=j===3?.85:1;g.globalAlpha=.88;
  g.moveTo(10,53);
  for(let k=0;k<256;k++)g.lineTo(X(k),53-35*f(b[k])/high);
  g.lineTo(174,53);g.stroke();g.globalAlpha=1
 }
 canvas.setAttribute('aria-label',name+' · '+letters+' · 第一行 0 剪切，第二行 255 剪切')
}
function instrument(){
 assists350();
 diagnosticTools347(cur());
 const r=row(tray);
 menu(r,[[1,'基础取景'],[2,'风格后']],histogramMode348,x=>{histogramMode348=+x;place()},'直方图来源');
 menu(r,[[-1,'RGB + Y′'],[0,'红 R'],[1,'绿 G'],[2,'蓝 B'],[3,'亮度 Y′']],channel,x=>{channel=+x;place()},'直方图通道');
 menu(r,[['sqrt','平方根'],['linear','线性'],['log','对数']],axis,x=>{axis=x;place()},'纵轴');
 el('small',tray,null,'当前路 RGB8 等距采样 · 显示域 Y′ 709 · 上排 0 / 下排 255 剪切率。RAW 统计见支持的拍摄记录。')
}
// Count the final, pre-encoder RGB8 values once. Gaps between fitted photos
// are background paint, not shadow detail. Intersect spans before counting.
function finalMeter(geom,spec,label){
 const [w,h]=geom.output, bins=Array.from({length:4},()=>new Float64Array(256));
 const endpoints=[0,0,0,0],near=[0,0,0,0];
 const bounds=geom.order.map((i,j)=>{
  const [x,y,W,H]=geom.composition[i].dst;
  const inset=spec.mode==='pip'&&j>0, r=inset?spec.radius*Math.min(W,H):0;
  return {x,y,W,H,r,skip:inset&&spec.alpha*255<=127}
 });
 let n=0,rows=0;
 function add(pixels,offset,count){
  if(offset!==rows||pixels.length!==w*count*4)throw Error('统计分区不连续');
  for(let row=0;row<count;row++){
   const v=offset+row+.5,spans=[];
   for(const {x,y,W,H,r,skip} of bounds){
    if(skip||v<y||v>=y+H)continue;
    const q=Math.max(0,r-Math.min(v-y,y+H-v)),pad=q?r-Math.sqrt(Math.max(0,r*r-q*q)):0;
    spans.push([Math.ceil(x+pad-.5),Math.ceil(x+W-pad-.5)])
   }
   let used=0;
   for(const [left,right] of spans.sort((a,b)=>a[0]-b[0])){
    const end=4*(row*w+Math.min(w,right));
    for(let k=4*(row*w+Math.max(used,left));k<end;k+=4){
     if(pixels[k+3]<=127)continue;
     const r=pixels[k],g=pixels[k+1],b=pixels[k+2];
     bins[0][r]++;bins[1][g]++;bins[2][b]++;bins[3][Math.floor((2126*r+7152*g+722*b+5000)/10000)]++;
     endpoints[category47(r,g,b,255)]++;near[category47(r,g,b,245)]++;n++
    }
    used=Math.max(used,right)
   }
  }
  rows+=count
 }
 function result(){
  if(rows!==h)throw Error('统计尚未完成');
  return {w,h,bins,n,endpoints,near}
 }
 return {add,result,show(){
  const node=$('stillMeter345'),report=$('riskReport348');
  if(!node||!report)return;
  node.hidden=false;plot(node,result(),label+' sRGB8');
  report.textContent=label+' · '+w+' × '+h+' · 编码前 · Y′ 709\n端点 255　'+describe348(endpoints,7)+'\n临界 245　'+describe348(near,7);
  report.hidden=false;report.dataset.total=String(n);node.scrollIntoView({block:'nearest'});
  msg(n.toLocaleString()+' 有效像素 · 编码前 · Y′ 709 · 上 0 / 下 255')
 }}
}
// Use real image data for the strip. Only paint visible cards and discard obsolete strips.
let cards=null;
function fillCards(l){
 if(!cards?.isConnected||l!==cur()||!(l.small||l.thumb))return;if(cards.busy){cards.pending=true;return}
 const strip=cards;strip.busy=true;
 const src=l.small||{width:96,height:72,data:l.thumb};
 const b=canvas(src.width,src.height);ctx2(b).putImageData(new ImageData(src.data,src.width,src.height),0,0);
 const base=canvas(64,48),context=ctx2(base),ratio=l.small?src.width/src.height:(areas[which]?.dst[2]/areas[which]?.dst[3]||4/3);
 const w=Math.max(64,48*ratio),h=w/ratio;
 if(!Number.isFinite(w+h)){strip.busy=false;return}
 context.drawImage(b,(64-w)/2,(48-h)/2,w,h);
 const queue=[...strip.querySelectorAll('canvas')].filter(t=>t.parentNode.offsetLeft+t.parentNode.offsetWidth>=strip.scrollLeft-80&&t.parentNode.offsetLeft<strip.scrollLeft+strip.clientWidth+80);
 function next(){
  const t=queue.shift();
  if(!t||!strip.isConnected||l!==cur()){strip.busy=false;if(strip.pending&&strip.isConnected){strip.pending=false;fillCards(l)}return}
  const i=+t.dataset.i;
  const stamp=JSON.stringify([l.a,l.colorState,l.m,l.frameStamp347]);
  if(l.cardSrc350!==src.data||l.cardStamp350!==stamp){l.cardSrc350=src.data;l.cardStamp350=stamp;l.cards350=new Map()}
  const cache=l.cards350;if(cache.has(i)){ctx2(t).putImageData(cache.get(i),0,0);requestAnimationFrame(next);return}
  const tmp={...l,a:{...l.a,profile:i,grain:null}},v=params(tmp),d=context.getImageData(0,0,64,48);
  const o=identity(9);o.data=S.grid(9,v.p,v.a,v.m,v.s);applyPixels(o,d.data);
  if(l.a.lut&&l.a.mix&&l.a.strength){
   const lut=library23.find(x=>x.id===l.a.lut)?.lut;
   if(lut){let dst=d.data.slice();applyPixels(lut,dst);for(let k=0;k<dst.length;k++)d.data[k]=mix(d.data[k],dst[k],l.a.mix*l.a.strength)}
  }
  if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(i,d);
  ctx2(t).putImageData(d,0,0);requestAnimationFrame(next)
 }
 requestAnimationFrame(next)
}
function thumbRail(l,edit,reset){
 const r=cards=row(tray);r.classList.add('strip345');
 for(const [index,v] of (page==='style'?P:[{name:'光屿中性'},...P]).entries()){
  const k=index+(page==='style'?1:0);const b=act(r,'',()=>k?edit({profile:k,grain:null},true):reset(),l.a.profile===k);
  const t=el('canvas',b);t.width=64;t.height=48;t.dataset.i=k;el('span',b,null,v.name)
 }
 r.onscroll=()=>{clearTimeout(r.refill);r.refill=setTimeout(()=>fillCards(l),65)};
 requestAnimationFrame(()=>{if(!r.isConnected)return;const sel=r.querySelector('.on344');if(sel)r.scrollLeft=sel.offsetLeft+(sel.clientWidth-r.clientWidth)/2;fillCards(l)});
 const q=row(tray),hold=el('button',q,null,'按住原图');
 let origin;
 const end=()=>{if(!origin)return;bypass=false;l.bypass=origin.value;origin=null;if(live())place();else scheduleStill()};
 hold.onclick=null;hold.onpointerdown=e=>{if(waiting)return;hold.setPointerCapture(e.pointerId);origin={value:l.bypass};bypass=true;if(live())place();else{l.bypass=true;scheduleStill()}};
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=end;hold.oncontextmenu=e=>e.preventDefault();
 el('small',q,null,'色调速览 · 以大图为准')
}

function event(type,d){
 if(type==='album'){if(page==='album')drawAlbum(d);return}
 if(type==='warn'&&!deck.hidden&&!pause347)return msg(d.text)
 if(!live())return;
 if(type==='pause'){recording352='';clearTimeout(resumeTimer348);stop347();return}
 if(type==='resume'){resumeCamera348();return}
 if(pause347)return;
 if(type==='live354'){if(d.session===session&&d.serial===liveSerial354)updateLive354(d.state,d.text);return}
 if(type==='videoMatrix352'){receiveMatrix352(d);return}
 if(type==='record352'){recordEvent352(d);return}
 if(type==='clips352'){showClips352(d);return}
 if(type==='trial352'){trialReport352(d);return}
 if(type==='applied'){
  if(d.session===session&&d.rev===revision347){applied347=d.rev;showReady347()}return
 }
 if(type==='back'){back348();return}
 if(type==='display'&&matrix&&ready){if(d.session!=null&&d.session!==session)return;cancel350();lanes.forEach(clear351);
  if(counting347){left=0;counting347=waiting=false;countId347++;render();msg('方向变化，请重新确认构图')}
  matrix.rotation=d.rotation;
  for(const l of lanes){const c=cap(l);l.turn=(c.orientation+(c.facing===0?1:-1)*d.rotation+360)%360;delete l.settings.fx;delete l.settings.fy;delete l.settings.uvTurn;delete l.settings.focusSeq351}
  place();return
 }
 if(['error','pause','failed','denied'].includes(type)){
  if(recording352&&type==='error')recording352='';
  cancel350();token350=null;lanes.forEach(clear351);if(type==='error'&&fallback350(d.text))return;clearTimeout(deadline);counting347=false;countId347++;waiting=false;left=0;if(type!=='failed')ready=false;
  lastFailure=d.text;if(lanes.length){tab='镜头';render()}else if(type==='denied'||type==='error'){bar.replaceChildren();act(bar,'‹ 返回',()=>show(''));act(bar,'重试授权',open);act(bar,'拍摄记录',album)}
  msg(d.text);return
 }
 if(type==='matrix'){
  matrix=d;const c=d.camera.find(x=>x.facing===1)||d.camera[0];if(!c)return msg('没有公开的静态相机');
  restore347(c)
 }
 if(type==='ready'){
  if(ready||desired347||!matrix||d.ack347&&(!Number.isSafeInteger(d.session)||d.session<=latestSession348))return;
  if(!lanes.length||!Array.isArray(d.lanes)||d.lanes.length!==lanes.length||d.lanes.some((q,k)=>q.id!==lanes[k].id||q.pid!==lanes[k].pid||q.size!==lanes[k].size))return;
  if(d.ack347)latestSession348=d.session;
  clearTimeout(deadline);session=d.session??null;ack347=!!d.ack347;matrix.rotation=d.rotation??matrix.rotation;d.lanes.forEach((v,i)=>Object.assign(lanes[i],v));ready=true;lastFailure='';shared=d.shared;
  lanes.forEach(l=>l.lastArrival=performance.now());render();
  if(rollback350){clearTimeout(backTimer350);backTimer350=setTimeout(()=>{if(rollback350&&!hitReady())fallback350('未能确认新镜头')},12000)}lanes.forEach(schedule);msg((shared?'物理流 · 硬件自动':dual()?'并发已配置 · 等待各路画面':cur().raw?'DNG + JPEG · 取景为系统预览':'JPEG · 含系统 ISP 处理')+'　点按对焦');return
 }
 if(type==='saved'){
  if(!waiting||!token350||d.recipe?.shot350!=null&&d.recipe.shot350!==token350)return;
  token350=null;stamp350('shutterToSave',performance.now()-startShot350);
  if(d.complete)rememberThumb348(d.captureGroupId);saved347(d);return}
 if(type==='level'){level.style.transform='rotate('+(-d.deg)+'deg)';level.style.background=Math.abs(d.deg)<1?'#98ffce':'#ffdf87';return}
 const l=lanes[d.lane];if(!l||!ready||d.session!=null&&d.session!==session)return;
 if(type==='bins'){
  if(d.session!==session||d.rev!==seq||l!==cur()||!aid||d.mode!==(bypass?1:histogramMode348)||l.pending)return;
  lastMeter=d;hist.style.visibility='visible';plot(hist,d,('ABCD'[which])+(d.mode===1?' · 基础':' · 风格')+' RGB8');return
 }
 if(type==='rejected351'){
  if(d.seq351!==l.seq351)return;
  clear351(l);l.settings=sessionSettings350(d.settings||{});l.seq351=d.settings?.seq351||0;l.sentGray351=d.settings?.grayId351||null;
  delete l.pending;render();msg(d.text);return
 }
 if(type==='status'){
  if(d.seq351!=null&&d.seq351!==(l.seq351||0))return;
  if(l.controlAt351&&d.seq351===l.seq351){stamp350('requestToResult',performance.now()-l.controlAt351);l.controlAt351=0}
  const old=l.meta?.geometry;if(d.meta.geometry?.session!=null&&d.meta.geometry.session!==session)return;
  if(Number.isFinite(d.meta.frameNumber)&&d.meta.frameNumber<=l.meta?.frameNumber)return;
  const prevID=physical351(l);l.meta=d.meta;
  syncGray351(l);
  if(prevID!==physical351(l)&&l===cur()&&tab==='专业')refreshCard352(l);
  feedback350(l);if(d.focusSeq351==null||d.focusSeq351===l.settings.focusSeq351)focusReport350(l,d.meta);
  grayReport351(l,d.meta);track351(l,d);verifyLens347(l,l.meta);
  if(l.pending!=null&&(Math.abs(l.pending-d.meta.effectiveZoom)<.016||performance.now()-l.requestedAt>1700)){
   if(!(Math.abs(l.pending-d.meta.effectiveZoom)<.016))msg('系统未确认所请求的倍率，请核对实际回报');if(Math.abs(l.pending-d.meta.effectiveZoom)<.016){stamp350('zoomReply',performance.now()-l.requestedAt);pulse350()}delete l.pending
  }
  if(old?.cropWidth!==d.meta.geometry?.cropWidth||old?.cropHeight!==d.meta.geometry?.cropHeight)place();
  updateLenses();readout();showReady347()
 }
 if(type==='meter'){if(recording352)return;if(d.rev!=null&&d.rev!==revision347)return;l.frameStamp347=d.frameNs;l.sampleRevision347=revision347;if(l===cur()&&!document.documentElement.classList.contains('solid345')){
   const a=atob(d.data);let Y=0,count=0;
   for(let k=0;k<a.length;k+=124){Y+=a.charCodeAt(k)*.2126+a.charCodeAt(k+1)*.7152+a.charCodeAt(k+2)*.0722;count++}
   const lum=Y/(count*255);l.uiLight=l.uiLight==null?lum:l.uiLight*.6+lum*.4;
   for(const t of [info,hist])t.classList.toggle('bright345',l.uiLight>(t.classList.contains('bright345')?.54:.72))
  }l.lastArrival=performance.now();l.stale=false;statistic(l,d.data,d);l.fps=d.ms;updateLenses();showReady347()}
}
function showReady347(){
 setupLive354();
 const f=$('fire344');if(recording352)return;if(f)f.disabled=waiting||!hitReady();
 if(rollback350&&hitReady()){rollback350=null;clearTimeout(backTimer350);remember();pulse350()}
 if(!settled347&&hitReady()&&!waiting){stamp350('sessionReady',performance.now()-switching350);settled347=true;msg((lanes.length>1?lanes.length+' 路':'单摄')+'取景就绪 · '+ratioLabel347())}
}
function lensStatus348(l){
 const m=l.meta,local=m?.effectiveZoom;
 const fixed=l.focusMode==='native'||l.focusMode==='optical';
 const scale=local!=null?+local.toFixed(2)+'×':'待回报';
 if(fixed)return (l.verified347?'本镜头 ':'待核实 ')+scale;
 return scale+(local!=null&&local!==1?' 系统变焦':'')
}
function readout(){const d=diag347(cur());info.dataset.summary348=d.enabled?names347[which]+' · '+(d.post?'效果后':'基础')+' RGB8 · 96×72 · '+d.limit+' · '+cur().size:lanes.map((l,i)=>{const z=l.meta;return (i===which?'● ':'')+'ABCD'[i]+' '+title347(descriptor(l.id,z?.physical)||cap(l))+' '+lensStatus348(l)+(l.settings?.hold||l.settings?.lock?' · '+(z?.af===4||z?.aeState===3?'已锁':'锁定待确认'):'')+' · '+(z?.iso!=null?'ISO '+z.iso:'ISO —')}).join('  /  ');info.textContent=lanes.map((l,i)=>{
 const z=l.meta;return (i===which?'● ':'')+'ABCD'[i]+' '+(z?.physical?'物理 '+z.physical:'系统 '+l.id+' · 物理未知')+' · '+lensStatus348(l)+' · '+l.size+(z?'　'+(z.focal??'–')+' mm　ƒ'+(z.aperture??'–')+'　ISO '+(z.iso??'–')+'　'+(z.ns!=null?(z.ns/1e6).toFixed(1):'–')+' ms　AE '+(z.aeMode==null?'待回报':z.aeMode===0?'手动':z.aeState===3?'已锁定':'自动')+'　AF '+(z.af??'–')+'　EV '+(z.ev==null?'–':(+z.ev).toFixed(2))+'　WB '+(z.wb??'–')+'　防抖 '+(z.oisMode==null?'–':z.oisMode?'开':'关'):'')+'\n'+label(l)+' · 去灰 '+Math.round(100*(measure(l)?.amount||0))+'%'
}).join('\n')}
function measure(l){if(l.a.haze==='off')return null;return l.a.haze==='manual'?{...(l.m||{low:.16,high:.84}),amount:l.a.hazeAmount??.5}:l.m}
function grain(l){return (l.a.grain??profile(l)?.grain??0)*l.a.strength}
function params(l){return {s:l.colorState,a:l.a,m:measure(l),p:profile(l)||(l.a.tune?{...P[0],ev:0,contrast:1,shoulder:0,toe:0,sat:1,warm:0,tint:0,greenHue:0,blueHue:0,redHue:0}:null)}}
function table(l,d){
 const o=identity(33);o.name=label(l);o.data=d;
 if(l.a.lut&&l.a.strength&&l.a.mix){
  const src=library23.find(x=>x.id===l.a.lut)?.lut;if(!src)throw Error('请恢复色表或在风格中取消附加 CUBE');
  let v=[0,0,0];for(let i=0;i<d.length;i+=3){evalLut(src,d[i],d[i+1],d[i+2],v);for(let j=0;j<3;j++)d[i+j]=mix(d[i+j],clamp(v[j]),l.a.mix*l.a.strength)}
 }
 return o
}
function lut(l){const {a,m,p,s}=params(l);return table(l,S.grid(33,p,a,m,s))}
function schedule(l){
 if(!live()){scheduleStill();return}
 clearTimeout(l.debounce);const ticket=l.serial=(l.serial||0)+1;
 l.debounce=setTimeout(()=>{
  if(!ready||!lanes.includes(l)||!live())return;
  if(!l.worker){
   const u=URL.createObjectURL(new Blob([engine344.toString(),'\n',sensor346.toString(),'\nconst C=engine344(),S=sensor346(',JSON.stringify(cfg346),',C);onmessage=e=>{const {p,a,m,t,s}=e.data,d=S.grid(33,p,a,m,s);postMessage({d,t},[d.buffer])}'],{type:'text/javascript'}));
   l.worker=new Worker(u);URL.revokeObjectURL(u);
   l.worker.onerror=()=>{l.worker?.terminate();l.worker=null;msg('色彩线程异常，重新选择风格')};
   l.worker.onmessage=e=>{
    if(e.data.t!==l.serial||!live()||!ready||!lanes.includes(l))return;
    try{let d=(l.grid347=display347(l,table(l,e.data.d))).data,b=new Uint8Array(33**3*4);
     for(let i=0,j=0;i<d.length;i+=3){b[j++]=Math.round(d[i]*255);b[j++]=Math.round(d[i+1]*255);b[j++]=Math.round(d[i+2]*255);b[j++]=255}
     let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));N().grade(lanes.indexOf(l),btoa(s));l.applied346=l.pending346
    }catch(x){msg(x.message)}
   }
  }
  l.pending346={s:l.colorState,m:l.m,opt:JSON.stringify([l.a,l.settings])};
  l.worker.postMessage({...params(l),t:ticket})
 },55)
}
function hardware(){
 const l=cur(),d=cap(l),s=l.settings;
 let r=row(tray);
 if(shared){el('small',tray,null,'物理流共用自动控制。色彩可以分别设置。');return}
 act(r,'恢复自动',()=>{clear351(l);l.settings={};control(l,l.focusMode==='native'||l.pid?{zoom:1}:{});render()});
 if(d.manual&&d.iso.length&&d.time.length){
  const segment=row(tray);segment.dataset.section='曝光与对焦';
  const setMode=pro=>{if(!!s.pro===pro)return;control(l,{pro,lock:false,iso:clamp(s.iso||l.meta?.iso||100,...d.iso),ns:clamp(s.ns||l.meta?.ns||10000000,...d.time),flash:'off'});render()};
  act(segment,'自动曝光',()=>setMode(false),!s.pro);act(segment,'手动曝光',()=>setMode(true),s.pro)
 }
 if(d.aeLock&&!s.pro){const b=act(r,'锁 AE',()=>{control(l,{lock:!s.lock});b.classList.toggle('on344',!!s.lock);b.setAttribute('aria-pressed',String(!!s.lock))},s.lock);b.classList.add('lock348')}
 if(!s.mf&&d.af.includes(1))act(r,'锁 AF',()=>{delete s.fx;delete s.fy;control(l,{hold:!s.hold,releaseAF:!!s.hold,trigger:!s.hold,mf:false});render()},s.hold).classList.add('lock348');
 if(d.focus&&d.af.includes(0))act(r,'手动对焦',()=>{control(l,{mf:!s.mf,hold:false});render()},s.mf);
 hardware350(l,d,s);
 if(s.pro){
  el('small',r,null,'手动曝光时仅可使用常亮补光');
  slider('ISO',s.iso,...d.iso,1,x=>control(l,{iso:x}));
  slider('曝光 ms',Math.log10(s.ns),...d.time.map(Math.log10),.001,x=>control(l,{ns:Math.round(10**x)}))
 }else if(d.ev?.length===2&&d.ev[1]>d.ev[0])slider('补偿步数',s.ev||0,...d.ev,1,x=>{control(l,{ev:x});msg((x*d.step).toFixed(2)+' EV')});
 if(s.mf)slider('焦点 D',s.diopter||0,0,d.focus,.01,x=>control(l,{diopter:x}));
 if(!l.pid&&l.focusMode!=='native'&&d.zoom[1]>d.zoom[0]){
  slider('变焦 ×',s.zoom||1,...d.zoom,.01,x=>control(l,{zoom:x}));
  zoomButtons(l,d);
  el('small',tray,null,'系统变焦可能包含数字裁切。活动镜头以左上角回报为准。')
 }
 r=row(tray);
 if(d.wb.length)menu(r,d.wb.filter(x=>x||d.wbManual).map(x=>[x,['手动白平衡','自动白平衡','白炽','荧光','暖荧光','日光','多云','暮光','阴影'][x]||'WB '+x]),s.wb??1,x=>{control(l,{wb:+x});render()},'传感器白平衡');
 if(d.apertures.length>1)menu(r,[['','光圈自动'],...d.apertures.map(x=>[x,'ƒ '+x])],s.f??'',x=>{if(!x)delete s.f;control(l,x?{f:+x}:{})},'镜头光圈');
 if(d.ois.length>1)menu(r,d.ois.map(x=>[x,x?'防抖开':'防抖关']),s.ois??'',x=>control(l,{ois:+x}),'光学防抖');
 if(s.wb===0){slider('色温 K',s.kelvin||5200,2000,10000,50,x=>control(l,{kelvin:x}));slider('色偏',s.bias||0,-60,60,1,x=>control(l,{bias:x}));el('small',tray,null,'色温换算采用近似增益，待镜头灰卡校准')}
 card351(l,d,s);
}
function updateLenses(){
 const l=cur();
 const pair=tray.querySelector('[data-pair]');
 if(pair){const ok=!!hitReady();pair.classList.toggle('on344',ok);pair.setAttribute('aria-pressed',String(ok))}

 for(const b of deck.querySelectorAll('[data-zoom],[data-lens]')){
  const ok=ready&&confirmed(l)&&(b.dataset.lens!=null?b.dataset.lens===key(l):Math.abs(l.meta?.effectiveZoom-Number(b.dataset.zoom))<.016);
  b.classList.toggle('on344',ok);b.setAttribute('aria-pressed',String(ok))
 }
 const d=$('actual345');if(d)d.textContent='请求 '+(l.settings.zoom??1)+'×  /  '+(l.pending?'等待回报':l.meta?.effectiveZoom!=null?'实际 '+ +l.meta.effectiveZoom.toFixed(2)+'×':'实际未知')+'   ·   2× 为系统变焦或裁切';
}
function zoomButtons(l,d){
 const r=row(tray);r.classList.add('zoom345');
 for(const z of [.5,1,2,3,3.2,5]){
  const b=act(r,z+'×',()=>{request347(l,z);let input=tray.querySelector('[aria-label="变焦 ×"]');if(input){input.value=z;input.sync348?.()}});
  let held=false,delay;
  const click=b.onclick;b.onclick=()=>{if(!held)click()};
  b.onpointerdown=()=>{held=false;delay=setTimeout(()=>{held=true;const s=tray.querySelector('[aria-label="变焦 ×"]');s?.scrollIntoView({block:'center'});s?.focus({preventScroll:true});msg('滑动变焦刻度 · 以镜头实际回报为准')},460)};
  b.onpointercancel=b.onpointerup=b.onpointerleave=()=>clearTimeout(delay);
  b.dataset.zoom=z;b.disabled=!ready||shared||!!l.pid||((z<d.zoom[0]||z>d.zoom[1])&&(dual()||d.facing!==1||!available347().some(x=>x.pid&&x.opt?.[1]===z)));b.oncontextmenu=e=>{e.preventDefault();tray.querySelector('[aria-label="变焦 ×"]')?.scrollIntoView({block:'center'})}
 }
 el('small',tray,'actual345');updateLenses()
}
function diagnose(){
 let preview351=null;
 try{preview351=JSON.parse(N()?.previewTiming351?.()||'null')}catch{}
 return JSON.stringify({preview351,latencyMs:times350,intent:desired347||plan347(),applied347,build:'3.4.8-beta.6 / 34806 · frame345 · SDR346',matrix,ready,session,lastFailure,selected:recipe(),results:lanes.map(l=>l.meta),meter:lastMeter&&{...lastMeter,bins:undefined}},null,2)
}
function lenses(){
 const l=cur(),d=cap(l);let r=row(tray);el('b',r,null,'单摄');
 matrix.camera.forEach(c=>{const b=act(r,(c.facing===0?'前':'后')+c.id+' · '+c.focal.map(f=>+f.toFixed(1)).join('/')+' mm',()=>choose([[c.id]]));b.title=title347(c)+' · 系统 '+c.id;b.dataset.caption348=title347(c);b.classList.add('lensCard348');b.textContent='';el('strong',b,null,title347(c));el('small',b,null,'系统 '+c.id+' · '+c.focal.map(f=>+f.toFixed(1)).join('/')+' mm');if(!dual())b.dataset.lens=c.id+'_'});
 lensUI347(l,d);if(ready&&!dual()&&!l.pid&&l.focusMode!=='native'){zoomButtons(l,d);if(d.zoom[1]>d.zoom[0])slider('变焦 ×',l.settings.zoom??1,...d.zoom,.01,x=>control(l,{zoom:x}))}
 if(matrix.physical?.length){
  r=row(tray);el('b',r,null,'物理候选');
  for(const c of matrix.physical){const eq=c.optics?.[0]?.eqEstimate;const b=act(r,c.parent+' / '+c.id+' · '+c.focal.join('/')+' mm'+(eq?' ≈ 等效 '+Math.round(eq)+' mm':''),()=>choose([[c.parent,c.id]]));b.title=c.parent+' / '+c.id+' · '+c.focal.join('/')+' mm';b.classList.add('lensCard348');b.textContent='';el('strong',b,null,title347(c));el('small',b,null,'父 '+c.parent+' · 物理 '+c.id+' · '+c.focal.join('/')+' mm');if(!dual())b.dataset.lens=c.parent+'_'+c.id}
 }
 updateLenses();
 r=row(tray);r.dataset.section='多摄组合';el('b',r,null,'双摄候选');let count=0;
 for(const [a,b] of matrix.pairs){const b0=act(r,a+' + '+b,()=>choose([[a],[b]]));b0.ariaLabel=a+' + '+b;b0.textContent='A '+title347(descriptor(a))+'  /  B '+title347(descriptor(b))+' · '+a+' + '+b;if(lanes.length===2&&a===lanes[0].id&&b===lanes[1].id)b0.dataset.pair='true';count++}
 for(const c of matrix.camera)for(const a of c.physical)for(const b of c.physical)if(a<b&&descriptor(c.id,a)&&descriptor(c.id,b)){
  const b0=act(r,c.id+' 下 '+a+' + '+b,()=>choose([[c.id,a],[c.id,b]]));b0.textContent='共享 · '+title347(descriptor(c.id,a))+' / '+title347(descriptor(c.id,b))+' · '+a+' + '+b;if(lanes.length===2&&shared&&c.id===l.id&&a===lanes[0].pid&&b===lanes[1].pid)b0.dataset.pair='true';count++}
 updateLenses();if(!count)el('small',tray,null,'未发现双摄组合');
 r=row(tray);el('span',r,null,'静态尺寸');
 menu(r,[...new Set([...d.jpeg,...d.high])].map(x=>[x,x+(d.high.includes(x)?' 慢速':'')]),l.size,x=>{l.size=x;configure()},'JPEG 尺寸');
 act(r,'重连',configure);
 if(!dual()&&d.raw.length)act(r,'RAW + JPEG',()=>{l.raw=!l.raw;l.depth=false;configure()},l.raw);
 if(!dual()&&!l.pid&&d.depth?.length&&d.exclusiveDepth===false)act(r,'深度图',()=>{if(l.raw&&!confirm('深度图仅支持 JPEG，取消保留 RAW。'))return;l.depth=!l.depth;l.raw=false;configure()},l.depth);
 el('small',tray,null,(dual()?'多摄仅 JPEG，候选须通过会话与逐路实拍。失败可改小各路尺寸再重连。':d.raw.length?'RAW '+d.raw[0]+'，若配置失败可关闭 RAW。':'系统未提供 RAW。')+(l.depth?'请求 DEPTH16 · 空间配准待验证。':'未采集深度图。'));
 const more=el('details',tray);el('summary',more,null,'镜头能力与会话记录　'+matrix.model);act(more,'复制诊断',()=>N().copyCameraInfo(diagnose()));const log=el('small',more);more.ontoggle=()=>{if(more.open)log.textContent=diagnose()};log.style.cssText='white-space:pre-wrap;user-select:text;overflow-wrap:anywhere';
}
function change(){if(live()){place();dirty347()}else scheduleStill()}
function ratioLabel347(){return layout.aspect?layout.ratioTitle||layout.aspect+':1':'原始'}
function layoutTools(){
 const rows=[];const finish350=()=>{expanded350=false;if(!dual())tab='';render()};
 let r=row(tray),l=cur();
 const set=(x,y,name)=>{if(!Number.isFinite(x+y)||!Number.isFinite(x/y)||x<=0||y<=0||x/y<.01||x/y>100)return msg('请输入有效宽高，比例范围 1:100 至 100:1');const pq=rational350(x,y),[W,H]=dims(lanes[0]);
 if(!pq||!dual()&&(pq[0]>W||pq[1]>H))return msg('此源尺寸不能按精确整数画幅输出，请缩短比例数值');
 layout.explicitFit350=false;layout.aspect=x/y;layout.pq=pq;layout.ratioTitle=name||x+':'+y;
 for(const p of lanes){p.fit='cover';p.displayScale=1;if(!p.offset350)p.x=p.y=.5}
 if(name)finish350();else render()};
 el('small',r,null,ratioLabel347()+' · '+outputSize().join(' × ')+' px · 整数输出，原片不变');
 for(const [t,ratios] of [['摄影','原始 1:1 4:3 3:4 3:2 2:3 4:5 5:4'],['长幅','16:9 9:16 21:9 9:6 3:9 1:3'],['电影','1.85:1 2.35:1 2.39:1']]){
  r=row(tray);rows.push(r);el('b',r,null,t);
  for(const a of ratios.split(' ')){
   if(a==='原始'){act(r,a,()=>{layout.aspect=0;delete layout.pq;delete layout.ratioTitle;finish350()},!layout.aspect);continue}
   const [x,y]=a.split(':').map(Number),b=act(r,a,()=>set(x,y,a),ratioLabel347()===a);
   const symbol=el('i',b);symbol.style.cssText='border:1.5px solid currentColor;border-radius:2px;width:'+18*x/Math.max(x,y)+'px;height:'+18*y/Math.max(x,y)+'px';b.prepend(symbol)
  }
 }
 r=row(tray);
 rationals350(rows);const number=v=>{let n=el('input',r);n.type='number';n.min=0;n.step='any';n.value=v;return n};
 const wh=layout.aspect?ratioLabel347().split(':').map(Number):dims(lanes[0]);
 const w=number(wh[0]);w.ariaLabel='画幅宽';el('b',r,null,'∶');const h=number(wh[1]);h.ariaLabel='画幅高';act(r,'应用',()=>set(+w.value,+h.value));act(r,'互换',()=>set(+h.value,+w.value));
 act(r,'存模板',()=>{save('template',{...layout,fits351:lanes.map(l=>l.fit)});render();msg('已保存当前画幅和布局')});
 if(read('template',null))act(r,'读取模板',()=>{
  const t=read('template',null),[W,H]=dims(lanes[0]);
  if(!t||!Number.isFinite(t.aspect)||t.aspect<0)return msg('画幅模板无效');
  if(t.aspect){
   const pq=rational350(...String(t.ratioTitle||t.aspect+':1').split(':').map(Number));
   if(!pq||Math.abs(pq[0]/pq[1]-t.aspect)>1e-9||!dual()&&(pq[0]>W||pq[1]>H))return msg('模板比例与当前原片不兼容');
   t.pq=pq
  }
  const fits=t.fits351;delete t.fits351;layout=t;
  lanes.forEach((lane,i)=>{lane.fit=!t.aspect||t.explicitFit350&&fits?.[i]==='contain'?'contain':'cover';lane.displayScale=1});render()
 });
 r=row(tray);for(let [k,v] of [['contain','完整留边'],['cover','裁满画框']])act(r,v,()=>{l.fit=k;l.displayScale=1;layout.explicitFit350=true;render()},l.fit===k);
 mirrorsPanel350(r,l);act(r,'居中',()=>{l.offset350=false;l.x=l.y=.5;l.displayScale=1;render()});
 if(l.fit==='cover')for(let k of ['x','y'])slider(k==='x'?'水平位置':'垂直位置',l[k],0,1,.001,x=>{l.offsetSensor351=l.offset350=true;l[k]=x;change()});
 if(dual()){
  if(lanes.length>2){
   const t=row(tray);el('b',t,null,'顺序');for(const i of order())act(t,'置顶 '+names347[i],()=>{layout.rank=[i,...order().filter(x=>x!==i)];render()});
  }
  r=row(tray);for(let [k,v] of [['tb','上下'],['lr','左右'],['pip','画中画'],['separate','独立双图']])if(lanes.length<=2||k!=='lr')act(r,lanes.length>2?(k==='tb'?'网格布局':k==='separate'?'各路独立':v):v,()=>{layout.mode=k;render()},layout.mode===k);
  act(r,'主副交换',()=>{if(lanes.length>2)layout.rank=order().slice().reverse();else layout.swap=!layout.swap;render()});
  if(layout.mode==='pip'){
   for(let [k,name,a,b] of [['scale','缩放',.05,1],['ratio','宽高比',.1,6],['x','横向',0,1],['y','纵向',0,1],['alpha','不透明度',0,1],['radius','圆角',0,.5],['border','边线',0,.1]]){
    const state=lanes.length>2&&pip(which)&&['x','y','scale'].includes(k)?pipState347(which):layout;
    if(lanes.length>2&&!pip(which)&&['x','y','scale'].includes(k))continue;
    slider(name,state[k],a,b,.005,x=>{state[k]=x;change()})
    if(k==='y')pipPad348(state)
   }
  }else{
   r=row(tray);r.dataset.section='多摄与布局';for(const v of ['1:1','1:2','2:1','1:3','3:1'])act(r,v,()=>{const [a,b]=v.split(':').map(Number);layout.split=a/(a+b);render()});
   slider('分隔线',layout.split,.05,.95,.001,x=>{layout.split=x;change()})
  }
 }
 el('small',tray,null,'拖动分隔线或浮图，双指调整浮图大小。裁满时可拖动取景。')
}
function creative(){
 const l=cur(),a=l.a;
 function edit(ch,redraw=false){Object.assign(a,ch);
  for(const q of lanes)if(l===q||linked){if(q!==l)q.a=clone(a);schedule(q)}
  if(!redraw)fillCards(l);if(redraw)render();else if(live()){place();readout()}
 }
 let r=row(tray);
 const reset=()=>{l.a=fresh();if(linked)lanes.forEach(q=>q.a=fresh());lanes.forEach(schedule);render()};
 act(r,'中性',reset,!a.profile&&!a.tune);
 const fav=read('faves',[]);
 menu(r,[[0,'光屿中性'],...P.map((p,i)=>[i+1,(fav.includes(i+1)?'★ ':'')+p.id+' '+p.name])],a.profile,v=>+v?edit({profile:+v,grain:null},true):reset(),'摄影风格');
 if(a.profile)act(r,fav.includes(a.profile)?'★':'☆',()=>{save('faves',fav.includes(a.profile)?fav.filter(x=>x!==a.profile):[...fav,a.profile]);render()},fav.includes(a.profile)).ariaLabel=fav.includes(a.profile)?'取消收藏风格':'收藏风格';
 if(dual())act(r,'联动',()=>{linked=!linked;edit({},true)},linked);
 thumbRail(l,edit,reset);effectsTools347(l,edit);
 slider('风格浓度',a.strength,0,1,.01,v=>edit({strength:v}));
 r=row(tray);el('b',r,null,'去灰');for(const [k,v] of [['auto','自动'],['lock','锁定'],['off','关闭'],['manual','手动']])act(r,v,()=>edit({haze:k},true),a.haze===k);
 if(a.haze==='manual')slider('去灰量',a.hazeAmount??.5,0,1,.01,x=>edit({hazeAmount:x}));
 r=row(tray);act(r,'保存配方',()=>{save('custom',a);render();msg('已保存自定义配方')});
 if(read('custom',null))act(r,'读取配方',()=>{l.a=read('custom',fresh());if(linked)lanes.forEach(q=>q.a=clone(l.a));lanes.forEach(schedule);render()});
 act(r,'导出 CUBE',async()=>{await download(new Blob([cubeText(display347(l,lut(l)))],{type:'text/plain'}),'LG-'+label(l)+'.cube');msg('已提交色表导出 · LG-'+label(l)+'.cube')});
 r=row(tray);menu(r,[['','不附加 CUBE'],...library23.map(x=>[x.id,x.name])],a.lut||'',x=>edit({lut:library23.find(z=>String(z.id)===x)?.id},true),'附加色表');
 if(a.lut)slider('色表浓度',a.mix,0,1,.01,v=>edit({mix:v}));
 const entries=[['ev','创意曝光',2],['contrast','反差',.45],['shadow','阴影',.48],['light','高光',.48],['curve','中间调',.42],['black','黑位',.15],['white','白位',.15],['warm','暖色',.08],['tint','色偏',.08],['sat','饱和度',.8],['vibrance','自然饱和',.6],['skin','肤色保护',1,0,1],['red','红相',45],['green','绿相',45],['blue','蓝相',45],['rSat','红彩度',.8],['gSat','绿彩度',.8],['bSat','蓝彩度',.8],['sw','阴影暖',.06],['st','阴影偏',.06],['mw','中调暖',.06],['mt','中调偏',.06],['hw','高光暖',.06],['ht','高光偏',.06],['grain','颗粒',.3,0,profile(l)?.grain],['halo','晕光',100,0],['texture','质感',100,0]];
 for(let [k,n,m,min=-m,v=0] of entries)slider(n,a[k]??v,min,m,m>3?1:.001,x=>edit({[k]:x,tune:true}));
 r=row(tray);for(const [k,v] of [['develop','冲洗近似'],['paper','相纸近似']])act(r,v,()=>edit({[k]:!a[k],tune:true},true),a[k]);
 el('small',tray,null,'sRGB · 颗粒、晕光和质感在成片计算，不写入 CUBE。浓度归零保留中性去灰。')
}
function render(){hideWheel350();$('loupe350')?.remove();if(live()&&!desired347&&!pause347)dirty347();if(waiting||!ready){toolsOpen348=false;splitMark348.hidden=true;}closePicker348();$('more348')?.remove();$('zoomRail348')?.remove();
 $('depth347')?.remove();$('ev347')?.remove();
 const l=cur();if(!l)return;
 const samePanel=tab===deck.dataset.panel348;
 nav.hidden=foot.hidden=false;const scroll=samePanel?tray.scrollTop:0;
 const indexLeft=samePanel?tray.querySelector('.sectionIndex348')?.scrollLeft:0;
 const quickLeft=bar.querySelector('.primary348')?.scrollLeft||0;const laneLeft=nav.scrollLeft;for(const p of [bar,nav,foot,tray])p.replaceChildren();
 act(bar,'‹ 返回',gallery()?album:()=>show(''));
 if(live()){
  const d=cap(l);
  if(!ready&&lastFailure)act(bar,'恢复',open,true);
  if(d.flash&&!shared&&ready)menu(bar,[['off','闪光关'],['torch','常亮'],...(l.settings.pro?[]:[...(d.ae?.includes(2)?[['auto','自动闪']]:[]),...(d.ae?.includes(3)?[['on','闪光开']]:[])])],l.settings.flash||'off',v=>{control(l,{flash:v});if(!ready)msg('请等待镜头就绪')},'闪光灯');
  const res=act(bar,l.size.replace('x','×')+(l.raw?' · RAW':''),()=>panel348('镜头','[data-field="JPEG 尺寸"]'));res.className='size348';res.title='静态尺寸与格式';
  liveShortcut354();
  act(bar,ratioLabel347(),()=>toggle('画幅')).classList.add('ratio350');const meters=act(bar,'仪表',()=>{aid=!aid;render()},aid);
  meters.classList.add('meter348');meters.ariaLabel='仪表';meters.lastChild.remove();meters.title='直方图与水平仪';
  for(const [name,k] of [['触边范围',0],['通道',1]]){const btn=act(bar,name,()=>{
   if(!k)diag347(l).enabled=!diag347(l).enabled;
   panel348('专业',k?'[data-field="画面通道"]':diag347(l).enabled?'.riskRow348':'#diag347')
  },k?diag347(l).kind:diag347(l).enabled);
   btn.className+=' shortcut348';btn.ariaLabel=name;btn.title=name;
   btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round">'+(k?'<circle cx="8" cy="14" r="6"/><circle cx="16" cy="14" r="6"/><circle cx="12" cy="7" r="6"/>':'<path d="M2 20h20M4 16v-4m4 4V5m4 11V8m4 8V3m4 13v-6"/>')+'</svg>'
  }
  act(bar,read('quiet',false)?'显示信息':'隐藏信息',()=>{save('quiet',!read('quiet',false));render()});act(bar,'网格',()=>{grid=!grid;render()},grid);
  menu(bar,[[0,'辅助关'],[1,'斑马纹'],[2,'峰值'],[3,'两者']],assist,x=>{assist=+x;place()},'取景辅助');
  menu(bar,[[0,'即时'],[3,'3 秒'],[10,'10 秒']],timer,x=>timer=+x,'定时');
  menu(bar,[[1,'单张'],[3,'连拍 3']],burst,x=>burst=+x,'连拍')
 }else el('b',bar,null,gallery()?'拍摄记录　/　重新构图':'光屿 50　/　原片试色');
 if(dual())for(let i=0;i<lanes.length;i++)act(nav,'ABCD'[i],()=>{which=i;render()},which===i);
 nav.id='categories347';const tabs=live()?['镜头','专业','画幅','风格','片边']:gallery()?['输出','画幅','风格','片边']:['风格'];
 if(live()&&N()?.movie352)tabs.unshift('录像');
 function toggle(t){expanded350=false;if(tab==='画幅')msg(live()?'点按有效画面设置对焦':'独立原片保持不变');tab=tab===t?'':t;render();tray.scrollTop=0}
 for(const t of tabs){
  const b=act(nav,t==='镜头'?'镜头 · 多摄':t,()=>toggle(t),tab===t);
  if(t==='片边'){b.ariaLabel=t;b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="2" width="18" height="20" rx="2"/><path d="M6 5h12v11H6zM10 19h4"/></svg>')}
 }
 if(tab==='录像'&&N()?.movie352)moviePanel352(l);
 if(tab==='专业'){if(ready)hardware();else el('small',tray,null,'等待镜头就绪后调整曝光与对焦');instrument()}if(tab==='镜头'){livePanel354();lenses();instrument();matrixPanel352(l)}if(tab==='风格')creative();if(tab==='片边')tray349();if(tab==='画幅')layoutTools();if(tab==='输出')outputTools();
 tray.hidden=!tab;
 if(live()){
  recent348(act(foot,'拍摄记录',album));const b=act(foot,'',fire,false,'fire344');shutterButton350(b);if(video352()){b.classList.add('video352');b.ariaLabel='开始录像'}else b.ariaLabel='拍照';b.disabled=!hitReady()||waiting;
  act(foot,tab?'收起参数':'布局',()=>toggle(tab||'画幅'));
  frame.hidden=!ready;frame.classList.toggle('grid344',grid);hist.hidden=!aid||!ready||!ui350().hist;level.hidden=!aid||!ready||!ui350().level;info.hidden=!ready||read('quiet',false);
  readout()
 }else{
  if(gallery()){act(foot,'继续拍摄',open);act(foot,dual()&&layout.mode==='separate'?'分别加入素材':'放入主画布',()=>return347(),true)}
  else{act(foot,'查看原片',()=>{l.bypass=!l.bypass;render()},l.bypass);act(foot,'新建调色图层',()=>commit(),true)}
 }
 decorate348();movieLock352();tray.scrollTop=scroll;if(live())place();else scheduleStill();
 const jump=tray.querySelector('.sectionIndex348');if(jump)jump.scrollLeft=indexLeft||0;
 nav.scrollLeft=laneLeft;const quick=bar.querySelector('.primary348');if(quick)quick.scrollLeft=quickLeft;
 if(waiting)deck.querySelectorAll('button,select,input').forEach(b=>b.disabled=true)
}
function dims(l,k='size'){if(l.width)return [l.width,l.height];const d=l[k].split('x').map(Number);return l.turn%180?d.reverse():d}
const order=()=>{if(lanes.length>2)return layout.rank?.length===lanes.length?layout.rank.slice():lanes.map((l,i)=>i);return dual()?(layout.swap?[1,0]:[0,1]):[0]};
const pip=i=>dual()&&layout.mode==='pip'&&i!==order()[0];
function boxes347(w,h){
 if(!dual())return [[0,0,w,h]];
 if(lanes.length===2)return C.boxes(layout,w,h);
 const boxes=[],indices=order(),n=lanes.length;
 indices.forEach((i,k)=>{
  if(layout.mode==='pip'){
   const a=layout.pips?.[i]||{...layout,x:.95,y:(k-1)/Math.max(1,n-2)},u=Math.min(w*a.scale,h*.96*layout.ratio),v=u/layout.ratio;
   boxes[i]=k?[(w-u)*a.x,(h-v)*a.y,u,v]:[0,0,w,h]
  }else{
   const left=w*layout.split,top=h*.5;
   boxes[i]=[k%2?left:0,k>=2?top:0,k===2&&n===3?w:k%2?w-left:left,top]
  }
 });return boxes
}
function aspect(){if(layout.aspect)return layout.aspect;let [w,h]=dims(lanes[order()[0]]);return w/h}
function geo(w,h,dx=0,dy=0,preview=false){
 const boxes=boxes347(w,h);
 return lanes.map((l,i)=>{
  let [W,H]=dims(l),g=C.geo(l.offsetSensor351?{...l,mirror:false}:l,W,H,boxes[i]);const crop=crop350(l);
  if(crop){const [a,b,c,d]=crop;g={dst:boxes[i].slice(),uv:[a/W,b/H,c/W,d/H]}}
  else if(l.displayScale>1){
   const zoom=l.displayScale;
   for(let k=0;k<2;k++){const length=g.uv[k+2]/zoom;g.uv[k+2]=length;g.uv[k]=(1-length)*(k?l.y:!l.offsetSensor351&&l.mirror?1-l.x:l.x)}
  }
  g.dst[0]+=dx;g.dst[1]+=dy;
  if(preview){
   // Intersect the preview and the JPEG field in common sensor coordinates.
   // If the preview cannot see an edge of the JPEG, leave a margin.
   const [pw,ph]=dims(l,'preview'),z=l.meta?.geometry;
   let ratio=z?.cropWidth/z?.cropHeight;
   if(l.turn%180)ratio=1/ratio;
   if(!ratio)ratio=W/H;
   const field=t=>[Math.min(1,t/ratio),Math.min(1,ratio/t)];
   const j=field(W/H),p=field(pw/ph);
   for(let k=0;k<2;k++){
    let a=(1-j[k])/2+j[k]*g.uv[k],span=g.uv[k+2]*j[k],start=Math.max(a,(1-p[k])/2),end=Math.min(a+span,(1+p[k])/2);
    const f=(start-a)/span,n=Math.max(0,(end-start)/span);
    g.dst[k]+=g.dst[k+2]*(l.mirrorPreview&&!k?1-f-n:f);g.dst[k+2]*=n;
    g.uv[k]=(start-(1-p[k])/2)/p[k];g.uv[k+2]=Math.max(0,(end-start)/p[k])
   }
  }
  return g
 })
}
let previousLayout352=null;
function place(){
 if(!live()||!ready||pause347||waiting||!lanes.length)return;stage.querySelectorAll('.eyeMark351').forEach(b=>b.remove());dirty347();$('depth347')?.remove();const {left,top,width,height}=stage.getBoundingClientRect(),r=aspect();
 let w=Math.min(width,height*r),h=w/r,x=left+(width-w)/2,y=top+(height-h)/2;
 const framed=showMount349(width,height,left,top);if(framed)[x,y,w,h]=framed;
 if(w<1||h<1){revision347=-1;bounds=null;areas=[];showReady347();msg('画幅小于一个预览像素，请调整比例');N().layout('[]');return}
 bounds=[x,y,w,h];splitGuide348(x-left,y-top,w,h);Object.assign(frame.style,{left:x-left+'px',top:y-top+'px',width:w+'px',height:h+'px'});
 areas=geo(w,h,x,y,true);
 const snapshot={frame:bounds,areas,orientation:lanes.map(l=>l.turn),...snapshot347(),screen:[innerWidth,innerHeight]};
 frame.classList.remove('grid344');
 guides.forEach((v,i)=>{
  v.hidden=!areas[i]||!grid&&!ui350().center;if(v.hidden)return;
  let [u,t,b,c]=areas[i].dst;v.className=(grid?'grid345 ':'')+(ui350().center?'center350':'');Object.assign(v.style,{left:u-x+'px',top:t-y+'px',width:b+'px',height:c+'px',borderRadius:pip(i)?layout.radius*Math.min(b,c)+'px':'0'})
 });
 let [gx,gy,gw,gh]=areas[which].dst;
 Object.assign(level.style,{left:gx-left+gw*.4+'px',top:gy-top+gh*.5+'px',width:gw*.2+'px'});
 $('loupe350')?.remove();const boxes=order().map(i=>{const l=lanes[i],{dst:[a,b,c,d],uv}=areas[i];
  return [i,a/innerWidth,b/innerHeight,c/innerWidth,d/innerHeight,...uv,l.turn/90,+l.mirrorPreview,...(pip(i)?[layout.radius,layout.border,layout.alpha]:[0,0,1]),assist,grain(l),aid&&ui350().hist&&i===which&&c>0&&d>0?(bypass?1:histogramMode348):0,0,+bypass,...uniforms347(l),...mirrorBox350(i,[a,b,c,d],uv)]
 });
 const signature=JSON.stringify([session,boxes,snapshot]);
 if(previousLayout352!==signature||revision347<0||seq!==revision347){
 if(liveKey354)resetLive354();
 revision347=++seq;snap347={...snapshot,revision:seq};
 if(!recording352&&ack347&&$('fire344'))$('fire344').disabled=true;lastMeter=null;hist.style.visibility='hidden';if($('stat347'))$('stat347').textContent='等待当前构图采样';
 hist.getContext('2d').clearRect(0,0,hist.width,hist.height);
 for(const box of boxes)box[17]=seq;
 N().layout(JSON.stringify(boxes));previousLayout352=signature
 }else showReady347();
 if(!verifySetup350())return;
 if(tab==='画幅')msg('有效构图约 '+outputSize().join(' × ')+' px · 原片完整保留')
}
function pipState347(i){
 if(lanes.length===2)return layout;
 layout.pips??={};return layout.pips[i]??={scale:layout.scale,x:.95,y:(order().indexOf(i)-1)/Math.max(1,lanes.length-2)}
}
const points=new Map();let drag=null;
stage.oncontextmenu=e=>e.preventDefault();
stage.onclick=e=>{e.stopPropagation();e.preventDefault()};
window.addEventListener('blur',cancel350);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel350()});
deck.addEventListener('pointerdown',e=>{if(shutter350||points.size&&!stage.contains(e.target))cancel350()},true);
stage.onpointerdown=e=>{
 if(e.button!==0||e.target.closest('input,button,[role=button]'))return;
 e.preventDefault();
 if(dial350){hideWheel350();return}if(toolsOpen348){back348();return}
 if(waiting||!bounds||page==='style'||live()&&(!ready||(!drag&&ack347&&applied347!==revision347)))return;
 let x=e.clientX,y=e.clientY;stage.setPointerCapture(e.pointerId);points.set(e.pointerId,[x,y]);
 if(points.size>1){if(drag){clearTimeout(drag.timer);
  if(points.size>2){cancel350();return}
  const l=lanes[drag.i],first=points.values().next().value;drag.dist=Math.max(1,Math.hypot(first[0]-x,first[1]-y));
  drag.scale=pip(drag.i)?layout.pips?.[drag.i]?.scale||layout.scale:dual()?l.displayScale||1:l.settings.zoom??1;drag.moved=true;drag.split=false
 }return}
 const [a,b,w,h]=bounds;let border351=false;const i=order().reverse().find(k=>{const [u,v,r,t]=areas[k].dst;if(!(r>0&&t>0&&x>=u&&x<=u+r&&y>=v&&y<=v+t))return false;
 if(!pip(k))return true;const radius=layout.radius*Math.min(r,t),inset=layout.border*Math.min(r,t);if(layout.alpha<=0)return false;
 const dist=Math.hypot(Math.max(0,Math.abs(x-u-r/2)-r/2+radius),Math.max(0,Math.abs(y-v-t/2)-t/2+radius));
 if(dist>radius)return false;
 border351=!!inset&&(x<=u+inset||x>=u+r-inset||y<=v+inset||y>=v+t-inset||dist>Math.max(0,radius-inset));return true});
 const lr=lanes.length>2||layout.mode==='lr',split=dual()&&layout.mode!=='pip'&&Math.abs((lr?x-a:y-b)-layout.split*(lr?w:h))<24&&x>=a&&x<=a+w&&y>=b&&y<=b+h&&!(lanes.length===3&&y>b+h/2);
 if(border351||i==null&&!split)return;
 drag={x,y,rev:revision347,empty:i==null,i:i??which,split,lr,px:layout.pips?.[i]?.x??layout.x,py:layout.pips?.[i]?.y??layout.y,lx:lanes[i]?.x,ly:lanes[i]?.y};
 const q=drag;if(live()&&!q.empty&&!split)q.timer=setTimeout(()=>{if(drag===q&&!q.moved&&points.size===1){q.held=true;focus350(q,true)}},holdMs350())
};
stage.onpointermove=e=>{
 if(!drag||drag.held||!bounds||!points.has(e.pointerId)||waiting||!areas[drag.i])return;
 const x=e.clientX,y=e.clientY,q=drag,[a,b,w,h]=bounds,dx=x-q.x,dy=y-q.y,l=lanes[q.i];
 points.set(e.pointerId,[x,y]);if(!q.moved&&Math.hypot(dx,dy)<5)return;clearTimeout(q.timer);q.moved=true;
 if(q.dist&&points.size!==2)return;
 if(q.dist&&points.size===2){let [u,v]=[...points.values()];const z=q.scale*Math.hypot(u[0]-v[0],u[1]-v[1])/q.dist;
  if(pip(q.i))pipState347(q.i).scale=clamp(z,.05,1);
  else if(live()&&l.focusMode==='native')return msg('原生焦段保持本镜头 1× · 连续缩放请切换自动焦段');
  else if(dual())l.displayScale=clamp(z,1,6);
  else if(live()&&!l.pid&&l.focusMode!=='native'&&cap(l).zoom?.length===2)post350(l,{zoom:clamp(z,...cap(l).zoom)});
  else return msg('固定镜头 · 自动焦段支持连续变焦')}
 else if(q.split)layout.split=clamp(q.lr?(x-a)/w:(y-b)/h,.05,.95);
 else if(pip(q.i)){const box=boxes347(w,h)[q.i],snap=t=>t<.035?0:t>.965?1:t;pipState347(q.i).x=snap(q.px+dx/Math.max(1,w-box[2]));pipState347(q.i).y=snap(q.py+dy/Math.max(1,h-box[3]))}
 else if(l.fit==='cover'||l.displayScale>1){
  let {dst,uv}=areas[q.i];if(!l.offsetSensor351&&l.mirror&&!crop350(l))q.lx=1-q.lx;
  l.offsetSensor351=l.offset350=true;l.x=clamp(q.lx-((live()?l.mirrorPreview:l.mirror)?-dx:dx)*uv[2]/(dst[2]*Math.max(.001,1-uv[2])));l.y=clamp(q.ly-dy*uv[3]/(dst[3]*Math.max(.001,1-uv[3])))
 }else return;
 if(live()){cancelAnimationFrame(raf);raf=requestAnimationFrame(place)}else scheduleStill()
};
stage.onpointercancel=cancel350;
stage.onlostpointercapture=e=>{if(points.has(e.pointerId))cancel350()};
stage.onpointerup=e=>{
 if(!points.delete(e.pointerId)||!drag||waiting)return;
 const q=drag;clearTimeout(q.timer);if(points.size){q.moved=true;return}
 drag=null;if(q.held)return;
 if(q.moved){lanes.forEach(flush350);remember();render();return}
 if(q.empty||q.split||Math.hypot(q.x-e.clientX,q.y-e.clientY)>=5)return;
 if(live())focus350(q,false);else{which=q.i;render()}
};
new ResizeObserver(()=>{if(deck.hidden||!lanes.length)return;if(live())place();else scheduleStill()}).observe(stage);
window.addEventListener('orientationchange',()=>requestAnimationFrame(()=>{if(live()&&ready)place()}));
function outputSize(){
 const crop=crop350(lanes[0]);if(crop)return crop.slice(2);
 const r=aspect(),w=10000,h=w/r,g=geo(w,h);
 let scale=Math.min(...g.map(({dst,uv},i)=>dims(lanes[i])[0]*uv[2]/dst[2]));
 if(layout.aspect&&layout.ratioTitle){
  const [a,b]=layout.ratioTitle.split(':').map(x=>Math.round(+x*1e6));let p=a,q=b;
  if(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&a>0&&b>0){
   while(q){const d=p%q;p=q;q=d}
   const k=Math.floor(Math.min(w*scale*p/a,h*scale*p/b)+1e-7);
   if(k>0&&Math.abs(a/b-r)<1e-10)return [a/p*k,b/p*k]
  }
 }
 return [Math.max(1,Math.floor(w*scale+1e-6)),Math.max(1,Math.floor(h*scale+1e-6))]
}
function spatial(l){const s=fresh37();s.v[12]=grain(l)*100;s.v[13]=(l.a.halo||0)*l.a.strength;s.v[15]=(l.a.texture||0)*l.a.strength;return s}
function fx(p,s,w,h,left,top,t){
 const {lane,radius,border}=p.cam344;
 const v=spatial(lane).v;
 if(v.slice(12,16).some(Boolean))texture37(s,w,h,v,{...t,tx:t.tx-left,ty:t.ty-top},sourceBitmap25);
 if(!radius&&!border)return;
 const [a,b,c]=p.geo71.dst,X=a[0]*t.sx+t.tx-left,Y=a[1]*t.sy+t.ty-top,W=(b[0]-a[0])*t.sx,H=(c[1]-b[1])*t.sy;
 if(W<=0||H<=0||b[1]!==a[1]||c[0]!==b[0])return;
 const r=radius*Math.min(W,H),edge=border*Math.min(W,H);
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
  let u=Math.abs(x+.5-X-W/2)-W/2+r,z=Math.abs(y+.5-Y-H/2)-H/2+r,d=Math.hypot(Math.max(u,0),Math.max(z,0))+Math.min(0,Math.max(u,z))-r;
  if(d>0)s[k+3]=0;else if(d>=-edge)s[k]=s[k+1]=s[k+2]=255
 }
}
function paint(g,c,rect,l,i){
 const {dst:[x,y,w,h],uv:[u,v,a,b]}=rect;
 g.save();g.translate(x,y);
 if(pip(i)){
  g.globalAlpha=layout.alpha;g.beginPath();if(g.roundRect)g.roundRect(0,0,w,h,layout.radius*Math.min(w,h));else g.rect(0,0,w,h);g.clip()
 }
 if(l.mirror){g.translate(w,0);g.scale(-1,1)}
 g.drawImage(c,c.width*u,c.height*v,c.width*a,c.height*b,0,0,w,h);
 if(pip(i)&&layout.border){g.strokeStyle='white';g.lineWidth=2*layout.border*Math.min(w,h);g.stroke()}
 g.restore()
}
function scheduleStill(){
 if(!lanes.length||live()||deck.hidden)return;cancelAnimationFrame(raf);
 raf=requestAnimationFrame(()=>{
  if(!lanes.length||live()||deck.hidden||!lanes.every(l=>l.small))return;
  try{
   const {width,height,top,left}=stage.getBoundingClientRect(),r=aspect();let w=Math.min(width,height*r),h=w/r;
   const framed=showMount349(width,height,left,top);
   if(framed){w=framed[2];h=framed[3];Object.assign(still.style,{width:w+'px',height:h+'px',left:framed[0]-left+'px',top:framed[1]-top+'px'})}
   else for(const k of ['width','height','left','top'])still.style.removeProperty(k);
   if(w<1||h<1)return msg('当前比例太窄，无法预览');
   bounds=framed||[left+(width-w)/2,top+(height-h)/2,w,h];areas=geo(w,h,bounds[0],bounds[1]);splitGuide348(bounds[0]-left,bounds[1]-top,w,h);
   still.width=Math.max(1,Math.round(w*1.5));still.height=Math.max(1,Math.round(h*1.5));
   const g=ctx2(still);g.fillStyle='#07080a';g.fillRect(0,0,still.width,still.height);
   let pos=geo(still.width,still.height);
   for(const i of order()){
    const l=lanes[i],k=JSON.stringify([l.a,l.bypass]);
    if(l.cache!==k){
     const im=new ImageData(l.small.data.slice(),l.small.width,l.small.height);
     if(!l.bypass){
      grade347(l,lut(l),im.data);const v=spatial(l).v;
      if(v.slice(12,16).some(Boolean))texture37(im.data,im.width,im.height,v,{tx:0,ty:0,sx:1,sy:1},im)
     }
     l.buffer=canvas(im.width,im.height);ctx2(l.buffer).putImageData(im,0,0);l.cache=k
    }
    paint(g,l.buffer,pos[i],l,i)
   }
   if(tab==='画幅')msg('合成有效尺寸约 '+outputSize().join(' × ')+' px')
  }catch(e){msg(e.message)}
 })
}
function style(){
 if(!sourceBitmap25||busy)return toast('请先载入原图');
 show('style');layout=baseLayout();const b=sourceBitmap25,small=readBitmap71(b,680);
 lanes=[{width:b.width,height:b.height,a:fresh(),fit:'contain',mirror:false,x:.5,y:.5,m:C.stats(small.data,small.width),small}];tab='风格';render();msg('以当前源照片分析 · 新图层叠加在现有调整之上')
}
function album(){show('album');el('b',bar,null,'拍摄记录');act(bar,'相机',open,true);msg('原片保存在应用内，卸载前请导出');N()?.album()}
const url=(id,f)=>'https://local.lut.invalid/capture/'+id+'/'+f;
async function get(id,name){let r=await fetch(url(id,name));if(!r.ok)throw Error('文件缺失 '+name);return name==='meta.json'?r.json():new File([await r.blob()],id+'-'+name,{type:name.endsWith('jpg')?'image/jpeg':'image/x-adobe-dng'})}
function rememberThumb348(id){
 if(typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id))save('latest348',id)
}
function recent348(btn){
 const id=read('latest348',null);
 if(typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id))return;
 const im=document.createElement('img');im.alt='';im.className='recent348';
 im.onload=()=>{if(btn.isConnected){btn.querySelector('svg')?.remove();btn.prepend(im)}};
 im.src=url(id,'A.thumb.jpg')
}
function drawAlbum(items){
 if(items.length)rememberThumb348(items[0].id);else save('latest348',null);
 merged347=new Set(items.filter(i=>i.merged).map(i=>i.id));
 list.replaceChildren();if(!items.length){el('small',list,null,'尚无拍摄记录');return}
 if(!items.some(x=>x.id===albumId))albumId=items[0].id;
 const hero=el('div',list,'hero345'),main=el('img',hero),date=el('b',hero);
 main.alt='当前拍摄预览';main.tabIndex=0;main.setAttribute('role','button');main.ariaLabel='打开当前记录';main.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();main.click()}};main.onerror=()=>{main.hidden=true;date.textContent='无可用 JPEG，点记录查看原片'};
 const strip=row(hero);strip.classList.add('strip345');
 function select(item,i){albumId=item.id;date.textContent=new Date(item.time).toLocaleString('zh-CN',{hour12:false})+'   /   '+(item.merged?'合成件':names347[i]);main.hidden=false;main.src=url(item.id,item.merged?'merged.thumb.jpg':names347[i]+'.jpg');
  if(!document.documentElement.classList.contains('still345')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)main.animate?.([{opacity:.5},{opacity:1}],{duration:170});
  let hold354,played354=false;
  const clip=item.motions?.find(n=>n==='LiveMix.mp4'||n==='Live'+names347[i]+'.mp4');
  if(clip)date.textContent+=' · LIVE';
  main.onpointerdown=()=>{played354=false;if(clip)hold354=setTimeout(()=>{played354=true;N().play352(item.id,clip)},480)};
  main.onpointerup=main.onpointercancel=main.onpointerleave=()=>clearTimeout(hold354);
  main.onclick=()=>!played354&&review(item.id).catch(e=>msg(e.message));
  for(let b of strip.children)b.classList.toggle('on344',b.dataset.asset===item.id+i);
  strip.querySelector('.on344')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 let day='';
 for(const item of items){
  for(let i=0;i<(item.merged?1:item.count);i++){
   const b=act(strip,'',()=>select(item,i));b.dataset.asset=item.id+i;
   let thumb=el('img',b);thumb.loading='lazy';thumb.alt=item.merged?'merged':names347[i];thumb.src=url(item.id,thumb.alt+'.thumb.jpg');thumb.onerror=()=>{thumb.onerror=null;thumb.src=url(item.id,thumb.alt+'.jpg')}
  }
  const k=new Date(item.time).toLocaleDateString('zh-CN');if(day!==k)el('h4',list,null,day=k);
  const d=el('div',list);el('b',d,null,new Date(item.time).toLocaleString('zh-CN',{hour12:false})+' · '+(item.count>1?item.count+' 路':'单摄')+(item.complete?'':' · 不完整'));
  const r=row(d);let originals=r;
  if(item.motions?.length){
   el('b',r,null,'LIVE');
   for(const name of item.motions){
    const label=name.replace(/^(Live|Motion)/,'').split('.')[0].replace('Mix','合成');
    if(name.endsWith('.mp4'))act(r,'播放 '+label,()=>N().play352(item.id,name));
    act(r,(name.endsWith('.mp4')?'导出 MP4 ':'导出实况 ')+label,()=>N().export(item.id,name))
   }
  }
  if(item.merged){
   act(r,'导出合成件',()=>N().export(item.id,'merged.jpg'),true);
   if(item.pixels)el('small',r,null,(({tb:item.count>2?'网格':'上下',lr:'左右',pip:'画中画'})[item.layout]||'合成件')+' · '+item.pixels+' px');
   const more=el('details',d);el('summary',more,null,'各路原片 · 展开后点图导出');originals=row(more)
  }
  for(let i=0;i<item.count;i++){let im=el('img',originals);im.tabIndex=0;im.setAttribute('role','button');im.ariaLabel='导出 '+names347[i]+' 路 JPEG 原片';im.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();im.click()}};im.loading='lazy';im.alt='ABCD'[i];im.src=url(item.id,im.alt+'.thumb.jpg');im.onerror=()=>{im.onerror=()=>im.remove();im.src=url(item.id,im.alt+'.jpg')};im.onclick=()=>N().export(item.id,im.alt+'.jpg')}
  act(d,'查看与编辑',()=>review(item.id),true);act(d,'导出记录',()=>N().export(item.id,'meta.json'))
 }
 select(items.find(a=>a.id===albumId),0);list.scrollTop=scrollAlbum
}
let reviewToken=0,merged347=new Set();
async function review(id){
 albumId=id;scrollAlbum=list.scrollTop;const generation=++reviewToken;
 const ticket=run;msg('正在读取独立原片…');const data=await get(id,'meta.json'),loaded=[];
 for(let i=0;i<data.count;i++){
  const m=data['ABCD'[i]],raw=data['raw'+i];if(!m&&!raw)continue;
  const l=data.recipe.lanes[i];l.index=i;
  if(m)l.jpg=await get(id,m.jpeg);
  if(m?.geometry?.facing!=null||l.front!=null)mirrors350(l,l,m?.geometry?.facing===0||l.front===true);
  if(raw){
   try{l.dng=await get(id,raw);const b=await decode(l.dng);try{
    const c=canvas(b.width,b.height);ctx2(c).drawImage(b,0,0);l.rgb=new File([await png(c,'image/png')],id+'-RGB.png',{type:'image/png'});c.width=1
   }finally{b.close?.()}}catch(e){l.issue='DNG 解码受限，使用 JPEG · '+e.message}
  }
  l.file=l.rgb||l.jpg;if(!l.file){msg('当前设备无法解码 DNG，请导出原片');act(bar,'导出 DNG',()=>N().export(id,raw));return}
  // Browser decoders apply JPEG EXIF, LibRaw develops oriented pixels.
  // Recover only unambiguous missing quarter turns. Keep original binaries untouched.
  let b=await createImageBitmap(l.file,{imageOrientation:'from-image'});
  const t=m?.shotTurn??data['rawInfo'+i]?.turn;
  const dims0=l.size.split('x').map(Number);
  if(t%180&&dims0[0]!==dims0[1]&&(b.width>b.height)===(dims0[0]>dims0[1])&&(l.rgb||!m?.exifOrientation||m.exifOrientation===1)){
   const c=canvas(b.height,b.width),x=ctx2(c);
   x.translate(c.width/2,c.height/2);x.rotate(t*Math.PI/180);x.drawImage(b,-b.width/2,-b.height/2);b.close();
   l.file=new File([await png(c,'image/png')],id+'-upright.png',{type:'image/png'});c.width=1;b=await createImageBitmap(l.file)
  }
  l.width=b.width;l.height=b.height;l.small=readBitmap71(b,720);b.close();
  if(m?.exifOrientation<=1&&l.file===l.jpg&&N()?.merge347)l.region347=id;
  if(!l.colorState&&l.a.haze!=='lock')l.m=C.stats(l.small.data,l.small.width);
  if(l.colorState){
   const physical=l.colorState.cameraColorContext?.physicalCameraId;
   const why=l.rgb?'libraw_developed':m?.physical&&physical&&physical!==m.physical?'lens_changed':
    m?.decoderColorSpace&&!/srgb|iec61966/i.test(m.decoderColorSpace)?'other_source_space':'';
   if(why)l.colorState={...l.colorState,confidence:0,hazeGate:0,wbResidual:[1,1,1],fallbackReason:why}
  }
  loaded.push(l)
 }
 if(ticket!==run||generation!==reviewToken)return;if(!loaded.length)throw Error('没有可用原片');
 show('review');group=data;lanes=loaded;layout=data.recipe.layout;group.merged347=merged347.has(id);group.initial347=signature347();tab='输出';render();
 msg([data.complete?'已保存':'组不完整，仅显示可用照片',data.sync,data.deltaMs==null?'':data.deltaMs.toFixed(2)+' ms',...lanes.map(l=>l.issue)].filter(Boolean).join(' · '))
}
function outputTools(){
 const l=cur(),k='ABCD'[l.index],id=group.captureGroupId,r=row(tray);
 el('small',tray,null,k+' · '+l.width+' × '+l.height+' · '+(l.rgb?'DNG 解码到 sRGB':'系统 JPEG')+' · '+group.elapsedMs+' ms');
 if(group.merged347)act(r,'合成原成片',()=>N().export(id,'merged.jpg'),true);
 if(l.jpg)act(r,'导出 '+k+' 原片',()=>N().export(id,k+'.jpg'));
 if(group['raw'+l.index])act(r,'导出 DNG',()=>N().export(id,k+'.dng'));
 if(group['depth'+l.index]?.file)act(r,'导出深度',()=>N().export(id,group['depth'+l.index].file));
 act(r,'直接编辑原片',()=>addFiles([l.rgb?l.dng:l.jpg]));
 const q=row(tray);act(q,'中性成片',()=>exportPhoto(which,true));act(q,k+' 风格成片',()=>exportPhoto(which,false));
 if(!dual()||layout.mode!=='separate')act(q,'按构图导出',()=>exportPhoto(-1,false),true);
 if(dual()&&layout.mode!=='separate')act(row(tray),'独立图层',()=>commit());
 if(src.length&&(!dual()||layout.mode!=='separate'))act(row(tray),'追加独立画布',()=>commit(true));
 const m=row(tray);act(m,'当前路成片直方图',()=>exportPhoto(which,false,true));
 if(dual()&&layout.mode!=='separate')act(m,'合成成片直方图',()=>exportPhoto(-1,false,true));
 const h=el('canvas',tray,'stillMeter345');h.hidden=true;h.className='plot345';h.dataset.section='拍后统计';h.append('成片直方图');
 const report=el('small',tray,'riskReport348','统计准备中');report.dataset.section='拍后统计';report.hidden=true;report.setAttribute('aria-live','polite');
 const b=group['rawInfo'+l.index]?.bayer;
 if(b){const raw=el('canvas',tray);raw.className='plot345';plot(raw,b,'RAW · '+b.pattern);el('small',tray,null,'RAW_SENSOR · 黑白位归一 · 256 档 · 各 CFA 位置独立计数')}
 const details=el('details',tray);el('summary',details,null,'实际捕获参数');el('small',details,null,JSON.stringify(group[k],null,2)).style.whiteSpace='pre-wrap'
}
async function tag346(blob){
 const bytes=new Uint8Array(await blob.slice(0,65536).arrayBuffer());
 if(bytes[0]!==255||bytes[1]!==216)return blob;
 let pos=2,insert=2;
 while(pos+4<bytes.length&&bytes[pos]===255){
  const kind=bytes[pos+1],length=bytes[pos+2]*256+bytes[pos+3];
  if(kind===218||kind===217)break;
  if(length<2||kind===225||kind===226||pos+length+2>bytes.length)return blob;
  pos+=length+2;if(kind===224)insert=pos
 }
 return new Blob([blob.slice(0,insert),new Uint8Array([255, 225, 0, 52, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 135, 105, 0, 4, 0, 0, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, 1, 160, 1, 0, 3, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0]),blob.slice(insert)],{type:'image/jpeg'})
}
function safeSize(w,h){if(!(w>=1&&h>=1&&Number.isFinite(w+h))||w*h>36000000||Math.max(w,h)>16384)throw Error('构图 '+w+' × '+h+' 超出当前处理范围，请修改画幅或直接导出原片')}
async function exportPhoto(i,neutral,analyze=false){
 if(waiting)return;
 const merged=i===-1||!dual()&&!!layout.aspect,[w,h]=merged?outputSize():dims(lanes[i]);const token=run;
 if(merged&&!verifySetup350())return;
 if(analyze||merged||lanes[i]?.mirror||w*h>36000000){
  waiting=true;
  try{
   const list=cloneLanes347();if(neutral&&i>=0)Object.assign(list[i].a,{negative:0,repair347:null,strength:0});
   const geom=merged?snapshot347():{output:[w,h],order:[i],composition:{[i]:{dst:[0,0,w,h],uv:[0,0,1,1]}}};
   
   const spec=merged?clone(layout):{mode:'single'};
   if(analyze){
    const target=$('riskReport348'),meter=finalMeter(geom,spec,merged?'合成':names347[i]+' 路');
    $('stillMeter345').hidden=target.hidden=true;delete target.dataset.total;
    await compose347(list,geom,spec,null,meter.add);
    if(token===run&&target.isConnected)meter.show();return
   }
   const file=await compose347(list,geom,spec);
   await download(file,'GY-'+group.captureGroupId.slice(0,8)+(merged?'-layout':'-'+names347[i])+'.jpg');const final=border68(w,h,spec.frame349);msg('已提交保存 · '+final.w+' × '+final.h);return
  }finally{waiting=false}
 }
 safeSize(w,h);
 waiting=true;msg('正在处理 '+w+' × '+h+'…');
 try{
  const c=canvas(w,h),g=ctx2(c),rect=geo(w,h);g.fillStyle='#07080a';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';
  for(const j of merged?order():[i]){
   const l=lanes[j],{width:W,height:H}=l;safeSize(W,H);
   const b=await createImageBitmap(l.file),tmp=merged?canvas(W,H):c,t=ctx2(tmp);t.drawImage(b,0,0);b.close();
   const m=neutral?{...l,a:{...l.a,negative:0,repair347:null,strength:0}}:l,lut0=lut(m),v=spatial(m).v;
   let carry=null;const halo=v[13]?64:v[15]?1:0;
   for(let y=0;y<H;y+=256){
    if(token!==run)return;
    const a=Math.max(0,y-halo),end=Math.min(H,y+256+halo),n=Math.min(256,H-y);
    const d=t.getImageData(0,a,W,end-a);
    if(carry)d.data.set(carry);carry=halo?d.data.slice((y+n-a-halo)*W*4,(y+n-a)*W*4):null;
    grade347(m,lut0,d.data);if(v.slice(12,16).some(Boolean))texture37(d.data,W,end-a,v,{sx:1,sy:1,tx:0,ty:-a},{width:W,height:H});
    t.putImageData(d,0,a,0,y-a,W,n);await new Promise(r=>setTimeout(r,0))
   }
   if(merged){paint(g,tmp,rect[j],l,j);tmp.width=1}
  }
  await download(await tag346(await png(c,'image/jpeg',.98)),'GY-'+group.captureGroupId.slice(0,8)+'-'+(merged?'layout':'ABCD'[lanes[i].index]+(neutral?'-neutral':'-style'))+'.jpg');c.width=1;msg('已提交保存 · '+w+' × '+h)
 }finally{waiting=false}
}
async function ingest(files){
 if(busy)throw Error('请等待当前任务结束');
 const start=pairs.length;await import33({files,value:''},false,src.length>0);
 if(files.some(f=>!src.includes(f)))throw Error('未能读取全部照片。原片仍可在记录中导出');
 if(start){active=start;listPairs();await loadPreview()}
 for(let n=0;n<300&&(!sourceBitmap25||sourceBitmap25.width<1||busy);n++)await new Promise(r=>setTimeout(r,40));
 if(!sourceBitmap25||pairs[active]?.s!==files[0])throw Error('请从素材中打开刚加入的照片')
}
async function addFiles(files){await ingest(files);show('');open32('edit')}
async function commit(newPage=false){
 if(waiting||busy)return;const t=run;waiting=true;
 try{
  if(gallery()&&dual()&&layout.mode==='separate')return await addFiles(lanes.map(l=>l.jpg||l.dng));
  if((stack28?.length||1)+lanes.length>128)throw Error('图层已满');
  msg('正在准备完整图片与调色参数…');
  const plans=[];let blank=null;
  if(gallery()){
   let [w,h]=outputSize();safeSize(w,h);
   if(!sourceBitmap25||newPage){
    const c=canvas(w,h),g=ctx2(c);g.fillStyle='#07080a';g.fillRect(0,0,w,h);
    blank=new File([await png(c,'image/png')],'光屿-'+group.captureGroupId+'.png',{type:'image/png'});c.width=1
   }
   const W=blank?w:sourceBitmap25.width,H=blank?h:sourceBitmap25.height,k=Math.min(W/w,H/h);
   const rect=geo(w*k,h*k,(W-w*k)/2,(H-h*k)/2);
   for(let i of order()){
    const l=lanes[i],{dst,uv}=rect[i],z=blank28('cube');
    Object.assign(z,{name:'ABCD'[l.index]+' · '+label(l),base:lut(l),size:33,opacity:pip(i)?Math.round(100*layout.alpha):100,onlyAsset36:blank?'pending':maskKey29(),
     paste69:{file:l.file,original75:true,roi:dst.map((x,j)=>Math.max(j<2?0:1,Math.round(x))),fit:l.fit,
      geo71:{src:rect71(...uv).map(a=>a.map(x=>clamp(x))),dst:rect71(...dst),flipX:l.mirror,gain:[1,1,1],amount:0},
      cam344:{pipeline348:1,group:group.captureGroupId,asset:group['ABCD'[l.index]]?.assetId,lane:clone(record(l)),layout:clone(layout),radius:pip(i)?layout.radius:0,border:pip(i)?layout.border:0}
     }});plans.push(z)
   }
   if(layout.frame349?.style&&layout.frame349.style!=='off')plans.at(-1).photoFrame349=clone(layout.frame349);
   await preparePastes69([...(stack28||[]),...plans]);if(blank)await ingest([blank]);
  }else{
   const l=cur(),s=spatial(l),z=blank28('cube');Object.assign(z,{name:label(l),base:lut(l),size:33,camera344:record(l)});
   if(s.v.slice(12,16).some(Boolean))z.lab37=s;plans.push(z);
   if(l.a.repair347)plans.push(Object.assign(blank28('adjustment'),{name:'高光与通道修复',repair47:{...l.a.repair347},masks29:{[maskKey29()]:newMask29(255)}}));
   if(l.a.negative)plans.push(Object.assign(blank28('cube'),{name:'反相负片',size:33,opacity:100*l.a.negative,base:display347({a:{negative:1}},identity(33))}));
   if((stack28?.length||1)+plans.length>128)throw Error('图层已满')
  }
  if(run!==t||!maskKey29()||busy)throw Error('主画布已变化，请重新加入');
  for(let z of plans)z.onlyAsset36=maskKey29();
  mutate28(()=>{stack28.push(...plans);load28(plans[plans.length-1])});show('');mode='b';updateMode();open32('layers');paint28()
 }finally{waiting=false}
}
// Older projects have repair and inversion baked into their existing LUT.
function gradeLayer348(cam,table,pixels){
 const lane=cam.lane;
 if(cam.bypassed348)grade347({a:{...lane.a,repair347:null}},table,pixels);
 else grade347(lane,table,pixels)
}
window.photo344={open,album,style,event,fx,gradeLayer348};
})();
