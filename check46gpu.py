from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,zipfile,tempfile
root=Path(__file__).resolve().parent
old=os.getenv('BASE46')
apk=zipfile.ZipFile('../out/LUT-Studio-2.9.5.apk') if old else None if os.getenv('DEV46') else zipfile.ZipFile(root/'build/LUT-Studio-3.3.3.apk')
def asset(r):
 f=r.request.url.split('.invalid/')[-1]
 data=apk.read('assets/'+f) if apk else (root/'assets'/f).read_bytes()
 if not old:assert data==(root/'assets'/f).read_bytes()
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
 p.set_default_timeout(40000)
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',e,e.stack[:300])))
 p.on('console',lambda e:print('warning',e.text[:180]) if e.type in ['warning','error'] else None)
 p.on('dialog',lambda d:d.accept())
 p.route('https://local.lut.invalid/**',asset)
 ev=p.evaluate;wait=p.wait_for_function
 def click(k):p.locator('#'+k).click()
 def snap(k):p.screenshot(path=str(root/'tests'/('46'+k+'.png')))
 def ready():
  wait('()=>{const s=layerState28();return !busy&&s.ready===s.revision&&s.ready>0}');p.wait_for_timeout(210)
 def go():
  p.goto('https://local.lut.invalid/index.html');wait('window.init31&&!busy')
 def photo():
  with p.expect_file_chooser() as fc:click('batch34')
  fc.value.set_files([fixture(),dict(name='two.png',mimeType='image/png',buffer=secondary.getvalue())]);wait('sourceBitmap25&&!busy');p.wait_for_timeout(280)
 def waitAI():
  wait("$('person36').open&&!$('tools36').hidden&&!$('person36').classList.contains('working38')",timeout=40000)
  print('status',ev("$('note36').textContent"))
 def setlevel(i,value):
  p.locator('#items38 button').nth(i).click()
  ev("(v)=>{const el=$('level38');el.value=v;el.dispatchEvent(new Event('input'))}",value)
 def tap(x,y):
  r=p.locator('#proof36').bounding_box();p.touchscreen.tap(r['x']+x*r['width'],r['y']+y*r['height']);waitAI()
 def masks():
  return ev("""()=>{const a=layerState28().layers.at(-1),m=a.masks29[a.onlyAsset36].import30,d=atob(m.gray);return [[.32,.61],[.59,.73]].map(([x,y])=>d.charCodeAt(Math.floor(x*m.w)+m.w*Math.floor(y*m.h)))}""")
 def output():
  click('quickExport');click('many35');click('all35');click('accept35');click('png33')
  with p.expect_download(timeout=60000) as d:click('imageExport')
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
 def setval(i,v):
  ev('([i,v])=>{let a=$("s43_"+i);a.value=v;a.oninput();a.onchange()}',[i,v])
 def state():
  return ev("""()=>{const m=maskDebug29().mask;return [maskDebug29().target,document.body.classList.contains('brushMode43'),document.querySelector('#tools43 [aria-pressed=true]')?.id,$('view43').textContent,layerState28().selected,m?.strokes.length,m?.defaultValue,m?.inverted,m?.enabled]}""")
 def slot():p.locator('.active40 .slot43').click()
 def mark(u=.5,v=.5,end=None):
  b=p.locator('#stage').bounding_box();x=b['x']+b['width']*u;y=b['y']+b['height']*v
  p.mouse.move(x,y);p.mouse.down()
  if end:p.mouse.move(b['x']+b['width']*end[0],b['y']+b['height']*end[1],steps=12)
  p.mouse.up();p.wait_for_timeout(260)
 def tap(x,y,force=None):
  # Fit centered 1024 x 640 source into stage
  r=p.locator('#stage').bounding_box()
  k=min(r['width']/1024,r['height']/640)
  u=r['x']+r['width']/2+(x-512)*k;v=r['y']+r['height']/2+(y-320)*k
  if force is None:p.touchscreen.tap(u,v)
  else:
   dev=p.context.new_cdp_session(p)
   for name in ['mousePressed','mouseReleased']:
    dev.send('Input.dispatchMouseEvent',dict(type=name,button='left',buttons=int(name=='mousePressed'),clickCount=1,x=u,y=v,pointerType='pen',force=force if name=='mousePressed' else 0))
   dev.detach()
  p.wait_for_timeout(270)
 def emit():
  click('done43');click('layers40')
  click('quickExport');click('png33')
  with p.expect_download(timeout=40000) as d:click('imageExport')
  im=np.asarray(Image.open(io.BytesIO(d.value.path().read_bytes())).convert('RGB'))
  assert im.shape==(640,1024,3)
  return im
 if os.getenv('NOGPU'):p.add_init_script("const get46=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get46.call(this,type,...args)}")
 go()
 ev("()=>{let draw=window.drawSpatial29;window.screenRedraws46=0;window.drawSpatial29=(...a)=>{screenRedraws46++;return draw(...a)}}")
 im=Image.new('RGB',(1024,640),(18,98,190));im.paste((244,218,145),(512,0,1024,640))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='edge.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy');p.wait_for_timeout(500)
 ev("()=>{$('addSolid30').click();$('solidHex30').value='#ff0000';$('solidHex30').dispatchEvent(new Event('input'));$('solidHex30').dispatchEvent(new Event('change'))}")
 ready();click('layers40');slot();click('black43');ready()
 setval(0,86);setval(1,90);setval(2,70);setval(3,80)
 p.wait_for_timeout(650)
 print(ev('[window.previewStats46,$("engine").innerText,window.viewportIsHQ46?.(),$("after").width,$("after").height]'))
 print('bounds',ev("['panel43','s43_0','s43_1','view43'].map(k=>[$(k).getBoundingClientRect().left,$(k).getBoundingClientRect().right])"))
 r=p.locator('#stage').bounding_box();x=r['x']+r['width']*.18;y=r['y']+r['height']*.5
 p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(280)
 import time,math
 redraws=ev('screenRedraws46')
 t=time.perf_counter()
 for j in range(36):p.mouse.move(x+j*r['width']*.018,y+28*math.sin(j*.18))
 p.wait_for_timeout(150)
 print('36 moves with settle',round(time.perf_counter()-t,3))
 print(ev('[window.previewStats46,$("engine").innerText,window.viewportIsHQ46?.(),$("after").width,$("after").height]'))
 print('full redraws during moves',ev('screenRedraws46')-redraws)
 def shot():return np.asarray(Image.open(io.BytesIO(p.locator('#after').screenshot())).convert('RGB')).astype('int16')
 import base64
 def pixels():return np.asarray(Image.open(io.BytesIO(base64.b64decode(ev("$('after').toDataURL().split(',')[1]")))).convert('RGB')).astype('int16')
 live=pixels();snap('drag');p.mouse.up();p.wait_for_timeout(650);final=pixels()
 print('drag/committed diff',np.abs(final-live).max(),np.mean(np.abs(final-live)),np.count_nonzero(np.abs(final-live)>2))
 print('ink',np.count_nonzero(final[:,:,0]>248))
 if old:print('done');exit()
 print("cache",ev("window.layerPerf64"));assert ev("layerPerf64.worker&&layerPerf64.fallback===0&&layerPerf64.dirtySkipped>0")
 print('stats',ev('window.previewStats46'))
 assert ev('previewStats46.partialFrames>5')
 if os.getenv('NOGPU'):assert ev('!previewStats46.gpuFrames')
 else:assert ev('previewStats46.gpuFrames>0')
 assert np.mean(np.abs(final-live))<.6
 assert not errors
 print('PASS')
