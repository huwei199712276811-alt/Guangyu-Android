// Controls mirror the existing channels and clipping overlay. No duplicate renderer.
tray40.insertAdjacentHTML('beforeend','<div id="top62"><button id="badge62" aria-label="触边范围"></button><button id="channel62">通道</button></div>');
function badges62(){
 $('badge62').textContent='▥ '+($('flag40').textContent||'触边范围');
 $('badge62').classList.toggle('hot62',$('scope40').classList.contains('warn40')||!$('strip47').hidden);
 $('channel62').textContent=bar58.hidden?'通道':options58[current58]+' ×';
 $('channel62').classList.toggle('hot62',!bar58.hidden)
}
$('badge62').onclick=()=>$('scope40').click();$('channel62').onclick=()=>toggle58.click();
for(const k of ['flag40','scope40','bar58','hint58','strip47'])new MutationObserver(badges62).observe($(k),{childList:true,subtree:true,attributes:true,characterData:true});badges62();
$('more40').insertAdjacentHTML('beforebegin','<button id="inv62">反相</button>');
$('shapes31').insertAdjacentHTML('beforebegin','<div id="row62"><select id="mode62" aria-label="选区组合"></select><button id="reverse62">反相</button><button id="undo62">删点</button></div><div id="opts62" hidden><label><input type="checkbox" checked id="local62">连续</label>容差 <input type="range" min="0" max="140" value="24" id="tol62"><output id="out62">24</output></div>');
$('tol62').oninput=()=>$('out62').textContent=$('tol62').value;
for(const [key,label] of Object.entries(ops31))$('mode62').add(new Option(label,key));
types31.wand='魔棒';$('poly31').textContent='拓扑面';$('lasso31').textContent='套索';$('close31').textContent='完成面';
const wandButton62=button36('魔棒',()=>start31('wand'));wandButton62.id='wand31';
$('shapes31').prepend(wandButton62,$('lasso31'),$('poly31'));
$('set43').insertAdjacentHTML('beforebegin','<button id="neg62">反相</button><button id="shapes62">选区</button>');
$('tools43').insertBefore($('neg62'),$('pan43'));
$('tools43').insertBefore($('shapes62'),$('edge43'));
$('shapes62').onclick=()=>{compact43=false;cancelStroke29();refreshMask29();scroll31();sizePicture()};
function flipMask62(){
 if(busy||!maskFor29(current28()))return;
 cancelStroke29();maskChange29(m=>({...m,inverted:!m.inverted}));syncInvert62()
}
function syncInvert62(){
 const m=maskFor29(current28());
 for(const id of ['inv62','neg62','reverse62']){
  const b=$(id);b.disabled=!m;b.textContent=m?.inverted?'还原':'反相';b.classList.toggle('selected',!!m?.inverted);b.onclick=flipMask62
 }
}
window.syncInvert62=syncInvert62;syncInvert62();
let edit62=null,job62=null,chosen62=-1,raf62=0,touch62=null;
window.clearTool62=()=>{job62?.terminate();job62=touch62=edit62=null;chosen62=-1;cancelAnimationFrame(raf62);raf62=0};
window.outline62=()=>{if(geo31&&!raf62)raf62=requestAnimationFrame(()=>{raf62=0;outline31()})};
new ResizeObserver(window.outline62).observe($('stage'));
const refresh62=refreshMask29;
refreshMask29=function(){
 refresh62();syncInvert62();
 $('opts62').hidden=geo31!=='wand';$('undo62').hidden=geo31!=='poly';
 if(geo31==='wand'&&!job62)$('hint31').textContent='点取原图颜色，关闭连续可选全图同色。';
 if(geo31==='poly')$('hint31').textContent='点按加点，拖动改形，点边插点，点首点闭合。';
  if(!geo31)$('hint31').textContent='单指绘制，双指缩放。左右滑动查看更多选区。';
};
function op62(m){return {op:$('mode62').value,flip62:!!m?.inverted,ink62:m?.strokes.length||0}}
function combineVisible62(a,b,g){
 if(a==null)return g.flip62?1-b:b;
 return g.flip62?1-combine31(1-a,b,g.op):combine31(a,b,g.op)
}
function ordered62(m,w,h,t,extra){
 const pre={...m,nodes31:[],strokes:m.strokes.filter(s=>!s.after43)};
 let data=m.base31===false?null:new Uint8ClampedArray(rawBefore43(pre,w,h,t));
 let i=0;
 function inks(n){for(;i<n&&i<m.strokes.length;i++)if(m.strokes[i].after43)paintStroke43(data??=new Uint8ClampedArray(w*h),w,h,t,m.strokes[i])}
 for(const g of m.nodes31){
  if(!g.on)continue;
  inks(g.ink62||0);const b=coverage31(g,w,h,t),had=data!=null;data??=new Uint8ClampedArray(w*h);
  for(let k=0;k<b.length;k++)data[k]=255*combineVisible62(had?data[k]/255:null,(g.inv?1-b[k]:b[k])*g.amount/100,g)
 }
 inks(m.strokes.length);
 if(extra)paintStroke43(data??=new Uint8ClampedArray(w*h),w,h,t,extra);
 return data||new Uint8ClampedArray(w*h).fill(255)
}
function accept62(g){
 const pos75=maskFor29(current28())?.offset75;if(pos75)g={...g,pts:g.pts.map(([x,y])=>[x-pos75[0],y-pos75[1]])};
 const prior=edit62;activeNode31=prior?.id||g.id;cancel31();maskView29='overlay';
 maskChange29(m=>({...m||{...newMask29(0),base31:false},nodes31:prior?m.nodes31.map(n=>n.id===prior.id?{...n,pts:g.pts}:n):[...m?.nodes31||[],g]}))
}
function editVertices62(g){start31('poly');edit62=g;path31=g.pts.map(([a,b])=>{const [x,y]=maskFor29(current28())?.offset75||[0,0];return [a+x,b+y]});refreshMask29();outline31();scroll31()}
$('undo62').onclick=()=>{if(path31.length)path31.splice(chosen62<0?path31.length-1:chosen62,1);chosen62=-1;outline31()};
// Scan original pixels once on a dedicated worker. Cache compact [start,end) spans.
function worker62(){
 let w,h,ref,tol,local,seed,flag;
 onmessage=({data:d})=>{
  if(d.init){({w,h,ref,tol,local,seed}=d);flag=new Uint8Array(w*h);return}
  const px=d.p;
  for(let i=0,j=d.offset;i<px.length;i+=4,j++){
   const a=px[i]-ref[0],b=px[i+1]-ref[1],c=px[i+2]-ref[2];
   if(px[i+3]&&2*a*a+4*b*b+c*c<=7*tol*tol)flag[j]=1
  }
  if(!d.done)return postMessage({});
  if(!flag[seed])return postMessage({error:'请选择非透明像素'});
  if(local){
   const todo=[seed];
   while(todo.length){
    let i=todo.pop();if(flag[i]!==1)continue;
    const l=i-i%w,r=l+w;
    while(i>l&&flag[i-1]===1)i--;
    let up=false,down=false;
    for(;i<r&&flag[i]===1;i++){
     flag[i]=2;
     if(flag[i-w]===1){if(!up)todo.push(i-w);up=true}else up=false;
     if(flag[i+w]===1){if(!down)todo.push(i+w);down=true}else down=false
    }
   }
  }
  let rows=[],n=0;
  for(let i=0;i<flag.length;){
   if(flag[i]!==(local?2:1)){i++;continue}
   let start=i,end=i-i%w+w;
   while(i<end&&flag[i]===(local?2:1))i++;
   rows.push(start,i);n+=i-start;
   if(rows.length>1200000)return postMessage({error:'同色碎片过多，请打开连续或调整容差'})
  }
  const a=new Uint32Array(rows);postMessage({runs:a,n},[a.buffer])
 }
}
const spans62=new WeakMap();
function runs62(g){
 if(spans62.has(g))return spans62.get(g);
 if(typeof g.data62!=='string'||g.data62.length>6400000)throw Error('魔棒数据过大');
 const raw=atob(g.data62),v=new Uint32Array(Uint8Array.from(raw,x=>x.charCodeAt(0)).buffer);
 spans62.set(g,v);return v
}
function validRuns62(g,m){
 const a=runs62(g);
 if(!a.length||a.length%2||g.w62!==m.width||g.h62!==m.height)return false;
 for(let i=0;i<a.length;i+=2)if(a[i]>=a[i+1]||a[i]<a[i-1]||a[i+1]>m.width*m.height||Math.floor(a[i]/m.width)!==Math.floor((a[i+1]-1)/m.width))return false;
 return true
}
function coverRuns62(g,w,h,t){
 const a=runs62(g),d=new Float32Array(w*h),W=g.w62;
 let i=0;
 for(let y=0;y<h;y++){
  const Y=Math.floor((y+.5-t.ty)/t.sy),base=Y*W;
  while(i<a.length&&a[i]<base)i+=2;
  for(let k=i;k<a.length&&a[k]<base+W;k+=2){
   let x=Math.max(0,Math.ceil((a[k]-base)*t.sx+t.tx-.5)),r=Math.min(w,Math.ceil((a[k+1]-base)*t.sx+t.tx-.5));
   if(x<r)d.fill(1,y*w+x,y*w+r)
  }
 }
 return d
}
function wand62(p){
 const W=sourceWidth25,H=sourceHeight25,src=sourceBitmap25,m=maskFor29(current28()),layer=selected28;
 if(W*H>50000000||m?.nodes31?.length>=63)return toast('魔棒支持 5000 万像素以内，每层最多 63 个选区');
 const x=Math.min(W-1,p[0]|0),y=Math.min(H-1,p[1]|0),ref=pickPixel32(x,y).slice(1).match(/../g).map(v=>parseInt(v,16)),opt=op62(m);
 const url=URL.createObjectURL(new Blob(['('+worker62+')()'],{type:'text/javascript'}));
 const task=job62=new Worker(url);URL.revokeObjectURL(url);
 const c=canvas(W,192),q=ctx2(c);let j=0;
 const stop=msg=>{if(task===job62){cancel31();refreshMask29();toast(msg)}};
 function step(d){
  if(task!==job62)return;
  if(src!==sourceBitmap25||selected28!==layer||maskFor29(current28())!==m||busy)return stop('图层已变更，请重新取色');
  if(d.error)return stop(d.error);
  if(d.runs){
   const bytes=new Uint8Array(d.runs.buffer);let str='';
   for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
   accept62({kind:'wand',id:uid31(),pts:[],...opt,angle:0,amount:100,soft:0,on:true,inv:false,w62:W,h62:H,data62:btoa(str)});
   return toast('魔棒选中 '+d.n.toLocaleString()+' 像素')
  }
  const h=Math.min(192,H-j);q.clearRect(0,0,W,h);q.drawImage(src,0,j,W,h,0,0,W,h);
  const data=q.getImageData(0,0,W,h).data;
  task.postMessage({p:data,offset:j*W,done:j+h===H},[data.buffer]);j+=h;
  $('hint31').textContent='读取原片 '+Math.floor(100*j/H)+'% · '+(j===H?'计算选区':'可取消')
 }
 task.onerror=()=>stop('魔棒运算失败');task.onmessage=e=>{try{step(e.data)}catch(err){stop(err.message)}};
 task.postMessage({init:true,w:W,h:H,tol:+$('tol62').value,ref,seed:y*W+x,local:$('local62').checked});step({})
}
const gesture62=window.maskGesture29;
window.maskGesture29={
 start(e){
  if(!['wand','poly'].includes(geo31))return gesture62.start(e);
  if(job62||busy||!maskTarget29)return false;
  const {x,y}=screenToImage25(e.clientX,e.clientY);
  if(x<0||y<0||x>sourceWidth25||y>sourceHeight25)return false;
  const p=[x,y],a=touch62={p,prev:path31.slice(),id:e.pointerId,kind:geo31};
  if(geo31==='wand')return true;
  const z=view25.scale,n=path31.length;let best=12/z,k=-1;
  for(let i=0;i<n;i++){const d=Math.hypot(x-path31[i][0],y-path31[i][1]);if(d<best){k=i;best=d}}
  if(k===0&&n>=3)a.close=true;
  if(k<0){
   if(n>=2000){touch62=null;toast('顶点数已达上限');return false}
   k=n;best=7/z;
   for(let i=1;i<=(n>2?n:n-1);i++){
    const [u,v]=path31[i-1],[r,s]=path31[i%n],dx=r-u,dy=s-v,f=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)),d=Math.hypot(x-u-dx*f,y-v-dy*f);
    if(d<best){best=d;k=i}
   }
   path31.splice(k,0,p)
  }
  chosen62=k;window.outline62();return true
 },
 move(e){
  if(!touch62)return gesture62.move(e);
  if(e.pointerId!==touch62.id)return;
  const p=pos31(e);
  if(Math.hypot(p[0]-touch62.p[0],p[1]-touch62.p[1])*view25.scale>3)touch62.close=false;
  if(touch62.kind==='poly'&&!touch62.close){path31[chosen62]=p;window.outline62()}
 },
 finish(){
  const a=touch62;touch62=null;
  if(!a)return gesture62.finish();
  if(a.kind==='wand')return wand62(a.p);
  if(a.close)commit31();else outline31()
 },
 pinch62(){
  if(touch62){path31=touch62.prev;touch62=null;chosen62=-1;outline31();return}
  if(geo31){draft31=null;if(geo31!=='poly'&&(geo31!=='lasso'||path31.length<3))path31=[];outline31();return}
  if(stroke29?.stroke.points.length>1&&!stroke29.smart44)gesture62.finish();else gesture62.cancel()
 },
 cancel(){if(touch62||geo31)return this.pinch62();gesture62.cancel()}
};
const back62=window.back31;
window.back31=()=>{if(geo31){cancel31();refreshMask29();return true}return back62()};
const maskThumbs62=new WeakMap(),pics62=new WeakMap();
function thumbMask62(m){
 if(!maskThumbs62.has(m))maskThumbs62.set(m,rasterMask29(m,32,32,{sx:32/m.width,sy:32/m.height,tx:0,ty:0}));
 return maskThumbs62.get(m)
}
function picThumb62(p){
 if(!pics62.has(p)){const c=canvas(40,40),n=Math.min(p.width,p.height);ctx2(c).drawImage(p,(p.width-n)/2,(p.height-n)/2,n,n,0,0,40,40);pics62.set(p,c)}
 return pics62.get(p)
}
// One previous composite per live editor. Undo history must not pin full-size ink buffers.

function carry62(m,next,s){
 const entry=inkCache43.get(m);
 if(!s.after43||!entry||m.base31===false)return;
 const [w,h,sx,sy,tx,ty]=entry.key.split(',').map(Number);
 if(w*h>3500000||w*h<4096)return;
 const data=entry.data.slice();paintStroke43(data,w,h,{sx,sy,tx,ty},s);
 inkCache43.delete(m);inkCache43.set(next,{key:entry.key,data});
 processedCache30.delete(m);maskCache29.delete(m)
}
const feedback62=canvas(1,1);feedback62.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:18';$('stage').append(feedback62);
let trail62=null;
function clear62(){if(trail62){feedback62.width=1;trail62=null}}
function ghost62(){
 const s=stroke29?.stroke;if(!s?.after43||stroke29?.smart44)return false;
 const z=view25.scale,el=feedback62,rect=$('stage').getBoundingClientRect();
 if(trail62?.s!==s){trail62={s,n:0};el.width=rect.width;el.height=rect.height}
 const q=ctx2(el);
 q.setTransform(z,0,0,z,rect.width/2+view25.panX-sourceWidth25*z/2,rect.height/2+view25.panY-sourceHeight25*z/2);
 q.lineWidth=s.size;q.lineJoin=q.lineCap='round';q.strokeStyle=(maskFor29(current28())?.inverted?255-s.gray:s.gray)?'#ff4f46':'#50baff';q.globalAlpha=.15+.32*s.opacity/100;
 q.beginPath();q.moveTo(...s.points[Math.max(0,trail62.n-1)]);
 for(;trail62.n<s.points.length;trail62.n++)q.lineTo(...s.points[trail62.n]);
 q.stroke();return true
}
const endInk62=finishStroke29,abortInk62=cancelStroke29;
finishStroke29=function(){clear62();return endInk62()};
cancelStroke29=function(){clear62();return abortInk62()};
