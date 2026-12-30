const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const c={mix:(a,b,t)=>a+(b-a)*t};
vm.runInNewContext(fs.readFileSync('detail39.js','utf8')+'\n'+fs.readFileSync('portrait38.js','utf8')+'\n'+fs.readFileSync('texture37.js','utf8'),c);
const w=1050,h=740,a={width:w,height:h},id='sample',q={id:1,opacity:1},p={version:1,v:[100,72,-20,42,70],index:0,scale:320/w,axis:[1,0],lock:false,guard:[],jaw:[[513,440],[528,489],[554,522],[580,555],[831,440],[818,489],[795,522],[770,555]].map(([x,y])=>[x/w,y/h])};
c.stack28=[{portrait38:p,onlyAsset36:id,id:1}];
assert(c.checkPortrait38(p));assert(!c.checkPortrait38({...p,v:[999,1,2,3,4]}))
const pad=c.portraitPad38([q],w,h,id);
const src=new Uint8ClampedArray(w*h*4);
for(let i=0;i<src.length;i++)src[i]=i%4===3?255:((i*341)%253)
function render(pad,p){
 const output=new Uint8ClampedArray(w*h*4),k=pad?512:w;
 for(let y=0;y<h;y+=k)for(let x=0;x<w;x+=k){
  const L=Math.max(0,x-pad),T=Math.max(0,y-pad),W=Math.min(w,x+k+pad)-L,H=Math.min(h,y+k+pad)-T;
  const d=new Uint8ClampedArray(W*H*4),m=new Uint8Array(W*H),t={sx:1,sy:1,tx:-L,ty:-T,source35:a};
  for(let j=0;j<H;j++){
   d.set(src.subarray(((T+j)*w+L)*4,((T+j)*w+L+W)*4),j*W*4);
   for(let i=0;i<W;i++)if(Math.hypot(L+i-675,T+j-434)<185)m[j*W+i]=255
  }
  c.skin38(d,W,H,m,p,1,1,false,t);
  c.warp38(d,W,H,t,[{p,opacity:1}]);
  for(let j=y;j<Math.min(h,y+k);j++){
   const u=((j-T)*W+x-L)*4;output.set(d.subarray(u,u+Math.min(k,w-x)*4),(j*w+x)*4)
  }
 }
 return output
}
const full=render(0,p),tiles=render(pad,p),identity=render(0,{...p,v:[0,0,0,0,0]});
const count=(a,b)=>a.reduce((n,v,i)=>n+(v!==b[i]),0);
assert.equal(count(identity,src),0);assert.equal(count(full,tiles),0);
for(let k=0;k<5;k++){
 const v=Array(5).fill(0);v[k]=80;
 const n=count(render(0,{...p,v}),src);console.log('parameter',k,'changed channels',n);assert(n>100);
}
console.log('Portrait 6 tiles vs full exact, zero controls identity, invalid control rejected. PASS')
const points=[[555,522],[795,522],[675,585],[513,391],[834,391],[612,380],[736,380],[675,435],[675,488]].map(([x,y])=>[x/w,y/h]);
const q39={...p,v:Array(5).fill(0),detail39:{points,v:Array(9).fill(0)}};
assert(c.checkPortrait38(q39));
assert(!c.checkPortrait38({...q39,detail39:{points,v:Array(9).fill(110)}}))
assert.equal(count(src,render(0,q39)),0);
for(let i=0;i<9;i++){
 const v=Array(9).fill(0);v[i]=80;
 const test={...q39,detail39:{points,v}};
 const n=count(render(0,test),src);assert(n>100);console.log('detail',i,'changed channels',n)
}
const all={...p,detail39:{points,v:[-100,100,-100,-100,95,-95,90,100,-90]}};
q.portrait38=all;c.stack28[0].portrait38=all;
const npad=c.portraitPad38([q],w,h,id);
assert.equal(count(render(0,all),render(npad,all)),0)
console.log('All controls, padded tiles and legacy format PASS')
for(const k of [0,2,3,5]){
 const v=Array(9).fill(0);v[k]=100;
 const fields=c.fields39({...q39,detail39:{points,v}},w,h,{tx:0,ty:0},320)
 assert(fields.every(f=>(f.x-675)*f.fx<0));
}
console.log('Positive widths expand and positive eye spacing separates. PASS')
const features=[[520,362],[830,362],[640,564],[710,564],[576,378],[774,378],[675,445],[620,338],[730,338],[635,490],[715,490],[675,293]].map(([x,y])=>[x/w,y/h]);
const extra={points:features,skin:Array(6).fill(0),v:Array(8).fill(0)};
const subject={...q39,extra46:extra};
assert(c.checkPortrait38(subject));
assert(!c.checkPortrait38({...q39,extra46:{...extra,v:[0]}}));
assert(!c.checkPortrait38({...q39,extra46:{...extra,skin:Array(6).fill(120)}}));
assert.equal(count(src,render(0,subject)),0);
for(const key of ['v','skin'])for(let j=0;j<extra[key].length;j++){
 const v=extra[key].slice();v[j]=72;
 const z={...subject,extra46:{...extra,[key]:v}};
 const amount=count(render(0,z),src);
 console.log('extra46',key,j,'changed channels',amount);assert(amount>100)
}
const together={...all,extra46:{points:features,skin:[29,-82,58,31,22,65],v:[81,-74,65,-58,92,55,-66,82]}};
c.stack28[0].portrait38=together;
assert.equal(count(render(0,together),render(c.portraitPad38([q],w,h,id),together)),0);
console.log('2.9.6 all 14 new controls, padded output and zero control identity PASS')
