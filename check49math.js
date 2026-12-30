const fs=require('fs'),vm=require('vm');
vm.runInThisContext('const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const soften38=x=>x<=0?0:x>=1?1:x*x*(3-2*x);'+fs.readFileSync('visibility49.js')+fs.readFileSync('face49.js'));
const w=48,h=32,N=w*h,base=new Uint8ClampedArray(N).fill(15),skin=new Uint8ClampedArray(N),hair=skin.slice(),rgba=new Uint8ClampedArray(N*4),ev={};
for(const k of ['bgA','bgB','fgA','fgB','weightA','weightB'])ev[k]=new Float32Array(N);
for(let i=0;i<N;i++){
 const x=i%w,y=i/w|0,oc=x>=12&&x<=14,clothes=x>=30&&x<=32;
 rgba.set(oc?[90,120,58,255]:[170,127,110,255],i*4);if(y<5)base[i]=250;
 ev.weightA[i]=ev.weightB[i]=1;ev.bgA[i]=oc||clothes?.98:.02;ev.bgB[i]=oc?.98:.03;ev.fgA[i]=oc||clothes?.02:.96;ev.fgB[i]=oc?.02:.96;
 if(x>=13&&x<=14&&y>=14&&y<=16)skin[i]=250;
}
const a=fuseVisibility49(base,skin,hair,rgba,w,h,ev),at=(x,y)=>a[x+y*w],values=[at(12,10),at(13,15),at(31,10),at(22,10)];
if(values[0]<220||values[1]>20||values[2]>20||values[3]>20)throw Error('occlusion '+values);
const n=[faceFeatureWeights49('nose',1,148,22,150,22,150),faceFeatureWeights49('nose',1,30,22,150,22,150),faceFeatureWeights49('lip',1,148,22,150,22,150)];
if(n[0]>.05||n[1]<.95||n[2]!==1)throw Error('face weights '+n);
const alpha=Uint8ClampedArray.of(0,25,128,255),inv=pairedAlpha49(alpha,true);if(inv.some((v,i)=>v+alpha[i]!==255))throw Error('pair');
console.log(JSON.stringify({occlusion_guard:values,feature_weights:n,complement:Array.from(inv)}));console.log('PASS synthetic tests');
