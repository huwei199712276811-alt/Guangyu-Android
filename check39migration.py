from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,zipfile,tempfile
root=Path(__file__).resolve().parent
apk=zipfile.ZipFile(root/'build/LUT-Studio-3.3.3.apk')
def asset(r):
 f=r.request.url.split('.invalid/')[-1]
 data=apk.read('assets/'+f)
 if apk==newapk:assert data==(root/'assets'/f).read_bytes()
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
 def snap(k):p.screenshot(path=str(root/'tests'/('39'+k+'.png')))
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
 newapk=apk
 apk=zipfile.ZipFile(os.environ.get('PREVIOUS_APK','../input322/LUT-Studio-3.2.2-Fixed.apk'))
 go();photo();click('direct38');waitAI();setlevel(0,83);setlevel(1,25);click('grade36');ready()
 old=output()
 with tempfile.TemporaryDirectory() as tmp:
  with p.expect_download() as d:ev("$('backup').click()")
  path=Path(tmp)/'previous.lutproject';d.value.save_as(path)
  apk=newapk;go()
  p.locator('#projectImport').set_input_files(str(path))
  wait('sourceBitmap25&&!busy&&layerState28().layers?.some(l=>l.portrait38)')
  ready();print('restored',stats())
  assert stats()[0][1]==[83,25,0,0,0]
  ev("document.querySelector('[data-tab=edit]').click()");new=output()
  assert len(old)==len(new)==2
  for a,b in zip(old,new):
   print('previous vs 3.3.3',a.shape,'max delta',np.abs(a-b).max());assert np.array_equal(a,b)
  click('goedit');click('direct38');waitAI();group(2);setlevel(0,13);click('grade36');ready()
  assert len(stats())==1 and stats()[0][1]==[83,25,0,0,0] and stats()[0][2][4]==13
  assert not errors,errors
  print('old layer + new control, no duplication PASS')
