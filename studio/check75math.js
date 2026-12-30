const fs=require('fs'),vm=require('vm'),assert=require('assert').strict;
const code=fs.readFileSync('renderer75.js','utf8');
vm.runInThisContext(code.slice(code.indexOf('function morphology75'),code.indexOf('rasterMask29=function')));
let count=0;
for(const [w,h] of [[1,1],[3,17],[33,20]])for(const rx of [0,1,4,30])for(const ry of [0,1,2,9])for(const max of [true,false]){
 const src=Uint8Array.from({length:w*h},(_,i)=>i*17%221);
 const dst=morphology75(src,w,h,rx,ry,max);
 for(let i=0;i<w*h;i++){
  let v=max?0:255,x=i%w,y=Math.floor(i/w);
  for(let j=Math.max(0,y-ry);j<=Math.min(h-1,y+ry);j++)for(let k=Math.max(0,x-rx);k<=Math.min(w-1,x+rx);k++)v=(max?Math.max:Math.min)(v,src[j*w+k]);
  assert.equal(v,dst[i])
 }
 count++
}
vm.runInThisContext(fs.readFileSync('warp71.js','utf8'));
const pic={width:15,height:9,data:new Uint8ClampedArray(15*9*4).map((_,i)=>i%4===3?255:i%251)};
for(const flipX of [true,false])for(const flipY of [true,false]){
 const z={src:rect71(),flipX,flipY},s=warp71(pic,rect71(0,0,15,9),flipUV75(z),0,0,15,9,[1,1,1],0);
 for(let y=0;y<9;y++)for(let x=0;x<15;x++){
  const i=(y*15+x)*4,j=((flipY?8-y:y)*15+(flipX?14-x:x))*4;
  assert.deepEqual(s.slice(i,i+4),pic.data.slice(j,j+4))
 }
}
console.log('PASS',count,'morphology cases and all 4 flip combinations');
