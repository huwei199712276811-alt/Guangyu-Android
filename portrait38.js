// Spatial portrait controls. Coordinates stored as fractions of the oriented source.
const params38=['瘦脸','提亮','冷暖','去红','匀肤'];
function checkPortrait38(p){
 return p&&valid46(p)&&validDetail39(p)&&p.version===1&&typeof p.lock==='boolean'&&Array.isArray(p.guard)&&p.guard.length<=3&&p.guard.every(g=>Array.isArray(g)&&g.length===3&&g.every(Number.isFinite)&&g[2]>0&&g[2]<2)&&Number.isInteger(p.index)&&p.index>=0&&p.index<=3&&
 Array.isArray(p.v)&&p.v.length===5&&p.v.every((v,i)=>Number.isFinite(v)&&v<=(i===0&&p.lock?0:100)&&v>=(i===1||i===2?-100:0))&&
 Array.isArray(p.jaw)&&p.jaw.length===8&&p.jaw.every(a=>Array.isArray(a)&&a.length===2&&a.every(x=>Number.isFinite(x)&&x>=-.3&&x<=1.3))&&
 Number.isFinite(p.scale)&&p.scale>0&&p.scale<=1.25&&Array.isArray(p.axis)&&p.axis.length===2&&Math.abs(Math.hypot(...p.axis)-1)<.001
}
function spec38(f,i,W,H,faces){
 const a=f.p[33],b=f.p[263],lens=[234,454].map(k=>Math.hypot(f.p[k].x-f.p[1].x,f.p[k].y-f.p[1].y));
 const width=Math.hypot(f.p[234].x-f.p[454].x,f.p[234].y-f.p[454].y);
 const guard=faces.filter(o=>o!==f).map(o=>[o.p[1].x/W,o.p[1].y/H,Math.hypot(o.p[234].x-o.p[454].x,o.p[234].y-o.p[454].y)/Math.max(W,H)]);
 return {version:1,index:i,guard,axis:[(b.x-a.x)/f.span,(b.y-a.y)/f.span],
 scale:width/Math.max(W,H),jaw:[93,132,58,172,323,361,288,397].map(k=>[f.p[k].x/W,f.p[k].y/H]),
 lock:width<60||f.span<25||Math.min(...lens)<.32*Math.max(...lens),v:[0,0,0,0,0]}
}
function portraitPad38(work,W,H,id){
 let pad=0;
 for(const q of work){
  const l=stack28?.find(l=>l.id===q.id),p=l?.portrait38;
  if(!p||!q.opacity||l.onlyAsset36!==id)continue;
  if(shape39(p))pad=Math.max(pad,Math.ceil(p.scale*Math.max(W,H)*.037)+2);
 }
 return pad+work.filter(q=>{const p=stack28?.find(l=>l.id===q.id&&l.onlyAsset36===id)?.portrait38;return q.opacity&&(p?.v[4]||p?.extra46?.skin[5])}).length*8
}
function dimensions38(t){
 const a=t.source35||sourceBitmap25;
 return [a.width*t.sx,a.height*t.sy]
}
// Final inverse sampling after the colour layers. The closest strong displacement wins overlaps.
function warp38(d,w,h,t,faces){
 const [W,H]=dimensions38(t),source=new Uint8ClampedArray(d),field=faces.length>1?new Float32Array(w*h):null;
 for(const {p,opacity} of faces){
  if(!shape39(p))continue;
  const fw=p.scale*Math.max(W,H),unit=fw*.024*opacity*p.v[0]/100,rx=fw*.205,ry=fw*.166,[ux,uy]=p.axis;
  const neighbors=p.guard.map(([x,y,r])=>[x*W+t.tx-.5,y*H+t.ty-.5,r*Math.max(W,H)]);
  const xs=p.jaw.map(a=>a[0]*W+t.tx-.5),ys=p.jaw.map(a=>a[1]*H+t.ty-.5);
  const group=fields39(p,W,H,t,fw),border=fw*(group.length ? .26 : .205);
  for(const f of group){xs.push(f.x);ys.push(f.y)}
  const x0=Math.max(0,Math.floor(Math.min(...xs)-border)),x1=Math.min(w-1,Math.ceil(Math.max(...xs)+border));
  const y0=Math.max(0,Math.floor(Math.min(...ys)-border)),y1=Math.min(h-1,Math.ceil(Math.max(...ys)+border));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   let offset=0;
   if(unit)for(let k=0;k<8;k++){
    const ax=x-xs[k],ay=y-ys[k],m=1-((ax*ux+ay*uy)/rx)**2-((ay*ux-ax*uy)/ry)**2;
    if(m>0&&m*m*m>Math.abs(offset))offset=(k<4?-1:1)*m*m*m
   }
   let dx0=offset*unit,dy0=0;
   for(let k=0;k<group.length;k++){
    const f=group[k],a=x-f.x,b=y-f.y,u=a*ux+b*uy,v=b*ux-a*uy;
    const m=1-(u*f.irx)**2-(v*f.iry)**2;
    if(m<=0)continue;
    const weight=m*m*m*opacity;
    dx0+=weight*(f.fx+f.kx*u);dy0+=weight*(f.fy+f.ky*v)
   }
   if(!dx0&&!dy0)continue;
   let strength=1;
   for(const [gx,gy,gw] of neighbors){
    const q=Math.hypot(x-gx,(y-gy)*.78)/gw;
    strength*=soften38((q-.5)*gw/Math.max(.18*gw,.14*fw))
   }
   if(!strength)continue;
   const magnitude=Math.sqrt(dx0*dx0+dy0*dy0);
   if(magnitude>fw*.036)strength*=fw*.036/magnitude;
   const index=y*w+x;
   if(field){if(field[index]>=magnitude*strength)continue;field[index]=magnitude*strength}
   const X=x+strength*(dx0*ux-dy0*uy),Y=y+strength*(dx0*uy+dy0*ux);
   if(X<0||Y<0||X>=w-1||Y>=h-1)continue;
   const ix=Math.floor(X),iy=Math.floor(Y),s=4*(iy*w+ix),e=s+4*w,dx=X-ix,dy=Y-iy;
   for(let ch=0;ch<4;ch++)d[index*4+ch]=mix(mix(source[s+ch],source[s+4+ch],dx),mix(source[e+ch],source[e+4+ch],dx),dy)
  }
 }
}
const linear38=Float64Array.from({length:256},(_,i)=>i<11?i/3294.6:Math.pow((i/255+.055)/1.055,2.4));
const code38=x=>255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055);
const soften38=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function skin38(d,w,h,mask,p,alpha,density,inverted,t){
 const [,light,warm,red,blur]=p.v;
 const tone=p.extra46?.skin,active=tone?.some(Boolean);
 if(!light&&!warm&&!red&&!blur&&!active)return;
 const [rose,yellow,sat,clarity,shade,texture]=tone||[0,0,0,0,0,0];
 const [W,H]=dimensions38(t);
 let luma,low;
 if(blur||texture){
  luma=new Float32Array(w*h);
  for(let i=0,j=0;i<w*h;i++,j+=4)luma[i]=.213*d[j]+.715*d[j+1]+.072*d[j+2];
  low=field37(luma.slice(),w,h,Math.max(1,Math.min(8,Math.round(p.scale*Math.max(W,H)*.011))))
 }
 for(let i=0,j=0;i<w*h;i++,j+=4){
  if(!mask[i]||!d[j+3])continue;
  const weight=alpha*density*(inverted?0:mask[i]/255);
  if(!weight)continue;
  const r=linear38[d[j]],g=linear38[d[j+1]],b=linear38[d[j+2]];
  const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),
  m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b);
  let L=.21045426*l+.79361779*m-.00407205*s,A=1.9779985*l-2.4285922*m+.45059371*s,B=.02590404*l+.78277177*m-.80867577*s;
  const v=weight*soften38((L-.07)/.16)*soften38((.987-L)/.16);
  if(v<=0)continue;
  L+=light*.0007*v;B+=warm*.00029*v;A-=red*.00031*v*soften38(A/.06);
  if(active){
   const chroma=1+.005*sat*v;
   A=(A+.00027*rose*v)*chroma;
   B=(B-.00034*yellow*v*soften38(B/.045))*chroma;
   L+=(.00063*shade*(1-soften38((L-.2)/.5))+.0022*clarity*(L-.54))*v
  }
  const a1=(L+.39633778*A+.21580376*B)**3,a2=(L-.10556135*A-.06385417*B)**3,a3=(L-.08948418*A-1.29148555*B)**3;
  const diff=low?low[i]-luma[i]:0;
  const soft=blur*.0075*diff*v/(1+(diff/13)**2)-texture*.006*diff*v/(1+(diff/21)**2);
  d[j]=code38(4.07674166*a1-3.30771159*a2+.23096993*a3)+soft;
  d[j+1]=code38(-1.268438*a1+2.6097574*a2-.3413194*a3)+soft;
  d[j+2]=code38(-.00419609*a1-.7034186*a2+1.7076147*a3)+soft
 }
}
