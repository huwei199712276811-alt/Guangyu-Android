const C=require('../color344.js')(),cfg=require('../camera346.json'),create=require('../sensor346.js'),S=create(cfg,C),ok=require('assert').strict;
const P=require('../looks344.json'),m={low:.16,mid:.5,high:.75,amount:.8};
let report={scope:'SIM only / JS host'},p=structuredClone(cfg);
for(const n of p.nodes){
 const h=n.h_angle_deg*Math.PI/180,l=n.L_norm,t=n.C_norm*4*l*(1-l);
 Object.assign(n,{delta_h_deg:2*Math.sin(h)*t,chroma_scale:1+.08*Math.cos(h-25*Math.PI/180)*t,delta_L_norm:.006*Math.sin(h+25*Math.PI/180)*t,confidence:1,source_pairs_count:1,fitted_or_initialized:'fitted',enabled:true})
}
const T=create(p,C);
let probes=0,seam=0;
for(let j=0;j<=20;j++)for(let k=0;k<=20;k++){
 const f=h=>T.field(h,j/20,k/20);
 for(let h=0;h<=360;h++){
  const delta=f(h);probes++;ok(delta.every(Number.isFinite));
  if(!j||j===20||!k)ok(delta.every(x=>x===0));
  if(!h)ok.deepEqual(delta,f(360))
 }
 const a=f(-.001),b=f(.001);seam=Math.max(seam,...a.map((x,i)=>Math.abs(x-b[i])))
}
ok(seam<1e-6&&probes===159201);Object.assign(report,{probes,seam});
function frame(mode){
 const d=new Uint8Array(96*72*4);
 for(let i=0;i<d.length;i+=4){
  const x=40+(i/4%150),gray=[x+4,x,x-3];
  const q=mode==='mixed'?(i<d.length/2?gray:[x-4,x,x+3]):gray;
  const b=mode==='warm'?[205,102,50]:mode==='mono'?[x,x,x]:mode==='neon'?[7,25,206]:i%16===0?[55,155,85]:q;
  d.set([...b,255],i)
 }
 return d
}
const ctx={key:'rear/A',awbMode:1,iso:100},test=(mode,extra={},z=m,prev)=>S.analyze(frame(mode),z,{...ctx,...extra},prev);
const s=test('day');ok(s.confidence>0&&s.wbResidual[0]<1&&s.wbResidual[2]>1);
const off=[test('warm'),test('mono'),test('neon'),test('day',{manual:true}),test('day',{awbMode:0}),test('day',{iso:5000}),test('day',{unsupported:true}),test('mixed')];
report.reasons=off.map(o=>o.fallbackReason);
for(const o of off){ok(o.confidence===0,o.scene);ok.deepEqual(o.wbResidual,[1,1,1])}
ok(!test('day',{},m,s).sceneCut);ok(test('day',{key:'rear/B'},m,s).sceneCut);ok(test('day',{},{...m,mid:.28},s).sceneCut);
const a={profile:0,haze:'auto',strength:1};let last=-1;
for(let i=0;i<=1024;i++){
 const x=i/1024,r=S.pixel([x,x,x],s,m,a);ok(r.every(y=>y===r[0]));ok(r[0]>last);last=r[0]
}
report.monotonicGrays=1025;
const active=S.grid(33,null,a,m,s),legacy=C.grid(33,null,a,m),identity=C.grid(33,null,a,null);
ok.notDeepEqual(active,legacy);ok.deepEqual(S.grid(33,null,a,m,null),legacy);ok.deepEqual(S.grid(33,null,a,m,off[0]),identity);
for(const g of [active,T.grid(33,null,a,m,s)])ok(g.every(x=>x>=0&&x<=1&&Number.isFinite(x)));
let changed=0,newClip=0,peak=0;
for(let i=0;i<active.length;i++){
 const x=Math.round(255*identity[i]),y=Math.round(255*active[i]);
 changed+=+(x!==y);newClip+=+(x>0&&x<255&&(y===0||y===255));peak=Math.max(peak,Math.abs(y-x))
}
ok(!newClip&&changed>0);Object.assign(report,{changed,newClip,peak,comparison:'33^3 active SDR vs identity, 8-bit channel entries'});
ok(P.length===50);for(const [i,p] of P.entries()){
 const settings={...a,profile:i+1};
 ok.deepEqual(S.grid(33,p,settings,m,s),C.grid(33,p,settings,m))
}
report.exactLegacyStyleGrids=P.length;
console.log(JSON.stringify(report,null,2))
