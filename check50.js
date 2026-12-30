const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
vm.runInThisContext('const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const soften38=x=>x<=0?0:x>=1?1:x*x*(3-2*x);'+fs.readFileSync('selection50.js','utf8'));
let cases=0;function test(name,fn){fn();cases++;console.log('PASS',name)}
test('hard lock survives arbitrary positive refinement, for every 8-bit alpha',()=>{for(let a=0;a<256;a++)for(let g=224;g<256;g++)assert.equal(capVisibility50(a,g),0)});
test('soft cap is idempotent; person and nonperson exact complement',()=>{for(let a=0;a<256;a++)for(let g=0;g<256;g++){let v=capVisibility50(a,g);assert.equal(capVisibility50(v,g),v);assert.equal(personPair50(a,g)+personPair50(a,g,true),255)}});
const w=64,h=48,N=w*h,bg=new Uint8Array(N).fill(245),anchor=new Uint8Array(N),pos=new Uint8Array(N),mask=new Uint8Array(N);const at=(x,y)=>y*w+x;
for(let y=12;y<42;y++)for(let x=16;x<46;x++)bg[at(x,y)]=12;
// Thin vertical occluder, visible outside the person but wrongly called person inside.
for(let y=1;y<39;y++)for(let x=28;x<31;x++)mask[at(x,y)]=255;
// keep an actually visible hand despite the erroneous object candidate.
anchor[at(29,23)]=255;
for(let y=35;y<39;y++)for(let x=28;x<31;x++)bg[at(x,y)]=245;
for(let y=29;y<31;y++)for(let x=28;x<31;x++)bg[at(x,y)]=245;
test('independent prompt recovers missed interior occluder and protects hand',()=>{let v=negativeObject50(mask,bg,anchor,pos,w,h,29,6);assert.ok(v);assert.equal(v[at(29,18)],255);assert.equal(v[at(29,23)],0);assert.equal(v[at(33,18)],0)});
test('reject positive seed on person, disconnected island, and whole-frame mask',()=>{assert.equal(negativeObject50(mask,bg,anchor,pos,w,h,29,18),null);assert.equal(negativeObject50(new Uint8Array(N).fill(255),bg,anchor,pos,w,h,29,6),null);let dis=mask.slice();for(let y=7;y<=12;y++)for(let x=28;x<31;x++)dis[at(x,y)]=0;assert.equal(negativeObject50(dis,bg,anchor,pos,w,h,29,6),null)});
test('single ambiguous object proposal stays soft; two prompts lock; anchor veto',()=>{let g=new Uint8Array(N),first=new Uint8Array(N),votes=new Uint8Array(N);const a=at(29,18),b=at(29,19),c=at(29,23);first[a]=first[b]=first[c]=255;votes[a]=1;votes[b]=votes[c]=2;mergeObject50(g,first,votes,bg,anchor);assert.ok(g[a]<224);assert.equal(g[b],255);assert.equal(g[c],0)});
test('positive person evidence veto',()=>{let p=pos.slice();p[at(29,18)]=255;let v=negativeObject50(mask,bg,anchor,p,w,h,29,6);assert.ok(v);assert.equal(v[at(29,18)],0)});
test('seed candidates are exterior and spatially diverse',()=>{let s=seeds50(bg,new Uint8Array(N),w,h,8);assert.ok(s.length>0&&s.length<=8);for(let i=0;i<s.length;i++){assert.ok(bg[at(s[i].x,s[i].y)]>=224);for(let j=0;j<i;j++)assert.ok(Math.hypot(s[i].x-s[j].x,s[i].y-s[j].y)>=20)}});
test('lock serialization, invalid payload rejection, and tile equality',()=>{let g=new Uint8Array(w*h);for(let y=2;y<h-2;y++)g[at(29,y)]=255;g[at(30,20)]=130;let l=encodeLock50(g,w,h);validateLock50(l);assert.deepEqual(lockArray50(l),g);assert.throws(()=>validateLock50({...l,w:1025}));assert.throws(()=>validateLock50({...l,gray:'AA=='}));let W=257,H=193,full=new Uint8Array(W*H).fill(255);enforceTile50(full,W,H,W,H,{sx:1,sy:1,tx:0,ty:0},l);let zeros=0;for(let y=0;y<H;y+=31)for(let x=0;x<W;x+=29){let a=Math.min(29,W-x),b=Math.min(31,H-y),tile=new Uint8Array(a*b).fill(255);enforceTile50(tile,a,b,W,H,{sx:1,sy:1,tx:-x,ty:-y},l);for(let j=0;j<b;j++)for(let i=0;i<a;i++){assert.equal(tile[j*a+i],full[(y+j)*W+x+i]);if(!tile[j*a+i])zeros++}}assert.ok(zeros>0)});
test('assembled call sites: canonical mask, lock in native output and layer persistence',()=>{const p=fs.readFileSync('people36.js','utf8'),m=fs.readFileSync('matte45.js','utf8'),a=fs.readFileSync('assemble.py','utf8');assert.match(p,/255-capVisibility50\(255-activePlane\[i\],guard\[i\]\)/);assert.match(p,/enforceTile50\(result,a,z,W,H/);assert.match(p,/opt\.lock50=constraint/);assert.match(m,/enforceTile50\(result,w,h,W,H,t,opt\.lock50\)/);assert.match(m,/validateLock50\(v\.lock50\)/);assert.match(a,/read\('selection50.js'\)/)});
console.log('PASS',cases,'test groups; synthetic arrays and code-path checks only.');
