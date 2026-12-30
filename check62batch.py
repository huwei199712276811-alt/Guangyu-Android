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
 go();photo()
 click('albumBtn34');p.locator('#agrid34 button').nth(1).click();wait('active===1 && sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev("()=>{const v=$('strength35');v.value='68';v.dispatchEvent(new Event('input'));v.dispatchEvent(new Event('change'))}")
 ready()
 def data():
  return ev("""()=>{const m=layerState28(),l=m.layers.at(-1);return [src.map(f=>[f.size,f.type]),active,sourceWidth25,sourceHeight25,l.id,l.base.name,l.base.data.length,l.base.data[1835],l.opacity]}""")
 s=data();print("before",s)
 ev('window.saveSession62()');wait('()=>!status62().dirty&&status62().media>=3')
 p.reload();wait("window.init31&&!status62().loading&&sourceBitmap25");ready()
 print("after",data());assert s==data() and data()[-1]==68
 assert ev("document.body.classList.contains('looks35')")
 click('exit34');click('forget62');wait("()=>!status62().saved")
 p.reload();wait("window.init31&&!status62().loading");assert ev('!sourceBitmap25&&!src.length')
 assert not errors;print('PASS two source files, second photo, LUT values, opacity, filter workspace, clear draft')
