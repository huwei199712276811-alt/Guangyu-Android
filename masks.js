let sampleNode32=null;
const lin32=Float64Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
function pickPixel32(px,py){
 const c=canvas(1,1),x=ctx2(c);
 x.drawImage(sourceBitmap25,clamp(Math.floor(px),0,sourceWidth25-1),clamp(Math.floor(py),0,sourceHeight25-1),1,1,0,0,1,1);
 return '#'+Array.from(x.getImageData(0,0,1,1).data.slice(0,3),v=>v.toString(16).padStart(2,'0')).join('')
}
function lab32(r,g,b,o){
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 o[0]=.2104542553*l+.793617785*m-.0040720468*s;
 o[1]=1.9779984951*l-2.428592205*m+.4505937099*s;
 o[2]=.0259040371*l+.7827717662*m-.808675766*s
}
function range32(g,w,h,t){
 const result=new Float32Array(w*h);
 const bitmap=t.source35||sourceBitmap25;
 if(!bitmap)return result;
 const c=canvas(w,h),x=ctx2(c),color=g.kind==='color',ref=[],o=[];
 if(color)lab32(...g.ref.slice(1).match(/../g).map(v=>lin32[parseInt(v,16)]),ref);
 x.drawImage(bitmap,t.tx,t.ty,bitmap.width*t.sx,bitmap.height*t.sy);
 const p=x.getImageData(0,0,w,h).data;c.width=0;
 for(let i=0,j=0;i<result.length;i++,j+=4){
  if(!p[j+3])continue;
  const r=lin32[p[j]],green=lin32[p[j+1]],b=lin32[p[j+2]];
  let gap;
  if(color){
   lab32(r,green,b,o);gap=100*Math.sqrt((o[0]-ref[0])**2+(o[1]-ref[1])**2+(o[2]-ref[2])**2)-g.tolerance
  }else{
   const y=100*(.2126*r+.7152*green+.0722*b);gap=Math.max(g.low-y,y-g.high)
  }
  if(gap<=1e-9)result[i]=1;
  else if(gap<g.soft){const u=1-gap/g.soft;result[i]=u*u*(3-2*u)}
 }
 return result
}
// One optional brush/raster base plus independently composited geometry.
const types31={linear:'线性',radial:'径向',rect:'矩形',ellipse:'椭圆',poly:'多边形',lasso:'套索',lum:'亮度',color:'颜色'};
const ops31={add:'加选',sub:'减选',and:'交集',xor:'异或',replace:'替换'};
function combine31(a,b,op){
 switch(op){case 'add':return a+b-a*b;case 'sub':return a*(1-b);case 'and':return a*b;case 'xor':return a*(1-b)+b*(1-a);default:return b}
}
function valid31(g,m){
 const v=g.pts;
 if(!Array.isArray(v)||v.length>2000||!v.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=m.width&&p[1]>=0&&p[1]<=m.height))return false;
 if(g.kind==='wand')return !v.length&&validRuns62(g,m);
 if(g.kind==='lum')return !v.length&&[g.low,g.high].every(Number.isFinite)&&g.low>=0&&g.high<=100&&g.low<=g.high;
 if(g.kind==='color')return !v.length&&typeof g.ref==='string'&&/^#[a-fA-F0-9]{6}$/.test(g.ref)&&Number.isFinite(g.tolerance)&&g.tolerance>=0&&g.tolerance<=100;
 if(g.kind==='poly'||g.kind==='lasso')return new Set(v.map(p=>p.join(','))).size>=3;
 if(v.length!==2)return false;
 const dx=Math.abs(v[1][0]-v[0][0]),dy=Math.abs(v[1][1]-v[0][1]);
 return g.kind==='linear'?Math.hypot(dx,dy)>.01:dx>=1&&dy>=1;
}
function validate31(m){
 const nodes=m.nodes31??[];
 if(m.base31!==undefined&&typeof m.base31!=='boolean')throw Error('底层开关无效');
 if(!Array.isArray(nodes)||nodes.length>63||new Set(nodes.map(g=>g.id)).size!==nodes.length)throw Error('选区数量或编号无效');
 for(const g of nodes)if((g.ink62!==undefined&&(!Number.isInteger(g.ink62)||g.ink62<0||g.ink62>300))||(g.flip62!==undefined&&typeof g.flip62!=='boolean')||!Object.hasOwn(types31,g.kind)||!Object.hasOwn(ops31,g.op)||typeof g.id!=='string'||typeof g.on!=='boolean'||typeof g.inv!=='boolean'||![g.angle,g.soft,g.amount].every(Number.isFinite)||Math.abs(g.angle)>180||g.soft<0||g.soft>100||g.amount<0||g.amount>100||!valid31(g,m))throw Error('选区参数无效');
}
function coverage31(g,w,h,t){
 if(g.kind==='wand')return coverRuns62(g,w,h,t);
 if(g.kind==='lum'||g.kind==='color')return range32(g,w,h,t);
 const [[ax,ay],[bx,by]]=g.pts,dx=bx-ax,dy=by-ay,cx=ax+dx/2,cy=ay+dy/2;
 const out=new Float32Array(w*h),rx=Math.abs(dx/2),ry=Math.abs(dy/2),rad=g.angle*Math.PI/180;
 const cs=Math.cos(rad),sn=Math.sin(rad),soft=g.soft*.01;
 if(g.kind==='poly'||g.kind==='lasso'){
  const c=canvas(w,h),x=ctx2(c);
  x.setTransform(t.sx,0,0,t.sy,t.tx,t.ty);x.beginPath();for(const p of g.pts)x.lineTo(...p);
  x.closePath();x.fill('evenodd');const raw=x.getImageData(0,0,w,h).data;
  for(let i=0;i<out.length;i++)out[i]=raw[4*i+3]/255;
  c.width=0;return out
 }
 for(let j=0,i=0;j<h;j++){
  const y=(j+.5-t.ty)/t.sy;
  for(let k=0;k<w;k++,i++){
   const x=(k+.5-t.tx)/t.sx;
   if(g.kind==='linear'){out[i]=1-clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));continue}
   const u=((x-cx)*cs+(y-cy)*sn)/rx,v=((y-cy)*cs-(x-cx)*sn)/ry;
   const r=g.kind==='rect'?Math.max(Math.abs(u),Math.abs(v)):Math.sqrt(u*u+v*v);
   const edge=clamp((1-r)/(soft||1));
   out[i]=soft?edge*edge*(3-2*edge):clamp((1-r)*Math.min(rx*t.sx,ry*t.sy)+.5)
  }
 }
 return out
}
const rawBrush31=rasterRaw30;
rasterRaw30=function(m,w,h,t,extra=null){
 if(!m.nodes31?.length&&m.base31!==false)return rawBrush31(m,w,h,t,extra);
 let a=null;
 if(m.base31!==false||extra){a=Float32Array.from(rawBrush31(m,w,h,t,extra),v=>v/255)}
 for(const g of m.nodes31||[]){
  if(!g.on)continue;
  const b=coverage31(g,w,h,t);
  for(let i=0;i<b.length;i++){const v=(g.inv?1-b[i]:b[i])*g.amount/100;b[i]=combineVisible62(a?.[i],v,g)}
  a=b;
 }
 if(!a)return new Float32Array(w*h).fill(255);
 for(let i=0;i<a.length;i++)a[i]*=255;return a
};
let geo31=null,path31=[],draft31=null,activeNode31=null;
const panel31=document.createElement('section');panel31.id='geoPanel31';
maskUI29.firstElementChild.after(panel31);
panel31.innerHTML='<div class="row" id="shapes31"></div><p id="hint31" class="note"></p><div class="row"><button id="close31">闭合多边形</button><button id="cancel31">取消绘制</button></div><div id="nodes31"></div><div id="detail31"></div>';
const overlay31=canvas(1,1);overlay31.style.cssText='position:absolute;inset:0;z-index:20;width:100%;height:100%;pointer-events:none';$('stage').append(overlay31);
function outline31(){
 const r=$('stage').getBoundingClientRect(),z=view25.scale||1;
 if(overlay31.width!==Math.round(r.width*2)||overlay31.height!==Math.round(r.height*2)){overlay31.width=Math.round(r.width*2);overlay31.height=Math.round(r.height*2)}else{const q=ctx2(overlay31);q.resetTransform();q.clearRect(0,0,overlay31.width,overlay31.height)}
 if(!geo31||!path31.length)return;
 const x=ctx2(overlay31);
 x.scale(2,2);x.translate(r.width/2+view25.panX-sourceWidth25*z/2,r.height/2+view25.panY-sourceHeight25*z/2);
 x.strokeStyle='#ffd18a';x.lineWidth=2;x.fillStyle='#ffc06f38';x.beginPath();
 const [a,b]=path31.map(p=>p.map(q=>q*z));
 if(b&&geo31==='rect')x.rect(...a,b[0]-a[0],b[1]-a[1]);
 else if(b&&['ellipse','radial'].includes(geo31))x.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])/2,Math.abs(a[1]-b[1])/2,0,0,2*Math.PI);
 else{for(const [u,v] of path31)x.lineTo(u*z,v*z)}
 if(geo31==='poly'&&path31.length>2)x.closePath();
 x.fill('evenodd');x.stroke();
 if(geo31==='poly'){x.fillStyle='#101211';x.strokeStyle='#d2ff83';for(const [u,v] of path31){x.beginPath();x.arc(u*z,v*z,4,0,7);x.fill();x.stroke()}}
 x.fillStyle='#ffbf64';x.beginPath();x.arc(...a,4,0,7);x.fill()
}
function cancel31(){window.clearTool62?.();sampleNode32=null;path31=[];draft31=null;geo31=null;outline31()}
const cancelBefore31=cancelStroke29;
cancelStroke29=function(){cancelBefore31();cancel31()};
function start31(kind){
 if(busy||!sourceWidth25)return toast('请先导入照片');
 if(!maskTarget29)enterMask29();
 cancelStroke29();maskTool29='pan';geo31=kind;
 if(['lum','color'].includes(kind)){commit31();$('detail31').scrollIntoView({block:'nearest'});return}
 refreshMask29()
}
for(const [key,name] of Object.entries(types31)){
 const b=document.createElement('button');b.textContent='＋'+name;b.id=key+'31';b.onclick=()=>start31(key);$('shapes31').append(b)
}
function commit31(){
 const m=maskFor29(current28()),g={kind:geo31,id:uid31(),pts:path31,...op62(m),angle:0,amount:100,soft:geo31==='radial'?70:0,on:true,inv:false};
 if(g.kind==='lum')Object.assign(g,{low:35,high:100,soft:8});
 if(g.kind==='color')Object.assign(g,{ref:pickPixel32(sourceWidth25/2,sourceHeight25/2),tolerance:8,soft:6});
 if(!valid31(g,m||newMask29(0))){toast('选区过小，请重新绘制');path31=[];outline31();return}
 if(!edit62&&(m?.nodes31?.length||0)>=63){toast('每层最多 63 个选区');cancel31();refreshMask29();return}
 accept62(g);
}
$('close31').onclick=()=>{if(path31.length<3)return toast('至少需要三个顶点');commit31()};
$('cancel31').onclick=()=>{cancel31();refreshMask29()};
function pos31(e){
 const p=screenToImage25(e.clientX,e.clientY);return [clamp(p.x,0,sourceWidth25),clamp(p.y,0,sourceHeight25)]
}
const brush31=window.maskGesture29;
window.maskGesture29={
 start(e){
  if(sampleNode32&&maskTarget29&&!busy){
   const p=screenToImage25(e.clientX,e.clientY);
   if(p.x<0||p.y<0||p.x>=sourceWidth25||p.y>=sourceHeight25)return false;
   const ref=pickPixel32(p.x,p.y),id=sampleNode32;sampleNode32=null;
   if(maskFor29(current28())?.nodes31?.some(n=>n.id===id&&n.kind==='color'))amend31(id,{ref});
   toast('原片取色 '+ref.toUpperCase());return true
  }
  if(!geo31)return brush31.start(e);
  if(!maskTarget29||busy)return false;
  const p=screenToImage25(e.clientX,e.clientY);
  if(p.x<0||p.y<0||p.x>sourceWidth25||p.y>sourceHeight25)return false;
  if(path31.length>=2000){toast('顶点数已达上限，请闭合');return false}
  draft31={layer:selected28,asset:maskKey29(),id:e.pointerId};
  path31.push([p.x,p.y]);outline31();return true
 },
 move(e){
  if(!geo31)return brush31.move(e);
  if(!draft31||e.pointerId!==draft31.id||geo31==='poly')return;
  const p=pos31(e),a=path31.at(-1);
  if(geo31==='lasso'){
   if(path31.length>=2000)path31=path31.filter((_,i)=>!(i%2))
   if(Math.hypot(a[0]-p[0],a[1]-p[1])*view25.scale<1.1)return;path31.push(p)
  }else path31[1]=p;
  window.outline62()
 },
 finish(){
  if(!geo31)return brush31.finish();
  if(!draft31||draft31.layer!==selected28||draft31.asset!==maskKey29())return cancel31();
  draft31=null;if(geo31!=='poly')commit31()
 },
 cancel(){cancelStroke29();refreshMask29()}
};
window.addEventListener('blur',()=>{if(stroke29||touch62||draft31)window.maskGesture29.pinch62()});
const refresh31=refreshMask29;
function amend31(id,patch){
 maskChange29(m=>({...m,nodes31:m.nodes31.map(g=>g.id===id?{...g,...patch}:g)}))
}
refreshMask29=function(){
 refresh31();
 const m=maskFor29(current28()),arr=m?.nodes31||[];
 panel31.hidden=!maskTarget29&&$('stackBody28').hidden;
 $('hint31').textContent=geo31?(geo31==='poly'?'在照片上依次点选顶点，然后闭合。':geo31==='linear'?'在照片上拖动，从白端画到黑端。':'在照片上拖动绘制，松手完成。'):'形状请在照片上绘制。亮度和颜色按原片选取，白显黑隐。';
 $('close31').hidden=geo31!=='poly';$('cancel31').hidden=!geo31;
 for(const b of $('shapes31').children)b.classList.toggle('selected',b.id===geo31+'31');
 const list=$('nodes31'),detail=$('detail31');list.replaceChildren();detail.replaceChildren();
 if(!m||!maskTarget29)return;
 const btn=(el,label,fn,id)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(id)b.id=id;el.append(b);return b};
 if(arr.length)btn(list,(m.base31===false?'○ ':'● ')+'底层画笔 / 灰度图',()=>maskChange29(q=>({...q,base31:q.base31===false})),'base31');
 if(!arr.some(n=>n.id===activeNode31))activeNode31=arr.at(-1)?.id;
 for(const [i,g] of arr.entries()){
  const row=document.createElement('div');row.className='row';list.append(row);
  btn(row,g.on?'●':'○',()=>amend31(g.id,{on:!g.on})).ariaLabel='启停选区';
  btn(row,(i+1)+' · '+types31[g.kind]+(g.inv?' 反相':''),()=>{activeNode31=g.id;refreshMask29()}).classList.toggle('selected',activeNode31===g.id);
  const sel=document.createElement('select');sel.ariaLabel='组合方式';for(const [k,v] of Object.entries(ops31))sel.add(new Option(v,k));sel.value=g.op;
  sel.onchange=()=>amend31(g.id,{op:sel.value});row.append(sel);
 }
 const i=arr.findIndex(n=>n.id===activeNode31),g=arr[i];if(!g)return;
 const row=document.createElement('div');row.className='row';detail.append(row);
 btn(row,'反相',()=>amend31(g.id,{inv:!g.inv}),'invertGeo31');
 for(const d of [-1,1])btn(row,d<0?'上移':'下移',()=>maskChange29(q=>{const a=[...q.nodes31];[a[i],a[i+d]]=[a[i+d],a[i]];return {...q,nodes31:a}})).disabled=!arr[i+d];
 btn(row,'复制',()=>{if(arr.length>=63)return toast('已到上限');activeNode31=uid31();maskChange29(q=>({...q,nodes31:[...arr,{...g,id:activeNode31}]}))});
 btn(row,'删除',()=>maskChange29(q=>({...q,nodes31:arr.filter(n=>n.id!==g.id)})),'deleteGeo31');
 const numeric=(label,value,min,max,set,id)=>{
  const el=document.createElement('label');el.textContent=label;
  const input=document.createElement('input');Object.assign(input,{type:'number',min,max,step:'any',value:+value.toFixed(3),id});
  input.onchange=()=>{const v=input.valueAsNumber;if(!Number.isFinite(v)||v<min||v>max){input.value=value;return toast('超出范围 '+min+'–'+max)}set(v)};
  el.append(input);detail.append(el)
 };
 numeric('强度 %',g.amount,0,100,v=>amend31(g.id,{amount:v}),'amount31');
 if(g.kind==='lum'){
  numeric('最低亮度 %',g.low,0,g.high,v=>amend31(g.id,{low:v}),'low32');
  numeric('最高亮度 %',g.high,g.low,100,v=>amend31(g.id,{high:v}),'high32')
 }
 if(g.kind==='color'){
  const label=document.createElement('label'),pick=document.createElement('input');label.textContent=g.ref.toUpperCase();
  Object.assign(pick,{type:'color',id:'ref32',value:g.ref,onchange:()=>amend31(g.id,{ref:pick.value})});label.append(pick);detail.append(label);
  btn(detail,sampleNode32===g.id?'取消取色':'从原片取色',()=>{if(pickMode23)$('pickColor23').click();sampleNode32=sampleNode32===g.id?null:g.id;refreshMask29();if(sampleNode32)toast('点按照片选取原片颜色')},'sample32');
  numeric('容差 × 100',g.tolerance,0,100,v=>amend31(g.id,{tolerance:v}),'tolerance32')
 }
 if(['lum','color'].includes(g.kind))numeric('过渡宽度',g.soft,0,100,v=>amend31(g.id,{soft:v}),'soft32');
 if(['ellipse','rect','radial'].includes(g.kind)){
  numeric('旋转 °',g.angle,-180,180,v=>amend31(g.id,{angle:v}),'angle31');
  numeric('柔边 %',g.soft,0,100,v=>amend31(g.id,{soft:v}),'soft31')
 }
 if(['poly','lasso'].includes(g.kind))btn(row,'编辑顶点',()=>editVertices62(g),'vertices62');
 if(g.pts.length===2)for(let j=0;j<2;j++)for(let k=0;k<2;k++)numeric('XY'[k]+(j+1)+' px',g.pts[j][k],0,k?m.height:m.width,v=>{
  const pts=g.pts.map(p=>p.slice());pts[j][k]=v;
  if(!valid31({...g,pts},m)){refreshMask29();return toast('选区尺寸无效')}amend31(g.id,{pts})
 },'point31'+j+k);
};

function blocked31(){const ids=new Set(src.map(asset31));return stack28?.filter(l=>l.visible&&l.opacity>0&&Object.entries(l.masks29||{}).some(([id,m])=>ids.has(id)&&m.enabled&&m.density>0&&(m.base31!==false||m.nodes31?.some(n=>n.on))))||[]}
function guard31(fn){return function(){const stop=blocked31();if(stop.length){const t='空间蒙版无法写入全局 CUBE · '+stop.map(l=>l.name).join('、')+'。请导出图片或选中层映射。';err(t);toast(t);return}return fn.call(this)}}
$('cubeExport').onclick=guard31(oldCubeExport29);
$('saveCurrent23').onclick=guard31($('saveCurrent23').onclick);
