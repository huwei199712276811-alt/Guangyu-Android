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
 def click(k):
  links={'direct38': (5, 2)}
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
 def waitAI():
  wait("$('person36').open&&!$('tools36').hidden&&!$('person36').classList.contains('working38')",timeout=150000)
 apk=zipfile.ZipFile(os.environ['APK']) if os.getenv('APK') else None
 from testbridge import attach
 attach(p)
 go();photo()
 click('direct38');waitAI()
 click('parts38');waitAI()
 wait("!$('run62').hidden&&$('run62').textContent.includes('已细化')",timeout=100000)
 print('local ML',ev("[$('run62').textContent,sourceWidth25,sourceHeight25]"))
 click('cloudEntry65');wait("$('cloud65').open")
 print('crop',ev("$('size65').textContent"))
 assert ev("!$('send65').disabled")
 p.screenshot(path='build/cloud.png',scale="css")
 ev("""()=>{
 window.sim65={sends:0,failed:true};
 window.Cutout65={
 begin(id,n){sim65.arr='';sim65.size=n;return true},
 part(id,b){sim65.arr+=b;return true},cancel(){},
 take(id,pos){return btoa(sim65.raw.slice(pos,pos+98304))},
 ask(id){sim65.sends++;
  if(sim65.failed){setTimeout(()=>return65(id,402,0),10);return true}
  createImageBitmap(new Blob([Uint8Array.from(atob(sim65.arr),ch=>ch.charCodeAt(0))],{type:'image/jpeg'})).then(src=>{
   const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
   const ctx=c.getContext('2d');ctx.fillStyle='white';
   ctx.fillRect(c.width/4,c.height/4,c.width/2,c.height/2);
   sim65.raw=atob(c.toDataURL('image/webp',.98).split(',')[1]);return65(id,200,sim65.raw.length)
  });return true
 }};
 }""")
 click('api66');p.locator('#cap65').uncheck()
 initial=ev('layerState28().layers?.length||0')
 assert ev('sim65.sends===0')
 click('send65');wait("$('info65').textContent.includes('额度不足')")
 assert ev('(layerState28().layers?.length||0)')==initial
 ev('sim65.failed=false')
 click('send65');wait("!$('result65').hidden")
 print('simulated return',ev("$('info65').textContent"))
 with p.expect_download() as f:click('png65')
 im=Image.open(f.value.path());print('png',im.size,im.getbbox())
 assert im.size==tuple(ev("[sourceWidth25,sourceHeight25]"))
 click('new65');ready();p.wait_for_timeout(550)
 print(ev("(()=>{const m=maskDebug29().mask;return [m.import30.roi41,m.import30.w,m.import30.h,m.import30.gray.length,layerState28().layers.at(-1).name]})()"))
 a=ev("maskDebug29().mask.import30.roi41")
 expected=(a[0]+a[2]*.25,a[1]+a[3]*.25,a[0]+a[2]*.75,a[1]+a[3]*.75)
 assert max(abs(x-y) for x,y in zip(im.getbbox(),expected))<=3
 assert ev("""async()=>{const r=await unpackProject(packProject(getRecord())),img=Object.values(r.stack28.at(-1).masks29)[0].import30;return img.rle65===1&&img.gray===maskDebug29().mask.import30.gray}""")
 assert ev('sim65.sends===2')
 assert not errors
 print('PASS real local detection, simulated 402 and WebP alpha, full-frame transparency, ROI and project reload')
