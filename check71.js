const fs=require('fs'),vm=require('vm'),assert=require('assert').strict;
vm.runInThisContext(fs.readFileSync('warp71.js','utf8'));
const pic={width:180,height:140,data:new Uint8ClampedArray(180*140*4)};
for(let i=0;i<pic.data.length;i+=4)pic.data.set([i%251,Math.floor(i/9)%255,(i>>3)%216,1+i%255],i);
const full=rect71(),flat=rect71(0,0,180,140),unit=[1,1,1];
assert.deepEqual(warp71(pic,flat,full,0,0,180,140,unit,0),pic.data);
const q=[[37,69],[1220,3],[1099,892],[112,754]],s=[[.04,.12],[.96,0],[.99,.89],[.2,.8]];
for(let i=0;i<4;i++){
 const xy=at71(h71(q),...full[i]);assert(Math.hypot(xy[0]-q[i][0],xy[1]-q[i][1])<1e-5)
}
const draw=(x,y,w,h)=>warp71(pic,q,s,x,y,w,h,[.86,1,1.19],86);
const image=draw(0,0,1400,900);
for(let y=0;y<900;y+=512)for(let x=0;x<1400;x+=512){
 const w=Math.min(512,1400-x),h=Math.min(512,900-y),tile=draw(x,y,w,h);
 for(let j=0;j<h;j++){
  const k=4*((j+y)*1400+x);assert.deepEqual(tile.subarray(j*w*4,(j+1)*w*4),image.subarray(k,k+w*4))
 }
}
const test={width:2,height:1,data:[223,0,0,255,0,255,255,0]};
assert.deepEqual([...warp71(test,full,full,0,0,1,1,unit,0)],[223,0,0,128]);
for(const invalid of [[full[0],full[2],full[1],full[3]],rect71(1,1,0,0),null,[[NaN,1],...full.slice(1)]]){
 assert.throws(()=>verifyGeo71({src:full,dst:invalid,gain:unit,amount:60}))
}
const solid=(...data)=>({width:1,height:1,data}),geo={src:full,dst:full},ref=solid(180,152,119,255);
for(const f of [solid(245,0,0,255),solid(95,95,95,0),solid(250,250,250,255)])assert.equal(match71(f,ref,geo,1,1),null);
const a=match71(solid(139,139,139,255),ref,geo,1,1);assert(a[0]>1&&a[2]<1);
console.log('PASS identity, four projected corners, 1400x900 whole vs six 512 tiles exact RGBA, alpha, invalid quads and white point fallback');
