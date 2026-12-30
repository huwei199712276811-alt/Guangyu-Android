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
 send(1)
 assert ev('layerState28().layers.length===4')
 ev("$('wideWarp71').click()");wait("$('warpDialog71').open",timeout=3000);send(1,False)
 click('more71');click('apply71');ready()
 assert ev("!!layerState28().layers.at(-1).paste69.geo71")
 ev("if($('panel40').hidden)$('layers40').click()")
 p.wait_for_timeout(300)
 ev("""()=>{let b=document.querySelector('.peek72');window.eye=b;b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,pointerId:31,button:0}))}""")
 p.wait_for_timeout(620);assert ev('!!window.peekLayer72');ready();assert ev('layerState28().layers.at(-1).visible')
 ev("""()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:31}))""");ready()
 assert ev("!window.peekLayer72&&!$('panel40').hidden")
 ev("$('merge72').click()");wait("$('sheet72').open",timeout=3000)
 ev("document.querySelector('#rows72 label:last-child input').click()")
 print(ev("$('desc72').textContent"));click('run72');wait("!$('sheet72').open",timeout=6000);ready()
 assert ev("layerState28().layers.length===5&&layerState28().layers.filter(l=>l.visible).length===2")
 ev("$('tone72').click()");wait("$('sheet72').open",timeout=3000);print(ev("$('measure72').textContent"));click('applyTone72');ready()
 assert ev("layerState28().layers.length===6&&layerState28().layers.at(-1).params.curves.every(c=>c.every((v,i)=>v>=0&&v<=1&&(!i||v>=c[i-1])))")
 assert not errors
 print('PASS retained job, 2+1 placements, modal guard, transform, eye, merge and editable grade')
