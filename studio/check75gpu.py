from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,zipfile,tempfile
root=Path(__file__).resolve().parent
apk=None
def asset(r):
 f=r.request.url.split('.invalid/')[-1]
 if f=='index.html' and os.getenv('OLD'):data=Path(os.environ['OLD']).read_bytes()
 else:data=apk.read('assets/'+f) if apk else (root/'assets'/f).read_bytes()
 if not os.getenv('OLD') and not os.getenv('APK'):assert data==(root/'assets'/f).read_bytes()
 if f=="index.html":data=data.replace(b"window.layerState28=()",b"window.kernel75=[initGPU46,compositePixels29];window.layerState28=()")
 r.fulfill(body=data,content_type={'html':'text/html; charset=UTF-8','mjs':'text/javascript','js':'text/javascript','wasm':'application/wasm','tflite':'application/octet-stream','task':'application/octet-stream','bin':'application/octet-stream'}[f.split('.')[-1]])
def fixture():
 data=io.BytesIO()
 if os.getenv('PORTRAIT'):
  im=Image.open(os.environ['PORTRAIT'])
  if os.getenv('CROP'):im=im.crop(tuple(map(int,os.getenv('CROP').split(','))))
  im.save(data,'PNG')
 else: data.write((root/'sample.jpg').read_bytes())
 return dict(name='sample.png',mimeType='image/png',buffer=data.getvalue())
secondary=io.BytesIO()
Image.new('RGB',(510,300),(95,95,95)).save(secondary,'PNG')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,device_scale_factor=2,accept_downloads=True)
 p.set_default_timeout(45000)
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,e.stack[:300])))
 p.on('console',lambda e:print('warning',e.text[:180]) if e.type in ['warning','error'] else None)
 p.on('dialog',lambda d:d.accept())
 p.route('https://local.lut.invalid/**',asset)
 ev=p.evaluate;wait=p.wait_for_function
 def click(k):p.locator('#'+k).click()
 def snap(k):p.wait_for_timeout(310);p.screenshot(path=str(root/'tests'/('46'+k+'.png')))
 def ready():
  wait('()=>{const s=layerState28();return !busy&&s.ready===s.revision&&s.ready>0}');p.wait_for_timeout(210)
 def go():
  p.goto('https://local.lut.invalid/index.html');wait('window.init31&&!busy')
 def photo():
  with p.expect_file_chooser() as fc:click('batch34')
  fc.value.set_files([fixture(),dict(name='two.png',mimeType='image/png',buffer=secondary.getvalue())]);wait('sourceBitmap25&&!busy');p.wait_for_timeout(280)
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 go()
 # Instrument the in-memory test page only. Kernel and CPU reference are unmodified.
 res=ev("""()=>{
 const [init,cpu]=kernel75,gpu=init(),w=177,h=119,d=new ImageData(w,h),a=d.data;
 const buf=document.createElement('canvas');buf.width=w;buf.height=h;const ctx=buf.getContext('2d');
 for(let i=0;i<a.length;i++)a[i]=i%4===3?255:i*7%253;
 const layers=Array.from({length:24},(_,id)=>{
  const data=new Float32Array(24);
  for(let j=0;j<24;j++)data[j]=((j*13+id*23)%43)/43;
  return {id,mask:Uint8Array.from({length:w*h},(_,j)=>(j*31+id*19)%256),opacity:.42,density:.8,inverted:!!(id%2),blend:'normal',lut:{n:2,lo:[0,0,0],hi:[1,1,1],data,interpolation:'trilinear'}}
 });
 const records=[];
 function compare(n){
  const ls=layers.slice(0,n),out=gpu(d,ls,null,'result',false);
  if(!out)throw Error('No GPU surface');
  ctx.drawImage(out,0,0);const pixels=ctx.getImageData(0,0,w,h).data;
  const ref=cpu(a.slice(),ls);let mx=0,delta=0;
  for(let k=0;k<pixels.length;k++){const diff=Math.abs(pixels[k]-ref[k]);mx=Math.max(mx,diff);delta+=diff>0}
  records.push([n,mx,delta,layerPerf64.gpuSkipped,layerPerf64.textureHits75])
 }
 for(const n of [1,7,12,12])compare(n);
 layers[11].opacity=.08;compare(12);
 layers[0].mask=layers[0].mask.map(v=>255-v);compare(12);
 compare(24);trim75();compare(24);return records
 }""")
 print('layers maxAbsDiff changedBytes cumulativeSkipped cumulativeTextureHits',res)
 assert len(res)==8 and max(r[1] for r in res)<=1 and res[4][3]>res[3][3] and not errors
