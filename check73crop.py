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
 im=Image.new('RGB',(1400,900),(35,195,35));im.paste((185,10,20),(700,0,1400,900))
 buf=io.BytesIO();im.save(buf,'PNG')
 with p.expect_file_chooser() as fc:click('batch34')
 fc.value.set_files([dict(name='edge.png',mimeType='image/png',buffer=buf.getvalue())]);wait('sourceBitmap25&&!busy')
 p.wait_for_timeout(750);click('layers40');p.screenshot(path='build/layers.png');click('layerWeb69');wait("$('node69').open")
 click('find69');p.screenshot(path='build/webnode.png')
 assert ev("$('node69').scrollWidth<=$('node69').clientWidth && document.querySelector('.title69').getBoundingClientRect().bottom<=$('area66').getBoundingClientRect().top")
 print(ev("[$('node69').scrollWidth,$('node69').clientWidth,$('dim69').textContent]"))
 assert ev("$('sites69').children.length===4")
 ev("""()=>{window.Cutout65={webTools69(k){window.tool69=k;return true},begin(id,len){window.nid69=id;return true},part(){return true},cancel(){},panel(){window.sent69=true;return true},take(id,i){return btoa(buf69.slice(i,i+98304))}};const c=document.createElement('canvas');c.width=180;c.height=90;const q=c.getContext('2d');q.fillStyle='#002eff';q.fillRect(0,0,180,90);window.buf69=atob(c.toDataURL('image/jpeg').split(',')[1])}""")
 ev("""()=>{Object.assign(Cutout65,{piece72(id,index,i){return btoa(buf69.slice(i,i+98304))},ack72(i,s,m){window.result72=[i,s,m]}})}""")
 click('go69');wait("window.sent69",timeout=6000);ev('started72(nid69)');wait("!$('node69').open")
 def send(n,ok=True):
  assert ev("()=>{window.result72=null;return receive72(nid69,Array("+str(n)+").fill(buf69.length))}")
  wait("window.result72!=null",timeout=5000);print(ev('result72'));assert ev('result72[1]')==ok
  if ok:ready()
 send(2)
 assert ev("layerState28().layers.length===3&&layerState28().layers.slice(1).every(l=>l.paste69.roi.join()==='280,180,840,540')")
 p.wait_for_timeout(300)
 ev("""()=>{window.events73=[];Object.assign(Cutout65,{
  stage73(i,n){window.b73='';window.n73=n;return true},
  write73(i,k,s){if(k!==b73.length)return false;window.b73+=atob(s);return true},
  commit73(i,w,h){window.dims73=[w,h];return b73.length===n73&&!window.fail73},
  finishCrop73(i,changed){events73.push(changed)}
 })}""")
 assert ev("recrop73(nid69)")
 assert ev("$('free66').getAttribute('aria-pressed')==='true'")
 assert not ev("receive72(nid69,[1])")
 click('full66');click('local69');wait('events73.length===1')
 assert not ev("events73[0]")
 assert ev("recrop73(nid69)")
 assert ev("$('dim69').textContent.includes('840 × 540')")
 click('square66');ev('window.fail73=true');click('go69');wait("$('status69').textContent.includes('失败')",timeout=4500)
 assert ev("$('node69').open");ev('window.fail73=false');click('go69');wait('events73.length===2')
 assert ev("events73[1]&&dims73[0]===dims73[1]")
 send(1)
 assert ev("layerState28().layers.at(-1).paste69.roi.join()==='280,30,840,840'")
 assert ev('recrop73(nid69)');click('full66');click('free66');p.select_option('#limit69','1024')
 box=p.locator('#frame66').bounding_box();x=box['x']+box['width']*.5;y=box['y']+box['height']-3
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y-30,steps=8);p.mouse.up()
 print(ev("$('dim69').textContent"))
 click('go69');wait('events73.length===3')
 assert ev("dims73[0]===1024&&dims73[1]<658")
 import base64
 jpeg=Image.open(io.BytesIO(base64.b64decode(ev("btoa(b73)"))));assert list(jpeg.size)==ev('dims73')
 send(1)
 assert ev('layerState28().layers.at(-1).paste69.roi[3]<900')
 assert not errors
 print("PASS cancel preserves initial ROI, failed commit retry, 1:1 then free drag, JPEG real dimensions, 2 consecutive new ROI placements and no page restart")
