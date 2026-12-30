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
  links={'switch58': (0, 14), 'goLooks35': (2, 0)}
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
 im=Image.new('RGB',(5760,3840),(173,53,110))
 im.paste((45,240,95),(2880,0,5760,3840))
 buf=io.BytesIO();im.save(buf,'JPEG',quality=91)
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='channels.jpg',mimeType='image/jpeg',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev("$('copyLayer28').click();$('copyLayer28').click()");ready()
 ev("""async()=>{
 $('zoom10025').click();
 await new Promise(ok=>setTimeout(ok,500));
 const el=$('stage'),b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 const send=(type,pointerId,d)=>el.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId,clientX:x+d,clientY:y,cancelable:true,bubbles:true}));
 send('pointerdown',51,-100);send('pointerdown',52,100);
 send('pointermove',51,-28);send('pointermove',52,28);
 await new Promise(ok=>requestAnimationFrame(ok));
 send('pointerup',51,-28);send('pointerup',52,28)
 }""");p.wait_for_timeout(1000)
 click('switch58');p.locator('#keys58 button').nth(2).click()
 wait("!$('pane58').hidden")
 p.wait_for_timeout(560)
 print('start',ev("[view25.scale,layerState28().layers.length,$('pane58').width]"))
 y=ev("""async()=>{
 const el=$('stage'),b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 const send=(type,pointerId,d)=>el.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId,clientX:x+d,clientY:y,cancelable:true,bubbles:true}));
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 send('pointerdown',71,-112);send('pointerdown',72,112);
 for(let l=1;l<=6;l++){send('pointermove',71,-112+l*12);send('pointermove',72,112-l*12);await frame()}
 await frame();
 window.release65=()=>new Promise(res=>{const start=performance.now();send('pointerup',71,-40);send('pointerup',72,40);
 function check(){if(viewportIsHQ46())res(Math.round(performance.now()-start));else requestAnimationFrame(check)}requestAnimationFrame(check)});
 return Math.floor(y)
 }""")
 def samples():
  img=Image.open(io.BytesIO(p.screenshot(scale="css")))
  return [img.getpixel((x,y))[:3] for x in [37,140,211,312]]
 now=samples();print("moving",now,ev('view25.scale'))
 elapsed=ev('release65()')
 print('after',samples(),'release to HQ flag, ms',elapsed)
 assert ev("view25.scale>.099&&view25.scale<.101")
 if not os.getenv('OLD'):
  assert all(max(t)-min(t)<3 and max(t)>10 for t in now)
  assert all(max(t)-min(t)<3 and max(t)>10 for t in samples())
  assert not errors
  print('PASS 28% to 10%, R channel including newly uncovered edges')
