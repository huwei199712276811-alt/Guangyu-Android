// Intent is serializable. Camera2 results, trigger regions and rendered frames never survive a session.
let pause347=false,desired347=null,draft347=null,persist347,ack347=false,applied347=-1,revision347=-1,snap347,settled347=false;
const names347='ABCD',focal347=[[12,.5,'超广角'],[23,1,'主摄'],[75,3.2,'浮动长焦'],[120,5,'潜望长焦']];
function plan347(){
 return {v:1,revision350:1,captureMode:'photo',which,tab,layout,grid,aid,assist,timer,burst,mode:histogramMode348,channel,axis,linked,
 lanes:lanes.map(l=>{const settings=sessionSettings350(l.settings);
 return {laneId:key(l),id:l.id,pid:l.pid,size:l.size,raw:l.raw,depth:l.depth,settings,a:l.a,fit:l.fit,x:l.x,y:l.y,mirror:l.mirror,mirrorPreview:l.mirrorPreview,mirrorOutput:l.mirror,offsetSensor351:l.offsetSensor351,offset350:l.offset350,
 focusMode:l.focusMode,normal:l.normal?{...l.normal,settings:sessionSettings350(l.normal.settings||{})}:undefined,displayScale:l.displayScale,diag:l.diag}})}
}
function persistNow347(){if(!pause347&&!desired347&&live()&&lanes.length)save('session347',rollback350||plan347())}
function dirty347(){clearTimeout(persist347);persist347=setTimeout(persistNow347,120)}
function restore347(c){
 let prev=read('session347',null);desired347=null;draft347=null;
 if(!prev?.lanes?.length||prev.v!==1){lanes=[make(c.id)];tab='';configure();return}
 const invalid=prev.lanes.length>4||prev.lanes.some(l=>!descriptor(l.id,l.pid));
 if(invalid){
  desired347=prev;lanes=[];ready=false;bar.replaceChildren();act(bar,'‹ 返回',()=>show(''));act(bar,'重连',open);
  act(bar,'改用单摄',()=>{desired347=null;lanes=[make(c.id)];tab='镜头';configure()});
  msg('原组合未公开，已保留选择。请重连或主动改用单摄');return
 }
 let stale=false;
 lanes=prev.lanes.map(x=>{
  const l=Object.assign(make(x.id,x.pid,prev.lanes.length>1),x),d=cap(l),s=l.settings;mirrors350(l,x,d.facing===0);
  if(![...d.jpeg,...d.high].includes(x.size)){stale=true;l.size=d.jpeg[0]}
  if(l.raw&&!d.raw.length){stale=true;l.raw=false}
  if(l.depth&&(!d.depth?.length||d.exclusiveDepth)){l.depth=false;stale=true}
  if(s.pro&&(!d.manual||!d.iso?.length||!d.time?.length)){s.pro=false;stale=true}
  for(const [k,v] of [['iso',d.iso],['ns',d.time],['ev',d.ev],['zoom',d.zoom],['diopter',[0,d.focus||0]]])
   if(s[k]!=null&&v?.length===2){const applied=clamp(s[k],...v);if(applied!==s[k])stale=true;s[k]=applied}
  for(const [k,v] of [['f',d.apertures],['wb',d.wb],['ois',d.ois]])if(s[k]!=null&&!v?.includes(s[k])){delete s[k];stale=true}
  if(l.focusMode==='native'||l.focusMode==='optical'||l.pid)s.zoom=1;
  if(l.focusMode==='native')l.displayScale=1;
  if(s.eye351&&(!canEye351(l,d)||s.mf||s.hold)){delete s.eye351;stale=true}
  if(s.mf&&(!d.focus||!d.af?.includes(0))){delete s.mf;delete s.diopter;stale=true}
  if(s.banding!=null&&!d.banding?.includes(s.banding)){delete s.banding;stale=true}
  if(s.afMode!=null&&!d.af?.includes(s.afMode)){delete s.afMode;stale=true}
  if(s.lock&&!d.aeLock){delete s.lock;stale=true}
  if(s.hold&&!d.af?.includes(1)){delete s.hold;stale=true}
  if(s.wb===0&&!d.wbManual){delete s.wb;stale=true}
  if(s.flash&&s.flash!=='off'&&(!d.flash||s.flash==='auto'&&!d.ae?.includes(2)||s.flash==='on'&&!d.ae?.includes(3))){s.flash='off';stale=true}
  return l
 });
 ({which,tab,layout,grid,aid,assist,timer,burst,mode:histogramMode348,channel,axis,linked}=prev);
 if(layout.aspect&&layout.ratioTitle&&!layout.pq){
  const pair=rational350(...layout.ratioTitle.split(':').map(Number));
  if(pair){layout.pq=pair;if(!dual()&&!layout.explicitFit350)lanes[0].fit='cover'}
 }
 if(![1,2].includes(histogramMode348))histogramMode348=1;
 which=Number.isInteger(which)&&which>=0&&which<lanes.length?which:0;
 if(stale){desired347=prev;tab='镜头';render();msg('原配置当前不可用，请核对可用尺寸和参数后点重连');return}
 configure()
}
function stop347(){
 resetLive354();
 if(!live())return;
 if(pause347)return;lanes.forEach(clear351);clearTimeout(backTimer350);loupe350=false;hideWheel350();clearQueue350();token350=null;
 clearTimeout(persist347);persistNow347();rollback350=null;pause347=true;ready=false;waiting=false;run++;
 counting347=false;countId347++;left=0;session=null;applied347=revision347=-1;
 clearTimeout(deadline);clearTimeout(focusTimer);focus.hidden=true;cancel350();bounds=null;
 closePicker348();toolsOpen348=false;
 for(const l of lanes){l.serial++;clearTimeout(l.debounce);l.worker?.terminate();l.worker=null;l.fps=0;l.meta=null}
 if(lanes.length)render();msg('已释放相机，保留镜头与构图')
}
function optical347(d){
 const eq=d?.optics?.[0]?.eqEstimate;
 if(!eq||d.facing!==1)return null;
 const best=focal347.reduce((a,b)=>Math.abs(Math.log(eq/a[0]))<Math.abs(Math.log(eq/b[0]))?a:b);
 return Math.abs(eq/best[0]-1)<.16?best:null
}
function title347(d){
 const v=optical347(d),e=d?.optics?.[0]?.eqEstimate;
 return d?.facing===0?'前置':(v?v[2]+' ≈'+v[0]+'mm':'后置'+(e?' ≈'+Math.round(e)+'mm':''))
}
function available347(){
 const a=[],ids=new Set();
 for(const d of [...matrix.physical||[],...matrix.camera]){
  if(ids.has(d.id))continue;
  ids.add(d.id);a.push({d,id:d.parent||d.id,pid:d.parent&&d.parent!==d.id?d.id:'',opt:optical347(d)})
 }
 return a
}
function request347(l,z){
 if(l.focusMode==='native'||shared||l.pid)return msg('当前为固定镜头，请切至自动焦段');
 if(l===cur()&&!dual()&&cap(l).facing===1&&[.5,1,3.2,5].includes(z)){
  const real=available347().find(c=>c.pid&&c.opt?.[1]===z);
  if(real)return native347(l,real,true)
 }
 control(l,{zoom:clamp(z,...cap(l).zoom)})
}
function native347(l,c,auto=false){
 if(waiting||!c)return;
 if(cur().raw&&!c.d.raw.length&&!confirm('该镜头没有 RAW 输出，改用 JPEG？'))return;
 if(lanes.some(q=>q!==l&&(q.pid||q.id)===(c.pid||c.id)))return msg('该镜头已在使用');
 const n=make(c.id,c.pid,dual());
 const normal=l.normal||{id:l.id,pid:l.pid,zoom:l.settings.zoom??1,size:l.size,raw:l.raw,depth:!!l.depth,settings:sessionSettings350(l.settings),displayScale:l.displayScale||1};
 if(l.id!==c.id||l.pid!==c.pid)n.raw=!!(l.raw&&!dual()&&c.d.raw.length);
 if(l.id===c.id&&l.pid===c.pid)Object.assign(n,{mirror:l.mirror,mirrorOutput:l.mirror,mirrorPreview:l.mirrorPreview,settings:sessionSettings350(l.settings),size:l.size,depth:l.depth,raw:l.raw});
 Object.assign(n,{a:clone(l.a),normal,focusMode:auto?'optical':'native',fit:l.fit,x:l.x,y:l.y,offsetSensor351:l.offsetSensor351,offset350:l.offset350,diag:l.diag});
 n.settings.zoom=1;n.displayScale=1;
 remember();saveRoute350();l.worker?.terminate();lanes[which]=n;configure()
}
function auto347(l,z){
 const b=l.normal;
 if(!b){l.focusMode='normal';configure();return}
 const d=descriptor(b.id,b.pid),zoom=z??b.zoom;
 if(!d||![...d.jpeg,...d.high].includes(b.size)||b.raw&&(!d.raw.length||dual())||
    b.depth&&(!d.depth?.length||d.exclusiveDepth)||!Number.isFinite(zoom)||!b.pid&&d.zoom?.length===2&&(zoom<d.zoom[0]||zoom>d.zoom[1]))
  return msg('普通模式的原镜头、尺寸或倍率暂不可用，请在镜头面板重新选择');
 if(lanes.some(q=>q!==l&&(q.pid||q.id)===(b.pid||b.id)))return msg('原镜头正在其他路使用');
 const n=make(b.id,b.pid,dual());n.a=l.a;n.size=b.size;n.raw=!!b.raw;n.depth=!!b.depth;
 if(b.settings)n.settings=sessionSettings350(b.settings);
 n.settings.zoom=b.pid?1:zoom;
 Object.assign(n,{fit:l.fit,x:l.x,y:l.y,offsetSensor351:l.offsetSensor351,offset350:l.offset350,diag:l.diag,displayScale:b.displayScale||1});
 remember();saveRoute350();l.worker?.terminate();lanes[which]=n;configure()
}
function verifyLens347(l,m){
 const n=l.focusMode==='native'||l.focusMode==='optical',d=cap(l),same=l.pid?m.physical===l.pid:!d.physical?.length||!!m.physical;
 const geometry=m.geometry,rawIdentity=l.pid||!d.physical?.length?d:descriptor(l.id,m.physical);
 const nativeOK=same&&Number.isSafeInteger(m.frameNumber)&&m.frameNumber>=0&&
  m.focal>0&&rawIdentity?.focal?.some(f=>Math.abs(f/m.focal-1)<.04)&&
  Math.abs(m.effectiveZoom-1)<.016&&geometry?.cropWidth>0&&geometry.cropHeight>0&&
  geometry.fullActive===true&&geometry.activeWidth===geometry.cropWidth&&geometry.activeHeight===geometry.cropHeight&&
  geometry.jpegRequest===l.size;
 // A missing 3A result cannot establish native lens readiness. OFF is valid for manual and fixed controls.
 const ae=m.aeMode===0||[2,3,4].includes(m.aeState);
 const af=m.afMode===0||(d.af?.length>0&&d.af.every(v=>v===0))||[2,4].includes(m.af);
 const wb=m.wb===0||m.wb>1||m.awbLock===true||[2,3].includes(m.awbState);
 const stable=!n||ae&&af&&wb;
 if(n&&Number.isFinite(m.frameNumber)){
  if(m.frameNumber<=l.lastLensFrame348)return;
  l.lastLensFrame348=m.frameNumber
 }
 l.good347=(!n||nativeOK)&&stable?(l.good347||0)+1:0;
 l.verified347=!n||l.good347>=2;
 if(n&&!l.verified347)msg(nativeOK?'等待曝光、白平衡与对焦稳定':geometry?.fullActive===false?'回报存在裁切 · 无法确认原生视场，可返回自动焦段':'无法验证原生焦段 · 可返回自动焦段');
}
function lensUI347(l,d){
 const native=l.focusMode==='native',items=available347();
 let r=row(tray);act(r,'自动焦段',()=>auto347(l),!native);
 act(r,'原生焦段',()=>native347(l,items.find(c=>c.pid&&c.opt?.[1]===1&&c.id===l.id&&!dual())||{id:l.id,pid:l.pid,d}),native);
 if(native||l.focusMode==='optical'){
  r=row(tray);
  for(const c of items.filter(c=>c.pid||!c.d.physical?.length)){
   const b=act(r,(c.opt?c.opt[1]+'× ':'')+title347(c.d),()=>native347(l,c,!native));b.dataset.lens=c.id+'_'+c.pid
  }
  if(!native){const t=row(tray);for(const z of [2,3])act(t,z+'× 系统变焦',()=>auto347(l,z))}
  el('small',tray,null,'请求本镜头 1× · 以物理回报为准，原生视场需实拍核验')
 }
 r=row(tray);el('b',r,null,'多摄组合');act(r,'选择镜头',()=>{draft347=draft347?null:lanes.map(q=>[q.id,q.pid]);render()},!!draft347);
 if(!draft347)return;
 for(const c of items){
  const x=draft347.findIndex(q=>q[0]===c.id&&q[1]===c.pid);
  const t=row(tray);act(t,(x>=0?names347[x]+' ✓ ':'＋ ')+title347(c.d)+' · '+(c.pid?'物理 '+c.pid:'系统 '+c.id),()=>{
   if(x>=0)draft347.splice(x,1);else if(draft347.length<4)draft347.push([c.id,c.pid]);else return msg('最多四路，先移除一项');
   render()
  },x>=0);el('small',t,null,c.d.jpeg[0]+(c.pid?' · 父设备 '+c.id:''))
 }
 const ids=new Set(draft347.map(c=>c[0])),ok=draft347.length===1||ids.size===1&&draft347.every(c=>c[1])||ids.size===draft347.length&&matrix.concurrentSets?.some(a=>[...ids].every(x=>a.includes(x)));
 const b=act(row(tray),'验证组合 · '+draft347.length+' 路',()=>{const q=draft347;draft347=null;choose(q)},true);b.disabled=!ok;
 el('small',tray,null,ok?'仅候选，须通过完整配置和逐路实拍':'未公布此独立组合，或需选择同一父设备的物理流')
}
