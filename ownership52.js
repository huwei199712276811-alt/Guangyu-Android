// Local evidence arbitration. No semantic/depth model is simulated.
function resolveOwnership52(guard,bg,anchor,ev,learn,objects){
 let conflicts=0,overrides=0;
 for(let i=0;i<guard.length;i++){
  if(bg[i]>=210||anchor[i]<177)continue;
  const a=ev.weightA[i]>.12?ev.bgA[i]/ev.weightA[i]:0,b=ev.weightB[i]>.12?ev.bgB[i]/ev.weightB[i]:0;
  if(Math.min(a,b)<.72)continue;
  conflicts++;
  // Correlated crop votes are not independent semantic evidence. Only soft
  // correction when a trained classifier and two object prompts corroborate.
  if(learn&&learn[i]>=235&&objects?.votes[i]>=2&&objects.first[i]>=190){guard[i]=Math.max(guard[i],Math.min(180,Math.round(180*Math.min(a,b))));overrides++}
 }
 return {conflicts,overrides};
}
// Target high-disagreement regions using source coordinates, not display zoom.
function conflictTiles52(ev,bg,w,h,W,H,limit=6){
 const out=[],step=Math.max(12,Math.round(Math.max(w,h)/12));
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){let score=0,n=0;
  for(let j=y;j<Math.min(h,y+step);j+=3)for(let k=x;k<Math.min(w,x+step);k+=3){const i=j*w+k;if(bg[i]>=190||ev.weightA[i]<.12||ev.weightB[i]<.12)continue;n++;const a=ev.bgA[i]/ev.weightA[i],b=ev.bgB[i]/ev.weightB[i];score+=Math.abs(a-b)+Math.min(a,b)*.5;}
  if(n>=4&&score/n>.24){const rw=Math.min(W,Math.max(512,Math.round(W*.16))),rh=Math.min(H,Math.max(512,Math.round(H*.16)));out.push({group:'B',L:Math.max(0,Math.min(W-rw,Math.round((x+step/2)*W/w-rw/2))),T:Math.max(0,Math.min(H-rh,Math.round((y+step/2)*H/h-rh/2))),rw,rh,score:score/n});}
 }
 out.sort((a,b)=>b.score-a.score);const chosen=[];for(const t of out){if(chosen.every(q=>Math.abs(q.L-t.L)+Math.abs(q.T-t.T)>Math.min(t.rw,t.rh)*.5))chosen.push(t);if(chosen.length>=limit)break}return chosen;
}
