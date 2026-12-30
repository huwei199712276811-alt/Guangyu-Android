const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const src=fs.readFileSync('occlusion58.js','utf8')
assert(fs.readFileSync('assets/index.html','utf8').includes(src));
global.clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));global.mix=(a,b,f)=>a+(b-a)*f;
vm.runInThisContext(src);
// Compare a tiled render with a single pass using the real sampling halo.
// Only the new edge operation is timed by this test.
const W=5760,H=3840,r=10;
function render(X,Y,w,h){
 const stride=w+r*2,N=stride*(h+r*2),rgb=new Uint8ClampedArray(4*N),mask=new Uint8Array(N),out=new Uint8ClampedArray(w*h)
 for(let y=-r,i=0;y<h+r;y++)for(let x=-r;x<w+r;x++,i++){
  const u=X+x,v=Y+y;
  if(u<0||v<0||u>=W||v>=H)continue;
  const a=(u+v)%120<60;
  mask[i]=a?255:0;rgb[4*i]=a&&u%29?180:20;rgb[4*i+1]=80;rgb[4*i+2]=65;rgb[4*i+3]=255
 }
 for(let y=0;y<h;y++)out.set(mask.subarray((y+r)*stride+r,(y+r)*stride+r+w),y*w)
 finePixel58(out,mask,rgb,w,h,r,75);return out
}
let count=0,changed=0;
for(let y=0;y<H;y+=256){
 const whole=render(0,y,W,256)
 for(let x=0;x<W;x+=512){
  const w=Math.min(W-x,512),tile=render(x,y,w,256)
  for(let j=0,k=0;j<256;j++)for(let i=0;i<w;i++,k++){
   if(tile[k]!==whole[j*W+x+i])throw Error('seam')
   if(tile[k]>0&&tile[k]<255)changed++;count++
  }
 }
}
assert(changed>0);assert.equal(count,W*H)
console.log('PASS artificial 5760x3840 edge function only',count,'pixels, zero mismatches between strips and tiles;',changed,'soft results')
