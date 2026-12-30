const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const core=fs.readFileSync('silk62.js','utf8').split('const run62')[0],stroke=fs.readFileSync('brush43.js','utf8').split('const chunks62')[1].split('function paintStroke43')[0];
const html=fs.readFileSync('assets/index.html','utf8');assert(html.includes(core)&&html.includes(stroke));
global.mix=(a,b,p)=>a+(b-a)*p;
vm.runInThisContext(core+'\nconst chunks62'+stroke);
const s={size:20,smooth30:64,spacing:5,points:[],pressures43:[]};
let full=0,partial=0;
for(let n=0;n<1800;n++){
 s.points.push([n*2+Math.cos(n),500+Math.sin(n*.03)*380]);s.pressures43.push(n/2000);
 if(n%12!==0&&n!==1799)continue;
 const [x,y]=s.points[n],clip={l:x-25,t:y-25,r:x+25,b:y+25},result=[],pruned=[];
 function collect(a){return (u,v,p)=>{if(u>=clip.l&&u<=clip.r&&v>=clip.t&&v<=clip.b)a.push([u,v,p])}}
 const f=collect(result),g=collect(pruned);
 stamps43(s,(...p)=>{partial++;g(...p)},clip);
 stamps43(s,(...p)=>{full++;f(...p)});
 assert.deepEqual(result,pruned)
}
console.log('PASS 1800 pressure points, identical visible stamps, visited dabs:',full,partial);
const W=5760,H=3840,r=10;
function render(X,Y,w,h){
 const stride=w+2*r,N=stride*(h+2*r),rgb=new Uint8ClampedArray(4*N),mask=new Uint8ClampedArray(N),out=new Uint8ClampedArray(w*h);
 for(let y=-r,i=0;y<h+r;y++)for(let x=-r;x<w+r;x++,i++){
  const u=X+x,v=Y+y;
  if(u<0||v<0||u>=W||v>=H)continue;
  const d=(u+v)%59,q=d<20?70:d<34?225:6;
  mask[i]=q;rgb[i*4]=rgb[i*4+1]=rgb[i*4+2]=d<13?55:d<31?180:26;rgb[4*i+3]=255
 }
 for(let y=0;y<h;y++)out.set(mask.subarray((y+r)*stride+r,(y+r)*stride+r+w),y*w)
 weave62(out,mask,rgb,w,h,r,{kind:Y%768?'hair':'veil',power:75});return out
}
let count=0,changed=0;
for(let y=0;y<H;y+=384){
 const whole=render(0,y,W,384)
 for(let x=0;x<W;x+=384){
  const tile=render(x,y,384,384)
  for(let j=0,k=0;j<384;j++)for(let i=0;i<384;i++,k++){
   if(tile[k]!==whole[j*W+x+i])throw Error('seam')
   if(tile[k]!==70&&tile[k]!==225&&tile[k]!==6)changed++;count++
  }
 }
}
assert(changed>0);assert.equal(count,W*H)
console.log('PASS synthetic 5760x3840 local alpha pass only',count,'pixels, zero strip vs tile mismatches;',changed,'altered alpha values')
