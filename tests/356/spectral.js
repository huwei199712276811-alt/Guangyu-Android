const fs=require('fs'),assert=require('assert'),boot=require('../../labworker.js'),stocks=require('../../darkroom/stocks.json'),ids=stocks.flat().map(x=>x[0]).sort()
;(async()=>{
 const run=await boot(fs.readFileSync('assets/lab/photo.wasm'),fs.readFileSync('assets/lab/materials.bin'))
 const data=fs.readFileSync('tests/356/native.f32')
 let idx=0,max=0
 for(let i=12;i<20;i++){
  let cfg=[0,1,1,0,0,0,i>=18?.015:0,1,0,0,0,0,0,1,1,1,1,1,0,0]
  const test=()=>run(ids.indexOf('kodak_portra_400'),ids.indexOf('kodak_portra_endura'),cfg,9)
  const before=test().slice()
  if(i>12)cfg[i]=i>=18?15:1.23
  const r=test()
  let diff=0
  for(let j=0;j<r.length;j++){max=Math.max(max,Math.abs(r[j]-data.readFloatLE(idx++*4)));diff+=Math.abs(r[j]-before[j])}
  console.log('control',i,'mean abs diff',diff/r.length)
  if(i>12)assert(diff>1e-7)
 }
 console.log('native vs wasm',idx,max);assert(idx===17496&&idx*4===data.length&&max<1e-5)
 const base=[0,1,1,0,0,0,0,1,0,0,0,0,0,1,1,1,1,1,0,0]
 const out=fs.openSync('tests/356/print-boundaries.csv','w')
 fs.writeSync(out,'film,paper,cfg,preflash,baseline,min,max,min_MAE,max_MAE,status\n')
 const count={};let n=0
 for(const pair of fs.readFileSync('tests/356/combinations.txt','utf8').trim().split('\n')){
  let [f,p]=pair.split(' '),[,name,pos,bw]=stocks[0].find(x=>x[0]===f)
  const compute=cfg=>{
   let t=run(ids.indexOf(f),ids.indexOf(p),cfg,5)
   assert(t.length===375&&t.every(v=>v>=0&&v<=1&&Number.isFinite(v)),pair);return t
  }
  let neutral=compute(base)
  assert.deepStrictEqual(compute(base.slice(0,13)),neutral)
  let pre=pos||bw?null:compute(base.with(6,.015))
  for(let k=13;k<=19;k++){
   let a=k<18?.6:-30,b=k<18?1.5:30,flash=k>=18?.015:0
   let status=pos?'bypass_positive':bw&&k>=15?'bypass_mono':'pass'
   let ma='',mb=''
   if(status==='pass'){
    const ref=flash?pre:neutral
    const diff=v=>compute(base.with(k,v).with(6,flash)).reduce((s,x,i)=>s+Math.abs(x-ref[i]),0)/ref.length
    ma=diff(a);mb=diff(b)
    if(!(ma>1e-8&&mb>1e-8))status='review'
   }
   count[status]=(count[status]||0)+1
   fs.writeSync(out,[f,p,k,flash,base[k],a,b,ma,mb,status].join(',')+'\n')
  }
  if(++n%100===0)console.log(n,count)
 }
 fs.closeSync(out);console.log('total',n,count);assert(n===639&&!count.review)
})()
