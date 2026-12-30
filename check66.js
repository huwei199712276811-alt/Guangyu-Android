const fs=require('fs'),vm=require('vm'),assert=require('assert').strict;
vm.runInThisContext(fs.readFileSync('crop66.js','utf8'))
const types=['n','s','w','e','nw','ne','sw','se','move'];let total=0;
for(const [W,H] of [[5760,3840],[3840,5760],[1920,1677],[357,499],[32,32]]){
 const g=geometry66(W,H);
 for(const scale of [.2,.7,1]){
  const r=g.box(W/2,H/2,W*scale,H*scale),q=r[2]/r[3];
  for(const type of types) for(const dx of [-W*3,-80,-1,0,1,74,W])for(const dy of [-H,-35,0,35,H*4])for(const lock of [0,q]){
   const [x,y,w,h]=g.drag(r,type,dx,dy,lock);
   assert(x>=0&&y>=0&&w>=8&&h>=8&&x+w<=W&&y+h<=H);
   if(lock)assert(Math.abs(w-h*q)<=1+q);
   if(type==='move')assert(w===r[2]&&h===r[3]);
   if(!lock&&!type.includes('e')&&type!=='move')assert(x+w===r[0]+r[2]);
   total++
  }
 }
}
const g=geometry66(5760,3840),r=[1200,500,1920,1677];
assert.deepEqual(g.drag(r,'e',256,0,0),[1200,500,2176,1677]);
assert.deepEqual(g.drag(r,'nw',-30,-50,0),[1170,450,1950,1727]);
assert.deepEqual(g.drag(r,'move',-2000,6000,0),[0,2163,1920,1677]);
console.log('PASS',total,'rect constraints, 1920 x 1677 free edge resize, diagonal and clamp')
