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
 (root/'build/screens').mkdir(exist_ok=True,parents=True)
 def shot(k):
  p.wait_for_timeout(550);p.screenshot(path='build/screens/'+k+'.png')
 def cmd(i,j):
  click('cat75_'+str(i));click('cmd75_'+str(i)+'_'+str(j));p.wait_for_timeout(260)
 shot('00-home');photo();shot('01-canvas')
 print(ev("""()=>['#compactHead34','#dock32','#stage','#picture','#floater32','#full32','#zoom32','#quickExport','#holdBefore','#headUndo'].map(id=>{const e=document.querySelector(id),s=getComputedStyle(e),b=e.getBoundingClientRect();return [id,b.x,b.y,b.width,b.height,s.backgroundColor]})"""))
 click('cat75_0');shot('02-tools');click('cat75_0')
 cmd(0,3);shot('03-perspective');click('exit71')
 for i in range(8,13):
  cmd(1,i)
  print(i,ev("document.querySelector('#'+document.body.dataset.editPane+' .chosen23')?.innerText?.slice(0,18)"))
  assert ev("document.querySelector('#'+document.body.dataset.editPane+' .chosen23').innerText").startswith(["曝光","对比度","高光","阴影","冷暖"][i-8])
 shot('04-color')
 cmd(2,0);shot('05-look')
 cmd(3,3);ready();cmd(3,0);shot('06-layers');click('layers40')
 cmd(6,1);wait("$('node69').open");shot('07-search');click('exit69')
 cmd(7,4);shot('08-shelf');p.keyboard.press('Escape');p.wait_for_timeout(300)
 p.set_viewport_size({'width':780,'height':380});p.wait_for_timeout(430)
 click('cat75_8');shot('09-project-landscape')
 assert not errors,errors
 print('PASS packaged web editor captures. No Android host or Pinterest account.')
