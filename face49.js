// Local facial feature protection: distinct contours, appearance-adaptive
// brows and nostrils. No claim of new Face Parsing network or hidden detail.
const FACE49={
 eye:[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[362,398,384,385,386,387,388,466,263,249,390,373,374,380,381,382]],
 brow:[[70,63,105,66,107,55,65,52,53,46],[336,296,334,293,300,276,283,282,295,285]],
 lip:[[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]],
 nose:[[98,97,2,326,327,328,290,250,462,294,5,64,242,20,60,99]]
};
function faceFeatureWeights49(kind,mask,luma,chroma,refY,refC,meanY){
 if(kind==='eye'||kind==='lip')return mask;
 const darkness=soften38((refY-luma-7)/Math.max(20,refY*.26));
 const local=soften38((meanY-luma-5)/Math.max(13,meanY*.18));
 if(kind==='nose')return mask*darkness*local;
 const contrast=soften38((Math.abs(chroma-refC)-3)/17);
 return mask*Math.max(darkness,local*.85,contrast*.65);
}
function protectFeatures49(alpha,d,w,h,W,H,faces,owner,lens){
 for(const [id,f] of faces.entries()){
  if(owner>=0&&owner!==id)continue;
  const S=f.span,scale=w/W,sy=h/H,span=S*scale;
  if(span<3)continue;
  const L=Math.max(0,Math.floor((f.cx-S*1.15)*scale)),T=Math.max(0,Math.floor((f.cy-S*.9)*sy)),R=Math.min(w,Math.ceil((f.cx+S*1.15)*scale)),B=Math.min(h,Math.ceil((f.cy+S*1.35)*sy));
  const rw=R-L,rh=B-T;if(rw<3||rh<3)continue;
  const surf=canvas(rw,rh),c=ctx2(surf),N=rw*rh,lum=new Float32Array(N),chr=new Float32Array(N),samples=[],cs=[];
  const ux=(f.p[263].x-f.p[33].x)/S,uy=(f.p[263].y-f.p[33].y)/S;
  for(let y=0,i=0;y<rh;y++)for(let x=0;x<rw;x++,i++){
   const j=4*(x+L+(y+T)*w),a=d[j],b=d[j+1],c=d[j+2];lum[i]=(a+2*b+c)/4;chr[i]=a-c;
   const dx=((x+L+.5)/scale-f.cx)/S,dy=((y+T+.5)/sy-f.cy)/S,u=Math.abs(dx*ux+dy*uy),v=dy*ux-dx*uy;
   if(u>.30&&u<.72&&v>.28&&v<.64&&d[j+3]&&alpha[j/4]>100){samples.push(lum[i]);cs.push(chr[i])}
  }
  const median=a=>a.sort((a,b)=>a-b)[a.length>>1];const refY=samples.length>6?median(samples):median(Array.from(lum.filter((_,i)=>i%Math.max(1,Math.floor(N/4096))===0))),refC=cs.length>6?median(cs):0;
  const mean=field37(lum.slice(),rw,rh,Math.max(2,Math.round(span*.055)));
  const weights=new Float32Array(N);
  for(const [kind,polys] of Object.entries(FACE49)){
   c.clearRect(0,0,rw,rh);c.fillStyle='#fff';
   for(const ids of polys){c.beginPath();for(const i of ids){const p=f.p[i];c.lineTo(p.x*scale-L,p.y*sy-T)}c.closePath();c.fill()}
   const raw=c.getImageData(0,0,rw,rh).data;
   for(let i=0;i<N;i++)if(raw[i*4+3])weights[i]=Math.max(weights[i],faceFeatureWeights49(kind,raw[i*4+3]/255,lum[i],chr[i],refY,refC,mean[i]));
  }
  // For the optional full-lens protection retain a separate geometric guard.
  if(lens)for(let y=0,i=0;y<rh;y++)for(let x=0;x<rw;x++,i++){
   const a=((x+L+.5)/scale-f.cx)/S,b=((y+T+.5)/sy-f.cy)/S,u=Math.abs(a*ux+b*uy),v=b*ux-a*uy;
   const e=((u-.342)/.38)**2+((v-.045)/.365)**2;
   weights[i]=Math.max(weights[i],1-soften38((e-.81)/.30));
  }
  // One subpixel-sized blur at most; do not dilate nostrils into skin.
  for(let y=0,i=0;y<rh;y++)for(let x=0;x<rw;x++,i++){
   const j=x+L+(y+T)*w;alpha[j]*=1-weights[i]
  }
  surf.width=1;
 }
 // Retain the existing image-evidence rim/eyelash detector, not its lens oval.
 protect48(alpha,d,w,h,W,H,faces,owner,false);
 return alpha
}
