'use strict';
// Host tests load production function bodies. No physical-device inference.
const fs=require('fs'),assert=require('assert').strict,load=f=>fs.readFileSync(f,'utf8');
const html=load('assets/index.html'),camera=load('camera344.js');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const soften38=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const C=require('../color344.js')(),tools=load('tools347.js'),light=load('light47.js');
assert(html.includes(tools)&&html.includes(load('jpeg347.js'))&&html.includes(load('compose347.js')));
let layout={},lanes=[{size:'4096x3072',turn:90,fit:'cover',x:.5,y:.5}],dual=()=>lanes.length>1;
const {outputSize,category47,finish347,correct47,diag347,uniforms347}=eval(
 load('camera350.js')+'\n'+light.slice(0,light.indexOf('const oldRead47'))+'\n'+tools+'\n'+camera.slice(camera.indexOf('function dims('),camera.indexOf('function place('))+'\n'+camera.slice(camera.indexOf('function outputSize('),camera.indexOf('function spatial('))+'\nlet bypass=false;({outputSize,category47,finish347,correct47,diag347,uniforms347})');
const ratios=load('tests/347/'+fs.readdirSync('tests/347').find(n=>n.startsWith('画幅实时'))).trim().split(/\r?\n/).slice(1);
for(const row of ratios){
 const [name,w,h]=row.split(','),ratioTitle=name.replace(/^[^0-9]+/,''),[a,b]=ratioTitle.split(':').map(Number);
 layout={ratioTitle,aspect:a/b||0};assert.deepEqual(outputSize(),[+w,+h],name);
}
console.log('Exact integer oriented single cover crops',ratios.length);
const x=Uint8ClampedArray.from(Array.from({length:256},(_,i)=>[i,255-i,i,i]).flat().concat([255,0,0,255,0,255,0,255,0,0,255,255,255,255,255,255,0,0,0,255]));
for(const negative of [0,1,.5]){
 const y=x.slice();finish347({a:{negative}},y,null);
 for(let i=0;i<x.length;i++)assert.equal(y[i],i%4===3?x[i]:negative===1?255-x[i]:negative===0?x[i]:128)
}
const d=x.slice(),pre=x.slice(),repair347={limit:245,high:75,color:70};
finish347({a:{repair347}},d,x);
assert.deepEqual(x,pre);assert.notDeepEqual(x,d);
const ref=x.slice();correct47(ref,x,{opacity:1},repair347);assert.deepEqual(d,ref);
const rev=x.slice();finish347({a:{negative:1,repair347}},rev,x);
for(let i=0;i<rev.length;i++)assert.equal(rev[i],i%4===3?d[i]:255-d[i]);
assert.deepEqual(uniforms347({}),[0,0,5,0]);
for(const T of [245,255]){
 const lo=255-T;
 for(const [r,g,b,expect] of [[T,T,T,1],[lo,lo,lo,2],[T,100,100,3],[lo,100,100,3],[lo+1,100,T-1,0]])assert.equal(category47(r,g,b,T),expect)
}
console.log('PASS negative 0/50/100% plus alpha, pre-image immutable, correct47 before inverse, endpoint classes and defaults');
