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
 go()
 im=Image.new('RGB',(1400,900),(30,160,80))
 im.paste((225,70,40),(700,0,1400,900))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='split.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev("$('zoom10025').click()");p.wait_for_timeout(700)
 click('layers40');p.locator('#list40 .active40 .slot43').click();click('white43');p.wait_for_timeout(550)
 click('pan43');p.wait_for_timeout(800)
 y=ev("""async()=>{
 const stage=$('stage'),b=stage.getBoundingClientRect(),y=b.y+b.height/2;
 const fire=(type,pointerId,x)=>stage.dispatchEvent(new PointerEvent(type,{pointerId,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}));
 const frame=()=>new Promise(ok=>requestAnimationFrame(()=>ok()));
 for(let i=1;i<4;i++){fire('pointerdown',i,170);fire('pointermove',i,210);await frame();if(i<3){fire('pointerup',i,210);await frame()}}
 window.liftTest=()=>fire('pointerup',3,210);
 return Math.round(y)
 }""")
 print('pressed',ev("[view25.panX,view25.panY,$('afterLayer').style.transform,document.querySelector('.motion63').style.visibility]"))
 def colors():
  img=Image.open(io.BytesIO(p.screenshot(scale='css')))
  return [img.getpixel((x,y)) for x in (35,180,335)]
 before=colors();print('held',before)
 ev('liftTest()');p.wait_for_timeout(800)
 after=colors();print('done',after)
 print('settled',ev("[view25.panX,view25.panY,viewportIsHQ46(),$('afterLayer').style.transform,Array.from($('tools43').children).map(t=>t.id)]"))
 print('location',y)
 p.locator('#tools43 button').filter(has_text='橡皮擦').first.click()
 p.touchscreen.tap(180,y);p.wait_for_timeout(550)
 print('stroke',ev("JSON.stringify(maskDebug29().mask.strokes.at(-1))")[:320])
 assert ev('viewportIsHQ46()&&view25.panX===120&&view25.panY===0')
 assert not errors
 assert all(max(abs(x-y) for x,y in zip(t,u))<=4 for t,u in zip(before,after))
 assert before[0]==before[1] and before[2][0]-before[0][0]>50
 assert ev("maskDebug29().mask.strokes.at(-1).points[0].join()==='580,450'&&$('afterLayer').style.transform==='none'")
 print('PASS 3 rapid pans, exposed strip sample, HQ and brush coordinates')
