const fs=require('fs'),boot=require('./labworker.js'),stocks=require('./darkroom/stocks.json'),keys=stocks.flat().map(x=>x[0]).sort(),idx=x=>keys.indexOf(x[0]);
const cfg=[0,1,1,0,0,0,0,1,0,0,0,0];
(async()=>{
 const f=await boot(fs.readFileSync('assets/lab/photo.wasm'),fs.readFileSync('assets/lab/materials.bin'));
 let count=0;const start=Date.now();
 for(const film of stocks[0]){
  for(const p of (film[2]?stocks[1].slice(0,1):stocks[1].filter(t=>t[3]===film[3]))){
   let a;try{a=f(idx(film),idx(p),cfg,17)}catch(ex){console.log("ERROR",film[0],p[0],ex.message);process.exitCode=1;continue}let c=i=>Array.from(a.slice(i*307*3,i*307*3+3),x=>Math.round(255*x)),avg=i=>c(i).reduce((a,b)=>a+b,0)/3;
   if(!a.every(x=>Number.isFinite(x)&&x>=0&&x<=1)||avg(16)-avg(0)<32){console.log('INVALID',film[0],p[0],c(0),c(16));process.exitCode=1;continue};
   if(p[0]==='kodak_portra_endura'||film[2]||film[3])console.log(film[0],c(0),c(8),c(16));count++
  }
 }
 console.log(count,'OK',Date.now()-start);
 const base=f(keys.indexOf('kodak_portra_400'),keys.indexOf('kodak_portra_endura'),cfg,33);
 for(let i=0;i<12;i++){
  let q=cfg.slice();q[i]+=[1,.2,-.75,.5,5,5,.015,.2,.25,.25,.2,.01][i];
  let result=f(keys.indexOf('kodak_portra_400'),keys.indexOf('kodak_portra_endura'),q,33);
  let diff=result.reduce((s,x,j)=>s+Math.abs(x-base[j]),0)/result.length;
  if(!(diff>1e-7))throw Error('control '+i);console.log(i,diff)
 }
})()
