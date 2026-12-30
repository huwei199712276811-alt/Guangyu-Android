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
 # Deterministic 22 MP test input, independent of personal photographs.
 im=Image.effect_mandelbrot((1440,960),(-2,-1,1,1),30).convert('RGB').resize((5760,3840))
 buf=io.BytesIO();im.save(buf,'JPEG',quality=93)
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='stress.jpg',mimeType='image/jpeg',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev("$('zoom10025').click()");p.wait_for_timeout(850)
 print(ev("[sourceWidth25,sourceHeight25,view25.scale,devicePixelRatio,layerState28().layers.map(l=>[l.name,l.opacity]),preview.width,preview.height]"))
 ev("""()=>{
 const stats=window.counter63={};
 for(const name of ['showPreviewMode25','renderViewportHQ25','drawSpatial29','makeViewportData25','applyPreviewTransform25','sizePicture','renderImage','renderSwatches','getRecord']){
 const f=window[name];if(!f)continue;window[name]=function(...a){stats[name]=(stats[name]||0)+1;return f.apply(this,a)}
 }
 const old=CanvasRenderingContext2D.prototype.getImageData;
 CanvasRenderingContext2D.prototype.getImageData=function(...a){stats.read=(stats.read||0)+a[2]*a[3];return old.apply(this,a)};
 window.resetStats=()=>Object.keys(stats).forEach(k=>delete stats[k]);
 window.simulate=async function(pinch){
 const stage=$('stage'),b=stage.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 const fire=(type,pointerId,d)=>stage.dispatchEvent(new PointerEvent(type,{pointerId,pointerType:'touch',clientX:x+d,clientY:y,bubbles:true,cancelable:true}));
 const frame=()=>new Promise(ok=>requestAnimationFrame(()=>ok(performance.now())));
 const start=await frame();resetStats();fire('pointerdown',31,-40);if(pinch)fire('pointerdown',32,40);
 const down=performance.now()-start;let last=start,delta=[];
 for(let n=1;n<=12;n++){
  for(let j=0;j<3;j++){let d=(n+j/3)*3;fire('pointermove',31,pinch?-40-d:-40+d);if(pinch)fire('pointermove',32,40+d)}
  const k=await frame();delta.push(k-last);last=k
 }
 const counts={...counter63};fire('pointerup',31,-76);if(pinch)fire('pointerup',32,76);
 return [Math.round(down),Math.round(Math.max(...delta)),counts]
 };
 }""")
 click('layers40');p.locator('#list40 .active40 .slot43').click();p.wait_for_timeout(390)
 ev('resetStats()')
 print('create sync ms, calls',ev("()=>{const t=performance.now();$('white43').click();return [Math.round(performance.now()-t),{...counter63}]}"))
 p.wait_for_timeout(960);print('create settled',ev('counter63'))
 assert ev("maskDebug29().mask.defaultValue===255&&view25.scale===1")
 r=p.locator('#stage').bounding_box();p.mouse.move(145,r['height']/2);p.mouse.down();p.mouse.move(167,r['height']/2+24,steps=13);p.mouse.up()
 p.wait_for_timeout(600);click('pan43');p.wait_for_timeout(360)
 for pinch in [False,True]:
  val=ev('simulate('+str(pinch).lower()+')')
  print('pinch' if pinch else 'pan','down ms, max frame gap ms, calls',val)
  if not os.getenv('OLD'):assert not any(val[2].get(n,0) for n in ['drawSpatial29','makeViewportData25','getRecord','read'])
  p.wait_for_timeout(800)
  print('settled',ev('[viewportIsHQ46(),view25.scale,counter63]'))
  assert ev('viewportIsHQ46()')
 assert ev('maskDebug29().mask.strokes.length===1&&view25.scale>1.7')
 assert not errors
 print('PASS 22MP, mask, pan and pinch')
