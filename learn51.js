// Local, supervised binary visible-person classifier. Image-level grouping.
const FEAT51=88;
function features51(d,w,h,x,y){
 const i=(y*w+x)*4,R=d[i]/255,G=d[i+1]/255,B=d[i+2]/255,L=(R+2*G+B)/4;
 let mean=0,dev=0,n=0;
 for(let yy=Math.max(0,y-2);yy<=Math.min(h-1,y+2);yy+=2)for(let xx=Math.max(0,x-2);xx<=Math.min(w-1,x+2);xx+=2){const j=(yy*w+xx)*4,l=(d[j]+2*d[j+1]+d[j+2])/1020;mean+=l;dev+=Math.abs(l-L);n++}
 const lum=(xx,yy)=>{const j=(Math.max(0,Math.min(h-1,yy))*w+Math.max(0,Math.min(w-1,xx)))*4;return(d[j]+2*d[j+1]+d[j+2])/1020};
 const values=[1,L,R-G,B-G,Math.max(R,G,B)-Math.min(R,G,B),mean/n,dev/n,Math.abs(lum(x+1,y)-lum(x-1,y)),Math.abs(lum(x,y+1)-lum(x,y-1)),L-mean/n,R,G,B,Math.abs(R-G),Math.abs(G-B),Math.abs(R-B)];
 // 16 local values and signed RGB contrast in eight directions at three radii.
 for(let step=1;step<=9;step*=3)for(let dy=-step;dy<=step;dy+=step)for(let dx=-step;dx<=step;dx+=step){
  if(!dx&&!dy)continue;
  const j=4*(Math.max(0,Math.min(h-1,y+dy))*w+Math.max(0,Math.min(w-1,x+dx)));
  values.push((d[j]-d[i])/255,(d[j+1]-d[i+1])/255,(d[j+2]-d[i+2])/255)
 }
 return values;
}
function prob51(weights,x){let z=0;for(let j=0;j<FEAT51;j++)z+=weights[j]*x[j];return 1/(1+Math.exp(-Math.max(-30,Math.min(30,z))))}
function scores51(weights,samples){let tp=0,tn=0,fp=0,fn=0;for(const s of samples){const p=prob51(weights,s.x)>=.5;if(s.y){p?tp++:fn++}else{p?fp++:tn++}}return {tp,tn,fp,fn,personRecall:tp/Math.max(1,tp+fn),nonpersonRecall:tn/Math.max(1,tn+fp),iou:tp/Math.max(1,tp+fp+fn)}}
async function fit51(records,progress=()=>{},cancel=()=>false){
 const groups=[...new Set(records.map(r=>r.group))].sort();if(groups.length<3)throw Error('至少需要3个不同拍摄组，且每组包含两类确认标签');
 for(const group of groups){
  const rows=records.filter(r=>r.group===group).flatMap(r=>r.samples);
  for(const y of [0,1])if(rows.filter(r=>r.y===y).length<30)throw Error('拍摄组「'+group+'」中，两类标签各需至少 30 个采样');
  if(rows.some(r=>r.x.length!==FEAT51||!r.x.every(Number.isFinite)))throw Error('标签特征版本不同，请重新保存标注')
 }
 // Deterministic holdout by group, not random pixels. Reserve last group.
 const hold=new Set(groups.slice(-Math.max(1,Math.floor(groups.length*.25))));
 const train=records.filter(r=>!hold.has(r.group)).flatMap(r=>r.samples),test=records.filter(r=>hold.has(r.group)).flatMap(r=>r.samples);
 for(const a of [train,test])for(const y of [0,1])if(a.filter(s=>s.y===y).length<30)throw Error('训练和留出集每类至少30个确认像素');
 const k=[train.filter(s=>!s.y).length,train.filter(s=>s.y).length],weights=Array(FEAT51).fill(0);let loss=0;
 for(let epoch=0;epoch<100;epoch++){
  if(cancel())throw Error('训练已取消');const g=Array(FEAT51).fill(0);loss=0;
  for(const s of train){const p=prob51(weights,s.x),a=.5/k[s.y],e=(p-s.y)*a;loss-=a*Math.log(Math.max(1e-8,s.y?p:1-p));for(let j=0;j<FEAT51;j++)g[j]+=e*s.x[j]}
  for(let j=0;j<FEAT51;j++)weights[j]-=1.4*(g[j]+(j?0.0005*weights[j]:0));
  if(epoch%3===0||train.length>5000){progress(epoch+1,loss);await new Promise(r=>setTimeout(r,0))}
 }
 if(cancel())throw Error('训练已取消');
 const metrics=scores51(weights,test),eligible=metrics.personRecall>=.9&&metrics.nonpersonRecall>=.8;
 return {schema:56,weights,metrics,eligible,groups:groups.length,holdout:[...hold],trainPixels:train.length,testPixels:test.length,loss,created:Date.now(),enabled:false};
}
function validAdapter51(m){return m?.schema===56&&Array.isArray(m.weights)&&m.weights.length===FEAT51&&m.weights.every(x=>Number.isFinite(x)&&Math.abs(x)<100)&&m.eligible===true&&m.enabled===true&&m.metrics?.personRecall>=.9&&m.metrics?.nonpersonRecall>=.8}
function adapter51(){try{const m=JSON.parse(localStorage.getItem('adapter51'));return validAdapter51(m)?m:null}catch{return null}}
function sampleLabels51(data,w,h,labels){const out=[];for(const label of [1,2]){let indices=[];for(let i=0;i<labels.length;i++)if(labels[i]===label)indices.push(i);const step=Math.max(1,indices.length/600);for(let k=0;k<Math.min(600,indices.length);k++){const i=indices[Math.floor(k*step)];out.push({x:features51(data,w,h,i%w,i/w|0),y:label-1})}}return out}
function adapterEvidence51(data,w,h,model){const out=new Uint8Array(w*h);if(!validAdapter51(model))return out;for(let y=0;y<h;y++)for(let x=0;x<w;x++)out[y*w+x]=Math.round(255*(1-prob51(model.weights,features51(data,w,h,x,y))));return out}
// Independent personal classifier proposes internal points. It is not a scene
// semantic or depth model. Geometry-free estimates never lock alone.
function learnSeeds51(bg,guard,anchor,learn,w,h,limit=8){const out=[],c=[],step=Math.max(4,Math.round(Math.max(w,h)/100));for(let y=step;y<h-step;y+=step)for(let x=step;x<w-step;x+=step){const i=y*w+x;if(bg[i]>=190||guard[i]>=224||anchor[i]>=150||learn[i]<225)continue;c.push({x,y,score:learn[i]+guard[i]*.25})}c.sort((a,b)=>b.score-a.score);for(const p of c){if(out.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=step*5)){out.push(p);if(out.length>=limit)break}}return out}
function negativeLearn51(mask,bg,anchor,positive,learn,w,h,sx,sy){const N=w*h,seed=sy*w+sx;if(mask[seed]<180||learn[seed]<225||anchor[seed]>176)return null;const seen=new Uint8Array(N),q=new Int32Array(N);let n=1,good=0,inside=0;seen[seed]=1;q[0]=seed;for(let k=0;k<n;k++){const i=q[k],x=i%w,y=i/w|0;if(learn[i]>=225&&anchor[i]<=176)good++;if(bg[i]<150)inside++;for(const j of [x?i-1:-1,x+1<w?i+1:-1,y?i-w:-1,y+1<h?i+w:-1])if(j>=0&&!seen[j]&&mask[j]>=160){seen[j]=1;q[n++]=j}}if(n<5||n>N*.3||good/n<.55||inside<3)return null;const out=new Uint8Array(N);for(let k=0;k<n;k++){const i=q[k];if(bg[i]>=224||positive[i]>210||learn[i]<225)continue;out[i]=Math.min(mask[i],learn[i])}return out}
function mergeObject51(guard,first,votes,bg,anchor,learn){if(!learn)return mergeObject50(guard,first,votes,bg,anchor);let locked=0;for(let i=0;i<guard.length;i++){if(anchor[i]<=176&&first[i]){const supported=votes[i]>=2||bg[i]>=165||guard[i]>=95;const a=first[i];guard[i]=Math.max(guard[i],supported?(a>=215?255:a):Math.min(150,Math.round(a*.6)))}if(guard[i]>=224)locked++}return locked}
