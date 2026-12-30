// Independent evidence contract: unavailable channels remain unavailable.
const registry53=Object.freeze([
 {id:'person',task:'人物语义',state:'bundled'}, {id:'object',task:'点选物体',state:'bundled'}, {id:'hair',task:'发丝',state:'bundled'}, {id:'face',task:'人脸关键点',state:'bundled'},
 {id:'scene',task:'场景复检 · DeepLab',state:'bundled'}, {id:'semantic',task:'人物与遮挡 · SegFormer',state:'bundled'},{id:'depth',task:'相对深度',state:'bundled'}, {id:'normal',task:'表面法线',state:'unavailable'}]);
// Detect internal thin-structure candidates on source pixels. Geometry alone
// never changes the mask. Require two crop votes plus a local ridge response.
function thinTiles53(source,ev,bg,w,h,W,H,limit=4){
 const step=Math.max(16,Math.round(Math.max(w,h)/16)), candidates=[];
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){let sum=0,n=0;
 for(let j=y;j<Math.min(h,y+step);j+=4)for(let k=x;k<Math.min(w,x+step);k+=4){const i=j*w+k;if(bg[i]>180||ev.weightA[i]<.12||ev.weightB[i]<.12)continue;const a=ev.bgA[i]/ev.weightA[i],b=ev.bgB[i]/ev.weightB[i];if(Math.max(a,b)<.45)continue;sum+=Math.max(a,b);n++}
 if(n<3)continue;const rw=Math.min(W,512),rh=Math.min(H,512),L=Math.max(0,Math.min(W-rw,Math.round((x+step/2)*W/w-rw/2))),T=Math.max(0,Math.min(H-rh,Math.round((y+step/2)*H/h-rh/2)));candidates.push({L,T,rw,rh,group:'B',score:sum/n});}
 candidates.sort((a,b)=>b.score-a.score);const out=[];
 for(const t of candidates.slice(0,24)){if(out.some(q=>Math.abs(q.L-t.L)+Math.abs(q.T-t.T)<256))continue;const c=canvas(t.rw,t.rh),g=ctx2(c);g.drawImage(source,t.L,t.T,t.rw,t.rh,0,0,t.rw,t.rh);const d=g.getImageData(0,0,t.rw,t.rh).data;const score=ridge53(d,t.rw,t.rh);c.width=1;if(score>.015)out.push({...t,ridge:score});if(out.length>=limit)break;}return out;
}
function ridge53(d,w,h){let hits=0,n=0;const l=i=>.2126*d[4*i]+.7152*d[4*i+1]+.0722*d[4*i+2];for(let y=2;y<h-2;y+=2)for(let x=2;x<w-2;x+=2){const i=y*w+x,c=l(i);const a=l(i-2)-c,b=l(i+2)-c,e=l(i-2*w)-c,f=l(i+2*w)-c;if((a*b>0&&Math.min(Math.abs(a),Math.abs(b))>12)||(e*f>0&&Math.min(Math.abs(e),Math.abs(f))>12))hits++;n++;}return n?hits/n:0;}
