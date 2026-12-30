global.window=global;
const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
const h=fs.readFileSync('assets/index.html','utf8')
for(const name of ['mobile57','evidence54','inspect48','trainui51']){
 const src=fs.readFileSync(name+'.js','utf8')
 assert(h.includes(src));if(name==='mobile57'||name==='evidence54')vm.runInThisContext(src)
}
assert(!h.includes('externalFile')&&!h.includes('imported54'))
global.window=global;global.clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));global.mix=(a,b,t)=>a+(b-a)*t
async function run(){
 assert.deepEqual(Array.from(resample57([0,255],2,1,3,1)),[0,128,255])
 const z=new Uint8Array(100).fill(78)
 let g=geometry57(z,10,10)
 assert.equal(g.normal[44*4+2],255);assert.equal(g.normal[3],0)
 z[45]=199;g=geometry57(z,10,10);assert.equal(g.normal[44*4+3],0)
 let s;await assert.rejects(native57(2,0,0,''),/未连接/)
 window.LutVision={start(seq){s=seq;return true},cancel(seq){assert.equal(seq,s)}}
 const a=native57(1,14,14,'');const old=s;cancel57();await assert.rejects(a,/停止/)
 const b=native57(1,14,14,'');lutResult57(old,1,5,'');lutResult57(s,0,5,btoa('a'.repeat(196)))
 assert.equal((await b).data.length,196)
 const c=native57(0,512,512,'');lutResult57(s,0,5,'');await assert.rejects(c,/尺寸/)
 const d=native57(0,512,512,'');lutResult57(s,3,5,'');await assert.rejects(d,/内存/)
 const W=20,N=400,i=210,guard=new Uint8Array(N),anchor=guard.slice(),ev={voteA:new Float32Array(N),voteB:new Float32Array(N)}
 const p={width:W,height:W,channels:['person','vegetation','object','relativeNear'],raw:new Uint8Array(N*4)}
 anchor[i]=190;ev.voteA[i]=ev.voteB[i]=.82;p.raw[N+i]=252;p.raw[i+4]=p.raw[i-4]=252
 assert.equal(fuse54(guard,anchor,ev,p,W,W).corrected,0)
 p.raw[3*N+i]=90;assert.equal(fuse54(guard,anchor,ev,p,W,W).depthCorrections,1)
 assert.equal(guard[i],160);guard[i]=0;p.raw[i]=200;assert.equal(fuse54(guard,anchor,ev,p,W,W).corrected,0)
 console.log('PASS packaging, resample, discontinuity, unavailable engine, cancel and stale callback, invalid size, memory error, protected/conflicting near evidence')
}
run().catch(e=>{console.error(e);process.exit(1)})
