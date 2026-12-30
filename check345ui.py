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
 import json
 report=root/'tests/345'; prefix=os.environ.get('TAG','new')
 p.emulate_media(color_scheme=os.environ.get('THEME','dark'))
 p.add_init_script("Date.prototype.getHours=()=>12;Date.prototype.getMinutes=()=>0")
 def shot(k):p.wait_for_timeout(440);p.screenshot(path=str(report/(prefix+'-'+k+'.png')),scale='css')
 go();shot('home')
 if ev("!!$('env345')"):click("env345");shot('settings');click('done345')
 with p.expect_file_chooser() as fc:click('batch34')
 data=io.BytesIO();im=Image.open('sample.jpg');im.thumbnail((1080,900));im.save(data,'PNG')
 fc.value.set_files([dict(name='sample.png',mimeType='image/png',buffer=data.getvalue())])
 wait('sourceBitmap25&&!busy');p.wait_for_timeout(1400);shot("editor")
 click('cat75_1');shot('tools');click('cmd75_1_8');shot('grade')
 r=p.locator('#fine34').bounding_box()
 p.mouse.move(r['x']+r['width']*.67,r['y']+r['height']/2);p.mouse.down();shot('pressed')
 print('live',ev("[$('fine34').value,$('val34').textContent,$('hint345')?.textContent]"))
 p.mouse.up();p.wait_for_timeout(800);assert ev("!$('hint345')")
 click('layers40');shot('layer');click('layers40')
 menu=[]
 for i in range(9):
  ev('i=>document.getElementById("cat75_"+i).click()',i)
  row=ev("""i=>({title:$('cat75_'+i).title,items:[...$('rail75').children].map(b=>[b.id,b.textContent,typeof b.onclick])})""",i)
  assert row['items'] and all(a[2]=='function' for a in row['items'])
  menu.append(row)
  ev('i=>document.getElementById("cat75_"+i).click()',i)
 (report/(prefix+'-commands.json')).write_text(json.dumps(menu,ensure_ascii=False,indent=1))
 print('menus',len(menu),sum(len(a['items']) for a in menu))
 click('cat75_6');click('cmd75_6_1');wait("$('node69').open");shot('node');click('exit69')
 p.set_viewport_size(dict(width=800,height=390));shot('wide')
 assert not errors,errors
 print('PASS',prefix)
