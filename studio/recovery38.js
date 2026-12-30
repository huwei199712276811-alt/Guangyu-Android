// Portrait detection recovery in oriented source coordinates.
function proposeCrops(mask,w,h,W,H){
 const seen=new Uint8Array(w*h),q=new Int32Array(w*h),proposals=[];
 for(let i=0;i<w*h;i++){
  if(seen[i]||!(mask[i]>.45))continue;
  let head=0,tail=1,left=w,top=h,right=0,bottom=0;
  q[0]=i;seen[i]=1;
  while(head<tail){
   const p=q[head++],x=p%w,y=(p/w)|0;
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue;
    const k=p+dy*w+dx;
    if(!seen[k]&&mask[k]>.45){seen[k]=1;q[tail++]=k}
   }
  }
  if(tail<Math.max(16,w*h*.00015))continue;
  let X=(left+right+1)*W/(2*w),Y=(top+bottom+1)*H/(2*h);
  let side=Math.min(Math.max(W,H),Math.max(80,Math.max((right-left+1)*W/w,(bottom-top+1)*H/h)*2.4));
  const a=Math.min(W,side),b=Math.min(H,side);
  proposals.push({area:tail,rect:[Math.max(0,Math.min(W-a,X-a/2)),Math.max(0,Math.min(H-b,Y-b/2)),a,b]})
 }
 return proposals.sort((a,b)=>b.area-a.area).slice(0,4).map(x=>x.rect)
}
function addUnique(out,points,[x,y,w,h],inputScale=1){
 if(points.length!==478)return;
 const p=points.map(v=>({x:x+v.x*w,y:y+v.y*h}));
 const cx=(p[33].x+p[263].x)/2,cy=(p[33].y+p[263].y)/2;
 const span=Math.hypot(p[33].x-p[263].x,p[33].y-p[263].y);
 if(!Number.isFinite(cx+cy+span)||span<4)return;
 const i=out.findIndex(k=>Math.hypot(cx-k.cx,cy-k.cy)<.35*Math.min(span,k.span));
 const f={cx,cy,span,p,quality49:span*inputScale};
 if(i<0)out.push(f);else if(f.quality49>(out[i].quality49||0)*1.18&&span/out[i].span>.72&&span/out[i].span<1.38)out[i]=f
}
