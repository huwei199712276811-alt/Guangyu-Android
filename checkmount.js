const fs=require('fs'),assert=require('assert'),code=fs.readFileSync('mount349.js','utf8').replace('__FRAMES349__',fs.readFileSync('frames349.json','utf8'));
const valid=fs.readFileSync('lab37.js','utf8').split('function frameValid68')[1].split('function border68')[0];
const {rows,dim}=new Function(code+'\nfunction frameValid68'+valid+';return {rows:registry349.items,dim:dimension349}')();
assert.equal(rows.length,43);assert.equal(new Set(rows.map(a=>a.id)).size,43);
let count=0;
for(const m of rows.filter(a=>a.available))for(const [w,h] of [[2400,1080],[1080,2400],[1024,1024],[5760,3840],[712,208]])for(let turn=0;turn<4;turn++)for(const crop of [true,false]){
 const f={style:'paper',text:'',pad:4,bottom:3,turn,crop,template:m.id,ay:27,ax:49};
 const b=dim(w,h,f);
 if(m.mm){const [a,d,c,e]=m.mm;assert(Math.abs(b.w-(turn%2?d:a)*b.px)<=1.51);assert(Math.abs(b.h-(turn%2?a:d)*b.px)<=1.51)}
 if(!crop||!m.mm)assert(b.x>=0&&b.y>=0&&b.x+w<=b.w&&b.y+h<=b.h,JSON.stringify(b));
 assert.deepEqual(dim(w,h,{...f,strength:0}),{x:0,y:0,w,h});count++
}
console.log('PASS',count,'geometry, noncrop containment + zero bypass. No physical calibration.')
