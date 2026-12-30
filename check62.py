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
 p.set_default_timeout(8500)
 go()
 im=Image.new('RGB',(1024,640),(18,98,190));im.paste((244,218,145),(512,0,1024,640));im.paste((18,98,190),(750,100,760,120))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='edge.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy');p.wait_for_timeout(480)
 print('start',ev('[status62(),document.body.dataset,sourceWidth25]'))
 click('badge62');assert ev("!$('strip47').hidden");click('badge62')
 click('channel62');assert ev("!$('bar58').hidden");click('channel62')
 print('add',ev("()=>{let n=performance.now(),a=layerState28().revision;$('addGrade28').click();return [layerState28().revision-a,performance.now()-n]}"))
 ready();click('gomask')
 def stage(u=.25,v=.5):
  r=p.locator('#stage').bounding_box()
  return r['x']+r['width']*u,r['y']+r['height']*v
 def tap(u,v):p.touchscreen.tap(*stage(u,v))
 def nodes(n):wait('()=>maskDebug29().mask?.nodes31?.length==='+str(n))
 p.wait_for_timeout(260);p.screenshot(path='build/tools.png')
 click('wand31');p.wait_for_timeout(250);tap(.25,.5);nodes(1)
 print('wand',ev("()=>{let m=maskDebug29().mask;return [m.nodes31[0].kind,m.nodes31[0].data62.length,document.body.dataset]}"))
 assert ev("()=>{const a=new Uint32Array(Uint8Array.from(atob(maskDebug29().mask.nodes31[0].data62),x=>x.charCodeAt(0)).buffer);return a.length===1280&&a[0]===0&&a[1]===512&&a.at(-1)===1024*639+512}")
 click('reverse62');assert ev('maskDebug29().mask.inverted')
 click('layers40');p.screenshot(path='build/sides.png');click('inv62');assert ev('!maskDebug29().mask.inverted')
 if ev("!$('panel40').hidden"):click('layers40')
 click('poly31');p.wait_for_timeout(210)
 for u,v in [(.31,.47),(.54,.45),(.51,.59)]:tap(u,v)
 before=ev('view25.scale')
 def pinch():
  ev("""()=>{const stage=$('stage'),b=stage.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   const fire=(type,pointerId,d)=>stage.dispatchEvent(new PointerEvent(type,{pointerId,pointerType:'touch',clientX:x+d,clientY:y,bubbles:true,cancelable:true}));
   fire('pointerdown',10,-32);fire('pointerdown',11,32);fire('pointermove',10,-47);fire('pointermove',11,47);fire('pointerup',10,-47);fire('pointerup',11,47)
  }""")
  p.wait_for_timeout(280)
 pinch();assert ev('view25.scale')>before
 click('close31');nodes(2)
 assert ev('maskDebug29().mask.nodes31[1].pts.length===3')
 ev("$('zoomFit25').click()");p.wait_for_timeout(250);click('vertices62')
 p.mouse.move(*stage(.31,.47));p.mouse.down();p.mouse.move(*stage(.36,.44),steps=6);p.mouse.up()
 click('close31');nodes(2)
 click('lasso31');p.mouse.move(*stage(.6,.5));p.mouse.down()
 for u,v in [(.7,.51),(.74,.61),(.62,.65)]:p.mouse.move(*stage(u,v),steps=9)
 p.mouse.up();nodes(3)
 click('reverse62')
 click('layers40');p.locator('#list40 .active40 .slot43').click();ready()
 p.mouse.move(*stage(.31,.47));p.mouse.down();p.mouse.move(*stage(.46,.53),steps=16);p.mouse.up()
 wait('maskDebug29().mask.strokes.length===1')
 pinch();assert ev('maskDebug29().mask.strokes.length===1')
 zoom=ev('view25.scale')
 print('before',ev('[status62(),maskDebug29().mask.inverted,document.body.dataset]'))
 wait("()=>status62().saved&&!status62().dirty")
 ev('window.saveSession62()')
 print('flushed',ev('status62()'))
 def state():return ev("()=>[sourceWidth25,sourceHeight25,layerState28().selected,maskDebug29().mask?.nodes31?.map(g=>g.kind),maskDebug29().mask?.strokes.length,maskDebug29().mask?.inverted,document.body.dataset.tool32,document.body.classList.contains('brushMode43')]")
 old=state();print('state',old)
 p.reload();wait("window.init31&&!status62().loading");p.wait_for_timeout(520)
 print('after',ev('status62()'),state());assert old==state()
 assert abs(ev('view25.scale')-zoom)<.01,(ev('view25.scale'),zoom)
 with tempfile.TemporaryDirectory() as tmp:
  with p.expect_download() as d:ev("$('backup').click()")
  path=Path(tmp)/'roundtrip.lutproject';d.value.save_as(path)
  p.locator('#projectImport').set_input_files(str(path))
  p.wait_for_timeout(850)
  assert state()[:6]==old[:6]
  print("roundtrip",ev("$('toast')?.textContent"),state())
 assert not errors
 print('PASS recovery after reload, layer, photo, wand, vertex, lasso, inversion, brush')
