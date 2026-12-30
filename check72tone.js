const fs=require('fs'),assert=require('assert').strict,vm=require('vm');
const s=fs.readFileSync('feature72.js','utf8');
const html=fs.readFileSync('assets/index.html','utf8');
const line=k=>html.split('\n').find(x=>x.startsWith(k));
vm.runInThisContext([line('const clamp='),line('const CFG='),line('function neutral()'),line('function curve('),s.slice(s.indexOf('function stats72'),s.indexOf('function tone72('))].join('\n'));
function im(r,g,b,alpha=255){return stats72({data:Uint8ClampedArray.from(Array(128).fill([r,g,b,alpha]).flat())})}
let n=0;
const ref=im(189,155,119);
for(let r of [0,24,87,119,233,255])for(let g of [0,47,110,158,255])for(let b of [0,40,96,208,255])for(let name of ['智能','自然','海岸','柔负片','仿色']){
 let z=buildTone72(im(r,g,b),name,name==='仿色'?ref:null);
 for(let row of z.p.curves){
  let last=0;for(let i=0;i<=255;i++){const v=curve(i/255,row);assert(v>=last-1e-8&&v>=0&&v<=1);last=v}
 }
 for(let [k,,lo,hi] of CFG)assert(z.p.v[k]>=lo&&z.p.v[k]<=hi);
 n++
}
assert.throws(()=>im(0,0,0,0));assert.equal(buildTone72(im(60,160,210),'智能').name,'海岸');
assert(buildTone72(im(60,60,60),'自然').p.v.ev>0&&buildTone72(im(230,230,230),'自然').p.v.ev<0);
assert(buildTone72(im(131,125,121),'自然').p.v.temp<0);
console.log('PASS',n,'synthetic profile cases including reference. Bounded monotone curves, parameter ranges, bright/dark response, neutral casts, blue dominant and transparent input.');
