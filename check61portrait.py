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
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 from testbridge import attach
 attach(p)
 go();photo()
 def stageh():return p.locator('#stage38').bounding_box()['height']
 click('direct38');waitAI();p.wait_for_timeout(275)
 assert ev("$('person36').open")
 small=stageh();click('wide61');p.wait_for_timeout(300);large=stageh()
 print('portrait canvas heights',small,large);assert large>small+140
 p.screenshot(path='build/portraitWide.png')
 assert ev('back31()') and ev("$('person36').open&&!$('tools36').hidden")
 click('count48');click('mode57');click('collapse48')
 click('parts38');waitAI()
 p.screenshot(path='build/portraitParts.png')
 print(ev("""()=>[...document.querySelectorAll("#person36,#stage38,#tools36,#parts36,#info48")].map(a=>[a.id,a.clientWidth,a.scrollWidth,a.getBoundingClientRect().right])"""))
 for w in [320,390,430,360]:
  p.set_viewport_size({"width":w,"height":740});p.wait_for_timeout(250)
  assert ev("""()=>["stage38","info48","tools36","footAI36"].every(k=>$(k).getBoundingClientRect().right<=window.innerWidth+1)""")
 assert ev("$('parts36').scrollWidth>$('parts36').clientWidth")
 assert ev("$('info48').scrollWidth<=$('info48').clientWidth+1")
 p.locator('#parts36 button').last.click();waitAI();assert ev("$('parts36').scrollLeft>0")
 p.set_viewport_size({'width':740,'height':360});p.wait_for_timeout(350)
 assert ev("$('tools36').clientWidth>280 && $('stage38').clientWidth>280")
 click('wide61');p.wait_for_timeout(200);assert ev("$('stage38').clientWidth>680");click('wide61')
 click('wide61');click('wide61');assert not errors,errors
 print('PASS portrait expand, restore, selection scroll')
