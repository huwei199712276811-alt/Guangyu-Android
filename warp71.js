// Destination corners are in document pixels. Source corners are UV coordinates.
// Invert once per tile, then sample at pixel centres in the original bitmap.
function rect71(x=0,y=0,w=1,h=1){return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}
function goodQuad71(q,uv=false){
 if(!Array.isArray(q)||q.length!==4||q.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||(uv?v<0||v>1:Math.abs(v)>1e6))))return false;
 return q.every(([x,y],i)=>{
  const a=q[(i+1)%4],b=q[(i+2)%4];
  return (a[0]-x)*(b[1]-y)-(a[1]-y)*(b[0]-x)>(uv?1e-6:.01)
 })
}
function verifyGeo71(z){
 if(z===undefined)return;
 if(!z||[z.flipX,z.flipY].some(x=>x!==undefined&&typeof x!=="boolean")||!goodQuad71(z.dst)||!goodQuad71(z.src,true)||!Array.isArray(z.gain)||z.gain.length!==3||!z.gain.every(x=>Number.isFinite(x)&&x>=.64&&x<=1.45)||!Number.isFinite(z.amount)||z.amount<0||z.amount>100)throw Error('图片层的四角或颜色参数无效')
}
function baseGeo71(p,b){
 const [x,y,w,h]=p.roi,s=(p.fit==='cover'?Math.max:Math.min)(w/b.width,h/b.height);
 const bw=p.fit==='stretch'?w:b.width*s,bh=p.fit==='stretch'?h:b.height*s;
 const a=Math.min(bw,w),d=Math.min(bh,h);
 return {dst:rect71(x+(w-a)/2,y+(h-d)/2,a,d),src:rect71((1-a/bw)/2,(1-d/bh)/2,a/bw,d/bh).map(pt=>pt.map(v=>Math.max(0,Math.min(1,v)))),gain:[1,1,1],amount:0}
}
function h71([[a,b],[c,d],[e,f],[g,h]]){
 const x=c-e,y=d-f,u=g-e,v=h-f,r=a-c+e-g,s=b-d+f-h,k=x*v-u*y;
 const m=(r*v-u*s)/k,n=(x*s-r*y)/k;
 return [c-a+c*m,g-a+g*n,a,d-b+d*m,h-b+h*n,b,m,n,1]
}
function inv71([a,b,c,d,e,f,g,h,i]){
 return [e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d]
}
function at71(m,x,y){
 const w=m[6]*x+m[7]*y+m[8];
 return [(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]
}
function bounds71(q){
 const x=q.map(v=>v[0]),y=q.map(v=>v[1]);
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
}
function readBitmap71(b,max){
 const k=Math.min(1,max/Math.max(b.width,b.height)),w=Math.max(1,Math.round(k*b.width)),h=Math.max(1,Math.round(k*b.height)),c=canvas(w,h),g=ctx2(c);
 g.imageSmoothingQuality='high';g.drawImage(b,0,0,w,h);const out=g.getImageData(0,0,w,h);c.width=1;return out
}
// A small shared LRU. Never retain an unbounded copy of each source per layer.
const pixelStore71=new Map();
function surface71(b,preview){
 const size=preview?1024:Math.max(4096,b.width,b.height);
 const old=pixelStore71.get(b);
 if(old&&old.size>=size){pixelStore71.delete(b);pixelStore71.set(b,old);return old.pixels}
 pixelStore71.delete(b);
 let bytes=4*Math.min(size,b.width)*Math.min(size,b.height);
 for(const a of pixelStore71.values())bytes+=a.pixels.data.byteLength;
 while(pixelStore71.size&&bytes>36*1048576){
  const key=pixelStore71.keys().next().value;bytes-=pixelStore71.get(key).pixels.data.byteLength;pixelStore71.delete(key)
 }
 const pixels=readBitmap71(b,size);pixelStore71.set(b,{size,pixels});return pixels
}
function warp71(pic,dst,src,left,top,w,h,gain,amount){
 const inv=inv71(h71(dst)),u=h71(src),d=new Uint8ClampedArray(w*h*4);
 const a=pic.data,W=pic.width,H=pic.height;
 const factors=gain.map(v=>1+(v-1)*amount/100);
 for(let j=0,k=0;j<h;j++){
  const y=top+j+.5;
  for(let i=0;i<w;i++,k+=4){
   const x=i+left+.5,z=inv[6]*x+inv[7]*y+inv[8],s=(inv[0]*x+inv[1]*y+inv[2])/z,t=(inv[3]*x+inv[4]*y+inv[5])/z;
   if(!(s>=0&&s<1&&t>=0&&t<1))continue;
   const v=u[6]*s+u[7]*t+u[8],px=Math.max(0,Math.min(W-1,(u[0]*s+u[1]*t+u[2])*W/v-.5)),py=Math.max(0,Math.min(H-1,(u[3]*s+u[4]*t+u[5])*H/v-.5));
   const X=Math.floor(px),Y=Math.floor(py),fx=px-X,fy=py-Y;
   const A=(Y*W+X)*4,B=A+(X+1<W?4:0),C=A+(Y+1<H?4*W:0),D=C+B-A;
   const p=a[A+3]*(1-fx)*(1-fy),q=a[B+3]*fx*(1-fy),r=a[C+3]*(1-fx)*fy,o=a[D+3]*fx*fy,sum=p+q+r+o;
   if(sum<.5)continue;
   d[k+3]=sum;
   for(let ch=0;ch<3;ch++)d[k+ch]=(a[A+ch]*p+a[B+ch]*q+a[C+ch]*r+a[D+ch]*o)*factors[ch]/sum
  }
 }
 return d
}
function flipUV75(z){
 let src=z.src;
 if(z.flipX)src=[src[1],src[0],src[3],src[2]];
 if(z.flipY)src=[src[3],src[2],src[1],src[0]];
 return src
}
function raster71(b,t,w,h,z){
 const dst=z.dst.map(([x,y])=>[x*t.sx+t.tx,y*t.sy+t.ty]);
 const [x,y,r,bottom]=bounds71(dst),left=Math.max(0,Math.floor(x)),up=Math.max(0,Math.floor(y));
 const cw=Math.min(w,Math.ceil(r))-left,ch=Math.min(h,Math.ceil(bottom))-up;
 if(cw<1||ch<1)return null;
 const pic=surface71(b,!!t.view69&&Math.max(t.sx,t.sy)<.4&&Math.max(r-x,bottom-y)<960);
 return {left,up,cw,ch,s:warp71(pic,dst,flipUV75(z),left,up,cw,ch,z.gain,z.amount)}
}
// Robust log-chroma estimate. Ignore low alpha, deep shadows, highlights and
// highly saturated samples. Prefer low-chroma pixels to colourful objects.
function white71(pic,q){
 const m=h71(q),red=[],blue=[],d=pic.data;
 let total=0;
 for(let i=0;i<48;i++)for(let j=0;j<48;j++){
  const [x,y]=at71(m,(i+.5)/48,(j+.5)/48);
  if(x<0||x>=1||y<0||y>=1)continue;
  const k=4*(Math.floor(y*pic.height)*pic.width+Math.floor(x*pic.width));
  const R=d[k],G=d[k+1],B=d[k+2],hi=Math.max(R,G,B),lo=Math.min(R,G,B);
  if(d[k+3]<180||hi>245||lo<20||lo/hi<.48)continue;
  const weight=(lo/hi)**4;total+=weight;
  red.push([Math.log(R/G),weight]);blue.push([Math.log(B/G),weight])
 }
 if(total<12)return null;
 const median=arr=>{arr.sort((a,b)=>a[0]-b[0]);let s=0;for(const [v,w] of arr)if((s+=w)>=total/2)return v;return 0};
 return [median(red),median(blue)]
}
function match71(a,b,z,W,H){
 const left=white71(a,z.src),right=white71(b,z.dst.map(([x,y])=>[x/W,y/H]));
 if(!left||!right)return null;
 const r=right[0]-left[0],v=right[1]-left[1],bias=.213*r+.072*v;
 return [r-bias,-bias,v-bias].map(x=>Math.max(.74,Math.min(1.32,Math.exp(x))))
}
