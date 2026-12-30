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
 assert os.getenv("OLD"),"set OLD to V340 assets/index.html"
 import base64
 photo();ev("$('addGrade28').click()");ready()
 click('layers40');p.locator('#list40 .active40 .slot43').click();click('white43');p.wait_for_timeout(500)
 r=p.locator('#stage').bounding_box();p.touchscreen.tap(152,r['y']+r['height']/2);p.wait_for_timeout(520)
 data=ev("""async()=>{let f=packProject(getRecord());return await new Promise((yes,no)=>{const reader=new FileReader();reader.onload=()=>yes(reader.result);reader.onerror=no;reader.readAsDataURL(f)})}""")
 print('3.4.4 bytes',len(base64.b64decode(data.split(',')[1])))
 del os.environ['OLD']
 p.goto('about:blank');go()
 out=ev("""async uri=>{const f=await (await fetch(uri)).blob();const q=await unpackProject(f);applyRecord(q);const l=q.stack28.at(-1);return [q.stack28.length,Object.values(l.masks29)[0].strokes.length,document.querySelectorAll('.cat75').length===9]}""",data)
 print('3.4.5 layers,strokes,nine',out);assert out==[2,1,True];ready()
 wait('sourceBitmap25&&!busy')
 ev("$('addGrade28').click()");ready()
 click('cat75_3');click('cmd75_3_1')
 def ids():return ev('layerState28().layers.map(l=>l.id)')
 before=ids()
 a=p.locator('.row75 span').first.bounding_box();b0=p.locator('.row75 span').last.bounding_box()
 p.mouse.move(a['x']+7,a['y']+8);p.mouse.down();p.mouse.move(b0['x']+7,b0['y']+8,steps=6);p.mouse.up();ready()
 assert ids()==[before[2],before[0],before[1]],ids()
 print('DRAG OK');click('exit72')
 ev("$('undo').click()");ready();assert ids()==before
 ev("$('redo').click()");ready();assert ids()[0]==before[2]
 print('UNDO REDO OK');assert not errors
