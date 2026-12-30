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
 p.on('dialog',lambda d:d.accept('测试组') if d.type=='prompt' else d.accept())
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
  fc.value.set_files([fixture()]);wait('sourceBitmap25&&!busy');p.wait_for_timeout(280)
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 go()
 photo()
 import re
 ids=list(set(re.findall("action75\\('([^']+)'\\)",(root/'toolbar75.js').read_text())))
 assert ev("ids=>ids.every(id=>document.getElementById(id)?.tagName==='BUTTON')",ids)
 print('Original button targets',sorted(ids))
 assert ev("Array.from(document.querySelectorAll('#dock32 button')).filter(e=>e.offsetWidth>0).map(e=>e.id)")==['cat75_'+str(i) for i in range(9)]
 count=0
 for i in range(9):
  click('cat75_'+str(i))
  labels=ev("Array.from(document.querySelectorAll('#rail75 button')).map(b=>typeof b.onclick==='function'&&b.innerText)")
  assert labels and all(labels)
  print(i,labels);count+=len(labels)
  click('cat75_'+str(i))
 print('HANDLERS',count)
 for k in range(6):
  click('cat75_1');click('cmd75_1_'+str(k));p.wait_for_timeout(180)
  print('edit',k,ev("document.body.dataset.editPane"))
  assert ev("document.body.dataset.editPane")==['basic','color','curve','hsl','wheel','node'][k]
 ev("toggle75()");assert not p.locator('#cat75_1').is_visible() and p.locator('#goLooks35').is_visible()
 ev("toggle75()");assert p.locator('#cat75_1').is_visible()
 assert not errors
 print('PASS target, handler registration, 6 tabs and toolbar fallback')
