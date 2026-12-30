let smart44=false,draft44=null,active44=null;
const launch44=button36('',()=>toggle44(!smart44));launch44.id='launch44';count43.after(launch44);
const review44=el32('dialog',{id:'review44',ariaLabel:'局部纠错预览'},`
<div class="title44"><button id="discard44">取消</button><b id="title44">局部纠错</b><button id="keep44">应用</button></div>
<div id="area44"><canvas id="crop44"></canvas><span id="dims44"></span><button id="zoom44" aria-label="切换预览倍率">1×</button></div>
<div id="notice44" role="status"></div>
<div id="views44"><button>修正前</button><button>修正后</button><button>黑白</button><button>变化</button></div>
<div id="pins44"><button id="guard44">保护笔</button><button id="undo44">撤回保护</button><button id="fine44">锁色</button><button id="one44">仅笔迹</button></div>
<label>扩展范围<input id="spread44" type="range" min="0" max="100" value="48"><output>48</output></label>
<label>修正强度<input id="strength44" type="range" min="1" max="100" value="100"><output>100%</output></label>
<div id="help44">有误选时打开保护笔，在不想改变的位置涂抹。</div>`);
body32.append(review44);
function toggle44(on,quiet=false){
 smart44=on;
 if(on&&protect43){protect43=false;sync43()}
 if(on&&maskTool29==='pan')tool43('paint');
 launch44.textContent=on?'✓ 智能纠错':'智能纠错';
 launch44.setAttribute('aria-pressed',String(on));
 if(!quiet){sync43();if(on)toast('画笔补选 · 橡皮擦减选')}
}
toggle44(false,true);
const syncBefore44=sync43;
sync43=function(){
 syncBefore44();
 if(!compact43||protect43)toggle44(false,true);
 if(compact43&&smart44)$('who43').textContent=(maskTool29==='erase'?'智能减选':maskTool29==='pan'?'移动':'智能补选')+' · '+current28().name
};
function valid44(a){
 return draft44===a&&review44.open&&a.key===maskKey29()&&a.id===selected28&&maskFor29(current28())===a.m
}
function update44(a){
 if(!valid44(a))return;
 const {raw,prior,w,h,m,block,s}=a;
 const spread=+$('spread44').value,amount=+$('strength44').value;
 $('spread44').nextElementSibling.textContent=spread;
 $('strength44').nextElementSibling.textContent=amount+'%';
 $('spread44').disabled=a.only;
 const mask=weights44(a,spread);
 const x=ctx2($('crop44')),buf=x.createImageData(w,h),out=buf.data;
 const adding=m.inverted?s.gray===0:s.gray===255;
 let count=0;
 for(let i=0,j=0;i<prior.length;i++,j+=4){
  if(a.only)mask[i]=block[i]?0:a.seed[i]*255;
  if(a.fine)mask[i]=Math.round(mask[i]*a.match[i]);
  if(!raw[j+3])mask[i]=0;
  const before=m.inverted?255-prior[i]:prior[i];
  const after=Math.round(mix(before,adding?255:0,mask[i]*amount/25500));
  if(after!==before)count++;
  const v=a.view===0?before:after;
  out[j+3]=raw[j+3];
  if(a.view===2){out[j]=out[j+1]=out[j+2]=v}
  else{
   const t=a.view===3?Math.abs(before-after)/255*.9:v/255*.51;
   const rgb=a.view!==3?[255,42,51]:adding?[184,255,55]:[255,139,32];
   for(let c=0;c<3;c++)out[j+c]=mix(raw[j+c],rgb[c],t)
  }
  if(block[i]&&a.view!==0&&a.view!==2){
   out[j]*=.37;out[j+1]=mix(out[j+1],211,.6);out[j+2]=mix(out[j+2],255,.72)
  }
 }
 a.weights=mask;
 x.putImageData(buf,0,0);
 for(const [i,b] of [...$('views44').children].entries())b.setAttribute('aria-pressed',String(i===a.view));
 $('guard44').setAttribute('aria-pressed',String(a.lock));
 $('fine44').setAttribute('aria-pressed',String(!!a.fine));
 $('one44').setAttribute('aria-pressed',String(a.only));
 $('undo44').disabled=!a.lines.length;
 $('keep44').disabled=!count||!!active44||a.working;
 $('help44').textContent=a.lock?'蓝色笔迹保护原有蒙版。拖动涂抹，松手后重新计算。':a.fine?'锁定笔迹中点的原片颜色。修正不足时可关闭锁色。':a.view===3?'绿色显示新增区域，橙色显示减选区域，蓝色标记保护区。':'红色表示选中。若修正过多，可缩小范围或用保护笔。';
 $('notice44').textContent=a.working?'正在分析原片与选区…':!count?'当前无变化，试试换一个落笔位置':(a.only?'仅笔迹':a.guide?'模型与边缘':a.failed?'模型不可用 · 边缘模式':'边缘模式')+'  ·  '+(100*count/(w*h)).toFixed(1)+'% 局部像素变化'
}
function rebuild44(a){
 a.block=trace44(a.w,a.h,a.lines);distance44(a);update44(a)
}
function clear44(){
 const a=draft44;draft44=active44=null;hands44.clear();
 if(a)a.tile.width=1;
 $('crop44').width=1;
 if(!ai36.open){clearTimeout(idle38);idle38=setTimeout(()=>{if(!ai36.open&&!draft44)free38()},20000)}
}
function dismiss44(){review44.close();clear44();renderImage()}
review44.oncancel=e=>{e.preventDefault();dismiss44()};
$('discard44').onclick=dismiss44;
$('keep44').onclick=()=>{
 const a=draft44;if(!a||!valid44(a)||busy||a.working||active44||$('keep44').disabled)return;
 const {x,y,W,H,w,h}=a;
 const fix44={x,y,W,H,w,h,...pack44(a.weights)};
 const s={...a.s,fix44,opacity:+$('strength44').value};delete s.pressures43;
 const used=stack28.reduce((total,l)=>total+Object.values(l.masks29||{}).reduce((sum,m)=>sum+(m.import30?.gray?.length||0)+m.strokes.reduce((size,k)=>size+(k.fix44?.buf.length||0)+k.points.length*50,0),0),0);
 if(used+fix44.buf.length+s.points.length*50>14*1024*1024){$('notice44').textContent='蒙版数据较多，请取消并备份工程后精简图层';return}
 maskChange29(m=>({...m,strokes:[...m.strokes,s]}));dismiss44()
};
const backBase44=window.back31;
window.back31=()=>{if(review44.open){dismiss44();return true}return backBase44()};
async function begin44(s,m){
 hideCursor30();renderImage();
 let a;
 try{
  a=prepare44(s,m);draft44=a;
  Object.assign(a,{view:1,lock:false,only:false,working:true});
  const c=$('crop44');c.width=a.w;c.height=a.h;
  $('strength44').value=s.opacity;
  $('title44').textContent=(m.inverted?s.gray===0:s.gray===255)?'智能补选':'智能减选';
  $('dims44').textContent=a.W+' × '+a.H;
  review44.showModal();review44.scrollTop=0;a.z=1;a.dx=a.dy=0;layout44();
  clearTimeout(idle38);
  distance44(a);update44(a);
  await tick38();if(!valid44(a))return;
  try{
   const model=await detector38('InteractiveSegmenter',()=>valid44(a));
   if(!model||!valid44(a))return;
   const px=(a.anchor%a.w+.5)/a.w,py=((a.anchor/a.w|0)+.5)/a.h;
   const result=model.segment(a.tile,{keypoint:{x:px,y:py}});
   try{
    const pred=result.confidenceMasks[0];
    if(pred.width!==a.w||pred.height!==a.h)throw Error('局部尺寸不符');
    a.sem=Float32Array.from(pred.getAsFloat32Array())
   }finally{result.close()}
  }catch(e){a.failed=true;console.warn('Correction fallback',e.message)}
  if(!valid44(a))return;
  a.working=false;distance44(a);update44(a)
 }catch(e){if(!a||draft44===a){if(review44.open)dismiss44();else clear44();toast('预览失败，未提交笔触');console.warn('Correction error',e.message)}}
}
for(const [i,b] of [...$('views44').children].entries())b.onclick=()=>{draft44.view=i;update44(draft44)};
$('guard44').onclick=()=>{const a=draft44;a.lock=!a.lock;if(a.lock)a.view=1;update44(a)};
$('undo44').onclick=()=>{const a=draft44;a.lines.pop();rebuild44(a)};
$('fine44').onclick=()=>{
 const a=draft44;a.fine=!a.fine;
 if(a.fine&&!a.match){
  const ref=[],v=[],p=a.raw,j=a.anchor*4;
  lab32(lin32[p[j]],lin32[p[j+1]],lin32[p[j+2]],ref);
  a.match=new Float32Array(a.w*a.h);
  for(let i=0,q=0;i<a.match.length;i++,q+=4){
   lab32(lin32[p[q]],lin32[p[q+1]],lin32[p[q+2]],v);
   const delta=Math.hypot(v[0]-ref[0],v[1]-ref[1],v[2]-ref[2]);
   a.match[i]=soften38((.235-delta)/.155)
  }
 }
 update44(a)
};
$('one44').onclick=()=>{const a=draft44;a.only=!a.only;update44(a)};
$('strength44').oninput=$('spread44').oninput=()=>update44(draft44);
function pos44(e){
 const b=$('crop44').getBoundingClientRect(),a=draft44;
 return [clamp((e.clientX-b.left)*a.w/b.width,0,a.w-1),clamp((e.clientY-b.top)*a.h/b.height,0,a.h-1)]
}
$('crop44').onpointerdown=e=>{
 const a=draft44;if(!a||!a.lock||active44)return;if(a.lines.length>=48){$('help44').textContent='保护笔已达 48 笔，可先撤回一笔。';return}
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
 a.view=1;update44(a);
 active44={id:e.pointerId,r:clamp(10*a.w/e.currentTarget.getBoundingClientRect().width,1,45),points:[pos44(e)]};
 $('keep44').disabled=true;
 const x=ctx2(e.currentTarget);x.fillStyle='#27bdec';x.beginPath();x.arc(...active44.points[0],active44.r,0,2*Math.PI);x.fill()
};
$('crop44').onpointermove=e=>{
 const a=active44;if(!a||a.id!==e.pointerId||a.points.length>=1000)return;
 const x=ctx2(e.currentTarget);x.strokeStyle='#27bdec';x.lineWidth=2*a.r;x.lineCap='round';x.beginPath();x.moveTo(...a.points.at(-1));a.points.push(pos44(e));x.lineTo(...a.points.at(-1));x.stroke()
};
$('crop44').onpointerup=$('crop44').onpointercancel=$('crop44').onlostpointercapture=e=>{
 const a=active44;if(!a||a.id!==e.pointerId)return;
 if(e.type==='pointerup')draft44.lines.push(a);
 active44=null;rebuild44(draft44)
};
const hands44=new Map();
function layout44(){
 const a=draft44;if(!a||!a.z)return;
 const box=$('area44'),c=$('crop44'),v=box.clientWidth,u=box.clientHeight,k=Math.min(v/a.w,u/a.h),
  w=a.w*k,h=a.h*k,ex=Math.max(0,(w*a.z-v)/2),ey=Math.max(0,(h*a.z-u)/2);
 a.dx=clamp(a.dx,-ex,ex);a.dy=clamp(a.dy,-ey,ey);
 c.style.width=w+'px';c.style.height=h+'px';c.style.transform='translate('+a.dx+'px,'+a.dy+'px) scale('+a.z+')';
 $('zoom44').textContent=(Math.round(a.z*10)/10)+'×'
}
new ResizeObserver(layout44).observe($('area44'));
$('zoom44').onclick=()=>{const a=draft44;a.z=a.z<1.95?2:a.z<3.95?4:1;a.dx=a.dy=0;layout44()};
function touchPair44(){
 const [p,q]=[...hands44.values()];if(!q)return p;
 return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(2,Math.hypot(p.x-q.x,p.y-q.y))}
}
const preview44=$('crop44');
preview44.addEventListener('pointerdown',e=>{
 const a=draft44;if(!a)return;
 hands44.set(e.pointerId,{x:e.clientX,y:e.clientY});preview44.setPointerCapture(e.pointerId);
 if(hands44.size>1){active44=null;update44(a);e.stopImmediatePropagation()}
},true);
preview44.addEventListener('pointermove',e=>{
 const a=draft44;if(!a||!hands44.has(e.pointerId))return;
 const p=touchPair44();
 hands44.set(e.pointerId,{x:e.clientX,y:e.clientY});const q=touchPair44();
 if(active44||(!p.d&&a.z===1))return;
 const r=$('area44').getBoundingClientRect(),z=clamp(a.z*(p.d?q.d/p.d:1),1,6);
 a.dx+=q.x-p.x-(z/a.z-1)*(p.x-r.left-r.width/2-a.dx);
 a.dy+=q.y-p.y-(z/a.z-1)*(p.y-r.top-r.height/2-a.dy);a.z=z;layout44()
},true);
for(const e of ['pointerup','pointercancel','lostpointercapture'])preview44.addEventListener(e,t=>hands44.delete(t.pointerId),true);
const brushBase44=window.maskGesture29;
window.maskGesture29={
 start(e){
  const ok=brushBase44.start(e);
  if(ok&&compact43&&smart44&&stroke29)stroke29.smart44=true;
  return ok
 },
 move(e){brushBase44.move(e)},
 finish(){
  if(!stroke29?.smart44)return brushBase44.finish();
  const prev=stroke29;stroke29=null;
  if(prev.layer!==selected28||prev.key!==maskKey29()||!compact43)return;
  const m=maskFor29(current28());if(m&&m.enabled)begin44(prev.stroke,m)
 },
 cancel(){brushBase44.cancel()}
};
