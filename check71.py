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
  links={'dock71': (7, 4)}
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
 im=Image.new('RGB',(1400,900),(168,148,125))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='edge.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 p.wait_for_timeout(620);p.screenshot(path='build/beg71.png')
 print(ev("[$('dock71').getBoundingClientRect(),$('dock71').outerHTML.slice(0,95)]"))
 click('dock71');wait("!$('tray71').classList.contains('work71')")
 def sample(name,rgb):
  data=io.BytesIO();Image.new('RGBA',(275,275),rgb).save(data,'PNG')
  return dict(name=name,mimeType='image/png',buffer=data.getvalue())
 with p.expect_file_chooser() as fc:click('add71')
 fc.value.set_files([sample('blue.png',(5,5,244,180)),sample('gray.png',(135,135,135,255))])
 p.wait_for_timeout(640);print(ev("[$('msg71').textContent,$('count71').textContent]"))
 p.screenshot(path='build/tray.png')
 wait("document.querySelectorAll('#strip71 button').length===2",timeout=3500)
 click('favorite71');click('stars71');click('all71')
 p.select_option('#place71','grid');click('warm71');click('insert71');p.wait_for_timeout(550)
 print(ev("[$('msg71').textContent,layerState28().layers?.map(x=>[x.name,x.paste69?.geo71])]"))
 ready()
 assert ev("layerState28().layers.length===3")
 assert ev("layerState28().layers.at(-1).paste69.geo71.gain[0]>1")
 ev("$('wideWarp71').click()");p.wait_for_timeout(500)
 print(ev("[$('warpDialog71').open,$('tip71').textContent]"))
 p.screenshot(path='build/warp.png')
 assert not errors
 click('exit71')
 for op,n in [('undo',1),('redo',3)]:
  ev("document.getElementById('"+op+"').click()");p.wait_for_timeout(450)
  print(op,ev("layerState28().layers?.length"));assert ev("layerState28().layers?.length")==n
 ready()
 click('layers40');p.wait_for_timeout(250);p.screenshot(path='build/layer71.png')
 click('transform71');click('corners71')
 def drag(x,y,X,Y):
  r=p.locator('#stage71').bounding_box()
  def move(a,b):p.mouse.move(r['x']+a*r['width']/680,r['y']+b*r['height']/550,steps=5)
  move(x,y);p.mouse.down();move(X,Y);p.mouse.up()
 drag(340,123,395,150)
 click('plane71');drag(101,36,158,70);click('free71');click('corners71');drag(340,123,395,150);click('auto71')
 ev("$('amount71').value=80;$('amount71').dispatchEvent(new Event('input'))")
 click('apply71');ready()
 geo=ev("layerState28().layers.at(-1).paste69.geo71");print('geo',geo)
 assert geo['dst'][0][0]>790 and geo['src'][0][0]>.09 and geo['amount']==80
 for op in ['undo','redo']:
  ev("document.getElementById('"+op+"').click()");ready()
  assert (ev("layerState28().layers.at(-1).paste69.geo71")==geo)==(op=='redo')
 saved=ev("async()=>{const q=await unpackProject(packProject(getRecord()));return q.stack28.at(-1).paste69.geo71}")
 assert saved==geo
 click('quickExport');click('png33')
 with p.expect_download(timeout=35000) as d:click('imageExport')
 out=Image.open(d.value.path()).convert('RGB');print(out.size,[out.getpixel((x,420)) for x in (511,512,719,928,1023,1024)])
 assert out.size==(1400,900)
 assert out.getpixel((511,420))==out.getpixel((512,420)) and out.getpixel((512,420))[2]>190
 assert out.getpixel((719,420))==(168,148,125)
 a=out.getpixel((1023,420));assert a==out.getpixel((1024,420)) and a[0]>a[1]>a[2] and a[0]<159
 p.wait_for_timeout(850);go();p.wait_for_timeout(950)
 print('reload',ev("!!sourceBitmap25"))
 wait("!status62().loading");assert ev("layerState28().layers?.at(-1)?.paste69?.geo71")==geo
 if not ev("!!sourceBitmap25"):photo()
 p.wait_for_timeout(650)
 click('dock71');click('stars71')
 wait("document.querySelectorAll('#strip71 button').length===2",timeout=4500)
 click('all71');click('remove71');wait("document.querySelectorAll('#strip71 button').length===0",timeout=3500)
 click('recent71');assert ev("document.querySelectorAll('#strip71 button').length===2")
 assert not errors
 print('PASS import, favourites, grid, one-step history, two warp planes, white balance, project, full PNG, reload')
