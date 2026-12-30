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
 photo();p.wait_for_timeout(300);p.set_default_timeout(30000)
 def cmd(i,j):
  i,j=(4,j+13) if i==1 else ({0:0,2:4,3:1,4:3,5:7}[i],j)
  click('cat75_'+str(i));click('cmd75_'+str(i)+'_'+str(j));p.wait_for_timeout(180)
 print(ev("Array.from(document.querySelectorAll('.cat75')).map(b=>[b.title,b.offsetWidth,b.offsetLeft])"))
 click('cat75_1');p.screenshot(path='build/ui.png');click('cat75_1')
 cmd(0,1);wait("$('warpDialog71').open");click('flipX75');click('exact75');p.locator('.values75 button[type=submit]').click();click('exit71')
 assert not ev("layerState28().layers?.some(x=>x.paste69)")
 cmd(0,2);p.locator('.values75 button[type=submit]').click();click('flipY75');click('apply71');ready()
 assert ev("layerState28().layers.at(-1).paste69.geo71.flipY")
 cmd(4,3);ready();cmd(4,1);click('ops75 button:first-child');click('ops75 button:nth-child(2)');click('rows75 .group75');assert ev("document.querySelectorAll('.row75').length===0");click('rows75 .group75');click('exit72')
 cmd(2,11);ready();assert ev("layerState28().layers.at(-1).clip75")
 cmd(2,0);ready();r=p.locator('#stage').bounding_box();p.touchscreen.tap(175,r['y']+r['height']/2);p.wait_for_timeout(350)
 cmd(1,7);p.locator('.values75 button[type=submit]').click();ready()
 assert ev("maskDebug29().mask.grow75===5")
 cmd(2,9);p.locator('.values75 input').first.fill('12');p.locator('.values75 button[type=submit]').click();ready()
 assert ev("maskDebug29().mask.offset75[0]===12")
 cmd(2,1);p.touchscreen.tap(170,r['y']+r['height']/2);p.wait_for_timeout(350)
 assert ev('maskDebug29().mask.strokes.length===2')
 saved=ev('''async()=>{const r=await unpackProject(packProject(getRecord()));const l=r.stack28.at(-1),m=Object.values(l.masks29)[0];return [l.clip75,l.group75,m.offset75,m.grow75,m.strokes.length,r.stack28.at(-2).paste69.geo71.flipY]}''')
 print('REOPEN',saved)
 assert saved==[True,'测试组',[12,0],5,2,True]
 ev('window.trim75();renderImage()');ready()
 p.set_viewport_size({'width':740,'height':360});p.wait_for_timeout(300)
 click('cat75_4');p.screenshot(path='build/land.png');click('cat75_4')
 p.set_viewport_size({'width':360,'height':740});p.wait_for_timeout(300)
 cmd(3,3);ready();assert ev("document.body.dataset.editPane==='hsl'")
 cmd(1,0);p.wait_for_timeout(250);p.screenshot(path='build/sel.png')
 cmd(5,4);wait("!!document.querySelector('dialog[open]')")
 assert not errors,errors
 print('PASS')
