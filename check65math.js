const fs=require('fs'),vm=require('vm'),assert=require('assert').strict;
const s=fs.readFileSync('cloud65.js','utf8');
vm.runInThisContext(s.slice(s.indexOf('function pack65('),s.indexOf('const panel65=')));
for(const [w,h,t,expected] of [[891,939,0,[891,939]],[4010,3918,0,[4010,3918]],[5760,3840,0,[4096,2731]],[5760,3840,2048,[2048,1365]],[3840,5760,1024,[683,1024]],[4096,4096,4096,[4096,4096]]]){
 const got=dimensions65([0,0,w,h],t);assert.deepEqual(got,expected);console.log(w,h,t,got)
}
let m=new Uint8Array(100*100);m[0]=255;m[9999]=255;
assert.equal(bounds65(m,100,100,4000,2000,.08),null);
for(let j=10;j<20;j++)m.fill(127,100*j+10,100*j+20);
assert.deepEqual(bounds65(m,100,100,4000,2000,0),[400,200,400,200]);
for(let j=20;j<80;j++)m.fill(250,100*j+65,100*j+90);
assert.deepEqual(bounds65(m,100,100,4000,2000,0),[400,200,3200,1400]);
assert.deepEqual(bounds65(m,100,100,4000,2000,.18),[0,0,4000,2000]);
for(const n of [1,2,3,127,128,129,256,1024,4096]){
 let a=new Uint8Array(n*n);for(let i=0;i<a.length;i++)a[i]=i%460<90?(i*37)%256:(i%460<280?255:0);
 let gray=pack65(a),obj={w:n,h:n,gray,rle65:1};
 unpack65(obj,true);assert.deepEqual(unpack65(obj),a);
 assert.throws(()=>unpack65({...obj,gray:gray.slice(0,-4)}));
 assert.throws(()=>unpack65({...obj,w:4097}));
 console.log('RLE',n,n,gray.length)
}
console.log('PASS two-person union, edge padding, dimensions, 4096 alpha round-trip, invalid data rejection')
