// Keep diagnostics in a separate display canvas. The compositor, export and
// eyedropper never sample this surface. It inherits the picture's pan and zoom.
const bar58=el32('div',{id:'bar58'},'<div id="hint58" role="status"></div><div id="keys58"></div>'),toggle58=button36('',open58);
toggle58.id='switch58';toggle58.setAttribute('aria-label','查看画面通道');
toggle58.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="12" cy="8" r="6"/><circle cx="7.5" cy="15.5" r="6"/><circle cx="16.5" cy="15.5" r="6"/></svg>通道';
bar58.hidden=true;tray40.append(toggle58,bar58);
const pane58=canvas(1,1);pane58.id='pane58';pane58.hidden=true;$('afterLayer').append(pane58);
let current58=0,source58=null,depth58=null,promise58=null,own58=0,frame58=0;
const options58=['彩色','黑白','R','G','B','深度','法线','×'],descriptions58=['当前调色画面','亮度 · 当前画面','红通道 · 当前画面','绿通道 · 当前画面','蓝通道 · 当前画面','原片相对深度 · 近亮远暗','原片估算法线 · 依据深度梯度'];
for(const [i,t] of options58.entries()){
 const b=button36(t,()=>i===7?close40():choose58(i));
 b.setAttribute('aria-label',i===7?'退出通道查看':descriptions58[i]);$('keys58').append(b)
}
function stopDepth58(){
 if(own58&&task57?.seq===own58)cancel57();own58=0;promise58=null
}
let proxy65=null,proxyMode65=-1,proxyPixels65=null;
window.channelPreview65=frame=>{
 if(bar58.hidden||!current58||source58!==sourceBitmap25)return frame;
 if(current58>=5)return depth58?.src===source58?depth58.planes[current58-5]:frame;
 if(frame===proxy65&&current58===proxyMode65)return proxyPixels65;
 proxy65=frame;proxyMode65=current58;
 proxyPixels65=new ImageData(frame.data.slice(),frame.width,frame.height);
 grey58(proxyPixels65.data,current58);return proxyPixels65
};
function closeChannels58(){
 if(depth58&&depth58.src!==sourceBitmap25)depth58=null;
 if(bar58.hidden)return;
 bar58.hidden=pane58.hidden=true;toggle58.setAttribute('aria-expanded','false');
 source58=null;current58=0;proxy65=proxyPixels65=null;window.syncStandby65?.();cancelAnimationFrame(frame58);frame58=0;stopDepth58();pane58.width=1
}
window.closeChannels58=closeChannels58;
function open58(){
 const opening=bar58.hidden;close40();
 if(!opening||!sourceBitmap25)return;
 if(maskTarget29)return toast('请先完成蒙版绘制');
 if(mode==='a')return toast('请先切回调色画面');
 source58=sourceBitmap25;bar58.hidden=false;toggle58.setAttribute('aria-expanded','true');choose58(0)
}
function choose58(i){
 current58=i;pane58.hidden=true;window.syncStandby65?.();
 Array.from($('keys58').children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 $('hint58').textContent=descriptions58[i];if(i<5)stopDepth58();paint58()
}
function grey58(data,k){
 for(let j=0;j<data.length;j+=4){
  const y=k===1?.2126*data[j]+.7152*data[j+1]+.0722*data[j+2]:data[j+k-2];
  data[j]=data[j+1]=data[j+2]=y
 }
}
function planes58(z,w,h){
 const g=geometry57(z,w,h);
 function plane(data){const c=canvas(w,h);ctx2(c).putImageData(new ImageData(data,w,h),0,0);return c}
 for(let i=0;i<g.normal.length;i+=4)if(!g.normal[i+3]){
  g.normal[i]=g.normal[i+1]=g.normal[i+2]=100;g.normal[i+3]=255
 }
 return [plane(g.depth),plane(g.normal)]
}
function fetchDepth58(){
 if(promise58)return;
 const src=source58,W=sourceWidth25,H=sourceHeight25;
 $('hint58').textContent='正在本机估算深度…';
 const w=14*Math.max(4,Math.round(30*W/Math.max(W,H))),h=14*Math.max(4,Math.round(30*H/Math.max(W,H)));
 const p=(async()=>{
  const z=last36?.photo56===window.loadedPhoto33?last36?.mobile57:null;
  if(z?.z)return planes58(z.z,z.w,z.h);
  if(task57)throw Error('分析中，请稍后重试');
  const work=native57(1,w,h,rgb57(src,w,h));own58=task57?.seq||0;
  const result=await work;
  return planes58(result.data,w,h)
 })();
 promise58=p;
 p.then(planes=>{
  if(p!==promise58||src!==source58||src!==sourceBitmap25)return;
  depth58={src,planes};window.syncStandby65?.();if(current58>=5)paint58()
 }).catch(e=>{
  if(p===promise58&&src===source58&&current58>=5){$('hint58').textContent=e.message+' · 点通道重试';pane58.hidden=true}
 }).finally(()=>{if(promise58===p){promise58=null;own58=0}})
}
function paint58(){
 if(bar58.hidden)return;
 if(!source58||source58!==sourceBitmap25||maskTarget29||mode==='a'){closeChannels58();return}
 if(!current58)return;
 const c=$('after'),w=c.width,h=c.height;if(!w||!h)return;
 if(current58>=5&&depth58?.src!==source58){fetchDepth58();return}
 if(pane58.width!==w)pane58.width=w;if(pane58.height!==h)pane58.height=h;
 const ctx=ctx2(pane58);ctx.clearRect(0,0,w,h);
 if(current58>=5){
  const [x,y,r,b]=window.viewportIsHQ46()&&window.area47?window.area47:[0,0,w,h];
  ctx.drawImage(depth58.planes[current58-5],x,y,r-x,b-y);
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(c,0,0);ctx.globalCompositeOperation='source-over'
 }else{
  ctx.drawImage(c,0,0);
  const im=ctx.getImageData(0,0,w,h);grey58(im.data,current58);ctx.putImageData(im,0,0)
 }
 $('hint58').textContent=descriptions58[current58];pane58.hidden=false
}
window.channelsFrame58=()=>{
 if(depth58&&depth58.src!==sourceBitmap25)depth58=null;
 if(!bar58.hidden&&current58)paint58()
}
