const registry349=__FRAMES349__,stock349=id=>registry349.items.find(x=>x.id===id&&x.available);
const zero349=()=>({style:'off',pad:4,bottom:3,text:''});
function dimension349(w,h,f){
 if(!w||!h||!f||!frameValid68(f)||f.style==='off'||f.strength===0)return {x:0,y:0,w,h};
 const u=Math.min(w,h)/100,p=f.pad,round=x=>Math.max(1,Math.round(x));
 const m=stock349(f.template),t=f.turn||0;
 let L=round((f.left??p)*u),R=round((f.right??p)*u),T=round((f.top??p)*u),B=round((f.base??p)*u)+Math.round(f.bottom*u);
 let iw=w,ih=h,px=1;
 if(m?.mm){
  const [a,b,c,d]=m.mm;
  const x=(a-c)*(f.ax??50)/100,y=(b-d)*(f.ay??50)/100;
  const r=m.outline==='circle'&&!f.crop?Math.hypot(w,h)/c:(f.crop?Math.min:Math.max)(w/(t%2?d:c),h/(t%2?c:d));
  px=r;L=round(x*r);R=round((a-c-x)*r);T=round(y*r);B=round((b-d-y)*r);
  iw=round((t%2?d:c)*r);ih=round((t%2?c:d)*r)
 }else if(m?.perforation){
  const [a,b,,sp,lp,n,rows]=m.perforation,k=f.longPitch?lp:sp;
  const span=n*k,width=n===4?35:16;
  const h0=t%2?w:h,w0=t%2?h:w;
  px=Math.max(h0/span,w0/(width-rows*a-2*(f.rail??2)));
  L=round((a+(f.rail??2))*px);R=rows===2?L:round((f.rail??2)*px);
  T=B=round(Math.max(1,(px*span-h0)/2));
  const usable=Math.max(w0,round(width*px)-L-R);
  iw=t%2?h0:usable;ih=t%2?usable:h0
 }
 for(let j=0;j<t;j++)[L,T,R,B]=[B,L,T,R];
 const X=L+Math.round((iw-w)*(f.alignX??50)/100),Y=T+Math.round((ih-h)*(f.alignY??50)/100);
 return {x:X,y:Y,w:iw+L+R,h:ih+T+B,L,T,R,B,iw,ih,px,enabled:true}
}
const textures349=new Map();
function texture349(seed){
 if(textures349.has(seed))return textures349.get(seed);
 const tile=canvas(192,192),g=tile.getContext('2d'),a=g.createImageData(192,192);
 let z=seed||7103;
 for(let i=0;i<a.data.length;i+=4){z=(Math.imul(z,1664525)+1013904223)>>>0;const n=z>>>24;a.data[i]=a.data[i+1]=a.data[i+2]=n;a.data[i+3]=255}
 g.putImageData(a,0,0);
 if(textures349.size>=4)textures349.delete(textures349.keys().next().value);
 textures349.set(seed,tile);return tile
}
function stamp349(g,b,w,h,f,stock){
 if(!b.enabled)return;
 if(Object.keys(f).every(k=>['style','pad','bottom','text'].includes(k)))return legacyStamp349(g,b,w,h,f,stock);
 const {w:W,h:H,x,y,L,T,R,B,iw,ih,px}=b,m=stock349(f.template);
 const color=f.color||(f.style==='paper'?'#f6f3eb':'#101010'),t=f.turn||0;
 const rgb=[1,3,5].map((k,i)=>Math.round(clamp(parseInt(color.slice(k,k+2),16)+(f.light||0)+(1-i)*(f.warm||0),0,255)));
 const alpha=(f.strength??100)/100,unit=Math.min(w,h)/100;
 g.save();
 const shape=new Path2D();shape.rect(0,0,W,H);
 const u=Math.max(x,L),v=Math.max(y,T),a=Math.min(x+w,L+iw)-u,c=Math.min(y+h,T+ih)-v;
 const rad=Math.min(a/2,c/2,(f.radius||0)*unit);
 if(m?.outline==='circle'&&f.crop){shape.moveTo(L+iw,T+ih/2);shape.arc(L+iw/2,T+ih/2,iw/2,0,Math.PI*2)}
 else if(rad&&shape.roundRect)shape.roundRect(u,v,a,c,rad);
 else shape.rect(u,v,a,c);
 g.clip(shape,'evenodd');
 g.fillStyle='rgb('+rgb.join(',')+')';g.fillRect(0,0,W,H);
 if(f.gloss){
  const k=g.createLinearGradient(0,0,W,H);k.addColorStop(0,'#ffffff00');k.addColorStop(.35,'#ffffffba');k.addColorStop(.65,'#00000042');k.addColorStop(1,'#ffffff50');
  g.globalAlpha=f.gloss*.01;g.fillStyle=k;g.fillRect(0,0,W,H)
 }
 if(f.grain){
  const pat=g.createPattern(texture349(f.seed||7103),'repeat');pat.setTransform(new DOMMatrix().scale((f.grainSize||100)/100));g.globalAlpha=f.grain*.004;g.fillStyle=pat;g.fillRect(0,0,W,H)
 }
 g.globalAlpha=1;
 if(alpha<1){g.fillStyle='rgba(128,128,128,'+(1-alpha)+')';g.fillRect(0,0,W,H)}
 let cw=W,ch=H,sides=[L,T,R,B];for(let i=0;i<t;i++){g.translate(cw,0);g.rotate(Math.PI/2);[cw,ch]=[ch,cw];sides.push(sides.shift())}
 const [left,top,right,base]=sides;
 if(f.holes??(f.style==='film')){
  g.fillStyle=f.holeColor||'#d6cdb9';
  if(m?.perforation){
   const [pw,ph,rr,short,long,n,rows]=m.perforation;
   const A=pw*px,C=ph*px,pitch=(f.longPitch?long:short)*px;
   for(let j=0;j<n;j++)for(let side=0;side<rows;side++){
    const cx=side?cw-right/2:left/2,cy=ch/2+(j-(n-1)/2)*pitch;
    g.beginPath();
    if(!rr){const angle=Math.asin(C/A);g.arc(cx,cy,A/2,-angle,angle);g.arc(cx,cy,A/2,Math.PI-angle,Math.PI+angle);g.closePath()}
    else if(g.roundRect)g.roundRect(cx-A/2,cy-C/2,A,C,rr*px);
    else {g.save();g.translate(cx,cy);const r=rr*px;g.moveTo(0,-C/2);for(const [x,y,u,v] of [[A/2,-C/2,A/2,0],[A/2,C/2,0,C/2],[-A/2,C/2,-A/2,0],[-A/2,-C/2,0,-C/2]])g.arcTo(x,y,u,v,r);g.restore()}
    g.fill()
   }
  }else{
   const z=Math.min(left,right);
   for(let j=top;j<ch-base-z*.45;j+=Math.max(3,Math.round(z*1.14)))for(const k of [left*.5,cw-right*.5])g.fillRect(k-z*.29,j,z*.58,z*.43)
  }
 }
 const label=[f.number?'№ '+(f.index||1):'',f.text.trim()||(f.style==='film'?stock:''),f.date].filter(Boolean).join('   ');
 if(label){
  const side=f.location==='top'?top:base;
  g.fillStyle=f.ink||(f.style==='paper'?'#35332e':'#ebad66');
  g.font=Math.max(1,Math.min(side*.8,Math.min(side*.38,cw*.029)*(f.size||100)/100))+'px monospace';g.textBaseline='middle';g.textAlign='center';
  const pos=(f.textX??50)/100;g.fillText(label,cw*pos,f.location==='top'?top/2:ch-base/2,Math.min(cw*.92,2*cw*Math.min(pos,1-pos)))
 }
 g.restore()
}
function mountPresets349(area,f,refresh,redraw,photo,camera=false){
 const wrap=node36('div','','mount349');area.append(wrap);
 const block=(name,open=false)=>{
  const d=document.createElement('details');d.open=open;d.append(node36('summary',name));wrap.append(d);return d
 };
 const replace=v=>{if(camera&&v.crop){if(!confirm("相机保持完整构图，使用适配留白替代裁切？"))return;v.crop=false}for(const k of Object.keys(f))delete f[k];Object.assign(f,v);refresh();redraw()};
 const group=(p)=>{const r=node36('div','','rail349');p.append(r);return r};
 const mk=(p,n,cb,on)=>{const b=button36(n,cb,on?'on37':'');p.append(b);return b};
 const key='guangyu.mount349.recipes';
 let list=[];try{list=JSON.parse(localStorage.getItem(key)||'[]').filter(o=>frameValid68(o.frame)&&o.frame)}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(list));return true}catch{toast('无法写入本机收藏，请检查存储空间');return false}};
 const m=stock349(f.template);
 const note=node36('p',m?(m.id+' · '+m.name+'　'+(m.mm?'外框 '+m.mm.slice(0,2).join('×')+' / 窗 '+m.mm.slice(2).join('×')+' mm · 尺寸锁定，窗位自定':'孔宽高 '+m.perforation.slice(0,2).join('×')+' mm · 孔位自定')+' · 表面未校准'):'自定义 · 保留原片');
 wrap.append(note);
 const lib=block('规格参考与收藏',!!m),nav=group(lib),cards=group(lib);
 const tags=['全部','婚纱人像','日常旅行','街拍纪实','电影叙事','经典拍立得','展览档案'];
 const select=(tag)=>{
  for(const b of nav.children)b.classList.toggle('on37',b.textContent===tag);
  cards.replaceChildren();
  for(const a of registry349.items.filter(v=>v.available&&(tag==='全部'||v.applies.includes(tag)))){
   const b=mk(cards,a.name,()=>{
    const film=!!a.perforation,d={...zero349(),version:1,template:a.id,style:film?'film':['F24','F33','F39'].includes(a.id)?'black':'paper',text:f.text};
    if(a.mm){
     const top=prompt('输入上方留白占纵向总留白的百分比（1–99）。具体窗位缺少实测，按自定义比例预览。');
     if(top===null)return;if(!(+top>=1&&+top<=99))return toast('请输入 1 至 99 的数值');
     d.ay=+top;d.ax=50
    }else d.longPitch=a.id==='F06';
    replace(d)
   },m===a);
   b.dataset.template=a.id;b.title=a.id+' · '+a.status
  }
 };
 for(const tag of tags)mk(nav,tag,()=>select(tag));select('全部');
 const favorites=group(lib);
 mk(favorites,'＋ 收藏配方',()=>{const name=prompt('片边配方名',m?.name||'我的片边');if(!name?.trim())return;
  if(list.length>=80)return toast('本机收藏已满，请先移除一项');
  list.unshift({name:name.slice(0,32),frame:clone(f)});if(save())redraw()});
 for(const item of list){
  mk(favorites,item.name,()=>replace(clone(item.frame)));
  mk(favorites,'×',()=>{if(confirm('移除收藏「'+item.name+'」？')){list.splice(list.indexOf(item),1);if(save())redraw()}})
 }
 if(f.style==='off')return;
 function field(p,k,label,def,min,max,step=1){
  const row=node36('label','','field349'),el=document.createElement('input'),reset=button36('',e=>{e?.preventDefault();delete f[k];el.value=def;renderValue();refresh()});
  el.type=typeof min==='string'?min:'range';el.ariaLabel=label;el.dataset.key=k;
  if(el.type==='range')Object.assign(el,{min,max,step});el.value=f[k]??def;
  const renderValue=()=>{reset.textContent=(el.type==='range'?el.value:'')+' ↺';reset.title='复位'+label};
  el.oninput=()=>{f[k]=el.type==='range'?+el.value:el.value;renderValue();refresh()};
  renderValue();row.append(node36('span',label),el,reset);p.append(row)
 }
 const shape=block('版式与窗口',!!m);
 const flip=(p,k,name,n=false)=>mk(p,name,()=>{f[k]=!(f[k]??n);refresh();redraw()},f[k]??n);
 const bar=group(shape);
 mk(bar,'旋转 '+(f.turn||0)*90+'°',()=>{f.turn=((f.turn||0)+1)%4;refresh();redraw()});
 if(m){
  mk(bar,'改自定义边宽',()=>{delete f.template;delete f.crop;refresh();redraw()});
  if(m.mm){
   mk(bar,'完整适配',()=>{f.crop=false;refresh();redraw()},!f.crop);
   if(!camera)mk(bar,'裁切填满',()=>{if(confirm('只裁切带边成片。原片不变，继续？')){f.crop=true;refresh();redraw()}},f.crop);
   field(shape,'ax','左边占比 %',50,1,99);field(shape,'ay','上边占比 %',50,1,99);
   field(shape,'alignX','水平位置',50,0,100);field(shape,'alignY','垂直位置',50,0,100)
  }else{
   mk(bar,'节距 '+m.perforation[f.longPitch?4:3]+' mm',()=>{f.longPitch=!f.longPitch;refresh();redraw()});
   field(shape,'rail','孔区留白 mm',2,.2,3,.1)
  }
 }else{
  mk(bar,f.split?'四边独立':'四边联动',()=>{f.split=!f.split;if(!f.split)for(const k of ['left','top','right','base'])delete f[k];refresh();redraw()},!f.split);
  if(f.split)for(const [k,n] of [['left','左'],['top','上'],['right','右'],['base','下']])field(shape,k,n+'边 %',f.pad,.1,35,.1)
 }
 field(shape,'strength','强度 %',100,0,100);
 field(shape,'radius','窗角 %',0,0,25,.5);
 const surface=block('边框颜色与纹理');
 field(surface,'color','边色',f.style==='paper'?'#f6f3eb':'#101010','color');
 for(const [k,n,d,a,b] of [['warm','冷暖',0,-80,80],['light','明暗',0,-100,100],['gloss','光泽',0,0,100],['grain','纸纹',0,0,100],['grainSize','纹理尺度',100,20,500]])field(surface,k,n,d,a,b);
 const text=block('标记、日期与齿孔'),r=group(text);
 if(!m?.mm)flip(r,'holes','齿孔',f.style==='film');flip(r,'number','编号');
 mk(r,f.location==='top'?'文字在上':'文字在下',()=>{f.location=f.location==='top'?'bottom':'top';refresh();redraw()});
 if(f.number)field(text,'index','编号',1,1,999);
 field(text,'size','字号 %',100,25,200);field(text,'textX','文字位置',50,10,90);
 field(text,'ink','字色',f.style==='paper'?'#35332e':'#ebad66','color');field(text,'date','自填日期','','date');
 if(photo)mk(text,'读取原片 EXIF 日期',async()=>{
  const data=new Uint8Array(await photo.slice(0,262144).arrayBuffer());
  const s=exifDate349(data);if(!s)return toast('未读取到 JPEG 拍摄日期，请手动填写');
  if(!wrap.isConnected)return;f.date=s;refresh();redraw()
 })
}
function exifDate349(d){
 try{
  const v=new DataView(d.buffer);if(v.getUint16(0)!==0xffd8)return;
  for(let i=2;i+12<d.length&&d[i]===255;){
   const k=d[i+1],len=v.getUint16(i+2);if(k===218||len<2)return;
   if(k===225&&v.getUint32(i+4)===0x45786966){
    const a=i+10,le=v.getUint16(a)===0x4949,u=j=>v.getUint16(a+j,le),l=j=>v.getUint32(a+j,le);
    if(u(2)!==42)return;
    const find=(dir,id)=>{for(let j=0;j<u(dir);j++){const e=dir+2+j*12;if(u(e)===id)return l(e+8)}};
    const off=find(l(4),0x8769);if(!off)return;
    const p=find(off,0x9003);if(!p)return;
    const s=String.fromCharCode(...d.slice(a+p,a+p+10));if(/^\d{4}:\d\d:\d\d$/.test(s))return s.replaceAll(':','-')
   }
   i+=2+len
  }
 }catch{}
}
function controls349(p,f,refresh,redraw,camera=false){
 const area=node36('div','','mount349'),rail=node36('div','','rail349');
 p.append(area);area.append(rail);
 for(const [k,n] of [['off','无片边'],['paper','暖白'],['black','黑框'],['film','齿孔']]){
  const b=button36(n,()=>{for(const prop of ['template','crop','holes','color'])delete f[prop];f.style=k;refresh();redraw()},!f.template&&k===f.style?'on37':'');
  b.dataset.mount=k;rail.append(b)
 }
 if(f.style!=='off'){
  if(!f.template)for(const [k,name,lo,hi] of [['pad','边宽 %',1,12],['bottom','下留白 %',0,15]]){
   if(f.split&&k==='pad')continue;const a=node36('div','','field349'),v=el32('input',{type:'range',min:lo,max:hi,value:f[k]}),out=button36(f[k]+' ↺',()=>{v.value=k==='pad'?4:3;v.oninput()});
   v.ariaLabel=name;v.oninput=()=>{f[k]=+v.value;out.textContent=v.value+' ↺';refresh()};a.append(node36('span',name),v,out);area.append(a)
  }
  const t=el32('input',{type:'text',placeholder:'片边文字',value:f.text,maxLength:40});t.oninput=()=>{f.text=t.value;refresh()};area.append(t)
 }
 mountPresets349(area,f,refresh,redraw,null,camera)
}
function editPhotoMount349(l){
 const draft=clone(l.photoFrame349),file=pairs[active].s;
 const d=el32('dialog',{className:'frameDialog349'}),v=canvas(620,420),panel=node36('div'),footer=node36('div','','rail349');
 const paint=()=>{const W=sourceWidth25,H=sourceHeight25,b=border68(W,H,draft),s=Math.min(v.width/b.w,v.height/b.h),g=v.getContext('2d');
  g.clearRect(0,0,v.width,v.height);g.save();g.translate((v.width-b.w*s)/2,(v.height-b.h*s)/2);g.scale(s,s);g.beginPath();g.rect(0,0,b.w,b.h);g.clip();
  
  g.drawImage(sourceBitmap25,b.x,b.y,W,H);stamp68(g,b,W,H,draft,'');g.restore()
 };
 const redraw=()=>{panel.replaceChildren();controls349(panel,draft,paint,redraw);paint()};
 const cancel=button36('取消',()=>d.close()),ok=button36('保存片边',()=>{
  if(!busy&&pairs[active].s===file&&stack28.includes(l)){mutate28(()=>{l.photoFrame349=clone(draft)});d.close()}
 },'primary');
 footer.append(cancel,ok);d.append(node36('b','相机片边 · 原图版式示意'),v,panel,footer);body32.append(d);d.onclose=()=>d.remove();redraw();d.showModal()
}
