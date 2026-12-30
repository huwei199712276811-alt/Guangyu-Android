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
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 p.set_default_timeout(5500)
 p.add_init_script('window.screenLogs=[];window.StudioScreen={immersive:x=>screenLogs.push(x)}')
 go()
 def shot(k):
  p.wait_for_timeout(250)
  p.screenshot(path='build/'+k+'.png')
 def collapsed():return ev("document.body.dataset.drawer61==='closed'")
 def rect(k):return p.locator('#'+k).bounding_box()
 def swipe(x,y,X,Y):
  s=p.context.new_cdp_session(p)
  for i in range(10):
   s.send('Input.dispatchTouchEvent',{'type':'touchMove' if i else 'touchStart','touchPoints':[{'x':x+(X-x)*i/9,'y':y+(Y-y)*i/9}]})
   p.wait_for_timeout(23)
  s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});s.detach()
  p.wait_for_timeout(350)
 with p.expect_file_chooser() as f:click('homePhoto')
 f.value.set_files([]);assert ev("document.body.dataset.tab23==='home'")
 with p.expect_file_chooser() as f:click('homePhoto')
 f.value.set_files(str(root/'sample.jpg'));wait('sourceBitmap25&&!busy')
 assert collapsed()
 shot('entry')
 for w,h in [(320,620),(390,844),(430,930),(740,360),(360,740)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(340)
  d=rect('dock32');r=rect('stage')
  print('canvas',w,h,r,'dock',d)
  assert abs(r['width']-w)<2 and abs(r['y'])<2 and r['height']>=h-76 and abs(d['y']+d['height']-h)<2
  assert rect('quickExport')['x']+rect('quickExport')['width']<=w
  click('goedit');assert not collapsed() and rect('fine34')['width']>60
  click('fold61');assert collapsed()
 click('fit61');p.wait_for_timeout(310);assert ev('!view25.fitMode');shot('filled')
 click('fit61');assert ev('view25.fitMode')
 click('full32');p.wait_for_timeout(450);print('full',rect('stage'));shot('full')
 assert not rect('dock32') and not rect('quickExport') and rect('stage')['height']>=739
 p.touchscreen.tap(179,355);p.wait_for_timeout(460)
 assert ev("screenLogs.join(',')==='true,false'") and collapsed()
 swipe(308,706,43,704)
 print('swipe',ev("$('dock32').scrollLeft"));assert ev("$('dock32').scrollLeft>90")
 click('switch58');p.locator('#keys58 button').nth(1).click();shot('bw')
 assert ev("!$('pane58').hidden")
 click('switch58');assert ev("$('bar58').hidden")
 click('scope40');assert ev("!$('strip47').hidden");click('scope40')
 click('tone61');shot('curve');print('curve pane',ev('document.body.dataset.editPane'))
 assert not collapsed() and ev("document.body.dataset.editPane!=='basic'")
 assert ev('back31()') and collapsed()
 swipe(45,707,320,707)
 click('goedit');shot('tone')
 assert rect('fine34')
 click('goedit');assert collapsed()
 click('goLooks35');shot('looks')
 assert rect('strength35') and rect('strength35')['y']<rect('dock32')['y']
 click('goLooks35');assert collapsed()
 click('gofilm');shot('film');click('gomask');shot('mask');click('golayers');shot('layers')
 click('fold61');assert collapsed()
 click('quickExport');wait("document.body.dataset.tab23==='export'");assert ev('back31()')
 click('exit34');assert ev("document.body.dataset.tab23==='home'")
 click('demo32');assert collapsed()
 click('exit34');photo();assert collapsed() and ev('pairs.length===2')
 click('albumBtn34');p.locator('#agrid34 button').nth(1).click();wait('active===1 && sourceBitmap25&&!busy');assert collapsed()
 assert not errors,errors
 print('PASS picker, layout, tools, swipe, channels, full, export back, album')
