// Geometry is stored in source pixels. Each drag starts from its initial rect.
function geometry66(W,H){
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
 const mw=Math.min(8,W),mh=Math.min(8,H);
 const box=(cx,cy,w,h)=>{
  w=clamp(Math.round(w),mw,W);h=clamp(Math.round(h),mh,H);
  return [clamp(Math.round(cx-w/2),0,W-w),clamp(Math.round(cy-h/2),0,H-h),w,h]
 };
 const fit=(r,ratio,width)=>{
  const [x,y,w,h]=r;
  width=clamp(width,Math.max(mw,mh*ratio),Math.min(W,H*ratio));
  return box(x+w/2,y+h/2,width,width/ratio)
 };
 const drag=(r,handle,dx,dy,ratio)=>{
  let [x,y,w,h]=r;
  if(handle==='move')return box(x+w/2+dx,y+h/2+dy,w,h);
  let sx=handle.includes('w')?-1:handle.includes('e')?1:0;
  let sy=handle.includes('n')?-1:handle.includes('s')?1:0;
  if(ratio){
   const diff=(sx*dx+sy*dy/ratio)/(sx*sx+sy*sy/(ratio*ratio));
   return fit(r,ratio,w+2*diff)
  }
  let l=x,t=y,b=y+h,u=x+w;
  if(sx<0)l=clamp(x+Math.round(dx),0,u-mw);
  if(sy<0)t=clamp(y+Math.round(dy),0,b-mh);
  if(sx>0)u=clamp(u+Math.round(dx),x+mw,W);
  if(sy>0)b=clamp(b+Math.round(dy),y+mh,H);
  return [l,t,u-l,b-t]
 };
 return {fit,drag,box}
}
function cropper66(source,W,H,initial,change,settled,begin76){
 const wrap=$('area66'),bg=$('photo66'),rect=$('frame66'),s=$('scale66'),u=geometry66(W,H);
 const k=Math.min(1,1024/Math.max(W,H));
 bg.width=Math.max(1,Math.round(k*W));bg.height=Math.max(1,Math.round(k*H));
 bg.getContext('2d').drawImage(source,0,0,bg.width,bg.height);
 let r,ratio=0,held=null,locked=false,base;
 const render=next=>{
  r=next;let [x,y,w,h]=r;
  Object.assign(rect.style,{left:100*x/W+'%',top:100*y/H+'%',width:100*w/W+'%',height:100*h/H+'%'});
  rect.classList.toggle('tiny66',w/W<.24||h/H<.22);
  s.value=1000*Math.max(w/W,h/H);
  $('percent66').textContent=Math.round(s.value/10)+'%';
  $('lock66').setAttribute('aria-pressed',String(!!ratio));$('free66').setAttribute('aria-pressed',String(!ratio));
  $('tip66').textContent=ratio?'拖动框内移动 · 拖边角等比缩放':'拖动边或角单独调整 · 框内移动';
  change(r)
 };
 function reset(v){base=v||[0,0,W,H];ratio=base[2]/base[3];render(base.slice())}
 wrap.onpointerdown=e=>{
  if(locked||held||e.button>0)return;
  const b=wrap.getBoundingClientRect(),[x,y,w,h]=r;
  let dx=e.clientX-b.left-x*b.width/W,dy=e.clientY-b.top-y*b.height/H;
  const rw=w*b.width/W,rh=h*b.height/H;
  const side=(d,n,a,z)=>Math.min(Math.abs(d),Math.abs(d-n))<=Math.min(19,n*.27)?(d<n/2?a:z):'';
  let handle=side(dy,rh,'n','s')+side(dx,rw,'w','e');
  if(dx< -21||dy< -21||dx>rw+21||dy>rh+21)return;
  e.preventDefault();wrap.setPointerCapture(e.pointerId);
  held={id:e.pointerId,handle:handle||'move',r,b,x:e.clientX,y:e.clientY}
 };
 wrap.onpointermove=e=>{
  if(!held||e.pointerId!==held.id||locked)return;
  const fresh=u.drag(held.r,held.handle,(e.clientX-held.x)*W/held.b.width,(e.clientY-held.y)*H/held.b.height,ratio);
  if(fresh.every((x,i)=>x===r[i]))return;
  if(!held.moved){held.moved=true;begin76?.()}render(fresh)
 };
 wrap.onpointerup=e=>{if(e.pointerId===held?.id){const changed=held.moved;held=null;if(changed)settled?.(r.slice())}};
 wrap.onpointercancel=wrap.onlostpointercapture=e=>{if(e.pointerId===held?.id){const prior=held.r;held=null;render(prior)}};
 $('lock66').onclick=()=>{ratio=r[2]/r[3];render(r)};
 $('free66').onclick=()=>{ratio=0;render(r)};
 $('full66').onclick=()=>{ratio=W/H;render([0,0,W,H])};
 $('reset66').onclick=()=>reset(base);
 let adjusting=false;s.onchange=()=>{if(adjusting)settled?.(r.slice());adjusting=false};
 s.oninput=()=>{if(!adjusting){adjusting=true;begin76?.()}const q=ratio||r[2]/r[3];render(u.fit(r,q,Math.min(W,H*q)*+s.value/1000))};
 $('square66').onclick=()=>{ratio=1;render(u.fit(r,1,Math.max(r[2],r[3])))};
 for(const id of ['full66','reset66','square66']){
  const b=$(id),act=b.onclick;
  b.onclick=()=>{const prev=r.slice();act();if(r.some((x,i)=>x!==prev[i])){begin76?.();settled?.(r.slice())}}
 }
 reset(initial);
 return {reset,lock(value){locked=value;held=null;for(const b of $('edit66').querySelectorAll('button,input'))b.disabled=value},
 destroy(){bg.width=bg.height=1;wrap.onpointerdown=wrap.onpointermove=wrap.onpointerup=wrap.onpointercancel=wrap.onlostpointercapture=s.oninput=s.onchange=s.onpointerdown=null;
 for(const b of $('edit66').querySelectorAll('button'))b.onclick=null}}
}
