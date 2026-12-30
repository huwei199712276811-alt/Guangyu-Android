const contour46=['太阳穴','脸长','下巴宽'],features46=['眼高','眼尾','鼻长','眉高','嘴角'],tones46=['红润','去黄','饱和','通透','阴影','质感'];
function init46(f,W,H){
 return {v:Array(8).fill(0),skin:Array(6).fill(0),points:[127,356,148,377,33,263,1,105,334,61,291,10].map(k=>[f.p[k].x/W,f.p[k].y/H])}
}
function valid46(p){
 const a=p.extra46;
 if(a===undefined)return true;
 return !!a&&[a.v,a.skin].every((v,i)=>Array.isArray(v)&&v.length===(i?6:8)&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=100&&(i||!p.lock||!n)))&&Array.isArray(a.points)&&a.points.length===12&&a.points.every(x=>Array.isArray(x)&&x.length===2&&x.every(v=>Number.isFinite(v)&&v>=-.3&&v<=1.3))
}
// The old five channels stay intact. Optional controls are saved only with new edits.
const labels39=['下颌','下巴','颧骨','脸宽','眼睛','眼距','鼻翼','嘴宽','唇厚'];
function newDetail39(f,W,H){
 const loc=(...ids)=>ids.reduce((a,k)=>[a[0]+f.p[k].x/W/ids.length,a[1]+f.p[k].y/H/ids.length],[0,0]);
 return {v:Array(9).fill(0),points:[loc(172),loc(397),loc(152),loc(234),loc(454),loc(33,133),loc(362,263),loc(98,327),loc(61,291,13,14)]}
}
function validDetail39(p){
 const o=p.detail39;
 return o===undefined||!!o&&Array.isArray(o.v)&&o.v.length===9&&o.v.every(x=>Number.isFinite(x)&&Math.abs(x)<=100&&(!p.lock||!x))&&Array.isArray(o.points)&&o.points.length===9&&o.points.every(a=>Array.isArray(a)&&a.length===2&&a.every(x=>Number.isFinite(x)&&x>=-.3&&x<=1.3))
}
function shape39(p){return !!p&&!p.lock&&(!!p.v[0]||!!p.detail39?.v.some(Boolean)||!!p.extra46?.v.some(Boolean))}
function anchor39(p){
 const center=[0,0];for(const a of p.jaw){center[0]+=a[0]/8;center[1]+=a[1]/8}return center
}
// Compare local geometry only within a single photo. Never match faces across assets.
function distance39(a,b,W,H){
 const r=a.scale/b.scale;if(r<.68||r>1.48)return Infinity;
 const p=anchor39(a),q=anchor39(b);
 return Math.hypot((p[0]-q[0])*W,(p[1]-q[1])*H)/(Math.max(W,H)*Math.min(a.scale,b.scale))
}
function pair39(specs,layers,active,W,H){
 const matches=new Map(),taken=new Set(),edges=[];
 for(const a of specs)for(const b of layers){
  const d=distance39(a,b.portrait38,W,H);
  if(d<.28)edges.push({i:a.index,b,d})
 }
 edges.sort((x,y)=>x.d-y.d||Number(y.b.id===active)-Number(x.b.id===active));
 for(const {i,b} of edges)if(!taken.has(b.id)&&!matches.has(i)){taken.add(b.id);matches.set(i,b)}
 return matches
}
function fields39(p,W,H,t,fw){
 if(!p.detail39||!(p.detail39.v.some(Boolean)||p.extra46?.v.some(Boolean)))return [];
 const v=p.detail39.v.map(x=>x*.01),a=p.detail39.points,fs=[];
 // fx,fy are translations in face widths. kx,ky are local expansion coefficients.
 function push(i,rx,ry,fx,fy,kx=0,ky=0,pt=a){
  if(!(fx||fy||kx||ky))return;
  fs.push({x:pt[i][0]*W+t.tx-.5,y:pt[i][1]*H+t.ty-.5,irx:1/(rx*fw),iry:1/(ry*fw),fx:fx*fw,fy:fy*fw,kx,ky})
 }
 for(let j=0;j<2;j++){
  const side=j?1:-1;
  push(j,.22,.195,-side*.021*v[0]-side*.012*v[3],0);
  push(3+j,.194,.237,-side*.019*v[2]-side*.014*v[3],0);
  push(5+j,.207,.149,-side*.011*v[5],0,-.14*v[4],-.165*v[4])
 }
 push(2,.254,.18,0,-.023*v[1]);
 push(7,.146,.116,0,0,-.20*v[6]);
 push(8,.257,.121,0,0,-.145*v[7],-.21*v[8]);
 if(p.extra46){
  const z=p.extra46.v.map(q=>q*.01),pt=p.extra46.points;
  const adjust=(i,rx,ry,dx,dy)=>push(i,rx,ry,dx,dy,0,0,pt);
  for(let j=0;j<2;j++){
   const side=j?1:-1;
   adjust(j,.17,.22,-side*.02*z[0],0);
   adjust(j+2,.13,.135,-side*.017*z[2],-.016*z[1]);
   push(5+j,.165,.115,0,0,0,-.25*z[3]);
   adjust(4+j,.102,.093,0,.014*z[4]);
   adjust(7+j,.17,.096,0,.019*z[6]);
   adjust(9+j,.116,.105,0,.017*z[7])
  }
  adjust(11,.24,.19,0,.018*z[1]);
  push(2,.22,.195,0,-.017*z[1]);
  adjust(6,.137,.165,0,-.016*z[5])
 }
 return fs
}
// Photo-guided alpha refinement. Only uncertain pixels move. Fully selected interiors are retained.
function refine39(a,pix,w,h){
 const out=a.slice(),r=Math.min(4,Math.max(2,Math.round(Math.max(w,h)/300)));
 for(let i=0;i<a.length;i++){
  if(a[i]<2||a[i]>253)continue;
  const x=i%w,y=i/w|0,k=4*i;
  let weight=0,total=0;
  for(let j=Math.max(0,y-r);j<=Math.min(h-1,y+r);j++)for(let b=Math.max(0,x-r);b<=Math.min(w-1,x+r);b++){
   const at=j*w+b,d=at*4;if(!pix[d+3])continue;
   const e=((pix[d]-pix[k])**2+(pix[d+1]-pix[k+1])**2+(pix[d+2]-pix[k+2])**2)/1200;
   const t=(.45+Math.abs(a[at]/255-.5))/(1+e+.35*((j-y)**2+(b-x)**2));
   weight+=t;total+=a[at]*t
  }
  if(weight)out[i]=Math.round(.18*a[i]+.82*total/weight)
 }
 return out
}
function suggest39(data,mask){
 let n=0,R=0,G=0,B=0,S=0,T=0;
 for(let i=0;i<mask.length;i++){
  if(mask[i]<180)continue;
  const j=i*4,r=data[j],g=data[j+1],b=data[j+2],y=.213*r+.715*g+.072*b;
  if(data[j+3]<200||y<32||y>231||Math.max(r,g,b)>250)continue;
  n++;R+=r;G+=g;B+=b;S+=y;T+=y*y
 }
 if(n<80)return null;
 const l=S/n,sd=Math.sqrt(Math.max(0,T/n-l*l));
 return [Math.round(Math.max(-10,Math.min(18,(132-l)*.19))),
  Math.round(Math.max(-12,Math.min(12,(25-(R-B)/n)*.25))),
  Math.round(Math.max(0,Math.min(18,((R-G)/n-18)*.45))),
  Math.round(Math.min(18,6+sd*.35))]
}
