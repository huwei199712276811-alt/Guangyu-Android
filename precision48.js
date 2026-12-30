// Local, multi-scale portrait analysis. Keep the input-space transform for
// each probability map. A hit at a different scale cannot be obtained by
// magnifying a previous heatmap.
function ledger48(){
 const stats={calls:0,ms:0,rows:{},cache:false,fail:[]};
 function infer(kind,fn){
  const start=performance.now();
  const result=fn();
  stats.ms+=performance.now()-start;stats.calls++;stats.rows[kind]=(stats.rows[kind]||0)+1;
  return result
 }
 return {stats,infer}
}
async function heads48(cache,source,W,H,w,h,valid,note,infer){
 const faces=cache.faces,N=w*h;
 const hair=new Uint8ClampedArray(N),which=new Uint8Array(N),best=new Float32Array(N),head=new Uint8ClampedArray(N);
 const masks=faces.map(()=>[]);
 const model=await detector38('Hair42',valid);if(!valid())return;
 for(const [id,f] of faces.entries()){
  let previous='';
  for(const [n,zoom] of [4.15,6.25].entries()){
   const side=Math.min(Math.round(f.span*zoom),Math.max(W,H));
   if(side<26)continue;
   const a=Math.min(W,side),b=Math.min(H,side);
   const L=clamp(Math.round(f.cx-a*.5),0,W-a),T=clamp(Math.round(f.cy-b*.39),0,H-b);
   const sig=[L,T,a,b].join(',');
   if(previous===sig)continue;
   previous=sig;
   note.textContent='发丝复检 · 人物 '+(id+1)+' / '+faces.length+' · '+(n?'头肩':'近景');
   await tick38();if(!valid())return;
   const scale=512/Math.max(a,b),tw=Math.max(1,Math.round(a*scale)),th=Math.max(1,Math.round(b*scale));
   const tile=canvas(tw,th),u=ctx2(tile);
   u.drawImage(source,L,T,a,b,0,0,tw,th);
   const res=infer('发丝局部',()=>model.segment(tile));
   try{
    const m=res.confidenceMasks[1];if(!m||m.width!==tw||m.height!==th)continue;
    const p=Uint8ClampedArray.from(m.getAsFloat32Array(),v=>255*v);
    // Gate each view by measured agreement on this head. This rejects
    // captures which contain a second head but miss the target.
    let positive=0,agree=0;
    const testHair=cache.focus47?.hair||cache.planes[1];
    for(let y=0;y<th;y+=3)for(let x=0;x<tw;x+=3){
     const X=L+(x+.5)*a/tw,Y=T+(y+.5)*b/th;
     if(Math.abs(X-f.cx)>1.15*f.span||Y>f.cy+.27*f.span||Y<f.cy-1.75*f.span||p[y*tw+x]<145)continue;
     const j=Math.floor(Y*cache.sh48/H)*cache.sw48+Math.floor(X*cache.sw48/W);
     positive++;if(testHair[j]>50)agree++
    }
    if(positive<8||agree<4||agree/positive<.15)continue;
    masks[id].push({L,T,a,b,tw,th,p})
   }finally{res.close();tile.width=1}
  }
 }
 // Connectivity is tested in each person's local frame with foreground
 // and semantic skin guards. This also prevents copying the other head
 // into the current person's portrait when the two crops overlap.
 for(const [id,f] of faces.entries()){
  const maps=masks[id];if(!maps.length)continue;
  const S=f.span,ux=(f.p[263].x-f.p[33].x)/S,uy=(f.p[263].y-f.p[33].y)/S;
  const l=Math.max(0,Math.floor((f.cx-2.5*S)*w/W)),t=Math.max(0,Math.floor((f.cy-2.1*S)*h/H));
  const right=Math.min(w,Math.ceil((f.cx+2.5*S)*w/W)),bottom=Math.min(h,Math.ceil((f.cy+3.55*S)*h/H));
  const rw=right-l,rh=bottom-t;
  const q=new Int32Array(rw*rh),pool=new Uint8ClampedArray(rw*rh),visit=new Uint8Array(rw*rh);
  let end=0;
  for(let y=t;y<bottom;y++)for(let x=l;x<right;x++){
   const X=(x+.5)*W/w,Y=(y+.5)*H/h,dx=(X-f.cx)/S,dy=(Y-f.cy)/S;
   const u=Math.abs(dx*ux+dy*uy),v=dy*ux-dx*uy;
   if(u>2.15||v< -1.94||v>3.3)continue;
   let sum=0,strong=0,n=0;
   for(const M of maps){
    const px=(X-M.L)/M.a,py=(Y-M.T)/M.b;
    if(px<0||py<0||px>=1||py>=1)continue;
    const a=M.p[Math.floor(px*M.tw)+Math.floor(py*M.th)*M.tw]/255;
    strong=Math.max(strong,a);sum+=a;n++
   }
   if(!n||strong<.18)continue;
   const i=(x-l)+(y-t)*rw,j=Math.floor(Y*cache.sh48/H)*cache.sw48+Math.floor(X*cache.sw48/W);
   const gen=(cache.focus47?.hair||cache.planes[1])[j]/255;
   const face=(cache.focus47?.face||cache.planes[3])[j]/255,coat=cache.planes[4][j]/255;
   let p=.62*strong+.38*sum/n;
   if(u<.64&&v>-.32&&v<1.15&&gen<.4)p*=.1;
   p*=1-.83*face*(1-gen)*(1-p*.48);
   if(v>.2&&coat>.35&&gen<.15)p*=.2+.8*soften38((p-.52)/.40);
   if(v>.52&&u<.49&&gen<.22)p*=.12;
   if(v>1.7&&gen<.25&&p<.53)p*=.4;
   if(p<.18)continue;
   pool[i]=255*p;
   if(u<1.22&&v<.23&&p>.55&&gen>.19){q[end++]=i;visit[i]=1}
  }
  for(let k=0;k<end;k++){
   const i=q[k],x=i%rw,y=i/rw|0;
   const X=(x+l+.5)*W/w,Y=(y+t+.5)*H/h;
   const dx=(X-f.cx)/S,dy=(Y-f.cy)/S,dist=dx*dx+(.83*dy)**2;
   const j=x+l+(y+t)*w;
   let rival=Infinity;
   for(const g of faces)if(g!==f)rival=Math.min(rival,((X-g.cx)/g.span)**2+(.83*(Y-g.cy)/g.span)**2);
   if(dist>rival*1.22+.18)continue;
   const rank=pool[i]/(1+.45*dist);
   if(rank>best[j]){best[j]=rank;hair[j]=pool[i];which[j]=id+1}
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const m=i+b*rw+a;
    if(x+a<0||x+a>=rw||m<0||m>=pool.length||visit[m]||pool[m]<53)continue;
    visit[m]=1;q[end++]=m
   }
  }
 }
 // An independent local semantic pass can recover a crown even if
 // the hair-only view is uncertain. Keep its support near the head.
 for(const [id,f] of faces.entries()){
  const s=f.span;
  if(s>.18*Math.max(W,H))continue;
  for(let y=Math.max(0,Math.floor((f.cy-1.85*s)*h/H));y<Math.min(h,(f.cy+1.22*s)*h/H);y++){
   for(let x=Math.max(0,Math.floor((f.cx-1.36*s)*w/W));x<Math.min(w,(f.cx+1.36*s)*w/W);x++){
    const i=x+y*w,j=Math.floor((x+.5)*cache.sw48/w)+cache.sw48*Math.floor((y+.5)*cache.sh48/h);
    head[i]=Math.max(head[i],hair[i],cache.focus47?.hair[j]||0,cache.focus47?.face[j]||0)
   }
  }
 }
 for(let j=0;j<hair.length;j++)if(which[j]&&faces[which[j]-1].span<=.18*Math.max(W,H))head[j]=Math.max(head[j],hair[j]);
 if(valid())cache.head48={hair,which,head,views:masks.map(a=>a.length)}
}
// A cross-guided, two-sided filter on the uncertain boundary. Luma and
// opponent colours are evaluated independently; map orientation is irrelevant
// for depth, while normal comparisons use angular distance.
function boundary48(prior,pix,w,h,maps,weight=1){
 const out=prior.slice(),steps=[1,-1,w,-w,1+w,1-w,w-1,-w-1],r=Math.max(3,Math.min(12,Math.round(Math.max(w,h)/128)));
 const adj=maps?.depth,norm=maps?.normal;
 for(let y=r;y<h-r;y++)for(let x=r,i=y*w+r;x<w-r;x++,i++){
  const v=prior[i];if(v<3||v>252)continue;
  const k=i*4,R=pix[k],G=pix[k+1],B=pix[k+2];
  let inside=0,outside=0;
  for(let off=0;off<8;off++){
   const d=steps[off];
   for(let j=1;j<=r;j++){
    const q=i+j*d,b=prior[q];if(b>43&&b<212)continue;
    const a=q*4,dr=R-pix[a],dg=G-pix[a+1],db=B-pix[a+2];
    const lum=(dr+2*dg+db)*.25;
    let cost=lum*lum/810+((dr-dg)**2+(db-dg)**2)/630;
    if(adj&&adj[k+3]&&adj[a+3])cost+=Math.min(25,((adj[k]-adj[a])/16)**2);
    if(norm&&norm[k+3]&&norm[a+3]){
     const X=norm[k]-127.5,Y=norm[k+1]-127.5,Z=norm[k+2]-127.5;
     const A=norm[a]-127.5,C=norm[a+1]-127.5,D=norm[a+2]-127.5;
     const len=Math.sqrt((X*X+Y*Y+Z*Z)*(A*A+C*C+D*D));
     if(len>500)cost+=Math.max(0,1-(X*A+Y*C+Z*D)/len)*9
    }
    const vote=1/((1+cost)*(1+.16*j));
    if(b>128)inside=Math.max(inside,vote);else outside=Math.max(outside,vote);
    break
   }
  }
  if(!inside||!outside)continue;
  const trust=weight*soften38(Math.abs(inside-outside)/.35);
  out[i]=mix(v,255*inside/(inside+outside),trust*(adj||norm? .77:.47))
 }
 return out
}
// Suppress fine dark rims relative to nearby skin. The optional full-eye
// protection follows the two eye contours in the rotated face frame.
function protect48(alpha,d,w,h,W,H,faces,owner,lens){
 for(const [id,f] of faces.entries()){
  if(owner>=0&&owner!==id)continue;
  const S=f.span,ux=(f.p[263].x-f.p[33].x)/S,uy=(f.p[263].y-f.p[33].y)/S;
  const x0=Math.max(0,Math.floor((f.cx-S)*w/W)),x1=Math.min(w,Math.ceil((f.cx+S)*w/W));
  const y0=Math.max(0,Math.floor((f.cy-S)*h/H)),y1=Math.min(h,Math.ceil((f.cy+S)*h/H));
  const r=Math.max(1,Math.round(.055*S*w/W));
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=y*w+x;if(!alpha[i])continue;
   const a=((x+.5)*W/w-f.cx)/S,b=((y+.5)*H/h-f.cy)/S;
   const u=Math.abs(a*ux+b*uy),v=b*ux-a*uy;
   if(u>.87||v<-.39||v>.49)continue;
   if(lens){
    const t=((u-.342)/.38)**2+((v-.045)/.365)**2;
    alpha[i]*=soften38((t-.81)/.30)
   }
   if(x<r||x>=w-r||y<r||y>=h-r)continue;
   const Y=j=>(d[4*j]+2*d[4*j+1]+d[4*j+2])*.25;
   const dark=Y(i),sides=Math.max(Math.min(Y(i-r),Y(i+r)),Math.min(Y(i-r*w),Y(i+r*w)));
   const factor=soften38((sides-dark-15)/37)*soften38((.79-(dark+5)/(sides+5))/.26);
   alpha[i]*=1-factor
  }
 }
}
// Robust colour reference from the local crown, never a fixed dark-hair
// assumption. Prevent the extension from turning a scarf into a braid.
function hairTone48(m,pix,w,h,W,H,faces,owner){
 const median=a=>a.sort((a,b)=>a-b)[a.length>>1];
 for(const [idx,f] of faces.entries()){
  if(owner>=0&&idx!==owner)continue;
  const S=f.span,ux=(f.p[263].x-f.p[33].x)/S,uy=(f.p[263].y-f.p[33].y)/S;
  const l=Math.max(0,(f.cx-2.1*S)*w/W|0),r=Math.min(w,Math.ceil((f.cx+2.1*S)*w/W)),t=Math.max(0,(f.cy-1.8*S)*h/H|0),b=Math.min(h,Math.ceil((f.cy+3.25*S)*h/H));
  const samples=[],A=[],B=[];
  const step=Math.max(1,Math.round(S*w/W/64));
  for(let y=t;y<b;y+=step)for(let x=l;x<r;x+=step){
   const dx=((x+.5)*W/w-f.cx)/S,dy=((y+.5)*H/h-f.cy)/S;
   if(Math.abs(dx*ux+dy*uy)>.87||dy*ux-dx*uy>-.45||m[x+y*w]<203)continue;
   const j=(x+y*w)*4,Y=(pix[j]+2*pix[j+1]+pix[j+2])*.25;
   samples.push(Y);A.push(pix[j]-Y);B.push(pix[j+2]-Y)
  }
  if(samples.length<10)continue;
  const Y0=median(samples),R0=median(A),B0=median(B);
  const dev=clamp(3.6*median(samples.map(v=>Math.abs(v-Y0))),24,72);
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){
   const i=x+y*w;if(!m[i])continue;
   const X=(x+.5)*W/w,Y=(y+.5)*H/h,dx=(X-f.cx)/S,dy=(Y-f.cy)/S;
   const u=Math.abs(dx*ux+dy*uy),v=dy*ux-dx*uy;
   if(v<.32||u>2.05||v>3.15)continue;
   if(faces.some(g=>g!==f&&((X-g.cx)/g.span)**2+((Y-g.cy)/g.span)**2<dx*dx+dy*dy))continue;
   const j=4*i,L=(pix[j]+2*pix[j+1]+pix[j+2])*.25;
   const delta=Math.abs(pix[j]-L-R0)+Math.abs(pix[j+2]-L-B0);
   const diff=Math.abs(L-Y0)/dev+delta/33;
   m[i]*=1-soften38((v-.32)/.51)*soften38((diff-1.55)/1.54)
  }
 }
 // Explicitly reserve the actual eyebrow and eye polygons.
 const c=canvas(w,h),q=ctx2(c);q.lineJoin='round';
 for(const f of faces){
  q.lineWidth=Math.max(1,.027*f.span*w/W);
  for(const ids of [[70,63,105,66,107,55,65,52,53,46],[336,296,334,293,300,276,283,282,295,285],[33,160,159,158,133,153,145,144],[362,385,386,387,263,373,374,380]]){
   q.beginPath();for(const k of ids)q.lineTo(f.p[k].x*w/W,f.p[k].y*h/H);q.closePath();q.fill();q.stroke()
  }
 }
 const guard=q.getImageData(0,0,w,h).data;
 for(let i=0;i<m.length;i++)if(guard[4*i+3])m[i]*=1-guard[4*i+3]/255;
 c.width=1
}
