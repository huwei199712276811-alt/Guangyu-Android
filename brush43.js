// Add repair strokes after geometry and before global mask effects. Keep old
// brush strokes at their original location in the compositing order.
const rawBefore43=rasterRaw30,baseCache43=new WeakMap(),inkCache43=new WeakMap();
// Stable prefix is immutable: the smoothed last point alone changes on append.
// Save interpolation phase every 24 segments, reject off-tile blocks together.
const chunks62=new WeakMap();
function stamps43(s,dab,clip){
 const p=s.points,q=s.pressures43,smooth=(s.smooth30||0)/200,step=Math.max(.5,s.size*s.spacing/100);
 function pt(i){const [x,y]=p[i];return smooth&&i&&i+1<p.length?[x*(1-smooth)+(p[i-1][0]+p[i+1][0])*smooth*.5,y*(1-smooth)+(p[i-1][1]+p[i+1][1])*smooth*.5]:p[i]}
 let blocks=chunks62.get(s);if(!blocks){blocks=[];chunks62.set(s,blocks)}
 let next=step;
 dab(...p[0],q?.[0]??1);
 for(let lo=1,k=0;lo<p.length;lo+=24,k++){
  const hi=Math.min(lo+24,p.length),prior=blocks[k];
  if(prior&&clip&&(prior.r<clip.l||prior.l>clip.r||prior.b<clip.t||prior.t>clip.b)){next=prior.next;continue}
  let a=pt(lo-1),l=a[0],r=l,t=a[1],b=t;
  for(let i=lo;i<hi;i++){
   const end=pt(i),[x,y]=a,dx=end[0]-x,dy=end[1]-y,d=Math.hypot(dx,dy);
   a=end;l=Math.min(l,end[0]);r=Math.max(r,end[0]);t=Math.min(t,end[1]);b=Math.max(b,end[1]);
   if(!d)continue;
   while(next<=d){const ratio=next/d;dab(x+ratio*dx,y+ratio*dy,q?mix(q[i-1],q[i],ratio):1);next+=step}
   next-=d
  }
  if(!prior&&hi===lo+24&&hi<p.length)blocks[k]={l,r,t,b,next}
 }
 if(p.length>1&&step-next>step*.28)dab(...p.at(-1),q?.at(-1)??1)
}
function paintStroke43(dst,w,h,t,s){
 if(!s.points.length||!s.opacity||!s.flow)return;
 let L=Infinity,T=Infinity,R=-Infinity,B=-Infinity;
 const r=s.size/2;
 if(t.dirty62){L=T=-Infinity;R=B=Infinity}else for(const [x,y] of s.points){L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)}
 L=Math.max(0,Math.floor(t.tx+(L-r)*t.sx)-1);T=Math.max(0,Math.floor(t.ty+(T-r)*t.sy)-1);
 R=Math.min(w,Math.ceil(t.tx+(R+r)*t.sx)+1);B=Math.min(h,Math.ceil(t.ty+(B+r)*t.sy)+1);
 const W=R-L,H=B-T;if(W<=0||H<=0)return;
 const c=canvas(W,H),x=ctx2(c),route={...t,tx:t.tx-L,ty:t.ty-T};
 x.setTransform(t.sx,0,0,t.sy,route.tx,route.ty);
 const soft=Math.min(.9999,s.hardness/100);
 const grad=x.createRadialGradient(0,0,0,0,0,r);
 grad.addColorStop(0,'white');grad.addColorStop(soft,'white');grad.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=grad;
 stamps43(s,(px,py,p)=>{
  if((px+r)*t.sx+route.tx<0||(px-r)*t.sx+route.tx>=W||(py+r)*t.sy+route.ty<0||(py-r)*t.sy+route.ty>=H)return;
  x.save();x.translate(px,py);x.rotate(s.angle30*Math.PI/180);
  const k=.25+.75*p;x.scale(k,s.round30*.01*k);x.globalAlpha=s.flow*.01*(.3+.7*p);
  x.fillRect(-r,-r,s.size,s.size);x.restore()
 },{l:-route.tx/t.sx-r,r:(W-route.tx)/t.sx+r,t:-route.ty/t.sy-r,b:(H-route.ty)/t.sy+r});
 const d=x.getImageData(0,0,W,H).data;c.width=1;
 const guard=s.sample43?range32({kind:'color',ref:s.sample43,tolerance:s.tol43*.48,soft:Math.max(3,s.tol43*.22)},W,H,route):null;
 for(let y=0,i=0;y<H;y++)for(let j=0,b=(y+T)*w+L;j<W;j++,b++,i++){
  const a=d[4*i+3];if(!a)continue;
  dst[b]=Math.round(mix(dst[b],s.gray,a/255*s.opacity*.01*(guard?guard[i]:1)))
 }
}
rasterRaw30=function(m,w,h,t,extra=null){
 const has=m.strokes.some(s=>s.after43);
 const interleaved=m.nodes31?.some(g=>g.ink62>0);
 if(!has&&!extra?.after43&&!interleaved)return rawBefore43(m,w,h,t,extra);
 const key=[w,h,t.sx,t.sy,t.tx,t.ty].join(',');
 let c=inkCache43.get(m);
 if(!c||c.key!==key){
  let base=baseCache43.get(m);
  if(!base){base={...m,strokes:m.strokes.filter(s=>!s.after43)};baseCache43.set(m,base)}
  const plain=!base.nodes31?.length&&!base.strokes.length&&!base.import30&&base.base31!==false;
  const data=interleaved?ordered62(m,w,h,t,null):plain?new Uint8ClampedArray(w*h).fill(base.defaultValue):new Uint8ClampedArray(rawBefore43(base,w,h,t));
  if(!interleaved)for(const s of m.strokes)if(s.after43)paintStroke43(data,w,h,t,s);
  maskCache29.delete(base);
  c={key,data};inkCache43.set(m,c)
 }
 if(!extra)return c.data;
 const out=c.data.slice();paintStroke43(out,w,h,t,extra);return out
};
const unpackBefore43=unpackProject;
unpackProject=async function(file){
 const r=await unpackBefore43(file);
 for(const layer of r.stack28||[])for(const m of Object.values(layer.masks29||{}))for(const s of m.strokes){
  if(s.after43===undefined)continue;
  if(s.after43!==true||!s.points.length||!Number.isFinite(s.angle30)||!Number.isFinite(s.round30)||
   (s.sample43!==undefined&&(typeof s.sample43!=='string'||!/^#[a-f0-9]{6}$/i.test(s.sample43)||!Number.isInteger(s.tol43)||s.tol43<1||s.tol43>100))||
   (s.pressures43!==undefined&&(!Array.isArray(s.pressures43)||s.pressures43.length!==s.points.length||s.pressures43.some(p=>!(Number.isFinite(p)&&p>=0&&p<=1)))))throw Error('智能笔触数据无效')
 }
 return r
};
const gestureBefore43=window.maskGesture29;
const force43=e=>Math.round(clamp(e.pressure||.5)*1000)/1000;
window.maskGesture29={
 start(e){
  if(maskTarget29&&!geo31&&maskTool29!=='pan'&&maskFor29(current28())?.enabled===false){toast('请先启用蒙版');return false}
  const ok=gestureBefore43.start(e);
  if(ok&&stroke29){
   const s=stroke29.stroke,m=maskFor29(current28());
   s.after43=true;
   if(m.inverted)s.gray=255-s.gray;
   if(compact43&&protect43){s.sample43=pickPixel32(...s.points[0]);s.tol43=+$('tol43').value}
   if(compact43&&$('pen43').checked&&e.pointerType==='pen')s.pressures43=[force43(e)]
  }
  return ok
 },
 move(e){
  if(!stroke29)return gestureBefore43.move(e);
  const samples=e.getCoalescedEvents?.();
  for(const point of samples?.length?samples:[e]){
   const s=stroke29.stroke,n=s.points.length;
   gestureBefore43.move(point);
   if(s.pressures43&&s.points.length>n)s.pressures43.push(force43(point))
  }
 },
 finish(){gestureBefore43.finish();if(!$('panel40').hidden)paint28()},
 cancel(){gestureBefore43.cancel()}
};
