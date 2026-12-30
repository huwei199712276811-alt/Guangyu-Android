// Only the shutter owns capture. A pointer that starts outside it can never
// complete a shutter press, including a delayed WebView compatibility click.
let shutter350=null,focusOwner350=null;
const holdMs350=()=>N()?.holdTimeout350?.()||500;
function cancel350(){
 clearTimeout(focusTimer);focus.hidden=true;focusOwner350=null;
 clearTimeout(drag?.timer);points.clear();drag=null;
 if(shutter350){clearTimeout(shutter350.timer);shutter350=null}
}
function shutterButton350(b){
 b.setAttribute('aria-busy',String(waiting));b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(!e.detail&&!e.pointerType&&!drag&&!points.size&&!shutter350)fire()};
 b.onpointerdown=e=>{
  e.stopPropagation();e.preventDefault();
  if(!e.isPrimary||e.button!==0||waiting||points.size||shutter350||!hitReady())return;
  b.setPointerCapture(e.pointerId);const s=shutter350={id:e.pointerId,b,rev:revision347};
  s.timer=setTimeout(()=>release(s),holdMs350())
 };
 function release(s){
  if(!s||s!==shutter350)return;
  cancel350();if(b.isConnected&&s.rev===revision347&&!document.hidden)fire()
 }
 const inside=e=>{const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
 b.onpointermove=e=>{if(shutter350?.id===e.pointerId&&!inside(e))cancel350()};
 b.onpointerup=e=>{if(shutter350?.id===e.pointerId)inside(e)?release(shutter350):cancel350()};
 b.onlostpointercapture=b.onpointercancel=e=>{if(shutter350?.id===e.pointerId)cancel350()}
}
function focus350(q,hold){
 if(!live()||waiting||pause347||q.rev!==revision347||!hitReady())return;
 const {x,y,i}=q,l=lanes[i],d=cap(l),s=l.settings;
 which=i;
 if(shared){render();return msg('联动流使用系统自动对焦与测光')}
 const af=!s.mf&&d.af.includes(1)&&(d.maxAf!==0||hold),ae=!s.pro&&(hold?d.aeLock:d.maxAe>0);
 if(!af&&!ae&&!(s.hold||s.lock)){render();return msg(s.mf||s.pro?'保持手动参数 · 当前无可用自动控制':'此镜头不支持该对焦或测光操作')}
 const {dst:[a,b,w,h],uv:[u,v,U,V]}=areas[i];
 const X=u+U*(l.mirrorPreview?1-(x-a)/w:(x-a)/w),Y=v+V*(y-b)/h;
 const command={focusSeq351:++seq351,eye351:false,hold:!!(hold&&af),lock:!!(hold&&ae),trigger:af,releaseAF:!!s.hold||s.fx!=null};
 if(af||ae)Object.assign(command,{fx:clamp(X),fy:clamp(Y),uvTurn:l.turn});
 control(l,command);
 const r=stage.getBoundingClientRect(),size=Math.min(46,w,h),rad=size/2;
 Object.assign(focus.style,{width:size+'px',height:size+'px',left:clamp(x,a+rad,a+w-rad)-r.left+'px',top:clamp(y,b+rad,b+h-rad)-r.top+'px'});
 clearTimeout(focusTimer);focusOwner350={l,af,hold,frame:l.meta?.frameNumber};focus.hidden=false;
 focus.dataset.state='search';focus.textContent=hold?'锁…':af?'寻焦':'测光';
 focusTimer=setTimeout(()=>{if(focus.dataset.state==='search'&&focusOwner350?.af)msg('对焦未确认 · 请重选清晰边缘');focus.hidden=true;focusOwner350=null},hold?2400:900);
 if(!hold)requestAnimationFrame(()=>{if(live()&&cur()===l&&!pause347)focus347(l,x-r.left,y-r.top)});
 render();msg((hold?'已请求锁定 ':'点按 · ')+(af?'AF ':'')+(ae?'AE ':'')+(s.mf?'保持 MF ':'')+(s.pro?'保持手动曝光':''))
}
function focusReport350(l,m){
 const f=focusOwner350;if(f?.l!==l||f.frame!=null&&m.frameNumber<=f.frame)return;
 if(f.af){
  if(m.af===4||m.af===2&&!f.hold){focus.dataset.state='ok';focus.textContent=m.af===4?'锁定':'合焦'}
  if([5,6].includes(m.af)){focus.dataset.state='fail';focus.textContent='未合焦';msg('未能合焦 · 请重选清晰边缘')}
 }else if(m.aeState===3){focus.dataset.state='ok';focus.textContent='锁 AE'}
}
function mirrors350(l,source,front){
 l.mirrorPreview=front&&!!(source.mirrorPreview??source.mirror??true);
 l.mirrorOutput=l.mirror=front&&!!(source.mirrorOutput??source.mirror??false)
}
function mirrorsPanel350(r,l){
 if(live()?cap(l).facing!==0:group?.['ABCD'[l.index]]?.geometry?.facing!==0&&!l.front)return;
 if(live())act(r,'前置取景镜像',()=>{l.mirrorPreview=!l.mirrorPreview;remember();render()},l.mirrorPreview);
 act(r,'自拍成片镜像',()=>{l.mirrorOutput=l.mirror=!l.mirror;remember();render()},l.mirror);
 el('small',r,null,(live()?'取景 '+(l.mirrorPreview?'右｜左':'左｜右')+'　':'')+'成片 '+(l.mirror?'右｜左':'左｜右')+'　原片 左｜右')
}
function rational350(x,y){
 let a=Math.round(x*1e6),b=Math.round(y*1e6),u=a,v=b;
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<=0||b<=0||Math.abs(a/b-x/y)>1e-10)return null;
 while(v)[u,v]=[v,u%v];return [a/u,b/u]
}
function crop350(l){
 if(dual()||!layout.aspect||l.fit!=='cover')return;
 const pq=layout.pq||rational350(...String(layout.ratioTitle).split(':').map(Number));if(!pq)return;
 const [P,Q]=pq,[w,h]=dims(l),k=Math.floor(Math.min(w/P,h/Q)/Math.max(1,l.displayScale||1));
 if(k<1)return;
 const W=k*P,H=k*Q;
 return [Math.round((w-W)*(l.x??.5)),Math.round((h-H)*(l.y??.5)),W,H]
}

// Intent shared across lenses. Transient UI, AF coordinates and magnifier
// never become capture settings or persisted actions.
const common350=['4:3','4:5','1:1','3:2'];
let prefs350,expanded350=false,dial350=null,rollback350=null,loupe350=false,backTimer350;
function defaults350(){return {ratios:common350,pins:['画幅','闪光灯','仪表'],buzz:true,level:true,hist:true,center:false}}
function ui350(){return prefs350??={...defaults350(),...read('ui350',{})}}
function change350(k,v){ui350()[k]=v;save('ui350',prefs350);render()}
function pulse350(){if(ui350().buzz)N()?.tick350?.()}
function rationals350(rows,select){
 const ui=ui350(),r=row(tray),keys=ui.ratios,more=row(tray);
 r.classList.add('ratios348');rows[0].before(r,more);
 for(const line of rows){
  for(const b of [...line.querySelectorAll('button')])if(keys.includes(b.textContent))r.append(b);
  line.hidden=!expanded350;line.classList.toggle('fold350',!expanded350)
 }
 act(more,expanded350?'收起画幅':'更多画幅',()=>{expanded350=!expanded350;render()},expanded350);
 if(expanded350){
  const opt=row(tray);more.after(opt);
  menu(opt,[['','固定到常用…'],...['原始','1:1','4:3','3:4','3:2','2:3','4:5','5:4','16:9','9:16','21:9','9:6','3:9','1:3','1.85:1','2.35:1','2.39:1'].map(x=>[x,(keys.includes(x)?'移除 ':'固定 ')+x])],'',x=>{
   if(!x)return;
   if(keys.includes(x)&&keys.length<=3)return msg('请先添加新画幅 · 保留 3 至 4 项');
   change350('ratios',keys.includes(x)?keys.filter(a=>a!==x):[...keys.slice(-3),x])
  },'常用画幅');
  act(opt,'默认画幅栏',()=>change350('ratios',common350))
 }
}
function pins350(bar,items,selected){
 const ui=ui350(),pins=ui.pins;
 for(const el of items){
  const key=el.dataset.field||el.ariaLabel||el.textContent;
  if(key==='闪光灯'||key==='仪表'||el.classList.contains('ratio350')||key==='网格'){
   const k=el.classList.contains('ratio350')?'画幅':key;
   if(pins.includes(k)&&!selected.includes(el))selected.push(el);
   if(!pins.includes(k)&&selected.includes(el))selected.splice(selected.indexOf(el),1)
  }
 }
 for(const [name,target] of [['曝光','[data-section="曝光与对焦"],[data-label="补偿步数"]'],['白平衡','[data-field="传感器白平衡"]'],['辅助','[data-section="辅助显示"]']]){
  if(!pins.includes(name)||shared&&name!=='辅助'||name==='白平衡'&&!cap(cur()).wb?.length)continue;
  const b=act(bar,name,()=>panel348('专业',target));selected.push(b);items.push(b)
 }
 const custom=el('details',bar);custom.className='config350';items.push(custom);el('summary',custom,null,'自定快捷栏与触感');
 const r=row(custom);
 for(const k of ['画幅','闪光灯','仪表','网格','曝光','白平衡','辅助']){
  const label=el('label',r);const t=el('input',label);t.type='checkbox';t.checked=pins.includes(k);label.append(k);
  t.onchange=()=>{ui.pins=t.checked?[...ui.pins,k]:ui.pins.filter(x=>x!==k);save('ui350',ui);pulse350()}
 }
 const a=el('label',r),t=el('input',a);t.type='checkbox';t.checked=ui.buzz;a.append('轻触反馈');
 t.onchange=()=>{ui.buzz=t.checked;save('ui350',ui);pulse350()};
 act(r,'保存布局',()=>{toolsOpen348=false;render()});act(r,'恢复默认布局',()=>{ui.pins=defaults350().pins;ui.ratios=common350;save('ui350',ui);toolsOpen348=false;render()})
}
function tune350(r,s,o,name){
 const base={'色温 K':5200,'色偏':0,'焦点 D':0,'变焦 ×':1,'补偿步数':0,'曝光 ms':7,ISO:100};
 if(!(name in base)||tab==='风格')return;
 const k=el('div',r);k.className='step350';
 const adjust=n=>{if(waiting||!s.isConnected)return;if(n===0)s.value=clamp(base[name],+s.min,+s.max);else n>0?s.stepUp():s.stepDown();s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))};
 for(const [n,label] of [[-1,'−'],[0,'复位'],[1,'＋']]){
  const b=act(k,label,()=>adjust(n));b.ariaLabel=name+(n>0?'增加一步':n<0?'减少一步':'恢复默认')
 }
 let timer;o.style.touchAction='none';o.title='长按数值复位';
 o.onpointerdown=e=>{e.preventDefault();timer=setTimeout(()=>adjust(0),holdMs350())};
 o.onpointerup=o.onpointerleave=o.onpointercancel=()=>clearTimeout(timer);
 s.onchange=()=>{if(name!=='变焦 ×')pulse350()}
}
function assists350(){
 const r=row(tray);r.dataset.section='辅助显示';const ui=ui350();
 for(const [k,n] of [['center','中心线'],['level','水平仪'],['hist','直方图显示']])act(r,n,()=>{if(k!=='center'&&!ui[k])aid=true;change350(k,!ui[k])},ui[k]&&(k==='center'||aid));
 for(const [bit,n] of [[1,'斑马纹'],[2,'峰值对焦']])act(r,n,()=>{assist^=bit;render()},assist&bit);
 if(!dual())act(r,'中央放大 2×',()=>{loupe350=!loupe350;render();msg('局部放大仅供取景 · 不改变照片')},loupe350);
 el('small',r,null,'辅助仅取景 · 斑马纹与峰值来自基础画面')
}
function hardware350(l,d,s){
 const r=row(tray);r.dataset.section='曝光与对焦';
 for(const [v,name] of [[1,'AF-S'],[4,'AF-C']])if(d.af?.includes(v)){
  act(r,name,()=>{delete s.fx;delete s.fy;control(l,{afMode:v,mf:false,hold:false,trigger:v===1});render()},!s.mf&&(s.afMode??(d.af.includes(4)?4:1))===v)
 }
 eyeButton351(r,l,d,s);
 if(s.hold||s.lock)act(r,'解除锁定',()=>{delete s.fx;delete s.fy;control(l,{hold:false,lock:false,releaseAF:true});render()});
 if(d.banding?.length&&!s.pro)menu(r,[['','跟随设备'],...d.banding.map(v=>[v,['关闭','50 Hz','60 Hz','自动'][v]])],s.banding??'',v=>{if(!v)delete s.banding;control(l,v?{banding:+v}:{})},'抗频闪');
 const value=el('small',r,'report350');value.setAttribute('aria-live','off');feedback350(l);
 if(!d.manual||!d.wbManual)el('small',r,null,[!d.manual?'未开放手动曝光':'',!d.wbManual?'未开放手动白平衡':''].filter(Boolean).join(' · '))
}
function feedback350(l){
 const v=$('report350'),m=l.meta,s=l.settings;if(!v||l!==cur())return;
 const desired=s.pro?'ISO '+s.iso+' · '+ +(s.ns/1e6).toFixed(4)+' ms':'AE '+(s.lock?'锁定':'自动');
 const requested=s.wb===0?s.kelvin||5200:'';
 const actual=m?'ISO '+(m.iso??'—')+' · '+(m.ns?+(m.ns/1e6).toFixed(4):'—')+' ms · '+(['MF','AF-S','微距','连续视频','AF-C'][m.afMode]||'焦点待确认')+' · WB '+(m.wb??'—')+(m.wb===0?' 增益 '+(m.gains??'待回报'):'')+(m.banding!=null?' · 抗频闪 '+(['关','50 Hz','60 Hz','自动'][m.banding]||'—'):''):'等待回报';
 const t='请求 '+desired+(m?.aeLocked351!=null?' · AE 回报'+(m.aeLocked351?'锁定':'未锁'):'')+(s.wb===0&&s.grayId351?(s.grayId351===physical351(l)&&s.grayId351===l.sentGray351?' · 灰卡单点参考':' · 灰卡暂停，等待镜头') :'')+(requested?' · '+requested+' K 增益估算 · 偏移 '+(s.bias||0):'')+'\n回报 '+actual;
 if(v.textContent!==t)v.textContent=t
}
function hideWheel350(){if(dial350){dial350.remove();dial350=null}}
function wheel350(rail,l){
 const items=[...rail.children].filter(b=>!b.disabled);
 if(!items.length)return;
 let chosen=null,delay,owner;
 function highlight(e){
  let min=Infinity;chosen=null;
  for(const chip of dial350?.querySelectorAll('[data-option]')||[]){
   const r=chip.getBoundingClientRect(),d=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);
   if(d<min&&d<39){chosen=chip;min=d}
   chip.classList.remove('on344')
  }
  if(chosen)chosen.classList.add('on344')
 }
 const apply=chip=>{const action=items[+chip.dataset.option];hideWheel350();if(!waiting&&l===cur()&&action.isConnected&&!action.disabled)action.perform350()};
 function up(e){
  clearTimeout(delay);
  if(!dial350||owner!==e.pointerId)return;
  highlight(e);owner=null;
  if(chosen)return apply(chosen);
  hideWheel350();
  if(e.target.closest('#zoomRail348')&&Math.abs(e.clientY-rail.getBoundingClientRect().y-rail.offsetHeight/2)<24&&e.clientX>=rail.getBoundingClientRect().left&&e.clientX<=rail.getBoundingClientRect().right&&!l.pid&&l.focusMode!=='native')panel348('镜头','[aria-label="变焦 ×"]')
 }
 function show(){
  if(!rail.isConnected||waiting||cur()!==l||pause347)return;
  hideWheel350();const pane=dial350=el('div',deck,'dial350');pane.setAttribute('role','group');pane.ariaLabel='焦段选择盘';
  const rr=rail.getBoundingClientRect(),dr=deck.getBoundingClientRect(),width=Math.min(366,dr.width-10);
  pane.style.width=width+'px';pane.style.top=Math.max(8,rr.top-dr.top-185)+'px';pane.style.left=clamp(rr.left+rr.width/2-dr.left-width/2,5,dr.width-width-5)+'px';
  const actual=l.meta;el('small',pane,null,'当前 '+lensStatus348(l)+' · '+(actual?.physical?'物理 '+actual.physical:'系统 '+l.id)+' · '+(actual?.focal??'—')+' mm');
  for(const [j,b] of items.entries()){
   const t=items.length===1?0:Math.PI*(j/(items.length-1)-.5),chip=el('button',pane,null,b.textContent);
   chip.dataset.option=j;chip.style.left=(width/2+Math.sin(t)*(width/2-30))+'px';chip.style.top=(137-89*Math.cos(t))+'px';
   chip.ariaLabel=b.textContent+' '+(b.title||'');chip.onclick=e=>{if(!e.detail)apply(chip)}
  }
  const exit=el('button',pane,null,'取消');exit.onclick=hideWheel350;exit.className='dismiss350';
  pane.onpointerdown=e=>{if(e.target===exit)return;owner=e.pointerId;pane.setPointerCapture(owner);highlight(e)};
  pane.onpointermove=e=>{if(owner===e.pointerId)highlight(e)};pane.onpointerup=up;pane.onpointercancel=hideWheel350
 }
 for(const b of items){
  const f=b.perform350=b.onclick;let held=false;
  b.onpointerdown=e=>{if(!e.isPrimary)return;owner=e.pointerId;held=false;b.setPointerCapture(owner);delay=setTimeout(()=>{held=true;show()},holdMs350())};
  b.onpointermove=e=>{if(owner===e.pointerId&&dial350)highlight(e)};
  b.onpointerup=up;b.onpointercancel=()=>{clearTimeout(delay);hideWheel350()};b.oncontextmenu=e=>e.preventDefault();
  b.onclick=e=>{if(!held||!e?.detail)f();held=false}
 }
 const b=act(rail,'⌒',show);b.ariaLabel='展开焦段拨盘';b.title='拖动选择，松手确认'
}
function mirrorBox350(i,rect,uv){
 if(!loupe350||dual()||!live())return [];
 const [x,y,w,h]=rect,r=stage.getBoundingClientRect(),size=Math.min(w*.42,h*.42,132);
 if(size<46)return [];
 const a=x+6,b=y+Math.max(5,(h-size)/2),box=el('div',stage,'loupe350',' 2×');
 box.onpointerdown=e=>{e.stopPropagation();e.preventDefault()};
 Object.assign(box.style,{left:a-r.left+'px',top:b-r.top+'px',width:size+'px',height:size+'px'});
 const u=uv[2]*size/(2*w),v=uv[3]*size/(2*h);
 return [[a/innerWidth,b/innerHeight,size/innerWidth,size/innerHeight,uv[0]+(uv[2]-u)/2,uv[1]+(uv[3]-v)/2,u,v]]
}
function saveRoute350(){
 if(hitReady()&&!waiting&&!rollback350)rollback350=clone(plan347())
}
function fallback350(reason){
 if(!rollback350||waiting||!live()||pause347)return false;
 const old=rollback350;rollback350=null;clearTimeout(backTimer350);clearTimeout(deadline);
 lanes.forEach(l=>l.worker?.terminate());lanes=old.lanes.map(o=>Object.assign(make(o.id,o.pid,old.lanes.length>1),o));
 which=old.which;tab='镜头';configure();msg(reason+' · 正在恢复之前的镜头');return true
}

// Keep one pending control packet per lane while a real pointer is dragging.
// Keyboard, accessibility, shutter and final values are flushed synchronously.
const queue350=new Map();
function flush350(l){
 const pending=queue350.get(l);if(!pending)return;
 queue350.delete(l);cancelAnimationFrame(pending.frame);
 if(pending.run===run&&session===pending.session&&lanes.includes(l)&&live()&&ready&&!pause347&&!waiting)control(l,pending.v)
}
function post350(l,v){
 const q=queue350.get(l);
 if(q){Object.assign(q.v,v);return}
 queue350.set(l,{run,session,v,frame:requestAnimationFrame(()=>flush350(l))})
}
function clearQueue350(){for(const q of queue350.values())cancelAnimationFrame(q.frame);queue350.clear()}
function sessionSettings350(s){
 const {fx,fy,trigger,uvTurn,releaseAF,focusSeq351,seq351,...settings}=s;
 return settings
}
function validCrop350(){
 if(dual()||!layout.aspect||cur()?.fit!=='cover')return true;
 return !!crop350(cur())
}
function verifySetup350(){
 if(!validCrop350()){msg('当前像素无法精确裁出此比例 · 请更改画幅或尺寸');return false}
 return true
}
function stamp350(name,delta){
 if(!Number.isFinite(delta)||delta<0)return;
 const a=times350[name]??=[];a.push(Math.round(delta*10)/10);if(a.length>64)a.shift()
}
const times350={};
let switching350,startShot350,token350=null;
