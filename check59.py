from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,zipfile,tempfile
root=Path(__file__).resolve().parent
apk=None
def asset(r):
 f=r.request.url.split('.invalid/')[-1]
 data=apk.read('assets/'+f) if apk else (root/'assets'/f).read_bytes()
 if not os.getenv("APK"):assert data==(root/'assets'/f).read_bytes()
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
 p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,accept_downloads=True)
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
 def waitAI():
  wait("$('person36').open&&!$('tools36').hidden&&!$('person36').classList.contains('working38')",timeout=150000)
  print('status',ev("$('note36').textContent"))
 def setlevel(i,value):
  p.locator('#items38 button').nth(i).click()
  ev("(v)=>{const el=$('level38');el.value=v;el.dispatchEvent(new Event('input'))}",value)
 def tap(x,y):
  r=p.locator('#proof36').bounding_box();p.touchscreen.tap(r['x']+x*r['width'],r['y']+y*r['height']);waitAI()
 def masks():
  return ev("""()=>{const a=layerState28().layers.at(-1),m=a.masks29[a.onlyAsset36].import30,d=atob(m.gray);return [[.32,.61],[.59,.73]].map(([x,y])=>d.charCodeAt(Math.floor(x*m.w)+m.w*Math.floor(y*m.h)))}""")
 def output():
  click('quickExport');click('many35')
  if ev("$('all35').textContent==='全选'"):click('all35')
  click('accept35');click('png33')
  print('pre-export',ev("[$('imageExport').innerText,pairs[active].s===window.loadedPhoto33,!busy]"))
  with p.expect_download(timeout=18000) as d:
   click('imageExport');p.wait_for_timeout(1500);print('export status',ev('document.body.innerText.slice(-430)'));snap('export')
  z=zipfile.ZipFile(d.value.path())
  return [np.asarray(Image.open(io.BytesIO(z.read(f))).convert('RGB')).astype('int16') for f in z.namelist()]
 import numpy as np
 def group(i):p.locator('#groups39 button').nth(i).click()
 def chip(i):p.locator('#chips38 button').nth(i).click()
 def stats():return ev("layerState28().layers.filter(l=>l.portrait38).map(l=>[l.portrait38.index,l.portrait38.v,l.portrait38.detail39?.v])")
 def grab():
  import base64
  data=ev("$('proof36').toDataURL('image/png').split(',')[1]")
  return np.asarray(Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')).astype('int16')
 import base64
 def region():
  obj=ev("""()=>{let l=layerState28().layers.at(-1);return l.masks29[l.onlyAsset36].import30}""")
  ar=np.frombuffer(base64.b64decode(obj['gray']),np.uint8).reshape(obj['h'],obj['w'])
  W,H=ev('[sourceWidth25,sourceHeight25]');mat=np.zeros((H,W),dtype=np.uint8)
  x,y,w,h=obj.get('roi41',[0,0,W,H])
  print('mask tile',ar.shape,x,y,w,h)
  assert ar.shape==(h,w)
  mat[y:y+h,x:x+w]=ar
  return mat
 def metrics(mat):
  # Hand-placed probes on an unmasked screenshot. Coordinates are in its uncropped 691 px grid.
  I=np.asarray(Image.open(io.BytesIO(fixture()['buffer'])).convert('RGB')).mean(axis=2)
  def probe(x,y,X,Y,gr=0):
   z=mat[y-164:Y-164,x:X];p=I[y-164:Y-164,x:X]
   if gr:z=z[p<gr]
   return (len(z.flatten()),round(z.mean()/255,4))
  return dict(wisps=probe(324,418,340,439,110),strands=probe(302,411,334,438,100),collar=probe(294,506,318,536),forehead=probe(341,418,374,435),upper=probe(344,414,370,421),cheek=probe(318,478,335,490),glassesBridge=probe(352,443,371,456,85),lowerRims=probe(323,463,392,476,85),mouth=probe(339,493,368,499),hair=probe(322,388,375,402),other=probe(420,465,453,510))
 tag=os.getenv('TAG','v298')
 old=tag=='v297'
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 from testbridge import attach;attach(p)
 go();photo()
 if os.getenv('CHANNELS'):
  p.wait_for_timeout(800)
  click('switch58')
  for k in [1,2,3,4,5,6,0]:
   p.locator('#keys58 button').nth(k).click()
   if k:wait("!$('pane58').hidden",timeout=32000)
   else:assert ev("$('pane58').hidden")
   if k:
    vals=ev("""()=>{const c=$('pane58'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,m=0,lo=255,hi=0;for(let i=0;i<a.length;i+=16)if(a[i+3]>127){n++;m+=a[i]!==a[i+1]||a[i]!==a[i+2];lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}return [n,m,lo,hi]}""")
    print('channel',k,vals)
    assert vals[0]>500 and vals[3]-vals[2]>10
    if k<6:assert vals[1]==0
    else:assert vals[1]>50
    if k==5:
     p.screenshot(path='build/channel.png')
     for width in [320,360,430]:
      p.set_viewport_size({'width':width,'height':740});p.wait_for_timeout(360)
      assert ev("""()=>{const [l,c,r]=['scope40','switch58','layers40'].map(k=>$(k).getBoundingClientRect());return c.right<=l.left+1&&c.top>=r.bottom && $('keys58').scrollWidth<=$('keys58').clientWidth+1}""")
     p.set_viewport_size({'width':360,'height':740})
  click('scope40');assert ev("$('bar58').hidden&&!$('strip47').hidden")
  click('scope40')
  assert not errors
  print('PASS channels')
  b.close();exit()

 def part(i):
  p.locator('#parts36 button').nth(i).click();waitAI()
 def own(i):
  p.locator('#who45 button').nth(i).click();waitAI()
 def cut(k):
  pass
  with p.expect_download(timeout=85000) as ds:click('cut46')
  im=Image.open(ds.value.path())
  assert im.size==(691,460) and im.mode=='RGBA'
  waitAI()
  a=np.array(im)[:,:,3]
  Image.fromarray(a).save('build/'+tag+k+'.png')
  return a
 click('direct38');waitAI();click('parts38');waitAI()


 print(ev("$('times48').textContent"))
 if tag!='old':
  click('count48');click('preview57')
  for k in range(10):
   p.locator('#chips57 button').nth(k).click();assert ev("!$('channel57').hidden")
  click('collapse48')
 result=ev('''async()=>{const c=$('proof36'),r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 const fire=(name,id,v)=>c.dispatchEvent(new PointerEvent(name,{pointerId:id,clientX:cx+v,clientY:cy,bubbles:true,pointerType:'touch',buttons:1}));c.setPointerCapture=()=>{};
 let n=0;const proto=CanvasRenderingContext2D.prototype,old=proto.getImageData;
 proto.getImageData=function(...a){if(n<2)console.warn("read",new Error().stack.replaceAll("https://local.lut.invalid/index.html",""));n++;return old.apply(this,a)};
 const next=()=>new Promise(res=>requestAnimationFrame(()=>res(performance.now())));
 fire('pointerdown',12,-35);fire('pointerdown',13,35);
 const times=[];for(let i=0;i<16;i++){const s=performance.now();fire('pointermove',12,-36-i*3);fire('pointermove',13,36+i*3);times.push((await next())-s)}
 const move=n;fire('pointerup',12,-81);fire('pointerup',13,81);await next();await next();proto.getImageData=old;
 return {moveReadbacks:move,totalReadbacks:n,times,zoom:$('meta40').textContent}}''')
 print('pinch',result)
 assert result['moveReadbacks']==0 if tag!='old' else result['moveReadbacks']>0
 assert not errors
 print('PASS performance')
 if tag!='old':
  p.wait_for_timeout(250);click('zoom38');waitAI()
  a=cut('all');part(6);n=cut('rest')
  e=np.abs(a.astype(float)+n-255);print('complement max',e.max());assert e.max()<=1
  part(3);cut('skinmask')
  assert not errors
  print('PASS native cut')
