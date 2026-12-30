let matrixTicket352=0;
function clearStream352(l){
 clearTimeout(l.probe352?.timer);clearTimeout(l.trial352?.timer);
 l.lastMatrix352=l.probe352=l.trial352=l.verified352=l.report352=null
}
function matrixPanel352(l){
 if(!N()?.videoMatrix352)return;
 const r=row(tray);r.dataset.section='视频流能力';
 const b=act(r,'读取当前镜头规格',()=>{
  if(!ready||l!==cur()||pause347||l.trial352)return;
  const serial=++matrixTicket352;
  b.disabled=true;status.textContent='正在读取公开规格…';
  const timer=setTimeout(()=>{if(l.probe352?.serial===serial){l.probe352=null;b.disabled=false;status.textContent='读取超时，可重试'}},10000);
  l.probe352={serial,timer,b,status,out};N().videoMatrix352(which,serial)
 });
 const status=el('small',r,'streamStatus352','候选规格须经实测。');status.setAttribute('aria-live','polite');
 const out=el('div',r,'stream352');out.style.cssText='flex:1 0 100%;min-width:0;overflow-wrap:anywhere';
 if(l.lastMatrix352?.session===session)fillMatrix352(status,out,l.lastMatrix352)
}
function receiveMatrix352(d){
 const l=lanes[d.lane],p=l?.probe352;
 if(!p||!ready||session!==d.session||d.serial!==p.serial||d.id!==l.id||d.pid!==l.pid)return;
 clearTimeout(p.timer);l.probe352=null;p.b.disabled=false;
 if(d.matrix)l.lastMatrix352=d;
 if(p.out.isConnected&&l===cur())fillMatrix352(p.status,p.out,d)
}
function fillMatrix352(status,out,d){
 const l=lanes[d.lane],m=d.matrix,t=d.timing||[];
 out.replaceChildren();
 if(!m){status.textContent='此镜头未报告规格';return}
 status.textContent='当前取景 '+m.active+(t.length?' · '+t[4].toFixed(2)+' fps · P95 '+t[2].toFixed(1)+' ms':' · 等待帧数据');
 function line(p,text){const b=el('small',p,null,text);b.style.cssText='display:block;white-space:normal;overflow-wrap:anywhere'}
 function details(title){const b=el('details',out);el('summary',b,null,title);return b}
 if(tab==='录像'&&video352()){
  const box=details('切换取景流尺寸');
  line(box,'保留静态原片尺寸。切换后重新开流和检测。');
  for(const v of m.standard)if(v.matches.length)act(box,v.size,()=>{
   if(ready&&session===d.session&&!recording352&&cur()===l&&!l.trial352&&v.size!==m.active){l.stream352=v.size;configure()}
  },v.size===m.active);
  act(box,'恢复自动尺寸',()=>{delete l.stream352;configure()})
 }
 const active=m.standard.find(s=>s.size===m.active);
 const test=details('当前路 · 3 秒连续编码检测');
 line(test,'仅前台编码当前取景流，不录音、不保存。实际帧率以输出为准。');
 el('small',test,'trialStatus352',l.report352||'尚未检测');
 const unique=new Set();
 for(const [ri,ci,a,b] of active?.matches||[]){
  if(!(l.turn%180?b:a))continue;
  const enc=m.codecs[ci],rate=m.rates[ri][1],label=enc.name+' · '+rate+' fps';
  if(unique.has(label))continue;unique.add(label);
  const button=act(test,label,()=>{
   if(!ready||pause347||l!==cur()||session!==d.session)return;
   if(l.trial352){N().testStream352(which,l.trial352.serial,enc.name,rate);return}
   if(!confirm('前台试编码 3 秒，不保存、不录音。继续？'))return;
   const serial=++matrixTicket352;
   l.verified352=null;l.report352=$('trialStatus352').textContent='检测中 · 再点取消';
   l.trial352={serial,enc,rate,turn:l.turn,timer:setTimeout(()=>trialReport352({session:d.session,serial,lane:d.lane,error:'检测超时'}),18000)};
   N().testStream352(which,serial,enc.name,rate)
  });button.style.cssText='max-width:100%;white-space:normal;overflow-wrap:anywhere'
 }
 if(!unique.size)line(test,'暂无匹配当前方向的规格');
 for(const w of m.warnings||[])line(out,w);
 for(const e of m.codecs)line(out,e.mime+' · '+e.name+' · '+(e.hardware==null?'加速未知':e.hardware?'硬件':'软件')+' · '+e.minBps+'–'+e.maxBps+' bit/s · 声明上限 '+e.instances+' 实例');
 for(const r of m.standard){
  const q=details(r.size+' · '+r.matches.length+' 个候选');
  line(q,r.minFrameNs?'最小帧间隔 '+(r.minFrameNs/1e6).toFixed(3)+' ms':'帧间隔未知');
  q.ontoggle=()=>{
   if(!q.open||q.dataset.loaded)return;q.dataset.loaded='1';
   for(const [ri,ci,a,b] of r.matches)line(q,m.rates[ri].join('–')+' fps · '+m.codecs[ci].name+' · '+(a&&b?'横竖均可':a?'原尺寸':'仅宽高互换'))
  }
 }
 if(m.highSpeed.length){
  const q=details('高速专用会话 · 未实录');
  for(const r of m.highSpeed)line(q,r.size+' · '+r.rates.map(x=>x.join('–')).join(' / '))
 }
}
function trialReport352(d){
 const l=lanes[d.lane],p=l?.trial352;if(!p||d.session!==session||d.serial!==p.serial)return;
 clearTimeout(p.timer);l.trial352=null;
 const ok=!d.error&&d.keys>0&&d.durationUs>=2000000&&d.name===p.enc.name&&d.requested===p.rate&&l.turn===p.turn;
 if(ok){
  const [w,h]=dims(l,'preview');
  l.verified352={session,enc:p.enc,rate:p.rate,size:l.preview,turn:l.turn,bps:Math.max(p.enc.minBps,Math.min(p.enc.maxBps,Math.round(w*h*p.rate/8000)*1000))}
 }
 l.report352=ok?d.name+' · '+d.count+' 帧 · '+d.fps.toFixed(2)+' fps · '+d.bytes+' 字节 · '+d.keys+' 个关键帧':'未通过 · '+(d.error||'参数变化');
 if(l===cur()&&$('trialStatus352'))$('trialStatus352').textContent=l.report352;
 if(ok&&tab==="录像")render();msg(l.report352)
}
let activeMovie354=null,recording352='',movieMode352=false,albumSession352=null;
function video352(){return live()&&!!N()?.movie352&&(movieMode352||!!recording352)}
function movieOptions352(){
 const l=cur(),p=l?.verified352;
 return p&&p.session===session&&l.turn===p.turn&&l.preview===p.size?p:null
}
function cameraOutput354(){
 const [x,y,w,h]=bounds;let scale=Infinity;
 const outputBoxes=order().map(i=>{
  const l=lanes[i],{dst:[a,b,c,d],uv}=areas[i],[W,H]=dims(l,'preview');
  scale=Math.min(scale,W*uv[2]/c,H*uv[3]/d);
  if(!dual())scale=Math.min(scale,W/w,H/h);
  return [i,(a-x)/w,(b-y)/h,c/w,d/h,...uv,l.turn/90,+l.mirror,...(pip(i)?[layout.radius,layout.border,layout.alpha]:[0,0,1]),0,grain(l),0,revision347,0,0,0,0,0]
 });
 if(!Number.isFinite(scale)||scale<=0||Math.min(w,h)*scale<2)throw Error('有效画幅不足，请重新调整构图');
 const sourceBox=[0,0,0,1,1,0,0,1,1,lanes[0].turn/90,0,0,0,1,0,0,0,revision347,1,0,0,0,0];
 return {...recipe(),sourceBox,outputBox:outputBoxes[0],outputBoxes,w:2*Math.floor((w*scale+.00001)/2),h:2*Math.floor((h*scale+.00001)/2)}
}
function spec352(){
 if(!hitReady()||!snap347||!bounds||!areas[0])throw Error('请等待取景就绪');
 const sound=!!read('movieSound352',false);
 if(sound&&!N().audioReady352(false))throw Error('录音权限已失效，请重新授权或明确选择静音');
 const p=movieOptions352();if(!p)throw Error('请在录像面板读取规格并通过当前镜头的编码检测');
 if(p.enc.instances<lanes.length+1)throw Error('编码器声明的并行实例数不足');
 const checks=lanes.map(l=>l.verified352);
 if(lanes.some((l,i)=>{const v=checks[i];return !v||v.session!==session||v.turn!==l.turn||v.size!==l.preview||v.rate!==p.rate||v.enc.name!==p.enc.name}))throw Error('请逐路检测同一编码器和帧率');
 return {...cameraOutput354(),codec:p.enc.name,bps:Math.max(...checks.map(x=>x.bps)),fps:p.rate,sound}
}
function movieAction352(action){
 try{
  if(!recording352&&action!=='start')return;
  const data=action==='start'?spec352():{session};
  if(action==='start'){
   if(recording352||pause347||waiting||document.hidden)return;
   activeMovie354=null;recording352='starting';cancel350();movieLock352();msg('初始化录制…')
  }
  N().movie352(action,JSON.stringify(data))
 }catch(e){if(action==='start'){recording352='';tab='录像';render()}msg(e.message)}
}
function moviePanel352(l){
 livePanel354();
 const r=row(tray);r.dataset.section='录像设置';
 act(r,video352()?'切回拍照':'切换到录像',()=>{
  resetLive354();movieMode352=!video352();save('movie352',movieMode352);tab=movieMode352?'录像':'';
  if(!movieMode352&&lanes.some(v=>v.stream352)){lanes.forEach(v=>delete v.stream352);configure()}else render()
 },video352());
 const requested=!!read('movieSound352',false),sound=requested&&N().audioReady352(false);
 if(requested&&!sound)act(r,'改为静音',()=>{save('movieSound352',false);render()});
 act(r,sound?'声音开启':requested?'重新授权录音':'静音',()=>{
  if(!sound&&!N().audioReady352(true))return
  save('movieSound352',!sound);render()
 },sound);
 act(r,'录像记录',()=>{albumSession352=session;N().movieList352()});
 el('div',r,'movieList352');
 el('small',r,null,lanes.length+' 路 · 同时保存各路取景源流与当前构图的调色版。音频仅写入调色版。不含网格、片边和辅助标记。旋转或切后台结束录制。');
 if(dual()){
  el('small',r,null,'请为每一路选择相同的编码器与帧率。并发能力以实际录制为准。JPEG 抓拍需所有镜头支持，失败时可独立截帧。');
  const group=row(tray);lanes.forEach((q,i)=>act(group,'ABCD'[i]+' 路 '+(q.verified352?.session===session?'已检测':'待检测'),()=>{which=i;render()},i===which))
 }
 if(!ready)return;
 const p=movieOptions352();
 if(p){
  const box=row(tray);box.dataset.section='录制规格';
  el('small',box,null,p.enc.name+' · '+p.size+' · 目标 '+p.rate+' fps');
  const min=Math.ceil(p.enc.minBps/1000),max=Math.floor(p.enc.maxBps/1000);
  if(min<max)slider('每路码率 kbps',Math.round(p.bps/1000),min,max,1,x=>{p.bps=Math.round(x)*1000})
 }else el('small',r,null,'读取规格并展开 3 秒检测，选择实际通过的规格后按红键。');
 matrixPanel352(l)
}
function showClips352(items){
 const box=$('movieList352');if(!box||albumSession352!==session||!Array.isArray(items))return;
 box.replaceChildren();if(!items.length)el('small',box,null,'尚无录像');
 for(const item of items){
  const block=el('details',box);el('summary',block,null,new Date(item.at).toLocaleString()+' · '+item.id.slice(0,8));
  if(item.issue)el('small',block,null,item.issue);
  for(const t of item.tracks){
   const line=row(block);
   el('small',line,null,(/^[ABCD][.]mp4$/.test(t.file)?t.file[0]+' 取景源流':t.file==='render.mp4'?'调色成片':t.file)+' · '+(t.bytes/1048576).toFixed(2)+' MB');
   const stats=item.measurements?.find(x=>x.file===t.file);
   if(stats&&Number.isFinite(stats.fps))el('small',line,null,stats.frames+' 帧 · '+stats.fps.toFixed(2)+' fps · 最长间隔 '+(stats.maxFrameIntervalUs==null?'未知':(stats.maxFrameIntervalUs/1000).toFixed(1)+' ms')+' · 音频包 '+stats.audioPackets);
   if(stats?.audioPackets>0&&Number.isFinite(stats.audioEndDeltaUs)){
    el('small',line,null,'音轨末端偏差 '+(stats.audioEndDeltaUs/1000).toFixed(1)+' ms · '+(stats.hardwareAudioAnchor?'硬件时钟':'估算时钟')+' · 采集缺口 '+(stats.audioCaptureGaps||0)+' 处 · 采集期间静音补位 '+((stats.audioMissingFrames||0)/48).toFixed(1)+' ms'+(stats.nonzeroInput?'':' · 未检测到非零音频'))
    if(stats.inputRate>0&&Number.isSafeInteger(stats.inputMaxZeroFrames)&&Number.isSafeInteger(stats.inputZeroFrames)&&Number.isInteger(stats.inputPeak16)){
     const seconds=n=>(n/stats.inputRate).toFixed(3);
     el('small',line,null,'麦克风输入 · 峰值 '+stats.inputPeak16+'/32768 · 最长连续零采样 '+seconds(stats.inputMaxZeroFrames)+' 秒 · 累计 '+seconds(stats.inputZeroFrames)+' 秒（不含补位）');
    }
   }
   if(t.file.endsWith('.mp4'))act(line,'播放',()=>N().play352(item.id,t.file));
   act(line,'导出',()=>N().export(item.id,t.file))
  }
 }
}
function recordEvent352(d){
 if(d.session!==session||!recording352||d.id&&activeMovie354&&d.id!==activeMovie354)return;
 if(d.id)activeMovie354=d.id;
 const prior=recording352;recording352=d.state==='idle'?'':d.state;
 if(!recording352){for(const l of lanes){l.lastArrival=performance.now();l.stale=false}render()}else if(prior!==recording352)movieLock352();
 const t=$('recordTime352');
 if(t)t.textContent='● '+(d.timeMs/1000).toFixed(1)+' s · '+d.freeMb+' MB 可用';
 const route=$('movieRoute352');
 if(route&&d.width>0){
  const rates=Array.isArray(d.submittedRates)?d.submittedRates.filter(x=>x&&Number.isInteger(x.lane)&&x.lane>=0&&x.lane<4&&x.width>0&&x.height>0):[];
  const summary=rates.map(x=>'ABCD'[x.lane]+' '+x.width+'×'+x.height+' '+(Number.isFinite(x.fps)&&x.fps>0?x.fps.toFixed(2)+' fps':'等待帧')).join(' · ');
  route.textContent=(d.optics?'物理 '+d.optics:'系统 '+cur().id+' · 物理未知')+' · '+d.width+'×'+d.height+' · 目标 '+d.targetFps+' fps'+(d.periodNotice||'')+(d.longIntervals?' · 长间隔 '+d.longIntervals:'')+(summary?' · 已提交 '+summary:'');
 }
 msg(d.text||'')
}
function movieLock352(){
 for(const n of [stage,tray,bar,nav,$('zoomRail348')])if(n)n.inert=!!recording352;
 if(!recording352)return;
 hist.hidden=true;foot.replaceChildren();
 const shot=act(foot,'抓拍 JPEG',()=>movieAction352('jpeg'));
 const stop=act(foot,'',()=>movieAction352('stop'),false,'fire344');
 stop.classList.add('video352','stop352');stop.disabled=recording352==='saving';stop.ariaLabel='停止并保存';
 const mark=act(foot,'截帧',()=>movieAction352('frame'));
 shot.disabled=mark.disabled=recording352!=='recording';if(lanes.some(l=>l.raw||l.depth))shot.disabled=true;
 nav.replaceChildren();el('b',nav,'recordTime352',recording352==='saving'?'正在封装…':'准备录制…');
 el('small',nav,'movieRoute352').title='各路已提交帧率按最近最多 240 个传感器间隔统计，文件实际帧率见录像记录';
 const p=movieOptions352();if(p)el('span',nav,null,p.size+' · '+(read('movieSound352',false)&&N().audioReady352(false)?'有声':'静音'))
}

let liveSerial354=0,liveKey354='',liveDelay354,liveState354='off',liveText354='';
function resetLive354(){
 clearTimeout(liveDelay354);
 if(liveKey354)N()?.live354?.('');
 liveKey354='';liveSerial354++;liveState354='off';liveText354='';
}
function updateLive354(state,text){
 liveState354=state;liveText354=text;
 for(const b of deck.querySelectorAll('[data-live354]')){
  b.title=text;b.dataset.state=state;
  if(b.dataset.live354==='label')b.textContent=text
 }
 if(state!=='off')msg(text)
}
function setupLive354(){
 if(!N()?.live354||!live()||video352()||!read('live354',false)||pause347||document.hidden)return;
 if(waiting||!hitReady()||!bounds||!snap347||!ready||!areas.length)return;
 const key=JSON.stringify([session,revision347,lanes.map(l=>[l.a,l.settings,l.mirror,l.turn,l.applied346?.opt]),read('liveSound354',false)]);
 if(key===liveKey354)return;
 resetLive354();liveKey354=key;
 const serial=liveSerial354;
 updateLive354('buffer','实况缓冲中');
 liveDelay354=setTimeout(()=>{
  if(serial!==liveSerial354||!live()||video352()||pause347||document.hidden)return;
  if(!hitReady()){resetLive354();return}
  try{N().live354(JSON.stringify({...cameraOutput354(),serial,liveSound:!!read('liveSound354',false)}))}
  catch(e){updateLive354('error','实况不可用 · '+e.message)}
 },300)
}
function toggleLive354(){
 const on=!read('live354',false);resetLive354();save('live354',on);
 render();if(on)setupLive354();else msg('实况已关闭')
}
function liveShortcut354(){
 if(video352()||!N()?.live354)return;
 const on=!!read('live354',false);
 const b=act(bar,'',toggleLive354,on);b.classList.add('shortcut348');b.ariaLabel='实况照片';
 b.title=liveText354||'实况照片';b.dataset.live354='icon';b.dataset.state=liveState354;
 b.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="9" stroke-dasharray="2 1"/><circle cx="12" cy="12" r="5.5"/>'+(on?'':'<path d="M4 3l16 18"/>')+'</svg>'
}
function livePanel354(){
 if(video352()||!N()?.live354)return;
 const r=row(tray),on=!!read('live354',false),mic=!!read('liveSound354',false);
 act(r,on?'实况开启':'实况关闭',toggleLive354,on);
 act(r,mic?'关闭实况声音':'开启实况声音',()=>{
  if(!mic&&!N().audioReady352(true))return;
  resetLive354();save('liveSound354',!mic);render();setupLive354()
 },mic);
 if(on&&mic&&!N().audioReady352(false))act(r,'重新授权实况录音',()=>N().audioReady352(true));
 if(liveState354==='error')act(r,'重新缓冲',()=>{resetLive354();setupLive354()});
 el('small',r,null,liveText354||'实况只在拍照模式生效 · 前后各约 1.5 秒').dataset.live354='label'
}
