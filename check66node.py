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
 assert ev("$('web66').getAttribute('aria-pressed')==='true'&&!$('send65').disabled")
 old=ev("$('size65').textContent")
 def drag(sx,sy,dx,dy):
  b=p.locator('#frame66').bounding_box()
  x=b['x']+b['width']*sx;y=b['y']+b['height']*sy
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=5);p.mouse.up()
 click('square66');assert ev("Math.abs($('frame66').offsetWidth-$('frame66').offsetHeight)<=2")
 click('reset66');assert ev("$('size65').textContent")==old
 drag(.99,.5,-38,0)
 print('locked',ev("$('size65').textContent"))
 assert ev("$('size65').textContent")!=old
 click('free66')
 def bounds():return ev("[...['left','top','width','height'].map(k=>parseFloat($('frame66').style[k]))]")
 r=bounds();drag(.99,.5,-29,0);s=bounds();print('free',r,s);assert s[2]<r[2] and s[3]==r[3]
 drag(.5,.5,-11,-5);assert bounds()[0]<s[0]
 click('full66');assert ev("$('size65').textContent.includes(sourceWidth25+' × '+sourceHeight25)")
 click('reset66');assert ev("$('size65').textContent")==old
 click('free66');drag(.01,.5,26,0)
 p.locator('#cap65').uncheck()
 ev("""()=>{
 window.sim66={sends:0,api:0,resume:0,closed:0};
 window.Cutout65={webOptions68(c,a){sim66.opts=[c,a]},
 begin(id,n){sim66.arr='';sim66.size=n;sim66.id=id;return true},
 part(id,b){sim66.arr+=b;return true},cancel(){sim66.closed++},
 take(id,pos){return btoa(sim66.raw.slice(pos,pos+98304))},
 ask(){sim66.api++;throw Error('unexpected API')},
 panel(id,cmd){if(cmd==='SYNC_INTERNAL_WEBVIEW_PANEL'){sim66.resume++;return true}
 if(cmd!=='OPEN_INTERNAL_WEBVIEW_PANEL')throw Error(cmd);
 sim66.sends++;return true}
 };
 window.recv66=async()=>{
 const src=await createImageBitmap(new Blob([Uint8Array.from(atob(sim66.arr),ch=>ch.charCodeAt(0))],{type:'image/jpeg'}));
 const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(c.width/4,c.height/4,c.width/2,c.height/2);
 sim66.raw=atob(c.toDataURL('image/png').split(',')[1]);return65(sim66.id,200,sim66.raw.length)
 };
 }""")
 initial=ev("(layerState28().layers?.length||0)")
 p.locator('#site68').select_option('canva')
 click('send65');wait("sim66.sends===1");assert ev('sim66.opts.every(Boolean)')
 click('resume66');assert ev('sim66.resume===1')
 click('stop66');wait("!$('send65').disabled")
 assert ev('sim66.closed>=1&&sim66.api===0')
 ev('return65(1,200,1)');assert ev("$('result65').hidden")
 click('send65');wait('sim66.sends===2')
 ev('recv66()');p.wait_for_timeout(450)
 print('return',ev("$('info65').textContent"))
 wait("!$('result65').hidden")
 assert ev("sim66.api===0&&(layerState28().layers?.length||0)===%s"%initial)
 click('again66');click('file66')
 with p.expect_download() as dl:click('export66')
 img=Image.open(dl.value.path());assert img.format=='JPEG' and img.size==Image.open(io.BytesIO(__import__('base64').b64decode(ev('btoa(sim66.raw)')))).size
 raw=io.BytesIO();Image.new('RGBA',(10,500),(20,55,91,40)).save(raw,'PNG')
 p.locator('#import66').set_input_files(dict(name='wrong.png',mimeType='image/png',buffer=raw.getvalue()))
 wait("$('info65').textContent.includes('不符')")
 assert ev("$('result65').hidden")
 import base64
 raw=base64.b64decode(ev('btoa(sim66.raw)'))
 p.locator('#import66').set_input_files(dict(name='transparent.png',mimeType='image/png',buffer=raw))
 wait("!$('result65').hidden")
 assert ev("sim66.sends===2&&sim66.api===0")
 with p.expect_download() as f:click('png65')
 im=Image.open(f.value.path());print('png',im.size,im.getbbox())
 assert im.size==tuple(ev("[sourceWidth25,sourceHeight25]"))
 ev("""()=>{for(const [k,v] of [['feather68',4],['black68',15],['gamma68',1.3]]){$(k).value=v;$(k).dispatchEvent(new Event('input'))}}""")
 p.wait_for_timeout(180)
 click('new65');ready();p.wait_for_timeout(550)
 print(ev("(()=>{const m=maskDebug29().mask;return [m.import30.roi41,m.import30.w,m.import30.h,m.import30.gray.length,layerState28().layers.at(-1).name]})()"))
 effects=ev("maskDebug29().mask.effects30")
 print("return controls",effects)
 assert effects['feather']==4 and effects['black']==15 and effects['gamma']==1.3
 a=ev("maskDebug29().mask.import30.roi41")
 expected=(a[0]+a[2]*.25,a[1]+a[3]*.25,a[0]+a[2]*.75,a[1]+a[3]*.75)
 assert max(abs(x-y) for x,y in zip(im.getbbox(),expected))<=3
 assert ev("""async()=>{const r=await unpackProject(packProject(getRecord())),img=Object.values(r.stack28.at(-1).masks29)[0].import30;return img.rle65===1&&img.gray===maskDebug29().mask.import30.gray}""")
 assert ev('sim66.sends===2&&sim66.api===0')
 assert not errors
 print('PASS real local detection, crop UI, simulated WebNode panel cancel/restore/PNG alpha without API, local mismatch rejection and re-import, full-frame transparency, ROI and project reload')
