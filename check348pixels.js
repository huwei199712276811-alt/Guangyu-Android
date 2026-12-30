// Pixel checks on both revisions' actual bundled code, using the same ungraded RGB8 bytes.
'use strict';
const fs=require('fs'),assert=require('assert').strict;
const old=fs.readFileSync(process.env.OLD_HTML||'build/old.html','utf8');
const html=fs.readFileSync('assets/index.html','utf8');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(x,y,t)=>x+(y-x)*t;
function cut(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const common=[cut(old,'function identity(n=33)','function lin(x)'),cut(old,'function applyPixels(l,d)','\n'),cut(old,'const soften38=','\n')].join('\n');
const {grade347,identity,display347}=eval([common,cut(old,'function category47','const oldRead47'),cut(old,'function effects347','function diag347'),'({grade347,identity,display347})'].join('\n'));
const {gradeLayer348,applyPixels}=eval([common,cut(html,'function category47','const oldRead47'),cut(html,'function effects347','function diag347'),cut(html,'function gradeLayer348','window.photo344={'), '({gradeLayer348,applyPixels})'].join('\n'));
const lut=identity(33);
for(let i=0;i<lut.data.length;i++)lut.data[i]=Math.min(1,lut.data[i]*1.25);
const samples=new Uint8ClampedArray(4*1024);
for(let k=0;k<1024;k++)samples.set([k%256,k<256?k:k*73%256,k<256?k:k*97%256,k%9===0?0:255],k*4);
const original=samples.slice();
let cases=0;
for(const high of [0,75,100])for(const color of [0,70,100])for(const limit of [245,255])for(const negative of [0,.5,1])for(const bypassed348 of [false,true]){
 const lane={a:{negative,repair347:{high,color,limit}}};
 const expected=samples.slice(),actual=samples.slice();
 grade347({a:{negative,repair347:bypassed348?null:lane.a.repair347}},lut,expected);
 gradeLayer348({lane,bypassed348},lut,actual);
 assert.deepEqual(actual,expected);
 assert.deepEqual(samples,original);
 cases++;
}
const data=samples.slice(),legacy=samples.slice(),cam={a:{negative:1,repair347:{high:75,color:70,limit:245}}};
const window={photo344:{gradeLayer348,fx(){}}};
const bitmaps69=new Map([[1,{}]]);
let tile;
const raster71=()=>({left:0,up:0,cw:1024,ch:1,s:tile});
const draw=eval(cut(html,'function drawPaste69','// Keep raster data')+'\n;drawPaste69');
function render(camera,table){
 tile=samples.slice();
 draw(new Uint8ClampedArray(samples.length),1024,1,{}, {opacity:1,lut:table,blend:'normal'}, {file:1,geo71:{},cam344:camera});
 return tile;
}
grade347(cam,lut,data);
assert.deepEqual(render({pipeline348:1,lane:cam},lut),data);
const baked=display347(cam,{...lut,data:lut.data.slice()});
applyPixels(baked,legacy);
assert.deepEqual(render({lane:cam},baked),legacy);
console.log('PASS',cases,'x 1024 synthetic RGB8 samples and alpha vs V3.4.7 grade347, isolated new layers and baked legacy layers each applied once');
