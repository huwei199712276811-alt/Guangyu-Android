// Local correction journal. Entries are alpha weights in an original-pixel
// rectangle. Composite after existing mask effects so a feather never spreads
// a change outside the rectangle. Later brush repairs stay above the entry.
const bytes44=new WeakMap(),stage44=new WeakMap(),rasterBefore44=rasterMask29;
function pack44(a){
 const runs=[],chunk=[];
 for(let i=0;i<a.length;){
  let end=i+1;
  while(end<a.length&&a[end]===a[i]&&end-i<255)end++;
  runs.push(end-i,a[i]);i=end
 }
 const rle=runs.length<a.length,b=rle?runs:a;
 for(let i=0;i<b.length;i+=8192)chunk.push(String.fromCharCode(...b.slice(i,i+8192)));
 return {rle,buf:btoa(chunk.join(''))}
}
function unpack44(p){
 const memo=bytes44.get(p);if(memo)return memo;
 const n=p.w*p.h,a=new Uint8Array(n),s=atob(p.buf);
 if(!p.rle){
  if(s.length!==n)throw Error('蒙版纠错数据长度无效');
  for(let i=0;i<n;i++)a[i]=s.charCodeAt(i)
 }else{
  let at=0;
  if(s.length%2)throw Error('局部蒙版编码错误');
  for(let i=0;i<s.length;i+=2){
   const count=s.charCodeAt(i);
   if(!count||at+count>n)throw Error('局部蒙版越界');
   a.fill(s.charCodeAt(i+1),at,at+count);at+=count
  }
  if(at!==n)throw Error('局部蒙版不完整')
 }
 bytes44.set(p,a);return a
}
const unpackBase44=unpackProject;
unpackProject=async function(file){
 const r=await unpackBase44(file);
 for(const l of r.stack28||[])for(const m of Object.values(l.masks29||{}))for(const s of m.strokes){
  if(s.fix44===undefined)continue;
  const p=s.fix44;
  if(!s.after43||!p||![p.x,p.y,p.w,p.h,p.W,p.H].every(Number.isSafeInteger)||
     p.w<1||p.h<1||Math.max(p.w,p.h)>512||p.w>p.W||p.h>p.H||
     p.x<0||p.y<0||p.x+p.W>m.width||p.y+p.H>m.height||
     typeof p.rle!=='boolean'||typeof p.buf!=='string'||p.buf.length>4*Math.ceil(p.w*p.h/3))
      throw Error('无效的局部修正');
  unpack44(p)
 }
 return r
};
function apply44(dst,w,h,t,s){
 const p=s.fix44;
 const left=t.tx+t.sx*p.x,top=t.ty+t.sy*p.y,dx=t.sx*p.W,dy=t.sy*p.H,
 l=Math.max(0,Math.ceil(left-.5)),r=Math.min(w,Math.ceil(left+dx-.5)),
 u=Math.max(0,Math.ceil(top-.5)),b=Math.min(h,Math.ceil(top+dy-.5));
 if(l>=r||u>=b)return;
 const a=unpack44(p),alpha=s.opacity/25500;
 for(let j=u;j<b;j++){
  const v=clamp((j+.5-top)*p.h/dy-.5,0,p.h-1),y=Math.floor(v),i0=y*p.w,i1=Math.min(y+1,p.h-1)*p.w;
  for(let i=l;i<r;i++){
   const f=clamp((i+.5-left)*p.w/dx-.5,0,p.w-1),x=Math.floor(f),x1=Math.min(p.w-1,x+1),k=j*w+i;
   const weight=mix(mix(a[i0+x],a[i0+x1],f-x),mix(a[i1+x],a[i1+x1],f-x),v-y);
   if(weight>0)dst[k]=Math.round(mix(dst[k],s.gray,weight*alpha))
  }
 }
}
rasterMask29=function(m,w,h,t,extra=null){
 const start=m.strokes.findIndex(s=>s.fix44);
 if(start<0)return rasterBefore44(m,w,h,t,extra);
 let cached=stage44.get(m);
 if(!cached){cached={base:{...m,strokes:m.strokes.slice(0,start)}};stage44.set(m,cached)}
 const key=[w,h,t.tx,t.ty,t.sx,t.sy].join('/');
 if(cached.key!==key){
  const out=rasterBefore44(cached.base,w,h,t).slice();
  for(let j=start;j<m.strokes.length;j++){
   const s=m.strokes[j];
   if(s.fix44)apply44(out,w,h,t,s);else paintStroke43(out,w,h,t,s)
  }
  cached.key=key;cached.out=out
 }
 if(!extra)return cached.out;
 const d=cached.out.slice();paintStroke43(d,w,h,t,extra);return d
};
// A high-confidence seed is a thin line through the actual stroke, not
// every pixel within the brush radius. Four directional sweeps approximate
// a geodesic distance. The previous matte and local contrast resist crossing.
function distance44(a){
 const {w,h,raw,prior,seed,block,sem}=a,n=w*h;
 const cost=new Float32Array(n),edgeX=new Float32Array(n),edgeY=new Float32Array(n);
 const ref=a.anchor*4,guide=!!sem&&sem[a.anchor]>.48;
 function gap(i,j){
  const r=raw[i]-raw[j],g=raw[i+1]-raw[j+1],b=raw[i+2]-raw[j+2],dy=(r+g+g+b)*.25;
  return Math.sqrt(.52*dy*dy+.29*((r-g)**2+(b-g)**2))
 }
 function edge(i,j){
  const g=gap(i*4,j*4);
  return .003+Math.min(9,Math.max(0,g-5)**1.5*.0045)+.43*Math.abs(prior[i]-prior[j])/255
 }
 const radius=Math.max(4,a.radius);
 const base=new Float32Array(n);
 for(let i=0;i<n;i++){
  const x=i%w,y=i/w|0;
  if(block[i]||!raw[i*4+3]){cost[i]=1e6;base[i]=1e6;continue}
  cost[i]=seed[i]?0:1e6;
  const delta=gap(i*4,ref),p=guide?clamp(sem[i]):.5;
  base[i]=(1+Math.min(4,(delta/55)**2)*.85+(guide?1.45*(1-p):0))/radius;
  if(x)edgeX[i]=edge(i,i-1);
  if(y)edgeY[i]=edge(i,i-w)
 }
 for(let pass=0;pass<6;pass++){
  const sx=[1,-1,-1,1][pass%4],sy=pass%2?-1:1;
  for(let y=sy<0?h-1:0;y>=0&&y<h;y+=sy){
   for(let x=sx<0?w-1:0;x>=0&&x<w;x+=sx){
    const i=x+y*w;if(!cost[i]||base[i]>1e5)continue;
    const xx=x-sx,yy=y-sy;
    const prevX=xx<0||xx>=w?1e6:cost[i-sx]+edgeX[sx>0?i:i+1];
    const prevY=yy<0||yy>=h?1e6:cost[i-sy*w]+edgeY[sy>0?i:i+w];
    // Two-axis upwind update avoids Manhattan-shaped falloff on flat fields.
    const step=base[i],d=Math.abs(prevX-prevY);
    const v=d>=step?Math.min(prevX,prevY)+step:(prevX+prevY+Math.sqrt(2*step*step-d*d))*.5;
    cost[i]=Math.min(cost[i],v)
   }
  }
 }
 a.guide=guide;a.cost=cost
}
function weights44(a,spread){
 const {w,h,block,seed,cost}=a,weights=new Uint8Array(w*h);
 const lim=.23+spread*.036;
 for(let i=0;i<weights.length;i++){
  if(block[i]||cost[i]>=lim)continue;
  const x=i%w,y=i/w|0;
  const edge=Math.min(a.x?x+1:20,a.y?y+1:20,a.x+a.W<a.fullW?w-x:20,a.y+a.H<a.fullH?h-y:20);
  weights[i]=Math.round(255*(seed[i]?1:soften38((lim-cost[i])/(.62*lim))*soften38(edge/9)))
 }
 return weights
}
function prepare44(s,m){
 const xs=s.points.map(p=>p[0]),ys=s.points.map(p=>p[1]),pad=Math.round(clamp(s.size*2.25,48,768));
 const x=Math.max(0,Math.floor(Math.min(...xs))-pad),y=Math.max(0,Math.floor(Math.min(...ys))-pad);
 const W=Math.min(m.width,Math.ceil(Math.max(...xs))+pad)-x,H=Math.min(m.height,Math.ceil(Math.max(...ys))+pad)-y;
 const k=Math.min(1,512/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k));
 const tile=canvas(w,h),ctx=ctx2(tile);ctx.drawImage(sourceBitmap25,x,y,W,H,0,0,w,h);
 const raw=ctx.getImageData(0,0,w,h).data;
 const route={sx:w/W,sy:h/H,tx:-x*w/W,ty:-y*h/H};
 const prior=rasterMask29(m,w,h,route).slice();
 const points=s.points.map(([u,v])=>[(u-x)*w/W,(v-y)*h/H]);
 let p=points[0];
 const segments=points.map(([u,v],i)=>i?Math.hypot(u-points[i-1][0],v-points[i-1][1]):0);
 let remain=segments.reduce((total,d)=>total+d,0)/2;
 for(let i=1;i<points.length;i++){
  if(segments[i]>0&&remain<=segments[i]){
   p=points[i].map((v,j)=>mix(points[i-1][j],v,remain/segments[i]));break
  }
  remain-=segments[i]
 }
 const anchor=clamp(p[0]|0,0,w-1)+clamp(p[1]|0,0,h-1)*w;
 const tip=clamp(s.size*k*.115,1.25,8);
 const seed=trace44(w,h,[{points,r:tip}]);
 const a={w,h,x,y,W,H,fullW:m.width,fullH:m.height,s,m,tile,raw,prior,points,anchor,seed,block:new Uint8Array(w*h),lines:[],radius:Math.max(7,s.size*k),key:maskKey29(),id:selected28};
 return a
}
function trace44(w,h,lines){
 const tile=canvas(w,h),ctx=ctx2(tile);ctx.fillStyle=ctx.strokeStyle='white';ctx.lineCap=ctx.lineJoin='round';
 for(const {points,r} of lines){
  ctx.beginPath();ctx.arc(...points[0],r,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.lineWidth=2*r;
  ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.stroke()
 }
 const d=ctx.getImageData(0,0,w,h).data;tile.width=1;
 const map=new Uint8Array(w*h);for(let i=0;i<map.length;i++)map[i]=d[i*4+3]?1:0;
 return map
}
