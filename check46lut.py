from pathlib import Path
from playwright.sync_api import sync_playwright
import os, zipfile
with zipfile.ZipFile('build/LUT-Studio-3.3.3.apk') as z:
 html=z.read('assets/index.html').decode()
src=Path('fast46.js').read_text().split("let gpu46,proof46")[0]
layersrc=Path('layer64.js').read_text()
assert src in html and layersrc in html
lut=html[html.index("function evalLut("):]
lut=lut[:lut.index("function lin(")]
cpu=html[html.index("function compositePixels29("):].splitlines()[0]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROME","/tmp/chromium"),args=['--no-sandbox','--disable-gpu'])
 page=b.new_page()
 page.add_script_tag(content="""const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(x,y,f)=>x+f*(y-x);
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 let selected28="top";
 """+layersrc+"\n"+src+'\n'+lut+'\n'+cpu)
 print(page.evaluate("""()=>{
 const w=337,h=219,N=w*h,im=new ImageData(w,h),f=initGPU46(),a=canvas(w,h).getContext('2d');
 const results=[];
 for(let i=0;i<N;i++)im.data.set([(i*213)%256,(i*133+231)%256,Math.floor(i/113)%256,255],4*i);
 let layers=[];
 for(let k=0;k<4;k++){
  const n=5+k,tab=new Float32Array(n*n*n*3);
  for(let i=0;i<tab.length;i++)tab[i]=.55+.48*Math.sin(i*.0247*(k+1));
  const q={n,data:tab,interpolation:k%2?'tetra':'linear',lo:[-.04,-.1,.04],hi:[1,1.12,1.05]};
  const m=Uint8ClampedArray.from({length:N},(_,i)=>(i*23+k*107)%256);
  layers.push({id:k,lut:q,mask:m,density:.6,opacity:.53,blend:'normal',inverted:!!(k%2)});
  a.drawImage(f(im,layers,null,'result',false),0,0);
  const out=a.getImageData(0,0,w,h).data,ref=compositePixels29(im.data.slice(),layers);
  let delta=0,big=0;
  for(let j=0;j<out.length;j++){const v=Math.abs(out[j]-ref[j]);delta+=v;big=Math.max(big,v)}
  results.push([k+1,delta/N/3,big]);
  if(big>2)throw Error(JSON.stringify(results))
 }
 const check=(d)=>{
  const ref=compositePixels29(d.data.slice(),layers),cpu=d.data.slice();
  if(!renderCPU64(cpu,d,layers)||!cpu.every((v,i)=>v===ref[i]))throw Error('CPU prefix mismatch');
  a.drawImage(f(d,layers,null,'result',false),0,0);
  const actual=a.getImageData(0,0,w,h).data;
  if(actual.some((v,i)=>Math.abs(v-ref[i])>2))throw Error('GPU checkpoint mismatch')
 };
 check(im);layers[3].opacity=.2;check(im);
 selected28=2;layers[2].mask=layers[2].mask.map(x=>255-x);check(im);
 layers[2].inverted=!layers[2].inverted;check(im);
 layers[1].opacity=.6;check(im);
 layers.reverse();check(im);
 const other=new ImageData(im.data.map((v,i)=>i%4===3?v:255-v),w,h);check(other);
 if(!stats64.cpuSkipped||!stats64.gpuSkipped)throw Error('no hits '+JSON.stringify(stats64));
 return {results,stats64}
 }"""))
 print('WebGL2 vs CPU normal LUTs with masks, 1-4 layers, mixed interpolation modes PASS')
