;(()=>{
__ENGINE344__
const P=__PROFILES344__,C=engine344(),N=()=>window.Camera344;
function el(tag,p,id,t){let a=document.createElement(tag);if(id)a.id=id;if(t!=null)a.textContent=t;p.append(a);return a}
const home=el('button',body32,'shot344','　相机拍摄　 ·　光屿 50');home.insertAdjacentHTML('afterbegin',icon('camera',20));$('import32').after(home);home.onclick=()=>open();
const deck=el('div',body32,'deck344');deck.hidden=true;
const row=(p,id)=>{const d=el('div',p,id);d.className='row344';return d};
const bar=row(deck),stage=el('div',deck,'stage344'),still=el('canvas',stage,'still344'),frame=el('div',stage,'frame344'),level=el('div',stage,'level344'),hist=el('canvas',stage,'hist344'),info=el('div',stage,'info344'),focus=el('div',stage,'focus344'),list=el('div',deck,'list344'),note=el('small',deck,'note344'),tray=el('div',deck,'tray344'),nav=row(deck),foot=row(deck,'foot344');
let seq=0,session=null,mode=1,channel=-1,axis='sqrt',bypass=false,lastFailure='',lastMeter=null,albumId='',scrollAlbum=0;
const guides=[el('div',frame),el('div',frame)];
const descriptor=(id,pid)=>pid?(matrix.physical||[]).find(x=>x.parent===id&&x.id===pid):matrix.camera.find(x=>x.id===id);
const confirmed=l=>!!l.fps&&(session==null||!!l.meta)&&!l.pending&&!l.stale;
const hitReady=()=>ready&&lanes.length&&lanes.every(confirmed);
focus.hidden=true;
const msg=t=>note.textContent=t;
function act(p,t,f,on=false,id){const b=el('button',p,id,t);b.classList.toggle('on344',!!on);b.onclick=async()=>{if(waiting)return;try{await f()}catch(e){msg(e.message)}};return b}
function menu(p,arr,value,f,label){const s=el('select',p);s.ariaLabel=label;for(const [k,v] of arr)s.add(new Option(v,k));s.value=value;s.onchange=()=>{if(!waiting)f(s.value)};return s}
function slider(title,v,a,b,step,f){const r=row(tray);el('span',r,null,title);const s=el('input',r),o=el('output',r);s.type='range';s.ariaLabel=title;s.min=a;s.max=b;s.step=step;s.value=v;o.textContent=s.value;s.oninput=()=>{if(!waiting){o.textContent=s.value;f(+s.value)}};return s}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('lg344.'+k))??d}catch{return d}};
const save=(k,o)=>{try{localStorage.setItem('lg344.'+k,JSON.stringify(o))}catch{msg('本机设置空间不足')}};
const fresh=()=>({strength:1,profile:0,haze:'auto',mix:1}),baseLayout=()=>({mode:'tb',split:.5,scale:.36,ratio:.75,x:.92,y:.1,swap:false,alpha:1,radius:0,border:0,aspect:0});
let page='',tab='',matrix,layout=baseLayout(),lanes=[],which=0,ready=false,waiting=false,linked=false,assist=0,grid=true,aid=true,timer=0,burst=1,left=0,run=0,group=null,shared=false,areas=[],bounds,focusTimer,deadline,raf;
const live=()=>page==='live',gallery=()=>page==='review',cur=()=>lanes[which],dual=()=>lanes.length===2;
const key=l=>l.id+'_'+l.pid,cap=l=>descriptor(l.id,l.pid),profile=l=>P[l.a.profile-1],label=l=>profile(l)?.name||'光屿中性';
function make(id,pid='',pair=false){
 let d=descriptor(id,pid),k=id+'_'+pid,old=read(k,{}),size=read(k+(pair?'pair':'single'),null);
 return {id,pid,size:[...d.jpeg,...d.high].includes(size)?size:d.jpeg[0],raw:!pair&&!!d.raw.length&&(old.raw??true),settings:old.settings||{},a:old.a||fresh(),fit:'contain',x:.5,y:.5,mirror:false}
}
function remember(){if(!live())return;save('layout',layout);for(const l of lanes){save(key(l),{a:l.a,settings:l.settings,raw:dual()?read(key(l),{}).raw:l.raw});save(key(l)+(dual()?'pair':'single'),l.size)}}
setInterval(()=>{
 if(!live()||!ready||waiting)return;
 for(const l of lanes){
  if(!l.stale&&performance.now()-l.lastArrival>Math.max(3500,(l.meta?.ns||0)/1e6+1800)){
   l.stale=true;updateLenses();$('fire344').disabled=true;msg('未收到新帧 · 请检查镜头或在镜头面板重连')
  }
 }
},1000);
function show(type){
 run++;session=null;points.clear();drag=null;bypass=false;lastMeter=null;clearTimeout(deadline);ready=false;waiting=false;left=0;
 if(live()){remember();N()?.close()}for(const l of lanes){clearTimeout(l.debounce);l.worker?.terminate()}
 lanes=[];page=type;which=0;linked=false;group=null;areas=[];shared=false;bounds=null;
 document.documentElement.classList.toggle('cam344',live());deck.hidden=!type;
 if(!type){list.replaceChildren();still.width=1;return}
 deck.classList.toggle('listing',type==='album');
 for(const p of [bar,list,nav,tray,foot])p.replaceChildren();
 stage.hidden=type==='album';list.hidden=!stage.hidden;still.hidden=live();frame.hidden=hist.hidden=level.hidden=info.hidden=focus.hidden=true;
 msg('');act(bar,'‹ 返回',()=>show(''));tab='';
}
const oldBack=window.back31;
window.back31=function(){if(!page)return oldBack?.();if(!waiting)show('');return true};
function open(){
 if(!N())return toast('相机需要安卓安装包');if(busy)return toast('请等待当前任务结束');
 show('live');layout=read('layout',baseLayout());msg('正在检查传感器与权限…');act(bar,'记录',album);act(bar,'重新连接',open);N().start()
}
function configure(){
 if(!live()||waiting)return;remember();ready=false;areas=[];clearTimeout(deadline);which=Math.min(which,lanes.length-1);
 shared=dual()&&lanes[0].id===lanes[1].id;
 session=null;lastMeter=null;seq++;hist.getContext("2d").clearRect(0,0,hist.width,hist.height);for(const l of lanes){delete l.settings.fx;delete l.settings.fy;delete l.thumb;delete l.pending;l.stale=false;l.turn=0;l.meta=null;delete l.tick;delete l.fps;l.m=null;l.serial=(l.serial||0)+1}
 render();msg('验证静态流组合…');N().configure(JSON.stringify(lanes.map(({id,pid,size,raw,depth,settings})=>({id,pid,size,raw,depth,settings}))));
 deadline=setTimeout(()=>{if(!ready&&live())msg('连接超时，请换尺寸或恢复相机')},12000)
}
function choose(pair){
 if(pair.some(([id,pid])=>!descriptor(id,pid)))return msg('系统未开放这一路物理输出');
 if(cur()?.raw&&(pair.length>1||!descriptor(...pair[0]).raw.length||read(pair[0][0]+'_'+(pair[0][1]||''),{}).raw===false)&&!confirm('此选择将使用 JPEG。确定切换？取消可保留当前 RAW。'))return;
 remember();lanes.forEach(l=>l.worker?.terminate());lanes=pair.map(([id,pid])=>make(id,pid,pair.length===2));which=0;tab='镜头';configure()}
function record(l){const {id,pid,size,turn,raw,depth,preview,settings,a,fit,x,y,mirror,m}=l;return {id,pid,size,turn,raw,depth,preview,settings,a,fit,x,y,mirror,m}}
function recipe(){return {version:344,space:'sRGB / linear RGB / OKLab / sRGB',layout,lanes:lanes.map(record)}}
function fire(){
 if(!hitReady()||waiting)return;remember();const t=run;waiting=true;left=burst;render();
 function count(s){if(t!==run||!waiting)return;if(s){msg('倒计时 '+s);setTimeout(()=>count(s-1),1000)}else send()}
 count(timer)
}
function send(){msg('保存原片中…');N().shoot(JSON.stringify(recipe()))}
function control(l,v){if(!ready||!live()||shared||waiting)return;if('zoom' in v){
 delete l.settings.fx;delete l.settings.fy;l.pending=v.zoom;l.requestedAt=performance.now();
 seq++;$('fire344').disabled=true;updateLenses()
 }Object.assign(l.settings,v);N().control(lanes.indexOf(l),JSON.stringify(l.settings));delete l.settings.trigger}
function statistic(l,data){
 const d=Uint8ClampedArray.from(atob(data),x=>x.charCodeAt(0));
 if((l.a.haze!=='lock'||!l.m)&&!waiting){
  const z=C.stats(d,96);if(l.m)for(const k of Object.keys(z))z[k]=l.m[k]*.85+z[k]*.15;l.m=z;
  const hash=[z.amount,z.low,z.high].map(x=>Math.round(x*20)).join(',');
  if(l.tick!==hash&&l.a.haze!=='off'){l.tick=hash;schedule(l)}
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
 const r=row(tray);
 menu(r,[[1,'基础取景'],[2,'风格后']],mode,x=>{mode=+x;place()},'直方图来源');
 menu(r,[[-1,'RGB + Y′'],[0,'红 R'],[1,'绿 G'],[2,'蓝 B'],[3,'亮度 Y′']],channel,x=>{channel=+x;place()},'直方图通道');
 menu(r,[['sqrt','平方根'],['linear','线性'],['log','对数']],axis,x=>{axis=x;place()},'纵轴');
 el('small',tray,null,'当前路 RGB8 等距采样 · 显示域 Y′ 709 · 上排 0 / 下排 255 剪切率。RAW 统计见支持的拍摄记录。')
}
async function finalMeter(c,ticket){
 const bins=Array.from({length:4},()=>new Float64Array(256));let n=0;
 const context=ctx2(c);
 for(let y=0;y<c.height;y+=160){
  if(run!==ticket)return;
  const pixels=context.getImageData(0,y,c.width,Math.min(160,c.height-y)).data;
  for(let i=0;i<pixels.length;i+=4){
   if(pixels[i+3]===0)continue;
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
   bins[0][r]++;bins[1][g]++;bins[2][b]++;bins[3][Math.floor((2126*r+7152*g+722*b+5000)/10000)]++;n++
  }
  await new Promise(r=>setTimeout(r,0))
 }
 if(run===ticket){
  const node=$('stillMeter345');if(!node)return;
  node.hidden=false;plot(node,{bins,n,w:c.width,h:c.height},'成片 sRGB8');node.scrollIntoView({block:'nearest'});msg(n.toLocaleString()+' 有效像素 · 编码前 · Y′ 709 · 上 0 / 下 255')
 }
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
  const tmp={...l,a:{...l.a,profile:i,grain:null}},v=params(tmp),d=context.getImageData(0,0,64,48);
  const o=identity(9);o.data=C.grid(9,v.p,v.a,v.m);applyPixels(o,d.data);
  if(l.a.lut&&l.a.mix&&l.a.strength){
   const lut=library23.find(x=>x.id===l.a.lut)?.lut;
   if(lut){let dst=d.data.slice();applyPixels(lut,dst);for(let k=0;k<dst.length;k++)d.data[k]=mix(d.data[k],dst[k],l.a.mix*l.a.strength)}
  }
  ctx2(t).putImageData(d,0,0);requestAnimationFrame(next)
 }
 requestAnimationFrame(next)
}
function thumbRail(l,edit){
 const r=cards=row(tray);r.classList.add('strip345');
 for(const [k,v] of P.entries()){
  const b=act(r,'',()=>edit({profile:k+1,grain:null},true),l.a.profile===k+1);
  const t=el('canvas',b);t.width=64;t.height=48;t.dataset.i=k+1;el('span',b,null,v.name)
 }
 r.onscroll=()=>{clearTimeout(r.refill);r.refill=setTimeout(()=>fillCards(l),65)};
 requestAnimationFrame(()=>{if(!r.isConnected)return;const sel=r.querySelector('.on344');if(sel)r.scrollLeft=sel.offsetLeft-r.clientWidth/2+40;fillCards(l)});
 const q=row(tray),hold=el('button',q,null,'按住原图');
 let origin;
 const end=()=>{if(!origin)return;bypass=false;l.bypass=origin.value;origin=null;if(live())place();else scheduleStill()};
 hold.onclick=null;hold.onpointerdown=e=>{if(waiting)return;hold.setPointerCapture(e.pointerId);origin={value:l.bypass};bypass=true;if(live())place();else{l.bypass=true;scheduleStill()}};
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=end;hold.oncontextmenu=e=>e.preventDefault();
 el('small',q,null,'色调速览 · 以大图为准')
}

function event(type,d){
 if(type==='album'){if(page==='album')drawAlbum(d);return}
 if(type==='warn'&&!deck.hidden){if(cur()?.pending){delete cur().pending;updateLenses()}return msg(d.text)}
 if(!live())return;
 if(type==='back')return show('');
 if(type==='display'&&matrix&&ready){
  matrix.rotation=d.rotation;
  for(const l of lanes){const c=cap(l);l.turn=(c.orientation+(c.facing===0?1:-1)*d.rotation+360)%360;delete l.settings.fx;delete l.settings.fy}
  place();return
 }
 if(['error','pause','failed','denied'].includes(type)){
  clearTimeout(deadline);waiting=false;left=0;if(type!=='failed')ready=false;
  lastFailure=d.text;if(lanes.length){tab='镜头';render()}msg(d.text);return
 }
 if(type==='matrix'){
  matrix=d;const c=d.camera.find(x=>x.facing===1)||d.camera[0];if(!c)return msg('没有公开的静态相机');
  lanes=[make(c.id)];tab='';configure()
 }
 if(type==='ready'){
  if(!Array.isArray(d.lanes)||d.lanes.length!==lanes.length||d.lanes.some((q,k)=>q.id!==lanes[k].id||q.pid!==lanes[k].pid))return;
  clearTimeout(deadline);session=d.session??null;matrix.rotation=d.rotation??matrix.rotation;d.lanes.forEach((v,i)=>Object.assign(lanes[i],v));ready=true;shared=d.shared;
  lanes.forEach(l=>l.lastArrival=performance.now());render();lanes.forEach(schedule);msg((shared?'逻辑双流 · 硬件自动':dual()?'并发已配置 · 等待双路画面':cur().raw?'DNG + JPEG · 取景为系统预览':'JPEG · 含系统 ISP 处理')+'　点按对焦');return
 }
 if(type==='saved'){
  if(d.complete&&--left>0){send();return}
  left=0;waiting=false;render();msg((d.complete?'已保存':'组不完整，请重拍')+' · '+d.elapsedMs+' ms '+(d.deltaMs!=null?'间隔 '+d.deltaMs.toFixed(2)+' ms':d.sync||'')+'　见拍摄记录');return
 }
 if(type==='level'){level.style.transform='rotate('+(-d.deg)+'deg)';level.style.background=Math.abs(d.deg)<1?'#98ffce':'#ffdf87';return}
 const l=lanes[d.lane];if(!l||!ready)return;
 if(type==='bins'){
  if(d.session!==session||d.rev!==seq||l!==cur()||!aid||d.mode!==(bypass?1:mode)||l.pending)return;
  lastMeter=d;hist.style.visibility='visible';plot(hist,d,('AB'[which])+(d.mode===1?' · 基础':' · 风格')+' RGB8');return
 }
 if(type==='status'){
  const old=l.meta?.geometry;l.meta=d.meta;
  if(l.pending!=null&&(Math.abs(l.pending-d.meta.effectiveZoom)<.016||performance.now()-l.requestedAt>1700)){
   if(!(Math.abs(l.pending-d.meta.effectiveZoom)<.016))msg('系统未确认所请求的倍率，请核对实际回报');delete l.pending
  }
  if(old?.cropWidth!==d.meta.geometry?.cropWidth||old?.cropHeight!==d.meta.geometry?.cropHeight)place();
  updateLenses();readout();$('fire344').disabled=waiting||!hitReady()
 }
 if(type==='meter'){if(l===cur()&&!document.documentElement.classList.contains('solid345')){
   const a=atob(d.data);let Y=0,count=0;
   for(let k=0;k<a.length;k+=124){Y+=a.charCodeAt(k)*.2126+a.charCodeAt(k+1)*.7152+a.charCodeAt(k+2)*.0722;count++}
   const lum=Y/(count*255);l.uiLight=l.uiLight==null?lum:l.uiLight*.6+lum*.4;
   for(const t of [info,hist])t.classList.toggle('bright345',l.uiLight>(t.classList.contains('bright345')?.54:.72))
  }l.lastArrival=performance.now();l.stale=false;statistic(l,d.data);l.fps=d.ms;updateLenses();$('fire344').disabled=waiting||!hitReady()}
}
function readout(){info.textContent=lanes.map((l,i)=>{
 const z=l.meta;return (i===which?'● ':'')+'AB'[i]+' '+(z?.physical?'物理 '+z.physical:'系统 '+l.id+' · 物理未知')+' · '+(z?.effectiveZoom!=null?+z.effectiveZoom.toFixed(2)+'×':'待回报')+' · '+l.size+(z?'　'+(z.focal??'–')+' mm　ƒ'+(z.aperture??'–')+'　ISO '+(z.iso??'–')+'　'+(z.ns/1e6).toFixed(1)+' ms　AF '+(z.af??'–'):'')+'\n'+label(l)+' · 去灰 '+Math.round(100*(measure(l)?.amount||0))+'%'
}).join('\n')}
function measure(l){if(l.a.haze==='off')return null;return l.a.haze==='manual'?{...(l.m||{low:.16,high:.84}),amount:l.a.hazeAmount??.5}:l.m}
function grain(l){return (l.a.grain??profile(l)?.grain??0)*l.a.strength}
function params(l){return {a:l.a,m:measure(l),p:profile(l)||(l.a.tune?{...P[0],ev:0,contrast:1,shoulder:0,toe:0,sat:1,warm:0,tint:0,greenHue:0,blueHue:0,redHue:0}:null)}}
function table(l,d){
 const o=identity(33);o.name=label(l);o.data=d;
 if(l.a.lut&&l.a.strength&&l.a.mix){
  const src=library23.find(x=>x.id===l.a.lut)?.lut;if(!src)throw Error('请恢复色表或在风格中取消附加 CUBE');
  let v=[0,0,0];for(let i=0;i<d.length;i+=3){evalLut(src,d[i],d[i+1],d[i+2],v);for(let j=0;j<3;j++)d[i+j]=mix(d[i+j],clamp(v[j]),l.a.mix*l.a.strength)}
 }
 return o
}
function lut(l){const {a,m,p}=params(l);return table(l,C.grid(33,p,a,m))}
function schedule(l){
 if(!live()){scheduleStill();return}
 clearTimeout(l.debounce);const ticket=l.serial=(l.serial||0)+1;
 l.debounce=setTimeout(()=>{
  if(!ready||!lanes.includes(l)||!live())return;
  if(!l.worker){
   const u=URL.createObjectURL(new Blob([engine344.toString(),'\nconst C=engine344();onmessage=e=>{const {p,a,m,t}=e.data,d=C.grid(33,p,a,m);postMessage({d,t},[d.buffer])}'],{type:'text/javascript'}));
   l.worker=new Worker(u);URL.revokeObjectURL(u);
   l.worker.onerror=()=>{l.worker?.terminate();l.worker=null;msg('色彩线程异常，重新选择风格')};
   l.worker.onmessage=e=>{
    if(e.data.t!==l.serial||!live()||!ready||!lanes.includes(l))return;
    try{let d=table(l,e.data.d).data,b=new Uint8Array(33**3*4);
     for(let i=0,j=0;i<d.length;i+=3){b[j++]=Math.round(d[i]*255);b[j++]=Math.round(d[i+1]*255);b[j++]=Math.round(d[i+2]*255);b[j++]=255}
     let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));N().grade(lanes.indexOf(l),btoa(s))
    }catch(x){msg(x.message)}
   }
  }
  l.worker.postMessage({...params(l),t:ticket})
 },55)
}
function hardware(){
 const l=cur(),d=cap(l),s=l.settings;
 let r=row(tray);
 if(shared){el('small',tray,null,'物理流共用自动控制。色彩可以分别设置。');return}
 act(r,'恢复自动',()=>{l.settings={};control(l,{});render()});
 if(d.manual&&d.iso.length&&d.time.length)act(r,s.pro?'手动曝光':'自动曝光',()=>{control(l,{pro:!s.pro,lock:false,iso:s.iso||l.meta?.iso||100,ns:s.ns||l.meta?.ns||10000000,flash:'off'});render()},s.pro);
 if(d.aeLock&&!s.pro)act(r,'锁 AE',()=>{control(l,{lock:!s.lock});render()},s.lock);
 if(d.af.includes(1))act(r,'锁 AF',()=>{delete s.fx;delete s.fy;control(l,{hold:!s.hold,trigger:!s.hold,mf:false});render()},s.hold);
 if(d.focus&&d.af.includes(0))act(r,'手动对焦',()=>{control(l,{mf:!s.mf,hold:false});render()},s.mf);
 if(s.pro){
  slider('ISO',s.iso,...d.iso,1,x=>control(l,{iso:x}));
  const t=slider('曝光 ms',Math.log10(s.ns),...d.time.map(Math.log10),.001,x=>{control(l,{ns:Math.round(10**x)});t.nextSibling.textContent=(10**x/1e6).toPrecision(4)});
  t.nextSibling.textContent=(s.ns/1e6).toPrecision(4)
 }else if(d.ev[1]>d.ev[0])slider('补偿步数',s.ev||0,...d.ev,1,x=>{control(l,{ev:x});msg((x*d.step).toFixed(2)+' EV')});
 if(s.mf)slider('焦点 D',s.diopter||0,0,d.focus,.01,x=>control(l,{diopter:x}));
 if(!l.pid&&d.zoom[1]>d.zoom[0]){
  slider('变焦 ×',s.zoom||1,...d.zoom,.01,x=>control(l,{zoom:x}));
  zoomButtons(l,d);
  el('small',tray,null,'系统变焦可能包含数字裁切。活动镜头以左上角回报为准。')
 }
 r=row(tray);
 if(d.wb.length)menu(r,d.wb.filter(x=>x||d.wbManual).map(x=>[x,['手动白平衡','自动白平衡','白炽','荧光','暖荧光','日光','多云','暮光','阴影'][x]||'WB '+x]),s.wb??1,x=>{control(l,{wb:+x});render()},'传感器白平衡');
 if(d.apertures.length>1)menu(r,[['','光圈自动'],...d.apertures.map(x=>[x,'ƒ '+x])],s.f??'',x=>{if(!x)delete s.f;control(l,x?{f:+x}:{})},'镜头光圈');
 if(d.ois.length>1)menu(r,d.ois.map(x=>[x,x?'防抖开':'防抖关']),s.ois??'',x=>control(l,{ois:+x}),'光学防抖');
 if(s.wb===0){slider('色温 K',s.kelvin||5200,2000,10000,50,x=>control(l,{kelvin:x}));slider('色偏',s.bias||0,-60,60,1,x=>control(l,{bias:x}));el('small',tray,null,'色温换算采用近似增益，待镜头灰卡校准')}
}
function updateLenses(){
 const l=cur();
 const pair=tray.querySelector('[data-pair]');
 if(pair){const ok=!!hitReady();pair.classList.toggle('on344',ok);pair.setAttribute('aria-pressed',String(ok))}

 for(const b of tray.querySelectorAll('[data-zoom],[data-lens]')){
  const ok=ready&&confirmed(l)&&(b.dataset.lens!=null?b.dataset.lens===key(l):Math.abs(l.meta?.effectiveZoom-Number(b.dataset.zoom))<.016);
  b.classList.toggle('on344',ok);b.setAttribute('aria-pressed',String(ok))
 }
 const d=$('actual345');if(d)d.textContent='请求 '+(l.settings.zoom??1)+'×  /  '+(l.pending?'等待回报':l.meta?.effectiveZoom!=null?'实际 '+ +l.meta.effectiveZoom.toFixed(2)+'×':'实际未知')+'   ·   2× 为系统变焦或裁切';
}
function zoomButtons(l,d){
 const r=row(tray);r.classList.add('zoom345');
 for(const z of [.5,1,2,3,3.2,5]){
  const b=act(r,z+'×',()=>{control(l,{zoom:z});let input=tray.querySelector('[aria-label="变焦 ×"]');if(input){input.value=z;input.nextSibling.textContent=z}});
  b.dataset.zoom=z;b.disabled=!ready||shared||!!l.pid||z<d.zoom[0]||z>d.zoom[1]
 }
 el('small',tray,'actual345');updateLenses()
}
function diagnose(){
 return JSON.stringify({build:'3.4.5 / 34500 · frame345',matrix,ready,session,lastFailure,selected:recipe(),results:lanes.map(l=>l.meta),meter:lastMeter&&{...lastMeter,bins:undefined}},null,2)
}
function lenses(){
 const l=cur(),d=cap(l);let r=row(tray);el('b',r,null,'单摄');
 matrix.camera.forEach(c=>{const b=act(r,(c.facing===0?'前':'后')+c.id+' · '+c.focal.map(f=>+f.toFixed(1)).join('/')+' mm',()=>choose([[c.id]]));if(!dual())b.dataset.lens=c.id+'_'});
 if(!dual()&&!l.pid){zoomButtons(l,d);if(d.zoom[1]>d.zoom[0])slider('变焦 ×',l.settings.zoom??1,...d.zoom,.01,x=>control(l,{zoom:x}))}
 if(matrix.physical?.length){
  r=row(tray);el('b',r,null,'物理候选');
  for(const c of matrix.physical){const eq=c.optics?.[0]?.eqEstimate;const b=act(r,c.parent+' / '+c.id+' · '+c.focal.join('/')+' mm'+(eq?' ≈ 等效 '+Math.round(eq)+' mm':''),()=>choose([[c.parent,c.id]]));if(!dual())b.dataset.lens=c.parent+'_'+c.id}
 }
 updateLenses();
 r=row(tray);el('b',r,null,'双摄候选');let count=0;
 for(const [a,b] of matrix.pairs){const b0=act(r,a+' + '+b,()=>choose([[a],[b]]));if(dual()&&a===lanes[0].id&&b===lanes[1].id)b0.dataset.pair='true';count++}
 for(const c of matrix.camera)for(const a of c.physical)for(const b of c.physical)if(a<b&&descriptor(c.id,a)&&descriptor(c.id,b)){
  const b0=act(r,c.id+' 下 '+a+' + '+b,()=>choose([[c.id,a],[c.id,b]]));if(shared&&c.id===l.id&&a===lanes[0].pid&&b===lanes[1].pid)b0.dataset.pair='true';count++}
 updateLenses();if(!count)el('small',tray,null,'未发现双摄组合');
 r=row(tray);el('span',r,null,'静态尺寸');
 menu(r,[...new Set([...d.jpeg,...d.high])].map(x=>[x,x+(d.high.includes(x)?' 慢速':'')]),l.size,x=>{l.size=x;configure()},'JPEG 尺寸');
 act(r,'重连',configure);
 if(!dual()&&d.raw.length)act(r,'RAW + JPEG',()=>{l.raw=!l.raw;l.depth=false;configure()},l.raw);
 if(!dual()&&!l.pid&&d.depth?.length&&d.exclusiveDepth===false)act(r,'深度图',()=>{if(l.raw&&!confirm('深度图仅支持 JPEG，取消保留 RAW。'))return;l.depth=!l.depth;l.raw=false;configure()},l.depth);
 el('small',tray,null,(dual()?'双摄仅 JPEG，候选须通过会话与双路实拍。失败可改小 A 或 B 的尺寸再重连。':d.raw.length?'RAW '+d.raw[0]+'，若配置失败可关闭 RAW。':'系统未提供 RAW。')+(l.depth?'请求 DEPTH16 · 空间配准待验证。':'未采集深度图。'));
 const more=el('details',tray);el('summary',more,null,'镜头能力与会话记录　'+matrix.model);act(more,'复制诊断',()=>N().copyCameraInfo(diagnose()));const log=el('small',more);more.ontoggle=()=>{if(more.open)log.textContent=diagnose()};log.style.cssText='white-space:pre-wrap;user-select:text;overflow-wrap:anywhere';
}
function change(){if(live()){place();remember()}else scheduleStill()}
function layoutTools(){
 let r=row(tray),l=cur();
 const set=x=>{if(!Number.isFinite(x)||x<=0)return msg('请输入正数宽高');layout.aspect=x;render()};
 act(r,'原始',()=>{layout.aspect=0;render()},!layout.aspect);
 for(const a of ['1:1','3:4','4:3','4:5','5:4','2:3','3:2','9:6','9:16','16:9','21:9','3:9','1:3']){let [x,y]=a.split(':');act(r,a,()=>set(x/y),layout.aspect===x/y)}
 r=row(tray);
 const number=v=>{let n=el('input',r);n.type='number';n.min=0;n.step='any';n.value=v;return n};
 const w=number(+aspect().toFixed(5));el('b',r,null,'∶');const h=number(1);act(r,'应用',()=>set(+w.value/+h.value));act(r,'互换',()=>set(1/aspect()));
 act(r,'存模板',()=>{save('template',layout);render();msg('已保存当前画幅和布局')});if(read('template',null))act(r,'读取模板',()=>{layout=read('template',baseLayout());render()});
 r=row(tray);for(let [k,v] of [['contain','完整留边'],['cover','裁满画框']])act(r,v,()=>{l.fit=k;render()},l.fit===k);
 const mirror=act(r,'镜像',()=>{l.mirror=!l.mirror;render();msg('仅前摄构图镜像，原片不翻转')},l.mirror);mirror.disabled=live()&&cap(l).facing!==0||gallery()&&group['AB'[l.index]]?.geometry?.facing===1;act(r,'居中',()=>{l.x=l.y=.5;change()});
 if(l.fit==='cover')for(let k of ['x','y'])slider(k==='x'?'水平位置':'垂直位置',l[k],0,1,.001,x=>{l[k]=x;change()});
 if(dual()){
  r=row(tray);for(let [k,v] of [['tb','上下'],['lr','左右'],['pip','画中画'],['separate','独立双图']])act(r,v,()=>{layout.mode=k;render()},layout.mode===k);
  act(r,'主副交换',()=>{layout.swap=!layout.swap;render()});
  if(layout.mode==='pip'){
   for(let [k,name,a,b] of [['scale','缩放',.05,1],['ratio','宽高比',.1,6],['x','横向',0,1],['y','纵向',0,1],['alpha','不透明度',0,1],['radius','圆角',0,.5],['border','边线',0,.1]])slider(name,layout[k],a,b,.005,x=>{layout[k]=x;change()})
  }else{
   r=row(tray);for(const v of ['1:1','1:2','2:1','1:3','3:1'])act(r,v,()=>{const [a,b]=v.split(':').map(Number);layout.split=a/(a+b);render()});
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
 if(a.profile)act(r,fav.includes(a.profile)?'★':'☆',()=>{save('faves',fav.includes(a.profile)?fav.filter(x=>x!==a.profile):[...fav,a.profile]);render()},fav.includes(a.profile));
 if(dual())act(r,'联动',()=>{linked=!linked;edit({},true)},linked);
 thumbRail(l,edit);
 slider('风格浓度',a.strength,0,1,.01,v=>edit({strength:v}));
 r=row(tray);el('b',r,null,'去灰');for(const [k,v] of [['auto','自动'],['lock','锁定'],['off','关闭'],['manual','手动']])act(r,v,()=>edit({haze:k},true),a.haze===k);
 if(a.haze==='manual')slider('去灰量',a.hazeAmount??.5,0,1,.01,x=>edit({hazeAmount:x}));
 r=row(tray);act(r,'保存配方',()=>{save('custom',a);render();msg('已保存自定义配方')});
 if(read('custom',null))act(r,'读取配方',()=>{l.a=read('custom',fresh());if(linked)lanes.forEach(q=>q.a=clone(l.a));lanes.forEach(schedule);render()});
 act(r,'导出 CUBE',()=>download(new Blob([cubeText(lut(l))],{type:'text/plain'}),'LG-'+label(l)+'.cube'));
 r=row(tray);menu(r,[['','不附加 CUBE'],...library23.map(x=>[x.id,x.name])],a.lut||'',x=>edit({lut:library23.find(z=>String(z.id)===x)?.id},true),'附加色表');
 if(a.lut)slider('色表浓度',a.mix,0,1,.01,v=>edit({mix:v}));
 const entries=[['ev','创意曝光',2],['contrast','反差',.45],['shadow','阴影',.48],['light','高光',.48],['curve','中间调',.42],['black','黑位',.15],['white','白位',.15],['warm','暖色',.08],['tint','色偏',.08],['sat','饱和度',.8],['vibrance','自然饱和',.6],['skin','肤色保护',1,0,1],['red','红相',45],['green','绿相',45],['blue','蓝相',45],['rSat','红彩度',.8],['gSat','绿彩度',.8],['bSat','蓝彩度',.8],['sw','阴影暖',.06],['st','阴影偏',.06],['mw','中调暖',.06],['mt','中调偏',.06],['hw','高光暖',.06],['ht','高光偏',.06],['grain','颗粒',.3,0,profile(l)?.grain],['halo','晕光',100,0],['texture','质感',100,0]];
 for(let [k,n,m,min=-m,v=0] of entries)slider(n,a[k]??v,min,m,m>3?1:.001,x=>edit({[k]:x,tune:true}));
 r=row(tray);for(const [k,v] of [['develop','冲洗近似'],['paper','相纸近似']])act(r,v,()=>edit({[k]:!a[k],tune:true},true),a[k]);
 el('small',tray,null,'sRGB · 颗粒、晕光和质感在成片计算，不写入 CUBE。浓度归零保留中性去灰。')
}
function render(){
 const l=cur();if(!l)return;
 const scroll=tray.scrollTop;for(const p of [bar,nav,foot,tray])p.replaceChildren();
 act(bar,'‹ 返回',gallery()?album:()=>show(''));
 if(live()){
  const d=cap(l);
  if(!ready)act(bar,'恢复',open,true);
  if(d.flash&&!shared)menu(bar,[['off','闪光关'],['torch','常亮'],...(l.settings.pro?[]:[...(d.ae?.includes(2)?[['auto','自动闪']]:[]),...(d.ae?.includes(3)?[['on','闪光开']]:[])])],l.settings.flash||'off',v=>control(l,{flash:v}),'闪光灯');
  act(bar,l.size+(l.raw?' RAW':''),()=>toggle('镜头'));
  act(bar,'网格',()=>{grid=!grid;render()},grid);act(bar,'仪表',()=>{aid=!aid;render()},aid);
  menu(bar,[[0,'辅助关'],[1,'斑马纹'],[2,'峰值'],[3,'两者']],assist,x=>{assist=+x;place()},'取景辅助');
  menu(bar,[[0,'即时'],[3,'3 秒'],[10,'10 秒']],timer,x=>timer=+x,'定时');
  menu(bar,[[1,'单张'],[3,'连拍 3']],burst,x=>burst=+x,'连拍')
 }else el('b',bar,null,gallery()?'拍摄记录　/　重新构图':'光屿 50　/　原片试色');
 if(dual())for(let i=0;i<2;i++)act(nav,'AB'[i],()=>{which=i;render()},which===i);
 const tabs=live()?['镜头','专业','画幅','风格']:gallery()?['输出','画幅','风格']:['风格'];
 function toggle(t){if(tab==='画幅')msg(live()?'点按有效画面设置对焦':'独立原片保持不变');tab=tab===t?'':t;render();tray.scrollTop=0}
 for(const t of tabs)act(nav,t==='镜头'?'镜头 · 双摄':t,()=>toggle(t),tab===t);
 if(tab==='专业'){hardware();instrument()}if(tab==='镜头'){lenses();instrument()}if(tab==='风格')creative();if(tab==='画幅')layoutTools();if(tab==='输出')outputTools();
 tray.scrollTop=scroll;tray.hidden=!tab;
 if(live()){
  act(foot,'拍摄记录',album);const b=act(foot,'',fire,false,'fire344');b.ariaLabel='拍照';b.disabled=!hitReady()||waiting;
  act(foot,tab?'收起参数':'专业',()=>toggle(tab||'专业'));
  frame.hidden=!ready;frame.classList.toggle('grid344',grid);hist.hidden=level.hidden=!aid||!ready;info.hidden=!ready;
  readout();place()
 }else{
  if(gallery()){act(foot,'继续拍摄',open);act(foot,dual()&&layout.mode==='separate'?'分别加入素材':'放入主画布',()=>commit(),true)}
  else{act(foot,'查看原片',()=>{l.bypass=!l.bypass;render()},l.bypass);act(foot,'新建调色图层',()=>commit(),true)}
  scheduleStill()
 }
 if(waiting)deck.querySelectorAll('button,select,input').forEach(b=>b.disabled=true)
}
function dims(l,k='size'){if(l.width)return [l.width,l.height];const d=l[k].split('x').map(Number);return l.turn%180?d.reverse():d}
const pip=i=>dual()&&layout.mode==='pip'&&i===+!layout.swap;
const order=()=>dual()?(layout.swap?[1,0]:[0,1]):[0];
function aspect(){if(layout.aspect)return layout.aspect;let [w,h]=dims(lanes[dual()?+layout.swap:0]);return w/h}
function geo(w,h,dx=0,dy=0,preview=false){
 const boxes=dual()?C.boxes(layout,w,h):[[0,0,w,h]];
 return lanes.map((l,i)=>{
  let [W,H]=dims(l),g=C.geo(l,W,H,boxes[i]);g.dst[0]+=dx;g.dst[1]+=dy;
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
    g.dst[k]+=g.dst[k+2]*(l.mirror&&!k?1-f-n:f);g.dst[k+2]*=n;
    g.uv[k]=(start-(1-p[k])/2)/p[k];g.uv[k+2]=Math.max(0,(end-start)/p[k])
   }
  }
  return g
 })
}
function place(){
 if(!live()||!ready)return;const {left,top,width,height}=stage.getBoundingClientRect(),r=aspect();
 let w=Math.min(width,height*r),h=w/r,x=left+(width-w)/2,y=top+(height-h)/2;
 if(w<1||h<1){msg('画幅小于一个预览像素，请调整比例');N().layout('[]');return}
 bounds=[x,y,w,h];Object.assign(frame.style,{left:x-left+'px',top:y-top+'px',width:w+'px',height:h+'px'});
 areas=geo(w,h,x,y,true);seq++;lastMeter=null;hist.style.visibility='hidden';
 hist.getContext('2d').clearRect(0,0,hist.width,hist.height);
 frame.classList.remove('grid344');
 guides.forEach((v,i)=>{
  v.hidden=!areas[i]||!grid;if(v.hidden)return;
  let [u,t,b,c]=areas[i].dst;v.className='grid345';Object.assign(v.style,{left:u-x+'px',top:t-y+'px',width:b+'px',height:c+'px',borderRadius:pip(i)?layout.radius*Math.min(b,c)+'px':'0'})
 });
 let [gx,gy,gw,gh]=areas[which].dst;
 Object.assign(level.style,{left:gx-left+gw*.4+'px',top:gy-top+gh*.5+'px',width:gw*.2+'px'});
 N().layout(JSON.stringify(order().map(i=>{const l=lanes[i],{dst:[a,b,c,d],uv}=areas[i];
  return [i,a/innerWidth,b/innerHeight,c/innerWidth,d/innerHeight,...uv,l.turn/90,+l.mirror,...(pip(i)?[layout.radius,layout.border,layout.alpha]:[0,0,1]),assist,grain(l),aid&&i===which&&c>0&&d>0?(bypass?1:mode):0,seq,+bypass]
 })));
 if(tab==='画幅')msg('有效构图约 '+outputSize().join(' × ')+' px · 原片完整保留')
}
const points=new Map();let drag=null;
stage.onpointerdown=e=>{
 if(waiting||!bounds||page==='style'||live()&&!ready)return;
 let x=e.clientX,y=e.clientY;stage.setPointerCapture(e.pointerId);points.set(e.pointerId,[x,y]);
 if(points.size>1){if(drag&&pip(drag.i)){drag.dist=Math.max(1,Math.hypot(drag.x-x,drag.y-y));drag.scale=layout.scale;drag.moved=true}return}
 const [a,b,w,h]=bounds,i=order().reverse().find(k=>{const [u,v,r,t]=areas[k].dst;if(!(r>0&&t>0&&x>=u&&x<=u+r&&y>=v&&y<=v+t))return false;
 if(!pip(k))return true;const radius=layout.radius*Math.min(r,t);return layout.alpha>0&&Math.hypot(Math.max(0,Math.abs(x-u-r/2)-r/2+radius),Math.max(0,Math.abs(y-v-t/2)-t/2+radius))<=radius});
 const lr=layout.mode==='lr',split=dual()&&layout.mode!=='pip'&&Math.abs((lr?x-a:y-b)-layout.split*(lr?w:h))<17;
 if(i==null&&!split)return;
 drag={x,y,empty:i==null,i:i??which,split,lr,px:layout.x,py:layout.y,lx:lanes[i]?.x,ly:lanes[i]?.y}
};
stage.onpointermove=e=>{
 if(!drag||!points.has(e.pointerId)||waiting)return;
 const x=e.clientX,y=e.clientY,q=drag,[a,b,w,h]=bounds,dx=x-q.x,dy=y-q.y,l=lanes[q.i];
 points.set(e.pointerId,[x,y]);if(!q.moved&&Math.hypot(dx,dy)<5)return;q.moved=true;
 if(q.dist&&points.size===2){let [u,v]=[...points.values()];layout.scale=clamp(q.scale*Math.hypot(u[0]-v[0],u[1]-v[1])/q.dist,.05,1)}
 else if(q.split)layout.split=clamp(q.lr?(x-a)/w:(y-b)/h,.05,.95);
 else if(pip(q.i)){const box=C.boxes(layout,w,h)[q.i],snap=t=>t<.035?0:t>.965?1:t;layout.x=snap(q.px+dx/Math.max(1,w-box[2]));layout.y=snap(q.py+dy/Math.max(1,h-box[3]))}
 else if(l.fit==='cover'){
  let {dst,uv}=areas[q.i];l.x=clamp(q.lx-dx*uv[2]/(dst[2]*Math.max(.001,1-uv[2])));l.y=clamp(q.ly-dy*uv[3]/(dst[3]*Math.max(.001,1-uv[3])))
 }else return;
 if(live())place();else scheduleStill()
};
stage.onpointercancel=()=>{points.clear();drag=null};
stage.onpointerup=e=>{
 points.delete(e.pointerId);if(!drag||waiting)return;
 let {x,y,i,moved,empty}=drag;drag=null;if(!moved&&empty)return;if(moved){remember();render();return}
 which=i;let l=cur();
 if(live()&&!shared&&cap(l).af.includes(1)&&confirmed(l)&&cap(l).maxAf!==0){
  const {dst:[a,b,w,h],uv:[u,v,s,t]}=areas[i];
  let X=u+s*(l.mirror?1-(x-a)/w:(x-a)/w),Y=v+t*(y-b)/h;
  control(l,{fx:X,fy:Y,uvTurn:l.turn,trigger:true,mf:false});
  const r=stage.getBoundingClientRect();const size=Math.min(46,w,h),rad=size/2;focus.style.width=focus.style.height=size+'px';focus.style.left=clamp(x,a+rad,a+w-rad)-r.left+'px';focus.style.top=clamp(y,b+rad,b+h-rad)-r.top+'px';focus.hidden=false;clearTimeout(focusTimer);focusTimer=setTimeout(()=>focus.hidden=true,900)
 }
 render()
};
new ResizeObserver(()=>{if(deck.hidden||!lanes.length)return;if(live())place();else scheduleStill()}).observe(stage);
window.addEventListener('orientationchange',()=>requestAnimationFrame(()=>{if(live()&&ready)place()}));
function outputSize(){
 const r=aspect(),w=10000,h=w/r,g=geo(w,h);
 let scale=Math.min(...g.map(({dst,uv},i)=>dims(lanes[i])[0]*uv[2]/dst[2]));
 return [Math.floor(w*scale+1e-6),Math.floor(h*scale+1e-6)]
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
   const {width,height,top,left}=stage.getBoundingClientRect(),r=aspect(),w=Math.min(width,height*r),h=w/r;
   if(w<1||h<1)return msg('当前比例太窄，无法预览');
   bounds=[left+(width-w)/2,top+(height-h)/2,w,h];areas=geo(w,h,bounds[0],bounds[1]);
   still.width=Math.max(1,Math.round(w*1.5));still.height=Math.max(1,Math.round(h*1.5));
   const g=ctx2(still);g.fillStyle='#07080a';g.fillRect(0,0,still.width,still.height);
   let pos=geo(still.width,still.height);
   for(const i of order()){
    const l=lanes[i],k=JSON.stringify([l.a,l.bypass]);
    if(l.cache!==k){
     const im=new ImageData(l.small.data.slice(),l.small.width,l.small.height);
     if(!l.bypass){
      applyPixels(lut(l),im.data);const v=spatial(l).v;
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
function drawAlbum(items){
 list.replaceChildren();if(!items.length)el('small',list,null,'尚无拍摄记录');
 if(!items.some(x=>x.id===albumId))albumId=items[0].id;
 const hero=el('div',list,'hero345'),main=el('img',hero),date=el('b',hero);
 main.alt='当前拍摄预览';main.onerror=()=>{main.hidden=true;date.textContent='无可用 JPEG，点记录查看原片'};
 const strip=row(hero);strip.classList.add('strip345');
 function select(item,i){albumId=item.id;date.textContent=new Date(item.time).toLocaleString()+'   /   '+'AB'[i];main.hidden=false;main.src=url(item.id,'AB'[i]+'.jpg');
  if(!document.documentElement.classList.contains('still345'))main.animate?.([{opacity:.5},{opacity:1}],{duration:170});
  main.onclick=()=>review(item.id).catch(e=>msg(e.message));
  for(let b of strip.children)b.classList.toggle('on344',b.dataset.asset===item.id+i);
  strip.querySelector('.on344')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 let day='';
 for(const item of items){
  for(let i=0;i<item.count;i++){
   const b=act(strip,'',()=>select(item,i));b.dataset.asset=item.id+i;
   let thumb=el('img',b);thumb.loading='lazy';thumb.alt='AB'[i];thumb.src=url(item.id,'AB'[i]+'.thumb.jpg');thumb.onerror=()=>{thumb.onerror=null;thumb.src=url(item.id,'AB'[i]+'.jpg')}
  }
  const k=new Date(item.time).toLocaleDateString();if(day!==k)el('h4',list,null,day=k);
  const d=el('div',list);el('b',d,null,new Date(item.time).toLocaleString()+' · '+(item.count===2?'双摄':'单摄')+(item.complete?'':' · 不完整'));
  const r=row(d);for(let i=0;i<item.count;i++){let im=el('img',r);im.loading='lazy';im.alt='AB'[i];im.src=url(item.id,im.alt+'.thumb.jpg');im.onerror=()=>{im.onerror=()=>im.remove();im.src=url(item.id,im.alt+'.jpg')};im.onclick=()=>N().export(item.id,im.alt+'.jpg')}
  act(d,'查看与编辑',()=>review(item.id),true);act(d,'导出记录',()=>N().export(item.id,'meta.json'))
 }
 select(items.find(a=>a.id===albumId),0);list.scrollTop=scrollAlbum
}
let reviewToken=0;
async function review(id){
 albumId=id;scrollAlbum=list.scrollTop;const generation=++reviewToken;
 const ticket=run;msg('正在读取独立原片…');const data=await get(id,'meta.json'),loaded=[];
 for(let i=0;i<data.count;i++){
  const m=data['AB'[i]],raw=data['raw'+i];if(!m&&!raw)continue;
  const l=data.recipe.lanes[i];l.index=i;
  if(m)l.jpg=await get(id,m.jpeg);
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
  if(l.a.haze!=='lock')l.m=C.stats(l.small.data,l.small.width);
  loaded.push(l)
 }
 if(ticket!==run||generation!==reviewToken)return;if(!loaded.length)throw Error('没有可用原片');
 show('review');group=data;lanes=loaded;layout=data.recipe.layout;tab='输出';render();
 msg([data.complete?'已保存':'组不完整，仅显示可用照片',data.sync,data.deltaMs==null?'':data.deltaMs.toFixed(2)+' ms',...lanes.map(l=>l.issue)].filter(Boolean).join(' · '))
}
function outputTools(){
 const l=cur(),k='AB'[l.index],id=group.captureGroupId,r=row(tray);
 el('small',tray,null,k+' · '+l.width+' × '+l.height+' · '+(l.rgb?'DNG 解码到 sRGB':'系统 JPEG')+' · '+group.elapsedMs+' ms');
 if(l.jpg)act(r,'导出 '+k+' 原片',()=>N().export(id,k+'.jpg'));
 if(group['raw'+l.index])act(r,'导出 DNG',()=>N().export(id,k+'.dng'));
 if(group['depth'+l.index]?.file)act(r,'导出深度',()=>N().export(id,group['depth'+l.index].file));
 act(r,'直接编辑原片',()=>addFiles([l.rgb?l.dng:l.jpg]));
 const q=row(tray);act(q,'中性成片',()=>exportPhoto(which,true));act(q,k+' 风格成片',()=>exportPhoto(which,false));
 if(!dual()||layout.mode!=='separate')act(q,'按构图导出',()=>exportPhoto(-1,false),true);
 if(src.length&&(!dual()||layout.mode!=='separate'))act(row(tray),'追加独立画布',()=>commit(true));
 const m=row(tray);act(m,'当前路成片直方图',()=>exportPhoto(which,false,true));const h=el('canvas',tray,'stillMeter345');h.hidden=true;h.className='plot345';
 const b=group['rawInfo'+l.index]?.bayer;
 if(b){const raw=el('canvas',tray);raw.className='plot345';plot(raw,b,'RAW · '+b.pattern);el('small',tray,null,'RAW_SENSOR · 黑白位归一 · 256 档 · 各 CFA 位置独立计数')}
 const details=el('details',tray);el('summary',details,null,'实际捕获参数');el('small',details,null,JSON.stringify(group[k],null,2)).style.whiteSpace='pre-wrap'
}
function safeSize(w,h){if(!(w>=1&&h>=1&&Number.isFinite(w+h))||w*h>36000000||Math.max(w,h)>16384)throw Error('构图 '+w+' × '+h+' 超出当前处理范围，请修改画幅或直接导出原片')}
async function exportPhoto(i,neutral,analyze=false){
 const merged=i===-1,[w,h]=merged?outputSize():dims(lanes[i]);safeSize(w,h);const token=run;
 waiting=true;msg('正在处理 '+w+' × '+h+'…');
 try{
  const c=canvas(w,h),g=ctx2(c),rect=geo(w,h);g.fillStyle='#07080a';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';
  for(const j of merged?order():[i]){
   const l=lanes[j],{width:W,height:H}=l;safeSize(W,H);
   const b=await createImageBitmap(l.file),tmp=merged?canvas(W,H):c,t=ctx2(tmp);t.drawImage(b,0,0);b.close();
   const m=neutral?{...l,a:{...l.a,strength:0}}:l,lut0=lut(m),v=spatial(m).v;
   let carry=null;const halo=v[13]?64:v[15]?1:0;
   for(let y=0;y<H;y+=256){
    if(token!==run)return;
    const a=Math.max(0,y-halo),end=Math.min(H,y+256+halo),n=Math.min(256,H-y);
    const d=t.getImageData(0,a,W,end-a);
    if(carry)d.data.set(carry);carry=halo?d.data.slice((y+n-a-halo)*W*4,(y+n-a)*W*4):null;
    applyPixels(lut0,d.data);if(v.slice(12,16).some(Boolean))texture37(d.data,W,end-a,v,{sx:1,sy:1,tx:0,ty:-a},{width:W,height:H});
    t.putImageData(d,0,a,0,y-a,W,n);await new Promise(r=>setTimeout(r,0))
   }
   if(merged){paint(g,tmp,rect[j],l,j);tmp.width=1}
  }
  if(analyze){await finalMeter(c,token);c.width=1;return}
  await download(await png(c,'image/jpeg',.98),'GY-'+group.captureGroupId.slice(0,8)+'-'+(merged?'layout':'AB'[lanes[i].index]+(neutral?'-neutral':'-style'))+'.jpg');c.width=1;msg('已提交保存 · '+w+' × '+h)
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
    Object.assign(z,{name:'AB'[l.index]+' · '+label(l),base:lut(l),size:33,opacity:pip(i)?Math.round(100*layout.alpha):100,onlyAsset36:blank?'pending':maskKey29(),
     paste69:{file:l.file,original75:true,roi:dst.map((x,j)=>Math.max(j<2?0:1,Math.round(x))),fit:l.fit,
      geo71:{src:rect71(...uv).map(a=>a.map(x=>clamp(x))),dst:rect71(...dst),flipX:l.mirror,gain:[1,1,1],amount:0},
      cam344:{group:group.captureGroupId,asset:group['AB'[l.index]]?.assetId,lane:record(l),layout:clone(layout),radius:pip(i)?layout.radius:0,border:pip(i)?layout.border:0}
     }});plans.push(z)
   }
   await preparePastes69([...(stack28||[]),...plans]);if(blank)await ingest([blank]);
  }else{
   const l=cur(),s=spatial(l),z=blank28('cube');Object.assign(z,{name:label(l),base:lut(l),size:33,camera344:record(l)});
   if(s.v.slice(12,16).some(Boolean))z.lab37=s;plans.push(z)
  }
  if(run!==t||!maskKey29()||busy)throw Error('主画布已变化，请重新加入');
  for(let z of plans)z.onlyAsset36=maskKey29();
  mutate28(()=>{stack28.push(...plans);load28(plans[plans.length-1])});show('');mode='b';updateMode();open32('layers');paint28()
 }finally{waiting=false}
}
window.photo344={open,album,style,event,fx};
})();
