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
 def click(k):
  links={'goLooks35': (2, 0)}
  if k in links and p.locator('#cat75_8').is_visible():
   group,cmd=links[k]
   p.locator(f'#cat75_{group}').click()
   p.locator(f'#cmd75_{group}_{cmd}').click()
  else:p.locator('#'+k).click()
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
 im=Image.effect_mandelbrot((1440,960),(-2,-1,1,1),30).convert('RGB').resize((5760,3840))
 buf=io.BytesIO();im.save(buf,'JPEG',quality=93)
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='stress.jpg',mimeType='image/jpeg',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev("$('zoom10025').click()");p.wait_for_timeout(700)
 click('layers40');p.locator('#list40 .active40 .slot43').click();click('white43');p.wait_for_timeout(800)
 click('erase43')
 box=p.locator('#stage').bounding_box()
 y=box['y']+box['height']*.5
 p.touchscreen.tap(134,y);p.wait_for_timeout(500)
 ev("$('copyLayer28').click()");ready()
 print('start',ev("layerState28().layers.map(l=>Object.values(l.masks29||{}).map(m=>[m.mid31,m.strokes.length,m.inverted]))"))
 ev("""()=>{
 window.maskItems=()=>layerState28().layers.map(l=>Object.values(l.masks29||{})[0]);
 window.origMask=JSON.stringify(maskItems()[1]);
 if(maskItems()[1].mid31===maskItems()[2].mid31)throw Error('mask identity');
 $('maskInvert29').click()
 }""")
 p.wait_for_timeout(500)
 assert ev("maskItems()[2].inverted&&!maskItems()[1].inverted&&origMask===JSON.stringify(maskItems()[1])")
 if not p.locator("#paint43").is_visible():
  click("layers40");p.locator("#list40 .active40 .slot43").click();p.wait_for_timeout(600)
 click('paint43');p.touchscreen.tap(215,y);p.wait_for_timeout(650)
 assert ev("maskItems()[2].strokes.length===2&&origMask===JSON.stringify(maskItems()[1])")
 for op,n in [('undo',1),('redo',2)]:
  ev("$('"+op+"').click()");ready()
  assert ev("origMask===JSON.stringify(maskItems()[1])&&maskItems()[2].strokes.length==="+str(n))
 print('after',ev("maskItems().map(m=>m&&[m.strokes.length,m.inverted])"))
 print('stats',ev("layerPerf64"))
 assert not errors and ev("!layerPerf64.fallback&&viewportIsHQ46()&&view25.scale===1")
 print('PASS independent mask on copied LUT, inversion and drawing, undo/redo, 22MP HQ')
