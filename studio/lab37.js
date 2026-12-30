// GPL-3.0-or-later. Mobile darkroom controls, dedicated serial WASM worker.
const [stocks37,papers37]=__STOCKS__,all37=[...stocks37,...papers37].map(x=>x[0]).sort();
const defs37=[
 ['胶片曝光',-8,8,.05,0,' EV'],['显影反差',.55,1.6,.01,1,''],['DIR 成色耦合',0,4,.05,1,''],
 ['印放曝光',-2,2,.05,0,' EV'],['黄滤色',-30,30,.5,0,' CC'],['品红滤色',-30,30,.5,0,' CC'],['预闪曝光',0,1,.001,0,''],
 ['相纸反差',.6,1.5,.01,1,''],['显影液衰减',0,1,.01,0,''],['扫描增益',-2,2,.05,0,' EV'],['冷暖偏移',-.65,.65,.01,0,''],['杂散光',0,.06,.001,0,''],
 ['颗粒',0,100,1,14,'%'],['红色光晕',0,100,1,12,'%'],['柔光扩散',0,100,1,0,'%'],['扫描锐度',0,100,1,0,'%'],['暗角',0,100,1,0,'%'],['底片长边',3,300,1,36,' mm']
];
const printFields354=[
 ['快速层反差',.6,1.5,.01,1,''],['慢速层反差',.6,1.5,.01,1,''],
 ['红层反差',.6,1.5,.01,1,''],['绿层反差',.6,1.5,.01,1,''],['蓝层反差',.6,1.5,.01,1,''],
 ['预闪黄滤色',-30,30,.5,0,' CC'],['预闪品红滤色',-30,30,.5,0,' CC']
];
const defaults354=()=>printFields354.map(f=>f[4]);
const validPrint354=s=>s.print354===undefined||Array.isArray(s.print354)&&s.print354.length===7&&s.print354.every((v,i)=>Number.isFinite(v)&&v>=printFields354[i][1]&&v<=printFields354[i][2]);
const fresh37=()=>({film:'kodak_portra_400',paper:'kodak_portra_endura',filter:0,grade:'2',v:defs37.map(d=>d[4])});
const lab37=el32('dialog',{id:'lab37',ariaLabel:'光谱暗房'},`<div class="bar37"><button id="dismiss37">取消</button><b>光谱暗房</b><button id="commit37" class="primary">加入图层</button></div>
<div id="proofArea37"><canvas id="proofLab37"></canvas><button id="proofHint37">原片小样</button></div>
<div class="labInfo37"><button id="reset37">重置</button><span id="info37" role="status"></span><button id="hold37">按住原图</button></div>
<div id="bottom37"><div id="tabs37"></div><div id="options37"></div></div>`);
body32.append(lab37);
let engine37,ready37,running37=false,queue37,timer37,revision37=0,session37=0,applying37=false,photo37,state37,working37,tab37,proofData37,hold37=false,cache37=null,target37;
function call37(q,transfer=[]){
 return new Promise((res,rej)=>{
  engine37.onmessage=({data})=>data.error?rej(Error(data.error)):res(data);
  engine37.onerror=e=>rej(Error(e.message||'光谱引擎启动失败'));
  engine37.postMessage(q,transfer)
 })
}
async function start37(){
 const [binary,resources]=await Promise.all(['photo.wasm','materials.bin'].map(async name=>{
  const r=await fetch('./lab/'+name);if(!r.ok)throw Error('读取失败 '+name);return r.arrayBuffer()
 }));
 if(resources.byteLength<20000000)throw Error('请使用完整安卓安装包');
 const url=URL.createObjectURL(new Blob([__WORKER37__],{type:'text/javascript'}));
 try{engine37=new Worker(url);await call37({binary,resources},[binary,resources])}finally{URL.revokeObjectURL(url)}
}
function valid37(s){return !!s&&validPrint354(s)&&frameValid68(s.frame68)&&Array.isArray(s.v)&&s.v.length===defs37.length&&s.v.every((v,i)=>Number.isFinite(v)&&v>=defs37[i][1]&&v<=defs37[i][2])&&stocks37.some(x=>x[0]===s.film)&&papers37.some(x=>x[0]===s.paper)&&Number.isInteger(s.filter)&&s.filter>=0&&s.filter<=8&&['00','0','1','2','3','4','5'].includes(s.grade)}
function setup37(s){
 const film=stocks37.find(x=>x[0]===s.film);
 const p=film[3]?'ilford_multigrade_iv_rc':film[2]?'kodak_portra_endura':s.paper;
 const paper=papers37.find(x=>x[0]===p),cfg=s.v.slice(0,12);cfg.push(s.filter);
 const fields=film[2]?defaults354():(s.print354||defaults354()).slice();
 if(film[3])fields.splice(2,5,1,1,1,0,0);
 if(!cfg[6])fields[5]=fields[6]=0;
 cfg.push(...fields);
 if(film[3]){
  const g=__GRADES__[s.grade]||__GRADES__['2'];cfg[3]+=Math.log2(g.print_exposure);cfg[4]=g.y_filter_neutral-68;cfg[5]=g.m_filter_neutral
 }
 return {film:all37.indexOf(s.film),paper:all37.indexOf(p),cfg,label:film[1]+' · '+(film[2]?'反转直扫':film[3]?'银盐 '+s.grade:paper[1].replace(/^(Kodak |Fujifilm )?(Professional )?/,'').trim())}
}
const info37=$('info37'),proofCanvas37=$('proofLab37');
function paintLab37(){
 const d=hold37?proofData37:working37||proofData37;if(!d)return;
 proofBorder68(d);
 $('proofHint37').textContent=(hold37?'原片':working37?'单层小样':'原片')+' · '+labView40.z.toFixed(1)+'× · '+(labView40.z>1?'全图':'放大')
}
function preview37(lut,s){
 labPreview40=[lut,s];
 const {width:w,height:h}=proofData37,d=new Uint8ClampedArray(proofData37.data);applyPixels(lut,d);
 if(s.v.slice(12,17).some(x=>x))texture37(d,w,h,s.v,{sx:labView40.z,sy:labView40.z,tx:-labView40.x*w*labView40.z,ty:-labView40.y*h*labView40.z},{width:w,height:h});
 working37=new ImageData(d,w,h);paintLab37()
}
async function pump37(){
 if(!queue37||running37)return;
 const q=queue37;queue37=null;running37=true;
 const live=()=>q.id===revision37&&q.session===session37&&lab37.open;
 try{
  const conf=setup37(q.s),key=JSON.stringify([conf,q.n]);
  if(key!==cache37?.key){
   await (ready37??=start37());
   if(!live())return;
   const {a}=await call37({...conf,n:q.n});cache37={key,lut:{name:conf.label,derived31:true,n:q.n,lo:[0,0,0],hi:[1,1,1],data:a}}
  }
  if(!live())return;
  const lut=cache37.lut;
  if(!q.apply){preview37(lut,q.s);info37.textContent=conf.label;lab37.dataset.ready='1';return}
  if(busy||photo37!==window.loadedPhoto33||photo37!==pairs[active]?.s||target37!==selected28)throw Error('编辑目标已变化，请重新打开暗房');
  const edit=!!current28()?.lab37;
  if(!edit&&stack28?.length>=128)throw Error('图层已满');
  mutate28(()=>{
   const l=edit?current28():blank28('cube');
   if(!edit)stack28.push(l);
   l.base=lut;l.name=lut.name;l.lab37=bind349(l,q.s,photo37);l.size=33;delete l.look35;
   load28(l)
  });
  mode='b';updateMode();finish37();lab37.close();open32('film');toast(edit?'已更新光谱层':'已加入光谱层')
 }catch(ex){
  if(live()){info37.textContent='计算失败 · '+ex.message;info37.title=ex.message;lab37.dataset.ready='error';finish37()}
  engine37?.terminate();engine37=ready37=cache37=null
 }finally{running37=false;if(queue37)pump37()}
}
function finish37(){applying37=false;$('bottom37').inert=false;for(const k of ['commit37','reset37','dismiss37'])$(k).disabled=false}
function ask37(apply=false){
 if(applying37||!lab37.open)return;
 clearTimeout(timer37);revision37++;queue37=null;
 lab37.dataset.ready='0';info37.textContent=apply?'正在生成 33³ 映射…':!ready37?'正在载入本机光谱库…':'更新小样…';
 if(apply){applying37=true;$('bottom37').inert=true;for(const k of ['commit37','reset37','dismiss37'])$(k).disabled=true}
 timer37=setTimeout(()=>{queue37={s:clone(state37),n:apply?33:17,apply,id:revision37,session:session37};pump37()},apply?0:95)
}
function control37(i,extended=false){
 const params=extended?(state37.print354??=defaults354()):state37.v;
 const [name,min,max,step,zero,unit]=(extended?printFields354:defs37)[i];
 const row=node36('div','','range37'),label=node36('label',name),v=el32('input',{id:(extended?'print354_':'r37_')+i,type:'range',min,max,step,value:params[i]}),out=button36('',()=>{v.value=zero;v.oninput()});
 label.htmlFor=v.id;out.title='恢复默认值';out.textContent=v.value+unit;
 v.oninput=()=>{params[i]=+v.value;out.textContent=v.value+unit;
  if(!extended&&i===6)for(const k of [5,6]){const x=$('print354_'+k);if(x)x.disabled=!params[6]}
  ask37()};
 row.append(label,v,out);return row
}
const stockBy37=()=>stocks37.find(x=>x[0]===state37.film);
function drawLab37(){
 const area=$('options37'),tabs=$('tabs37'),film=stockBy37(),positive=film[2],bw=film[3];
 area.replaceChildren();tabs.replaceChildren();
 if(positive&&tab37===2)tab37=0;
 ['胶片','显影','印放','扫描','质感','配方','试样','片边'].forEach((t,i)=>{
  if(i===2&&positive)return;
  const b=button36(t,()=>{tab37=i;drawLab37()},tab37===i?'on37':'');b.id='tab37_'+i;tabs.append(b)
 });
 function select(id,name,opts,val,fn){
  const row=node36('label',name,'sel37'),s=el32('select',{id});
  for(const [k,title] of opts)s.add(new Option(title,k));s.value=val;s.onchange=()=>{fn(s.value);ask37()};row.append(s);area.append(row);return s
 }
 function controls(...i){i.forEach(j=>area.append(control37(j)))}
 if(tab37===0){
  const proofBar=node36('div','','proofKeys68');
  proofBar.append(button36('胶片 / 相纸试样',()=>{tab37=6;drawLab37()}),button36('画布与片边',()=>{tab37=7;drawLab37()}));area.append(proofBar);
  const cat=x=>x[2]?'反转片':x[3]?'黑白片':x[0].includes('vision')?'电影负片':'彩色负片';
  const groups=['彩色负片','电影负片','反转片','黑白片'];
  select('category37','片种',groups.map(g=>[g,g]),cat(film),k=>{state37.film=stocks37.find(x=>cat(x)===k)[0];drawLab37()});
  select('film37','胶片',stocks37.filter(x=>cat(x)===cat(film)),state37.film,k=>{state37.film=k;drawLab37()});
  if(!positive&&!bw)select('paper37','印相',papers37.filter(x=>!x[3]),state37.paper,k=>state37.paper=k);
  if(bw)select('paperGrade37','银盐号数',['00','0','1','2','3','4','5'].map(x=>[x,'Ilford Multigrade IV RC · '+x]),state37.grade,k=>state37.grade=k);
  if(positive)area.append(node36('p','反转片直接透射扫描，无需选择印相纸。'));
  select('filter37','镜前滤镜',['无','W8 黄','W11 黄绿','W12 深黄','W15 浓黄','W21 橙','W25 红','W47 蓝','W58 绿'].map((s,i)=>[i,s]),state37.filter,k=>state37.filter=+k)
 }else if(tab37===1)controls(0,10,1,2);
 else if(tab37===2){
  controls(3,7,8,6);if(!bw)controls(4,5);
  const detail=node36('details');detail.append(node36('summary','分层反差与预闪滤色'));
  for(let i=0;i<(bw?2:7);i++){
   const row=control37(i,true);if(i>=5)row.querySelector('input').disabled=!state37.v[6];
   detail.append(row)
  }
  if(!bw)detail.append(node36('p','预闪曝光大于零时启用预闪滤色。只改变印相曝光，不修改原片。'));
  area.append(detail)
 }
 else if(tab37===3){controls(9,11,15,16)}
 else if(tab37===4){
  controls(12,13,14,17);area.append(node36('p','质感为手机端空间效果。要导出全局 CUBE，请将质感、扫描锐度和暗角设为 0。'))
 }else if(tab37===6){contact68(area)}else if(tab37===7){canvasOptions68(area)}else{
  let library=[];try{library=JSON.parse(localStorage.labPresets37||'[]').filter(q=>valid37(q.s))}catch{}
  function save(){try{localStorage.labPresets37=JSON.stringify(library);drawLab37()}catch{info37.textContent='未能保存配方'}}
  const name=el32('input',{placeholder:'配方名称',id:'name37',maxLength:32});
  const row=node36('div','','preset37');row.append(name,button36('保存配方',()=>{library.unshift({name:name.value.trim()||stockBy37()[1],s:clone(state37)});save()}));area.append(row);
  for(const [i,p] of library.entries()){
   const row=node36('div','','preset37');
   row.append(button36(p.name,()=>{state37=clone(p.s);tab37=0;drawLab37();ask37()}),button36('删除',()=>{if(confirm('删除这份配方？')){library.splice(i,1);save()}}));area.append(row)
  }
  if(!library.length)area.append(node36('p','保存胶片、相纸和全部暗房设置，方便下次套用。'))
 }
 area.scrollTop=0;
 if(!reduce37())area.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:155,easing:'ease-out'})
}
let idle37;
function release37(){
 if(lab37.open)return;
 if(running37){idle37=setTimeout(release37,5000);return}
 engine37?.terminate();engine37=ready37=cache37=null
}
function openLab37(){
 if(busy)return;
 if(!sourceBitmap25||!preview||pairs[active]?.s!==window.loadedPhoto33)return toast('请先打开一张照片');
 const l=current28();target37=selected28;photo37=window.loadedPhoto33;
 state37=valid37(l?.lab37)?clone(l.lab37):fresh37();
 if(l?.lab37?.frames349){state37.frame68=clone(frame349(l,asset31(photo37))||null);delete state37.frames349;delete state37.default349}
 if(l?.base?.print31&&!l.lab37){const k=l.base.print31;state37.film=['kodak_portra_400','kodak_gold_200','kodak_ektar_100','fujifilm_c200','fujifilm_pro_400h','kodak_vision3_500t'][k[0]]||state37.film;state37.paper=['kodak_portra_endura','kodak_supra_endura','fujifilm_crystal_archive_typeii','kodak_2383'][k[1]]||state37.paper}
 $('commit37').textContent=l?.lab37?'更新本层':'加入图层';session37++;tab37=0;hold37=false;
 const s=Math.min(1,800/Math.max(sourceWidth25,sourceHeight25)),c=proofCanvas37;
 c.width=Math.max(1,Math.round(sourceWidth25*s));c.height=Math.max(1,Math.round(sourceHeight25*s));
 const x=ctx2(c);x.drawImage(sourceBitmap25,0,0,c.width,c.height);proofData37=x.getImageData(0,0,c.width,c.height);working37=null;
 resetLab40();clearTimeout(idle37);paintLab37();lab37.showModal();drawLab37();ask37()
}
const labButton37=button36('光谱暗房  ↗',openLab37);labButton37.id='openLab37';$('replace31').after(labButton37);
$('commit37').onclick=()=>ask37(true);
$('reset37').onclick=()=>{state37=fresh37();drawLab37();ask37()};
$('dismiss37').onclick=()=>lab37.close();
lab37.oncancel=e=>{if(applying37)e.preventDefault()};
lab37.onclose=()=>{resetLab40();session37++;clearTimeout(timer37);queue37=null;proofData37=working37=null;proofCanvas37.width=1;clearTimeout(idle37);idle37=setTimeout(release37,45000)};
$('hold37').onpointerdown=e=>{hold37=true;e.currentTarget.setPointerCapture(e.pointerId);paintLab37()};
$('hold37').onpointerup=$('hold37').onpointercancel=$('hold37').onlostpointercapture=()=>{hold37=false;paintLab37()};
const prev37=window.back31;window.back31=()=>{if(lab37.open){if(!applying37)lab37.close();return true}return prev37()};

// Darkroom proof uses its own LUT, but reads pixels directly from the same original.
let labView40,labFrame40,labPreview40;
const fingersLab40=new Map();
function resetLab40(){
 fingersLab40.clear();labView40={x:0,y:0,z:1};labPreview40=null;cancelAnimationFrame(labFrame40)
}
function redrawLab40(){
 if(!lab37.open||!proofData37||!sourceBitmap25)return;
 const {x,y,z}=labView40,c=proofCanvas37,g=ctx2(c);
 g.clearRect(0,0,c.width,c.height);
 g.drawImage(sourceBitmap25,x*sourceWidth25,y*sourceHeight25,sourceWidth25/z,sourceHeight25/z,0,0,c.width,c.height);
 proofData37=g.getImageData(0,0,c.width,c.height);
 if(labPreview40)preview37(...labPreview40);else paintLab37()
}
function labCoord40(e){
 const b=proofCanvas37.getBoundingClientRect(),s=Math.min(b.width/sourceWidth25,b.height/sourceHeight25);
 return {x:.5+(e.clientX-b.left-b.width/2)/(sourceWidth25*s),y:.5+(e.clientY-b.top-b.height/2)/(sourceHeight25*s)}
}
function labGesture40(){
 const [u,v=u]=Array.from(fingersLab40.values());
 return {x:(u.x+v.x)/2,y:(u.y+v.y)/2,d:Math.max(1,Math.hypot((u.x-v.x)*sourceWidth25,(u.y-v.y)*sourceHeight25))}
}
proofCanvas37.onpointerdown=e=>{
 if(fingersLab40.size>=2||applying37)return;
 fingersLab40.set(e.pointerId,labCoord40(e));proofCanvas37.setPointerCapture(e.pointerId)
};
proofCanvas37.onpointermove=e=>{
 if(!fingersLab40.has(e.pointerId)||applying37)return;
 const a=labGesture40();fingersLab40.set(e.pointerId,labCoord40(e));const b=labGesture40(),v=labView40;
 const z=clamp(v.z*b.d/a.d,1,16);
 labView40={x:clamp(v.x+a.x/v.z-b.x/z,0,1-1/z),y:clamp(v.y+a.y/v.z-b.y/z,0,1-1/z),z};
 cancelAnimationFrame(labFrame40);labFrame40=requestAnimationFrame(redrawLab40)
};
proofCanvas37.onpointerup=proofCanvas37.onpointercancel=e=>fingersLab40.delete(e.pointerId);
$('proofHint37').onclick=()=>{labView40=labView40.z>1?{x:0,y:0,z:1}:{x:.25,y:.25,z:2};redrawLab40()};

// Proof strip shares the spectrum worker with main edits. Never replace its message
// handler while a main proof, export LUT or another thumbnail is in flight.
let generation68=0;
function contact68(area){
 const gen=++generation68,session=session37,film=stockBy37();
 const groups=['胶片试样',film[3]?'银盐号数':'相纸试样','包围曝光'];
 let start=0,group=0;
 const line=node36('div','','proofKeys68'),strip=node36('div','','strip68'),note=node36('p','');
 area.append(line,strip,note);
 let turn=0;
 function show(){
  const n=++turn;strip.replaceChildren();line.replaceChildren();
  const items=group===0?stocks37:group===1?(film[3]?['00','0','1','2','3','4','5'].map(v=>[v,'银盐 '+v]):papers37.filter(t=>!t[3])):[-2,-1,-.5,0,.5,1,2].map(v=>[v,(v>0?'+':'')+v+' EV']);
  groups.forEach((text,i)=>{if(i!==1||!film[2])line.append(button36(text,()=>{group=i;start=0;show()},i===group?'on37':''))});
  if(items.length>8){
   const more=button36('下组',()=>{start=start+8<items.length?start+8:0;show()});
   const prev=button36('上组',()=>{start=start?start-8:Math.floor((items.length-1)/8)*8;show()});
   line.append(prev,more)
  }
  const alive=()=>n===turn&&gen===generation68&&session===session37&&lab37.open&&strip.isConnected&&!applying37;
  const cards=items.slice(start,start+8).map(([id,label])=>{
   const s=clone(state37);
   if(group===0)s.film=id;
   else if(group===1){if(film[3])s.grade=id;else s.paper=id}
   else s.v[0]=clamp(s.v[0]+id,-3,3);
   const b=button36('',()=>{state37=s;drawLab37();ask37()});
   b.title=label;b.setAttribute('aria-label',label);
   const c=canvas(128,100);b.append(c,node36('span',label));strip.append(b);
   if(JSON.stringify(s)===JSON.stringify(state37))b.classList.add('on37');
   return {c,s}
  });
  note.textContent='第 '+(start+1)+'–'+(start+cards.length)+' 项 / '+items.length+' · 点小样试用，横滑查看更多';
  const src=canvas(128,100),k=Math.max(128/sourceWidth25,100/sourceHeight25),g=ctx2(src);
  g.drawImage(sourceBitmap25,(128-sourceWidth25*k)/2,(100-sourceHeight25*k)/2,sourceWidth25*k,sourceHeight25*k);
  const base=g.getImageData(0,0,128,100);
  (async()=>{
   for(const {c,s} of cards){
    while(alive()&&(running37||queue37||!engine37||!ready37||lab37.dataset.ready!=='1')){
     if(lab37.dataset.ready==='error')return;
     await new Promise(r=>setTimeout(r,55))
    }
    if(!alive())return;
    running37=true;
    try{
     const {a}=await call37({...setup37(s),n:13});
     if(!alive())return;
     const data=base.data.slice();applyPixels({n:13,data:a,lo:[0,0,0],hi:[1,1,1]},data);
     ctx2(c).putImageData(new ImageData(data,128,100),0,0);
     c.dataset.ok='1'
    }catch{if(alive())note.textContent='部分底片无法生成小样，请单独试选'}
    finally{running37=false;if(queue37)pump37()}
    await new Promise(r=>setTimeout(r,12))
   }
  })()
 }
 show()
}
function frameValid68(f){
 if(f){
  if(f.template&&!stock349(f.template))return false;
  for(const [k,min,max] of [['turn',0,3],['ax',1,99],['ay',1,99],['strength',0,100],['left',.1,35],['right',.1,35],['base',.1,35],['top',.1,35],['alignX',0,100],['alignY',0,100],['rail',.2,3],['radius',0,25],['warm',-80,80],['light',-100,100],['grain',0,100],['grainSize',20,500],['gloss',0,100],['size',25,200],['textX',10,90],['index',1,999]]){
   if(k in f&&(!Number.isFinite(f[k])||f[k]<min||f[k]>max))return false
  }
  for(const k of ['color','ink','holeColor'])if(k in f&&!/^#[0-9a-f]{6}$/i.test(f[k]))return false;
  if(('turn' in f&&!Number.isInteger(f.turn))||f.date&& !/^\d{4}-\d\d-\d\d$/.test(f.date))return false
 }
 return !f||(['off','paper','black','film'].includes(f.style)&&Number.isFinite(f.pad)&&f.pad>=1&&f.pad<=12&&Number.isFinite(f.bottom)&&f.bottom>=0&&f.bottom<=15&&typeof f.text==='string'&&f.text.length<=40)
}
function border68(w,h,f){return dimension349(w,h,f)}
function stamp68(...args){return stamp349(...args)}
function legacyStamp349(g,box,w,h,f,stock){
 const {x,y,w:W,h:H}=box;if(!x)return;
 g.save();g.fillStyle=f.style==='paper'?'#f6f3eb':'#101010';
 g.fillRect(0,0,W,y);g.fillRect(0,y,x,h);g.fillRect(w+x,y,x,h);g.fillRect(0,y+h,W,H-y-h);
 if(f.style==='film'){
  g.fillStyle='#d6cdb9';
  const step=Math.max(3,Math.round(x*1.14));
  for(let j=y;j<y+h-x*.45;j+=step)for(const side of [x*.21,W-x*.79])g.fillRect(side,j,x*.58,x*.43)
 }
 const title=f.text.trim()||(f.style==='film'?stock:'');
 if(title){
  const margin=H-y-h;g.fillStyle=f.style==='paper'?'#35332e':'#ebad66';
  g.font=Math.max(1,Math.min(margin*.38,W*.029))+'px monospace';g.textBaseline='middle';g.textAlign='center';
  g.fillText(title,W/2,y+h+margin*.5,w*.92)
 }
 g.restore()
}
function proofBorder68(image){
 const W=sourceWidth25,H=sourceHeight25,f=state37.frame68,box=border68(W,H,f),c=proofCanvas37,g=ctx2(c);
 if(!box.enabled||labView40.z!==1||hold37){g.putImageData(image,0,0);return}
 const sheet=canvas(image.width,image.height);ctx2(sheet).putImageData(image,0,0);
 const k=Math.min(c.width/box.w,c.height/box.h);g.clearRect(0,0,c.width,c.height);
 g.save();g.translate((c.width-box.w*k)/2,(c.height-box.h*k)/2);g.scale(k,k);
 g.beginPath();g.rect(0,0,box.w,box.h);g.clip();
 g.drawImage(sheet,box.x,box.y,W,H);stamp68(g,box,W,H,f,stockBy37()[1]);g.restore();sheet.width=1
}
function canvasOptions68(area){
 const f=state37.frame68??={style:'off',pad:4,bottom:3,text:''};
 const row=node36('div','','proofKeys68');
 for(const [style,name] of [['off','无片边'],['paper','暖白'],['black','黑框'],['film','齿孔']])row.append(button36(name,()=>{delete f.template;delete f.crop;delete f.holes;delete f.color;f.style=style;drawLab37();paintLab37()},!f.template&&style===f.style?'on37':''));
 area.append(row);
 const note=node36('p','');
 function refresh(){
  const box=border68(sourceWidth25,sourceHeight25,f);
  note.textContent='原图 '+sourceWidth25+' × '+sourceHeight25+' ／ 输出 '+box.w+' × '+box.h+' · 最上方可见光谱层决定片边。回到 1× 查看完整画布。';
  paintLab37()
 }
 for(const [key,name,min,max] of [['pad','边宽',1,12],['bottom','下留白',0,15]]){
  const line=node36('div','','range37'),r=el32('input',{type:'range',min,max,step:1,value:f[key]}),v=node36('button',f[key]+'%');
  r.id=key+'68';r.oninput=()=>{f[key]=Number(r.value);v.textContent=f[key]+'%';refresh()};v.onclick=()=>{r.value=key==='pad'?4:3;r.oninput()};line.append(node36('label',name),r,v);if(!f.template&&!(key==='pad'&&f.split))area.append(line)
 }
 const t=el32('input',{type:'text',value:f.text,placeholder:'片边文字 · 留空自动标注齿孔片名',maxLength:40});t.style.width='100%';
 t.oninput=()=>{f.text=t.value;refresh()};area.append(t,note);refresh();
 mountPresets349(area,f,refresh,()=>{const y=area.scrollTop;drawLab37();area.scrollTop=y},photo37)
}
