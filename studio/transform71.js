const warpDlg71=el32('dialog',{id:'warpDialog71',className:'material71'},`
 <div class="head71"><strong>变换与校色</strong><button id="starLayer71">收藏原素材</button><button id="exit71" aria-label="取消变换">×</button></div>
 <div class="bar71"><button id="free71">自由变换</button><button id="corners71">四角透视</button><button id="plane71">拉正素材</button></div>
 <canvas id="stage71"></canvas>
 <div id="tip71" role="status"></div>
 <div class="bar71"><button id="lock71">等比</button><button id="less71">缩小</button><button id="more71">放大</button><button id="ccw71">−15°</button><button id="cw71">＋15°</button><button id="flat71">矩形</button></div>
 <div class="bar71"><button id="flipX75">水平翻转</button><button id="flipY75">垂直翻转</button><button id="exact75">精确参数</button><button id="crop75">自由裁切</button></div>
 <div class="options71"><button id="auto71">自动匹配色温</button><input aria-label="匹配强度" id="amount71" type="range" min="0" max="100"><span id="value71"></span></div>
 <div class="bar71"><button id="reset71">还原</button><button id="apply71" class="yes71">应用到图片层</button></div>`);
body32.append(warpDlg71);
function openWarp71(start75=0,fresh75=null){
 const layer=fresh75||current28(),key=maskKey29(),p=layer?.paste69;
 if(!p||layer.onlyAsset36!==key)return toast('请先选中当前照片的图片层');
 if(busy||(job65&&!job65.live72)||warpDlg71.open)return;
 const b=bitmaps69.get(p.file),source=sourceBitmap25,W=sourceWidth25,H=sourceHeight25;
 if(!b||!source)return toast('素材仍在加载，请稍后再试');
 close40();
 let z=structuredClone(p.geo71||baseGeo71(p,b)),tab=start75,frame=0,gesture=null,locked=true;
 const dlg=warpDlg71,c=$('stage71'),tip=$('tip71'),amount=$('amount71'),pointers=new Map();
 const pic=readBitmap71(b,680),ref=readBitmap71(source,720);
 c.width=680;c.height=550;
 const g=ctx2(c),tmp=canvas(c.width,c.height),ctx=ctx2(tmp);
 const back=canvas(ref.width,ref.height),front=canvas(pic.width,pic.height);
 ctx2(back).putImageData(ref,0,0);ctx2(front).putImageData(pic,0,0);
 for(const [id,k] of [['flipX75','flipX'],['flipY75','flipY']])$(id).onclick=()=>{z[k]=!z[k];tab=0;refresh()};
 $('exact75').onclick=()=>{
  const [l,t,r,d]=bounds71(z.dst);
  numbers75('变换 · 外接框像素',[['左边',l,-W*8,W],['顶部',t,-H*8,H],['宽度',r-l,1,W*10],['高度',d-t,1,H*10],['追加旋转 °',0,-360,360]],([x,y,w,h,angle])=>{
   const rad=angle*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad);
   const q=z.dst.map(([a,b])=>{const u=(a-l)*w/(r-l)-w/2,v=(b-t)*h/(d-t)-h/2;return [x+w/2+u*co-v*si,y+h/2+v*co+u*si]});
   setDst(q);if(z.dst!==q)return false;tab=0;refresh()
  })
 };
 $('crop75').onclick=()=>{
  const [l,t,r,d]=bounds71(z.src);
  numbers75('自由裁切 · 源素材像素',[['左边',l*b.width,0,b.width-1],['顶部',t*b.height,0,b.height-1],['宽度',(r-l)*b.width,1,b.width],['高度',(d-t)*b.height,1,b.height]],([x,y,w,h])=>{
   if(x+w>b.width||y+h>b.height)return false;
   const m=h71(z.dst),q=rect71((x/b.width-l)/(r-l),(y/b.height-t)/(d-t),w/b.width/(r-l),h/b.height/(d-t)).map(p=>at71(m,...p));
   setDst(q);if(z.dst!==q)return false;
   z.src=rect71(x/b.width,y/b.height,w/b.width,h/b.height).map(pt=>pt.map(v=>clamp(v)));tab=0;refresh()
  })
 };
 const opts=['free71','corners71','plane71'];
 function space(){
  const w=tab===2?b.width:W,h=tab===2?b.height:H,s=Math.min((c.width-72)/w,(c.height-72)/h);
  return [(c.width-w*s)/2,(c.height-h*s)/2,tab===2?s*w:s,tab===2?s*h:s]
 }
 function points(){
  const [l,t,x,y]=space();
  return (tab===2?z.src:z.dst).map(([a,d])=>[l+a*x,t+d*y])
 }
 function paint(){
  frame=0;
  const [l,t]=space(),q=points();
  g.fillStyle='#101114';g.fillRect(0,0,c.width,c.height);
  g.drawImage(tab===2?front:back,l,t,c.width-l*2,c.height-t*2);
  if(tab!==2){
   const [x0,y0,x1,y1]=bounds71(q),x=Math.max(0,Math.floor(x0)),y=Math.max(0,Math.floor(y0)),w=Math.min(c.width,Math.ceil(x1))-x,h=Math.min(c.height,Math.ceil(y1))-y;
   if(w>0&&h>0){
    const ratio=pointers.size?Math.min(1,Math.sqrt((low76?70000:145000)/(w*h))):1;
    const a=Math.ceil(w*ratio),b=Math.ceil(h*ratio),local=q.map(([u,v])=>[(u-x)*a/w,(v-y)*b/h]);
    ctx.putImageData(new ImageData(warp71(pic,local,flipUV75(z),0,0,a,b,z.gain,z.amount),a,b),0,0);
    g.save();g.beginPath();g.rect(l,t,c.width-l*2,c.height-t*2);g.clip();g.drawImage(tmp,0,0,a,b,x,y,w,h);g.restore()
   }
  }
  g.save();g.lineWidth=2.3;g.strokeStyle='#ffffffdb';g.beginPath();q.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.stroke();
  if(tab!==0){
   const m=h71(q);g.strokeStyle='#ffffff94';g.lineWidth=1.2;
   for(const i of [1/3,2/3])for(const axis of [false,true]){
    g.beginPath();g.moveTo(...at71(m,axis?i:0,axis?0:i));g.lineTo(...at71(m,axis?i:1,axis?1:i));g.stroke()
   }
  }
  g.textAlign='center';g.textBaseline='middle';g.font='bold 19px sans-serif';g.strokeStyle='#1a1b20';
  q.forEach(([x,y],i)=>{g.beginPath();g.arc(x,y,16,0,Math.PI*2);g.fillStyle='#c2fa57';g.fill();g.stroke();g.fillStyle='#101115';g.fillText(i+1,x,y+1)});
  g.restore()
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
 function refresh(){
  pointers.clear();gesture=null;
  $('flipX75').classList.toggle('active71',!!z.flipX);$('flipY75').classList.toggle('active71',!!z.flipY);
  opts.forEach((id,i)=>$(id).classList.toggle('active71',i===tab));
  $('lock71').textContent=locked?'等比':'自由';
  $('lock71').classList.toggle('active71',locked);
  $('lock71').disabled=tab!==0;
  for(const id of ['ccw71','cw71','less71','more71','flat71'])$(id).disabled=tab===2;
  amount.disabled=z.gain.every(v=>v===1)&&z.amount===0;
  amount.value=z.amount;$('value71').textContent=z.amount+'%';
  tip.textContent=['拖角缩放，双指旋转缩放。点「等比」可解锁宽高。仅预览原片与当前素材。','拖动四角贴合画面。点「矩形」可恢复直角。','拖角框出素材平面，将改为矩形。点「自由变换」查看效果。'][tab];
  redraw()
 }
 function setDst(q){
  if(!goodQuad71(q))return;
  const [l,t,r,d]=bounds71(q);
  if(l>=W||t>=H||r<=0||d<=0||r-l>W*10||d-t>H*10)return;
  z.dst=q;redraw()
 }
 function rotate(q,origin,to,k,a){
  const co=Math.cos(a)*k,si=Math.sin(a)*k;
  setDst(q.map(([x,y])=>[to[0]+co*(x-origin[0])-si*(y-origin[1]),to[1]+si*(x-origin[0])+co*(y-origin[1])]))
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 const center=q=>q.reduce((a,v)=>[a[0]+v[0]/4,a[1]+v[1]/4],[0,0]);
 function position(e){
  const r=c.getBoundingClientRect(),[x,y,s,t]=space();
  return [((e.clientX-r.left)*c.width/r.width-x)/s,((e.clientY-r.top)*c.height/r.height-y)/t]
 }
 c.onpointerdown=e=>{
  if(pointers.size>=2||tab!==0&&pointers.size)return;
  c.setPointerCapture(e.pointerId);
  const a=position(e);pointers.set(e.pointerId,a);
  const q=structuredClone(tab===2?z.src:z.dst),[,,s,t]=space();
  const d=q.map(v=>Math.hypot((a[0]-v[0])*s,(a[1]-v[1])*t)),i=d.indexOf(Math.min(...d));
  gesture={q,start:[...pointers.values()],i:d[i]<46?i:-1}
 };
 c.onpointermove=e=>{
  if(!gesture||!pointers.has(e.pointerId))return;
  const a=position(e);pointers.set(e.pointerId,a);
  const {q,start,i}=gesture,[u,v]=start;
  if(v){
   const [r,d]=pointers.values();
   rotate(q,mid(u,v),mid(r,d),dist(r,d)/Math.max(.1,dist(u,v)),angle(r,d)-angle(u,v));return
  }
  const moved=([x,y])=>[x+a[0]-u[0],y+a[1]-u[1]];
  if(tab===0&&i>=0){const o=q[(i+2)%4];
   if(!locked){
    const x=q[(i+1)%4],y=q[(i+3)%4],u=x[0]-o[0],v=x[1]-o[1],r=y[0]-o[0],s=y[1]-o[1],det=u*s-v*r;
    const local=pt=>[((pt[0]-o[0])*s-(pt[1]-o[1])*r)/det,((pt[1]-o[1])*u-(pt[0]-o[0])*v)/det];
    const [w,h]=local(q[i]),[nw,nh]=local(moved(q[i]));
    if(nw>0&&nh>0)setDst(q.map(local).map(([j,k])=>[o[0]+u*j*nw/w+r*k*nh/h,o[1]+v*j*nw/w+s*k*nh/h]));
    return
   }
   rotate(q,o,o,dist(o,moved(q[i]))/Math.max(.001,dist(o,q[i])),0);return}
  if(i<0){if(tab!==2)setDst(q.map(moved));return}
  const next=q.slice();next[i]=moved(q[i]);
  if(tab===2){
   next[i]=next[i].map(v=>Math.min(1,Math.max(0,v)));
   if(goodQuad71(next,true)){z.src=next;
    const [x,y,r,d]=bounds71(z.dst);z.dst=rect71(x,y,r-x,d-y);redraw()}
  }else setDst(next)
 };
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
  if(pointers.delete(e.pointerId)){pointers.clear();gesture=null;redraw()}
 };
 opts.forEach((id,i)=>$(id).onclick=()=>{tab=i;refresh()});
 for(const [id,k,a] of [['less71',.85,0],['more71',1/.85,0],['ccw71',1,-15],['cw71',1,15]]){
  $(id).onclick=()=>{const o=center(z.dst);rotate(z.dst,o,o,k,a*Math.PI/180)}
 }
 $('lock71').onclick=()=>{locked=!locked;refresh()};
 $('flat71').onclick=()=>{const [x,y,r,d]=bounds71(z.dst);setDst(rect71(x,y,r-x,d-y))};
 $('reset71').onclick=()=>{z=baseGeo71(p,b);tab=0;refresh()};
 $('exit71').onclick=()=>dlg.close();
 $('auto71').onclick=()=>{
  const gain=match71(pic,ref,z,W,H);
  if(!gain){tip.textContent='中性色样本不足，已保留之前的颜色。';return}
  z.gain=gain;z.amount=70;tab=0;refresh();tip.textContent='已参考落点下方原片匹配色温。移动后可再次匹配。'
 };
 amount.oninput=()=>{z.amount=Number(amount.value);$('value71').textContent=z.amount+'%';redraw()};
 $('starLayer71').disabled=false;
 $('starLayer71').onclick=async()=>{
  const button=$('starLayer71');button.disabled=true;
  try{
   const it=p.item71&&await items71(s=>s.get(p.item71));
   if(it)await items71(s=>s.put({...it,star:true}),true);else await store71(p.file,layer.name,null,true);
   tip.textContent='原素材已存入本地收藏'
  }catch(e){tip.textContent=e.message;button.disabled=false}
 };
 $('apply71').onclick=()=>{
  if(tab===2){tab=0;refresh();tip.textContent='请确认拉正效果，再点应用。';return}
  if(busy||(!fresh75&&layer!==current28())||layer.paste69!==p||source!==sourceBitmap25||key!==maskKey29()){tip.textContent='当前图层已变化，请重新打开';return}
  verifyGeo71(z);
  dlg.close();if(maskTarget29)leaveMask29();cancel31();
  mutate28(()=>{
   const before=p.geo71||baseGeo71(p,b),[x,y]=center(before.dst),[X,Y]=center(z.dst),mask=maskFor29(layer);
   if(mask&&layer.follow75&&(X!==x||Y!==y)){
    const [a,d]=mask.offset75||[0,0];replaceMask29(layer,{...mask,local75:true,offset75:[a+X-x,d+Y-y]})
   }
   layer.paste69={...p,geo71:structuredClone(z)};
   if(fresh75){stack28.push(layer);load28(layer)}
  });mode='b';updateMode();toast(layer.follow75?'已应用 · 蒙版跟随中心平移':'已应用，蒙版保留画布坐标')
 };
 dlg.onclose=()=>{
  cancelAnimationFrame(frame);front.width=back.width=tmp.width=c.width=1;
  c.onpointerdown=c.onpointermove=c.onpointerup=c.onpointercancel=c.onlostpointercapture=amount.oninput=null;
  dlg.querySelectorAll('button').forEach(btn=>btn.onclick=null);dlg.onclose=null
 };
 dlg.showModal();refresh()
}
const back71=window.back31;
window.back31=()=>{
 if(warpDlg71.open){warpDlg71.close();return true}
 if(tray71.open){if(!tray71.classList.contains('work71'))tray71.close();return true}
 return back71()
};
