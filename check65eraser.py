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
  links={'goLooks35': (2, 0)}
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
 im=Image.new('RGB',(1400,900),(35,195,35));im.paste((185,10,20),(700,0,1400,900))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='edge.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 click('goLooks35');p.locator('#swatches35 .look35').nth(1).click();ready()
 ev("$('zoom10025').click()");p.wait_for_timeout(680)
 click('layers40');p.locator('#list40 .active40 .slot43').click();click('white43');p.wait_for_timeout(500)
 click('view43');click('edge43')
 def setval(n,v):
  ev("(a)=>{const e=$('s43_'+a[0]);e.value=a[1];e.oninput();e.onchange()}",[n,v])
 setval(0,1000);setval(1,12)
 def val():
  p.wait_for_timeout(550)
  return ev("""()=>{const c=$('after'),q=c.getContext('2d');return [105,250].map(x=>q.getImageData(Math.floor(x*c.width/360),Math.floor(c.height/2),1,1).data[0])}""")
 def tap():
  r=p.locator('#stage').bounding_box();p.touchscreen.tap(105,r['y']+r['height']/2)
 print('initial',val());tap();result=val();print('guarded',result,ev("maskDebug29().mask.strokes[0]"))
 assert abs(result[0]-224)<=3 and result[1]>=253
 if os.getenv('OLD'):print("old cross-edge blocked");exit()
 click('erase43');tap();print('direct',val());assert max(val())<3
 click('neg62');v=val();print('invert',v);assert min(v)>252
 setval(0,120);setval(2,100);tap();v=val();print('inverted erase',v);assert v[0]<3 and v[1]>252
 click('soft65');p.locator('#blurBox65 .choices65 button').nth(3).click();click('applyBlur65')
 v=val();print('blur',v,ev("maskDebug29().mask.effects30"))
 assert 0<v[0]<200 and v[1]>247
 assert ev("maskDebug29().mask.effects30.feather===30")
 ev("$('undo').click()");ready();assert ev("!maskDebug29().mask.effects30?.feather")
 ev("$('redo').click()");ready();assert ev("maskDebug29().mask.effects30.feather===30")
 p.screenshot(path="build/eraser.png",scale='css')
 assert not errors
 print('PASS protected erase, explicit full erase, inverted editing and feather history')
