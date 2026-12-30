// Endpoint diagnostics use display-referred 8-bit RGB; they never enter a capture.
function effects347(l){return l.a.negative>0||!!l.a.repair347}
function finish347(l,d,pre){
 if(l.a.repair347)correct47(d,pre,{opacity:1},l.a.repair347);
 const weight=clamp(l.a.negative||0);
 if(weight)for(let j=0;j<d.length;j+=4)for(let k=j;k<j+3;k++)d[k]=mix(d[k],255-d[k],weight)
}
function grade347(l,t,d){
 const pre=l.a.repair347?d.slice():null;applyPixels(t,d);finish347(l,d,pre)
}
function display347(l,o){
 if(!effects347(l))return o;
 const d=o.data,p=new Uint8ClampedArray(d.length/3*4),base=new Uint8ClampedArray(p.length);
 for(let i=0,n=0;i<p.length;i+=4,n++){
  base[i]=n%33*255/32;base[i+1]=Math.floor(n/33)%33*255/32;base[i+2]=Math.floor(n/1089)*255/32;
  for(let k=0;k<3;k++)p[i+k]=255*d[n*3+k];
  base[i+3]=p[i+3]=255
 }
 finish347(l,p,base);
 for(let i=0,n=0;i<p.length;i+=4)for(let k=0;k<3;k++)d[n++]=p[i+k]/255;
 return o
}
function diag347(l){return l.diag??={kind:0,enabled:false,limit:255,flags:5,post:false}}
function uniforms347(l){
 const d=diag347(l);return bypass?[0,0,0,0]:[d.kind,d.enabled?d.limit:0,d.flags,+d.post]
}
// The GL readback is bottom-up. Test its sample centers against the same
// normalized, rounded rectangles used by the actual display pass.
function visible348(frame,whichLane,alpha,radius,border){
 const boxes=frame.map(({dst:[x,y,w,h]})=>({x,y,w,h,r:Math.min(w,h)*radius,b:Math.min(w,h)*border}));
 const lane=boxes[whichLane];
 if(!lane||lane.w<=0||lane.h<=0||whichLane&&alpha*255<=127)return ()=>false;
 function dist(box,x,y){
  const dx=Math.abs(x-box.x-box.w*.5)-box.w*.5+box.r;
  const dy=Math.abs(y-box.y-box.h*.5)-box.h*.5+box.r;
  return Math.hypot(Math.max(0,dx),Math.max(0,dy))+Math.min(Math.max(dx,dy),0)-box.r
 }
 return (u,v)=>{
  const x=lane.x+u*lane.w,y=lane.y+v*lane.h;
  if(whichLane&&dist(lane,x,y)>-lane.b)return false;
  for(let k=whichLane+1;k<boxes.length;k++){
   if(alpha*255>127&&boxes[k].w>0&&boxes[k].h>0&&dist(boxes[k],x,y)<=0)return false
  }
  return true
 }
}
function tally348(data,width,height,T,visible){
 const counts=[0,0,0,0];
 for(let k=0,j=0;k<data.length;k+=4,j++){
  if(data[k+3]<=127||visible&&!visible((j%width+.5)/width,1-(Math.floor(j/width)+.5)/height))continue;
  counts[category47(data[k],data[k+1],data[k+2],T)]++
 }
 return counts
}
function describe348(n,flags){
 const total=n.reduce((s,v)=>s+v,0);
 if(!total)return '无有效样本';
 const classes=[[1,1,'高光'],[4,3,'溢色'],[2,2,'暗部']].filter(([f])=>f&flags);
 const parts=classes.map(([,k,name])=>name+' '+n[k]+' ('+(n[k]*100/total).toFixed(2)+'%)');
 return total+' 有效 · '+(classes.some(([,k])=>n[k])?'':'视野内未提示 · ')+parts.join('　')
}
function sample347(l,data){
 if(l!==cur())return;
 const d=diag347(l);l.sample347=data;
 const note=$('stat347');if(!d.enabled||!note)return;
 if(bypass){note.textContent='对照原图 · 暂停预警';return}
 let a=data;if(d.post){
  if(!l.grid347||l.applied346?.opt!==JSON.stringify([l.a,l.settings])){note.textContent='等待风格计算';return}
  a=data.slice();applyPixels(l.grid347,a)
 }
 const stack=order(),mask=layout.mode==='pip'?visible348(stack.map(k=>areas[k]),stack.indexOf(which),layout.alpha,layout.radius,layout.border):null;
 const counts=tally348(a,96,72,d.limit,mask);
 note.textContent=names347[which]+' · '+(d.post?'效果后 RGB8 估计':'基础 RGB8')+' · 96×72 · '+d.limit+' · '+describe348(counts,d.flags)
}
function applyRepair348(l,opts){
 for(const q of linked?lanes:[l]){
  q.a.repair347=opts?{...opts}:null;
  if(opts)diag347(q).limit=opts.limit;
  schedule(q)
 }
}
function toggleRepair348(l){
 const d=diag347(l);
 if(!l.a.repair347&&!(d.flags&5))return msg('请选中高光或溢色，暗部仅提示');
 if(l.a.repair347){
  l.savedRepair348={...l.a.repair347,flags:d.flags};applyRepair348(l,null)
 }else{
  const prev=l.savedRepair348?.flags===d.flags?l.savedRepair348:null;
  applyRepair348(l,{high:d.flags&1?prev?.high??75:0,color:d.flags&4?prev?.color??70:0,limit:d.limit})
 }
 render()
}
function threshold348(l,v){
 diag347(l).limit=v;
 if(l.a.repair347)applyRepair348(l,{...l.a.repair347,limit:v});
 render()
}
async function probe347(l,kind){
 if(!ready||!confirmed(l)||!areas[which]?.dst?.[2]||!areas[which]?.dst?.[3]||l.sampleRevision347!==revision347||!l.sample347||typeof native57!=='function'||task57)return msg('模型或画面尚未就绪，请稍后再试');
 const frameStamp=l.frameStamp347,t=run,rev=revision347,src=canvas(96,72),g=ctx2(src),p=new ImageData(96,72);
 const [,,w,h]=areas[which].dst,scale=420/Math.max(w,h),W=14*Math.max(4,Math.round(w*scale/14)),H=14*Math.max(4,Math.round(h*scale/14));
 for(let i=0;i<72;i++)p.data.set(l.sample347.subarray(i*384,(i+1)*384),(71-i)*384);
 g.putImageData(p,0,0);msg('正在估算当前路深度…');
 let result;
 try{result=await native57(1,W,H,rgb57(src,W,H))}
 catch(e){if(t===run&&rev===revision347&&cur()===l)msg('深度估算不可用 · '+e.message);return}
 
 if(t!==run||rev!==revision347||cur()!==l||!ready||pause347||waiting)return;
 $('depth347')?.remove();
 const view=el('button',stage,'depth347');view.append(planes58(result.data,W,H)[kind]);view.onclick=()=>view.remove();
 view.onpointerdown=e=>e.stopPropagation();msg('Depth Anything '+(kind?'估算法线':'相对估算')+' · '+(frameStamp||'时间戳未知')+' · 点图退出')
}
function diagnosticTools347(l){
 const d=diag347(l),r=row(tray,"diag347");
 act(r,'显示预警',()=>{d.enabled=!d.enabled;render()},d.enabled);
 menu(r,[[255,'端点 255'],[245,'接近 245']],d.limit,x=>threshold348(l,+x),'触边阈值');
 menu(r,[[0,'基础画面'],[1,'效果后RGB8']],+d.post,x=>{d.post=!!+x;render()},'触边来源');
 if(d.enabled){
  const line=row(tray);line.classList.add('riskRow348');line.dataset.section='仪表与辅助';
  for(const [flag,name,color] of [[1,'高光','#ff3757'],[4,'溢色','#ffb812'],[2,'暗部','#40a5ff']]){
   const b=act(line,name,()=>{d.flags^=flag;render()},d.flags&flag);b.classList.add('risk348');b.style.setProperty('--signal348',color)
  }
  act(line,d.limit===255?'端点':'临界',()=>threshold348(l,d.limit===255?245:255),d.limit===245).ariaLabel='切换端点与临界';
  act(line,l.a.repair347?'关闭修复':'自动修复',()=>toggleRepair348(l),!!l.a.repair347);
  line.parentElement.insertBefore(line,r);
  const options=row(tray);options.dataset.section='仪表与辅助';
  act(options,'修复参数',()=>panel348('风格','#repair348'));
  if(dual())act(options,linked?'联动修复':'独立修复',()=>{linked=!linked;render()},linked);
  if(assist)el('small',tray,null,'斑马纹和峰值优先显示，预警计数独立');
  el('small',tray,'stat347','等待预览采样')
 }
 const q=row(tray);q.dataset.section='仪表与辅助';
 menu(q,['彩色','黑白','红 R','绿 G','蓝 B'].map((n,i)=>[i,n]),d.kind,x=>{d.kind=+x;render()},'画面通道');
 if(d.kind)act(q,'退出通道',()=>{d.kind=0;render()});
 act(q,'估算深度',()=>probe347(l,0));act(q,'估算法线',()=>probe347(l,1))
}
function effectsTools347(l,edit){
 const a=l.a,r=row(tray);
 act(r,'反相负片',()=>edit({negative:a.negative?0:1},true),a.negative>0);
 act(r,'自动修复',()=>toggleRepair348(l),!!a.repair347).id='repair348';
 if(a.negative)slider('负片浓度',a.negative,0,1,.01,x=>edit({negative:x}));
 if(a.repair347){
  slider('高光恢复',a.repair347.high,0,100,1,x=>{applyRepair348(l,{...a.repair347,high:x});if(live())place()});
  slider('通道回缩',a.repair347.color,0,100,1,x=>{applyRepair348(l,{...a.repair347,color:x});if(live())place()});
  el('small',tray,null,'显示域修复 · 可关闭 · 无法找回传感器已丢失细节')
 }
}
function focus347(l,x,y){
 $('ev347')?.remove();const d=cap(l);if(l.settings.pro||shared||!d.ev?.length||d.ev[1]<=d.ev[0])return;
 const v=el('input',stage,'ev347');v.type='range';v.ariaLabel='点按对焦曝光补偿';v.min=d.ev[0];v.max=d.ev[1];v.value=l.settings.ev||0;
 v.style.left=clamp(x+26,0,stage.clientWidth-48)+'px';v.style.top=clamp(y-80,0,Math.max(0,stage.clientHeight-160))+'px';
 for(const e of ['pointerdown','pointermove','pointerup','pointercancel'])v.addEventListener(e,event=>event.stopPropagation());
 const end=()=>{clearTimeout(v.timer);v.timer=setTimeout(()=>v.remove(),4200)};
 v.oninput=()=>{if(l!==cur()||waiting)return;control(l,{ev:+v.value});msg((v.value*d.step).toFixed(2)+' EV');end()};
 v.onchange=()=>{v.remove();render()};end()
}
