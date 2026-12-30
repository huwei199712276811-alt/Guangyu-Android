// Eye locations are session-only. Never store Face arrays in a recipe.
let seq351=0;
function canEye351(l,d=cap(l)){
 return !l.pid&&d.faceRead351&&d.faceCount351>0&&d.faceModes351?.includes(2)&&d.maxAf>0&&d.af?.includes(4)
}
function clearEye351(l){
 if(!l)return;
 clearTimeout(l.eyeTimer351);l.eyePoint351=null;l.track351=null;
 $('eye351-'+lanes.indexOf(l))?.remove()
}
function eyeButton351(r,l,d,s){
 if(!canEye351(l,d)){el('small',r,null,'眼部追踪需独立流、完整眼位回报与连续对焦区域');return}
 const b=act(r,'眼部追踪',()=>{
  clearEye351(l);delete s.fx;delete s.fy;
  control(l,{eye351:!s.eye351,afMode:4,releaseAF:true,hold:false});render()
 },s.eye351);
 b.disabled=!!(s.mf||s.hold);
 if(s.eye351)el('small',r,'eyeInfo351','等待硬件眼位 · 点按取景退出追踪')
}
function track351(l,d){
 if(!l.settings.eye351||shared||!canEye351(l)||l.settings.mf||l.settings.hold)return;
 const i=lanes.indexOf(l),g=areas[i],status=l===cur()&&$('eyeInfo351');
 if(!g||d.turn351!==l.turn||!hitReady()||waiting||pause347||drag||l.pending)return;
 const [x,y,w,h]=g.dst,[u,v,U,V]=g.uv;
 if(!(w>0&&h>0&&U>0&&V>0))return;
 const hits=[];
 for(const p of d.eyes351||[]){
  const a=(p.u-u)/U,b=(p.v-v)/V;
  if(!(a>=0&&a<=1&&b>=0&&b<=1))continue;
  const X=x+w*(l.mirrorPreview?1-a:a),Y=y+h*b;
  if(layout.mode==='pip'&&order().slice(order().indexOf(i)+1).some(k=>{const [A,B,W,H]=areas[k].dst;return layout.alpha>0&&X>=A&&Y>=B&&X<=A+W&&Y<=B+H}))continue;
  if(pip(i)){
   const radius=Math.min(w,h)*layout.radius,pad=Math.min(w,h)*layout.border;
   if(Math.min(a*w,(1-a)*w,b*h,(1-b)*h)<pad||Math.hypot(Math.max(0,Math.abs(a-.5)*w-w/2+radius),Math.max(0,Math.abs(b-.5)*h-h/2+radius))>Math.max(0,radius-pad))continue
  }
  hits.push({...p,X,Y,rank:(p.id===l.track351?.id?4:0)+(p.id===l.track351?.id&&p.side===l.track351?.side?2:0)+p.score/100-Math.hypot(a-.5,b-.5)})
 }
 const p=hits.sort((a,b)=>b.rank-a.rank)[0];
 const name='eye351-'+i;
 if(!p){
  $(name)?.remove();
  if(status)status.textContent='未收到可用眼位 · 连续对焦';
  if(l.eyePoint351){clearEye351(l);control(l,{})}
  return
 }
 const r=stage.getBoundingClientRect(),box=$(name)||el('div',stage,name);
 box.className='eyeMark351';box.ariaHidden='true';box.style.left=p.X-r.left+'px';box.style.top=p.Y-r.top+'px';
 box.dataset.ok=String(!!l.eyePoint351&&Math.hypot((p.u-l.eyePoint351.fx)*w/U,(p.v-l.eyePoint351.fy)*h/V)<=Math.max(4,Math.min(w,h)*.026)&&[2,4].includes(d.meta.af));
 if(status)status.textContent='硬件眼位 · '+(box.dataset.ok==='true'?'AF 已合焦':'等待 AF');
 clearTimeout(l.eyeTimer351);
 l.eyeTimer351=setTimeout(()=>{if(!lanes.includes(l))return;clearEye351(l);if(status)status.textContent='眼位超时';if(live()&&l.settings.eye351&&ready&&!waiting&&!pause347)control(l,{})},1100);
 const a=l.eyePoint351;l.track351=p;
 if(!a||Math.hypot((p.u-a.fx)*w/U,(p.v-a.fy)*h/V)>Math.max(4,Math.min(w,h)*.026)){
  l.eyePoint351={fx:p.u,fy:p.v,uvTurn:l.turn};control(l,{})
 }
}
function physical351(l,m=l.meta){
 if(l.pid)return m?.physical===l.pid?l.pid:null;
 return m?.physical||(!cap(l).physical?.length?l.id:null)
}
// Remember the opt-in separately from the parameters actually sent to Camera2.
// A logical camera can temporarily stop reporting its physical lens.
function requestSettings351(l,p){
 const send={...p};
 if(!l.meta||p.wb!==0||!p.grayId351||p.grayId351!==physical351(l)||!Array.isArray(p.gray351)||p.gray351.length!==5){
  delete send.gray351;delete send.grayId351
 }
 l.sentGray351=send.grayId351||null;
 return send
}
function syncGray351(l){
 const s=l.settings,id=physical351(l);
 if(!s.grayId351||waiting||shared||pause347||!ready)return;
 if(id&&s.grayId351!==id){
  delete s.gray351;delete s.grayId351;control(l,{});
  msg('实际镜头已更换，已停用上一镜头的灰卡参考');return
 }
 const match=s.wb===0&&id&&Array.isArray(s.gray351)&&s.gray351?.length===5?id:null;
 if((l.sentGray351||null)!==match){
  control(l,{});
  if(!id)msg('暂未确认镜头 · 已暂停灰卡参考')
 }
}
function grayKey351(l,id){return 'card351.'+JSON.stringify([matrix.model,l.id,l.pid,id])}
function grayReport351(l,m){
 const a=l.samples351;if(!a)return;
 const id=physical351(l,m),g=m.gain351;
 if(!id||a.id!==id||m.wb!==1||m.awbState!==2||m.awbLock||!Array.isArray(g)||g.length!==4||!g.every(v=>Number.isFinite(v)&&v>=1&&v<=32)){
  a.frames=[];return
 }
 a.frames.push(g);if(a.frames.length>8)a.frames.shift();
 if(a.frames.length!==8)return;
 const gain=g.map((_,j)=>a.frames.reduce((s,f)=>s+f[j],0)/8);
 if(a.frames.some(f=>f.some((v,j)=>Math.abs(v/gain[j]-1)>.03)))return;
 clearTimeout(a.timer);l.samples351=null;
 if(!live()||waiting||shared||session!==a.session||l!==cur()||l.settings.wb===0)return;
 if(!confirm('确认灰卡覆盖画面、照明实测为 '+a.k+' K？将使用镜头 '+id+' 的 8 帧自动白平衡均值 '+gain.map(v=>v.toFixed(3)).join(' / ')+' 作为单点参考。其他色温仍为估算。')){render();return}
 const ref={k:a.k,gain,id,at:Date.now(),n:8};
 save(grayKey351(l,id),ref);render();msg('已记录单点参考 · 手动白平衡中可选用')
}
function refreshCard352(l){
 const prev=$('gray352');if(!prev||l!==cur())return;
 prev.removeAttribute('id');card351(l,cap(l),l.settings);
 const next=$('gray352');if(next)prev.replaceWith(next);else prev.remove()
}
function card351(l,d,s){
 if(!d.wbManual||!d.wb?.includes(0)||!d.wb.includes(1))return;
 const id=physical351(l),r=row(tray,'gray352');r.dataset.section='镜头白平衡';
 el('small',r,null,'灰卡单点参考 · 固定已知色温光源，整幅放置中性灰卡。仅手动 WB 按需使用。');
 if(!id)el('small',r,null,'等待实际镜头 ID');
 if((s.wb??1)===1){
  const b=act(r,l.samples351?'取消采样':'采集灰卡',()=>{
   if(l.samples351){clearTimeout(l.samples351.timer);l.samples351=null;render();return}
   const id=physical351(l);if(!id)return msg('当前未确认实际镜头，无法采样');
   const k=Number(prompt('输入测得的照明色温 K（2000 至 10000，步进 50）',''));
   if(!Number.isInteger(k)||k<2000||k>10000||k%50)return msg('未采样 · 请提供有效参考色温');
   const a=l.samples351={k,id,session,frames:[]};
   a.timer=setTimeout(()=>{if(l.samples351!==a)return;l.samples351=null;if(live()&&session===a.session&&cur()===l&&!waiting){render();msg('未得到 8 帧连续稳定增益，参考未改变')}},12000);render();msg('等待 8 帧稳定自动白平衡回报')
  });b.disabled=!!shared
 }else if(s.wb!==0)el('small',r,null,'采样需先选择自动白平衡');
 const ref=id&&read(grayKey351(l,id),null);
 if(ref?.id===id&&ref?.gain?.length===4){
  el('small',r,null,'镜头 '+id+' · '+ref.k+' K · '+ref.gain.map(v=>v.toFixed(3)).join(' / '));
  if(s.wb===0)act(r,'使用灰卡参考',()=>{
   if(physical351(l)!==id)return msg('镜头已切换，请重新打开面板');
   if(s.grayId351===id){delete s.gray351;delete s.grayId351;control(l,{})}
   else control(l,{gray351:[ref.k,...ref.gain],grayId351:id,kelvin:ref.k,bias:0});
   render()
  },s.grayId351===id);
  act(r,'清除参考',()=>{if(!confirm('清除此镜头的单点参考？'))return;save(grayKey351(l,id),null);delete s.gray351;delete s.grayId351;control(l,{});render()})
 }
}
function clear351(l){clearStream352(l);clearEye351(l);clearTimeout(l.samples351?.timer);l.samples351=null}
