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
 p.add_init_script("window.hh=0;Date.prototype.getHours=()=>hh;Date.prototype.getMinutes=()=>0;window.Environment345={flags:()=>0,forecast:i=>true}")
 go()
 def skies():
  return ev("""()=>[$('sky345').style.backgroundColor,$('sky345').querySelectorAll('i.rain').length,$('sky345').querySelectorAll('i.snow').length,$('weather345').textContent]""")
 for h in [0,5,7,12,17,19]:
  ev("h=>{hh=h;theme345()}",h);v=skies();print(h,v);assert v[1:3]==[0,0]
 click('env345');p.locator('[name="season"]').select_option('winter')
 p.locator('[name="city"]').select_option('0')
 p.locator('#settings345 [name=weather]').check()
 for i,k in enumerate([0,61,63,65,71,75,95,45]):
  p.locator('[name=city]').select_option(str(i))
  ev("a=>forecast345(a[0],{city:a[0],time:Date.now(),code:a[1],wind:0})",[i,k])
  v=skies();print(k,v)
  if k==0:assert v[2]==0 and '晴' in v[3]
  if k in [61,63,65,95]:assert v[1]>0
  if k in [71,75]:assert v[2]>0
 p.locator('[name=city]').select_option('9');ev('forecast345(9,{})')
 assert skies()[1:3]==[0,0]
 p.locator('[name=base]').select_option('fixed');assert ev("$('sky345').hidden")
 p.locator('[name=base]').select_option('off');assert ev("!document.documentElement.classList.contains('g345')")
 click('done345');click('env345');p.locator('[name=base]').select_option('time')
 assert not errors
 print('PASS clock, winter sun, offline weather callback fixtures, fixed, off and restore')
